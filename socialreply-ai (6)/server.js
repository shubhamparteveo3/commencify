import express from 'express';
import bodyParser from 'body-parser';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// --- CONFIGURATION ---
const PORT = process.env.PORT || 3000;

// CRITICAL: Ensure we use the default token if the Env Var is missing OR empty
const RAW_TOKEN = process.env.META_VERIFY_TOKEN;
const META_VERIFY_TOKEN = (RAW_TOKEN && RAW_TOKEN.trim().length > 0) 
  ? RAW_TOKEN.trim() 
  : 'social_reply_verify_token_2024';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ''; 

// Mutable credentials
let PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || ''; 
let APP_SECRET = process.env.APP_SECRET || ''; 

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Log the active token on startup
console.log(`\n🔒 SECURITY: The Server expects the Verify Token: '${META_VERIFY_TOKEN}'`);
console.log(`👉 Copy this EXACT token into the Meta App Dashboard.\n`);

// --- CRITICAL WEBHOOK VERIFICATION (MUST BE BEFORE BODY PARSER) ---

app.get('/webhook', (req, res) => {
  console.log(`[Webhook GET] Received verification request`);
  console.log(`[Webhook GET] Query Params:`, JSON.stringify(req.query, null, 2));

  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token.trim() === META_VERIFY_TOKEN) {
      console.log('✅ Webhook Verified Successfully!');
      // Respond with ONLY the challenge string, status 200
      res.status(200).send(challenge.toString());
    } else {
      console.error('❌ Webhook Verification Failed: Token mismatch');
      console.error(`   Expected: '${META_VERIFY_TOKEN}'`);
      console.error(`   Received: '${token}'`);
      res.sendStatus(403);
    }
  } else {
    console.warn('⚠️ Webhook Verification Request Missing Params (mode or token)');
    res.sendStatus(400);
  }
});

// --- MIDDLEWARE ---
app.use(bodyParser.json());

// --- POST WEBHOOK HANDLER ---
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object === 'page' || body.object === 'instagram') {
    res.status(200).send('EVENT_RECEIVED');

    try {
      if (body.entry && Array.isArray(body.entry)) {
        body.entry.forEach(async (entry) => {
          const changes = entry.changes || [];
          for (const change of changes) {
            if (change.field === 'feed' || change.field === 'comments') {
              await handleIncomingComment(change.value);
            }
          }
        });
      }
    } catch (err) {
      console.error("Error processing webhook event:", err);
    }
  } else {
    res.sendStatus(404);
  }
});


// --- OTHER API ROUTES ---

app.post('/api/credentials', (req, res) => {
  const { accessToken, appSecret } = req.body;
  if (accessToken) {
    PAGE_ACCESS_TOKEN = accessToken;
    console.log('✅ Page Access Token updated via UI');
  }
  if (appSecret) {
    APP_SECRET = appSecret;
  }
  res.json({ success: true, message: 'Credentials updated' });
});

app.post('/api/analyze', async (req, res) => {
  const { comment, contextUrls } = req.body;
  if (!comment) return res.status(400).json({ error: 'Comment required' });
  
  const result = await analyzeWithGemini(comment, contextUrls || []);
  res.json(result);
});


// --- FRONTEND SERVING (MUST BE LAST) ---

const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // Catch-all handler for React Router
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.warn("⚠️ 'dist' folder not found. Running in API-only mode. Ensure 'npm run build' has run.");
  app.get('/', (req, res) => res.send('SocialReply Server Running. Frontend build not found.'));
}


// --- CORE LOGIC ---

// Initialize Firebase Admin (Optional)
let db;
try {
  if (fs.existsSync('./serviceAccountKey.json')) {
    const serviceAccount = JSON.parse(fs.readFileSync('./serviceAccountKey.json', 'utf8'));
    initializeApp({
      credential: cert(serviceAccount)
    });
    db = getFirestore();
    console.log("🔥 Firebase Admin Initialized");
  } else {
    console.warn("⚠️ serviceAccountKey.json not found. Database features will fail.");
  }
} catch (e) {
  console.error("Firebase Init Error:", e);
}

// Initialize Gemini
// Note: We create a function to get AI instance to handle potential API key updates or missing keys gracefully
const getAI = () => new GoogleGenAI({ apiKey: GEMINI_API_KEY });

async function handleIncomingComment(data) {
  const commentText = data.message || data.text;
  const commentId = data.comment_id || data.post_id + '_' + data.id; 
  const senderId = data.from?.id || data.sender?.id;
  const senderName = data.from?.name || "Unknown User";
  const postId = data.post_id || data.parent_id;
  const platform = data.item === 'comment' || data.verb === 'add' ? 'facebook' : 'instagram'; 

  // Ignore own replies
  if (!commentText || !db || senderName === "SocialReply AI") return;

  console.log(`Processing comment from ${senderName}: ${commentText}`);

  try {
    const settingsDoc = await db.collection('settings').doc('global').get();
    const knowledgeSnapshot = await db.collection('knowledge_base').get();
    
    const settings = settingsDoc.exists ? settingsDoc.data() : { replyMode: 'automatic' };
    const contextUrls = knowledgeSnapshot.docs.map(doc => doc.data().url);

    const analysis = await analyzeWithGemini(commentText, contextUrls);

    let status = 'processing';
    
    if (analysis.isScam || analysis.suggestedReply === 'ACTION: HIDE') {
      status = 'hidden';
      if (settings.replyMode === 'automatic') {
        await hideCommentMeta(commentId, PAGE_ACCESS_TOKEN);
      }
    } else if (settings.replyMode === 'manual_review') {
      status = 'needs_review';
    } else {
      status = 'replied';
      if (settings.replyMode === 'automatic') {
         await postReplyMeta(commentId, analysis.suggestedReply, PAGE_ACCESS_TOKEN);
      }
    }

    await db.collection('events').add({
      platform,
      postId,
      user: senderName,
      comment: commentText,
      timestamp: new Date(),
      status,
      analysis,
      read: false
    });

  } catch (error) {
    console.error("Error handling comment:", error);
  }
}

// --- GRAPH API HELPERS ---

async function postReplyMeta(commentId, message, token) {
  if (!token) return console.warn("⚠️ No PAGE_ACCESS_TOKEN provided. Reply NOT sent.");
  
  try {
    const url = `https://graph.facebook.com/v19.0/${commentId}/comments`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message, access_token: token })
    });
    const data = await response.json();
    if (data.error) console.error("Meta API Error (Reply):", data.error);
    else console.log("Reply posted successfully:", data.id);
  } catch (e) {
    console.error("Network error posting reply:", e);
  }
}

async function hideCommentMeta(commentId, token) {
  if (!token) return console.warn("⚠️ No PAGE_ACCESS_TOKEN provided. Comment NOT hidden.");

  try {
    const url = `https://graph.facebook.com/v19.0/${commentId}`;
    const response = await fetch(url, {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_hidden: true, access_token: token })
    });
    const data = await response.json();
    if (data.error) console.error("Meta API Error (Hide):", data.error);
    else console.log("Comment hidden successfully");
  } catch (e) {
    console.error("Network error hiding comment:", e);
  }
}

async function analyzeWithGemini(comment, contextUrls) {
  try {
     const contextPrompt = contextUrls.length > 0
      ? `\nKnowledge Base URLs: \n${contextUrls.join("\n")}`
      : "";

     const prompt = `
        Analyze this comment: "${comment}"
        ${contextPrompt}
     `;

     const ai = getAI();
     const response = await ai.models.generateContent({
       model: "gemini-3-flash-preview",
       contents: prompt,
       config: {
         responseMimeType: "application/json",
         systemInstruction: "You are SocialReply AI. If comment is scam/spam, suggestedReply MUST be 'ACTION: HIDE'. If price question, explain value first.",
         responseSchema: {
            type: Type.OBJECT,
            properties: {
              isScam: { type: Type.BOOLEAN },
              scamScore: { type: Type.INTEGER },
              sentiment: { type: Type.STRING, enum: ["Positive", "Negative", "Neutral", "Inquisitive"] },
              analysis: { type: Type.STRING },
              suggestedReply: { type: Type.STRING },
            },
            required: ["isScam", "scamScore", "sentiment", "analysis", "suggestedReply"],
         }
       }
     });

     const text = response.text;
     if (!text) throw new Error("Empty response");
     return JSON.parse(text);
  } catch (e) {
    console.error("Gemini Error", e);
    return { 
      isScam: false, 
      scamScore: 0, 
      sentiment: "Neutral", 
      analysis: "Error during analysis", 
      suggestedReply: "Thanks for your comment!" 
    };
  }
}

app.listen(PORT, () => {
  console.log(`SocialReply Server running on port ${PORT}`);
});
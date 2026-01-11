import React, { useState, useEffect, useRef } from 'react';
import { WebhookEvent, KnowledgeSource, Integration, ReplyMode, SocialPost } from '../types';
import { analyzeComment } from '../services/geminiService';
import { Activity, Play, Pause, AlertOctagon, MessageCircle, EyeOff, Send, Clock, UserCheck, Check, X, User } from 'lucide-react';

interface LiveMonitorProps {
  knowledgeSources: KnowledgeSource[];
  integrations: Integration[];
  replyMode: ReplyMode;
  posts: SocialPost[];
}

// Mock comments to simulate incoming traffic
const MOCK_COMMENTS = [
  { text: "How much does the premium plan cost?", type: "price" },
  { text: "Check my bio for 1000% returns on crypto investment! 🚀", type: "scam" },
  { text: "Does this integrate with Shopify?", type: "question" },
  { text: "I love this product, it saved me so much time.", type: "praise" },
  { text: "DM me for free followers", type: "scam" },
  { text: "What is the price for bulk orders?", type: "price" },
];

const MOCK_USERS = ["alex_marketing", "crypto_king_99", "sarah.j", "mike_dev", "bot_account_12", "jessica_p"];

export const LiveMonitor: React.FC<LiveMonitorProps> = ({ knowledgeSources, integrations, replyMode, posts }) => {
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'stream' | 'review'>('stream');
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeIntegrations = integrations.filter(i => i.connected);
  // Get posts that are enabled for monitoring
  const monitoredPosts = posts.filter(p => p.monitoringEnabled);

  // Review Queue Count
  const pendingReviews = events.filter(e => e.status === 'needs_review').length;

  // Auto-scroll to top when new events arrive
  useEffect(() => {
    if (scrollRef.current && activeTab === 'stream') {
      scrollRef.current.scrollTop = 0;
    }
  }, [events, activeTab]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive && activeIntegrations.length > 0 && monitoredPosts.length > 0) {
      interval = setInterval(async () => {
        // 1. Simulate Incoming Webhook
        const randomComment = MOCK_COMMENTS[Math.floor(Math.random() * MOCK_COMMENTS.length)];
        const randomUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
        // Pick a random monitored post to associate this comment with
        const randomPost = monitoredPosts[Math.floor(Math.random() * monitoredPosts.length)];
        
        const newEvent: WebhookEvent = {
          id: crypto.randomUUID(),
          postId: randomPost.id,
          platform: randomPost.platform,
          user: randomUser,
          comment: randomComment.text,
          timestamp: new Date(),
          status: 'processing'
        };

        setEvents(prev => [newEvent, ...prev].slice(0, 100));

        // 2. Process with Gemini
        try {
          const contextUrls = knowledgeSources.map(k => k.url);
          // Pass context about the post type if available
          const postContext = `This comment is on a ${randomPost.type} about: ${randomPost.caption}`;
          const result = await analyzeComment(randomComment.text, [...contextUrls, postContext]);

          setEvents(prev => prev.map(e => {
            if (e.id === newEvent.id) {
              // Determine status based on ReplyMode and Analysis
              let finalStatus: WebhookEvent['status'] = 'replied';
              
              if (result.suggestedReply === 'ACTION: HIDE') {
                finalStatus = 'hidden'; // Always hide scams automatically
              } else if (replyMode === 'manual_review') {
                finalStatus = 'needs_review';
              } else {
                finalStatus = 'replied';
              }

              return {
                ...e,
                status: finalStatus,
                analysis: result
              };
            }
            return e;
          }));
        } catch (error) {
          setEvents(prev => prev.map(e => e.id === newEvent.id ? { ...e, status: 'failed' } : e));
        }

      }, 4000); // New event every 4 seconds
    }

    return () => clearInterval(interval);
  }, [isActive, activeIntegrations, knowledgeSources, monitoredPosts, replyMode]);

  const handleApprove = (eventId: string) => {
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: 'replied' } : e));
  };

  const handleReject = (eventId: string) => {
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: 'failed' } : e)); // Or 'rejected' status
  };

  const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
      case 'processing': return <span className="flex items-center gap-1 text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full"><Clock size={12} className="animate-spin" /> PROCESSING</span>;
      case 'replied': return <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full"><Send size={12} /> REPLIED</span>;
      case 'hidden': return <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full"><EyeOff size={12} /> HIDDEN</span>;
      case 'needs_review': return <span className="flex items-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full"><UserCheck size={12} /> PENDING REVIEW</span>;
      case 'failed': return <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full"><X size={12} /> REJECTED</span>;
      default: return null;
    }
  };

  if (activeIntegrations.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-white rounded-xl border border-slate-200 border-dashed">
        <Activity size={48} className="text-slate-300 mb-4" />
        <h3 className="text-lg font-bold text-slate-800">No Integrations Connected</h3>
        <p className="text-slate-500 mb-6">Connect Facebook or Instagram in the Settings menu to start monitoring.</p>
      </div>
    );
  }

  // Find the post image for the event
  const getPostThumbnail = (postId?: string) => {
    return posts.find(p => p.id === postId)?.thumbnailUrl || '';
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            Live Monitor
            {isActive && <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>}
          </h2>
          <p className="text-slate-500">
            {monitoredPosts.length} active posts being monitored. {replyMode === 'manual_review' && "Human Review mode is ON."}
          </p>
        </div>
        <button
          onClick={() => setIsActive(!isActive)}
          disabled={monitoredPosts.length === 0}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all shadow-md ${
            isActive 
              ? 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50' 
              : monitoredPosts.length === 0 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isActive ? <><Pause size={20} /> Pause Monitor</> : <><Play size={20} /> Start Monitor</>}
        </button>
      </div>

      <div className="flex-1 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white">
          <button
            onClick={() => setActiveTab('stream')}
            className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors ${
              activeTab === 'stream' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            All Activity
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={`flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'review' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Review Queue
            {pendingReviews > 0 && (
              <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">{pendingReviews}</span>
            )}
          </button>
        </div>
        
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 relative bg-slate-50/50">
          {events.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Activity size={32} className="mx-auto mb-2 opacity-50" />
                <p>Waiting for incoming comments...</p>
                {monitoredPosts.length === 0 ? (
                  <p className="text-sm text-amber-500 font-medium mt-2">No posts selected! Go to "Content Manager" to enable AI.</p>
                ) : (
                  <p className="text-sm opacity-75">Click "Start Monitor" to simulate traffic</p>
                )}
              </div>
            </div>
          )}

          {events
            .filter(e => activeTab === 'stream' ? true : e.status === 'needs_review')
            .map((event) => (
            <div key={event.id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm animate-fade-in-up">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  {/* Post Context Thumbnail */}
                  <div className="relative">
                    <div className="w-12 h-12 bg-slate-200 rounded-lg overflow-hidden border border-slate-100">
                      <img src={getPostThumbnail(event.postId)} alt="Post" className="w-full h-full object-cover" />
                    </div>
                    <div className={`absolute -bottom-1 -right-1 p-1 rounded-full border-2 border-white ${event.platform === 'facebook' ? 'bg-blue-600 text-white' : 'bg-pink-600 text-white'}`}>
                      <MessageCircle size={10} />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">@{event.user}</span>
                      <span className="text-xs text-slate-400">{event.timestamp.toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-600 mt-1">"{event.comment}"</p>
                  </div>
                </div>
                <StatusBadge status={event.status} />
              </div>

              {/* Analysis Result */}
              {event.analysis && (
                <div className={`mt-3 pl-4 border-l-2 ${event.status === 'hidden' ? 'border-red-200' : 'border-indigo-200'}`}>
                   {event.status === 'hidden' ? (
                     <div className="flex items-center gap-2 text-red-700 text-sm bg-red-50 p-2 rounded">
                       <AlertOctagon size={14} />
                       <span><b>Action Taken:</b> Hidden (Scam/Spam detected)</span>
                     </div>
                   ) : event.status === 'needs_review' ? (
                     <div className="bg-indigo-50 p-4 rounded-lg">
                       <p className="text-xs font-bold text-indigo-400 uppercase mb-2">Suggested Reply</p>
                       <textarea 
                         readOnly 
                         className="w-full bg-white border border-indigo-100 rounded p-2 text-slate-700 text-sm mb-3 focus:outline-none"
                         value={event.analysis.suggestedReply}
                       />
                       <div className="flex gap-2">
                         <button 
                           onClick={() => handleApprove(event.id)}
                           className="flex-1 bg-indigo-600 text-white text-sm font-bold py-2 rounded hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                         >
                           <Check size={16} /> Approve & Post
                         </button>
                         <button 
                            onClick={() => handleReject(event.id)}
                            className="px-4 py-2 border border-slate-300 text-slate-600 text-sm font-bold rounded hover:bg-slate-50 transition-colors"
                         >
                           Reject
                         </button>
                       </div>
                     </div>
                   ) : (
                     <div className="bg-slate-50 p-3 rounded text-sm text-slate-700">
                       <p className="font-bold text-xs uppercase mb-1 text-slate-400">Reply Sent:</p>
                       {event.analysis.suggestedReply}
                     </div>
                   )}
                </div>
              )}
            </div>
          ))}
          
          {activeTab === 'review' && events.filter(e => e.status === 'needs_review').length === 0 && (
             <div className="text-center py-12 text-slate-400">
               <UserCheck size={48} className="mx-auto mb-4 opacity-50" />
               <p>All caught up! No replies waiting for review.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

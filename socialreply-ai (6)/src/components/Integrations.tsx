import React, { useEffect, useState } from 'react';
import { Integration, ReplyMode } from '../types';
import { Facebook, Instagram, Check, Link2, AlertCircle, Copy, Bot, UserCheck, HelpCircle, ExternalLink, ShieldAlert, LayoutDashboard, Key, Save, Lock, Stethoscope, RefreshCcw } from 'lucide-react';

interface IntegrationsProps {
  integrations: Integration[];
  toggleIntegration: (id: string) => void;
  replyMode: ReplyMode;
  setReplyMode: (mode: ReplyMode) => void;
}

export const Integrations: React.FC<IntegrationsProps> = ({ 
  integrations, 
  toggleIntegration,
  replyMode,
  setReplyMode
}) => {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  
  // Credentials State
  const [accessToken, setAccessToken] = useState('');
  const [appSecret, setAppSecret] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Diagnosis State
  const [diagnosis, setDiagnosis] = useState<'idle' | 'running' | 'success' | 'error_html' | 'error_token' | 'error_network'>('idle');

  useEffect(() => {
    // If we are on localhost, show the production URL (Hostinger) so the user can copy/paste it to Meta
    // Otherwise, use the current window origin.
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const productionDomain = 'https://plum-donkey-139264.hostingersite.com';
    
    const base = isLocalhost ? productionDomain : window.location.origin;
    setWebhookUrl(`${base}/webhook`);
  }, []);

  const handleSaveCredentials = async () => {
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      const response = await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken, appSecret })
      });
      
      if (response.ok) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
      }
    } catch (e) {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const runDiagnosis = async () => {
    setDiagnosis('running');
    try {
      const testChallenge = 'test_challenge_' + Math.floor(Math.random() * 10000);
      const url = `/webhook?hub.mode=subscribe&hub.verify_token=social_reply_verify_token_2024&hub.challenge=${testChallenge}`;
      
      const response = await fetch(url);
      const text = await response.text();

      if (response.ok && text === testChallenge) {
        setDiagnosis('success');
      } else if (text.trim().startsWith('<!DOCTYPE html>') || text.includes('<html')) {
        setDiagnosis('error_html');
      } else if (response.status === 403) {
        setDiagnosis('error_token');
      } else {
        setDiagnosis('error_network');
      }
    } catch (e) {
      setDiagnosis('error_network');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up pb-12">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-slate-800">Settings & Integrations</h2>
        <p className="text-slate-500">
          Manage your connected accounts and configure how the AI handles replies.
        </p>
      </div>

      {/* API Credentials Section (NEW) */}
      <div className="bg-white rounded-xl border border-indigo-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-indigo-100 bg-indigo-50/50 flex items-center gap-2">
          <Key className="text-indigo-600" size={20} />
          <h3 className="font-semibold text-slate-800">Graph API Credentials</h3>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 mb-4">
            To allow SocialReply AI to <strong>post replies</strong>, you must provide a valid Page Access Token. 
            You can generate this in the <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer" className="text-indigo-600 underline">Graph API Explorer</a>.
          </p>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Page Access Token</label>
            <input 
              type="text" 
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="EAA..."
              className="w-full p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="space-y-2">
             <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
               App Secret <span className="text-slate-400 font-normal">(Optional, for signature verification)</span>
             </label>
             <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
                <input 
                  type="password" 
                  value={appSecret}
                  onChange={(e) => setAppSecret(e.target.value)}
                  placeholder="App Secret"
                  className="w-full pl-10 p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
             </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <div className="text-sm">
               {saveStatus === 'success' && <span className="text-green-600 flex items-center gap-1"><Check size={16} /> Saved successfully!</span>}
               {saveStatus === 'error' && <span className="text-red-600 flex items-center gap-1"><ShieldAlert size={16} /> Failed to save. Check console.</span>}
            </div>
            <button
              onClick={handleSaveCredentials}
              disabled={isSaving || !accessToken}
              className={`px-6 py-2 rounded-lg font-medium text-white transition-all flex items-center gap-2 ${
                isSaving || !accessToken ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md'
              }`}
            >
              {isSaving ? 'Saving...' : <><Save size={18} /> Save Credentials</>}
            </button>
          </div>
        </div>
      </div>

      {/* Webhook Configuration Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <h3 className="font-semibold text-slate-800">Meta Webhook Configuration</h3>
          </div>
          <button 
             onClick={() => setShowHelp(!showHelp)}
             className="text-sm text-indigo-600 font-medium flex items-center gap-1 hover:underline"
          >
            <HelpCircle size={14} />
            {showHelp ? 'Hide Help' : 'Troubleshooting Guide'}
          </button>
        </div>

        {showHelp && (
          <div className="p-5 bg-amber-50 border-b border-amber-100 text-amber-900 text-sm space-y-4">
            <div>
              <h4 className="font-bold mb-2 flex items-center gap-2 text-amber-800">
                <LayoutDashboard size={16} />
                Problem 1: I can't find "Webhooks" in the sidebar
              </h4>
              <p className="mb-2">In the new Meta UI, products are hidden by default.</p>
              <ol className="list-decimal ml-5 space-y-1 text-amber-800 font-medium">
                <li>Click <strong>Dashboard</strong> in the top-left corner of the Meta sidebar.</li>
                <li>Ignore the sidebar. Scroll down the <strong>main center page</strong> to the section "Add products to your app".</li>
                <li>Find the <strong>Webhooks</strong> tile and click "Set up".</li>
                <li>Only <em>then</em> will Webhooks appear in your sidebar.</li>
              </ol>
            </div>
            
            <div className="pt-3 border-t border-amber-200">
              <h4 className="font-bold mb-2 flex items-center gap-2 text-amber-800">
                <ShieldAlert size={16} />
                Problem 2: "Insufficient Developer Role" Error
              </h4>
              <p className="mb-2">This means your Facebook account lacks permission to edit this App.</p>
              <ul className="list-disc ml-5 space-y-1 text-amber-800">
                <li>Go to <strong>App Roles</strong> in the sidebar.</li>
                <li>Ensure you are listed as an <strong>Administrator</strong>.</li>
                <li>If this is a Business App, check <strong>Business Settings</strong> on Facebook to ensure your user has "Manage App" access.</li>
              </ul>
            </div>

            <div className="mt-2 pt-2">
              <a 
                href="https://developers.facebook.com/apps/" 
                target="_blank" 
                rel="noreferrer"
                className="text-indigo-600 font-bold inline-flex items-center gap-1 hover:underline"
              >
                Go to Meta Developers Console <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        <div className="p-6 space-y-6">
          <div className="p-4 bg-blue-50 text-blue-800 text-sm rounded-lg flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <p>
              Use these details in the Meta Developer Portal to set up your Webhook subscription for 
              <code>feed</code> (Facebook) and <code>comments</code> (Instagram) events.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Callback URL</label>
              <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
                <code className="text-sm text-slate-600 flex-1 truncate">{webhookUrl || 'Generating...'}</code>
                <button 
                  className="text-slate-400 hover:text-indigo-600"
                  onClick={() => navigator.clipboard.writeText(webhookUrl)}
                  title="Copy URL"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Verify Token</label>
              <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
                <code className="text-sm text-slate-600 flex-1">social_reply_verify_token_2024</code>
                <button 
                  className="text-slate-400 hover:text-indigo-600"
                  onClick={() => navigator.clipboard.writeText('social_reply_verify_token_2024')}
                  title="Copy Token"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Diagnostics Panel */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
               <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                 <Stethoscope size={16} className="text-indigo-600"/>
                 Connection Diagnostics
               </h4>
               <button 
                 onClick={runDiagnosis}
                 disabled={diagnosis === 'running'}
                 className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md font-medium hover:bg-indigo-100 flex items-center gap-1 transition-colors"
               >
                 {diagnosis === 'running' ? <RefreshCcw size={12} className="animate-spin"/> : <RefreshCcw size={12} />}
                 Run Test
               </button>
            </div>
            
            {diagnosis === 'idle' && (
              <p className="text-xs text-slate-500 italic">Click "Run Test" to verify your server allows webhook connections.</p>
            )}

            {diagnosis === 'running' && (
              <p className="text-xs text-indigo-600 font-medium">Pinging local webhook endpoint...</p>
            )}

            {diagnosis === 'success' && (
              <div className="bg-green-50 p-3 rounded border border-green-200 text-xs text-green-800 flex items-start gap-2">
                <Check size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Success!</strong> Your server is active and verified the token correctly. You can now save the Callback URL in Meta.
                </div>
              </div>
            )}

            {diagnosis === 'error_html' && (
              <div className="bg-red-50 p-3 rounded border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <ShieldAlert size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Server Error:</strong> The URL returned HTML instead of a verification code. This usually means your <code>server.js</code> is not running, and you are only serving the frontend files. <strong>You must start the Node.js server.</strong>
                </div>
              </div>
            )}
            
            {diagnosis === 'error_token' && (
              <div className="bg-amber-50 p-3 rounded border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Token Mismatch:</strong> The endpoint was reached, but it rejected the Verify Token. Check your environment variables or <code>server.js</code> configuration.
                </div>
              </div>
            )}

             {diagnosis === 'error_network' && (
              <div className="bg-slate-100 p-3 rounded border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <div>
                  <strong>Network Error:</strong> Could not reach the endpoint. Ensure your server is running and accessible.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* AI Control Settings */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">AI Reply Mode</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={() => setReplyMode('automatic')}
            className={`p-4 rounded-xl border text-left transition-all ${
              replyMode === 'automatic'
                ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500 ring-offset-2'
                : 'bg-white border-slate-200 hover:border-indigo-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${replyMode === 'automatic' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                <Bot size={24} />
              </div>
              <span className={`font-bold ${replyMode === 'automatic' ? 'text-indigo-900' : 'text-slate-700'}`}>Fully Automated</span>
            </div>
            <p className="text-sm text-slate-500">
              AI analyzes comments and posts replies instantly. High confidence scams are auto-hidden.
            </p>
          </button>

          <button
            onClick={() => setReplyMode('manual_review')}
            className={`p-4 rounded-xl border text-left transition-all ${
              replyMode === 'manual_review'
                ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500 ring-offset-2'
                : 'bg-white border-slate-200 hover:border-indigo-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${replyMode === 'manual_review' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                <UserCheck size={24} />
              </div>
              <span className={`font-bold ${replyMode === 'manual_review' ? 'text-indigo-900' : 'text-slate-700'}`}>Human Review</span>
            </div>
            <p className="text-sm text-slate-500">
              AI generates draft replies for your approval. You must approve each reply before it goes live.
            </p>
          </button>
        </div>
      </div>
      
    </div>
  );
};
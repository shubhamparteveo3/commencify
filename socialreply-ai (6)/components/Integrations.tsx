import React from 'react';
import { Integration, ReplyMode } from '../types';
import { Facebook, Instagram, Check, Link2, AlertCircle, Copy, Bot, UserCheck } from 'lucide-react';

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
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-slate-800">Settings & Integrations</h2>
        <p className="text-slate-500">
          Manage your connected accounts and configure how the AI handles replies.
        </p>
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

      <div className="grid gap-4">
        <h3 className="text-lg font-bold text-slate-800 mt-4">Connected Accounts</h3>
        {integrations.map((integration) => (
          <div 
            key={integration.id}
            className={`p-6 rounded-xl border transition-all ${
              integration.connected 
                ? 'bg-white border-indigo-200 shadow-sm' 
                : 'bg-slate-50 border-slate-200 opacity-80 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  integration.icon === 'facebook' ? 'bg-blue-600 text-white' : 'bg-gradient-to-tr from-yellow-400 to-purple-600 text-white'
                }`}>
                  {integration.icon === 'facebook' ? <Facebook size={24} /> : <Instagram size={24} />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{integration.name}</h3>
                  <p className="text-sm text-slate-500">
                    {integration.connected ? `Connected as ${integration.pageName}` : 'Not connected'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleIntegration(integration.id)}
                className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  integration.connected
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {integration.connected ? (
                  <>
                    <Check size={18} />
                    Connected
                  </>
                ) : (
                  <>
                    <Link2 size={18} />
                    Connect
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Webhook Configuration Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <h3 className="font-semibold text-slate-800">Meta Webhook Configuration</h3>
        </div>
        <div className="p-6 space-y-6">
          <div className="p-4 bg-blue-50 text-blue-800 text-sm rounded-lg flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <p>
              Use these details in the Meta Developer Portal to set up your Webhook subscription for 
              <code>feed</code> and <code>comments</code> events.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Callback URL</label>
              <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
                <code className="text-sm text-slate-600 flex-1 truncate">https://api.socialreply.ai/webhooks/meta</code>
                <button className="text-slate-400 hover:text-indigo-600">
                  <Copy size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Verify Token</label>
              <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
                <code className="text-sm text-slate-600 flex-1">social_reply_verify_token_2024</code>
                <button className="text-slate-400 hover:text-indigo-600">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

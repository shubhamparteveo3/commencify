import React, { useState } from 'react';
import { analyzeComment } from '../services/geminiService';
import { KnowledgeSource, CommentAnalysis } from '../types';
import { Send, Sparkles, AlertOctagon, CheckCircle2, Copy, RefreshCw, EyeOff } from 'lucide-react';

interface AnalyzerProps {
  knowledgeSources: KnowledgeSource[];
}

export const Analyzer: React.FC<AnalyzerProps> = ({ knowledgeSources }) => {
  const [inputComment, setInputComment] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CommentAnalysis | null>(null);

  const handleAnalyze = async () => {
    if (!inputComment.trim()) return;
    
    setIsAnalyzing(true);
    setResult(null);
    
    const urls = knowledgeSources.map(k => k.url);
    const analysis = await analyzeComment(inputComment, urls);
    
    setResult(analysis);
    setIsAnalyzing(false);
  };

  const sentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'Negative': return 'text-red-600 bg-red-50 border-red-200';
      case 'Neutral': return 'text-slate-600 bg-slate-50 border-slate-200';
      case 'Inquisitive': return 'text-indigo-600 bg-indigo-50 border-indigo-200';
      default: return 'text-slate-600';
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
      {/* Input Section */}
      <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">Incoming Comment</h3>
          <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
            {knowledgeSources.length} Active Knowledge Sources
          </span>
        </div>
        <div className="flex-1 p-4 relative">
          <textarea
            className="w-full h-full resize-none outline-none text-slate-700 placeholder:text-slate-400 text-lg leading-relaxed"
            placeholder="Paste a user comment here to analyze..."
            value={inputComment}
            onChange={(e) => setInputComment(e.target.value)}
          />
          <div className="absolute bottom-4 right-4">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !inputComment.trim()}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium shadow-lg transition-all ${
                isAnalyzing || !inputComment.trim()
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/25'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Analyze & Reply
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Output Section */}
      <div className="flex-1 flex flex-col gap-4">
        {!result && !isAnalyzing && (
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center p-8 text-slate-400 border-dashed">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="text-slate-300" size={32} />
            </div>
            <p className="font-medium">Ready to analyze</p>
            <p className="text-sm">Paste a comment to detect scams and generate a context-aware reply.</p>
          </div>
        )}

        {isAnalyzing && (
           <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center p-8">
             <div className="animate-pulse flex flex-col items-center gap-4">
               <div className="h-8 w-48 bg-slate-200 rounded"></div>
               <div className="h-4 w-32 bg-slate-200 rounded"></div>
               <div className="space-y-2 w-full max-w-md mt-8">
                  <div className="h-4 w-full bg-slate-100 rounded"></div>
                  <div className="h-4 w-5/6 bg-slate-100 rounded"></div>
                  <div className="h-4 w-4/6 bg-slate-100 rounded"></div>
               </div>
             </div>
           </div>
        )}

        {result && (
          <>
            {/* Analysis Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 animate-fade-in-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800">Analysis Result</h3>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${sentimentColor(result.sentiment)}`}>
                  {result.sentiment}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className={`p-4 rounded-lg border ${result.isScam ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {result.isScam ? <AlertOctagon className="text-red-600" size={20} /> : <CheckCircle2 className="text-emerald-600" size={20} />}
                    <span className={`font-bold ${result.isScam ? 'text-red-700' : 'text-emerald-700'}`}>
                      {result.isScam ? 'High Risk' : 'Safe'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">Scam Score: {result.scamScore}/100</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Reasoning</p>
                  <p className="text-sm text-slate-700 leading-tight">{result.analysis}</p>
                </div>
              </div>
            </div>

            {/* Reply Card */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              {result.suggestedReply === 'ACTION: HIDE' ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-red-50 text-center">
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                    <EyeOff size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-red-800 mb-2">Recommendation: Hide Comment</h3>
                  <p className="text-red-600 max-w-sm">
                    This comment has been identified as spam or bot activity. We recommend hiding it from your feed rather than replying.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-slate-200 bg-indigo-50 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-indigo-900">
                      <Sparkles size={16} />
                      <h3 className="font-semibold">Suggested Reply</h3>
                    </div>
                    <button 
                      className="text-indigo-600 hover:text-indigo-800 transition-colors"
                      onClick={() => navigator.clipboard.writeText(result.suggestedReply)}
                      title="Copy to clipboard"
                    >
                      <Copy size={18} />
                    </button>
                  </div>
                  <div className="p-6 flex-1 bg-slate-50/50">
                    <p className="text-slate-800 text-lg leading-relaxed whitespace-pre-wrap font-medium">
                      {result.suggestedReply}
                    </p>
                  </div>
                  <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-2">
                     <button className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                       Edit
                     </button>
                     <button className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-2">
                       <Send size={16} />
                       Post Reply
                     </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { KnowledgeSource } from '../types';
import { Plus, Globe, Trash2, ExternalLink } from 'lucide-react';

interface KnowledgeBaseProps {
  sources: KnowledgeSource[];
  setSources: React.Dispatch<React.SetStateAction<KnowledgeSource[]>>;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ sources, setSources }) => {
  const [newUrl, setNewUrl] = useState('');
  const [error, setError] = useState('');

  const handleAddSource = () => {
    if (!newUrl) return;
    try {
      new URL(newUrl); // Validate URL format
      const newSource: KnowledgeSource = {
        id: crypto.randomUUID(),
        url: newUrl,
        addedAt: new Date(),
        description: 'External Web Context'
      };
      setSources([...sources, newSource]);
      setNewUrl('');
      setError('');
    } catch (e) {
      setError('Please enter a valid URL (e.g., https://example.com)');
    }
  };

  const handleRemove = (id: string) => {
    setSources(sources.filter(s => s.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-800">Knowledge Base</h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          Add URLs to your business, FAQ, or product pages. The AI will use these links as context when generating replies to comments.
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <label className="block text-sm font-medium text-slate-700 mb-2">Add New Source URL</label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Globe className="text-slate-400" size={18} />
            </div>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://yourbusiness.com/faq"
              className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${
                error ? 'border-red-300 focus:border-red-500' : 'border-slate-300 focus:border-indigo-500'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSource()}
            />
          </div>
          <button
            onClick={handleAddSource}
            className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus size={20} />
            Add Source
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          Active Sources <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{sources.length}</span>
        </h3>
        
        {sources.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-500">
            <Globe size={48} className="mx-auto mb-4 text-slate-300" />
            <p>No sources added yet. Add a URL to get started.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {sources.map((source) => (
              <div key={source.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 hover:shadow-sm transition-shadow group">
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Globe className="text-indigo-600" size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-slate-800 truncate">{source.url}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-2">
                      Added {source.addedAt.toLocaleDateString()}
                      <a href={source.url} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline flex items-center gap-0.5">
                        Visit <ExternalLink size={10} />
                      </a>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleRemove(source.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove source"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

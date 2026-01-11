import React from 'react';
import { SocialPost } from '../types';
import { Facebook, Instagram, Film, Image as ImageIcon, Power, MessageCircle } from 'lucide-react';

interface PostManagerProps {
  posts: SocialPost[];
  togglePostMonitoring: (id: string) => void;
}

export const PostManager: React.FC<PostManagerProps> = ({ posts, togglePostMonitoring }) => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-slate-800">Content Management</h2>
        <p className="text-slate-500">
          Select which Posts and Reels the AI should actively monitor and reply to.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div 
            key={post.id} 
            className={`group relative bg-white rounded-xl border overflow-hidden transition-all duration-300 ${
              post.monitoringEnabled 
                ? 'border-indigo-200 shadow-md ring-1 ring-indigo-50' 
                : 'border-slate-200 opacity-90 hover:opacity-100'
            }`}
          >
            {/* Image Placeholder / Thumbnail */}
            <div className="h-48 bg-slate-100 relative overflow-hidden">
              <img 
                src={post.thumbnailUrl} 
                alt="Post thumbnail" 
                className={`w-full h-full object-cover transition-transform duration-500 ${post.monitoringEnabled ? 'group-hover:scale-105' : 'grayscale'}`}
              />
              <div className="absolute top-3 right-3 flex gap-2">
                 <div className={`p-1.5 rounded-lg shadow-sm ${
                   post.platform === 'facebook' ? 'bg-blue-600 text-white' : 'bg-pink-600 text-white'
                 }`}>
                   {post.platform === 'facebook' ? <Facebook size={14} /> : <Instagram size={14} />}
                 </div>
                 <div className="p-1.5 rounded-lg bg-black/50 text-white backdrop-blur-sm">
                   {post.type === 'reel' ? <Film size={14} /> : <ImageIcon size={14} />}
                 </div>
              </div>
              
              {/* Status Badge */}
              <div className="absolute bottom-3 left-3">
                 <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide backdrop-blur-md ${
                   post.monitoringEnabled 
                    ? 'bg-green-500/90 text-white shadow-sm' 
                    : 'bg-slate-800/60 text-slate-200'
                 }`}>
                   {post.monitoringEnabled ? 'AI Active' : 'AI Paused'}
                 </span>
              </div>
            </div>

            <div className="p-5">
              <p className="text-slate-800 text-sm font-medium line-clamp-2 h-10 mb-4">
                {post.caption}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <MessageCircle size={16} />
                  <span>{post.commentsCount} comments</span>
                </div>
                
                <button
                  onClick={() => togglePostMonitoring(post.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    post.monitoringEnabled
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                  }`}
                >
                  <Power size={16} />
                  {post.monitoringEnabled ? 'Disable' : 'Enable AI'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

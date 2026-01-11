import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Analyzer } from './components/Analyzer';
import { KnowledgeBase } from './components/KnowledgeBase';
import { Integrations } from './components/Integrations';
import { LiveMonitor } from './components/LiveMonitor';
import { PostManager } from './components/PostManager';
import { ViewState, KnowledgeSource, Integration, SocialPost, ReplyMode } from './types';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [replyMode, setReplyMode] = useState<ReplyMode>('automatic');
  
  // Shared state for Knowledge Base
  const [knowledgeSources, setKnowledgeSources] = useState<KnowledgeSource[]>([
    {
      id: 'default-1',
      url: 'https://example.com/shipping-policy',
      addedAt: new Date(),
      description: 'Default Shipping Policy'
    }
  ]);

  // Shared state for Integrations
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: '1', name: 'Facebook Page', icon: 'facebook', connected: true, pageName: 'SocialReply Official' },
    { id: '2', name: 'Instagram Business', icon: 'instagram', connected: true, pageName: '@socialreply_ai' }
  ]);

  // Shared state for Posts
  const [posts, setPosts] = useState<SocialPost[]>([
    {
      id: 'p1',
      platform: 'instagram',
      type: 'reel',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&q=80',
      caption: 'Unboxing our new summer collection! ☀️ #summer #fashion',
      postedAt: new Date(),
      monitoringEnabled: true,
      commentsCount: 124
    },
    {
      id: 'p2',
      platform: 'facebook',
      type: 'post',
      thumbnailUrl: 'https://images.unsplash.com/photo-1562577309-4932fdd64cd1?w=400&q=80',
      caption: 'Big announcement coming soon. Stay tuned!',
      postedAt: new Date(),
      monitoringEnabled: true,
      commentsCount: 45
    },
    {
      id: 'p3',
      platform: 'instagram',
      type: 'post',
      thumbnailUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80',
      caption: 'Meet the team behind the magic.',
      postedAt: new Date(),
      monitoringEnabled: false,
      commentsCount: 89
    },
     {
      id: 'p4',
      platform: 'instagram',
      type: 'reel',
      thumbnailUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
      caption: 'Limited time offer on sneakers! 👟',
      postedAt: new Date(),
      monitoringEnabled: true,
      commentsCount: 230
    }
  ]);

  const toggleIntegration = (id: string) => {
    setIntegrations(integrations.map(int => 
      int.id === id ? { ...int, connected: !int.connected } : int
    ));
  };

  const togglePostMonitoring = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id ? { ...post, monitoringEnabled: !post.monitoringEnabled } : post
    ));
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'live-monitor':
        return <LiveMonitor 
          knowledgeSources={knowledgeSources} 
          integrations={integrations} 
          replyMode={replyMode}
          posts={posts}
        />;
      case 'post-manager':
        return <PostManager posts={posts} togglePostMonitoring={togglePostMonitoring} />;
      case 'analyzer':
        return <Analyzer knowledgeSources={knowledgeSources} />;
      case 'knowledge-base':
        return <KnowledgeBase sources={knowledgeSources} setSources={setKnowledgeSources} />;
      case 'integrations':
        return <Integrations 
          integrations={integrations} 
          toggleIntegration={toggleIntegration}
          replyMode={replyMode}
          setReplyMode={setReplyMode}
        />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} setCurrentView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
}

export default App;

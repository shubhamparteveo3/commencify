export interface CommentAnalysis {
  isScam: boolean;
  scamScore: number; // 0-100
  sentiment: 'Positive' | 'Negative' | 'Neutral' | 'Inquisitive';
  analysis: string;
  suggestedReply: string;
}

export interface AnalyzedComment {
  id: string;
  originalText: string;
  timestamp: Date;
  result: CommentAnalysis;
}

export interface KnowledgeSource {
  id: string;
  url: string;
  description?: string;
  addedAt: Date;
}

export interface Integration {
  id: string;
  name: string;
  icon: 'facebook' | 'instagram';
  connected: boolean;
  pageName?: string;
}

export type ReplyMode = 'automatic' | 'manual_review';

export interface SocialPost {
  id: string;
  platform: 'facebook' | 'instagram';
  type: 'post' | 'reel';
  thumbnailUrl: string;
  caption: string;
  postedAt: Date;
  monitoringEnabled: boolean;
  commentsCount: number;
}

export interface WebhookEvent {
  id: string;
  postId?: string;
  platform: 'facebook' | 'instagram';
  user: string;
  comment: string;
  timestamp: Date;
  status: 'pending' | 'processing' | 'replied' | 'hidden' | 'failed' | 'needs_review';
  analysis?: CommentAnalysis;
}

export type ViewState = 'dashboard' | 'analyzer' | 'knowledge-base' | 'integrations' | 'live-monitor' | 'post-manager';

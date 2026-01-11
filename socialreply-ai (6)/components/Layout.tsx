import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, MessageSquareText, Database, Settings, Menu, X, Activity, Link2, Grid } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, setCurrentView, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        currentView === view
          ? 'bg-indigo-600 text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <MessageSquareText className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold text-slate-800">SocialReply AI</h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="live-monitor" icon={Activity} label="Live Monitor" />
          <NavItem view="post-manager" icon={Grid} label="Content Manager" />
          <NavItem view="analyzer" icon={MessageSquareText} label="Comment Analyzer" />
          <NavItem view="knowledge-base" icon={Database} label="Knowledge Base" />
          <NavItem view="integrations" icon={Settings} label="Settings" />
        </nav>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white z-20 border-b border-slate-200 flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <MessageSquareText className="text-white" size={20} />
          </div>
          <h1 className="text-lg font-bold text-slate-800">SocialReply AI</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-600">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-10 bg-white pt-20 px-4 space-y-2">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="live-monitor" icon={Activity} label="Live Monitor" />
          <NavItem view="post-manager" icon={Grid} label="Content Manager" />
          <NavItem view="analyzer" icon={MessageSquareText} label="Comment Analyzer" />
          <NavItem view="knowledge-base" icon={Database} label="Knowledge Base" />
          <NavItem view="integrations" icon={Settings} label="Settings" />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:p-8 p-4 pt-20 md:pt-8">
        <div className="max-w-6xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

import { Zap } from 'lucide-react';

interface HeaderProps {
  onLogout?: () => void;
}

const Header = ({ onLogout: _ }: HeaderProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-background/90 backdrop-blur-xl border-b border-border">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm text-text tracking-tight">AI 热点追踪</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-textMuted font-mono">BETA</span>
          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-soft ml-1" title="系统正常" />
        </div>
      </div>
    </header>
  );
};
export default Header;

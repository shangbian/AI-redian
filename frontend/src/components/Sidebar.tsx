import { formatHotness, formatRelativeTime } from '../utils/date';
import { TrendingUp, BookOpen, Newspaper, Users, Zap, Flame } from 'lucide-react';

interface SidebarProps {
  topHotspots: any[];
  activeNav: string;
  onNavChange: (nav: string) => void;
  onHotspotClick: (id: string) => void;
}

const Sidebar = ({ topHotspots, activeNav, onNavChange, onHotspotClick }: SidebarProps) => {
  const navItems = [
    { icon: Zap, label: '实时热点' },
    { icon: TrendingUp, label: '热度趋势' },
    { icon: BookOpen, label: '学术论文' },
    { icon: Newspaper, label: '行业新闻' },
    { icon: Users, label: '投资动态' },
  ];

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 0:
        return 'text-hotness-high';
      case 1:
        return 'text-orange-500';
      case 2:
        return 'text-primary';
      default:
        return 'text-textMuted';
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 0:
        return 'bg-hotness-high';
      case 1:
        return 'bg-orange-500';
      case 2:
        return 'bg-primary';
      default:
        return 'bg-border';
    }
  };

  return (
    <aside className="w-72 border-r border-border bg-background flex-shrink-0 hidden xl:block">
      <div className="p-6">
        {/* 分类导航 */}
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-4">
            分类导航
          </h3>
          <nav className="space-y-1">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;
              return (
                <button
                  key={index}
                  onClick={() => onNavChange(item.label)}
                  className={`w-full flex items-center px-4 py-3 rounded-xl border-l-2 transition-all duration-300 group ${
                    isActive
                      ? 'text-text bg-primaryMuted border-primary shadow-sm'
                      : 'text-textMuted hover:text-text hover:bg-card border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mr-3 ${isActive ? 'text-primary' : 'group-hover:text-primary'}`}
                    strokeWidth={2}
                  />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* 热度排行榜 */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
              热度排行榜
            </h3>
            <Flame size={16} className="text-hotness-high" />
          </div>
          <div className="space-y-2">
            {topHotspots.length === 0 ? (
              <div className="text-textMuted text-sm py-8 text-center">
                暂无数据
              </div>
            ) : (
              topHotspots.map((hotspot, index) => (
                <div
                  key={hotspot.id}
                  onClick={() => onHotspotClick(hotspot.id)}
                  className="flex items-start space-x-3 p-4 hover:bg-card rounded-xl transition-all duration-300 cursor-pointer group border border-transparent hover:border-border hover:shadow-sm"
                >
                  <div className={`w-6 h-6 rounded-lg ${getRankBg(index)} flex items-center justify-center text-text font-bold text-xs flex-shrink-0`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text break-words group-hover:text-primary transition-colors leading-relaxed">
                      {hotspot.title}
                    </p>
                    <p className="text-xs text-textMuted mt-1">
                      {formatRelativeTime(hotspot.publishedAt)}
                    </p>
                  </div>
                  <span className={`text-sm font-bold ${getRankColor(index)} flex-shrink-0`}>
                    {formatHotness(hotspot.hotness)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

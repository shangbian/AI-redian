import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, RefreshCw, ChevronDown, X, Filter, Sparkles, LayoutGrid, List, LogOut, Calendar, Bot } from 'lucide-react';
import Header from '../components/Header';
import HotspotCard from '../components/HotspotCard';
import TopicsPanel from '../components/TopicsPanel';
import { useHotspotStore } from '../store/hotspotStore';
import { getHotspots, triggerSync, triggerKeywordSearch, analyzeHotspot } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';

const SOURCE_GROUPS = [
  { id: 'all', label: '全部', sources: [] },
  { id: 'domestic', label: '国内', sources: ['zhihu', 'juejin', '36kr', 'weibo'] },
  { id: 'foreign', label: '国外', sources: ['hackernews', 'exa', 'twitter', 'arxiv', 'newsapi'] },
  { id: 'arxiv', label: 'ArXiv', sources: ['arxiv'] },
  { id: 'hackernews', label: 'HackerNews', sources: ['hackernews'] },
  { id: 'twitter', label: 'Twitter/X', sources: ['twitter', 'exa'] },
];

const DATE_FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'today', label: '今天' },
  { id: 'yesterday', label: '昨天' },
  { id: 'dayBefore', label: '前天' },
  { id: '7days', label: '近7天' },
];

const AI_AUTHORS = [
  { id: 'altman', label: '奥特曼', keywords: ['Sam Altman', 'altman', '奥特曼'] },
  { id: 'musk', label: '马斯克', keywords: ['Elon Musk', 'musk', '马斯克'] },
  { id: 'lifei', label: '李飞飞', keywords: ['Fei-Fei Li', 'fei-fei', '李飞飞', 'feifei'] },
  { id: 'lecun', label: '杨立昆', keywords: ['Yann LeCun', 'lecun', '杨立昆'] },
  { id: 'huang', label: '黄仁勋', keywords: ['Jensen Huang', 'huang', '黄仁勋', 'nvidia ceo'] },
  { id: 'hinton', label: 'Hinton', keywords: ['Geoffrey Hinton', 'hinton', '辛顿'] },
  { id: 'amodei', label: 'Amodei', keywords: ['Dario Amodei', 'amodei', 'anthropic ceo'] },
  { id: 'ng', label: '吴恩达', keywords: ['Andrew Ng', '吴恩达', 'andrewng'] },
  { id: 'zuckerberg', label: '扎克伯格', keywords: ['Zuckerberg', '扎克伯格', 'mark zuckerberg'] },
  { id: 'hassabis', label: 'Hassabis', keywords: ['Demis Hassabis', 'hassabis', 'deepmind'] },
];

const SOURCE_LABELS: Record<string, string> = {
  zhihu: '知乎', juejin: '掘金', '36kr': '36氪', weibo: '微博',
  hackernews: 'HN', exa: 'Exa', twitter: 'X', arxiv: 'arXiv', newsapi: 'News',
};

function getDateRange(filterId: string): [Date, Date] | null {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (filterId === 'today') {
    return [startOfToday, new Date(startOfToday.getTime() + 86400000)];
  }
  if (filterId === 'yesterday') {
    const start = new Date(startOfToday.getTime() - 86400000);
    return [start, startOfToday];
  }
  if (filterId === 'dayBefore') {
    const start = new Date(startOfToday.getTime() - 86400000 * 2);
    const end = new Date(startOfToday.getTime() - 86400000);
    return [start, end];
  }
  if (filterId === '7days') {
    return [new Date(startOfToday.getTime() - 86400000 * 7), new Date()];
  }
  return null;
}

const HomePage = () => {
  const navigate = useNavigate();
  const { hotspots, loading, setHotspots, setTotal, setLoading, setError } = useHotspotStore();

  const [activeGroup, setActiveGroup] = useState('all');
  const [sortBy, setSortBy] = useState<'time' | 'hotness'>('hotness');
  const [search, setSearch] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncKeyword, setSyncKeyword] = useState('');
  const [showSyncPanel, setShowSyncPanel] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [dateFilter, setDateFilter] = useState('all');
  const [aiAuthor, setAiAuthor] = useState<string | null>(null);
  const [, setTotalLocal] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchHotspots(); }, [sortBy]);

  useEffect(() => {
    if (hotspots.length === 0) return;
    const top9NoAnalysis = hotspots
      .filter(h => !h.keyPoints || h.keyPoints.length === 0)
      .slice(0, 9);
    if (top9NoAnalysis.length === 0) return;

    let cancelled = false;
    const runSequential = async () => {
      for (const h of top9NoAnalysis) {
        if (cancelled) break;
        try {
          const res = await analyzeHotspot(h.id);
          if (!cancelled && res.data?.keyPoints?.length > 0) {
            setHotspots(hotspots.map(item =>
              item.id === h.id
                ? { ...item, keyPoints: res.data.keyPoints, creativeSuggestions: res.data.creativeSuggestions }
                : item
            ));
          }
        } catch (_) {}
      }
    };
    runSequential();
    return () => { cancelled = true; };
  }, [hotspots.length]);

  const fetchHotspots = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getHotspots({ sortBy, limit: 100 });
      setHotspots(res.data);
      setTotal(res.total);
      setTotalLocal(res.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let items = hotspots;

    // 来源过滤
    if (activeGroup !== 'all') {
      const group = SOURCE_GROUPS.find(g => g.id === activeGroup);
      if (group?.sources.length) {
        items = items.filter(h => group.sources.includes(h.source));
      }
    }

    // 日期过滤
    const dateRange = getDateRange(dateFilter);
    if (dateRange) {
      const [start, end] = dateRange;
      items = items.filter(h => {
        const d = new Date(h.publishedAt);
        return d >= start && d < end;
      });
    }

    // AI 作者过滤
    if (aiAuthor) {
      const authorDef = AI_AUTHORS.find(a => a.id === aiAuthor);
      if (authorDef) {
        const kws = authorDef.keywords.map(k => k.toLowerCase());
        items = items.filter(h => {
          const text = `${h.title} ${h.rawContent || ''} ${h.author || ''}`.toLowerCase();
          return kws.some(kw => text.includes(kw));
        });
      }
    }

    // 搜索过滤
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(h =>
        h.title.toLowerCase().includes(q) ||
        (h.keyPoints || []).some(p => p.toLowerCase().includes(q))
      );
    }

    return items;
  }, [hotspots, activeGroup, search, dateFilter, aiAuthor]);

  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    hotspots.forEach(h => { counts[h.source] = (counts[h.source] || 0) + 1; });
    return counts;
  }, [hotspots]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      if (syncKeyword.trim()) {
        await triggerKeywordSearch({ keyword: syncKeyword.trim(), limit: 30 });
        setSyncMsg(`检索"${syncKeyword}"已触发，约1分钟后刷新`);
      } else {
        await triggerSync();
        setSyncMsg('全量同步已触发，约1分钟后刷新');
      }
      setTimeout(() => { fetchHotspots(); setSyncMsg(null); setShowSyncPanel(false); }, 8000);
    } catch (e: any) {
      setSyncMsg('触发失败：' + e.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleCardDetail = (id: string, showSuggestions = false) => {
    navigate(showSuggestions ? `/hotspots/${id}?showSuggestions=true` : `/hotspots/${id}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogout={handleLogout} />

      <main className="pt-14">
        {/* ── Filter Bar ───────────────────────────────── */}
        <div className="sticky top-14 z-40 bg-background/95 backdrop-blur-xl border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">

            {/* 行1：来源 tabs + 视图切换 + 操作 */}
            <div className="flex items-center gap-2 h-12 overflow-x-auto scrollbar-thin">
              {SOURCE_GROUPS.map(group => (
                <button key={group.id} onClick={() => setActiveGroup(group.id)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
                    activeGroup === group.id ? 'bg-primary text-white' : 'text-textSecondary hover:text-text hover:bg-surface'
                  }`}>
                  {group.label}
                </button>
              ))}

              <div className="h-4 w-px bg-border flex-shrink-0 mx-1" />

              {/* 搜索 */}
              <div className="relative flex-1 min-w-32 max-w-56">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-textMuted" />
                <input ref={searchRef} type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="过滤..."
                  className="w-full bg-surface border border-border rounded-md pl-7 pr-6 py-1.5 text-xs text-text placeholder-textMuted focus:outline-none focus:border-primary/50 transition-colors" />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-textMuted hover:text-text">
                    <X size={11} />
                  </button>
                )}
              </div>

              {/* 右侧操作 */}
              <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
                {/* 视图切换 */}
                <div className="flex items-center bg-surface border border-border rounded-md p-0.5">
                  <button onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded transition-colors ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-textMuted hover:text-text'}`}>
                    <LayoutGrid size={12} />
                  </button>
                  <button onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'text-textMuted hover:text-text'}`}>
                    <List size={12} />
                  </button>
                </div>

                {/* 排序 */}
                <div className="relative">
                  <select value={sortBy} onChange={e => setSortBy(e.target.value as 'time' | 'hotness')}
                    className="appearance-none bg-surface border border-border rounded-md pl-2.5 pr-6 py-1.5 text-xs text-textSecondary focus:outline-none focus:border-primary/50 cursor-pointer transition-colors hover:border-borderHover">
                    <option value="hotness">按热度</option>
                    <option value="time">最新</option>
                  </select>
                  <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-textMuted pointer-events-none" />
                </div>

                {/* 生成选题 */}
                <button onClick={() => setShowTopics(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primaryMuted border border-primaryBorder text-primary hover:bg-primary hover:text-white transition-all">
                  <Sparkles size={12} />选题
                </button>

                {/* 同步 */}
                <button onClick={() => setShowSyncPanel(p => !p)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${
                    showSyncPanel ? 'bg-primary text-white border-primary' : 'bg-surface border-border text-textSecondary hover:text-text hover:border-borderHover'
                  }`}>
                  <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />同步
                </button>

                {/* 登出 */}
                <button onClick={handleLogout} className="p-1.5 text-textMuted hover:text-text hover:bg-surface rounded-md transition-colors" title="退出登录">
                  <LogOut size={14} />
                </button>
              </div>
            </div>

            {/* 行2：日期筛选 + AI作者筛选 */}
            <div className="flex items-center gap-2 pb-2 overflow-x-auto scrollbar-thin">
              {/* 日期 */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Calendar size={11} className="text-textMuted flex-shrink-0" />
                {DATE_FILTERS.map(df => (
                  <button key={df.id} onClick={() => setDateFilter(df.id)}
                    className={`px-2.5 py-1 rounded text-xs transition-all ${
                      dateFilter === df.id ? 'bg-primary/20 text-primary border border-primary/30' : 'text-textMuted hover:text-text'
                    }`}>
                    {df.label}
                  </button>
                ))}
              </div>

              <div className="h-3 w-px bg-border flex-shrink-0" />

              {/* AI作者 */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Bot size={11} className="text-textMuted flex-shrink-0" />
                {AI_AUTHORS.map(author => (
                  <button key={author.id}
                    onClick={() => setAiAuthor(aiAuthor === author.id ? null : author.id)}
                    className={`px-2.5 py-1 rounded text-xs transition-all flex-shrink-0 ${
                      aiAuthor === author.id ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' : 'text-textMuted hover:text-text'
                    }`}>
                    {author.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 同步面板 */}
            {showSyncPanel && (
              <div className="pb-3 animate-slide-up">
                <div className="flex items-center gap-2 mt-1">
                  <input type="text" value={syncKeyword} onChange={e => setSyncKeyword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSync()}
                    placeholder="关键词（留空=默认 AI 热点）"
                    className="flex-1 max-w-xs bg-surface border border-border rounded-md px-3 py-1.5 text-xs text-text placeholder-textMuted focus:outline-none focus:border-primary/50" />
                  <button onClick={handleSync} disabled={syncing}
                    className="px-3 py-1.5 bg-primary text-white text-xs rounded-md hover:bg-primaryHover disabled:opacity-40 transition-all">
                    {syncing ? '触发中...' : '立即同步'}
                  </button>
                  <button onClick={fetchHotspots}
                    className="px-3 py-1.5 bg-surface border border-border text-xs text-textSecondary rounded-md hover:text-text transition-all">
                    刷新列表
                  </button>
                  {syncMsg && <span className="text-xs text-success">{syncMsg}</span>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── 内容区 ────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {/* 统计行 */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3 text-xs text-textMuted">
              <span>
                共 <span className="text-text font-medium">{filtered.length}</span> 条
                {(search || dateFilter !== 'all' || aiAuthor) && <span className="ml-1">（过滤自 {hotspots.length}）</span>}
              </span>
              <div className="hidden sm:flex items-center gap-1.5">
                {Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([src, count]) => (
                  <button key={src}
                    onClick={() => {
                      const group = SOURCE_GROUPS.find(g => g.sources.includes(src));
                      if (group) setActiveGroup(group.id);
                    }}
                    className="px-1.5 py-0.5 bg-surface border border-border rounded text-xs text-textMuted hover:text-text hover:border-borderHover transition-colors">
                    {SOURCE_LABELS[src] || src} {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4" : "space-y-2"}>
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className={`bg-surface rounded-xl border border-border animate-pulse ${viewMode === 'grid' ? 'h-52' : 'h-16'}`} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-14 h-14 bg-surface border border-border rounded-2xl flex items-center justify-center mb-4">
                <Filter size={20} className="text-textMuted" />
              </div>
              <p className="text-textSecondary text-sm mb-1">
                {search ? `未找到含"${search}"的热点` : dateFilter !== 'all' ? '该时间段暂无数据' : '暂无数据'}
              </p>
              <p className="text-textMuted text-xs mb-4">
                {search ? '换个关键词试试' : dateFilter !== 'all' ? '切换时间范围或同步新数据' : '点击"同步"抓取最新热点'}
              </p>
              <div className="flex gap-2">
                {(search || dateFilter !== 'all' || aiAuthor) && (
                  <button onClick={() => { setSearch(''); setDateFilter('all'); setAiAuthor(null); }}
                    className="text-xs text-primary hover:underline">清除筛选</button>
                )}
                {!search && (
                  <button onClick={() => { setShowSyncPanel(true); handleSync(); }}
                    className="px-4 py-2 bg-primary text-white text-xs rounded-lg hover:bg-primaryHover transition-all">
                    立即同步
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className={`animate-fade-in ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'space-y-2'}`}>
              {filtered.map(hotspot => (
                <HotspotCard key={hotspot.id} hotspot={hotspot} viewMode={viewMode}
                  onDetail={(showSuggestions) => handleCardDetail(hotspot.id, showSuggestions)} />
              ))}
            </div>
          )}
        </div>
      </main>

      {showTopics && <TopicsPanel onClose={() => setShowTopics(false)} />}
    </div>
  );
};

export default HomePage;

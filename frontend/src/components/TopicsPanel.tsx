import { useState, useEffect } from 'react';
import { X, Sparkles, ExternalLink, ChevronDown, ChevronUp, BookOpen, Users, Lightbulb, FileText, Zap, History, ArrowLeft, Trash2, Clock } from 'lucide-react';
import { generateTopics, getTopicsSessions, getTopicsSession, deleteTopicSession } from '../services/api';

interface RefArticle {
  id?: string;
  title: string;
  source: string;
  url: string;
  hotness?: number;
}

interface Topic {
  title: string;
  angle: string;
  hook: string;
  audience: string;
  format: string;
  refArticles: RefArticle[];
  direction: { opening: string; body: string[]; closing: string };
}

interface TopicsResult {
  id?: string;
  topics: Topic[];
  generatedAt: string;
  basedOn: number;
}

interface SessionSummary {
  id: string;
  first_topic: string;
  based_on: number;
  created_at: string;
}

const TOPIC_COLORS = [
  'from-violet-500/10 border-violet-500/20',
  'from-blue-500/10 border-blue-500/20',
  'from-emerald-500/10 border-emerald-500/20',
  'from-orange-500/10 border-orange-500/20',
  'from-pink-500/10 border-pink-500/20',
];
const TOPIC_ACCENTS = ['text-violet-400','text-blue-400','text-emerald-400','text-orange-400','text-pink-400'];
const TOPIC_DOTS = ['bg-violet-400','bg-blue-400','bg-emerald-400','bg-orange-400','bg-pink-400'];

interface TopicsPanelProps { onClose: () => void; }

type View = 'generate' | 'history';

export default function TopicsPanel({ onClose }: TopicsPanelProps) {
  const [view, setView] = useState<View>('generate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TopicsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  useEffect(() => {
    if (view === 'history') loadSessions();
  }, [view]);

  const loadSessions = async () => {
    setSessionsLoading(true);
    try {
      const res = await getTopicsSessions();
      setSessions(res.data.data || []);
    } catch (_) {}
    setSessionsLoading(false);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setExpanded(0);
    try {
      const res = await generateTopics();
      setResult(res.data);
      setView('generate');
    } catch (e: any) {
      setError(e.response?.data?.error || e.message || '生成失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSession = async (session: SessionSummary) => {
    setSessionsLoading(true);
    try {
      const res = await getTopicsSession(session.id);
      setResult(res.data.data);
      setExpanded(0);
      setView('generate');
    } catch (_) {}
    setSessionsLoading(false);
  };

  const handleDeleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteTopicSession(id);
      setSessions(s => s.filter(x => x.id !== id));
    } catch (_) {}
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Top bar */}
      <header className="flex-shrink-0 h-14 border-b border-border bg-background/95 backdrop-blur flex items-center px-6 gap-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-primary" />
          <span className="font-semibold text-sm text-text">AI 选题生成</span>
        </div>

        {result && view === 'generate' && (
          <span className="text-xs text-textMuted">
            基于 {result.basedOn} 条热点 · {formatTime(result.generatedAt)}
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          {/* 历史 tab */}
          <button onClick={() => setView(view === 'history' ? 'generate' : 'history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              view === 'history' ? 'bg-primary text-white' : 'bg-surface border border-border text-textSecondary hover:text-text'
            }`}>
            <History size={12} />历史记录
          </button>

          {result && view === 'generate' && (
            <button onClick={handleGenerate} disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-border text-xs text-textSecondary rounded-lg hover:text-text hover:border-borderHover transition-all">
              <Zap size={12} />重新生成
            </button>
          )}

          <button onClick={onClose} className="p-1.5 text-textMuted hover:text-text hover:bg-surface rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto scrollbar-thin">

        {/* ── 历史记录视图 ── */}
        {view === 'history' && (
          <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-semibold text-text">历史生成记录</h2>
              <button onClick={handleGenerate}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-primaryHover transition-all">
                <Sparkles size={12} />新建生成
              </button>
            </div>

            {sessionsLoading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <div key={i} className="h-16 bg-surface rounded-xl border border-border animate-pulse" />)}
              </div>
            ) : sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                <History size={32} className="text-textMuted" />
                <p className="text-sm text-textSecondary">暂无历史记录</p>
                <button onClick={handleGenerate}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm rounded-xl hover:bg-primaryHover transition-all">
                  <Sparkles size={14} />立即生成选题
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.map((session) => (
                  <div key={session.id}
                    onClick={() => handleLoadSession(session)}
                    className="flex items-center gap-4 p-4 bg-surface border border-border rounded-xl cursor-pointer hover:border-borderHover hover:bg-surfaceHover transition-all group">
                    <div className="w-9 h-9 bg-primaryMuted border border-primaryBorder rounded-lg flex items-center justify-center flex-shrink-0">
                      <Sparkles size={14} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate group-hover:text-primary transition-colors">
                        {session.first_topic || '选题方案'}
                      </p>
                      <p className="text-xs text-textMuted mt-0.5 flex items-center gap-1.5">
                        <Clock size={10} />{formatTime(session.created_at)}
                        <span>·</span>基于 {session.based_on} 条热点
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <ArrowLeft size={14} className="text-textMuted rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <button
                        onClick={e => handleDeleteSession(e, session.id)}
                        className="p-1.5 text-textMuted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-400/10">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── 生成/结果视图 ── */}
        {view === 'generate' && (
          <>
            {!loading && !result && !error && (
              <div className="flex flex-col items-center justify-center h-full gap-6 px-4">
                <div className="w-16 h-16 bg-primaryMuted border border-primaryBorder rounded-2xl flex items-center justify-center">
                  <Sparkles size={28} className="text-primary" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-semibold text-text mb-2">一键生成选题方案</h2>
                  <p className="text-sm text-textSecondary max-w-sm">
                    AI 将分析近期已同步的热点资讯，为你生成 5 个最具传播价值的选题，包含创作方向与引用文章。
                  </p>
                </div>
                <button onClick={handleGenerate}
                  className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primaryHover transition-all font-medium shadow-lg shadow-primary/20">
                  <Sparkles size={16} />开始生成
                </button>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center h-full gap-5 px-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-2xl bg-primaryMuted border border-primaryBorder flex items-center justify-center">
                    <Sparkles size={24} className="text-primary animate-pulse-soft" />
                  </div>
                  <div className="absolute -inset-1 rounded-[18px] border border-primary/20 animate-ping" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-text mb-1">AI 正在分析热点，生成选题...</p>
                  <p className="text-xs text-textMuted">正在阅读近期资讯，提炼选题方向，约需 15-30 秒</p>
                </div>
                <div className="flex gap-1.5">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center justify-center h-full gap-4">
                <p className="text-sm text-red-400">{error}</p>
                <button onClick={handleGenerate} className="text-xs text-primary hover:underline">重试</button>
              </div>
            )}

            {result && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
                <p className="text-xs text-textMuted mb-6">共生成 {result.topics.length} 个选题方案，点击展开查看详情</p>
                {result.topics.map((topic, idx) => {
                  const isExpanded = expanded === idx;
                  const color = TOPIC_COLORS[idx % TOPIC_COLORS.length];
                  const accent = TOPIC_ACCENTS[idx % TOPIC_ACCENTS.length];
                  const dot = TOPIC_DOTS[idx % TOPIC_DOTS.length];
                  return (
                    <div key={idx} className={`bg-gradient-to-br ${color} border rounded-2xl overflow-hidden transition-all duration-200`}>
                      <button className="w-full text-left px-6 py-4 flex items-start gap-4 hover:bg-white/5 transition-colors"
                        onClick={() => setExpanded(isExpanded ? null : idx)}>
                        <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold mt-0.5 ${dot} bg-opacity-30`}>
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-base text-text mb-1 leading-snug">{topic.title}</h3>
                          <p className="text-xs text-textSecondary line-clamp-2">{topic.hook}</p>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0 mt-0.5">
                          <span className={`text-xs font-medium ${accent} hidden sm:block`}>{topic.format}</span>
                          {isExpanded ? <ChevronUp size={16} className="text-textMuted" /> : <ChevronDown size={16} className="text-textMuted" />}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-6 pb-6 border-t border-white/5">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
                            <div className="space-y-5">
                              <div>
                                <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${accent} mb-2`}>
                                  <Lightbulb size={12} />选题价值
                                </div>
                                <p className="text-sm text-textSecondary leading-relaxed">{topic.angle}</p>
                              </div>
                              <div className="flex gap-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-1 text-xs text-textMuted mb-1.5"><Users size={11} />目标读者</div>
                                  <p className="text-xs text-textSecondary">{topic.audience}</p>
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-1 text-xs text-textMuted mb-1.5"><FileText size={11} />推荐形式</div>
                                  <p className="text-xs text-textSecondary">{topic.format}</p>
                                </div>
                              </div>
                              {topic.refArticles && topic.refArticles.length > 0 && (
                                <div>
                                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-textMuted mb-2">
                                    <BookOpen size={12} />引用文章
                                  </div>
                                  <div className="space-y-1.5">
                                    {topic.refArticles.map((art, i) => (
                                      <a key={i} href={art.url} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2.5 bg-background/40 border border-white/5 rounded-lg hover:bg-background/60 hover:border-white/10 transition-all group"
                                        onClick={e => e.stopPropagation()}>
                                        <span className="text-xs text-textSecondary group-hover:text-text transition-colors line-clamp-1 flex-1">{art.title}</span>
                                        <ExternalLink size={10} className="text-textMuted flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div>
                              <div className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${accent} mb-3`}>
                                <Sparkles size={12} />创作方向
                              </div>
                              <div className="space-y-3">
                                <div className="p-3 bg-background/40 border border-white/5 rounded-xl">
                                  <div className="text-xs text-textMuted font-medium mb-1.5">开篇钩子</div>
                                  <p className="text-xs text-textSecondary leading-relaxed">{topic.direction.opening}</p>
                                </div>
                                <div className="p-3 bg-background/40 border border-white/5 rounded-xl">
                                  <div className="text-xs text-textMuted font-medium mb-2">正文要点</div>
                                  <ol className="space-y-1.5">
                                    {topic.direction.body.map((point, i) => (
                                      <li key={i} className="flex gap-2 text-xs text-textSecondary">
                                        <span className={`flex-shrink-0 w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${accent}`}>{i+1}</span>
                                        <span className="leading-relaxed">{point}</span>
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                                <div className="p-3 bg-background/40 border border-white/5 rounded-xl">
                                  <div className="text-xs text-textMuted font-medium mb-1.5">结尾建议</div>
                                  <p className="text-xs text-textSecondary leading-relaxed">{topic.direction.closing}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

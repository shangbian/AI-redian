import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getHotspotById, exportHotspot, analyzeHotspot } from '../services/api';
import { Hotspot } from '../types';
import { formatHotness, formatRelativeTime } from '../utils/date';
import {
  ArrowLeft, ExternalLink, Copy, Check, Lightbulb,
  Users, Tag, Sparkles, TrendingUp, User, Clock, Loader2,
} from 'lucide-react';

const SOURCE_CONFIG: Record<string, { label: string; color: string }> = {
  hackernews: { label: 'HackerNews', color: '#F97316' },
  zhihu:      { label: '知乎',       color: '#60A5FA' },
  juejin:     { label: '掘金',       color: '#34D399' },
  '36kr':     { label: '36氪',       color: '#4ADE80' },
  weibo:      { label: '微博',       color: '#F87171' },
  arxiv:      { label: 'ArXiv',      color: '#A78BFA' },
  twitter:    { label: 'Twitter/X',  color: '#38BDF8' },
  exa:        { label: 'Exa',        color: '#818CF8' },
  newsapi:    { label: 'NewsAPI',    color: '#6366F1' },
  reddit:     { label: 'Reddit',     color: '#FB923C' },
  github:     { label: 'GitHub',     color: '#9CA3AF' },
};

const DetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hotspot, setHotspot] = useState<Hotspot | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    keyPoints: string[];
    creativeSuggestions: any;
  } | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (id) fetchHotspot(); }, [id]);

  const fetchHotspot = async () => {
    setLoading(true);
    try {
      const res = await getHotspotById(id!);
      const h = res.data;
      setHotspot(h);
      if (h.keyPoints && h.keyPoints.length > 0) {
        setAnalysisData({ keyPoints: h.keyPoints, creativeSuggestions: h.creativeSuggestions });
      } else {
        triggerAnalysis(h.id);
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const triggerAnalysis = async (hotspotId: string) => {
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await analyzeHotspot(hotspotId);
      setAnalysisData(res.data);
    } catch (e: any) {
      setAnalyzeError('AI 分析失败，请重试');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleExport = async () => {
    if (!hotspot) return;
    try {
      const res = await exportHotspot(hotspot.id);
      await navigator.clipboard.writeText(res.data.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { console.error(e); }
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 size={24} className="text-primary animate-spin" />
    </div>
  );

  if (!hotspot) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3">
      <p className="text-textSecondary">热点不存在或已删除</p>
      <button onClick={() => navigate('/')} className="text-xs text-primary hover:underline">返回首页</button>
    </div>
  );

  const src = SOURCE_CONFIG[hotspot.source] || { label: hotspot.source, color: '#8B5CF6' };
  const keyPoints = analysisData?.keyPoints || [];
  const creativeSuggestions = analysisData?.creativeSuggestions;
  const hasCreative = creativeSuggestions &&
    (creativeSuggestions.title || creativeSuggestions.audience || creativeSuggestions.tags?.length);

  return (
    <div className="min-h-screen bg-background text-text">
      <header className="sticky top-0 z-50 h-14 bg-background/90 backdrop-blur-xl border-b border-border flex items-center px-4 sm:px-6 gap-3">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-textSecondary hover:text-text transition-colors flex-shrink-0">
          <ArrowLeft size={14} />返回
        </button>
        <div className="h-4 w-px bg-border" />
        <span className="text-xs text-textMuted truncate flex-1 min-w-0">{hotspot.title}</span>
        <a href={hotspot.url} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-primaryHover transition-all flex-shrink-0">
          <ExternalLink size={12} />查看原文
        </a>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-5 text-xs text-textMuted">
          <span className="font-medium" style={{ color: src.color }}>{src.label}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Clock size={11} />{formatRelativeTime(hotspot.publishedAt)}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><TrendingUp size={11} />热度 {formatHotness(hotspot.hotness)}</span>
          {hotspot.author && (
            <><span>·</span><span className="flex items-center gap-1"><User size={11} />{hotspot.author}</span></>
          )}
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-text leading-tight mb-5 tracking-tight">
          {hotspot.title}
        </h1>

        {hotspot.originalTitle && (
          <p className="text-sm text-textMuted mb-3 italic">原文标题：{hotspot.originalTitle}</p>
        )}

        {hotspot.rawContent && (
          <p className="text-sm text-textSecondary leading-relaxed mb-6 border-l-2 border-border pl-4">
            {hotspot.rawContent}
          </p>
        )}

        <a href={hotspot.url} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-textSecondary hover:text-text hover:border-borderHover transition-all mb-8 max-w-full overflow-hidden">
          <ExternalLink size={14} className="flex-shrink-0 text-primary" />
          <span className="truncate">{hotspot.url}</span>
        </a>

        {/* AI 深度分析 - 始终展开 */}
        <section className="bg-surface border border-border rounded-xl overflow-hidden mb-6">
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border">
            <Sparkles size={15} className="text-primary flex-shrink-0" />
            <span className="text-sm font-semibold text-text">AI 深度分析</span>
            {analyzing && (
              <span className="ml-auto flex items-center gap-1.5 text-xs text-textMuted">
                <Loader2 size={12} className="animate-spin text-primary" />AI 正在分析中...
              </span>
            )}
          </div>
          <div className="px-5 py-4">
            {analyzing ? (
              <div className="space-y-3">
                {[80,95,70].map((w, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-5 h-5 rounded-md bg-border animate-pulse flex-shrink-0" />
                    <div className="flex-1 space-y-1.5 pt-0.5">
                      <div className="h-3 bg-border rounded animate-pulse" style={{ width: w + '%' }} />
                      <div className="h-3 bg-border rounded animate-pulse" style={{ width: (w - 20) + '%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : analyzeError ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-red-400">{analyzeError}</p>
                <button onClick={() => triggerAnalysis(hotspot.id)} className="text-xs text-primary hover:underline">重试</button>
              </div>
            ) : keyPoints.length > 0 ? (
              <ol className="space-y-3">
                {keyPoints.map((point, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-md bg-primaryMuted border border-primaryBorder text-primary text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="text-sm text-textSecondary leading-relaxed">{point}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-textMuted">暂无分析结果</p>
            )}
          </div>
        </section>

        {/* 创作建议 - 始终展开 */}
        {hasCreative && (
          <section className="border border-border rounded-xl mb-6 overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-3.5 bg-surface border-b border-border">
              <Lightbulb size={14} className="text-amber-400" />
              <span className="text-sm font-medium text-text">创作建议</span>
            </div>
            <div className="px-5 py-4 space-y-4">
              {creativeSuggestions.title && (
                <div>
                  <div className="text-xs text-textMuted uppercase tracking-wide mb-1.5">推荐标题</div>
                  <div className="text-sm text-text font-medium">{creativeSuggestions.title}</div>
                </div>
              )}
              {creativeSuggestions.audience && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-textMuted uppercase tracking-wide mb-1.5">
                    <Users size={11} />目标受众
                  </div>
                  <div className="text-sm text-textSecondary">{creativeSuggestions.audience}</div>
                </div>
              )}
              {creativeSuggestions.tags?.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-textMuted uppercase tracking-wide mb-2">
                    <Tag size={11} />推荐标签
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {creativeSuggestions.tags.map((tag: string, i: number) => (
                      <span key={i} className="px-2.5 py-1 bg-primaryMuted text-primary text-xs rounded-md border border-primaryBorder">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <button onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border text-sm text-textSecondary rounded-lg hover:text-text hover:border-borderHover transition-all">
          {copied ? <><Check size={14} className="text-green-400" />已复制 Markdown</> : <><Copy size={14} />导出为 Markdown</>}
        </button>

        {hotspot.related && hotspot.related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xs font-semibold text-textMuted uppercase tracking-wide mb-4">相关热点</h2>
            <div className="space-y-2">
              {hotspot.related.map((r: any) => (
                <button key={r.id} onClick={() => navigate(`/hotspots/${r.id}`)}
                  className="w-full text-left flex items-center gap-3 p-3.5 bg-surface border border-border rounded-xl hover:border-borderHover hover:bg-surfaceHover transition-all group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text line-clamp-1 group-hover:text-primary transition-colors">{r.title}</p>
                    <p className="text-xs text-textMuted mt-0.5">{formatRelativeTime(r.publishedAt)}</p>
                  </div>
                  <ArrowLeft size={14} className="text-textMuted rotate-180 flex-shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default DetailPage;

import { TrendingUp, User, ExternalLink, Lightbulb, FileText, Clock } from "lucide-react";
import { formatHotness, formatRelativeTime } from "../utils/date";

interface HotspotCardProps {
  hotspot: {
    id: string; title: string; source: string; url: string;
    publishedAt: string; hotness: number; keyPoints?: string[];
    rawContent?: string; author?: string; originalTitle?: string;
    creativeSuggestions?: any;
  };
  onDetail: (showSuggestions?: boolean) => void;
  viewMode?: 'grid' | 'list';
}

const SOURCE_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  hackernews: { label: "HackerNews", color: "text-orange-400", dot: "bg-orange-400" },
  zhihu:      { label: "知乎",       color: "text-blue-400",   dot: "bg-blue-400" },
  juejin:     { label: "掘金",       color: "text-cyan-400",   dot: "bg-cyan-400" },
  "36kr":     { label: "36氪",       color: "text-emerald-400",dot: "bg-emerald-400" },
  weibo:      { label: "微博",       color: "text-red-400",    dot: "bg-red-400" },
  arxiv:      { label: "ArXiv",      color: "text-purple-400", dot: "bg-purple-400" },
  twitter:    { label: "Twitter/X",  color: "text-sky-400",    dot: "bg-sky-400" },
  exa:        { label: "Exa",        color: "text-violet-400", dot: "bg-violet-400" },
  newsapi:    { label: "NewsAPI",    color: "text-indigo-400", dot: "bg-indigo-400" },
  reddit:     { label: "Reddit",     color: "text-orange-500", dot: "bg-orange-500" },
  github:     { label: "GitHub",     color: "text-gray-400",   dot: "bg-gray-500" },
};

const getHotnessStyle = (h: number) => {
  if (h >= 8000) return { text: "text-red-400",    bar: "bg-red-400" };
  if (h >= 5000) return { text: "text-amber-400",  bar: "bg-amber-400" };
  if (h >= 2000) return { text: "text-violet-400", bar: "bg-violet-400" };
  return             { text: "text-textMuted",  bar: "bg-border" };
};

export function HotspotCard({ hotspot, onDetail, viewMode = 'grid' }: HotspotCardProps) {
  const src = SOURCE_CONFIG[hotspot.source] || { label: hotspot.source, color: "text-textSecondary", dot: "bg-border" };
  const hs = getHotnessStyle(hotspot.hotness);
  const hasAI = hotspot.keyPoints && hotspot.keyPoints.length > 0;
  const summary = hotspot.rawContent?.trim() || (hotspot.keyPoints && hotspot.keyPoints.length > 0 ? hotspot.keyPoints[0] : null);

  if (viewMode === 'list') {
    return (
      <article
        className="flex items-start gap-4 px-4 py-3.5 bg-surface border border-border rounded-xl cursor-pointer group transition-all duration-150 hover:border-borderHover hover:bg-surfaceHover"
        onClick={() => onDetail()}
      >
        <div className={`w-0.5 self-stretch rounded-full ${hs.bar} opacity-50 group-hover:opacity-100 transition-opacity flex-shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-1.5 h-1.5 rounded-full ${src.dot} flex-shrink-0`} />
            <span className={`text-xs font-medium ${src.color}`}>{src.label}</span>
            {hotspot.author && (
              <>
                <span className="text-textMuted text-xs">·</span>
                <span className="text-xs text-textMuted flex items-center gap-1"><User size={10} />{hotspot.author}</span>
              </>
            )}
            <span className="text-textMuted text-xs ml-auto flex items-center gap-1"><Clock size={10} />{formatRelativeTime(hotspot.publishedAt)}</span>
          </div>
          <h2 className="text-sm font-semibold text-text leading-snug group-hover:text-primary transition-colors duration-150">{hotspot.title}</h2>
          {hotspot.originalTitle && <p className="text-xs text-textMuted italic mt-0.5">原文：{hotspot.originalTitle}</p>}
          {summary && <p className="text-xs text-textSecondary leading-relaxed mt-1 line-clamp-1">{summary}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center gap-1">
            <TrendingUp size={10} className={hs.text} />
            <span className={`text-xs font-semibold ${hs.text}`}>{formatHotness(hotspot.hotness)}</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <a href={hotspot.url} target="_blank" rel="noopener noreferrer"
              className="p-1.5 text-textMuted hover:text-primary transition-colors"
              onClick={e => e.stopPropagation()}>
              <ExternalLink size={12} />
            </a>
            {hasAI && (
              <button className="p-1.5 text-textMuted hover:text-amber-400 transition-colors"
                onClick={e => { e.stopPropagation(); onDetail(true); }}>
                <Lightbulb size={12} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="relative bg-surface border border-border rounded-xl overflow-hidden cursor-pointer group transition-all duration-200 hover:border-borderHover hover:shadow-card-hover hover:-translate-y-px"
      onClick={() => onDetail()}
    >
      <div className={`h-px ${hs.bar} opacity-50 group-hover:opacity-100 transition-opacity`} />
      <div className="p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${src.dot} flex-shrink-0`} />
            <span className={`text-xs font-medium ${src.color}`}>{src.label}</span>
          </div>
          <div className="flex items-center gap-1 text-textMuted">
            <Clock size={10} />
            <span className="text-xs">{formatRelativeTime(hotspot.publishedAt)}</span>
          </div>
        </div>
        <h2 className="text-sm font-semibold text-text leading-snug mb-1 group-hover:text-primary transition-colors duration-150">
          {hotspot.title}
        </h2>
        {hotspot.originalTitle && (
          <p className="text-xs text-textMuted line-clamp-1 mb-2 italic">原文：{hotspot.originalTitle}</p>
        )}
        {hotspot.author && (
          <div className="flex items-center gap-1 mb-2">
            <User size={10} className="text-textMuted flex-shrink-0" />
            <span className="text-xs text-textMuted truncate">{hotspot.author}</span>
          </div>
        )}
        {summary ? (
          <p className="text-xs text-textSecondary leading-relaxed line-clamp-3 mb-3">{summary}</p>
        ) : (
          <p className="text-xs text-textMuted italic mb-3">暂无摘要，点击查看详情</p>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-1">
            <TrendingUp size={11} className={hs.text} />
            <span className={`text-xs font-semibold ${hs.text}`}>{formatHotness(hotspot.hotness)}</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <a href={hotspot.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 px-2 py-1 text-xs text-primary bg-primaryMuted rounded-md border border-primaryBorder"
              onClick={e => e.stopPropagation()}>
              <ExternalLink size={10} />原文
            </a>
            {hasAI && (
              <button className="flex items-center gap-1 px-2 py-1 text-xs text-textSecondary bg-surface border border-border rounded-md hover:text-text transition-colors"
                onClick={e => { e.stopPropagation(); onDetail(true); }}>
                <Lightbulb size={10} />AI
              </button>
            )}
            <button className="flex items-center gap-1 px-2 py-1 text-xs text-textMuted bg-surface border border-border rounded-md hover:text-text transition-colors"
              onClick={e => { e.stopPropagation(); onDetail(false); }}>
              <FileText size={10} />详情
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default HotspotCard;

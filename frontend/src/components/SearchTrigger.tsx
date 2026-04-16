import { useState } from 'react';
import { triggerSync, triggerKeywordSearch } from '../services/api';

interface SearchTriggerProps {
  onComplete?: () => void;
}

const SearchTrigger = ({ onComplete }: SearchTriggerProps) => {
  const [keyword, setKeyword] = useState('');
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = keyword.trim()
        ? await triggerKeywordSearch({ keyword: keyword.trim(), limit })
        : await triggerSync();
      setMsg({ text: res.message, ok: true });
      setTimeout(() => { onComplete?.(); setMsg(null); }, 5000);
    } catch (e: any) {
      setMsg({ text: e.message || '请求失败', ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-card border border-border rounded-xl">
      <div className="text-sm font-medium text-text">手动检索</div>
      <div className="flex gap-2">
        <input
          type="text"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="检索关键词（留空=AI热点默认）"
          className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg text-text placeholder-textMuted focus:outline-none focus:border-primary"
        />
        <select
          value={limit}
          onChange={e => setLimit(Number(e.target.value))}
          className="px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:border-primary"
        >
          <option value={10}>10条</option>
          <option value={20}>20条</option>
          <option value={50}>50条</option>
          <option value={100}>100条</option>
        </select>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primaryHover disabled:opacity-50 transition-all whitespace-nowrap"
        >
          {loading ? '检索中...' : '开始检索'}
        </button>
      </div>
      {msg && (
        <p className={`text-xs ${msg.ok ? 'text-green-400' : 'text-red-400'}`}>{msg.text}</p>
      )}
    </div>
  );
};

export default SearchTrigger;

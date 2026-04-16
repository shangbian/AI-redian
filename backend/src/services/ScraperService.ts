import axios from 'axios';

export interface ScrapedItem {
  title: string;
  url: string;
  source: string;
  publishedAt: Date;
  hotness: number;
  rawContent?: string;
  author?: string;
}

// ─── 国内数据源 ───────────────────────────────────────────

async function scrapeZhihu(): Promise<ScrapedItem[]> {
  try {
    const res = await axios.get('https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Cookie': '' },
      timeout: 10000,
    });
    return (res.data?.data || []).slice(0, 10).map((item: any, i: number) => ({
      title: item.target?.title || item.brief || '',
      url: `https://www.zhihu.com/question/${item.target?.id}`,
      source: 'zhihu',
      publishedAt: new Date(),
      hotness: 10000 - i * 500,
      author: item.target?.author?.name || '',
    })).filter((x: ScrapedItem) => x.title);
  } catch (e: any) {
    console.error('Zhihu scraper error:', e?.message);
    return [];
  }
}

async function scrape36kr(): Promise<ScrapedItem[]> {
  try {
    const res = await axios.get('https://36kr.com/api/mis/nav/home/nav/newsflash', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const items = res.data?.data?.hotRankList || res.data?.data?.itemList || [];
    return items.slice(0, 10).map((item: any, i: number) => ({
      title: item.title || item.widgetTitle || '',
      url: `https://36kr.com/p/${item.id}`,
      source: '36kr',
      publishedAt: new Date(item.publishTime || Date.now()),
      hotness: 9000 - i * 400,
      author: item.authorName || item.author?.name || '',
    })).filter((x: ScrapedItem) => x.title);
  } catch (e: any) {
    console.error('36kr scraper error:', e?.message);
    return [];
  }
}

async function scrapeJuejin(): Promise<ScrapedItem[]> {
  try {
    const res = await axios.post('https://api.juejin.cn/recommend_api/v1/article/recommend_all_feed',
      { id_type: 2, sort_type: 200, cate_id: '6809637767543259144', limit: 10 },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
    );
    return (res.data?.data || []).slice(0, 10).map((item: any, i: number) => ({
      title: item.item_info?.article_info?.title || '',
      url: `https://juejin.cn/post/${item.item_info?.article_id}`,
      source: 'juejin',
      publishedAt: new Date((item.item_info?.article_info?.ctime || 0) * 1000),
      hotness: 8000 - i * 300,
      rawContent: item.item_info?.article_info?.brief_content,
      author: item.item_info?.author_user_info?.user_name || '',
    })).filter((x: ScrapedItem) => x.title);
  } catch (e: any) {
    console.error('Juejin scraper error:', e?.message);
    return [];
  }
}

async function scrapeWeibo(): Promise<ScrapedItem[]> {
  try {
    const res = await axios.get('https://weibo.com/ajax/side/hotSearch', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });
    const items = res.data?.data?.realtime || [];
    return items.slice(0, 10).map((item: any, i: number) => ({
      title: item.note || item.word || '',
      url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.word || '')}`,
      source: 'weibo',
      publishedAt: new Date(),
      hotness: 15000 - i * 1000,
    })).filter((x: ScrapedItem) => x.title);
  } catch (e: any) {
    console.error('Weibo scraper error:', e?.message);
    return [];
  }
}

// ─── 国外数据源 ───────────────────────────────────────────

async function scrapeHackerNews(keyword?: string, limit = 10): Promise<ScrapedItem[]> {
  try {
    let ids: number[];
    if (keyword) {
      const res = await axios.get(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(keyword)}&tags=story&hitsPerPage=${limit}`, { timeout: 10000 });
      return (res.data?.hits || []).slice(0, limit).map((item: any, i: number) => ({
        title: item.title || '',
        url: item.url || `https://news.ycombinator.com/item?id=${item.objectID}`,
        source: 'hackernews',
        publishedAt: new Date(item.created_at),
        hotness: 7000 - i * 300,
        author: item.author || '',
      })).filter((x: ScrapedItem) => x.title);
    }
    const topRes = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json', { timeout: 10000 });
    ids = (topRes.data || []).slice(0, limit);
    const items = await Promise.all(ids.map((id: number) =>
      axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { timeout: 8000 })
        .then(r => r.data).catch(() => null)
    ));
    return items.filter(Boolean).map((item: any, i: number) => ({
      title: item.title || '',
      url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
      source: 'hackernews',
      publishedAt: new Date(item.time * 1000),
      hotness: 7000 - i * 300,
      author: item.by || '',
    })).filter((x: ScrapedItem) => x.title);
  } catch (e: any) {
    console.error('HackerNews scraper error:', e?.message);
    return [];
  }
}

async function scrapeNewsAPI(keyword = 'artificial intelligence', limit = 10): Promise<ScrapedItem[]> {
  const key = process.env.NEWSAPI_KEY;
  if (!key) return [];
  try {
    const q = keyword || 'artificial intelligence AI';
    // Try top-headlines first (more reliable), fallback to everything
    const res = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: { q, pageSize: limit, category: 'technology', language: 'en', apiKey: key },
      timeout: 10000,
    });
    const articles = res.data?.articles || [];
    if (articles.length === 0) {
      // Fallback to everything
      const res2 = await axios.get('https://newsapi.org/v2/everything', {
        params: { q, pageSize: limit, sortBy: 'publishedAt', language: 'en', apiKey: key },
        timeout: 10000,
      });
      return (res2.data?.articles || []).slice(0, limit).map((item: any, i: number) => ({
        title: item.title || '',
        url: item.url || '',
        source: 'newsapi',
        publishedAt: new Date(item.publishedAt),
        hotness: 6000 - i * 200,
        rawContent: item.description,
        author: item.author || item.source?.name || '',
      })).filter((x: ScrapedItem) => x.title && !x.title.includes('[Removed]'));
    }
    return articles.slice(0, limit).map((item: any, i: number) => ({
      title: item.title || '',
      url: item.url || '',
      source: 'newsapi',
      publishedAt: new Date(item.publishedAt),
      hotness: 6000 - i * 200,
      rawContent: item.description,
      author: item.author || item.source?.name || '',
    })).filter((x: ScrapedItem) => x.title && !x.title.includes('[Removed]'));
  } catch (e: any) {
    console.error('NewsAPI scraper error:', e?.message);
    return [];
  }
}

async function scrapeExa(keyword = 'AI hot topics', limit = 10, includeTwitter = true): Promise<ScrapedItem[]> {
  const key = process.env.EXA_API_KEY;
  if (!key) return [];
  try {
    const queries = includeTwitter
      ? [keyword, `site:x.com OR site:twitter.com ${keyword}`]
      : [keyword];

    const results: ScrapedItem[] = [];
    for (const q of queries) {
      const res = await axios.post('https://api.exa.ai/search', {
        query: q,
        numResults: Math.ceil(limit / queries.length),
        useAutoprompt: true,
        type: 'neural',
        startPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      }, {
        headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
        timeout: 15000,
      });
      const source = q.includes('site:x.com') ? 'twitter' : 'exa';
      (res.data?.results || []).forEach((item: any, i: number) => {
        if (item.title) {
          results.push({
            title: item.title,
            url: item.url,
            source,
            publishedAt: new Date(item.publishedDate || Date.now()),
            hotness: 8500 - results.length * 200,
            rawContent: item.text?.substring(0, 500),
            author: item.author || '',
          });
        }
      });
    }
    return results.slice(0, limit);
  } catch (e: any) {
    console.error('Exa scraper error:', e?.message);
    return [];
  }
}

async function scrapeArxiv(keyword = 'large language model', limit = 5): Promise<ScrapedItem[]> {
  try {
    const q = encodeURIComponent(keyword || 'large language model AI');
    const res = await axios.get(`https://export.arxiv.org/api/query?search_query=all:${q}&start=0&max_results=${limit}&sortBy=submittedDate&sortOrder=descending`, {
      timeout: 10000,
    });
    const matches = res.data?.matchAll(/<entry>([\s\S]*?)<\/entry>/g) || [];
    const items: ScrapedItem[] = [];
    for (const m of matches) {
      const block = m[1];
      const title = (block.match(/<title>([\s\S]*?)<\/title>/) || [])[1]?.trim();
      const link = (block.match(/<id>([\s\S]*?)<\/id>/) || [])[1]?.trim();
      const summary = (block.match(/<summary>([\s\S]*?)<\/summary>/) || [])[1]?.trim();
      // Extract first author
      const authorMatch = block.match(/<author>\s*<name>([\s\S]*?)<\/name>/);
      const author = authorMatch ? authorMatch[1].trim() : '';
      if (title) items.push({
        title: title.replace(/\s+/g, ' '),
        url: link || '',
        source: 'arxiv',
        publishedAt: new Date(),
        hotness: 5000 - items.length * 200,
        rawContent: summary?.substring(0, 500),
        author,
      });
    }
    return items.slice(0, limit);
  } catch (e: any) {
    console.error('ArXiv scraper error:', e?.message);
    return [];
  }
}

// ─── 主入口 ───────────────────────────────────────────────

export async function scrapeAllSources(options?: {
  keyword?: string;
  limit?: number;
  sources?: string[];
}): Promise<ScrapedItem[]> {
  const keyword = options?.keyword || '';
  const limit = options?.limit || 10;
  const sources = options?.sources || ['domestic', 'foreign'];

  const includeDomestic = sources.includes('domestic') || sources.includes('all');
  const includeForeign = sources.includes('foreign') || sources.includes('all');

  const tasks: Promise<ScrapedItem[]>[] = [];

  if (includeDomestic) {
    tasks.push(scrapeWeibo());
    tasks.push(scrapeZhihu());
    tasks.push(scrape36kr());
    tasks.push(scrapeJuejin());
  }

  if (includeForeign) {
    tasks.push(scrapeHackerNews(keyword, Math.ceil(limit / 3)));
    tasks.push(scrapeNewsAPI(keyword || 'artificial intelligence', Math.ceil(limit / 3)));
    tasks.push(scrapeExa(keyword || 'AI热点 technology', Math.ceil(limit / 3), true));
    tasks.push(scrapeArxiv(keyword || 'large language model', 5));
  }

  const results = await Promise.allSettled(tasks);
  const all: ScrapedItem[] = [];
  results.forEach(r => { if (r.status === 'fulfilled') all.push(...r.value); });

  const seen = new Set<string>();
  return all.filter(item => {
    const key = item.title.toLowerCase().slice(0, 40);
    if (seen.has(key)) return false;
    seen.add(key);
    return item.title.length > 3;
  }).sort((a, b) => b.hotness - a.hotness).slice(0, keyword ? limit : 50);
}

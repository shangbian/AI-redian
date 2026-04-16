import cron from 'node-cron';
import { pool } from '../config/database';
import { hotspotService } from './HotspotService';
import { scrapeAllSources } from './ScraperService';
import { translateTitles, isEnglishText } from './AIService';

async function runScrapingTask(options?: { keyword?: string; limit?: number; sources?: string[] }) {
  console.log(`[${new Date().toISOString()}] Starting scraping task...`);
  try {
    const scrapedItems = await scrapeAllSources(options);
    if (scrapedItems.length === 0) { console.log('No items scraped, skipping...'); return; }

    console.log(`Scraped ${scrapedItems.length} items, translating English titles...`);

    // 批量翻译英文标题
    const titleItems = scrapedItems.map((item, idx) => ({ index: idx, title: item.title }));
    const translated = await translateTitles(titleItems);
    const translationMap = new Map(translated.map(t => [t.index, t]));

    const enrichedItems = scrapedItems.map((item, idx) => {
      const t = translationMap.get(idx);
      const isEnglish = t && isEnglishText(t.original) && t.translated !== t.original;
      return {
        ...item,
        title: isEnglish ? t!.translated : item.title,
        originalTitle: isEnglish ? t!.original : undefined,
      };
    });

    // 存入数据库（AI 详情分析懒加载）
    const createdCount = await hotspotService.bulkCreateHotspots(enrichedItems as any);
    console.log(`[${new Date().toISOString()}] Scraping task completed. Created ${createdCount} new hotspots.`);

    await pool.query(
      `INSERT INTO scraper_logs (source, status, scraped_count, scraped_at) VALUES ('all', 'success', $1, NOW())`,
      [createdCount]
    );

    const redis = (await import('../config/database')).redis;
    await redis.flushdb();
    console.log('Cache cleared.');
  } catch (error: any) {
    console.error('Scraping task failed:', error);
    await pool.query(
      `INSERT INTO scraper_logs (source, status, error_message, scraped_at) VALUES ('all', 'failed', $1, NOW())`,
      [error.message]
    );
  }
}

export function startScrapingSchedule(cronExpression: string = '0 */2 * * *') {
  console.log(`Starting scraping scheduler: ${cronExpression}`);
  runScrapingTask();
  return cron.schedule(cronExpression, () => runScrapingTask());
}

export async function triggerManualScraping() {
  console.log('Manual scraping triggered...');
  await runScrapingTask();
}

export async function getScraperLogs(limit: number = 20) {
  const result = await pool.query(
    'SELECT * FROM scraper_logs ORDER BY scraped_at DESC LIMIT $1',
    [limit]
  );
  return result.rows;
}

export async function triggerKeywordSearch(options: { keyword?: string; limit?: number; sources?: string[] }) {
  console.log('Keyword search triggered:', options);
  await runScrapingTask(options);
}

export default { startScrapingSchedule, triggerManualScraping, getScraperLogs };

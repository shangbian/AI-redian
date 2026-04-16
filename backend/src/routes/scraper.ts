import { Router } from 'express';
import { triggerManualScraping, triggerKeywordSearch, getScraperLogs } from '../services/SchedulerService';

const router = Router();

// POST /api/scraper/trigger — 手动触发（默认全量）
router.post('/trigger', async (req, res) => {
  try {
    res.json({ success: true, message: '同步任务已在后台启动' });
    triggerManualScraping().catch((e: any) => console.error('Scraping error:', e?.message));
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/scraper/search — 关键词检索
router.post('/search', async (req, res) => {
  try {
    const { keyword = '', limit = 20, sources } = req.body;
    res.json({ success: true, message: `检索任务已启动：${keyword || 'AI热点'} (${limit}条)` });
    triggerKeywordSearch({ keyword, limit: Number(limit), sources })
      .catch((e: any) => console.error('Search error:', e?.message));
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/scraper/logs
router.get('/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const logs = await getScraperLogs(limit);
    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

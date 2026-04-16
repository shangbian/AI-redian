import { Router } from "express";
import { hotspotController } from "../controllers/HotspotController";
import { hotspotService } from "../services/HotspotService";
import { extractHotspotInsights } from "../services/AIService";
import { redis } from "../config/database";

const router = Router();

router.get("/", hotspotController.getHotspots.bind(hotspotController));
router.get("/search", hotspotController.searchHotspots.bind(hotspotController));
router.get("/search/history", hotspotController.getSearchHistory.bind(hotspotController));
router.delete("/search/history", hotspotController.clearSearchHistory.bind(hotspotController));
router.get("/:id/export", hotspotController.exportHotspot.bind(hotspotController));

/**
 * POST /api/hotspots/:id/analyze
 * 懒加载 AI 分析：已有缓存直接返回，否则调用 AI 并写入 DB
 */
router.post("/:id/analyze", async (req, res) => {
  try {
    const { id } = req.params;
    const hotspot = await hotspotService.getHotspotById(id);
    if (!hotspot) return res.status(404).json({ success: false, error: "Hotspot not found" });

    // 已有分析结果 → 直接返回（缓存命中）
    if (hotspot.keyPoints && hotspot.keyPoints.length > 0) {
      return res.json({
        success: true,
        cached: true,
        data: {
          keyPoints: hotspot.keyPoints,
          creativeSuggestions: hotspot.creativeSuggestions,
        },
      });
    }

    // 调用 AI 分析
    const result = await extractHotspotInsights(
      hotspot.title,
      hotspot.url,
      hotspot.rawContent || undefined
    );

    // 写入 DB 缓存
    await hotspotService.updateHotspotAnalysis(id, result.keyPoints, result.creativeSuggestions);

    // 清除 Redis 热点缓存，确保下次读到最新数据
    await redis.del(`hotspot:${id}`);

    res.json({
      success: true,
      cached: false,
      data: {
        keyPoints: result.keyPoints,
        creativeSuggestions: result.creativeSuggestions,
      },
    });
  } catch (error: any) {
    console.error("Analyze error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get("/:id", hotspotController.getHotspotById.bind(hotspotController));

export default router;

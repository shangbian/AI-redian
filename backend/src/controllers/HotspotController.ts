import { Request, Response } from 'express';
import { hotspotService } from '../services/HotspotService';
import { redis } from '../config/database';

export class HotspotController {
  /**
   * GET /api/hotspots
   * 获取热点列表
   */
  async getHotspots(req: Request, res: Response) {
    try {
      const { source, sortBy, limit, offset } = req.query;

      const result = await hotspotService.getHotspots({
        source: source as string,
        sortBy: (sortBy as 'time' | 'hotness') || 'time',
        limit: parseInt(limit as string) || 50,
        offset: parseInt(offset as string) || 0,
      });

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        limit: parseInt(limit as string) || 50,
        offset: parseInt(offset as string) || 0,
      });
    } catch (error) {
      console.error('Error getting hotspots:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get hotspots',
      });
    }
  }

  /**
   * GET /api/hotspots/:id
   * 获取热点详情
   */
  async getHotspotById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Try cache first
      const cacheKey = `hotspot:${id}`;
      const cached = await redis.get(cacheKey);

      if (cached) {
        return res.json({
          success: true,
          data: JSON.parse(cached),
        });
      }

      const hotspot = await hotspotService.getHotspotById(id);

      if (!hotspot) {
        return res.status(404).json({
          success: false,
          error: 'Hotspot not found',
        });
      }

      // Get related hotspots
      const related = await hotspotService.getRelatedHotspots(id);

      const data = { ...hotspot, related };

      // Cache for 5 minutes
      await redis.setex(cacheKey, 300, JSON.stringify(data));

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Error getting hotspot:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get hotspot',
      });
    }
  }

  /**
   * GET /api/hotspots/search
   * 搜索热点
   */
  async searchHotspots(req: Request, res: Response) {
    try {
      const { q, limit } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          error: 'Search query is required',
        });
      }

      const results = await hotspotService.searchHotspots(
        q as string,
        parseInt(limit as string) || 20
      );

      // Record search history
      await redis.zadd('search:history', Date.now(), q as string);
      await redis.expire('search:history', 86400 * 7); // 7 days

      res.json({
        success: true,
        data: results,
        total: results.length,
      });
    } catch (error) {
      console.error('Error searching hotspots:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search hotspots',
      });
    }
  }

  /**
   * GET /api/search/history
   * 获取搜索历史
   */
  async getSearchHistory(req: Request, res: Response) {
    try {
      const history = await redis.zrevrange('search:history', 0, 9);

      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      console.error('Error getting search history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get search history',
      });
    }
  }

  /**
   * DELETE /api/search/history
   * 清空搜索历史
   */
  async clearSearchHistory(req: Request, res: Response) {
    try {
      await redis.del('search:history');

      res.json({
        success: true,
        message: 'Search history cleared',
      });
    } catch (error) {
      console.error('Error clearing search history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to clear search history',
      });
    }
  }

  /**
   * POST /api/hotspots/export
   * 导出热点为 Markdown
   */
  async exportHotspot(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const hotspot = await hotspotService.getHotspotById(id);

      if (!hotspot) {
        return res.status(404).json({
          success: false,
          error: 'Hotspot not found',
        });
      }

      const markdown = this.generateMarkdown(hotspot);

      res.json({
        success: true,
        data: {
          markdown,
          hotspot,
        },
      });
    } catch (error) {
      console.error('Error exporting hotspot:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to export hotspot',
      });
    }
  }

  /**
   * 生成 Markdown 格式
   */
  private generateMarkdown(hotspot: any): string {
    const { title, source, url, publishedAt, keyPoints, creativeSuggestions } = hotspot;

    let markdown = `# ${title}\n\n`;
    markdown += `**来源**: ${source}\n`;
    markdown += `**链接**: [${url}](${url})\n`;
    markdown += `**发布时间**: ${new Date(publishedAt).toLocaleString('zh-CN')}\n\n`;

    if (keyPoints && keyPoints.length > 0) {
      markdown += `## 关键点\n\n`;
      keyPoints.forEach((point: string) => {
        markdown += `- ${point}\n`;
      });
      markdown += '\n';
    }

    if (creativeSuggestions) {
      markdown += `## 创作建议\n\n`;
      markdown += `**推荐标题**: ${creativeSuggestions.title || '-'}\n\n`;
      markdown += `**目标受众**: ${creativeSuggestions.audience || '-'}\n\n`;

      if (creativeSuggestions.tags && creativeSuggestions.tags.length > 0) {
        markdown += `**推荐标签**: ${creativeSuggestions.tags.join(', ')}\n\n`;
      }
    }

    return markdown;
  }
}

export const hotspotController = new HotspotController();

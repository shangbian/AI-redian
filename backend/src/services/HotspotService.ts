import { pool } from '../config/database';
import { Hotspot, CreateHotspotDTO, HotspotListQuery } from '../models/Hotspot';

export class HotspotService {
  /**
   * 获取热点列表
   */
  async getHotspots(query: HotspotListQuery): Promise<{ data: Hotspot[]; total: number }> {
    const { source, sortBy = 'time', limit = 50, offset = 0 } = query;

    let whereClause = "WHERE is_active = true AND published_at >= NOW() - INTERVAL '30 days'";
    const params: any[] = [limit, offset];

    if (source) {
      whereClause += ' AND source = $1';
      params.unshift(source);
    }

    const orderBy = sortBy === 'hotness' ? 'hotness DESC' : 'published_at DESC';

    const result = await pool.query(
      `
      SELECT * FROM hotspots
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${params.length - 1} OFFSET $${params.length}
      `,
      params
    );

    const totalResult = await pool.query(
      `
      SELECT COUNT(*) FROM hotspots ${whereClause}
      `,
      params.slice(0, -2)
    );

    return {
      data: result.rows.map(this.mapRowToHotspot),
      total: parseInt(totalResult.rows[0].count),
    };
  }

  /**
   * 根据 ID 获取热点详情
   */
  async getHotspotById(id: string): Promise<Hotspot | null> {
    const result = await pool.query(
      'SELECT * FROM hotspots WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToHotspot(result.rows[0]);
  }

  /**
   * 搜索热点（标题 + 关键点）
   */
  async searchHotspots(keyword: string, limit: number = 20): Promise<Hotspot[]> {
    const result = await pool.query(
      `
      SELECT * FROM hotspots
      WHERE is_active = true
      AND (
        to_tsvector('english', title) @@ plainto_tsquery('english', $1)
        OR to_tsvector('english', (key_points::text)) @@ plainto_tsquery('english', $1)
      )
      ORDER BY hotness DESC
      LIMIT $2
      `,
      [keyword, limit]
    );

    return result.rows.map(this.mapRowToHotspot);
  }

  /**
   * 创建热点
   */
  async createHotspot(data: CreateHotspotDTO): Promise<Hotspot> {
    const result = await pool.query(
      `
      INSERT INTO hotspots (title, source, url, published_at, hotness, key_points, creative_suggestions, raw_content, author, original_title)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
      `,
      [
        data.title,
        data.source,
        data.url,
        data.publishedAt,
        data.hotness || 0,
        JSON.stringify(data.keyPoints || []),
        JSON.stringify(data.creativeSuggestions || {}),
        data.rawContent,
        data.author || null,
        data.originalTitle || null,
      ]
    );

    return this.mapRowToHotspot(result.rows[0]);
  }

  /**
   * 批量创建热点（用于抓取服务）
   */
  async bulkCreateHotspots(data: CreateHotspotDTO[]): Promise<number> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let created = 0;
      for (const item of data) {
        // Check if URL already exists
        const exists = await client.query(
          'SELECT id FROM hotspots WHERE url = $1',
          [item.url]
        );

        if (exists.rows.length === 0) {
          await client.query(
            `
            INSERT INTO hotspots (title, source, url, published_at, hotness, key_points, creative_suggestions, raw_content, author, original_title)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `,
            [
              item.title,
              item.source,
              item.url,
              item.publishedAt,
              item.hotness || 0,
              JSON.stringify(item.keyPoints || []),
              JSON.stringify(item.creativeSuggestions || {}),
              item.rawContent,
              item.author || null,
              (item as any).originalTitle || null,
            ]
          );
          created++;
        }
      }

      await client.query('COMMIT');
      return created;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }


  /**
   * 更新热点 AI 分析结果（懒加载缓存）
   */
  async updateHotspotAnalysis(id: string, keyPoints: string[], creativeSuggestions: any): Promise<void> {
    await pool.query(
      `UPDATE hotspots SET key_points = $1, creative_suggestions = $2, updated_at = NOW() WHERE id = $3`,
      [JSON.stringify(keyPoints), JSON.stringify(creativeSuggestions), id]
    );
  }

  /**
   * 获取相关热点
   */
  async getRelatedHotspots(hotspotId: string, limit: number = 5): Promise<Hotspot[]> {
    const result = await pool.query(
      `
      SELECT h.* FROM hotspots h
      JOIN related_hotspots rh ON h.id = rh.related_id
      WHERE rh.hotspot_id = $1 AND h.is_active = true
      ORDER BY rh.similarity_score DESC
      LIMIT $2
      `,
      [hotspotId, limit]
    );

    return result.rows.map(this.mapRowToHotspot);
  }

  /**
   * 映射数据库行到 Hotspot 对象
   */
  private mapRowToHotspot(row: any): Hotspot {
    return {
      id: row.id,
      title: row.title,
      source: row.source,
      url: row.url,
      publishedAt: row.published_at,
      hotness: row.hotness,
      keyPoints: row.key_points || [],
      creativeSuggestions: row.creative_suggestions || { title: '', audience: '', tags: [] },
      rawContent: row.raw_content,
      author: row.author || undefined,
      originalTitle: row.original_title || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isActive: row.is_active,
    };
  }
}

export const hotspotService = new HotspotService();

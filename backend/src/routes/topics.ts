import { Router } from 'express';
import { pool } from '../config/database';
import arkClient from '../services/AIService';

const router = Router();

/**
 * POST /api/topics/generate
 * 基于近期热点，一键生成 5 个选题方案
 */
router.post('/generate', async (req, res) => {
  try {
    // 取最近30天内有 keyPoints 的热点，按热度排序取 top 25
    const { rows } = await pool.query(`
      SELECT id, title, original_title, source, url, hotness, key_points, published_at
      FROM hotspots
      WHERE is_active = true
        AND published_at >= NOW() - INTERVAL '30 days'
        AND key_points IS NOT NULL
        AND key_points != '[]'
      ORDER BY hotness DESC
      LIMIT 25
    `);

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: '暂无足够的热点数据，请先同步数据后再生成选题',
      });
    }

    // 构建 prompt 中的热点列表
    const hotspotList = rows.map((r, i) => {
      const kp = (r.key_points || []).slice(0, 3).join('；');
      return `[${i + 1}] 《${r.title}》（来源：${r.source}，热度：${r.hotness}）\n   要点：${kp}`;
    }).join('\n\n');

    const prompt = `你是一位资深内容策划专家，擅长 AI 科技领域的内容创作与传播。

以下是近期 ${rows.length} 条热点资讯：

${hotspotList}

请基于以上热点，为我生成 5 个最具传播价值的选题方案。选题需兼顾热度、深度与可创作性。

输出严格的 JSON 格式，不要有任何其他文字：
{
  "topics": [
    {
      "title": "选题标题（吸引眼球，适合自媒体，20字以内）",
      "angle": "核心角度（为什么这个选题有价值，2-3句话）",
      "refs": [1, 3, 5],
      "direction": {
        "opening": "开篇钩子（如何吸引读者继续看下去）",
        "body": ["正文要点1", "正文要点2", "正文要点3", "正文要点4"],
        "closing": "结尾建议（如何收尾并引发读者互动）"
      },
      "audience": "目标读者群体",
      "format": "推荐形式（深度长文/科普短文/观点评论/系列专题等）",
      "hook": "一句话吸引力总结"
    }
  ]
}`;

    const response = await arkClient.chat.completions.create({
      model: 'ark-code-latest',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content || '{}';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('AI 返回格式异常');

    const result = JSON.parse(jsonMatch[0]);
    if (!result.topics || !Array.isArray(result.topics)) throw new Error('选题数据格式异常');

    // 把引用编号映射回实际热点数据
    const topicsWithRefs = result.topics.map((topic: any) => ({
      ...topic,
      refArticles: (topic.refs || [])
        .map((idx: number) => rows[idx - 1])
        .filter(Boolean)
        .map((r: any) => ({
          id: r.id,
          title: r.title,
          source: r.source,
          url: r.url,
          hotness: r.hotness,
        })),
    }));

    res.json({
      success: true,
      data: {
        topics: topicsWithRefs,
        generatedAt: new Date().toISOString(),
        basedOn: rows.length,
      },
    });
  } catch (error: any) {
    console.error('Topics generate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

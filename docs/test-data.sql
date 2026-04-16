-- 测试数据初始化脚本

-- 插入测试热点数据
INSERT INTO hotspots (title, source, url, published_at, hotness, key_points, creative_suggestions, raw_content)
VALUES
  (
    'OpenAI 发布 GPT-5 预览版本',
    'hackernews',
    'https://news.ycombinator.com/item?id=12345',
    NOW(),
    15000,
    '["GPT-5 预览版本发布", "推理能力大幅提升", "支持多模态输入"]'::jsonb,
    '{
      "title": "GPT-5来了！推理能力提升300%",
      "audience": "AI开发者、技术爱好者",
      "tags": ["GPT-5", "OpenAI", "大模型"]
    }'::jsonb,
    'OpenAI发布了GPT-5的预览版本，相比GPT-4，推理能力提升了300%，支持文本、图像、音频的多模态输入。'
  ),
  (
    'Claude 4.0 上线，多语言能力突破',
    'reddit',
    'https://www.reddit.com/r/artificial/comments/12345/claude40',
    NOW() - INTERVAL '2 hours',
    12000,
    '["Claude 4.0 正式上线", "多语言能力提升", "API 速度提升50%"]'::jsonb,
    '{
      "title": "Claude 4.0震撼上线，多语言能力大突破",
      "audience": "企业用户、开发者",
      "tags": ["Claude", "Anthropic", "AI助手"]
    }'::jsonb,
    'Anthropic发布了Claude 4.0版本，在多语言处理能力上有重大突破，同时API响应速度提升了50%。'
  ),
  (
    '百度文心一言 4.0 发布，中文理解能力领先',
    'weibo',
    'https://weibo.com/123456',
    NOW() - INTERVAL '4 hours',
    10000,
    '["文心一言 4.0 发布", "中文理解能力领先", "行业应用丰富"]'::jsonb,
    '{
      "title": "文心一言4.0发布，中文理解能力全面领先",
      "audience": "中文用户、企业用户",
      "tags": ["文心一言", "百度", "中文AI"]
    }'::jsonb,
    '百度发布了文心一言4.0版本，在中文理解和生成能力上取得重大突破，已应用于多个行业场景。'
  ),
  (
    '阿里云通义千问 Max 上线',
    'github',
    'https://github.com/qwen',
    NOW() - INTERVAL '6 hours',
    8500,
    '["通义千问 Max 上线", "参数量达1000亿", "开源模型"]'::jsonb,
    '{
      "title": "通义千问Max震撼开源，参数量破1000亿",
      "audience": "AI研究者、开发者",
      "tags": ["通义千问", "阿里云", "开源模型"]
    }'::jsonb,
    '阿里云发布了通义千问Max模型，参数量达到1000亿，是目前最大的开源大语言模型之一。'
  ),
  (
    'AI 绘画工具 Midjourney v7 发布',
    'hackernews',
    'https://news.ycombinator.com/item?id=67890',
    NOW() - INTERVAL '8 hours',
    7200,
    '["Midjourney v7 发布", "画质大幅提升", "生成速度提升3倍"]'::jsonb,
    '{
      "title": "Midjourney v7发布，AI绘画进入新纪元",
      "audience": "设计师、艺术家",
      "tags": ["Midjourney", "AI绘画", "设计工具"]
    }'::jsonb,
    'Midjourney发布了v7版本，在画质和生成速度上都有大幅提升，AI绘画工具进入新纪元。'
  ),
  (
    'Google Gemini 2.0 发布，多模态能力加强',
    'reddit',
    'https://www.reddit.com/r/artificial/comments/67890/gemini20',
    NOW() - INTERVAL '10 hours',
    6500,
    '["Gemini 2.0 发布", "视频理解能力", "实时生成"]'::jsonb,
    '{
      "title": "Gemini 2.0发布，多模态能力全面升级",
      "audience": "AI爱好者、内容创作者",
      "tags": ["Gemini", "Google", "多模态AI"]
    }'::jsonb,
    'Google发布了Gemini 2.0版本，在视频理解和实时生成能力上都有重大提升。'
  ),
  (
    'Stable Diffusion 3.0 开源',
    'github',
    'https://github.com/Stability-AI/stable-diffusion',
    NOW() - INTERVAL '12 hours',
    5800,
    '["Stable Diffusion 3.0 开源", "图像质量提升", "训练成本降低"]'::jsonb,
    '{
      "title": "Stable Diffusion 3.0开源，图像质量大幅提升",
      "audience": "AI研究者、开发者",
      "tags": ["Stable Diffusion", "开源", "AI绘画"]
    }'::jsonb,
    'Stability AI发布了Stable Diffusion 3.0，图像质量大幅提升，训练成本降低，对开源社区是个好消息。'
  ),
  (
    'Meta 发布 Code Llama 3，编程能力突破',
    'hackernews',
    'https://news.ycombinator.com/item?id=54321',
    NOW() - INTERVAL '14 hours',
    5200,
    '["Code Llama 3 发布", "编程能力提升", "支持更多语言"]'::jsonb,
    '{
      "title": "Code Llama 3发布，编程AI助手迎来新突破",
      "audience": "程序员、开发者",
      "tags": ["Code Llama", "Meta", "编程AI"]
    }'::jsonb,
    'Meta发布了Code Llama 3，在编程能力上有重大突破，支持更多编程语言和代码生成。'
  ),
  (
    '字节跳动推出 AI 语音助手',
    'weibo',
    'https://weibo.com/789012',
    NOW() - INTERVAL '16 hours',
    4500,
    '["字节跳动 AI 语音助手", "自然交互", "多场景应用"]'::jsonb,
    '{
      "title": "字节跳动推出AI语音助手，自然交互再升级",
      "audience": "普通用户、内容创作者",
      "tags": ["字节跳动", "语音助手", "AI交互"]
    }'::jsonb,
    '字节跳动推出了全新的AI语音助手，在自然语言交互和多场景应用上都有很大提升。'
  ),
  (
    'AI 医疗诊断准确率超过专家',
    'reddit',
    'https://www.reddit.com/r/artificial/comments/43210/ai_medical',
    NOW() - INTERVAL '18 hours',
    3800,
    '["AI 医疗诊断", "准确率超过专家", "临床应用"]'::jsonb,
    '{
      "title": "AI医疗诊断准确率首次超过人类专家",
      "audience": "医疗从业者、AI研究者",
      "tags": ["AI医疗", "诊断AI", "医疗科技"]
    }'::jsonb,
    '最新研究表明，AI在医疗诊断上的准确率已经超过了人类专家，这对医疗行业是个重大突破。'
  )
ON CONFLICT (url) DO NOTHING;

-- 输出插入结果
DO $$
DECLARE
  inserted_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO inserted_count FROM hotspots WHERE published_at >= NOW() - INTERVAL '1 day';
  RAISE NOTICE '成功插入 % 条测试数据', inserted_count;
END $$;

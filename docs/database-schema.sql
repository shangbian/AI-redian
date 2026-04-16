-- AI Hotspot Tracker Database Schema
-- Author: 铁建国
-- Date: 2026-04-15

-- Extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Hotspots table (热点数据)
CREATE TABLE IF NOT EXISTS hotspots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    source VARCHAR(50) NOT NULL, -- 'hackernews' | 'reddit' | 'github' | 'weibo'
    url VARCHAR(1000) NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE NOT NULL,
    hotness INTEGER DEFAULT 0, -- 热度指标
    key_points JSONB, -- AI 提炼的关键点 ["keypoint1", "keypoint2"]
    creative_suggestions JSONB, -- 创作建议 {title, audience, tags[]}
    raw_content TEXT, -- 原始内容（用于 AI 分析）
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Indexes for performance
CREATE INDEX idx_hotspots_source ON hotspots(source);
CREATE INDEX idx_hotspots_published_at ON hotspots(published_at DESC);
CREATE INDEX idx_hotspots_hotness ON hotspots(hotness DESC);
CREATE INDEX idx_hotspots_created_at ON hotspots(created_at DESC);
CREATE INDEX idx_hotspots_title_gin ON hotspots USING gin(to_tsvector('english', title));
CREATE INDEX idx_hotspots_keypoints_gin ON hotspots USING gin(to_tsvector('english', (key_points::text)));

-- Search history table (搜索历史)
CREATE TABLE IF NOT EXISTS search_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    keyword VARCHAR(200) NOT NULL,
    result_count INTEGER DEFAULT 0,
    searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_search_history_searched_at ON search_history(searched_at DESC);
CREATE INDEX idx_search_history_keyword ON search_history(keyword);

-- Related hotspots table (相关热点关系)
CREATE TABLE IF NOT EXISTS related_hotspots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotspot_id UUID NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    related_id UUID NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    similarity_score DECIMAL(3,2) DEFAULT 0.0, -- 相似度评分 0.00-1.00
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(hotspot_id, related_id)
);

CREATE INDEX idx_related_hotspots_hotspot_id ON related_hotspots(hotspot_id);
CREATE INDEX idx_related_hotspots_related_id ON related_hotspots(related_id);

-- Scraper logs table (抓取日志)
CREATE TABLE IF NOT EXISTS scraper_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'success' | 'failed' | 'partial'
    scraped_count INTEGER DEFAULT 0,
    error_message TEXT,
    scraped_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_scraper_logs_source ON scraper_logs(source);
CREATE INDEX idx_scraper_logs_scraped_at ON scraper_logs(scraped_at DESC);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_hotspots_updated_at BEFORE UPDATE ON hotspots
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing (可选)
-- INSERT INTO hotspots (title, source, url, published_at, hotness, key_points, creative_suggestions)
-- VALUES
-- ('GPT-5 Announced', 'hackernews', 'https://news.ycombinator.com/item?id=12345', NOW(), 1000,
--  '["OpenAI releases GPT-5", "New capabilities revealed", "API access available"]'::jsonb,
--  '{"title": "GPT-5来了！", "audience": "AI开发者", "tags": ["GPT-5", "OpenAI", "AI"]}'::jsonb);

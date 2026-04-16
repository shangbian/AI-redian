import axios from 'axios';
import type {
  HotspotListResponse,
  HotspotDetailResponse,
  SearchResponse,
  ExportResponse,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// 获取热点列表
export const getHotspots = async (params?: {
  source?: string;
  sortBy?: 'time' | 'hotness';
  limit?: number;
  offset?: number;
}): Promise<HotspotListResponse> => {
  const response = await api.get<HotspotListResponse>('/hotspots', { params });
  return response.data;
};

// 获取热点详情
export const getHotspotById = async (id: string): Promise<HotspotDetailResponse> => {
  const response = await api.get<HotspotDetailResponse>(`/hotspots/${id}`);
  return response.data;
};

// 搜索热点
export const searchHotspots = async (query: string, limit = 20): Promise<SearchResponse> => {
  const response = await api.get<SearchResponse>('/hotspots/search', {
    params: { q: query, limit },
  });
  return response.data;
};

// 导出热点为 Markdown
export const exportHotspot = async (id: string): Promise<ExportResponse> => {
  const response = await api.get<ExportResponse>(`/hotspots/${id}/export`);
  return response.data;
};

// 获取搜索历史
export const getSearchHistory = async (): Promise<{ success: boolean; data: string[] }> => {
  const response = await api.get<{ success: boolean; data: string[] }>('/search/history');
  return response.data;
};

// 清空搜索历史
export const clearSearchHistory = async (): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete<{ success: boolean; message: string }>('/search/history');
  return response.data;
};

export default api;

// 手动触发数据同步
export const triggerSync = async (): Promise<{ success: boolean; message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>('/scraper/trigger');
  return response.data;
};

// 关键词检索触发
export const triggerKeywordSearch = async (params: {
  keyword?: string;
  limit?: number;
  sources?: string[];
}): Promise<{ success: boolean; message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>('/scraper/search', params);
  return response.data;
};

// 懒加载 AI 分析（首次调用 AI，之后读缓存）
export const analyzeHotspot = async (id: string): Promise<{
  success: boolean;
  cached: boolean;
  data: { keyPoints: string[]; creativeSuggestions: any };
}> => {
  const response = await api.post(`/hotspots/${id}/analyze`);
  return response.data;
};

// 一键生成选题
export const generateTopics = async (): Promise<{
  success: boolean;
  data: {
    topics: Array<{
      title: string;
      angle: string;
      hook: string;
      audience: string;
      format: string;
      refs: string[];
      direction: { opening: string; body: string[]; closing: string };
      refArticles: Array<{ title: string; url: string; source: string }>;
    }>;
    generatedAt: string;
    basedOn: number;
  };
}> => {
  const response = await api.post('/topics/generate', {}, { timeout: 120000 });
  return response.data;
};

// 获取选题历史列表
export const getTopicsSessions = async () => {
  const response = await api.get('/topics/sessions');
  return response;
};

// 获取单个选题历史
export const getTopicsSession = async (id: string) => {
  const response = await api.get(`/topics/sessions/${id}`);
  return response;
};

// 删除选题历史
export const deleteTopicSession = async (id: string) => {
  const response = await api.delete(`/topics/sessions/${id}`);
  return response;
};

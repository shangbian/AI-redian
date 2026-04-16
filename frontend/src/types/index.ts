export interface Hotspot {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  hotness: number;
  keyPoints: string[];
  author?: string;
  rawContent?: string;
  originalTitle?: string;
  creativeSuggestions: {
    title: string;
    audience: string;
    tags: string[];
  };
  related?: Hotspot[];
  createdAt: string;
  updatedAt: string;
}

export interface HotspotListResponse {
  success: boolean;
  data: Hotspot[];
  total: number;
  limit: number;
  offset: number;
}

export interface HotspotDetailResponse {
  success: boolean;
  data: Hotspot;
}

export interface SearchResponse {
  success: boolean;
  data: Hotspot[];
  total: number;
}

export interface ExportResponse {
  success: boolean;
  data: {
    markdown: string;
    hotspot: Hotspot;
  };
}

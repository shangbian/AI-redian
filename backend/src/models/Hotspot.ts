export interface Hotspot {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: Date;
  hotness: number;
  keyPoints?: string[];
  creativeSuggestions?: {
    title: string;
    audience: string;
    tags: string[];
  };
  rawContent?: string;
  author?: string;
  originalTitle?: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CreateHotspotDTO {
  title: string;
  source: string;
  url: string;
  publishedAt: Date | string;
  hotness?: number;
  keyPoints?: string[];
  creativeSuggestions?: {
    title: string;
    audience: string;
    tags: string[];
  };
  rawContent?: string;
  author?: string;
  originalTitle?: string;
}

export interface HotspotListQuery {
  source?: string;
  sortBy?: 'time' | 'hotness';
  limit?: number;
  offset?: number;
}

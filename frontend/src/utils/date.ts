import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm', { locale: zhCN });
};

export const formatRelativeTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: zhCN });
};

export const formatHotness = (hotness: number): string => {
  if (hotness >= 10000) return `${(hotness / 10000).toFixed(1)}w`;
  if (hotness >= 1000) return `${(hotness / 1000).toFixed(1)}k`;
  return hotness.toString();
};

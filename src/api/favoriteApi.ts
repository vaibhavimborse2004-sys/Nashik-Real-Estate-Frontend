import { request } from './client';
import type { Property } from '@/types';

export const favoriteApi = {
  list: () => request<{ items: Property[]; ids: string[] }>('/favorites'),
  ids: () => request<{ ids: string[] }>('/favorites/ids'),
  add: (id: string) => request<null>(`/favorites/${id}`, { method: 'POST' }),
  remove: (id: string) => request<null>(`/favorites/${id}`, { method: 'DELETE' }),
  clear: () => request<null>('/favorites', { method: 'DELETE' }),
};

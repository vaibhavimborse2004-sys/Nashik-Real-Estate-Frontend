import { request } from './client';
import type { Paginated, Property } from '@/types';

export interface AgentStats {
  total: number;
  active: number;
  awaitingApproval: number;
  newThisMonth: number;
  totalValue: number;
  recent: Property[];
}

export const agentApi = {
  stats: () => request<AgentStats>('/agent/stats'),
  properties: (params: { page?: number; limit?: number; search?: string }, signal?: AbortSignal) =>
    request<Paginated<Property>>('/agent/properties', { params, signal }),
};

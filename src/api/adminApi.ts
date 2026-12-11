import { request } from './client';
import type { AuthUser, Paginated, Property } from '@/types';

export interface AdminDashboard {
  counts: {
    users: number; agents: number; properties: number; pending: number;
    newUsersThisWeek: number; newPropertiesThisMonth: number; activeAgents: number;
    pendingApplications: number; openInquiries: number; upcomingViewings: number; activeDeals: number; completedSales: number;
  };
  recentUsers: AuthUser[];
  pendingApprovals: Property[];
}

export interface AdminStatistics {
  totalValue: number;
  avgPrice: number;
  activeRate: number;
  approvalRate: number;
  statusDistribution: { name: string; value: number }[];
  typeDistribution: { name: string; value: number }[];
  priceRanges: { range: string; count: number }[];
  monthlyGrowth: { month: string; listings: number; users: number }[];
}

type ListParams = { page?: number; limit?: number; search?: string; status?: string; approvalStatus?: string };

export const adminApi = {
  dashboard: () => request<AdminDashboard>('/admin/dashboard'),
  statistics: () => request<AdminStatistics>('/admin/statistics'),
  users: (params: ListParams, signal?: AbortSignal) => request<Paginated<AuthUser>>('/admin/users', { params, signal }),
  agents: (params: ListParams, signal?: AbortSignal) => request<Paginated<AuthUser>>('/admin/agents', { params, signal }),
  setStatus: (id: string, status: 'active' | 'suspended') =>
    request<{ user: AuthUser }>(`/admin/users/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteUser: (id: string) => request<null>(`/admin/users/${id}`, { method: 'DELETE' }),
  properties: (params: ListParams & { type?: string; approved?: string; scope?: string }, signal?: AbortSignal) =>
    request<Paginated<Property>>('/admin/properties', { params, signal }),
  approvals: () => request<{ pending: Property[]; approved: Property[]; rejected: Property[]; approvedTotal: number; rejectedTotal: number }>('/admin/approvals'),
  pendingCount: () => request<{ count: number; applications: number }>('/admin/approvals/count'),
  approve: (id: string) => request<{ property: Property }>(`/admin/properties/${id}/approve`, { method: 'PATCH' }),
  reject: (id: string, reason: string) => request<{ property: Property }>(`/admin/properties/${id}/reject`, { method: 'PATCH', body: { reason } }),
  assignPropertyAgent: (id: string, agentId: string | null) =>
    request<{ property: Property }>(`/admin/properties/${id}/assign-agent`, { method: 'PATCH', body: { agentId } }),
  deleteProperty: (id: string) => request<null>(`/properties/${id}`, { method: 'DELETE' }),
};

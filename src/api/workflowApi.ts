import { request } from './client';
import type { AuthUser, Deal, Inquiry, InquiryStatus, Paginated, Viewing, ApplicationStatus, AgentApplication } from '@/types';

type ListParams = { page?: number; limit?: number; status?: string; propertyId?: string };

export interface RequirementInput {
  propertyId: string;
  offeredPrice: number;
  timeline: string;
  message?: string;
  contactPhone?: string;
  confirmedInterest: true;
}

// Buying requirements (the backend collection is still called "inquiries").
export const inquiryApi = {
  create: (body: RequirementInput) => request<{ inquiry: Inquiry }>('/requirements', { method: 'POST', body }),
  mine: (params: ListParams, signal?: AbortSignal) => request<Paginated<Inquiry>>('/requirements/mine', { params, signal }),
  cancel: (id: string, reason?: string) => request<{ inquiry: Inquiry }>(`/requirements/${id}/cancel`, { method: 'POST', body: { reason } }),
  confirmDeal: (dealId: string) => request<{ deal: { status: string } }>(`/deals/${dealId}/confirm`, { method: 'POST' }),
  manage: (params: ListParams, signal?: AbortSignal) => request<Paginated<Inquiry>>('/manage/requirements', { params, signal }),
  respond: (id: string, decision: 'accept' | 'reject', note?: string) =>
    request<{ inquiry: Inquiry }>(`/manage/requirements/${id}/respond`, { method: 'PATCH', body: { decision, note } }),
  addNote: (id: string, text: string) => request<{ inquiry: Inquiry }>(`/manage/requirements/${id}/notes`, { method: 'POST', body: { text } }),
};

export const viewingApi = {
  create: (body: { propertyId: string; preferredAt: string; buyerNote?: string; inquiryId?: string }) => request<{ viewing: Viewing }>('/viewings', { method: 'POST', body }),
  mine: (params: ListParams, signal?: AbortSignal) => request<Paginated<Viewing>>('/viewings/mine', { params, signal }),
  cancel: (id: string, reason?: string) => request<{ viewing: Viewing }>(`/viewings/${id}/cancel`, { method: 'POST', body: { reason } }),
  manage: (params: ListParams, signal?: AbortSignal) => request<Paginated<Viewing>>('/manage/viewings', { params, signal }),
  update: (id: string, body: { status?: string; scheduledAt?: string; meetingDetails?: string; reason?: string }) =>
    request<{ viewing: Viewing }>(`/manage/viewings/${id}`, { method: 'PATCH', body }),
  addNote: (id: string, text: string) => request<{ viewing: Viewing }>(`/manage/viewings/${id}/notes`, { method: 'POST', body: { text } }),
};

export const dealApi = {
  list: (params: ListParams, signal?: AbortSignal) => request<Paginated<Deal>>('/manage/deals', { params, signal }),
  update: (id: string, body: { agreedPrice?: number; note?: string }) => request<{ deal: Deal }>(`/manage/deals/${id}`, { method: 'PATCH', body }),
  /** Owner-side confirmation (the buyer confirms separately from their account). */
  confirmOwner: (id: string, agreedPrice?: number) => request<{ deal: Deal }>(`/manage/deals/${id}/confirm`, { method: 'POST', body: { agreedPrice } }),
  setStatus: (id: string, body: { status: 'negotiation' | 'cancelled'; reason?: string }) =>
    request<{ deal: Deal }>(`/manage/deals/${id}/status`, { method: 'PATCH', body }),
  assign: (id: string, agentId: string | null) => request<{ deal: Deal }>(`/manage/deals/${id}/assign`, { method: 'PATCH', body: { agentId } }),
  complete: (id: string, body: { salePrice: number; reference: string; notes?: string }) =>
    request<{ deal: Deal }>(`/manage/deals/${id}/complete`, { method: 'POST', body }),
};

export interface ApplicationInput { licenseNumber: string; agency?: string; experience?: string; phone?: string }

export const applicationApi = {
  apply: (body: ApplicationInput) => request<{ user: AuthUser }>('/agent-application', { method: 'POST', body }),
  me: () => request<{ status: ApplicationStatus; application: AgentApplication | null; role: string }>('/agent-application/me'),
  list: (params: { page?: number; limit?: number; status?: string; search?: string }, signal?: AbortSignal) =>
    request<Paginated<AuthUser> & { pendingTotal: number }>('/admin/agent-applications', { params, signal }),
  approve: (id: string) => request<{ user: AuthUser }>(`/admin/agent-applications/${id}/approve`, { method: 'PATCH' }),
  reject: (id: string, reason: string) => request<{ user: AuthUser }>(`/admin/agent-applications/${id}/reject`, { method: 'PATCH', body: { reason } }),
};

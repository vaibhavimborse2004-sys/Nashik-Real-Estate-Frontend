export type Role = 'user' | 'agent' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type PropertyStatus = 'active' | 'pending' | 'sold' | 'rented';
export type PropertyType = 'house' | 'apartment' | 'condo' | 'villa' | 'townhouse' | 'commercial';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type ApplicationStatus = 'none' | 'pending' | 'approved' | 'rejected';
export type InquiryStatus = 'pending' | 'accepted' | 'rejected' | 'deal_confirmed' | 'completed' | 'cancelled';
export type Timeline = 'within_1_month' | '1_3_months' | '3_6_months' | 'more_than_6_months';
export type ViewingStatus = 'requested' | 'scheduled' | 'completed' | 'cancelled';
export type DealStatus = 'pending' | 'negotiation' | 'confirmed' | 'completed' | 'cancelled';

export interface AgentApplication {
  status: Exclude<ApplicationStatus, 'none'>;
  licenseNumber: string;
  agency: string;
  experience: string;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  phone: string;
  license: string;
  rating: number;
  createdAt: string;
  propertyCount?: number;
  agentApplicationStatus?: ApplicationStatus;
  agentApplication?: AgentApplication;
}

export interface PropertyAgent {
  id: string;
  name: string;
  license?: string;
  rating?: number;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  location: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  status: PropertyStatus;
  image: string;
  approved: boolean;
  approvalStatus: ApprovalStatus;
  locality?: string;
  inScope?: boolean;
  rejectionReason?: string;
  reviewedAt?: string;
  assignedAgent?: PropertyAgent;
  agent: PropertyAgent;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface PropertyFormValues {
  title: string;
  description: string;
  type: PropertyType;
  location: string;
  locality: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  status: PropertyStatus;
  image: string;
}

export type PropertyBrief = Pick<Property, 'id' | 'title' | 'city' | 'locality' | 'location' | 'price' | 'image' | 'status' | 'approved'> & {
  agent?: PropertyAgent;
  assignedAgent?: PropertyAgent;
};

export interface BuyerContact { id: string; name: string; email: string; phone?: string }
export interface InternalNote { id: string; text: string; createdAt: string; author?: { id: string; name: string } }

export interface DealSummary { id: string; status: DealStatus; agreedPrice?: number; salePrice?: number; ownerConfirmed: boolean; buyerConfirmed: boolean }

/** A buyer's buying requirement for a property (stored in the "inquiries" collection). */
export interface Inquiry {
  id: string;
  property: PropertyBrief | null;
  buyer?: BuyerContact | string;
  offeredPrice?: number;
  timeline?: Timeline;
  message: string;
  confirmedInterest?: boolean;
  contactPhone: string;
  status: InquiryStatus;
  ownerResponse?: { at?: string; decision?: 'accepted' | 'rejected'; note?: string; by?: { name: string } };
  internalNotes?: InternalNote[];
  deal?: DealSummary | null;
  ownerContact?: { name: string; phone: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Viewing {
  id: string;
  property: PropertyBrief | null;
  buyer?: BuyerContact | string;
  inquiry?: string;
  preferredAt: string;
  buyerNote: string;
  status: ViewingStatus;
  scheduledAt?: string;
  meetingDetails: string;
  internalNotes?: InternalNote[];
  completedAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
  createdAt: string;
}

export interface DealAuditEntry { action: string; at: string; from?: string; to?: string; note?: string; by?: { id: string; name: string; role: Role } }

export interface Deal {
  id: string;
  property: PropertyBrief | null;
  buyer: BuyerContact | null;
  owner: PropertyAgent | null;
  assignedAgent?: PropertyAgent | null;
  inquiry?: string;
  status: DealStatus;
  agreedPrice?: number;
  salePrice?: number;
  ownerConfirmedAt?: string;
  buyerConfirmedAt?: string;
  confirmedAt?: string;
  completedAt?: string;
  verification?: { verifiedAt?: string; reference?: string; notes?: string; verifiedBy?: { name: string } };
  cancellation?: { cancelledAt?: string; reason?: string };
  audit: DealAuditEntry[];
  createdAt: string;
}

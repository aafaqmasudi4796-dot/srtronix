import type { User } from '@supabase/supabase-js';
import type { EnquiryStatus, EnquiryType } from '@/types/database';

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return user.app_metadata?.role === 'admin';
}

export const ALLOWED_ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  'new',
  'contacted',
  'completed',
];

export const ALLOWED_ENQUIRY_TYPES: readonly EnquiryType[] = [
  'general',
  'quotation',
];

import { detectSpamText } from '@/lib/security/rateLimit';

export interface ValidatedQuotationInput {
  customerName: string;
  email: string;
  phone: string;
  companyName: string;
  productId: string | null;
  productName: string;
  quantity: number;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s().-]{7,30}$/;

/**
 * Validate and sanitize B2B quotation enquiry submissions server-side.
 */
export function validateQuotationPayload(
  rawBody: unknown
): { ok: true; data: ValidatedQuotationInput } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const body = rawBody as Record<string, unknown>;

  // Honeypot spam trap
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return { ok: false, error: 'Invalid submission detected.' };
  }

  const customerName = String(body.customerName ?? body.fullName ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const phone = String(body.phone ?? '').trim();
  const companyName = String(body.companyName ?? body.company ?? '').trim();
  const rawProductId = typeof body.productId === 'string' ? body.productId.trim() : '';
  const productName = String(body.productName ?? body.product ?? '').trim();
  const rawQty = Number(body.quantity);
  const message = String(body.message ?? '').trim();

  if (customerName.length < 2 || customerName.length > 120) {
    return { ok: false, error: 'Please enter your full name (2–120 characters).' };
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return { ok: false, error: 'Please enter a valid business or institutional email address.' };
  }

  if (!PHONE_REGEX.test(phone)) {
    return { ok: false, error: 'Please enter a valid phone or WhatsApp number.' };
  }

  if (companyName.length < 2 || companyName.length > 160) {
    return { ok: false, error: 'Please enter your company, university, or laboratory name.' };
  }

  if (productName.length < 2 || productName.length > 160) {
    return { ok: false, error: 'Please select or specify a product for quotation.' };
  }

  if (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 10000) {
    return { ok: false, error: 'Required quantity must be a whole number between 1 and 10,000.' };
  }

  if (message.length > 1500) {
    return { ok: false, error: 'Additional requirements must be 1,500 characters or fewer.' };
  }

  const spamIssue =
    detectSpamText(customerName) ||
    detectSpamText(companyName) ||
    detectSpamText(message);
  if (spamIssue) {
    return { ok: false, error: spamIssue };
  }

  return {
    ok: true,
    data: {
      customerName,
      email,
      phone,
      companyName,
      productId: rawProductId || null,
      productName,
      quantity: rawQty,
      message,
    },
  };
}

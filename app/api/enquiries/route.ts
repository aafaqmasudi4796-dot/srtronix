import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import { validateQuotationPayload } from '@/lib/enquiries/validation';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[char] || char;
  });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 8, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many enquiry requests. Please wait a few minutes before trying again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const validation = validateQuotationPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const data = validation.data;
    const supabase = await createSupabaseServerClient();

    // Verify optional product reference against active Supabase products (never selecting price)
    let resolvedProductId: string | null = null;
    let resolvedProductName = data.productName;

    if (data.productId) {
      const lookupColumn = UUID_REGEX.test(data.productId) ? 'id' : 'slug';
      const { data: matchedProduct } = await supabase
        .from('products')
        .select('id, name')
        .eq(lookupColumn, data.productId)
        .eq('is_active', true)
        .maybeSingle();

      if (matchedProduct) {
        resolvedProductId = String(matchedProduct.id);
        resolvedProductName = matchedProduct.name;
      }
    }

    const reference = `SRT-RFQ-${Date.now().toString(36).toUpperCase()}`;
    const subject = `Quotation Request (${reference}): ${resolvedProductName} × ${data.quantity}`;
    const formattedMessage = [
      `Reference: ${reference}`,
      `Product: ${resolvedProductName}`,
      `Required Quantity: ${data.quantity}`,
      data.message ? `\nAdditional Requirements:\n${data.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    // Public callers only have INSERT permission under RLS; never chain .select()
    const { error: insertError } = await supabase.from('enquiries').insert({
      customer_name: data.customerName,
      email: data.email,
      phone: data.phone,
      company_name: data.companyName,
      subject,
      message: formattedMessage,
      enquiry_type: 'quotation',
      status: 'new',
      product_id: resolvedProductId,
      quantity: data.quantity,
    });

    if (insertError) {
      console.error('Supabase enquiry insert error:', insertError.message, insertError.code);
      return NextResponse.json(
        {
          error:
            'Unable to save quotation enquiry right now. Please contact sales@srtronix.com or +91 70224 29004 directly.',
        },
        { status: 500 }
      );
    }

    // Optional email notification when Resend is configured
    let emailDispatched = false;
    if (process.env.RESEND_API_KEY) {
      try {
        const sender =
          process.env.RESEND_FROM_EMAIL ||
          process.env.CONTACT_FROM_EMAIL ||
          'inquiries@srtronix.com';
        const recipient = process.env.CONTACT_TO_EMAIL || 'sales@srtronix.com';

        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: sender,
            to: recipient,
            reply_to: data.email,
            subject: `[SRTRONIX RFQ ${reference}] ${resolvedProductName} (Qty: ${data.quantity}) - ${data.companyName}`,
            html: `
              <h2>New SRTRONIX Quotation Request</h2>
              <p><strong>Reference:</strong> ${escapeHtml(reference)}</p>
              <p><strong>Customer Name:</strong> ${escapeHtml(data.customerName)}</p>
              <p><strong>Company / Institution:</strong> ${escapeHtml(data.companyName)}</p>
              <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
              <p><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>
              <p><strong>Product:</strong> ${escapeHtml(resolvedProductName)}</p>
              <p><strong>Required Quantity:</strong> ${data.quantity}</p>
              <p><strong>Additional Requirements:</strong><br />${escapeHtml(data.message || 'None specified').replace(/\n/g, '<br />')}</p>
            `,
          }),
        });
        emailDispatched = resendRes.ok;
      } catch (emailErr) {
        console.warn('Optional RFQ email notification failed:', emailErr);
      }
    }

    return NextResponse.json(
      {
        success: true,
        reference,
        emailDispatched,
        message: 'Your quotation enquiry has been received by SRTRONIX Instruments.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Quotation enquiry route error:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing your quotation enquiry.' },
      { status: 500 }
    );
  }
}

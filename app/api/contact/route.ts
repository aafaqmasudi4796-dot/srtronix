import { NextResponse } from 'next/server';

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
    const body = await request.json();
    const fullName = String(body.fullName ?? '').trim();
    const company = String(body.company ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const product = String(body.product ?? '').trim();
    const inquiryType = String(body.inquiryType ?? 'Product Inquiry').trim();
    const message = String(body.message ?? '').trim();

    // Validate required fields
    if (!fullName || !company || !email || !phone || !message) {
      return NextResponse.json(
        { error: 'Please provide all required fields (Name, Company, Email, Phone, Message).' },
        { status: 400 }
      );
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address provided.' },
        { status: 400 }
      );
    }

    const inquiryRef = `SRT-${Date.now().toString(36).toUpperCase()}`;

    // Log the lead for administrative & test verification
    console.log('--- NEW SRTRONIX INQUIRY RECEIVED ---');
    console.log(`Reference: ${inquiryRef}`);
    console.log(`From: ${fullName} (${email}, ${phone})`);
    console.log(`Company / Institution: ${company}`);
    console.log(`Product: ${product || 'General / Multi-Instrument'}`);
    console.log(`Type: ${inquiryType}`);
    console.log('--------------------------------------');

    let emailDispatched = false;

    // Trigger email delivery when Resend API key is configured
    if (process.env.RESEND_API_KEY) {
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
          reply_to: email,
          subject: `[SRTRONIX Inquiry ${inquiryRef}] ${inquiryType} from ${company}`,
          html: `
            <h2>New SRTRONIX Instrument Inquiry</h2>
            <p><strong>Reference:</strong> ${escapeHtml(inquiryRef)}</p>
            <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
            <p><strong>Company / Institution:</strong> ${escapeHtml(company)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
            <p><strong>Product Interested In:</strong> ${escapeHtml(product || 'General / Multi-Instrument')}</p>
            <p><strong>Inquiry Type:</strong> ${escapeHtml(inquiryType)}</p>
            <p><strong>Message:</strong><br />${escapeHtml(message).replace(/\n/g, '<br />')}</p>
          `,
        }),
      });

      if (!resendRes.ok) {
        console.error('Resend email delivery failed with status:', resendRes.status);
        return NextResponse.json(
          {
            error:
              'Unable to deliver your email right now. Please contact us directly at sales@srtronix.com or +91 70224 29004.',
          },
          { status: 502 }
        );
      }

      emailDispatched = true;
    }

    return NextResponse.json(
      {
        success: true,
        reference: inquiryRef,
        emailDispatched,
        message: 'Your inquiry has been received by SRTRONIX Instruments.',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Inquiry API error:', error);
    return NextResponse.json(
      { error: 'An unexpected server error occurred while processing your request.' },
      { status: 500 }
    );
  }
}


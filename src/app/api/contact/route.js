import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { sendEmail, sendContactInquiryNotification } from '@/lib/email';
import { EMAIL_SENDERS, SUPPORT_EMAIL } from '@/config/email';

export async function POST(request) {
  try {
    const { name, email, phone, subject, message, website } = await request.json();

    // Basic honeypot spam protection
    if (website) {
      return NextResponse.json({ success: true, message: 'Thank you! Your inquiry has been received.' });
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email).trim())) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (message.length > 5000) {
      return NextResponse.json(
        { success: false, error: 'Message exceeds maximum allowed character length (5000).' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    const cleanMessage = message.trim();

    const db = await getDb();

    const inquiry = {
      name: cleanName,
      email: cleanEmail,
      phone: phone ? phone.trim() : '',
      subject: subject ? subject.trim() : 'General Inquiry',
      message: cleanMessage,
      status: 'unread',
      createdAt: new Date(),
    };

    const result = await db.collection('inquiries').insertOne(inquiry);

    // Dispatch notifications safely
    try {
      await sendContactInquiryNotification(inquiry);
    } catch (e) {
      console.warn('Contact inquiry notification non-fatal error:', e.message);
    }

    try {
      await sendEmail({
        from: EMAIL_SENDERS.CONTACT,
        to: cleanEmail,
        replyTo: SUPPORT_EMAIL,
        subject: 'We Received Your Message — SlideEase™ Support',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 24px; color: #1f2937; max-width: 600px; margin: 0 auto;">
            <div style="background: #1a2421; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
              <h2 style="color: #c9a961; margin: 0; letter-spacing: 2px;">SLIDEEASE™</h2>
            </div>
            <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <h3 style="color: #111827; margin-top: 0;">Hi ${cleanName},</h3>
              <p>Thank you for contacting SlideEase™. We have received your message regarding <strong>"${inquiry.subject}"</strong>.</p>
              <p>Our customer support team will review your message and respond within 24 business hours. You can also reply directly to this email (<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>).</p>
              <blockquote style="border-left: 4px solid #c9a961; padding-left: 12px; margin: 16px 0; color: #4b5563;">
                ${cleanMessage}
              </blockquote>
              <p style="font-size: 12px; color: #6b7280; margin-bottom: 0;">SlideEase™ Footwear &bull; Bandra West, Mumbai - 400050, India</p>
            </div>
          </div>
        `,
        text: `Thank you for contacting SlideEase™. We have received your inquiry: "${cleanMessage}". Our support team (${SUPPORT_EMAIL}) will respond shortly.`
      });
    } catch (e) {
      console.warn('Contact acknowledgement email non-fatal error:', e.message);
    }

    return NextResponse.json({
      success: true,
      inquiryId: result.insertedId.toString(),
      message: 'Thank you! Your inquiry has been submitted to SlideEase concierge team.',
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = await getDb();

    const inquiries = await db
      .collection('inquiries')
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      success: true,
      inquiries: inquiries.map((i) => ({ ...i, _id: i._id.toString() })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

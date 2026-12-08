import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDatabase } from '@/src/server/db';
import { auditLogs } from '@/src/server/db/schema';
import { sendTransactionalEmail } from '@/src/server/emails/send';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  storeUrl: z.string().trim().max(240).optional().default(''),
  topic: z.string().trim().min(2).max(80),
  message: z.string().trim().min(10, 'Please share a bit more detail (at least 10 characters).').max(4000),
});

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Please check your form details.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const { name, email, storeUrl, topic, message } = parsed.data;
  const html = `
    <div style="font-family:sans-serif;color:#111827;line-height:1.6;">
      <h2 style="margin:0 0 12px;">New Onselli Contact Message</h2>
      <p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
      ${storeUrl ? `<p style="margin:0 0 6px;"><strong>Storefront URL:</strong> ${escapeHtml(storeUrl)}</p>` : ''}
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;" />
      <p style="white-space:pre-line;margin:0;">${escapeHtml(message)}</p>
    </div>
  `;

  try {
    await sendTransactionalEmail({
      to: 'support@onselli.com',
      subject: `[Onselli Contact · ${topic}] ${name}`,
      html,
      text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n${storeUrl ? `Storefront URL: ${storeUrl}\n` : ''}\n${message}`,
      category: 'contact_form',
    });

    return NextResponse.json({ ok: true });
  } catch {
    try {
      const db = getDatabase();
      await db.insert(auditLogs).values({
        actorUserId: null,
        action: 'public.contact.submit',
        entityType: 'contact',
        entityId: email,
        after: { name, email, storeUrl, topic, message },
      });
      return NextResponse.json({ ok: true, stored: true });
    } catch {
      return NextResponse.json(
        { error: 'We could not send your message right now. Please email support@onselli.com directly.' },
        { status: 503 },
      );
    }
  }
}

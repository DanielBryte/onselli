import { and, count, desc, eq, gte, lt, lte, or, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { AuthorizationError, requireCreator } from '@/src/server/auth/permissions';
import { getDatabase } from '@/src/server/db';
import { contacts, formSubmissions, forms } from '@/src/server/db/schema';

export const runtime = 'nodejs';
function csvCell(value: unknown) { return '"' + String(value ?? '').replaceAll('"', '""').replaceAll('\r', ' ').replaceAll('\n', ' ') + '"'; }

export async function GET(request: Request, { params }: { params: Promise<{ formId: string }> }) {
  try {
    const { creator } = await requireCreator();
    const { formId } = await params;
    const [form] = await getDatabase().select({ id: forms.id, title: forms.title, fields: forms.fields }).from(forms).where(and(eq(forms.id, formId), eq(forms.creatorId, creator.id))).limit(1);
    if (!form) return NextResponse.json({ error: 'Form not found.' }, { status: 404 });
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('q')?.trim().slice(0, 100);
    const cursor = url.searchParams.get('cursor');
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');
    const limit = url.searchParams.get('format') === 'csv' ? 5000 : 26;
    const baseConditions = [eq(formSubmissions.creatorId, creator.id), eq(formSubmissions.formId, formId)];
    if (status && ['new','contacted','qualified','converted','read','archived'].includes(status)) baseConditions.push(eq(formSubmissions.status, status));
    if (from && !Number.isNaN(Date.parse(from))) baseConditions.push(gte(formSubmissions.createdAt, new Date(from)));
    if (to && !Number.isNaN(Date.parse(to))) baseConditions.push(lte(formSubmissions.createdAt, new Date(to + 'T23:59:59.999Z')));
    if (search) baseConditions.push(sql`${formSubmissions.data}::text ILIKE ${'%' + search + '%'}`);
    const conditions = [...baseConditions];
    if (cursor) {
      const separator = cursor.indexOf('|');
      const cursorTime = separator > 0 ? Number(cursor.slice(0, separator)) : Number.NaN;
      const cursorId = separator > 0 ? cursor.slice(separator + 1) : '';
      if (Number.isFinite(cursorTime) && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cursorId)) {
        const bucketStart = new Date(cursorTime);
        const bucketEnd = new Date(cursorTime + 1);
        const cursorCondition = or(
          lt(formSubmissions.createdAt, bucketStart),
          and(gte(formSubmissions.createdAt, bucketStart), lt(formSubmissions.createdAt, bucketEnd), lt(formSubmissions.id, cursorId)),
        );
        if (cursorCondition) conditions.push(cursorCondition);
      }
    }
    const rows = await getDatabase().select({
      id: formSubmissions.id,
      status: formSubmissions.status,
      data: formSubmissions.data,
      createdAt: formSubmissions.createdAt,
      contact: { name: contacts.name, email: contacts.email, phoneE164: contacts.phoneE164 },
    }).from(formSubmissions).leftJoin(contacts, and(eq(formSubmissions.contactId, contacts.id), eq(contacts.creatorId, creator.id))).where(and(...conditions)).orderBy(desc(formSubmissions.createdAt), desc(formSubmissions.id)).limit(limit);
    if (url.searchParams.get('format') === 'csv') {
      const fields = Array.isArray(form.fields) ? form.fields as { id: string; label: string }[] : [];
      const header = ['Submitted at','Status','Name','Email','Phone',...fields.map((field) => field.label)];
      const lines = [header.map(csvCell).join(',')];
      for (const row of rows) {
        const values = (row.data as { values?: Record<string, unknown> } | null)?.values ?? {};
        lines.push([row.createdAt.toISOString(),row.status,row.contact?.name,row.contact?.email,row.contact?.phoneE164,...fields.map((field) => { const value = values[field.id]; return Array.isArray(value) ? value.join('; ') : value; })].map(csvCell).join(','));
      }
      return new Response(lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="onselli-form-submissions.csv"', 'Cache-Control': 'private, no-store' } });
    }
    const [totals] = await getDatabase().select({ value: count() }).from(formSubmissions).where(and(...baseConditions));
    const total = Number(totals?.value ?? 0);
    const hasMore = rows.length > 25;
    const lastRow = rows[24];
    const nextCursor = hasMore && lastRow ? `${lastRow.createdAt.getTime()}|${lastRow.id}` : null;
    return NextResponse.json({ form: { id: form.id, title: form.title, fields: form.fields }, total, rows: rows.slice(0,25), nextCursor }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.message }, { status: 401 });
    console.error('Form submissions load failed', error);
    return NextResponse.json({ error: 'Submissions could not be loaded.' }, { status: 503 });
  }
}

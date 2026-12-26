'use client';
import Badge from '@/app/components/ui/Badge';
import EmptyState from '@/app/components/ui/EmptyState';
import SearchInput from '@/app/components/ui/SearchInput';
import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  ClipboardList,
  Copy,
  MessageSquare,
  MessageSquareQuote,
  Plus,
  UserPlus,
} from 'lucide-react';
import CreatorNav from '../CreatorNav';
import { WorkspaceDataLoading } from '../WorkspaceLoading';
import { WorkspacePageHeader } from '../WorkspacePageHeader';
import type { FormField } from '@/src/server/forms/validation';
import { workspaceContentClass, workspacePrimaryActionClass } from '../workspaceStyles';

type FormRow = {
  id: string;
  title: string;
  slug: string;
  status: string;
  submissionsCount: number;
  convertedCount?: number;
  createdAt: string;
  updatedAt: string;
};
type TemplateId = 'blank' | 'contact' | 'lead' | 'service' | 'event' | 'feedback';
type StatusFilter = 'all' | 'published' | 'draft';

const field = (id: string, type: FormField['type'], label: string, required = false, options?: string[]): FormField => ({
  id,
  type,
  label,
  required,
  options,
});

const templates: {
  id: TemplateId;
  title: string;
  detail: string;
  icon: typeof Plus;
  palette: string;
  fields: FormField[];
}[] = [
  {
    id: 'blank',
    title: 'Start from scratch',
    detail: 'Open a blank form builder and add your own questions.',
    icon: Plus,
    palette:
      'border-[#dce2df] bg-[#f4f6f5] [--format-icon-bg:#e4e8e6] [--format-accent:#4b5563] hover:border-[#c3cbc7] hover:bg-[#f8f9f8] hover:shadow-[0_3px_12px_#1118270d]',
    fields: [],
  },
  {
    id: 'contact',
    title: 'Contact us',
    detail: 'A simple way for customers to reach you.',
    icon: MessageSquare,
    palette:
      'border-[#f0dfb9] bg-[#fff7e8] [--format-icon-bg:#ffedc6] [--format-accent:#87600e] hover:border-[#e8d29c] hover:bg-[#fffaf0] hover:shadow-[0_3px_12px_#87600e12]',
    fields: [
      field('name', 'short_text', 'Your name', true),
      field('email', 'email', 'Email address', true),
      field('message', 'long_text', 'How can we help?', true),
    ],
  },
  {
    id: 'lead',
    title: 'Lead capture',
    detail: 'Start a conversation with a new prospect.',
    icon: UserPlus,
    palette:
      'border-[#d7e0f6] bg-[#eef3ff] [--format-icon-bg:#dfe8ff] [--format-accent:#3459a6] hover:border-[#bdcbed] hover:bg-[#f5f7ff] hover:shadow-[0_3px_12px_#3459a612]',
    fields: [
      field('name', 'short_text', 'Your name', true),
      field('email', 'email', 'Work email', true),
      field('phone', 'phone', 'Phone number'),
      field('goal', 'long_text', 'What are you looking to achieve?'),
    ],
  },
  {
    id: 'service',
    title: 'Service request or quote',
    detail: 'Learn what a potential customer needs.',
    icon: Briefcase,
    palette:
      'border-[#e4d7ef] bg-[#f6effa] [--format-icon-bg:#ebdef4] [--format-accent:#674383] hover:border-[#d4c1e2] hover:bg-[#faf6fc] hover:shadow-[0_3px_12px_#67438312]',
    fields: [
      field('name', 'short_text', 'Your name', true),
      field('email', 'email', 'Email address', true),
      field('service', 'dropdown', 'Which service do you need?', true, ['Consulting', 'Design', 'Other']),
      field('budget', 'dropdown', 'Estimated budget', false, ['Under ₦50,000', '₦50,000–₦200,000', 'Over ₦200,000']),
      field('details', 'long_text', 'Tell us about the project', true),
    ],
  },
  {
    id: 'event',
    title: 'Event registration',
    detail: 'Collect attendee details and preferences.',
    icon: CalendarDays,
    palette:
      'border-[#cbe6e6] bg-[#eef8f8] [--format-icon-bg:#daf0f0] [--format-accent:#14666b] hover:border-[#aad4d5] hover:bg-[#f4fbfb] hover:shadow-[0_3px_12px_#14666b12]',
    fields: [
      field('name', 'short_text', 'Attendee name', true),
      field('email', 'email', 'Email address', true),
      field('date', 'date', 'Preferred date'),
      field('attendance', 'single_choice', 'How will you attend?', true, ['In person', 'Online']),
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback',
    detail: 'Gather structured feedback from your audience.',
    icon: MessageSquareQuote,
    palette:
      'border-[#f2d6d6] bg-[#fdf2f2] [--format-icon-bg:#fbe2e2] [--format-accent:#9f3535] hover:border-[#e7baba] hover:bg-[#fef7f7] hover:shadow-[0_3px_12px_#9f353512]',
    fields: [
      field('email', 'email', 'Email address'),
      field('rating', 'single_choice', 'How was your experience?', true, [
        'Excellent',
        'Good',
        'Okay',
        'Needs improvement',
      ]),
      field('feedback', 'long_text', 'What could we do better?', true),
    ],
  },
];

const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);

export default function FormsPage() {
  const [rows, setRows] = useState<FormRow[]>([]);
  const [creatorSlug, setCreatorSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<TemplateId | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetch('/api/workspace/forms', { cache: 'no-store' })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Your forms could not be loaded.');
        if (active) {
          setRows(data.forms ?? []);
          setCreatorSlug(data.creatorSlug ?? '');
        }
      })
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : 'Your forms could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const published = rows.filter(row => row.status === 'published').length;
    const drafts = rows.filter(row => row.status !== 'published').length;
    const totalLeads = rows.reduce((sum, row) => sum + (row.submissionsCount ?? 0), 0);
    const totalConverted = rows.reduce((sum, row) => sum + (row.convertedCount ?? 0), 0);
    const conversionRate = totalLeads > 0 ? Math.round((totalConverted / totalLeads) * 100) : 0;
    return { total: rows.length, published, drafts, totalLeads, totalConverted, conversionRate };
  }, [rows]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(row => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'published'
            ? row.status === 'published'
            : row.status !== 'published';
      const matchesQuery = !needle || row.title.toLowerCase().includes(needle) || row.slug.toLowerCase().includes(needle);
      return matchesStatus && matchesQuery;
    });
  }, [rows, query, statusFilter]);

  async function create(template: (typeof templates)[number]) {
    setCreating(template.id);
    setError('');
    const title = template.id === 'blank' ? 'Untitled form' : template.title;
    const response = await fetch('/api/workspace/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        slug: makeSlug(title) + '-' + crypto.randomUUID().slice(0, 4),
        fields: template.fields,
        settings: {
          description: '',
          buttonText: 'Submit',
          postSubmitAction: 'message',
          successMessage: 'Thanks for reaching out.',
          notificationEmails: [],
          onePerEmail: false,
          poweredBy: true,
        },
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(result.error || 'Could not create the form.');
      setCreating(null);
      return;
    }
    window.location.assign('/workspace/forms/' + result.form.id);
  }

  async function copyLink(row: FormRow) {
    await navigator.clipboard.writeText(new URL('/c/' + creatorSlug + '/f/' + row.slug, window.location.origin).toString());
    setCopiedId(row.id);
    setTimeout(() => setCopiedId(curr => (curr === row.id ? null : curr)), 1800);
  }

  const tabs: { id: StatusFilter; label: string; count: number | null }[] = [
    { id: 'all', label: 'All', count: loading ? null : summary.total },
    { id: 'published', label: 'Published', count: loading ? null : summary.published },
    { id: 'draft', label: 'Drafts', count: loading ? null : summary.drafts },
  ];

  return (
    <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip">
      <CreatorNav />
      <div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
        <WorkspaceTopbar>
          <div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#6b7280] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]">
            <Link href="/workspace">Workspace</Link>
            <span>/</span>
            <strong>Forms &amp; leads</strong>
          </div>
        </WorkspaceTopbar>

        <div className={`${workspaceContentClass} creator-dashboard__body`}>
          <h1 className="sr-only">Forms &amp; leads</h1>
          <section className="mb-6 max-[700px]:mb-5" id="forms-templates" aria-labelledby="forms-format-heading">
            <WorkspacePageHeader
              as="h2"
              variant="prompt"
              headingId="forms-format-heading"
              title="What would you like to build?"
              description="Start from scratch or pick a ready-made template to customize."
            />

            <div className="grid grid-cols-3 gap-4 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
              {templates.map(template => {
                const Icon = template.icon;
                const isCreating = creating === template.id;
                return (
                  <button
                    type="button"
                    key={template.id}
                    disabled={creating !== null}
                    onClick={() => void create(template)}
                    className={`grid min-h-[128px] w-full cursor-pointer grid-cols-[48px_minmax(0,1fr)] grid-rows-[auto_auto] content-center gap-x-[14px] gap-y-[6px] rounded-[15px] border-0 p-[19px_20px] text-left text-[#111827] shadow-[0_1px_2px_#173b2608] transition-[transform,background-color,box-shadow] duration-[160ms] hover:-translate-y-0.5 focus-visible:z-[1] focus-visible:outline-[3px] focus-visible:outline-[var(--format-accent)] focus-visible:outline-offset-[3px] active:translate-y-0 active:shadow-[0_2px_5px_#173b2610] disabled:cursor-not-allowed disabled:opacity-60 max-[700px]:min-h-[116px] max-[700px]:gap-x-3.5 max-[700px]:rounded-[15px] max-[700px]:p-4 ${template.palette}`}
                  >
                    <span className="col-start-1 row-span-2 grid size-[46px] place-items-center rounded-[13px] bg-[var(--format-icon-bg)] text-[var(--format-accent)]">
                      <Icon size={22} strokeWidth={1.9} />
                    </span>
                    <strong className="col-start-2 row-start-1 self-end text-[16px] font-bold tracking-[-.025em] text-[#111827]">
                      {isCreating ? `Creating ${template.title.toLowerCase()}…` : template.title}
                    </strong>
                    <small className="col-start-2 row-start-2 self-start text-[13px] leading-[1.45] text-[#111827]">
                      {template.detail}
                    </small>
                  </button>
                );
              })}
            </div>
          </section>

          {loading && !rows.length ? (
            <section
              className="mb-[22px] grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[700px]:gap-2"
              aria-label="Forms summary loading"
              aria-busy="true"
            >
              <span className="sr-only" role="status">
                Loading forms summary
              </span>
              {[
                ['Published forms', 'Accepting responses'],
                ['Total leads', 'Captured across all forms'],
                ['Conversion rate', '0 converted'],
              ].map(([label, detail]) => (
                <article
                  key={label}
                  className={`grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px] ${label === 'Conversion rate' ? 'max-[700px]:col-span-full' : ''}`}
                >
                  <span className="text-[13px] font-[550] leading-[1.4] text-[#4b5563] max-[700px]:text-xs">{label}</span>
                  <strong
                    aria-hidden="true"
                    className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]"
                  >
                    <i className="block h-[18px] w-[56%] animate-[workspace-skeleton_1.4s_ease-in-out_infinite] rounded-[5px] bg-[#eef2ef] motion-reduce:animate-none motion-reduce:bg-[#f0f3f0]" />
                  </strong>
                  <small className="mt-auto text-xs leading-[1.4] text-[#6b7280] max-[700px]:text-[11px]">{detail}</small>
                </article>
              ))}
            </section>
          ) : (
            rows.length > 0 &&
            !error && (
              <section className="mb-[22px] grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[700px]:gap-2" aria-label="Forms summary">
                <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px]">
                  <span className="text-[13px] font-[550] leading-[1.4] text-[#4b5563] max-[700px]:text-xs">Published forms</span>
                  <strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">
                    {summary.published}
                  </strong>
                  <small className="mt-auto text-xs leading-[1.4] text-[#6b7280] max-[700px]:text-[11px]">
                    Accepting responses on your page
                  </small>
                </article>
                <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px]">
                  <span className="text-[13px] font-[550] leading-[1.4] text-[#4b5563] max-[700px]:text-xs">Total leads</span>
                  <strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">
                    {summary.totalLeads.toLocaleString()}
                  </strong>
                  <small className="mt-auto text-xs leading-[1.4] text-[#6b7280] max-[700px]:text-[11px]">
                    Captured across {summary.total} {summary.total === 1 ? 'form' : 'forms'}
                  </small>
                </article>
                <article className="grid min-h-[136px] gap-[7px] rounded-[14px] border border-[#dfe7e2] bg-[var(--ui-color-surface)] p-[19px_20px_12px] shadow-none max-[700px]:col-span-full max-[700px]:min-h-[124px] max-[700px]:p-[14px]">
                  <span className="text-[13px] font-[550] leading-[1.4] text-[#4b5563] max-[700px]:text-xs">Conversion rate</span>
                  <strong className="mx-0 mt-[18px] mb-2 text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] tabular-nums max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">
                    {summary.conversionRate}%
                  </strong>
                  <small className="mt-auto text-xs leading-[1.4] text-[#6b7280] max-[700px]:text-[11px]">
                    {summary.totalConverted.toLocaleString()} converted {summary.totalConverted === 1 ? 'lead' : 'leads'}
                  </small>
                </article>
              </section>
            )
          )}

          <section
            className="overflow-hidden rounded-2xl border border-[var(--workspace-line)] bg-[var(--ui-color-surface)] shadow-[0_1px_3px_rgba(18,46,30,0.035)]"
            aria-label="Forms directory"
          >
            <div
              className="flex gap-5 border-b border-[#e9eeea] px-5 max-[700px]:gap-[15px] max-[700px]:overflow-auto max-[700px]:px-[13px]"
              role="group"
              aria-label="Filter forms by status"
            >
              {tabs.map(tab => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={loading}
                    aria-pressed={active}
                    className={`relative flex min-h-[49px] cursor-pointer items-center gap-2 border-0 bg-transparent px-[2px] text-xs font-semibold focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#a7d5b8] disabled:cursor-not-allowed disabled:opacity-60 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-transparent ${active ? 'text-[var(--ui-color-display-strong)] after:bg-[var(--ui-color-display-strong)]' : 'text-[#4b5563]'}`}
                    onClick={() => setStatusFilter(tab.id)}
                  >
                    {tab.label}
                    <span className="min-w-[21px] rounded-full bg-[#f0f4f1] px-[6px] py-[2px] text-center text-[10px] text-[#4b5563]">
                      {tab.count ?? '—'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 px-5 py-[17px] max-[700px]:p-[13px]">
              <div className="min-w-0 flex-1">
                <SearchInput
                  disabled={loading}
                  aria-label="Search forms"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  onClear={() => setQuery('')}
                  placeholder="Search forms…"
                />
              </div>
            </div>

            {error && (
              <p className="mx-5 mb-4 rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">
                {error}
              </p>
            )}

            {loading ? (
              <WorkspaceDataLoading label="forms" variant="table" />
            ) : visible.length ? (
              <div className="overflow-x-auto px-[18px] pb-2 max-[700px]:px-3 max-[700px]:pb-[7px]">
                <table className="w-full min-w-[780px] border-collapse whitespace-nowrap [&_th]:h-[38px] [&_th]:border-b [&_th]:border-[#e8eeea] [&_th]:text-left [&_th]:text-[11px] [&_th]:font-[650] [&_th]:uppercase [&_th]:tracking-[.045em] [&_th]:text-[#6b7280] [&_th:last-child]:text-right [&_td]:h-auto [&_td]:border-b [&_td]:border-[#edf1ee] [&_td]:py-4 [&_td]:text-[13px] [&_td]:text-[#111827] [&_tbody_tr:last-child_td]:border-b-0 [&_th:nth-child(2)]:pr-[18px] [&_th:nth-child(3)]:pr-[18px] [&_th:nth-child(4)]:pr-[18px] [&_td:nth-child(2)]:pr-[18px] [&_td:nth-child(3)]:pr-[18px] [&_td:nth-child(4)]:pr-[18px] max-[700px]:[&_td]:py-3">
                  <thead>
                    <tr>
                      <th>Form</th>
                      <th>Leads</th>
                      <th>Converted</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map(row => {
                      const conversionRate =
                        row.submissionsCount > 0 ? Math.round(((row.convertedCount ?? 0) / row.submissionsCount) * 100) : 0;
                      const badgeVariant = row.status === 'published' ? 'published' : 'draft';
                      return (
                        <tr key={row.id}>
                          <td>
                            <div className="grid min-w-[220px] gap-1">
                              <strong className="max-w-[440px] overflow-hidden text-ellipsis text-[15px] font-[660] leading-[1.3] text-[#111827]">
                                {row.title}
                              </strong>
                              <small className="text-xs text-[#6b7280]">
                                /c/{creatorSlug}/f/{row.slug}
                              </small>
                            </div>
                          </td>
                          <td>{row.submissionsCount.toLocaleString()}</td>
                          <td>{conversionRate}%</td>
                          <td>
                            <Badge variant={badgeVariant}>{row.status}</Badge>
                          </td>
                          <td>
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                className="inline-flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#dce7e0] bg-white px-3 text-xs font-semibold text-[#155b3b] hover:bg-[#f0f8f2]"
                                href={`/workspace/forms/${row.id}/submissions`}
                              >
                                Lead Inbox
                              </Link>
                              <Link
                                className="inline-flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#cbd8cf] bg-white px-3 text-xs font-bold text-[#155b3b] hover:bg-[#f0f8f2]"
                                href={'/workspace/forms/' + row.id}
                              >
                                Edit <ArrowRight size={13} />
                              </Link>
                              <button
                                type="button"
                                className="grid size-9 cursor-pointer place-items-center rounded-lg border border-[#dfe7e1] bg-white text-[#4b5563] hover:bg-[#f0f5f1]"
                                aria-label="Copy form link"
                                title="Copy form link"
                                onClick={() => void copyLink(row)}
                              >
                                {copiedId === row.id ? <Check size={15} className="text-[#166534]" /> : <Copy size={15} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<ClipboardList size={22} />}
                title={query || statusFilter !== 'all' ? 'No forms match these filters' : 'No forms yet'}
                description={
                  query || statusFilter !== 'all'
                    ? 'Try changing your search or status filter.'
                    : 'Choose a template above or start from scratch to begin collecting leads.'
                }
                action={
                  !query && statusFilter === 'all' ? (
                    <button type="button" onClick={() => void create(templates[0]!)} className={workspacePrimaryActionClass}>
                      <Plus size={15} /> Start from scratch
                    </button>
                  ) : undefined
                }
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

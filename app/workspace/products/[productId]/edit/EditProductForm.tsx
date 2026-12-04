'use client';
import Input from '@/app/components/ui/Input';

import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';
import ProductDescriptionEditor from '@/app/components/ui/ProductDescriptionEditor';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ImagePlus, Loader2, X } from 'lucide-react';
import CourseCurriculumEditor from './CourseCurriculumEditor';
import BundleItemsEditor from './BundleItemsEditor';
import DigitalFileManager, { type DeliveryFormState } from '../files/DigitalFileManager';
import { currencyMinorToDecimal, decimalToCurrencyMinor } from '@/lib/money.mjs';
import ProductMediaPickerModal, { type MediaAsset } from '../../ProductMediaPickerModal';
import ProductPublishCelebration from '@/app/components/ProductPublishCelebration';
import { toast } from 'sonner';
import { productComposerClass, productCreateDraftButtonClass, productCreatePrimaryButtonClass, productEditComposerClass, productEditErrorClass, productEditFieldClass, productEditAttestationClass, productEditSurfaceClass, productPreviewCoverTypeClass, productPreviewStyles, workspaceContentClass } from '@/app/workspace/workspaceStyles';

type ProductData = {
  id: string;
  creatorSlug: string;
  type: 'course' | 'download' | 'payment_link' | 'bundle';
  title: string;
  slug: string;
  description: string;
  descriptionContent?: string;
  thankYou?: { message?: string } | null;
  coverUrl?: string | null;
  priceMinor: string;
  currency: 'NGN' | 'USD';
  currencyOptions: Array<{ currency: string; amountMinor: string }>;
  minAmountMinor: string | null;
  amountType: 'fixed' | 'customer_chooses';
  maxSales: number | null;
  refundWindowDays: number;
  status: 'draft' | 'published' | 'archived';
};

const toMinor = (value: string, currency = 'NGN') => {
  try {
    return decimalToCurrencyMinor(value, currency).toString();
  } catch {
    return null;
  }
};

const money = (minor: string, currency = 'NGN') =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(currencyMinorToDecimal(minor || '0', currency)));

export default function EditProductForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<ProductData | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionText, setDescriptionText] = useState('');
  const [buyerConfirmation, setBuyerConfirmation] = useState('');
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverError, setCoverError] = useState('');
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [coverAssetId, setCoverAssetId] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [amountType, setAmountType] = useState<'fixed' | 'customer_chooses'>('fixed');
  const [refundWindowDays, setRefundWindowDays] = useState('0');
  const [maxSales, setMaxSales] = useState('');
  const [status, setStatus] = useState<ProductData['status']>('draft');
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [contentAttested, setContentAttested] = useState(false);
  const [contentReady, setContentReady] = useState(true);
  const [courseStep, setCourseStep] = useState<0 | 1 | 2>(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyIntent, setBusyIntent] = useState<'draft' | 'publish' | 'save' | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [publishCelebrating, setPublishCelebrating] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryFormState>({
    mode: 'uploaded_files',
    externalUrl: '',
    readyFileCount: 0,
    loaded: false,
    busy: false,
  });

  const onDeliveryChange = useCallback((next: DeliveryFormState) => {
    setDelivery(next);
    setFieldErrors((current) => (current.delivery ? { ...current, delivery: '' } : current));
    setError('');
  }, []);

  const finishPublishCelebration = useCallback(() => {
    setPublishCelebrating(false);
    router.replace('/workspace/products');
    router.refresh();
  }, [router]);

  useEffect(() => {
    let active = true;
    setDelivery({
      mode: 'uploaded_files',
      externalUrl: '',
      readyFileCount: 0,
      loaded: false,
      busy: false,
    });
    void fetch(`/api/workspace/products/${encodeURIComponent(productId)}`, { cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (response.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
          return null;
        }
        if (!response.ok) throw new Error(payload.error || 'Product could not be loaded.');
        const row = payload.product as ProductData;
        if (!active || !row) return;
        setProduct(row);
        setTitle(row.title);
        setSlug(row.slug);
        setDescription(row.descriptionContent ?? row.description);
        setDescriptionText(row.description);
        setBuyerConfirmation(row.thankYou?.message ?? '');
        setCoverUrl(row.coverUrl ?? null);
        setCurrency(row.currency ?? 'NGN');
        setPrice(currencyMinorToDecimal(row.priceMinor, row.currency ?? 'NGN'));
        setAmountType(row.amountType);
        setRefundWindowDays(String(row.refundWindowDays));
        setMaxSales(row.maxSales === null ? '' : String(row.maxSales));
        setStatus(row.status);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Product could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreviewUrl(coverUrl);
      return;
    }
    const previewUrl = URL.createObjectURL(coverFile);
    setCoverPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [coverFile, coverUrl]);

  const isCourse = product?.type === 'course';
  const isBundle = product?.type === 'bundle';
  const typeName =
    product?.type === 'payment_link'
      ? 'Payment link'
      : product?.type === 'download'
        ? 'Digital download'
        : product?.type === 'bundle'
          ? 'Bundle'
          : 'Course';

  const typeCopy =
    product?.type === 'payment_link'
      ? {
          title: 'Name',
          titlePlaceholder: 'Design deposit',
          link: 'Payment link',
          description: 'Description',
          descriptionPlaceholder: 'What is the buyer paying for, and what happens next?',
          priceHeading: 'Set your payment link price',
          priceHint: 'Choose a fixed amount or let customers choose what to pay.',
        }
      : product?.type === 'download'
        ? {
            title: 'Name',
            titlePlaceholder: 'Enter a name for this download',
            link: 'Download page link',
            description: 'Description',
            descriptionPlaceholder: 'What files or resources will buyers receive?',
            priceHeading: 'Set your download price',
            priceHint: 'Set the price buyers will pay to access your digital files.',
          }
        : product?.type === 'bundle'
          ? {
              title: 'Name',
              titlePlaceholder: 'The Creator Starter Bundle',
              link: 'Bundle page link',
              description: 'Description',
              descriptionPlaceholder:
                'Which outcomes or resources does this collection bring together?',
              priceHeading: 'Set your bundle price',
              priceHint:
                'Set one price for the complete bundle. Included products must share its currency.',
            }
          : {
              title: 'Course title',
              titlePlaceholder: 'The Complete Masterclass',
              link: 'Course page link',
              description: 'Course description',
              descriptionPlaceholder: 'What will learners be able to do after this course?',
              priceHeading: 'Set your course price',
              priceHint: 'Set the price learners will pay to enroll in your course.',
            };

  const priceField =
    amountType === 'customer_chooses' && product?.type === 'payment_link'
      ? 'Minimum amount'
      : 'Price';

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setFieldErrors({});
    if (!product) return;

    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = submitter?.value ?? 'save';

    if (isCourse && intent === 'publish' && !contentReady) {
      toast.error('Add and publish at least one complete lesson in the curriculum before publishing.');
      setCourseStep(1);
      return;
    }

    if (product.type === 'download' && !delivery.loaded) {
      setError('Delivery details are still loading. Wait a moment and try again.');
      return;
    }
    if (product.type === 'download' && delivery.busy) {
      setError('Wait for the file operation to finish before saving or publishing.');
      return;
    }
    if (intent === 'publish' && product.type === 'download') {
      if (delivery.mode === 'uploaded_files' && delivery.readyFileCount === 0) {
        setFieldErrors({
          delivery: 'Add at least one ready file, or switch to an external HTTPS link, before publishing.',
        });
        document.getElementById('edit-delivery')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (delivery.mode === 'uploaded_files' && !buyerConfirmation.trim()) {
        setFieldErrors({ delivery: 'Add a confirmation message buyers will see after purchase.' });
        document.getElementById('edit-buyer-confirmation')?.focus();
        return;
      }
      if (delivery.mode === 'external_link') {
        try {
          const url = new URL(delivery.externalUrl.trim());
          if (url.protocol !== 'https:' || !url.hostname || url.username || url.password)
            throw new Error();
        } catch {
          setFieldErrors({ delivery: 'Enter a valid HTTPS delivery link before publishing.' });
          document.getElementById('external-download-url')?.focus();
          return;
        }
      }
    }

    const invalid: Record<string, string> = {};
    if (title.trim().length < 3) invalid.title = 'Enter a name with at least 3 characters.';
    if (descriptionText.trim().length < 10)
      invalid.description = 'Add a description with at least 10 characters.';

    if (Object.keys(invalid).length) {
      setFieldErrors(invalid);
      if (isCourse && courseStep !== 0) setCourseStep(0);
      setTimeout(() => {
        document
          .getElementById(
            Object.keys(invalid)[0] === 'title'
              ? 'edit-title'
              : 'edit-description',
          )
          ?.focus();
      }, 50);
      return;
    }

    const priceMinor = toMinor(price, currency);
    if (!priceMinor) {
      setFieldErrors({ price: `Enter a valid ${currency} amount with up to two decimal places.` });
      if (isCourse && courseStep !== 2) setCourseStep(2);
      setTimeout(() => document.getElementById('edit-price')?.focus(), 50);
      return;
    }
    if (product.type === 'payment_link' && amountType === 'fixed' && BigInt(priceMinor) <= 0n) {
      setFieldErrors({ price: 'Payment links need a positive amount.' });
      document.getElementById('edit-price')?.focus();
      return;
    }
    if (currency === 'NGN' && BigInt(priceMinor) > 0n && BigInt(priceMinor) < 10_000n) {
      setFieldErrors({ price: 'Paid NGN products start at ₦100.' });
      if (isCourse && courseStep !== 2) setCourseStep(2);
      setTimeout(() => document.getElementById('edit-price')?.focus(), 50);
      return;
    }

    if (intent === 'publish' && product.type !== 'payment_link' && !contentAttested) {
      setFieldErrors({
        attestation: 'Confirm you have the right to sell this content before publishing.',
      });
      if (isCourse && courseStep !== 2) setCourseStep(2);
      setTimeout(() => {
        const field = document.getElementById('edit-content-attestation');
        field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        field?.focus();
      }, 50);
      return;
    }

    const nextStatus: ProductData['status'] =
      intent === 'draft' ? 'draft' : intent === 'publish' ? 'published' : status;

    setBusy(true);
    setBusyIntent(intent === 'draft' || intent === 'publish' ? intent : 'save');
    try {
      const response = await fetch(`/api/workspace/products/${encodeURIComponent(productId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: product.type,
          title,
          slug,
          description,
          priceMinor,
          currency,
          currencyOptions: [],
          amountType,
          minAmountMinor:
            product.type === 'payment_link' && amountType === 'customer_chooses'
              ? priceMinor
              : undefined,
          status: nextStatus,
          contentAttested,
          maxSales: maxSales ? Number(maxSales) : null,
          refundWindowDays: Number(refundWindowDays),
          thankYou: { message: buyerConfirmation },
          ...(product.type === 'download'
            ? {
                deliveryMode: delivery.mode,
                externalUrl: delivery.mode === 'external_link' ? delivery.externalUrl.trim() || null : null,
              }
            : {}),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 402) window.dispatchEvent(new Event('onselli:open-pricing'));
        throw new Error(payload.error || 'Changes could not be saved.');
      }
      setProduct(payload.product);
      setStatus(nextStatus);

      if (coverFile) {
        const body = new FormData();
        body.set('cover', coverFile);
        const coverResponse = await fetch(
          `/api/workspace/products/${encodeURIComponent(productId)}/cover`,
          { method: 'POST', body },
        );
        const coverPayload = await coverResponse.json().catch(() => ({}));
        if (!coverResponse.ok) {
          setNotice('Product details were saved.');
          throw new Error(
            coverPayload.error || 'Product details were saved, but the cover image could not be uploaded.',
          );
        }
        setCoverUrl(coverPayload.cover?.url ?? null);
        setCoverFile(null);
      }

      if (intent === 'draft') {
        toast.success('Draft saved.');
        router.push('/workspace/products');
        router.refresh();
        return;
      }

      if (intent === 'save') {
        toast.success('Changes saved.');
        router.push('/workspace/products');
        router.refresh();
        return;
      }

      if (nextStatus === 'published' && product.status !== 'published') {
        setNotice('');
        setPublishCelebrating(true);
      } else {
        setNotice('Changes saved.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Changes could not be saved.');
      document.getElementById('edit-form-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
      setBusy(false);
      setBusyIntent(null);
    }
  }

  if (loading) {
    return (
      <div
        className={`${workspaceContentClass} creator-dashboard__body grid gap-4`}
        aria-busy="true"
        aria-label="Loading product editor"
      >
        <span className="sr-only" role="status">
          Loading product…
        </span>
        <header className="flex min-h-[54px] items-center justify-between gap-4">
          <span className="h-9 w-[100px] animate-pulse rounded-lg bg-[#e9eeea]" />
          <span className="h-8 w-[min(34vw,280px)] animate-pulse rounded-lg bg-[#e9eeea]" />
          <div className="flex items-center gap-2">
            <span className="h-9 w-20 animate-pulse rounded-lg bg-[#e9eeea]" />
            <span className="h-9 w-20 animate-pulse rounded-lg bg-[#e9eeea]" />
            <span className="h-9 w-20 animate-pulse rounded-lg bg-[#e9eeea]" />
          </div>
        </header>
        <div className="grid grid-cols-[220px_minmax(0,1fr)_300px] items-start gap-4 max-[1050px]:grid-cols-[200px_minmax(0,1fr)] max-[720px]:grid-cols-1">
          <section className="grid gap-4 rounded-[14px] border border-[#e2e9e4] bg-[var(--ui-color-surface)] p-[22px] max-[560px]:p-4">
            <div className="grid gap-5">
              <div className="grid gap-2.5">
                <i className="h-3 w-28 animate-pulse rounded bg-[#e9eeea]" />
                <b className="h-[42px] animate-pulse rounded-[9px] bg-[#f0f3f0]" />
              </div>
              <div className="grid gap-2.5">
                <i className="h-3 w-36 animate-pulse rounded bg-[#e9eeea]" />
                <b className="h-28 animate-pulse rounded-[9px] bg-[#f0f3f0]" />
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-xl border border-[#e2e9e4] bg-[var(--ui-color-surface)] p-[30px] text-[13px] text-[#617168]" role="alert">
        {error || 'Product could not be found.'}
        <Link className="mt-2.5 block text-[var(--ui-color-display-strong)]" href="/workspace/products">Back to products</Link>
      </div>
    );
  }

  return (
    <div className={`${workspaceContentClass} ${productComposerClass} ${productEditComposerClass} creator-dashboard__body product-editor product-create product-create--single-page product-edit--single-page`}>
      <header className="sticky top-0 z-[30] isolate grid min-h-[78px] grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 mx-0 border-b border-[#dfe2e6] bg-[#f0f1f3] px-0 py-3 max-[700px]:grid-cols-[42px_minmax(0,1fr)] max-[700px]:grid-rows-[44px_48px] max-[700px]:gap-x-3 max-[700px]:gap-y-2 max-[700px]:min-h-0">
        <Link
          href="/workspace/products"
          className="inline-grid h-12 w-12 flex-none cursor-pointer place-items-center col-start-1 row-start-1 justify-self-start rounded-xl border border-[#e0e3e6] bg-[#e9eaec] text-[#33383a] transition-[background-color,transform] duration-150 ease-in-out hover:border-[#d5dadd] hover:bg-[#e2e4e6] active:scale-[.97] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[#8ebca4]"
          aria-label="Back to products"
          title="Back to products"
        >
          <ArrowLeft size={21} />
        </Link>
        <h1 className="absolute top-1/2 left-1/2 m-0 w-max max-w-[calc(100%-540px)] -translate-x-1/2 -translate-y-1/2 text-center text-[25px] leading-[1.2] font-[680] tracking-[-.04em] text-[#17191a] max-[1100px]:static max-[1100px]:col-start-2 max-[1100px]:row-start-1 max-[1100px]:w-auto max-[1100px]:max-w-none max-[1100px]:translate-x-0 max-[1100px]:translate-y-0 max-[1100px]:text-left max-[1100px]:text-[21px] max-[700px]:text-[18px] max-[380px]:text-base">Edit your {typeName.toLowerCase()}</h1>
        <div className="product-create__top-actions col-start-3 row-start-1 flex items-center justify-self-end gap-[10px] max-[700px]:col-span-full max-[700px]:col-start-1 max-[700px]:row-start-2 max-[700px]:w-full max-[700px]:justify-self-stretch max-[700px]:gap-2 max-[380px]:gap-[6px]">
          <button
            type="button"
            className="inline-grid h-12 w-12 flex-none cursor-pointer place-items-center col-start-1 row-start-1 justify-self-start rounded-xl border border-[#e0e3e6] bg-[#e9eaec] text-[#33383a] transition-[background-color,transform] duration-150 ease-in-out hover:border-[#d5dadd] hover:bg-[#e2e4e6] active:scale-[.97] focus-visible:outline-3 focus-visible:outline-offset-[3px] focus-visible:outline-[#8ebca4] max-[700px]:h-[46px] max-[700px]:w-12"
            onClick={() => setPreviewOpen((open) => !open)}
            aria-label={previewOpen ? 'Hide buyer preview' : 'Show buyer preview'}
            aria-expanded={previewOpen}
            aria-haspopup="dialog"
            title="Preview"
          >
            {previewOpen ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
          <button
            className={`${productCreateDraftButtonClass} product-create__save-draft`}
            type="submit"
            form="product-edit-form"
            name="intent"
            value="draft"
            disabled={busy || (product.type === 'download' && delivery.busy)}
            aria-busy={busy && busyIntent === 'draft'}
          >
            {busy && busyIntent === 'draft' ? (
              <>
                Saving draft… <Loader2 size={16} className="h-4 w-4 flex-none animate-spin" />
              </>
            ) : (
              'Save as draft'
            )}
          </button>
          {isCourse && courseStep < 2 ? (
            <button
              type="button"
              className={`${productCreatePrimaryButtonClass} product-create__publish`}
              onClick={() => setCourseStep((s) => (s + 1) as 1 | 2)}
            >
              {courseStep === 0 ? 'Continue to curriculum' : 'Continue to pricing'}
            </button>
          ) : (
            <button
              className={`${productCreatePrimaryButtonClass} product-create__publish`}
              type="submit"
              form="product-edit-form"
              name="intent"
              value={status === 'published' || status === 'archived' ? 'save' : 'publish'}
              disabled={busy || (product.type === 'download' && delivery.busy)}
              aria-busy={busy && (busyIntent === 'publish' || busyIntent === 'save')}
            >
              {busy ? (
                <>
                  {busyIntent === 'publish' ? 'Publishing…' : 'Saving…'}{' '}
                  <Loader2 size={16} className="h-4 w-4 flex-none animate-spin" />
                </>
              ) : status === 'published' || status === 'archived' ? (
                'Save changes'
              ) : (
                'Publish'
              )}
            </button>
          )}
        </div>
      </header>

      {/* Symmetrical Course Stepper Navigation */}
      {isCourse && (
        <nav className="mx-auto mt-[18px] mb-[26px] flex w-max max-w-full items-center justify-center gap-2 rounded-full border border-[#e2e8e4] bg-surface px-2 py-[5px] shadow-[0_1px_3px_rgba(16,36,25,0.04)] max-sm:gap-1 max-sm:rounded-xl max-sm:p-1" aria-label="Course setup steps">
          {['Basics', 'Curriculum', 'Pricing & publish'].map((label, index) => (
            <button
              type="button"
              key={label}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-[7px] text-[13px] leading-none font-semibold text-[#64746a] transition-all duration-150 enabled:hover:bg-[#f7faf8] enabled:hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-45 max-sm:px-2.5 max-sm:py-1.5 max-sm:text-xs ${courseStep === index ? 'border-[#b8ded0] bg-brand-tint font-bold text-display-strong' : 'text-[#111827]'}`}
              onClick={() => setCourseStep(index as 0 | 1 | 2)}
              aria-current={courseStep === index ? 'step' : undefined}
            >
              <span className={`grid size-[22px] place-items-center rounded-full text-[11px] font-bold transition-all duration-150 max-sm:size-[18px] max-sm:text-[10px] ${courseStep === index ? 'bg-brand text-surface' : 'bg-[#d4ede1] text-display-strong'}`}>{index + 1}</span>
              {label}
            </button>
          ))}
        </nav>
      )}

      <form id="product-edit-form" className="block w-full max-w-none m-0 px-0 pt-px pb-0" onSubmit={save} noValidate>
        <section className={productEditSurfaceClass} data-product-type={product.type}>
          {error && (
            <p className="rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" id="edit-form-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="mb-3 rounded-[9px] border border-[#d6e9dc] bg-[#f3faf5] px-[13px] py-[10px] text-xs text-[#176541]" role="status">
              {notice}
            </p>
          )}

          {/* STEP 0: Basics */}
          <section
            className="product-create__section"
            hidden={isCourse && courseStep !== 0}
            aria-hidden={isCourse && courseStep !== 0}
          >
            {isCourse && (
              <div className="mb-6">
                <h2 className="m-0 mb-1.5 text-[22px] leading-[1.25] font-bold tracking-[-0.03em] text-[#111827]">Course basics & details</h2>
                <p className="m-0 text-[13.5px] leading-[1.55] text-[#66766c]">Edit course title, overview description, cover image, and your storefront link.</p>
              </div>
            )}
            <div className={`${productEditFieldClass} ${fieldErrors.title ? 'has-error' : ''}`}>
              <label htmlFor="edit-title">{typeCopy.title}</label>
              <Input
                id="edit-title"
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'edit-title-error' : undefined}
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setFieldErrors((current) => ({ ...current, title: '' }));
                }}
                required
                minLength={3}
                maxLength={140}
                placeholder={typeCopy.titlePlaceholder}
              />
              {fieldErrors.title && (
                <p className={productEditErrorClass} id="edit-title-error" role="alert">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div className={`${productEditFieldClass} ${fieldErrors.description ? 'has-error' : ''}`}>
              <label htmlFor="edit-description">{typeCopy.description}</label>
              <ProductDescriptionEditor
                id="edit-description"
                value={description}
                invalid={Boolean(fieldErrors.description)}
                describedBy={fieldErrors.description ? 'edit-description-error' : undefined}
                onChange={(json, text) => {
                  setDescription(json);
                  setDescriptionText(text);
                  setFieldErrors((current) => ({ ...current, description: '' }));
                }}
                placeholder={typeCopy.descriptionPlaceholder}
              />
              <small>{descriptionText.length.toLocaleString()} / 6,000 characters</small>
              {fieldErrors.description && (
                <p className={productEditErrorClass} id="edit-description-error" role="alert">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className={`${productEditFieldClass} ${coverError ? 'has-error' : ''}`}>
              <label>
                Cover image <span className="text-[8px] font-medium text-[#9ba49c]">Optional</span>
              </label>
              <div className="mt-0.5 flex items-center gap-6 max-[700px]:items-start max-[700px]:gap-[14px] max-[520px]:gap-[13px]">
                <button
                  type="button"
                  className={`relative flex aspect-square min-h-40 w-40 min-w-40 flex-col items-center justify-center gap-[9px] overflow-hidden rounded-[13px] border-[1.5px] border-dashed bg-white p-[14px] text-center text-[#111827] transition hover:-translate-y-px hover:border-[#0a6b4c] hover:bg-[#f7fbf8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#cfe5d8] focus-visible:outline-offset-2 max-[700px]:min-h-28 max-[700px]:w-28 max-[700px]:min-w-28 max-[520px]:min-h-[104px] max-[520px]:w-[104px] max-[520px]:min-w-[104px] max-[520px]:p-[10px] ${coverError ? 'border-[#c93d35]' : 'border-[#8f9993]'}`}
                  onClick={() => setCoverPickerOpen(true)}
                  aria-label={coverPreviewUrl ? 'Change cover image' : 'Add cover image'}
                >
                  {coverPreviewUrl ? (
                    <>
                      <img className="absolute inset-0 size-full object-cover" src={coverPreviewUrl} alt="" />
                      <span className="absolute right-[7px] bottom-[7px] left-[7px] rounded-[7px] bg-[#12271dcc] px-[5px] py-[7px] text-[11px] font-semibold leading-[1.2] text-white">Change image</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus size={22} aria-hidden="true" />
                      <strong className="text-[13px] font-semibold">Add cover image</strong>
                    </>
                  )}
                </button>
                <div className="grid max-w-[440px] justify-items-start gap-[6px] max-[520px]:gap-[5px]">
                  <strong className="[overflow-wrap:anywhere] text-base font-semibold leading-[1.4] text-[#111827] max-[700px]:text-[13px] max-[520px]:text-xs">
                    {coverFile?.name || (coverPreviewUrl ? 'Cover image added' : 'Add a cover buyers will recognize')}
                  </strong>
                  <span className="text-[15px] leading-[1.55] text-[#596b60] max-[700px]:text-[13px] max-[520px]:text-xs">Use a square image for the best fit. Recommended size: 1080 × 1080 px.</span>
                  <small className="text-[13px] leading-[1.5] text-[#87938b] max-[520px]:text-[11px]">JPG, PNG, WebP or GIF · up to 8 MB</small>
                  {coverPreviewUrl && (
                    <button
                      type="button"
                      className="mt-[3px] cursor-pointer bg-transparent p-0 text-xs font-semibold text-display-strong underline underline-offset-[3px]"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverAssetId(null);
                        setCoverError('');
                      }}
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>
              <small className="text-[13px] leading-[1.5] text-[#87938b] max-[520px]:text-[11px]">
                {coverFile
                  ? 'This image will be uploaded when you save.'
                  : 'No image? We’ll create a clean cover using your title.'}
              </small>
              {coverError && (
                <p className={productEditErrorClass} role="alert">
                  {coverError}
                </p>
              )}
            </div>
            <div className="mt-[18px] flex flex-col gap-1 rounded-lg border border-[var(--ui-color-border)] bg-[var(--ui-color-canvas)] px-[14px] py-3">
              <span className="text-[11px] font-semibold uppercase tracking-[.05em] text-[var(--ui-color-muted)]">Page link</span>
              <p className="m-0 break-all font-mono text-[13.5px] font-semibold text-[var(--ui-color-ink)]">
                onselli.com/c/{product.creatorSlug || '...'}/{slug}
              </p>
              <small className="m-0 text-[11.5px] text-[var(--ui-color-disabled)]">Unique permanent link automatically generated for this product.</small>
            </div>
          </section>

          {/* STEP 1: Curriculum (Course Only) */}
          {isCourse && (
            <section
              className="product-create__section"
              hidden={courseStep !== 1}
              aria-hidden={courseStep !== 1}
            >
              <div className="mb-6">
                <h2 className="m-0 mb-1.5 text-[22px] leading-[1.25] font-bold tracking-[-0.03em] text-[#111827]">Course curriculum & syllabus</h2>
                <p className="m-0 text-[13.5px] leading-[1.55] text-[#66766c]">
                  Organize your course into modules with video lessons and written guides.
                </p>
              </div>
              <CourseCurriculumEditor
                key={product.id}
                productId={product.id}
                onReadyChange={setContentReady}
              />
            </section>
          )}

          {/* STEP 2: Pricing, Settings & Confirmation */}
          <section
            className="product-create__section"
            hidden={isCourse && courseStep !== 2}
            aria-hidden={isCourse && courseStep !== 2}
          >
            {isCourse && (
              <div className="mb-6">
                <h2 className="m-0 mb-1.5 text-[22px] leading-[1.25] font-bold tracking-[-0.03em] text-[#111827]">Pricing & access settings</h2>
                <p className="m-0 text-[13.5px] leading-[1.55] text-[#66766c]">Set what learners pay to enroll, sales caps, and confirmation message.</p>
              </div>
            )}
            {!isCourse && <h2>{typeCopy.priceHeading}</h2>}
            <p className="m-0 max-w-[680px] text-sm leading-[1.5] text-[#5f6f65]">
              {typeCopy.priceHint} Prices are set in NGN or USD.
            </p>

            {product.type === 'payment_link' && (
              <div className={productEditFieldClass}>
                <label htmlFor="edit-amount-type">Amount</label>
                <WorkspaceSelect
                  id="edit-amount-type"
                  className="min-h-16 rounded-[17px] px-5 py-0 text-lg font-semibold leading-[1.45] [font-variant-numeric:lining-nums] whitespace-nowrap max-[700px]:min-h-14 max-[700px]:rounded-[14px] max-[700px]:px-4 max-[700px]:text-base [.field.has-error_&]:border-[#c93d35]"
                  value={amountType}
                  onChange={(event) => {
                    const next = event.target.value as typeof amountType;
                    setAmountType(next);
                    if (next === 'customer_chooses') setCurrency('NGN');
                  }}
                >
                  <option value="fixed">Fixed amount</option>
                  <option value="customer_chooses">Customer chooses amount (NGN)</option>
                </WorkspaceSelect>
              </div>
            )}

            {!(product.type === 'payment_link' && amountType === 'customer_chooses') && (
              <div className={productEditFieldClass}>
                <label htmlFor="edit-currency">Main price currency</label>
                <WorkspaceSelect
                  id="edit-currency"
                  className="min-h-16 rounded-[17px] px-5 py-0 text-lg font-semibold leading-[1.45] [font-variant-numeric:lining-nums] whitespace-nowrap max-[700px]:min-h-14 max-[700px]:rounded-[14px] max-[700px]:px-4 max-[700px]:text-base [.field.has-error_&]:border-[#c93d35]"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value as 'NGN' | 'USD')}
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                </WorkspaceSelect>
                <small>
                  USD checkout can show supported local currencies and methods when enabled on your
                  Bachs account. NGN stays in naira.
                </small>
              </div>
            )}

            <div className={`${productEditFieldClass} ${fieldErrors.price ? 'has-error' : ''}`}>
              <label htmlFor="edit-price">
                {priceField} ({currency})
              </label>
              <div className="mt-0 flex min-h-16 items-center rounded-[17px] border-2 border-transparent bg-[#f0f0f1] transition-[border-color,background-color] duration-150 focus-within:border-[#087653] focus-within:bg-white [.field.has-error_&]:border-[#c93d35] max-[700px]:min-h-14">
                <span className="shrink-0 pl-5 text-sm text-[#65756b]">{currency === 'NGN' ? '₦' : '$'}</span>
                <Input
                  id="edit-price"
                  className="min-h-[58px] min-w-0 flex-1 m-0 !border-0 !rounded-none !bg-transparent px-4 py-0 text-lg !shadow-none !outline-none max-[700px]:min-h-[50px]"
                  aria-invalid={Boolean(fieldErrors.price)}
                  aria-describedby={fieldErrors.price ? 'edit-price-error' : undefined}
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value);
                    setFieldErrors((current) => ({ ...current, price: '' }));
                  }}
                  inputMode="decimal"
                  required
                />
                <small className="shrink-0 pr-3 text-[8px] text-[#9aa39b]">{currency}</small>
              </div>
              <small>Use 0 for a free product. Paid NGN products start at ₦100.</small>
              {fieldErrors.price && (
                <p className={productEditErrorClass} id="edit-price-error" role="alert">
                  {fieldErrors.price}
                </p>
              )}
            </div>

            <div className={productEditFieldClass}>
              <label htmlFor="edit-sales-cap">
                Sales limit <span className="text-[8px] font-medium text-[#9ba49c]">Optional</span>
              </label>
              <Input
                id="edit-sales-cap"
                type="number"
                min="1"
                step="1"
                value={maxSales}
                onChange={(event) => setMaxSales(event.target.value)}
                placeholder="No limit"
              />
              <small>Leave blank for unlimited sales.</small>
            </div>

            {product.type !== 'payment_link' && product.type !== 'download' && (
              <div
                className={`${productEditAttestationClass}${fieldErrors.attestation ? ' has-error' : ''}`}
              >
                <label htmlFor="edit-content-attestation">
                  <Input
                    id="edit-content-attestation"
                    type="checkbox"
                    required
                    checked={contentAttested}
                    aria-invalid={Boolean(fieldErrors.attestation)}
                    aria-describedby={
                      fieldErrors.attestation ? 'edit-content-attestation-error' : undefined
                    }
                    onChange={(event) => {
                      setContentAttested(event.target.checked);
                      setFieldErrors((current) => ({ ...current, attestation: '' }));
                    }}
                  />
                  <span>
                    I confirm I own or have permission to sell this content, and it contains no
                    illegal, adult, or prohibited material. See Onselli’s{' '}
                    <a href="/legal/terms" target="_blank" rel="noreferrer">
                      content rules
                    </a>
                    .
                  </span>
                </label>
                {fieldErrors.attestation && (
                  <p className={productEditErrorClass} id="edit-content-attestation-error" role="alert">
                    {fieldErrors.attestation}
                  </p>
                )}
              </div>
            )}

            {isCourse && (
              <p
                className={`course-create-readiness mt-5 ${contentReady ? 'is-ready' : ''}`}
                role="status"
              >
                {contentReady
                  ? '✓ Your curriculum is ready to publish.'
                  : 'Add and publish at least one complete lesson in the Curriculum step before publishing.'}
              </p>
            )}
          </section>

          {/* Bundle & Download Specific Sections */}
          {isBundle && (
            <section className="product-create__section">
              <h2>Choose what buyers get</h2>
              <p className="m-0 max-w-[680px] text-sm leading-[1.5] text-[#5f6f65]">
                Choose 2–20 of your published courses or downloads. Buyers receive every selected
                product.
              </p>
              <BundleItemsEditor key={product.id} productId={product.id} currency={currency} />
            </section>
          )}

          {product.type === 'download' && (
            <section id="edit-delivery" className="product-create__section product-edit__files">
              <h2>Delivery</h2>
              <p className="m-0 max-w-[680px] text-sm leading-[1.5] text-[#5f6f65]">
                Choose what buyers receive. Your choice and any link are saved with the product when
                you save or publish.
              </p>
              <DigitalFileManager
                key={product.id}
                productId={product.id}
                embedded
                onDeliveryChange={onDeliveryChange}
              />
              {fieldErrors.delivery && (
                <p className={productEditErrorClass} role="alert">
                  {fieldErrors.delivery}
                </p>
              )}
              {delivery.mode === 'uploaded_files' && (
                <div className="product-create__confirmation product-create__confirmation-wrap">
                  <h3>Buyer confirmation message</h3>
                  <p className="m-0 max-w-[680px] text-sm leading-[1.5] text-[#5f6f65]">
                    Required for file delivery. Buyers see this after payment is confirmed.
                  </p>
                  <label className={`${productEditFieldClass} m-0`} htmlFor="edit-buyer-confirmation">
                    <span className="sr-only">Message to buyers after purchase</span>
                    <textarea
                      id="edit-buyer-confirmation"
                      rows={4}
                      maxLength={500}
                      required={status === 'published'}
                      aria-invalid={status === 'published' && !buyerConfirmation.trim()}
                      value={buyerConfirmation}
                      onChange={(event) => setBuyerConfirmation(event.target.value)}
                      placeholder="Enter confirmation message here"
                    />
                    <small>{buyerConfirmation.length}/500 characters</small>
                  </label>
                </div>
              )}
              <div className={`${productEditAttestationClass}${fieldErrors.attestation ? ' has-error' : ''}`}>
                <label htmlFor="edit-content-attestation">
                  <Input
                    id="edit-content-attestation"
                    type="checkbox"
                    required
                    checked={contentAttested}
                    aria-invalid={Boolean(fieldErrors.attestation)}
                    aria-describedby={fieldErrors.attestation ? 'edit-content-attestation-error' : undefined}
                    onChange={(event) => {
                      setContentAttested(event.target.checked);
                      setFieldErrors((current) => ({ ...current, attestation: '' }));
                    }}
                  />
                  <span>
                    I confirm I own or have permission to sell this content, and it contains no
                    illegal, adult, or prohibited material. See Onselli’s{' '}
                    <a href="/legal/terms" target="_blank" rel="noreferrer">content rules</a>.
                  </span>
                </label>
                {fieldErrors.attestation && (
                  <p className={productEditErrorClass} id="edit-content-attestation-error" role="alert">
                    {fieldErrors.attestation}
                  </p>
                )}
              </div>
            </section>
          )}
        </section>
      </form>

      {/* Preview Dialog */}
      {previewOpen && (
        <div
          className={productPreviewStyles.backdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewOpen(false);
          }}
        >
          <section
            className={productPreviewStyles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-preview-title"
          >
            <header className={productPreviewStyles.header}>
              <div>
                <span>BUYER VIEW</span>
                <h2 id="edit-preview-title">Preview your {typeName.toLowerCase()}</h2>
              </div>
              <button
                className={productPreviewStyles.close}
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
              >
                <X size={19} />
              </button>
            </header>
            <article className={productPreviewStyles.card}>
              <div
                className={`${productPreviewStyles.cover} ${productPreviewCoverTypeClass(product.type)}`}
              >
                {coverPreviewUrl ? (
                  <img src={coverPreviewUrl} alt="" />
                ) : (
                  <strong>{title || `Your ${typeName.toLowerCase()}`}</strong>
                )}
              </div>
              <div className={productPreviewStyles.buyerContent}>
                <small>{typeName}</small>
                <h3>{title || `Untitled ${typeName.toLowerCase()}`}</h3>
                <p>
                  {descriptionText ||
                    'Add a short description so buyers know what they will receive.'}
                </p>
                <strong>
                  {price ? money(toMinor(price, currency) ?? '0', currency) : 'Set a price'}
                </strong>
              </div>
            </article>
          </section>
        </div>
      )}
      <ProductMediaPickerModal
        open={coverPickerOpen}
        onOpenChange={setCoverPickerOpen}
        title="Choose a cover image"
        subtitle="Upload a new image or pick one from your Media Library."
        singleMode={true}
        acceptedFileTypes="image/png,image/jpeg,image/webp,image/gif"
        maxFileBytes={8 * 1024 * 1024}
        onUploadFromComputer={(files) => {
          const file = files[0];
          if (!file) return;
          setCoverError('');
          setCoverFile(file);
          setCoverAssetId(null);
          setCoverPreviewUrl(URL.createObjectURL(file));
        }}
        onSelectLibraryAsset={(asset: MediaAsset) => {
          setCoverError('');
          setCoverAssetId(asset.id);
          setCoverPreviewUrl(asset.previewUrl ?? null);
          setCoverFile(null);
        }}
        onAttachSelected={() => {}}
      />
      {publishCelebrating && (
        <ProductPublishCelebration onComplete={finishPublishCelebration} />
      )}
    </div>
  );
}

'use client';
import Dialog from '@/app/components/ui/Dialog';
import Input from '@/app/components/ui/Input';
import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';
import { WorkspaceTopbar } from '@/app/workspace/WorkspaceTopbar';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, Banknote, CircleHelp, ExternalLink, Landmark, LockKeyhole, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import CreatorNav from '../CreatorNav';
import { WorkspacePageHeader } from '../WorkspacePageHeader';
import { workspaceContentClass } from '../workspaceStyles';

type Payout = {
  id: string;
  amount_minor: string;
  currency: string;
  source_amount_minor: string;
  source_currency: string;
  fee_minor: string;
  status: string;
  requested_at: string;
  updated_at: string;
  provider_ref: string | null;
  bank_snapshot: {
    destinationName?: string;
    type?: string;
    currency?: string;
    maskedDetails?: string;
    exchangeRate?: string | null;
  } | null;
  timeline: { status: string; at: string; message: string }[];
  decision_reason: string | null;
  failure_reason: string | null;
};

type Destination = {
  id: string;
  name: string;
  type: string;
  currency: string;
  countryCode?: string | null;
  method: string;
  maskedDetails: string | null;
  verified: boolean;
  isDefault: boolean;
};

type Earnings = {
  currency: string;
  currencies: string[];
  range: string;
  balances: { pending: string; available: string; reserved: string; held: string };
  paidOutMinor: string;
  payoutFeeMinor: string | null;
  riskPolicyReady: boolean;
  kycStatus: string;
  connect: {
    accountStatus: string;
    transfersStatus: string;
    payoutsStatus: string;
    internationalPayouts: boolean;
    requirements: { currentlyDue?: string[]; pendingVerification?: string[]; errors?: string[] };
  } | null;
  hasEarnings: boolean;
  destination: Destination | null;
  destinations: Destination[];
  payouts: Payout[];
};

type WalletCurrency = string;

const currencyDigits = (currency: string) =>
  /^(USDT|USDC)_/.test(currency)
    ? 6
    : (new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2);
const currencyScale = (currency: string) => 10 ** currencyDigits(currency);

const money = (minor: string | number, currency: WalletCurrency) => {
  try {
    const value = BigInt(String(minor));
    const negative = value < 0n;
    const absolute = negative ? -value : value;
    const digits = currencyDigits(currency);
    const scale = 10n ** BigInt(digits);
    const whole = absolute / scale;
    const fraction = (absolute % scale).toString().padStart(digits, '0');
    const grouped = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 }).format(whole);
    if (!/^[A-Z]{3}$/.test(currency)) return `${currency} ${grouped}${digits ? `.${fraction}` : ''}`;
    const formatter = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    return formatter
      .formatToParts(negative ? -1 : 1)
      .map(part => (part.type === 'integer' ? grouped : part.type === 'fraction' ? fraction : part.value))
      .join('');
  } catch {
    return `${currency} ${String(minor)}`;
  }
};

const toMinorUnits = (value: string, currency: string) => {
  let digits: number;
  try {
    digits = currencyDigits(currency);
  } catch {
    return null;
  }
  const match = (digits ? new RegExp(`^(\\d+)(?:\\.(\\d{1,${digits}}))?$`) : /^(\d+)$/).exec(value.trim());
  if (!match) return null;
  return BigInt(match[1] ?? '0') * 10n ** BigInt(digits) + BigInt((match[2] ?? '').padEnd(digits, '0') || '0');
};

const minorToInput = (minor: bigint, currency: string) => {
  const digits = currencyDigits(currency);
  const scale = 10n ** BigInt(digits);
  return digits ? `${minor / scale}.${(minor % scale).toString().padStart(digits, '0')}` : String(minor);
};

const dateTime = (value: string) =>
  new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const readable = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
const pendingStatuses = ['requested', 'approved', 'processing'];

export default function CreatorEarningsPage() {
  const [data, setData] = useState<Earnings | null>(null);
  const [currency, setCurrency] = useState<WalletCurrency>('NGN');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [amount, setAmount] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [quote, setQuote] = useState<{
    quoteId?: string;
    quoteRequired: boolean;
    sourceCurrency: string;
    destinationCurrency: string;
    sourceAmountMinor: string;
    destinationAmountMinor: string;
    feeMinor: string | null;
    totalDebitMinor: string | null;
    exchangeRate: string | null;
    expiresAt?: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [connectBusy, setConnectBusy] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const load = useCallback(
    async (selectedCurrency: WalletCurrency, signal?: AbortSignal) => {
      const response = await fetch(`/api/workspace/earnings?range=30&currency=${selectedCurrency}`, {
        cache: 'no-store',
        signal,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Your wallet could not be loaded.');
      if (signal?.aborted) return;
      setData(payload as Earnings);
      if (!destinationId) {
        const suggested =
          (payload.destinations as Destination[] | undefined)?.find(
            item => item.currency === selectedCurrency && item.isDefault && item.verified,
          ) ??
          (payload.destinations as Destination[] | undefined)?.find(
            item => item.currency === selectedCurrency && item.verified,
          ) ??
          (payload.destinations as Destination[] | undefined)?.find(item => item.isDefault && item.verified) ??
          (payload.destinations as Destination[] | undefined)?.find(item => item.verified);
        if (suggested) setDestinationId(suggested.id);
      }
      setError('');
      if (!signal?.aborted && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('connect')) {
        const statusResponse = await fetch('/api/workspace/payouts/connect', { cache: 'no-store', signal });
        const status = await statusResponse.json().catch(() => ({}));
        if (statusResponse.ok) {
          setData(current =>
            current
              ? {
                  ...current,
                  connect: {
                    accountStatus: status.status,
                    transfersStatus: status.transfersStatus,
                    payoutsStatus: status.payoutsStatus,
                    internationalPayouts: status.internationalPayouts === true,
                    requirements: status.requirements,
                  },
                }
              : current,
          );
        }
        window.history.replaceState({}, '', window.location.pathname);
      }
    },
    [destinationId],
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    void load(currency, controller.signal)
      .catch(cause => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Your wallet could not be loaded.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [load, currency, retryToken]);

  const activePayout = useMemo(() => data?.payouts.find(item => pendingStatuses.includes(item.status)), [data]);
  const verifiedDestinations = useMemo(() => (data?.destinations ?? []).filter(item => item.verified), [data]);
  const selectedDestination =
    data?.destinations.find(item => item.id === destinationId) ??
    verifiedDestinations.find(item => item.currency === currency && item.isDefault) ??
    verifiedDestinations.find(item => item.currency === currency) ??
    verifiedDestinations[0] ??
    null;
  const failedPayout = useMemo(() => (data?.payouts[0]?.status === 'failed' ? data.payouts[0] : undefined), [data]);
  const isCurrentCurrency = data?.currency === currency;
  const selectedRouteNeedsInternational = Boolean(
    selectedDestination &&
      (selectedDestination.type === 'mobile_money' ||
        selectedDestination.type === 'crypto_wallet' ||
        (selectedDestination.type === 'bank_account' && selectedDestination.countryCode !== 'NG')),
  );
  const connectStatus = data?.connect?.accountStatus ?? 'not_created';
  const availableMinor = BigInt(data?.balances.available ?? '0');
  const configuredFeeMinor = BigInt(data?.payoutFeeMinor ?? '0');
  const currentQuoteFeeMinor = quote?.totalDebitMinor ? BigInt(quote.totalDebitMinor) - BigInt(quote.sourceAmountMinor) : null;
  const withdrawFeeMinor = currentQuoteFeeMinor ?? (selectedDestination?.currency === currency ? configuredFeeMinor : 0n);
  const maxWithdrawMinor = availableMinor > withdrawFeeMinor ? availableMinor - withdrawFeeMinor : 0n;
  const connectReady =
    data?.connect?.payoutsStatus === 'active' && data.connect.transfersStatus === 'active' && data.kycStatus === 'approved';
  const withdrawReason = !data
    ? 'Loading withdrawal eligibility…'
    : !isCurrentCurrency
      ? `Updating ${currency} withdrawal details…`
      : !data.hasEarnings
        ? 'Withdrawals become available after your first successful sale.'
        : !connectReady
          ? connectStatus === 'pending_review'
            ? 'Bachs is reviewing your verification.'
            : 'Complete identity verification with Bachs in Payout settings.'
          : !selectedDestination
            ? 'Add a supported payout destination in Payout settings.'
            : !selectedDestination.verified
              ? 'Your payout destination is still being verified by Bachs.'
              : selectedRouteNeedsInternational && currency !== 'USD'
                ? 'This international bank or mobile-money route must be funded from your USD balance. Switch to USD to continue.'
                : selectedRouteNeedsInternational && !data.connect?.internationalPayouts
                  ? 'Enable international payouts in Bachs verification and complete your name, email, and address details.'
                  : activePayout
                    ? 'A withdrawal is already being processed.'
                    : !data.riskPolicyReady
                      ? 'Withdrawals are paused until Onselli configures its approved refund and dispute reserve policy.'
                      : availableMinor <= 0n
                        ? `There is no available ${currency} balance to withdraw.`
                        : data.payoutFeeMinor === null && selectedDestination.currency === currency
                          ? 'Withdrawals are paused until the confirmed Bachs payout fee is configured for this route.'
                          : selectedDestination.currency === currency && availableMinor <= configuredFeeMinor
                            ? 'There are no settled funds available to cover a withdrawal and its fee.'
                            : '';

  async function startVerification() {
    setConnectBusy(true);
    setError('');
    try {
      const response = await fetch('/api/workspace/payouts/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnTo: '/workspace/earnings' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.url !== 'string') throw new Error(payload.error || 'Could not open verification.');
      window.location.assign(payload.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open verification.');
      setConnectBusy(false);
    }
  }

  function openWithdrawModal() {
    setModalError('');
    setQuote(null);
    setModalOpen(true);
  }

  async function requestPayout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !isCurrentCurrency || withdrawReason) return;
    setBusy(true);
    setModalError('');
    setNotice('');
    try {
      const amountMinor = toMinorUnits(amount, currency);
      if (amountMinor === null || amountMinor <= 0n) {
        throw new Error(`Enter a valid ${currency} amount using the decimal places for that currency.`);
      }
      if (selectedDestination?.currency === currency && amountMinor + configuredFeeMinor > availableMinor) {
        throw new Error('The amount and payout fee exceed your available balance.');
      }
      if (!selectedDestination?.id) {
        throw new Error('Add a supported payout destination in Payout settings.');
      }
      const quoteStale =
        !quote ||
        (quote.expiresAt && quote.expiresAt <= new Date().toISOString()) ||
        quote.sourceCurrency !== currency ||
        quote.sourceAmountMinor !== String(amountMinor) ||
        selectedDestination.currency !== quote.destinationCurrency;

      if (quoteStale) {
        setQuote(null);
        const quoteResponse = await fetch('/api/workspace/payouts/quotes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destinationId: selectedDestination.id,
            sourceCurrency: currency,
            amountMinor: amountMinor.toString(),
          }),
        });
        const quoted = await quoteResponse.json().catch(() => ({}));
        if (!quoteResponse.ok) throw new Error(quoted.error || 'Could not get a current payout quote.');
        if (!quoted.feeAvailable || !quoted.totalDebitMinor) {
          throw new Error('The confirmed payout fee is not configured for this route. Contact support before withdrawing.');
        }
        if (BigInt(quoted.totalDebitMinor) > availableMinor) {
          throw new Error('The quoted amount and fees exceed your available balance.');
        }
        setQuote({ ...quoted, quoteRequired: Boolean(quoted.quoteRequired) });
        return;
      }

      if (!quote.totalDebitMinor || BigInt(quote.totalDebitMinor) > availableMinor) {
        throw new Error('The quoted amount and fees exceed your available balance. Get a fresh quote.');
      }
      const response = await fetch('/api/workspace/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinationId: selectedDestination.id,
          sourceCurrency: currency,
          amountMinor: amountMinor.toString(),
          ...(quote.quoteRequired && quote.quoteId ? { quoteId: quote.quoteId } : {}),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Your withdrawal request could not be submitted.');
      setNotice('Withdrawal submitted. Your funds are on the way and will arrive shortly.');
      setAmount('');
      setQuote(null);
      setModalOpen(false);
      setRetryToken(value => value + 1);
    } catch (cause) {
      setModalError(cause instanceof Error ? cause.message : 'Your withdrawal request could not be submitted.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="creator-dashboard grid min-h-dvh min-w-0 grid-cols-[270px_minmax(0,1fr)] bg-[#f7f8f6] font-[var(--font-manrope)] text-[#111827] has-[.is-collapsed]:grid-cols-[76px_minmax(0,1fr)] max-[1023px]:block max-[1023px]:min-h-dvh max-[1023px]:overflow-x-clip">
      <CreatorNav />
      <div className="creator-dashboard__main min-w-0 bg-white max-[1023px]:w-full">
        <WorkspaceTopbar>
          <div className="creator-breadcrumb flex min-w-0 max-w-full flex-wrap items-center gap-[11px] text-[13px] tracking-[.005em] text-[#6b7280] max-[850px]:gap-1.5 max-[850px]:text-xs max-[850px]:[&>strong]:min-w-0 max-[850px]:[&>strong]:[overflow-wrap:anywhere] [&>strong]:font-bold [&>strong]:text-[#111827]">
            <Link href="/workspace">Workspace</Link>
            <span>/</span>
            <strong>Wallet &amp; Payouts</strong>
          </div>
        </WorkspaceTopbar>

        <div
          className={`${workspaceContentClass} creator-dashboard__body grid gap-[18px] max-[700px]:gap-[18px] max-[700px]:pt-[18px] [&_button:focus-visible]:outline-[3px] [&_button:focus-visible]:outline-[#9bc9aa] [&_button:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[3px] [&_a:focus-visible]:outline-[#9bc9aa] [&_a:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-[3px] [&_select:focus-visible]:outline-[#9bc9aa] [&_select:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-[3px] [&_input:focus-visible]:outline-[#9bc9aa] [&_input:focus-visible]:outline-offset-2 [&_.workspace-select__trigger:focus]:!border-[#087653] [&_.workspace-select__trigger:focus]:!outline-none [&_.workspace-select__trigger:focus]:!shadow-none [&_.workspace-select__trigger:focus-visible]:!border-[#087653] [&_.workspace-select__trigger:focus-visible]:!outline-none [&_.workspace-select__trigger:focus-visible]:!shadow-none`}
        >
          <WorkspacePageHeader
            title="Wallet & payouts"
            description="View your balances, withdraw funds, and track payout history."
            actions={
              <>
                <Link
                  className="inline-flex min-h-[39px] items-center justify-center gap-1.5 rounded-[7px] border border-[#dce5de] bg-white px-3 text-xs font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#f4f7f4] max-[700px]:min-h-[42px]"
                  href="/workspace/settings/payouts"
                >
                  Payout settings
                </Link>
                <button
                  className="!m-0 inline-flex min-h-[39px] flex-none cursor-pointer items-center justify-center gap-2 rounded-[7px] bg-[#07573d] px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#064731] disabled:cursor-not-allowed disabled:bg-[#e9eeea] disabled:text-[#6b7280] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#77bd8c] motion-reduce:transition-none max-[700px]:min-h-[42px]"
                  type="button"
                  disabled={loading && !data}
                  onClick={openWithdrawModal}
                >
                  Withdraw funds
                  <ArrowUpRight size={16} />
                </button>
              </>
            }
          />

          {notice && (
            <p className="rounded-[9px] bg-[#e9f9ef] px-[14px] py-3 text-xs text-[#155b35]" role="status">
              {notice}
            </p>
          )}
          {error && (
            <div
              className="flex items-center gap-[13px] rounded-[13px] border border-[#f0d9d4] bg-[#fff9f8] p-[18px] text-[#a9493d]"
              role="alert"
            >
              <CircleHelp size={19} />
              <div className="flex-1">
                <strong className="text-xs">Wallet needs attention</strong>
                <p className="mt-1 mb-0 text-[11px] leading-[1.5]">{error}</p>
              </div>
              <button
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-[7px] whitespace-nowrap rounded-lg border border-[#edd3ce] bg-[var(--ui-color-surface)] px-[13px] text-[11px] font-semibold text-[#9e463a] hover:border-[#d9aaa2] hover:bg-[#fff4f2] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e8b6ad]"
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setRetryToken(value => value + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}

          {loading && !data ? (
            <WalletSkeleton />
          ) : (
            data && (
              <>
                {!connectReady && connectStatus !== 'pending_review' && (
                  <div
                    className={`flex min-w-0 items-center gap-3 rounded-xl border p-[13px_15px] max-[767px]:!items-start max-[767px]:!flex-wrap ${!data.hasEarnings ? 'border-[#d8e8dd] bg-[#f5faf6]' : 'border-[#ecdcb8] bg-[#fffaf0]'}`}
                  >
                    <span
                      className={`grid size-[35px] flex-none place-items-center rounded-[10px] ${!data.hasEarnings ? 'bg-[#e4f1e8] text-[#176044]' : 'bg-[#f8edcf] text-[#927238]'}`}
                    >
                      <ShieldCheck size={18} />
                    </span>
                    <div className="min-w-0 flex-1 max-[767px]:min-w-[calc(100%_-_50px)]">
                      <strong className={`text-sm font-[680] ${!data.hasEarnings ? 'text-[#214b36]' : 'text-[#594921]'}`}>
                        {connectStatus === 'rejected'
                          ? 'Verification needs attention'
                          : data.hasEarnings
                            ? 'Verify your identity to withdraw'
                            : 'Get ready for your first payout'}
                      </strong>
                      <p className={`mt-1 mb-0 text-[13px] leading-[1.45] ${!data.hasEarnings ? 'text-[#4b5563]' : 'text-[#82734e]'}`}>
                        {connectStatus === 'rejected'
                          ? 'Review your details with Bachs to continue setting up payouts.'
                          : data.hasEarnings
                            ? 'Complete Bachs’ secure verification. Onselli receives your status, not your identity documents.'
                            : 'Complete identity verification with Bachs now. Withdrawals become available after your first successful sale.'}
                      </p>
                    </div>
                    <button
                      className={`min-h-[39px] cursor-pointer rounded-lg border px-[14px] text-[13px] font-[650] ${!data.hasEarnings ? 'border-[#0b6648] bg-[#0b6648] text-white hover:border-[#07543b] hover:bg-[#07543b]' : 'border-[#d9ad54] bg-white text-[#694b0e]'}`}
                      type="button"
                      onClick={() => void startVerification()}
                      disabled={connectBusy}
                    >
                      {connectBusy
                        ? 'Opening…'
                        : connectStatus === 'rejected'
                          ? 'Review details'
                          : data.hasEarnings
                            ? 'Verify now'
                            : 'Start verification'}
                    </button>
                  </div>
                )}

                {!connectReady && connectStatus === 'pending_review' && (
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#d5e8d9] bg-[#f4faf5] p-[13px_15px] max-[767px]:!items-start max-[767px]:!flex-wrap">
                    <span className="grid size-[35px] flex-none place-items-center rounded-[10px] bg-[#f8edcf] text-[#927238]">
                      <ShieldCheck size={18} />
                    </span>
                    <div className="min-w-0 flex-1 max-[767px]:min-w-[calc(100%_-_50px)]">
                      <strong className="text-sm font-[680] text-[#594921]">Verification is under review</strong>
                      <p className="mt-1 mb-0 text-[13px] leading-[1.45] text-[#82734e]">
                        Bachs will update this page when the review is complete. Withdrawals become available after your first
                        successful sale and verification approval.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-[18px] max-[700px]:items-start max-[700px]:flex-col max-[700px]:gap-[10px]">
                  <div className="grid gap-[3px]">
                    <span className="text-[15px] font-[680] tracking-[-.01em] text-[#111827]">Wallet balance</span>
                    <p className="m-0 text-[13px] text-[#6b7280]">
                      Current ledger balances in {data.currency}. Each currency is kept separate.
                    </p>
                  </div>
                  <div className="grid justify-items-end gap-1.5 max-[700px]:justify-items-start">
                    <div
                      className="inline-flex flex-none gap-[3px] rounded-[10px] border border-[#e0e8e2] bg-[#f4f7f4] p-[3px]"
                      role="group"
                      aria-label="Balance currency"
                    >
                      {data.currencies.map(code => (
                        <button
                          type="button"
                          key={code}
                          aria-pressed={currency === code}
                          className={`min-h-[34px] cursor-pointer rounded-[7px] border-0 bg-transparent px-[13px] text-[13px] font-semibold text-[#4b5563] transition-[color,background-color,box-shadow] duration-150 ${currency === code ? 'bg-white text-[#144b37] shadow-[0_1px_3px_#173b2815]' : ''}`}
                          onClick={() => {
                            setAmount('');
                            setQuote(null);
                            setCurrency(code);
                          }}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                    {loading && !isCurrentCurrency && (
                      <span className="inline-flex items-center gap-1.5 text-xs leading-[1.3] text-[#4b5563]" role="status">
                        <i className="size-[13px] animate-[wallet-inline-spin_.75s_linear_infinite] rounded-full border-2 border-[#dbe7de] border-t-[#28704e] motion-reduce:animate-none" />
                        Updating to {currency}; still showing {data.currency}
                      </span>
                    )}
                    {error && !isCurrentCurrency && (
                      <span className="text-xs leading-[1.3] text-[#9d3027]" role="status">
                        Showing {data.currency}; {currency} balances could not be loaded.
                      </span>
                    )}
                  </div>
                </div>

                <section
                  className="grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[700px]:gap-2 max-[420px]:grid-cols-1"
                  aria-label={`Wallet balances in ${data.currency}`}
                >
                  <BalanceCard
                    label="Available to withdraw"
                    value={money(data.balances.available, data.currency)}
                    detail="Settled funds, subject to withdrawal eligibility"
                  />
                  <BalanceCard
                    label="Pending"
                    value={money(data.balances.pending, data.currency)}
                    detail="Funds awaiting settlement"
                  />
                  <BalanceCard
                    label="Paid out"
                    value={money(data.paidOutMinor, data.currency)}
                    detail="Total sent to payout destinations"
                  />
                </section>

                {(BigInt(data.balances.reserved) > 0n || BigInt(data.balances.held) > 0n) && (
                  <section
                    className="grid grid-cols-[minmax(190px,.7fr)_minmax(0,1.3fr)] items-center gap-[18px] rounded-xl border border-[#e2e9e4] bg-[#f9fbf9] p-[14px_16px] max-[700px]:grid-cols-1 max-[700px]:gap-[10px]"
                    aria-labelledby="wallet-breakdown-title"
                  >
                    <div>
                      <h2 id="wallet-breakdown-title" className="m-0 text-sm font-[680] tracking-[-.01em] text-[#111827]">
                        Pending clearance
                      </h2>
                      <p className="mt-[3px] mb-0 text-xs text-[#6b7280]">Funds currently processing or clearing.</p>
                    </div>
                    <dl className="m-0 grid grid-cols-2 gap-0 max-[420px]:grid-cols-1">
                      {(
                        [
                          ...(BigInt(data.balances.reserved) > 0n
                            ? [['Processing payout', 'Withdrawal in progress', data.balances.reserved, LockKeyhole] as const]
                            : []),
                          ...(BigInt(data.balances.held) > 0n
                            ? [['Clearing', 'Scheduled settlement hold', data.balances.held, ShieldAlert] as const]
                            : []),
                        ]
                      ).map(([label, detail, entryAmount, Icon]) => (
                        <div
                          key={label}
                          className="flex min-w-0 items-center justify-between gap-[10px] border-l border-[#e4ebe6] px-[14px] py-[3px] max-[700px]:px-[9px] max-[700px]:first:border-l-0 max-[420px]:border-l-0 max-[420px]:border-t max-[420px]:border-[#e4ebe6] max-[420px]:px-0 max-[420px]:py-2"
                        >
                          <dt className="grid min-w-0 grid-cols-[27px_minmax(0,1fr)] items-center text-[13px] font-[630] text-[#111827]">
                            <span className="row-span-2 grid size-[23px] place-items-center rounded-[7px] bg-[#eaf2ec] text-[#4f6f59]">
                              <Icon size={14} />
                            </span>
                            <span className="col-start-2">{label}</span>
                            <small className="col-start-2 text-[11px] font-normal text-[#6b7280]">{detail}</small>
                          </dt>
                          <dd className="m-0 whitespace-nowrap text-[15px] font-[680] tabular-nums text-[#111827]">
                            {money(entryAmount, data.currency)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}

                {failedPayout && (
                  <div
                    className="flex items-center gap-3 rounded-xl border border-[#f0cbc6] bg-[#fff6f5] px-[15px] py-[13px] max-[700px]:items-start max-[700px]:flex-wrap"
                    role="status"
                  >
                    <span className="grid size-[34px] flex-none place-items-center rounded-full bg-[#ffebe8] text-[#b42318]">
                      <ShieldAlert size={17} />
                    </span>
                    <div className="min-w-0 flex-1 max-[700px]:basis-[calc(100%_-_48px)]">
                      <strong className="text-sm font-[680] text-[#8f2119]">Latest payout failed</strong>
                      <p className="mt-[3px] mb-0 break-words text-[13px] text-[#88534d]">
                        {money(
                          (BigInt(failedPayout.source_amount_minor) + BigInt(failedPayout.fee_minor)).toString(),
                          failedPayout.source_currency,
                        )}{' '}
                        was returned to your available balance, including the payout fee.{' '}
                        {failedPayout.failure_reason ||
                          failedPayout.decision_reason ||
                          'Review your payout method before submitting another withdrawal.'}
                      </p>
                    </div>
                    <Link
                      className="inline-flex flex-none items-center gap-1.5 text-[13px] font-[650] text-[#8f2119] max-[700px]:ml-[46px]"
                      href="/workspace/settings/payouts"
                    >
                      Review payout method
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                )}

                {data.payouts.length > 0 ? (
                  <section
                    className="min-w-0 rounded-[14px] border border-[#e1e8e3] bg-white p-[17px_19px] shadow-[0_1px_3px_#173b2806] max-[420px]:p-[14px]"
                    aria-labelledby="wallet-payout-history-title"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-[#e9eeea] pb-3">
                      <div>
                        <h2 className="m-0 text-[17px] font-bold tracking-[-.02em] text-[#111827]" id="wallet-payout-history-title">
                          Payout history
                        </h2>
                        <p className="mt-1 mb-0 text-xs text-[#6b7280]">Withdrawals and settlement statuses in {data.currency}.</p>
                      </div>
                      <Link
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#14543c] hover:text-[#0d3f2e]"
                        href="/workspace/settings/payouts"
                      >
                        Manage payout methods
                        <ExternalLink size={13} />
                      </Link>
                    </div>
                    <div>
                      {data.payouts.map(payout => {
                        const tone = statusClass(payout.status);
                        return (
                          <article
                            className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-[11px] border-b border-[#edf1ee] py-[11px] last:border-0 max-[420px]:grid-cols-[30px_minmax(0,1fr)_auto] max-[420px]:gap-2"
                            key={payout.id}
                          >
                            <span
                              className={`grid size-8 place-items-center rounded-[9px] ${tone === 'pending' ? 'bg-[#fff4dc] text-[#8a6518]' : tone === 'attention' ? 'bg-[#ffebe8] text-[#ae3127]' : 'bg-[#eaf3ed] text-[#246546]'}`}
                            >
                              <ArrowUpRight size={15} />
                            </span>
                            <div className="grid min-w-0 gap-[3px]">
                              <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-[630] text-[#111827] max-[420px]:text-xs">
                                {money(payout.amount_minor, payout.currency)} to{' '}
                                {payout.bank_snapshot?.destinationName ?? 'saved payout destination'}
                              </strong>
                              <small className="text-xs text-[#6b7280]">
                                {payout.bank_snapshot?.maskedDetails ?? 'destination'} · fee{' '}
                                {money(payout.fee_minor, payout.source_currency)} · {dateTime(payout.requested_at)}
                              </small>
                              {(payout.failure_reason || payout.decision_reason) && (
                                <small className="text-xs text-[#9b3d35]">
                                  {payout.failure_reason || payout.decision_reason}
                                </small>
                              )}
                            </div>
                            <b
                              className={`whitespace-nowrap rounded px-[7px] py-1 text-[9px] font-semibold ${tone === 'success' ? 'bg-[#e8f4eb] text-[#21663e]' : tone === 'pending' ? 'bg-[#fff5e2] text-[#88601d]' : tone === 'attention' ? 'bg-[#fff0ed] text-[#a43d34]' : 'bg-[#f1f3f1] text-[#4b5563]'}`}
                            >
                              {readable(payout.status)}
                            </b>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                ) : (
                  <section className="grid min-w-0 justify-items-center rounded-[14px] border border-[#e1e8e3] bg-white px-[18px] py-9 text-center shadow-[0_1px_3px_#173b2806]">
                    <span className="grid size-[38px] place-items-center rounded-[11px] bg-[#f4f7f4] text-[#6b7280]">
                      <ArrowUpRight size={19} />
                    </span>
                    <strong className="mt-2.5 text-[15px] font-[680] text-[#111827]">No payouts yet</strong>
                    <p className="mb-0 mt-[5px] max-w-[440px] text-[13px] leading-[1.55] text-[#6b7280]">
                      Your withdrawals and settlement statuses will appear here once you withdraw funds.
                    </p>
                  </section>
                )}
              </>
            )
          )}
        </div>
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={open => {
          setModalOpen(open);
          if (!open) {
            setModalError('');
            setQuote(null);
          }
        }}
        title="Withdraw funds"
        className="p-0"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#edf0ed] px-5 py-4">
          <div>
            <h2 className="m-0 text-[17px] font-bold tracking-[-.02em] text-[#111827]">Withdraw funds</h2>
            <p className="mt-1 mb-0 text-xs text-[#6b7280]">
              {verifiedDestinations.length > 0
                ? `Choose a verified payout method to withdraw from your ${currency} balance via Bachs.`
                : 'A verified payout method is required before you can withdraw.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close withdrawal modal"
            onClick={() => setModalOpen(false)}
            className="grid size-8 flex-none cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-[#6b7280] hover:bg-[#f4f7f4] hover:text-[#111827]"
          >
            <X size={16} />
          </button>
        </div>

        {!data || verifiedDestinations.length === 0 ? (
          <div className="grid gap-4 p-5">
            <div className="flex items-start gap-3 rounded-xl border border-[#e2e9e4] bg-[#f9fbf9] p-4">
              <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-[#eaf3ed] text-[#286747]">
                <Landmark size={18} />
              </span>
              <div className="grid gap-1">
                <strong className="text-sm font-[680] text-[#111827]">
                  {(data?.destinations.length ?? 0) > 0
                    ? 'Your payout method is pending verification'
                    : 'No payout method added yet'}
                </strong>
                <p className="m-0 text-xs leading-[1.55] text-[#6b7280]">
                  {(data?.destinations.length ?? 0) > 0
                    ? 'Bachs is still verifying your saved destination. Open Payout settings to check its status or add another method.'
                    : 'Add a bank account, mobile money wallet, or crypto wallet in Payout settings to receive withdrawals.'}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#dce5de] bg-white px-4 text-xs font-semibold text-[#374151] hover:bg-[#f4f7f4]"
              >
                Cancel
              </button>
              <Link
                href="/workspace/settings/payouts"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#07573d] px-4 text-xs font-semibold text-white hover:bg-[#064731]"
              >
                Add a payout method
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <form className="grid gap-3.5 p-5" onSubmit={requestPayout}>
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-[640] text-[#111827]" htmlFor="modal-withdraw-destination">
                  Payout method
                </label>
                <Link
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14543c] hover:underline"
                  href="/workspace/settings/payouts"
                  onClick={() => setModalOpen(false)}
                >
                  Manage in settings
                  <ExternalLink size={12} />
                </Link>
              </div>
              <WorkspaceSelect
                className="!min-h-[46px] !w-full !rounded-[9px] !border-[#dce5de] !bg-white !px-3.5 !py-2.5 !text-sm !font-[550] !text-[#111827]"
                id="modal-withdraw-destination"
                value={selectedDestination?.id ?? ''}
                onChange={event => {
                  setDestinationId(event.target.value);
                  setQuote(null);
                  setModalError('');
                }}
                required
              >
                <option value="">Choose a verified payout method</option>
                {data.destinations.map(item => (
                  <option key={item.id} value={item.id} disabled={!item.verified}>
                    {item.name} · {item.currency} · {readable(item.method)}
                    {item.isDefault ? ' · Default' : ''}
                    {!item.verified ? ' (Pending verification)' : ''}
                  </option>
                ))}
              </WorkspaceSelect>
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-[640] text-[#111827]" htmlFor="modal-withdraw-amount">
                  Amount to withdraw ({currency})
                </label>
                <span className="text-xs text-[#6b7280]">Available: {money(availableMinor.toString(), currency)}</span>
              </div>
              <div className="flex h-[46px] items-center gap-[10px] rounded-[9px] border border-[#dce5de] bg-white px-3 text-[#4b5563] transition-[border-color,box-shadow] focus-within:border-[#39815a] focus-within:shadow-[0_0_0_3px_#39815a1c]">
                <span className="text-[10px] font-extrabold tracking-[.04em]">{currency}</span>
                <Input
                  className="w-full min-w-0 appearance-none border-0 bg-transparent text-base font-[630] tabular-nums text-[#111827] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none disabled:text-[#6b7280]"
                  id="modal-withdraw-amount"
                  inputMode="decimal"
                  min={minorToInput(1n, currency)}
                  max={maxWithdrawMinor > 0n ? minorToInput(maxWithdrawMinor, currency) : undefined}
                  step={1 / currencyScale(currency)}
                  type="number"
                  required
                  value={amount}
                  disabled={!isCurrentCurrency}
                  onChange={event => {
                    setAmount(event.target.value);
                    setQuote(null);
                    setModalError('');
                  }}
                  placeholder="0"
                />
                <span className="text-[10px] font-extrabold tracking-[.04em]">{currency}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#6b7280]">
                <span>
                  {quote
                    ? `Quoted fee: ${quote.feeMinor === null ? 'Unavailable' : money(quote.feeMinor, quote.sourceCurrency)}`
                    : data.payoutFeeMinor !== null
                      ? `Payout fee: ${money(data.payoutFeeMinor, data.currency)}`
                      : 'Fee calculated at review'}
                </span>
                <button
                  className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-xs font-bold text-[#286648] hover:text-[#064b37] disabled:cursor-not-allowed disabled:text-[#6b7280]"
                  type="button"
                  disabled={!isCurrentCurrency || maxWithdrawMinor <= 0n}
                  onClick={() => maxWithdrawMinor > 0n && setAmount(minorToInput(maxWithdrawMinor, currency))}
                >
                  Use available balance
                </button>
              </div>
            </div>

            {quote && (
              <p
                className="m-0 rounded-[9px] border border-[#cde4d4] bg-[#f4faf6] px-3 py-2.5 text-xs leading-[1.55] text-[#174d35]"
                role="status"
              >
                Review: send <strong>{money(quote.sourceAmountMinor, quote.sourceCurrency)}</strong>; recipient gets{' '}
                <strong>{money(quote.destinationAmountMinor, quote.destinationCurrency)}</strong>. Fee:{' '}
                {quote.feeMinor === null ? 'Unavailable' : money(quote.feeMinor, quote.sourceCurrency)}.
                {quote.sourceCurrency !== quote.destinationCurrency
                  ? ` Rate: ${quote.exchangeRate ?? 'provider quote'}.`
                  : ''}
                {quote.expiresAt ? ` Quote expires ${dateTime(quote.expiresAt)}.` : ''}
              </p>
            )}

            {withdrawReason && (
              <p
                className="m-0 rounded-[9px] border border-[#f0e2c4] bg-[#fffaf0] px-3 py-2.5 text-xs leading-[1.5] text-[#775a1e]"
                role="status"
              >
                {withdrawReason}{' '}
                {(!connectReady || !selectedDestination || !selectedDestination.verified) && (
                  <Link
                    className="font-[650] text-[#15583d] underline decoration-1 underline-offset-2"
                    href="/workspace/settings/payouts"
                    onClick={() => setModalOpen(false)}
                  >
                    Open Payout settings
                  </Link>
                )}
              </p>
            )}

            {modalError && (
              <p className="m-0 rounded-[9px] bg-[#fff0ef] px-3 py-2.5 text-xs text-[#a1261e]" role="alert">
                {modalError}
              </p>
            )}

            <p className="m-0 flex items-start gap-[7px] border-t border-[#edf0ed] pt-3 text-[11px] leading-[1.45] text-[#6b7280]">
              <Banknote className="mt-0.5 flex-none text-[#52715d]" size={14} />
              Bachs processes each withdrawal to your selected destination; processing does not mean it has arrived.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#dce5de] bg-white px-4 text-xs font-semibold text-[#374151] hover:bg-[#f4f7f4]"
              >
                Cancel
              </button>
              <button
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#07573d] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#064731] disabled:cursor-not-allowed disabled:bg-[#e9eeea] disabled:text-[#6b7280]"
                type="submit"
                disabled={!isCurrentCurrency || Boolean(withdrawReason) || busy}
              >
                {busy ? 'Submitting…' : quote ? 'Confirm withdrawal' : 'Review withdrawal'}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </main>
  );
}

function BalanceCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="flex min-h-[136px] min-w-0 flex-col rounded-[14px] border border-[#dfe7e2] bg-white p-[19px_20px_12px] shadow-none max-[700px]:min-h-[124px] max-[700px]:p-[14px]">
      <div className="flex items-center justify-start gap-[9px] text-[13px] font-[550] leading-[1.4] text-[#4b5563] max-[700px]:text-xs">
        {label}
      </div>
      <strong className="mt-[18px] mb-2 block overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(25px,2.2vw,32px)] font-[680] leading-[1.15] tracking-[-.04em] text-[#111827] [font-variant-numeric:tabular-nums] max-[700px]:mt-[14px] max-[700px]:mb-[7px] max-[700px]:text-[clamp(21px,5vw,26px)]">
        {value}
      </strong>
      <small className="mt-auto block text-xs leading-[1.4] text-[#6b7280] max-[700px]:text-[11px]">{detail}</small>
    </article>
  );
}

function WalletSkeleton() {
  return (
    <section className="grid min-w-0 gap-[14px]" aria-label="Loading wallet and payouts" aria-busy="true">
      <span className="sr-only" role="status">
        Loading wallet and payout information…
      </span>
      <div className="flex items-center justify-between gap-[18px] max-[700px]:items-start max-[700px]:flex-col max-[700px]:gap-[10px]">
        <div className="grid gap-[3px]">
          <span className="text-[15px] font-[680] tracking-[-.01em] text-[#111827]">Wallet balance</span>
          <p className="m-0 text-[13px] text-[#6b7280]">Balances remain separate by currency.</p>
        </div>
        <div
          className="inline-flex flex-none items-center gap-[3px] rounded-[10px] border border-[#e0e8e2] bg-[#f4f7f4] p-[3px]"
          aria-hidden="true"
        >
          <span className="grid min-w-11 min-h-[34px] place-items-center rounded-[7px] bg-white px-[10px] text-xs font-[650] text-[#111827]">
            NGN
          </span>
          <span className="grid min-w-11 min-h-[34px] place-items-center rounded-[7px] px-[10px] text-xs font-[650] text-[#6b7280]">
            USD
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 max-[700px]:grid-cols-2 max-[420px]:grid-cols-1" aria-label="Balance summary loading">
        {['Available to withdraw', 'Pending', 'Paid out'].map(label => (
          <div
            className="grid h-[125px] min-w-0 grid-cols-1 grid-rows-[18px_24px_10px] content-start items-start gap-y-[10px] rounded-[13px] border border-[#e0e8e2] bg-white p-[15px] max-[700px]:min-h-[120px] max-[700px]:gap-y-[9px] max-[700px]:p-[13px] max-[700px]:grid-rows-[18px_22px_10px] max-[420px]:h-[108px]"
            key={label}
          >
            <span className="col-start-1 w-max max-w-full text-[13px] leading-[18px] text-[#4b5563] max-[700px]:text-xs">
              {label}
            </span>
            <b className="col-start-1 h-[22px] w-[min(190px,80%)] bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate] motion-reduce:bg-[#f0f3f0]" />
            <small className="col-start-1 h-[9px] w-[min(220px,90%)] bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate] motion-reduce:bg-[#f0f3f0]" />
          </div>
        ))}
      </div>
      <section className="min-w-0 rounded-[14px] border border-[#e1e8e3] bg-white p-[19px] shadow-[0_1px_3px_#173b2806] max-[700px]:p-[15px]">
        <div className="flex items-center justify-between gap-3 border-b border-[#e9eeea] pb-3">
          <div>
            <h2 className="m-0 text-[17px] font-bold tracking-[-.02em] text-[#111827]">Payout history</h2>
            <p className="mt-1 mb-0 text-xs text-[#6b7280]">Withdrawals and settlement statuses.</p>
          </div>
        </div>
        <div className="grid min-h-[120px] content-start gap-3 pt-4" aria-hidden="true">
          {[0, 1].map(item => (
            <i
              className="h-9 rounded-lg bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate] motion-reduce:bg-[#f0f3f0]"
              key={item}
            />
          ))}
        </div>
      </section>
    </section>
  );
}

function statusClass(value: string) {
  return ['available', 'paid', 'refunded', 'approved', 'won'].includes(value)
    ? 'success'
    : ['pending', 'requested', 'processing', 'reserved', 'needs_response', 'under_review'].includes(value)
      ? 'pending'
      : ['held', 'rejected', 'failed', 'lost'].includes(value)
        ? 'attention'
        : 'neutral';
}

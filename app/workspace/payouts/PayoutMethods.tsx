'use client';
import Input from '@/app/components/ui/Input';
import WorkspaceSelect from '@/app/components/ui/WorkspaceSelect';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Building2, Check, CheckCircle2, LoaderCircle, Plus, ShieldCheck } from 'lucide-react';

type Destination = {
  id: string;
  name: string;
  type: string;
  currency: string;
  method: string;
  status: string;
  statusReason: string | null;
  isUsable: boolean;
  isDefault: boolean;
  maskedDetails: string | null;
};
type Route = { currency: string; methods: string[] };
type Bank = { name: string; code: string };
type ConnectState = {
  accountId: string | null;
  status: string;
  transfersStatus: string;
  payoutsStatus: string;
  internationalPayouts: boolean;
  requirements?: { currentlyDue?: string[]; pendingVerification?: string[]; errors?: string[] };
};

const bankCurrencies = ['NGN', 'GHS', 'KES', 'TZS', 'UGX', 'GBP', 'EUR', 'USD', 'CAD'];
const cryptoNetworks: Record<string, string> = {
  USDT_TRC20: 'TRC20',
  USDT_BEP20: 'BEP20',
  USDT_ERC20: 'ERC20',
  USDT_SOL: 'SOL',
  USDC_ERC20: 'ERC20',
  USDC_BEP20: 'BEP20',
  USDC_SOL: 'SOL',
  USDC_BASE: 'BASE',
};
const localCountries: Record<string, string> = { NGN: 'NG', GHS: 'GH', KES: 'KE', TZS: 'TZ', UGX: 'UG' };
const sepaCountries = ['AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK'];
const readable = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());

export default function PayoutMethods({ country: _country, compactHeading = false }: { country: string; compactHeading?: boolean }) {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [connect, setConnect] = useState<ConnectState | null>(null);
  const [connectLoading, setConnectLoading] = useState(true);
  const [connectBusy, setConnectBusy] = useState(false);
  const [kind, setKind] = useState<'bank_account' | 'mobile_money' | 'crypto_wallet'>('bank_account');
  const [currency, setCurrency] = useState('NGN');
  const [values, setValues] = useState<Record<string, string>>({});
  const [providers, setProviders] = useState<string[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [resolvingBank, setResolvingBank] = useState(false);
  const [resolveError, setResolveError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const connectPromise = fetch('/api/workspace/payouts/connect', { cache: 'no-store' })
      .then(async response => {
        const payload = await response.json().catch(() => null);
        if (response.ok && payload) setConnect(payload as ConnectState);
      })
      .catch(() => undefined)
      .finally(() => setConnectLoading(false));

    const [destinationResponse, currencyResponse] = await Promise.all([
      fetch('/api/workspace/payouts/destinations', { cache: 'no-store' }),
      fetch('/api/workspace/payouts/currencies'),
    ]);
    const destinationPayload = await destinationResponse.json();
    const currencyPayload = await currencyResponse.json();
    if (!destinationResponse.ok) throw new Error(destinationPayload.error || 'Could not load payout destinations.');
    if (!currencyResponse.ok) throw new Error(currencyPayload.error || 'Could not load Bachs payout routes.');
    setDestinations(destinationPayload.destinations ?? []);
    const entries = Array.isArray(currencyPayload.currencies) ? currencyPayload.currencies : [];
    const normalized = entries
      .map((entry: string | Record<string, unknown>) =>
        typeof entry === 'string'
          ? { currency: entry, methods: [] }
          : {
              currency: String(entry.currency ?? entry.code ?? '').toUpperCase(),
              methods: Array.isArray(entry.methods) ? entry.methods.map(String) : [],
            },
      )
      .filter((entry: Route) => entry.currency);
    setRoutes(normalized);
    setCurrency(current => (normalized.some((route: Route) => route.currency === current) ? current : (normalized[0]?.currency ?? 'NGN')));
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('connect')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    await connectPromise;
  }, []);

  useEffect(() => {
    let active = true;
    void load()
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : 'Could not load payout settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  useEffect(() => {
    if (kind !== 'mobile_money' || !['GHS', 'KES', 'TZS'].includes(currency)) {
      setProviders([]);
      return;
    }
    const country = currency === 'GHS' ? 'GH' : currency === 'KES' ? 'KE' : 'TZ';
    void fetch(`/api/workspace/payouts/mobile-money-providers?country_code=${country}`, { cache: 'no-store' })
      .then(response => response.json())
      .then(payload => setProviders((payload.providers ?? []).map((provider: { name: string }) => provider.name)))
      .catch(() => setProviders([]));
  }, [kind, currency]);

  useEffect(() => {
    if (kind !== 'bank_account' || !localCountries[currency]) {
      setBanks([]);
      setBanksLoading(false);
      return;
    }
    let active = true;
    setBanksLoading(true);
    void fetch(`/api/workspace/payouts/banks?country_code=${localCountries[currency]}`)
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Bank directory unavailable.');
        if (active) setBanks(payload.banks ?? []);
      })
      .catch(() => {
        if (active) setBanks([]);
      })
      .finally(() => {
        if (active) setBanksLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kind, currency]);

  useEffect(() => {
    if (kind !== 'bank_account' || currency !== 'NGN') {
      setResolvingBank(false);
      setResolveError('');
      return;
    }
    const bankCode = values.bank_code ?? '';
    const accountNumber = (values.account_number ?? '').trim();
    if (!bankCode || !/^\d{10}$/.test(accountNumber)) {
      setResolvingBank(false);
      setResolveError('');
      return;
    }
    let active = true;
    setResolvingBank(true);
    setResolveError('');
    void fetch('/api/workspace/payouts/banks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bankCode, accountNumber }),
    })
      .then(async response => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.accountName) {
          throw new Error(payload.error || 'Could not verify this Nigerian bank account.');
        }
        if (!active) return;
        setValues(current => ({
          ...current,
          account_name: String(payload.accountName),
          account_number: String(payload.accountNumber ?? accountNumber),
        }));
      })
      .catch(cause => {
        if (!active) return;
        setValues(current => ({ ...current, account_name: '' }));
        setResolveError(cause instanceof Error ? cause.message : 'Could not verify this Nigerian bank account.');
      })
      .finally(() => {
        if (active) setResolvingBank(false);
      });
    return () => {
      active = false;
    };
  }, [kind, currency, values.bank_code, values.account_number]);

  async function startVerification() {
    setConnectBusy(true);
    setError('');
    try {
      const response = await fetch('/api/workspace/payouts/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnTo: '/workspace/settings/payouts' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.url !== 'string') throw new Error(payload.error || 'Could not open verification.');
      window.location.assign(payload.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open verification.');
      setConnectBusy(false);
    }
  }

  const setValue = (key: string, value: string) =>
    setValues(current => {
      if (currency === 'NGN' && key === 'account_number') {
        return { ...current, [key]: value, account_name: '' };
      }
      return { ...current, [key]: value };
    });

  const field = (key: string, label: string, required = true, type = 'text', placeholder?: string) => (
    <div className="m-0 grid gap-1.5" key={key}>
      <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor={`payout-${key}`}>
        {label}
      </label>
      <Input
        className="h-[43px] w-full rounded-[10px] border border-[#dbe5dc] bg-white px-3 text-sm text-[#111827]"
        id={`payout-${key}`}
        type={type}
        value={values[key] ?? ''}
        onChange={event => setValue(key, event.target.value)}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
      />
    </div>
  );

  const selectField = (key: string, label: string, options: string[]) => (
    <div className="m-0 grid gap-1.5" key={key}>
      <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor={`payout-${key}`}>
        {label}
      </label>
      <WorkspaceSelect
        id={`payout-${key}`}
        menuClassName="workspace-select__content--payout"
        hideCheckmark
        value={values[key] ?? ''}
        onChange={event => setValue(key, event.target.value)}
        required
      >
        <option value="">Choose {label.toLowerCase()}</option>
        {options.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </WorkspaceSelect>
    </div>
  );

  const bankField = (
    <div className="m-0 grid gap-1.5" key="bank_code">
      <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor="payout-bank-code">
        Bank
      </label>
      <WorkspaceSelect
        id="payout-bank-code"
        menuClassName="workspace-select__content--payout"
        hideCheckmark
        value={values.bank_code ?? ''}
        disabled={banksLoading}
        onChange={event => {
          const selected = banks.find(bank => bank.code === event.target.value);
          setValues(current => ({
            ...current,
            bank_code: event.target.value,
            ...(selected ? { bank_name: selected.name } : {}),
            ...(currency === 'NGN' ? { account_name: '' } : {}),
          }));
        }}
        required
      >
        <option value="">{banksLoading ? 'Loading banks…' : 'Choose bank'}</option>
        {banks.map(bank => (
          <option key={bank.code} value={bank.code}>
            {bank.name}
          </option>
        ))}
      </WorkspaceSelect>
      {!banksLoading && banks.length === 0 && (
        <small className="text-xs text-[#6b7280]">Bachs bank directory is currently unavailable.</small>
      )}
    </div>
  );

  async function addMethod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const name = values.name?.trim();
      if (!name) throw new Error('Name this payout destination.');
      if (kind === 'bank_account' && currency === 'NGN' && !values.account_name?.trim()) {
        throw new Error('Enter a valid 10-digit NGN account number and wait for Bachs account verification.');
      }
      let body: Record<string, unknown>;
      if (kind === 'crypto_wallet') {
        const network = cryptoNetworks[currency];
        if (!network) throw new Error('Choose a supported asset and network.');
        body = { type: kind, currency, name, network, wallet_address: values.wallet_address };
      } else if (kind === 'mobile_money') {
        const country_code = currency === 'GHS' ? 'GH' : currency === 'KES' ? 'KE' : 'TZ';
        body = {
          type: kind,
          currency,
          name,
          country_code,
          mobile_provider: values.mobile_provider,
          phone_number: values.phone_number,
        };
      } else {
        const country_code =
          localCountries[currency] ??
          (currency === 'GBP' ? 'GB' : currency === 'USD' ? 'US' : currency === 'CAD' ? 'CA' : values.country_code);
        body = {
          type: kind,
          currency,
          name,
          country_code,
          account_name: values.account_name,
          bank_name: values.bank_name,
          bank_code: values.bank_code,
          account_number: values.account_number,
          sort_code: values.sort_code,
          iban: values.iban,
          swift_bic: values.swift_bic,
          routing_number: values.routing_number,
          scheme: values.scheme,
          institution_number: values.institution_number,
          transit_number: values.transit_number,
          interac_email: values.interac_email,
          bank_address:
            currency === 'USD'
              ? {
                  line1: values.address_line1,
                  city: values.address_city,
                  state: values.address_state,
                  postal_code: values.address_postal_code,
                  country: 'US',
                }
              : undefined,
        };
        for (const key of Object.keys(body)) if (body[key] === '' || body[key] === undefined) delete body[key];
      }
      const response = await fetch('/api/workspace/payouts/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not add payout destination.');
      setValues({});
      setResolveError('');
      setNotice('Destination saved. It can receive withdrawals when Bachs marks it ready.');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not add payout destination.');
    } finally {
      setSaving(false);
    }
  }

  async function setDefault(destinationId: string) {
    setUpdatingId(destinationId);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/workspace/payouts/destinations/${encodeURIComponent(destinationId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not update the default.');
      setNotice('Default destination updated for this currency and method.');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update the default destination.');
    } finally {
      setUpdatingId('');
    }
  }

  const currentRoute = routes.find(route => route.currency === currency);
  const supportedCurrencies =
    kind === 'crypto_wallet'
      ? routes.map(route => route.currency).filter(code => code in cryptoNetworks)
      : kind === 'mobile_money'
        ? routes.map(route => route.currency).filter(code => ['GHS', 'KES', 'TZS'].includes(code))
        : routes.map(route => route.currency).filter(code => bankCurrencies.includes(code));

  const methods =
    kind === 'bank_account' ? (
      currency === 'EUR' ? (
        <>
          {field('account_name', 'Account holder name')}
          {field('bank_name', 'Bank name')}
          {selectField('country_code', 'SEPA country', sepaCountries)}
          {field('iban', 'IBAN')}
          {field('swift_bic', 'BIC')}
        </>
      ) : currency === 'USD' ? (
        <>
          {field('account_name', 'Account holder name')}
          {field('bank_name', 'Bank name')}
          {selectField('scheme', 'Payout scheme', ['ach', 'wire', 'rtp'])}
          {field('routing_number', '9-digit routing number', true, 'text', '021000021')}
          {field('account_number', 'Account number')}
          {field('address_line1', 'Bank branch street address')}
          {field('address_city', 'City')}
          {field('address_state', 'State')}
          {field('address_postal_code', 'Postal code')}
        </>
      ) : currency === 'GBP' ? (
        <>
          {field('account_name', 'Account holder name')}
          {field('bank_name', 'Bank name')}
          {field('sort_code', '6-digit sort code', true, 'text', '040075')}
          {field('account_number', 'Account number')}
        </>
      ) : currency === 'CAD' ? (
        <>
          {field('account_name', 'Account holder name')}
          {field('bank_name', 'Bank name')}
          {selectField('scheme', 'Payout scheme', ['eft', 'interac_account', 'interac_email'])}
          {values.scheme === 'interac_email' ? (
            field('interac_email', 'Interac email', true, 'email')
          ) : (
            <>
              {field('institution_number', 'Institution number')}
              {field('transit_number', 'Transit number')}
              {field('account_number', 'Account number')}
            </>
          )}
        </>
      ) : currency === 'NGN' ? (
        <>
          {bankField}
          {field('account_number', '10-digit account number', true, 'text', '0123456789')}
          <div className="col-span-2 max-[560px]:col-span-1">
            <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor="payout-account_name">
              Verified account holder name
            </label>
            <div className="flex min-h-[43px] items-center justify-between gap-2 rounded-[10px] border border-[#dbe5dc] bg-[#f7faf8] px-3 text-sm text-[#111827]">
              {resolvingBank ? (
                <span className="inline-flex items-center gap-2 text-xs text-[#4b5563]">
                  <LoaderCircle size={14} className="animate-spin" />
                  Verifying account with Bachs…
                </span>
              ) : values.account_name ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#176044]">
                  <CheckCircle2 size={15} />
                  {values.account_name}
                </span>
              ) : (
                <span className="text-xs text-[#6b7280]">
                  Select a bank and enter a 10-digit account number to verify automatically.
                </span>
              )}
            </div>
            {resolveError && <p className="mt-1.5 mb-0 text-xs text-[#a1261e]">{resolveError}</p>}
          </div>
        </>
      ) : (
        <>
          {field('account_name', 'Account holder name')}
          {bankField}
          {field('account_number', 'Account number')}
        </>
      )
    ) : kind === 'mobile_money' ? (
      <>
        {selectField('mobile_provider', 'Mobile money network', providers)}
        {field(
          'phone_number',
          'Wallet phone number with country code',
          true,
          'tel',
          currency === 'GHS' ? '233XXXXXXXXX' : currency === 'KES' ? '254XXXXXXXXX' : '255XXXXXXXXX',
        )}
      </>
    ) : (
      <>
        {field('wallet_address', 'Wallet address')}
        <p className="my-3 text-xs leading-[1.55] text-[#6b7280]">
          Network: {cryptoNetworks[currency] ?? 'Choose an asset and network'}.
        </p>
      </>
    );

  const connectReady =
    connect?.status === 'approved' && connect.payoutsStatus === 'active' && connect.transfersStatus === 'active';

  return (
    <section
      className={`mt-0 border-t border-[#e5ebe6] pt-[15px] ${compactHeading ? 'border-t-0 pt-[15px]' : 'mt-[22px] pt-5'}`}
      aria-labelledby="payout-methods-title"
    >
      <div className={`flex items-center justify-between gap-3 text-[#19583a] ${compactHeading ? 'hidden' : ''}`}>
        <div>
          <h2 id="payout-methods-title" className="m-0 text-[17px] font-semibold tracking-[-.03em] text-[#111827]">
            Payout destinations
          </h2>
          <p className="mt-[5px] mb-0 text-[13px] leading-[1.55] text-[#6b7280]">
            Add where you want available creator earnings sent.
          </p>
        </div>
        <ShieldCheck size={20} aria-hidden="true" />
      </div>

      {loading ? (
        <PayoutMethodsSkeleton />
      ) : (
        <>
          {connectLoading ? (
            <div className="mt-4 rounded-[13px] border border-[#e1e9e3] bg-[#fafcfb] p-4" aria-hidden="true">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-9 rounded-[10px] bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
                  <div className="grid gap-1.5">
                    <span className="h-3.5 w-48 rounded bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
                    <span className="h-3 w-64 rounded bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
                  </div>
                </div>
                <span className="h-9 w-28 rounded-lg bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-[13px] border border-[#e1e9e3] bg-[#fafcfb] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`grid size-9 flex-none place-items-center rounded-[10px] ${connectReady ? 'bg-[#e4f1e8] text-[#176044]' : 'bg-[#f8edcf] text-[#927238]'}`}
                  >
                    <ShieldCheck size={18} />
                  </span>
                  <div>
                    <strong className="block text-sm font-[650] text-[#111827]">
                      Bachs identity &amp; payout verification
                    </strong>
                    <span className="text-xs text-[#6b7280]">
                      Status: <strong className="text-[#111827]">{readable(connect?.status ?? 'not_created')}</strong> ·
                      Payouts: <strong className="text-[#111827]">{readable(connect?.payoutsStatus ?? 'unknown')}</strong> ·
                      International:{' '}
                      <strong className="text-[#111827]">{connect?.internationalPayouts ? 'Enabled' : 'Not enabled'}</strong>
                    </span>
                  </div>
                </div>
                {!connectReady && connect?.status !== 'pending_review' && (
                  <button
                    type="button"
                    disabled={connectBusy}
                    onClick={() => void startVerification()}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-lg bg-[#07573d] px-3.5 text-xs font-semibold text-white hover:bg-[#064731] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {connectBusy ? 'Opening…' : connect?.status === 'rejected' ? 'Review details' : 'Verify with Bachs'}
                  </button>
                )}
              </div>
              {(connect?.requirements?.currentlyDue?.length ?? 0) > 0 && (
                <p className="mt-2.5 mb-0 text-xs text-[#8a6518]">
                  Required by Bachs: {connect?.requirements?.currentlyDue?.join(', ')}
                </p>
              )}
            </div>
          )}

          {destinations.length > 0 && (
            <div className="mt-[18px] grid gap-[9px]">
              {destinations.map(destination => (
                <article
                  className="flex items-center gap-3 rounded-[13px] border border-[#e1e9e3] bg-[#fbfcfb] p-[13px] max-[560px]:flex-wrap max-[560px]:items-start"
                  key={destination.id}
                >
                  <span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] bg-[#edf5ef] text-[#24633f]">
                    <Building2 size={18} />
                  </span>
                  <div className="grid min-w-0 flex-1 gap-[3px] max-[560px]:pt-[3px]">
                    <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-[#111827]">
                      {destination.name}
                    </strong>
                    <span className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-[#6b7280]">
                      {destination.maskedDetails ?? destination.type} · {destination.currency} · {destination.method}
                    </span>
                    <small className={`text-xs leading-[1.4] ${destination.isUsable ? 'text-[#247344]' : 'text-[#a06b20]'}`}>
                      {destination.isUsable ? 'Ready' : destination.statusReason || 'Pending approval'}
                      {destination.isDefault ? ' · Default for this route' : ''}
                    </small>
                  </div>
                  {destination.isUsable && !destination.isDefault && (
                    <button
                      className="min-h-9 flex-none cursor-pointer rounded-full border border-[#cbdacf] bg-white px-[11px] text-xs font-bold text-[#225d3d] disabled:cursor-wait disabled:opacity-60 max-[560px]:ml-[50px] max-[767px]:min-h-10"
                      type="button"
                      disabled={updatingId === destination.id}
                      onClick={() => void setDefault(destination.id)}
                    >
                      {updatingId === destination.id ? 'Saving…' : 'Make default'}
                    </button>
                  )}
                  {destination.isDefault && (
                    <span
                      className="grid h-[30px] w-[30px] flex-none place-items-center rounded-full bg-[#e9f4eb] text-[#257446]"
                      aria-label="Default payout method"
                    >
                      <Check size={16} />
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}

          <form className="mt-[18px] rounded-[14px] border border-[#e3eae4] bg-[#f9fbf9] p-[14px]" onSubmit={addMethod}>
            <div className="mb-[14px] flex items-center gap-2 text-[13px] text-[#225d3d]">
              <Plus size={16} />
              <strong>Add a payout destination</strong>
            </div>
            <div className="grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
              <div className="m-0 grid gap-1.5">
                <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor="payout-type">
                  Destination type
                </label>
                <WorkspaceSelect
                  id="payout-type"
                  menuClassName="workspace-select__content--payout"
                  hideCheckmark
                  value={kind}
                  onChange={event => {
                    setKind(event.target.value as typeof kind);
                    setValues({});
                    setResolveError('');
                  }}
                >
                  <option value="bank_account">Bank account</option>
                  <option value="mobile_money">Mobile money</option>
                  <option value="crypto_wallet">Crypto wallet</option>
                </WorkspaceSelect>
              </div>
              <div className="m-0 grid gap-1.5">
                <label className="mb-1.5 block text-[13px] font-bold text-[#111827]" htmlFor="payout-currency">
                  Payout currency / asset
                </label>
                <WorkspaceSelect
                  id="payout-currency"
                  menuClassName="workspace-select__content--payout"
                  hideCheckmark
                  value={currency}
                  onChange={event => {
                    setCurrency(event.target.value);
                    setValues({});
                    setResolveError('');
                  }}
                  required
                >
                  {supportedCurrencies.map(code => (
                    <option value={code} key={code}>
                      {code}
                    </option>
                  ))}
                </WorkspaceSelect>
              </div>
              {field('name', 'Name this destination', true, 'text', 'e.g. Primary NGN Bank')}
              {methods}
            </div>
            {currentRoute?.methods.length === 0 && (
              <p className="my-3 text-xs leading-[1.55] text-[#6b7280]">
                Bachs will validate this destination against the selected route when you save it.
              </p>
            )}
            <p className="my-3 text-xs leading-[1.55] text-[#6b7280]">
              Onselli sends payout details securely to Bachs. Never enter a password, private key, or recovery phrase.
            </p>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#014733] px-5 text-sm font-bold text-white transition hover:bg-[#075d42] disabled:cursor-not-allowed disabled:opacity-55"
              type="submit"
              disabled={
                saving ||
                resolvingBank ||
                !supportedCurrencies.includes(currency) ||
                (kind === 'bank_account' && currency === 'NGN' && !values.account_name)
              }
            >
              {saving ? 'Saving…' : 'Add payout destination'}
            </button>
          </form>

          {error && (
            <p className="my-3 rounded-[9px] bg-[#fff0ef] px-[13px] py-[11px] text-xs text-[#a1261e]" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="my-3 rounded-[9px] bg-[#e9f9ef] px-[14px] py-3 text-xs text-[#155b35]" role="status">
              {notice}
            </p>
          )}
        </>
      )}
      <p className="mt-3.5 mb-0 text-xs leading-[1.55] text-[#6b7280]">
        Routes depend on your country, Bachs account approval, and available source balance. Setting a default does not withdraw
        funds.
      </p>
    </section>
  );
}

function PayoutMethodsSkeleton() {
  return (
    <div className="mt-4 grid gap-4" aria-label="Loading payout settings" aria-busy="true">
      <span className="sr-only" role="status">
        Loading payout destinations and verification status…
      </span>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[13px] border border-[#e1e9e3] bg-[#fafcfb] p-4" aria-hidden="true">
        <div className="flex items-center gap-2.5">
          <span className="size-9 rounded-[10px] bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
          <div className="grid gap-1.5">
            <span className="h-3.5 w-48 rounded bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
            <span className="h-3 w-64 max-w-full rounded bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
          </div>
        </div>
        <span className="h-9 w-28 rounded-lg bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
      </div>

      <div className="rounded-[14px] border border-[#e3eae4] bg-[#f9fbf9] p-[14px]" aria-hidden="true">
        <div className="mb-[14px] flex items-center gap-2">
          <span className="size-4 rounded bg-[#e6ece7] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
          <span className="h-3.5 w-36 rounded bg-[#e6ece7] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
        </div>
        <div className="grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
          {[0, 1, 2, 3, 4].map(item => (
            <div className={`grid gap-2 ${item === 4 ? 'col-span-2 max-[560px]:col-span-1' : ''}`} key={item}>
              <span className="h-3 w-28 rounded bg-[#e6ece7] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
              <span className="h-[43px] w-full rounded-[10px] bg-[#eef2ef] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
            </div>
          ))}
        </div>
        <span className="mt-4 block h-3 w-72 max-w-full rounded bg-[#e6ece7] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
        <span className="mt-3 block h-11 w-48 rounded-full bg-[#e0e8e2] motion-safe:animate-[ui-skeleton-pulse_1.3s_ease-in-out_infinite_alternate]" />
      </div>
    </div>
  );
}

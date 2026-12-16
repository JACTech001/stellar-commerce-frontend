"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import InfrastructureScene from "./InfrastructureScene";
import { DeveloperWorkspace, EscrowWorkspace } from "./WorkspaceExtensions";

type PaymentStatus = "Paid" | "Pending" | "Expired" | "Failed";
type Payment = { id: string; customer: string; email: string; amount: string; asset: string; status: PaymentStatus; date: string; transactionHash?: string | null; network?: "testnet" | "public" };

// Illustrative records for the interface only. These are not live merchant or on-chain records.
const nav = [
  { label: "Overview", icon: "▦", href: "/dashboard/overview" },
  { label: "Payment links", icon: "↗", href: "/dashboard/payment-links" },
  { label: "Transactions", icon: "⇄", href: "/dashboard/transactions" },
  { label: "Escrow", icon: "◇", href: "/dashboard/escrow" },
  { label: "Developers", icon: "</>", href: "/dashboard/developers" },
];
const formatAmount = (amount: number) => amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Brand() {
  return <div className="brand"><span className="brand-symbol"><i /><i /><i /></span><span>STELLAR<span className="brand-accent">COMMERCE</span></span></div>;
}
function Pill({ status }: { status: PaymentStatus }) {
  return <span className={"status-pill status-" + status.toLowerCase()}><i />{status}</span>;
}


type ApiPaymentLink = {
  id: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  amount: string;
  assetCode: string;
  assetIssuer: string | null;
  merchantAddress: string;
  description: string | null;
  network: "testnet" | "public";
  expiresAt: string | null;
  transactionHash: string | null;
  verifiedAt: string | null;
  createdAt: string;
};
type LinkRecord = {
  id: string; description: string; amount: string; asset: string;
  status: PaymentStatus; date: string; url: string; expires: string;
  network: string; transactionHash: string | null; merchantAddress: string;
};

function toLinkRecord(link: ApiPaymentLink): LinkRecord {
  const base = typeof window === "undefined" ? "" : window.location.origin;
  return {
    id: link.id,
    description: link.description || "Payment request",
    amount: link.amount,
    asset: link.assetCode,
    status: link.status === "PAID" ? "Paid" : link.status === "EXPIRED" ? "Expired" : link.status === "CANCELLED" ? "Failed" : "Pending",
    date: new Date(link.createdAt).toLocaleString(),
    url: base + "/checkout/" + link.id,
    expires: link.expiresAt ? new Date(link.expiresAt).toLocaleString() : "No expiry set",
    network: link.network === "public" ? "Stellar Public" : "Stellar Testnet",
    transactionHash: link.transactionHash,
    merchantAddress: link.merchantAddress,
  };
}

function PaymentLinksPanel() {
  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<LinkRecord | null>(null);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ amount: "", asset: "USDC", assetIssuer: "", description: "", expiry: "" });

  async function loadLinks() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/merchant/payment-links", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Unable to load merchant payment links.");
      setLinks((payload.paymentLinks || []).map(toLinkRecord));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load payment links.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadLinks(); }, []);

  const visible = links.filter((link) =>
    (link.description + " " + link.id).toLowerCase().includes(search.toLowerCase()) &&
    (status === "All" || link.status === status)
  );

  async function copyLink(link: LinkRecord) {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(link.id);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  async function createLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = form.amount.trim();
    if (!/^(?:0|[1-9]\d*)(?:\.\d{1,7})?$/.test(amount) || Number(amount) <= 0) {
      setError("Enter an amount greater than zero with up to 7 decimal places.");
      return;
    }
    if (form.asset !== "XLM" && !/^G[A-Z2-7]{55}$/.test(form.assetIssuer.trim())) {
      setError("Enter the valid Stellar issuer address for this issued asset.");
      return;
    }
    if (form.asset === "XLM" && form.assetIssuer.trim()) {
      setError("Native XLM does not use an issuer address.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/merchant/payment-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          assetCode: form.asset,
          ...(form.asset === "XLM" ? {} : { assetIssuer: form.assetIssuer.trim() }),
          description: form.description.trim(),
          ...(form.expiry ? { expiresAt: new Date(form.expiry).toISOString() } : {}),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Unable to create payment link.");
      const record = toLinkRecord(payload.paymentLink);
      setLinks((current) => [record, ...current]);
      setCreating(false);
      setSelected(record);
      setForm({ amount: "", asset: "USDC", assetIssuer: "", description: "", expiry: "" });
      setNotice("Payment link created and saved to your merchant account.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create payment link.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="section-stack payment-links-workspace">
    <div className="section-intro"><div><span className="eyebrow">LINK MANAGEMENT</span><h2>Your payment links</h2><p>Create and share payment requests with customers.</p></div>
      <div className="section-actions"><span className="plain-count">{links.length} links</span><button className="primary-button create-link-button" onClick={() => { setCreating(true); setError(""); setNotice(""); }}>＋ Create payment link</button></div>
    </div>
    <div className="link-summary-grid">
      <div className="link-summary"><span>All links</span><strong>{links.length}</strong></div>
      <div className="link-summary"><span>Pending</span><strong>{links.filter((l) => l.status === "Pending").length}</strong></div>
      <div className="link-summary"><span>Paid</span><strong>{links.filter((l) => l.status === "Paid").length}</strong></div>
    </div>
    {notice && <p className="checkout-notice" role="status">{notice}</p>}
    {error && !creating && <p className="link-form-error" role="alert">{error}</p>}
    <div className="panel section-table-panel">
      <div className="panel-heading"><div><span className="eyebrow">PAYMENT REQUESTS</span><h2>All payment links</h2></div><button className="subtle-button" onClick={() => void loadLinks()} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</button></div>
      <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search links or references..." aria-label="Search payment links" /></label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter payment links"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select>
      </div>
      <div className="table-scroll"><table><thead><tr><th>PAYMENT / REFERENCE</th><th>AMOUNT</th><th>STATUS</th><th>CREATED</th><th>ACTIONS</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan={5} className="empty-state">Loading merchant payment links…</td></tr> : visible.length ? visible.map((link) => <tr key={link.id} className="payment-row">
          <td><div className="customer-cell"><span className="customer-avatar">↗</span><span><strong>{link.description}</strong><small>{link.id}</small></span></div></td>
          <td><strong className="amount-cell">{link.amount} <small>{link.asset}</small></strong></td><td><Pill status={link.status} /></td><td className="date-cell">{link.date}</td>
          <td><div className="link-row-actions"><button onClick={() => setSelected(link)}>Details</button><button onClick={() => copyLink(link)}>{copied === link.id ? "Copied" : "Copy link"}</button></div></td>
        </tr>) : <tr><td colSpan={5} className="empty-state">{error ? "Unable to load payment links." : "No payment links yet. Create your first request."}</td></tr>}</tbody></table></div>
      <div className="table-footer"><span>Showing <strong>{visible.length}</strong> of {links.length} links</span><button onClick={() => { setSearch(""); setStatus("All"); }}>Clear filters</button></div>
    </div>
    {creating && <div className="link-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setCreating(false); }}>
      <section className="link-modal" role="dialog" aria-modal="true" aria-labelledby="create-link-title">
        <div className="link-modal-heading"><div><span className="eyebrow">NEW PAYMENT REQUEST</span><h2 id="create-link-title">Create payment link</h2><p>Set the exact amount and Stellar asset your customer will pay.</p></div><button className="link-modal-close" onClick={() => setCreating(false)} aria-label="Close">×</button></div>
        <form onSubmit={createLink}>
          <label className="link-field"><span>Amount <b>*</b></span><div className="amount-input-wrap"><input autoFocus required inputMode="decimal" placeholder="0.00" value={form.amount} onChange={(e) => setForm({...form, amount:e.target.value})}/><select value={form.asset} onChange={(e) => setForm({...form, asset:e.target.value, assetIssuer:e.target.value === "XLM" ? "" : form.assetIssuer})}><option>USDC</option><option>XLM</option></select></div></label>
          {form.asset !== "XLM" && <label className="link-field"><span>Asset issuer address <b>*</b></span><input required placeholder="G… Stellar issuer public address" value={form.assetIssuer} onChange={(e) => setForm({...form, assetIssuer:e.target.value})}/></label>}
          <label className="link-field"><span>Payment description <b>*</b></span><input required maxLength={500} placeholder="e.g. Website development invoice" value={form.description} onChange={(e) => setForm({...form, description:e.target.value})}/></label>
          <label className="link-field"><span>Expiry date and time <small>Optional</small></span><input type="datetime-local" min={new Date(Date.now()+60000).toISOString().slice(0,16)} value={form.expiry} onChange={(e) => setForm({...form, expiry:e.target.value})}/></label>
          {error && <p className="link-form-error" role="alert">{error}</p>}
          <div className="link-modal-actions"><button type="button" className="cancel-button" onClick={() => setCreating(false)} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Creating…" : "Generate payment link"} <span>→</span></button></div>
        </form>
      </section>
    </div>}
    {selected && <div className="link-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
      <section className="link-modal link-details-modal" role="dialog" aria-modal="true" aria-labelledby="link-details-title">
        <div className="link-modal-heading"><div><span className="eyebrow">PAYMENT LINK DETAILS</span><h2 id="link-details-title">{selected.description}</h2><p>{selected.id} · {selected.date}</p></div><button className="link-modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button></div>
        <div className="link-detail-amount">{selected.amount} <small>{selected.asset}</small><Pill status={selected.status}/></div>
        <div className="link-detail-grid"><div><span>Network</span><strong>{selected.network}</strong></div><div><span>Expires</span><strong>{selected.expires}</strong></div><div><span>Destination</span><strong>{selected.merchantAddress.slice(0, 8)}…{selected.merchantAddress.slice(-6)}</strong></div><div><span>Transaction</span><strong>{selected.transactionHash ? selected.transactionHash.slice(0, 12) + "…" : "Not paid"}</strong></div></div>
        <label className="link-field"><span>Hosted payment URL</span><input readOnly value={selected.url} onFocus={(e) => e.currentTarget.select()}/></label>
        <div className="link-modal-actions"><button className="cancel-button" onClick={() => setSelected(null)}>Close</button><button className="primary-button" onClick={() => copyLink(selected)}>{copied === selected.id ? "Copied" : "Copy payment link"} <span>↗</span></button></div>
      </section>
    </div>}
  </section>;
}

export default function DashboardApp() {
  const router = useRouter();
  const pathname = usePathname();
  const routeSection = pathname.split("/").filter(Boolean)[1] || "overview";
  const active = ({ overview: "Overview", "payment-links": "Payment links", transactions: "Transactions", escrow: "Escrow", developers: "Developers" } as Record<string, string>)[routeSection] || "Overview";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [livePayments, setLivePayments] = useState<Payment[]>([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const paidPayments = livePayments.filter((payment) => payment.status === "Paid");
  const resolvedPayments = livePayments.filter((payment) => payment.status === "Paid" || payment.status === "Failed");
  const paymentSuccessRate = resolvedPayments.length ? Math.round((paidPayments.length / resolvedPayments.length) * 100) : null;
  const networkLabel = livePayments[0]?.network === "public" ? "Stellar Public" : "Stellar Testnet";
  const volumeByAsset = useMemo(() => {
    const totals = new Map<string, number>();
    for (const payment of paidPayments) totals.set(payment.asset, (totals.get(payment.asset) || 0) + Number(payment.amount));
    return Array.from(totals.entries());
  }, [livePayments]);
  const rows = useMemo(() => livePayments.filter((payment) =>
    (payment.customer + " " + payment.email + " " + payment.id).toLowerCase().includes(query.toLowerCase()) &&
    (filter === "All" || payment.status === filter)
  ), [livePayments, query, filter]);

  useEffect(() => {
    fetch("/api/merchant/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => setAuthenticated(Boolean(payload.authenticated)))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    setDashboardLoading(true);
    setDashboardError("");
    fetch("/api/merchant/payment-links", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Unable to load merchant records.");
        return (payload.paymentLinks || []) as ApiPaymentLink[];
      })
      .then((links) => {
        if (!active) return;
        setLivePayments(links.map((link) => ({
          id: link.id,
          customer: link.description || "Payment request",
          email: "",
          amount: link.amount,
          asset: link.assetCode,
          status: link.status === "PAID" ? "Paid" : link.status === "EXPIRED" ? "Expired" : link.status === "CANCELLED" ? "Failed" : "Pending",
          date: new Date(link.createdAt).toLocaleDateString(),
          transactionHash: link.transactionHash,
          network: link.network,
        })));
      })
      .catch((reason) => {
        if (active) setDashboardError(reason instanceof Error ? reason.message : "Unable to load merchant records.");
      })
      .finally(() => { if (active) setDashboardLoading(false); });
    return () => { active = false; };
  }, [authenticated]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const response = await fetch("/api/merchant/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to sign in.");
      setAuthenticated(true);
      setLoginPassword("");
    } catch (reason) {
      setLoginError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/merchant/session", { method: "DELETE" });
    setAuthenticated(false);
    setLoginUsername("");
    setLoginPassword("");
  }

  function navigate(href: string) {
    router.push(href);
    setMobileNav(false);
  }

  const heading = active;

  if (authLoading) return <main className="merchant-auth-shell"><div className="merchant-auth-card"><span className="brand-symbol"><i /><i /><i /></span><strong>Checking merchant session</strong><p>Securing your workspace…</p></div></main>;

  if (!authenticated) return <main className="merchant-auth-shell"><form className="merchant-auth-card" onSubmit={signIn}><div className="merchant-auth-brand"><span className="brand-symbol"><i /><i /><i /></span><span>STELLAR<span className="brand-accent">COMMERCE</span></span></div><span className="eyebrow">MERCHANT WORKSPACE</span><h1>Sign in</h1><p>Use your merchant dashboard credentials to manage payment links.</p><label>Username<input autoComplete="username" required value={loginUsername} onChange={(event) => setLoginUsername(event.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} /></label>{loginError && <p className="merchant-auth-error" role="alert">{loginError}</p>}<button className="primary-button" type="submit" disabled={loginBusy}>{loginBusy ? "Signing in…" : "Sign in"} <span>→</span></button></form></main>;

  return <main className={"app-frame " + (desktopSidebarOpen ? "desktop-sidebar-open" : "desktop-sidebar-collapsed")}>
    <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
      <div className="sidebar-top"><Brand /><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">SC</div><div className="workspace-copy"><strong>Merchant workspace</strong><span>Stellar Commerce</span></div></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {nav.map((item) => <button key={item.label} className={"side-link " + (active === item.label ? "active" : "")} onClick={() => navigate(item.href)}>
          <span className="side-icon">{item.icon}</span><span>{item.label}</span>
        </button>)}
      </nav>
      <div className="sidebar-bottom"><div className="network-card"><div className="network-heading"><i /> {networkLabel.toUpperCase()}</div></div></div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation overlay" />}
    <section className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="desktop-sidebar-toggle" onClick={() => setDesktopSidebarOpen((open) => !open)} aria-label={desktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"} aria-expanded={desktopSidebarOpen} title={desktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}><svg viewBox="0 0 24 24" aria-hidden="true">{desktopSidebarOpen ? <path d="M14 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h9M14 4v16M18 8l-4 4 4 4" /> : <path d="M10 4h9a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-9M10 4v16M6 8l4 4-4 4" />}</svg></button><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{heading}</strong></div></div>
        <div className="topbar-actions"><span className="environment-pill"><i /> {networkLabel}</span><button className="merchant-signout" onClick={() => void signOut()}>Sign out</button></div>
      </header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow">STELLAR COMMERCE</div><h1>{heading}</h1><p>{active === "Overview" ? "Your merchant payment activity at a glance." : active === "Payment links" ? "Manage payment requests for your customers." : active === "Transactions" ? "Explore payment records and verification details." : active === "Escrow" ? "Understand programmable fund control on Soroban." : "Connect your product to Stellar Commerce infrastructure."}</p>{active !== "Payment links" && <span className="sample-note">{dashboardLoading ? "Loading merchant records…" : dashboardError ? "Live data unavailable · " + dashboardError : "Live merchant payment-link records"}</span>}</div></div>

        {active === "Overview" && <InfrastructureScene />}

        {active === "Payment links" ? <PaymentLinksPanel /> : active === "Transactions" ? <section className="section-stack">
          <div className="section-intro"><div><span className="eyebrow">PAYMENT LEDGER</span><h2>Payment activity</h2><p>Payment requests and their current backend verification status.</p></div><span className="plain-count">{livePayments.length} records</span></div>
          <div className="panel section-table-panel">
            <div className="panel-heading"><div><span className="eyebrow">TRANSACTION RECORDS</span><h2>All transactions</h2></div></div>
            <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions..." aria-label="Search transactions" /></label><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter transactions"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select></div>
            <div className="table-scroll"><table><thead><tr><th>REFERENCE / CUSTOMER</th><th>ASSET</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th></tr></thead><tbody>{rows.length ? rows.map((payment) => <tr key={payment.id} className="payment-row transaction-select-row" onClick={() => setSelectedPayment(payment)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedPayment(payment); } }} aria-label={"View transaction " + payment.id}><td><div className="customer-cell"><span className="customer-avatar">{payment.customer.slice(0, 1)}</span><span><strong>{payment.id}</strong><small>{payment.customer}</small></span></div></td><td className="date-cell">{payment.asset}</td><td><strong className="amount-cell">{payment.amount} <small>{payment.asset}</small></strong></td><td><Pill status={payment.status} /></td><td className="date-cell">{payment.date}</td></tr>) : <tr><td colSpan={5} className="empty-state">{query || filter !== "All" ? "No matching records." : "No payment records available."}</td></tr>}</tbody></table></div>
            {rows.length > 0 && <div className="table-footer"><span>Showing <strong>{rows.length}</strong> records</span><button onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button></div>}
          </div>
          {selectedPayment && <div className="transaction-detail-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPayment(null); }}>
            <section className="transaction-detail-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title">
              <div className="transaction-detail-header"><div><span className="eyebrow">TRANSACTION EXPLORER</span><h2 id="transaction-detail-title">{selectedPayment.id}</h2><p>Merchant payment record · {selectedPayment.date}</p></div><button className="link-modal-close" onClick={() => setSelectedPayment(null)} aria-label="Close transaction details">×</button></div>
              <div className="transaction-detail-total"><div><span>PAYMENT AMOUNT</span><strong>{selectedPayment.amount} <small>{selectedPayment.asset}</small></strong></div><Pill status={selectedPayment.status}/></div>
              <div className="transaction-detail-grid"><div><span>Payment description</span><strong>{selectedPayment.customer}</strong></div><div><span>Asset</span><strong>{selectedPayment.asset}</strong></div><div><span>Network</span><strong>{selectedPayment.network === "public" ? "Stellar Public" : "Stellar Testnet"}</strong></div><div><span>Verification status</span><strong>{selectedPayment.status}</strong></div><div><span>Stellar transaction hash</span><strong className="transaction-hash-value">{selectedPayment.transactionHash || "Not verified yet"}</strong></div></div>
              <div className="transaction-detail-timeline"><span className="eyebrow">PAYMENT LIFECYCLE</span>
                <div className="detail-timeline-step complete"><i>01</i><div><strong>Payment request created</strong><small>Sample merchant request record.</small></div></div>
                <div className={"detail-timeline-step " + (selectedPayment.status === "Paid" ? "complete" : "current")}><i>02</i><div><strong>Network payment</strong><small>{selectedPayment.status === "Paid" ? "Payment link is marked paid by the backend." : "Awaiting a matching Stellar payment transaction."}</small></div></div>
                <div className={"detail-timeline-step " + (selectedPayment.status === "Paid" ? "complete" : "")}><i>03</i><div><strong>Independent verification</strong><small>{selectedPayment.transactionHash ? "Transaction " + selectedPayment.transactionHash.slice(0, 12) + "… was independently verified by the backend." : "No successful verification is recorded yet."}</small></div></div>
              </div>
              <p className="surface-disclaimer">Payment status is read from the merchant backend. Transaction hashes are available after successful verification.</p>
            </section>
          </div>}
        </section> : active === "Escrow" ? <EscrowWorkspace /> : active === "Developers" ? <DeveloperWorkspace /> : <>
          <section className="metric-grid">
            <article className="metric-card"><div className="metric-top"><span>Total volume</span><b className="metric-icon cyan">↗</b></div><div className="metric-value">{volumeByAsset.length ? volumeByAsset.map(([asset, total]) => <span key={asset}>{formatAmount(total)} <small>{asset}</small></span>) : "—"}</div><div className="metric-foot"><span>Verified paid volume · grouped by asset</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Successful payments</span><b className="metric-icon green">✓</b></div><div className="metric-value">{paidPayments.length}<span> payments</span></div><div className="metric-foot"><span>Backend-verified payments</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Pending payments</span><b className="metric-icon amber">◷</b></div><div className="metric-value">{livePayments.filter((payment) => payment.status === "Pending").length}<span> awaiting</span></div><div className="metric-foot"><span>Open payment requests</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Payment success rate</span><b className="metric-icon violet">％</b></div><div className="metric-value">{paymentSuccessRate === null ? "—" : paymentSuccessRate}<span>{paymentSuccessRate === null ? "" : "%"}</span></div><div className="metric-foot"><span>Paid ÷ paid and failed records</span></div><div className="success-track"><i /></div></article>
          </section>
          <section className="dashboard-grid">
            <div className="panel transactions-panel"><div className="panel-heading transactions-heading"><div><span className="eyebrow">PAYMENT ACTIVITY</span><h2>Recent payment links</h2><p>Latest merchant payment requests.</p></div><button className="subtle-button" onClick={() => navigate("/dashboard/transactions")}>View transactions <span>↗</span></button></div>
              <div className="table-scroll"><table><thead><tr><th>PAYMENT REQUEST</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th></tr></thead><tbody>{livePayments.length ? livePayments.slice(0, 5).map((payment) => <tr key={payment.id} className="payment-row"><td><div className="customer-cell"><span className="customer-avatar">{payment.customer.slice(0, 1)}</span><span><strong>{payment.customer}</strong><small>{payment.id}</small></span></div></td><td><strong className="amount-cell">{payment.amount} <small>{payment.asset}</small></strong></td><td><Pill status={payment.status} /></td><td className="date-cell">{payment.date}</td></tr>) : <tr><td colSpan={4} className="empty-state">{dashboardLoading ? "Loading payment activity…" : "No payment links yet."}</td></tr>}</tbody></table></div>
            </div>
            <aside className="right-column"><div className="panel network-panel"><div className="panel-heading"><div><span className="eyebrow">NETWORK</span><h2>{networkLabel}</h2></div><span className="network-live"><i /> {networkLabel === "Stellar Public" ? "Public" : "Testnet"}</span></div><div className="network-detail"><span>Network</span><strong>{networkLabel}</strong></div><div className="network-note">Payment requests use the network configured for this merchant account.</div></div></aside>
          </section>
        </>}
        <footer className="app-footer"><span>© 2026 STELLAR COMMERCE</span><span>PAYMENTS BUILT ON STELLAR <i>✳</i></span></footer>
      </div>
    </section>
  </main>;
}

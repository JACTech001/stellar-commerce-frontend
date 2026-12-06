"use client";

import { FormEvent, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type PaymentStatus = "Paid" | "Pending" | "Expired" | "Failed";
type Payment = { id: string; customer: string; email: string; amount: string; asset: string; status: PaymentStatus; date: string };

const seed: Payment[] = [
  { id: "pay_8f31a2", customer: "Northstar Studio", email: "accounts@northstar.studio", amount: "2,450.00", asset: "USDC", status: "Paid", date: "Today, 10:42 AM" },
  { id: "pay_71c9d4", customer: "Aster Digital", email: "finance@aster.digital", amount: "840.00", asset: "USDC", status: "Pending", date: "Today, 09:18 AM" },
  { id: "pay_62ab10", customer: "Morrow Goods", email: "hello@morrowgoods.co", amount: "1,200.00", asset: "USDC", status: "Paid", date: "Yesterday, 04:26 PM" },
  { id: "pay_4dc883", customer: "Kite & Co.", email: "ops@kiteand.co", amount: "320.00", asset: "USDC", status: "Expired", date: "Yesterday, 11:05 AM" },
  { id: "pay_39e712", customer: "Fieldwork Labs", email: "billing@fieldwork.dev", amount: "675.00", asset: "USDC", status: "Paid", date: "Dec 04, 02:13 PM" }
];

const nav = [{ label: "Overview", icon: "▦" }, { label: "Payment links", icon: "↗" }, { label: "Transactions", icon: "⇄" }, { label: "Developers", icon: "⌘" }, { label: "Settings", icon: "⚙" }];

function Brand() {
  return <div className="brand"><span className="brand-symbol"><i /><i /><i /></span><span>STELLAR<span className="brand-accent">COMMERCE</span></span></div>;
}
function Pill({ status }: { status: PaymentStatus }) {
  return <span className={"status-pill status-" + status.toLowerCase()}><i />{status}</span>;
}

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  const routeSection = pathname.split("/").filter(Boolean)[1] || "overview";
  const active = ({ overview: "Overview", "payment-links": "Payment links", transactions: "Transactions", developers: "Developers", settings: "Settings" } as Record<string, string>)[routeSection] || "Overview";
  function navigate(label: string) {
    const slug = ({ Overview: "overview", "Payment links": "payment-links", Transactions: "transactions", Developers: "developers", Settings: "settings" } as Record<string, string>)[label] || "overview";
    router.push("/dashboard/" + slug);
    setMobileNav(false);
  }
  const [payments, setPayments] = useState(seed);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [form, setForm] = useState({ title: "", email: "", amount: "", asset: "USDC" });

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3500);
  }
  const rows = useMemo(() => payments.filter((p) =>
    (p.customer + " " + p.email + " " + p.id).toLowerCase().includes(query.toLowerCase()) &&
    (filter === "All" || p.status === filter)
  ), [payments, query, filter]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item: Payment = {
      id: "pay_" + Math.random().toString(16).slice(2, 8),
      customer: form.title,
      email: form.email || "No email supplied",
      amount: Number(form.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      asset: form.asset,
      status: "Pending",
      date: "Just now · Preview"
    };
    setPayments((current) => [item, ...current]);
    setForm({ title: "", email: "", amount: "", asset: "USDC" });
    setModal(false);
    navigate("Payment links");
    notify("Preview record added locally. The live payment API is not connected yet.");
  }

  async function copy(id: string) {
    try { await navigator.clipboard.writeText(id); notify("Payment reference copied."); }
    catch { notify("Clipboard access is unavailable in this browser."); }
  }

  const heading = active;
  const paidCount = payments.filter((p) => p.status === "Paid").length;

  return <main className="app-frame">
    <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
      <div className="sidebar-top"><Brand /><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation">×</button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">N</div><div className="workspace-copy"><strong>Northstar Commerce</strong><span>Merchant workspace</span></div><span className="switcher-chevron">⌄</span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {nav.map((item) => <button key={item.label} className={"side-link " + (active === item.label ? "active" : "")} onClick={() => navigate(item.label)}>
          <span className="side-icon">{item.icon}</span><span>{item.label}</span>{item.label === "Payment links" && <span className="nav-count">{payments.length}</span>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="network-card"><div className="network-heading"><i /> STELLAR TESTNET</div><p>Sandbox environment</p><span className="network-tag">TEST MODE</span></div>
        <button className="profile-button" onClick={() => notify("Merchant profile settings are not connected yet.")}><span className="profile-avatar">AJ</span><span className="profile-info"><strong>Abel John</strong><small>Owner account</small></span><span className="profile-more">···</span></button>
      </div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation overlay" />}
    <section className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation">☰</button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{heading}</strong></div></div>
        <div className="topbar-actions"><span className="environment-pill"><i /> Testnet</span><button className="icon-button" onClick={() => notify("You are all caught up.")} aria-label="Notifications">♧<i /></button><button className="help-button" onClick={() => notify("Developer support will be available with the API launch.")}>Help center ↗</button></div>
      </header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow">TEST WORKSPACE <span>·</span> STELLAR TESTNET</div><h1>{heading}</h1><p>{active === "Overview" ? "A clear view of payment activity across your workspace." : active === "Payment links" ? "Create and manage payment requests for your customers." : active === "Transactions" ? "Inspect payment records and their latest lifecycle status." : active === "Developers" ? "Tools and documentation for integrating Stellar Commerce." : "Configure your workspace environment and preferences."}</p></div>{(active === "Overview" || active === "Payment links") && <button className="primary-button" onClick={() => setModal(true)}><span>＋</span> Create payment link</button>}</div>
        <div className="preview-notice"><span className="notice-icon">i</span><p><strong>Workspace preview.</strong> This dashboard uses sample records. Payment creation, wallet connection and transaction verification are not connected to the live backend.</p><span className="preview-label">DEMO DATA</span></div>

        {active === "Developers" ? <section className="panel alternate-panel"><div className="panel-heading"><div><span className="eyebrow">INTEGRATION</span><h2>Build with Stellar Commerce</h2><p>Connect your application to payment infrastructure APIs.</p></div><span className="coming-badge">API IN DEVELOPMENT</span></div><div className="developer-grid">
          {["API reference", "Quickstart", "Webhook events"].map((title, index) => <article key={title}><span className="dev-icon">{["⌘", "⚡", "⌁"][index]}</span><h3>{title}</h3><p>{["Explore payment-link, verification and webhook endpoints as they become available.", "Learn how to create a payment request and verify settlement server-side.", "Receive payment lifecycle events in your own application."][index]}</p><button onClick={() => notify(title + " is not published yet.")}>Explore ↗</button></article>)}
        </div></section> : active === "Settings" ? <section className="panel alternate-panel"><div className="panel-heading"><div><span className="eyebrow">WORKSPACE CONFIGURATION</span><h2>Workspace settings</h2><p>Manage the payment environment and business details.</p></div></div>
          <div className="settings-row"><div><strong>Network environment</strong><small>Network used for payment requests and transaction lookups.</small></div><span className="setting-value">Stellar Testnet　⌄</span></div>
          <div className="settings-row"><div><strong>Default settlement asset</strong><small>Asset displayed as the default option at checkout.</small></div><span className="setting-value">USDC　⌄</span></div>
          <div className="settings-row"><div><strong>Business profile</strong><small>Merchant name and contact information.</small></div><button onClick={() => notify("Business profile editing is not connected yet.")}>Edit profile ↗</button></div>
          <p className="settings-footnote">These settings are illustrative and are not yet persisted to a merchant account.</p>
        </section> : active === "Payment links" ? <section className="section-stack">
          <div className="section-intro"><div><span className="eyebrow">LINK MANAGEMENT</span><h2>Your payment links</h2><p>Review requests you've prepared and their current preview status.</p></div><div className="section-actions"><span className="count-chip">{payments.length} total</span><button className="primary-button" onClick={() => setModal(true)}>＋ Create payment link</button></div></div>
          <div className="section-stat-grid"><article className="section-stat"><span>All links</span><strong>{payments.length}</strong><small>Sample workspace records</small></article><article className="section-stat"><span>Awaiting payment</span><strong>{payments.filter((p) => p.status === "Pending").length}</strong><small>Pending preview links</small></article><article className="section-stat"><span>Completed</span><strong>{payments.filter((p) => p.status === "Paid").length}</strong><small>Not chain-verified</small></article></div>
          <div className="panel section-table-panel"><div className="panel-heading"><div><span className="eyebrow">PAYMENT REQUESTS</span><h2>All payment links</h2><p>Search and review payment requests in this workspace.</p></div></div>
            <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search links..." aria-label="Search payment links" /></label><select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter links"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select></div>
            <div className="table-scroll"><table><thead><tr><th>DESCRIPTION / REFERENCE</th><th>AMOUNT</th><th>STATUS</th><th>CREATED</th><th /></tr></thead><tbody>{rows.length ? rows.map((p) => <tr key={p.id} className="payment-row" onClick={() => setSelectedPayment(p)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelectedPayment(p); }}><td><div className="customer-cell"><span className="customer-avatar">↗</span><span><strong>{p.customer}</strong><small>{p.id}</small></span></div></td><td><strong className="amount-cell">{p.amount} <small>{p.asset}</small></strong></td><td><Pill status={p.status} /></td><td className="date-cell">{p.date}</td><td><button className="row-more" onClick={(event) => { event.stopPropagation(); setSelectedPayment(p); }} aria-label={"View " + p.id}>···</button></td></tr>) : <tr><td colSpan={5} className="empty-state">No payment links match your search.</td></tr>}</tbody></table></div>
            <div className="table-footer"><span>Showing <strong>{rows.length}</strong> of {payments.length} preview links</span><button onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button></div>
          </div>
          <div className="section-footnote">Payment links are currently local preview records. Publishing shareable links and merchant authentication are not connected.</div>
        </section> : active === "Transactions" ? <section className="section-stack">
          <div className="section-intro"><div><span className="eyebrow">PAYMENT LEDGER</span><h2>Transaction history</h2><p>Review payment activity and inspect each recorded status.</p></div><span className="count-chip">{payments.length} records</span></div>
          <div className="section-stat-grid"><article className="section-stat"><span>Successful</span><strong>{payments.filter((p) => p.status === "Paid").length}</strong><small>Illustrative records only</small></article><article className="section-stat"><span>Pending</span><strong>{payments.filter((p) => p.status === "Pending").length}</strong><small>Awaiting confirmation</small></article><article className="section-stat"><span>Needs review</span><strong>{payments.filter((p) => p.status === "Failed" || p.status === "Expired").length}</strong><small>Expired or failed previews</small></article></div>
          <div className="panel section-table-panel"><div className="panel-heading"><div><span className="eyebrow">TRANSACTION RECORDS</span><h2>All transactions</h2><p>On-chain hashes will appear here after independent verification is connected.</p></div></div>
            <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search transactions..." aria-label="Search transactions" /></label><select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter transactions"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select></div>
            <div className="table-scroll"><table><thead><tr><th>REFERENCE / CUSTOMER</th><th>ASSET</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th /></tr></thead><tbody>{rows.length ? rows.map((p) => <tr key={p.id} className="payment-row" onClick={() => setSelectedPayment(p)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelectedPayment(p); }}><td><div className="customer-cell"><span className="customer-avatar">{p.customer.slice(0, 1)}</span><span><strong>{p.id}</strong><small>{p.customer}</small></span></div></td><td className="date-cell">{p.asset}</td><td><strong className="amount-cell">{p.amount}</strong></td><td><Pill status={p.status} /></td><td className="date-cell">{p.date}</td><td><button className="row-more" onClick={(event) => { event.stopPropagation(); setSelectedPayment(p); }} aria-label={"View " + p.id}>···</button></td></tr>) : <tr><td colSpan={6} className="empty-state">No transactions match your search.</td></tr>}</tbody></table></div>
            <div className="table-footer"><span>Showing <strong>{rows.length}</strong> of {payments.length} preview records</span><button onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button></div>
          </div>
          <div className="section-footnote">These records are demo data. A displayed “Paid” status is not proof of a successful Stellar ledger transaction.</div>
        </section> : <>
          <section className="metric-grid">
            <article className="metric-card"><div className="metric-top"><span>Total volume</span><b className="metric-icon cyan">↗</b></div><div className="metric-value">$12,845<span>.00</span></div><div className="metric-foot"><strong className="trend-up">↗ 12.8%</strong><span>vs. previous 30 days</span></div><div className="metric-spark"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Successful payments</span><b className="metric-icon green">✓</b></div><div className="metric-value">{paidCount + 124}<span> payments</span></div><div className="metric-foot"><strong className="trend-up">↗ 8.4%</strong><span>vs. previous 30 days</span></div><div className="metric-spark green-spark"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Pending payments</span><b className="metric-icon amber">◷</b></div><div className="metric-value">{payments.filter((p) => p.status === "Pending").length + 3}<span> awaiting</span></div><div className="metric-foot"><strong className="metric-neutral">Needs attention</strong><span>Open requests</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Payment success rate</span><b className="metric-icon violet">％</b></div><div className="metric-value">96<span>.8%</span></div><div className="metric-foot"><strong className="trend-up">↗ 2.1%</strong><span>vs. previous 30 days</span></div><div className="success-track"><i /></div></article>
          </section>
          <section className="dashboard-grid">
            <div className="panel transactions-panel"><div className="panel-heading transactions-heading"><div><span className="eyebrow">PAYMENT ACTIVITY</span><h2>{active === "Transactions" ? "All transactions" : active === "Payment links" ? "Payment links" : "Recent payments"}</h2><p>Track payment requests and their latest status.</p></div><button className="subtle-button" onClick={() => { navigate("Transactions"); setFilter("All"); }}>View all <span>↗</span></button></div>
              <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search payments..." aria-label="Search payments" /></label><select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter payments"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select></div>
              <div className="table-scroll"><table><thead><tr><th>PAYMENT / CUSTOMER</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th><th /></tr></thead><tbody>
                {rows.length ? rows.map((p) => <tr key={p.id} className="payment-row" onClick={() => setSelectedPayment(p)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelectedPayment(p); }}><td><div className="customer-cell"><span className="customer-avatar">{p.customer.slice(0, 1)}</span><span><strong>{p.customer}</strong><small>{p.id}</small></span></div></td><td><strong className="amount-cell">{p.amount} <small>{p.asset}</small></strong></td><td><Pill status={p.status} /></td><td className="date-cell">{p.date}</td><td><button className="row-more" onClick={(event) => { event.stopPropagation(); setSelectedPayment(p); }} aria-label={"View " + p.id}>···</button></td></tr>) : <tr><td colSpan={5} className="empty-state">No payments match your search.</td></tr>}
              </tbody></table></div>
              <div className="table-footer"><span>Showing <strong>{rows.length}</strong> of {payments.length} preview records</span><button onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button></div>
            </div>
            <aside className="right-column">
              <div className="panel quick-panel"><div className="panel-heading"><div><span className="eyebrow">QUICK ACTION</span><h2>Collect a payment</h2></div><span className="quick-icon">↗</span></div><p>Create a shareable payment request for a customer. They can pay from a Stellar-compatible wallet.</p><button className="wide-primary" onClick={() => setModal(true)}>Create payment link <span>→</span></button><a className="checkout-preview-link" href="/checkout/demo-payment">Preview customer checkout ↗</a><div className="quick-meta"><span>SUPPORTED ASSET</span><strong>USDC · TESTNET</strong></div></div>
              <div className="panel network-panel"><div className="panel-heading"><div><span className="eyebrow">NETWORK</span><h2>Stellar Testnet</h2></div><span className="network-live"><i /> Sandbox</span></div><div className="network-detail"><span>Network status</span><strong><i /> Not connected</strong></div><div className="network-detail"><span>Payment verification</span><strong className="text-pending">Not enabled</strong></div><div className="network-detail"><span>Escrow contracts</span><strong className="text-pending">In development</strong></div><div className="network-note">Live network data will appear here after backend integration.</div></div>
            </aside>
          </section>
        </>}
        <footer className="app-footer"><span>© 2026 STELLAR COMMERCE</span><span>PAYMENTS BUILT ON STELLAR <i>✳</i></span><span>Infrastructure preview · Testnet</span></footer>
      </div>
    </section>

    {selectedPayment && <><button className="drawer-backdrop" onClick={() => setSelectedPayment(null)} aria-label="Close transaction details" /><aside className="transaction-drawer" role="dialog" aria-modal="true" aria-labelledby="transaction-title">
      <div className="drawer-header"><div><span className="eyebrow">TRANSACTION DETAILS</span><h2 id="transaction-title">Payment activity</h2></div><button className="modal-close" onClick={() => setSelectedPayment(null)} aria-label="Close transaction details">×</button></div>
      <div className="drawer-amount"><span>PAYMENT AMOUNT</span><strong>{selectedPayment.amount} <small>{selectedPayment.asset}</small></strong><Pill status={selectedPayment.status} /></div>
      <div className="drawer-section"><span className="eyebrow">CUSTOMER</span><strong>{selectedPayment.customer}</strong><small>{selectedPayment.email}</small></div>
      <div className="drawer-section"><span className="eyebrow">PAYMENT REFERENCE</span><div className="drawer-reference"><code>{selectedPayment.id}</code><button onClick={() => copy(selectedPayment.id)}>Copy</button></div></div>
      <div className="drawer-section"><span className="eyebrow">PAYMENT LIFECYCLE</span><div className="lifecycle"><div className="lifecycle-step complete"><i>✓</i><span><strong>Payment request created</strong><small>{selectedPayment.date}</small></span></div><div className={"lifecycle-step " + (selectedPayment.status === "Paid" ? "complete" : "current")}><i>{selectedPayment.status === "Paid" ? "✓" : "·"}</i><span><strong>{selectedPayment.status === "Paid" ? "Payment confirmed" : "Awaiting payment"}</strong><small>{selectedPayment.status === "Paid" ? "Demo status · not independently verified" : "No on-chain confirmation recorded"}</small></span></div><div className="lifecycle-step"><i>3</i><span><strong>Merchant webhook</strong><small>Delivery integration not enabled</small></span></div></div></div>
      <div className="drawer-warning"><strong>Preview transaction</strong><p>This is sample dashboard data. The status shown here is illustrative and is not proof of a Stellar ledger payment. Transaction hash and explorer details will appear after backend verification is implemented.</p></div>
      <div className="drawer-actions"><button className="cancel-button" onClick={() => setSelectedPayment(null)}>Close</button></div>
    </aside></>}
    {modal && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}><section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
      <div className="modal-top"><div><span className="eyebrow">NEW PAYMENT REQUEST</span><h2 id="create-title">Create payment link</h2><p>Set the amount and customer details for this request.</p></div><button className="modal-close" onClick={() => setModal(false)} aria-label="Close">×</button></div>
      <form onSubmit={submit}><label className="field-label">PAYMENT DESCRIPTION<input required maxLength={80} placeholder="e.g. Website development" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label className="field-label">CUSTOMER EMAIL <span>OPTIONAL</span><input type="email" placeholder="customer@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <div className="form-row"><label className="field-label">AMOUNT<input required type="number" min="0.0000001" step="any" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label><label className="field-label">ASSET<select value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })}><option>USDC</option><option>XLM</option></select></label></div>
        <div className="modal-disclaimer"><span>ⓘ</span><p>This adds a local preview record only. No payment link is published and no Stellar transaction is initiated.</p></div>
        <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="primary-button">Create preview link <span>→</span></button></div>
      </form>
    </section></div>}
    {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
  </main>;
}

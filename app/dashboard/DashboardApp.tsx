"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type PaymentStatus = "Paid" | "Pending" | "Expired" | "Failed";
type Payment = { id: string; customer: string; email: string; amount: string; asset: string; status: PaymentStatus; date: string };

const payments: Payment[] = [];
const nav = [
  { label: "Overview", icon: "▦", href: "/dashboard/overview" },
  { label: "Payment links", icon: "↗", href: "/dashboard/payment-links" },
  { label: "Transactions", icon: "⇄", href: "/dashboard/transactions" },
];

function Brand() {
  return <div className="brand"><span className="brand-symbol"><i /><i /><i /></span><span>STELLAR<span className="brand-accent">COMMERCE</span></span></div>;
}
function Pill({ status }: { status: PaymentStatus }) {
  return <span className={"status-pill status-" + status.toLowerCase()}><i />{status}</span>;
}

export default function DashboardApp() {
  const router = useRouter();
  const pathname = usePathname();
  const routeSection = pathname.split("/").filter(Boolean)[1] || "overview";
  const active = ({ overview: "Overview", "payment-links": "Payment links", transactions: "Transactions" } as Record<string, string>)[routeSection] || "Overview";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [mobileNav, setMobileNav] = useState(false);
  const rows = useMemo(() => payments.filter((payment) =>
    (payment.customer + " " + payment.email + " " + payment.id).toLowerCase().includes(query.toLowerCase()) &&
    (filter === "All" || payment.status === filter)
  ), [query, filter]);

  function navigate(href: string) {
    router.push(href);
    setMobileNav(false);
  }

  const heading = active;

  return <main className="app-frame">
    <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
      <div className="sidebar-top"><Brand /><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation">×</button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">SC</div><div className="workspace-copy"><strong>Merchant workspace</strong><span>Stellar Commerce</span></div></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {nav.map((item) => <button key={item.label} className={"side-link " + (active === item.label ? "active" : "")} onClick={() => navigate(item.href)}>
          <span className="side-icon">{item.icon}</span><span>{item.label}</span>
        </button>)}
      </nav>
      <div className="sidebar-bottom"><div className="network-card"><div className="network-heading"><i /> STELLAR TESTNET</div></div></div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation overlay" />}
    <section className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation">☰</button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{heading}</strong></div></div>
        <div className="topbar-actions"><span className="environment-pill"><i /> Stellar Testnet</span></div>
      </header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow">STELLAR COMMERCE</div><h1>{heading}</h1><p>{active === "Overview" ? "Your merchant payment activity at a glance." : active === "Payment links" ? "Manage payment requests for your customers." : "Review payment activity and transaction records."}</p></div></div>

        {active === "Payment links" || active === "Transactions" ? <section className="section-stack">
          <div className="section-intro"><div><span className="eyebrow">{active === "Payment links" ? "LINK MANAGEMENT" : "PAYMENT LEDGER"}</span><h2>{active === "Payment links" ? "Your payment links" : "Transaction history"}</h2><p>{active === "Payment links" ? "Manage payment requests for your customers." : "Review payment activity and transaction records."}</p></div><span className="count-chip">0 {active === "Payment links" ? "links" : "records"}</span></div>
          <div className="panel section-table-panel">
            <div className="panel-heading"><div><span className="eyebrow">{active === "Payment links" ? "PAYMENT REQUESTS" : "TRANSACTION RECORDS"}</span><h2>{active === "Payment links" ? "All payment links" : "All transactions"}</h2></div></div>
            <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={active === "Payment links" ? "Search payment links..." : "Search transactions..."} aria-label={active === "Payment links" ? "Search payment links" : "Search transactions"} /></label><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter records"><option>All</option><option>Paid</option><option>Pending</option><option>Expired</option><option>Failed</option></select></div>
            <div className="table-scroll"><table><thead><tr>{active === "Payment links" ? <><th>DESCRIPTION / REFERENCE</th><th>AMOUNT</th><th>STATUS</th><th>CREATED</th></> : <><th>REFERENCE / CUSTOMER</th><th>ASSET</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th></>}</tr></thead><tbody>{rows.length ? rows.map((payment) => <tr key={payment.id} className="payment-row"><td><div className="customer-cell"><span className="customer-avatar">{payment.customer.slice(0, 1)}</span><span><strong>{active === "Payment links" ? payment.customer : payment.id}</strong><small>{active === "Payment links" ? payment.id : payment.customer}</small></span></div></td>{active === "Transactions" && <td className="date-cell">{payment.asset}</td>}<td><strong className="amount-cell">{payment.amount} <small>{payment.asset}</small></strong></td><td><Pill status={payment.status} /></td><td className="date-cell">{payment.date}</td></tr>) : <tr><td colSpan={active === "Payment links" ? 4 : 5} className="empty-state">{query || filter !== "All" ? "No matching records." : active === "Payment links" ? "No payment links yet." : "No transactions yet."}</td></tr>}</tbody></table></div>
            {rows.length > 0 && <div className="table-footer"><span>Showing <strong>{rows.length}</strong> records</span><button onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button></div>}
          </div>
        </section> : <>
          <section className="metric-grid">
            <article className="metric-card"><div className="metric-top"><span>Total volume</span><b className="metric-icon cyan">↗</b></div><div className="metric-value">$0<span>.00</span></div><div className="metric-foot"><span>USDC settled</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Successful payments</span><b className="metric-icon green">✓</b></div><div className="metric-value">0<span> payments</span></div><div className="metric-foot"><span>Settled transactions</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Pending payments</span><b className="metric-icon amber">◷</b></div><div className="metric-value">0<span> awaiting</span></div><div className="metric-foot"><span>Open requests</span></div><div className="metric-bottom-line"><i /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Payment success rate</span><b className="metric-icon violet">％</b></div><div className="metric-value">—</div><div className="metric-foot"><span>No payment history</span></div><div className="success-track"><i /></div></article>
          </section>
          <section className="dashboard-grid">
            <div className="panel transactions-panel"><div className="panel-heading transactions-heading"><div><span className="eyebrow">PAYMENT ACTIVITY</span><h2>Recent payments</h2><p>Your latest payment activity.</p></div><button className="subtle-button" onClick={() => navigate("/dashboard/transactions")}>View transactions <span>↗</span></button></div>
              <div className="table-scroll"><table><thead><tr><th>PAYMENT / CUSTOMER</th><th>AMOUNT</th><th>STATUS</th><th>DATE</th></tr></thead><tbody><tr><td colSpan={4} className="empty-state">Your payment activity will appear here.</td></tr></tbody></table></div>
            </div>
            <aside className="right-column"><div className="panel network-panel"><div className="panel-heading"><div><span className="eyebrow">NETWORK</span><h2>Stellar Testnet</h2></div><span className="network-live"><i /> Testnet</span></div><div className="network-detail"><span>Network</span><strong>Stellar Testnet</strong></div></div></aside>
          </section>
        </>}
        <footer className="app-footer"><span>© 2026 STELLAR COMMERCE</span><span>PAYMENTS BUILT ON STELLAR <i>✳</i></span></footer>
      </div>
    </section>
  </main>;
}

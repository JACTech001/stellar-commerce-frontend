"use client";

import { useState } from "react";

const lifecycle = [
  { title: "Funding initiated", detail: "A depositor transfers the supported asset to the escrow contract.", state: "01" },
  { title: "Conditions evaluated", detail: "The contract checks its configured release or refund conditions.", state: "02" },
  { title: "Authorized outcome", detail: "The contract permits the appropriate release or refund transition.", state: "03" },
];

export function EscrowWorkspace() {
  const [active, setActive] = useState<"release" | "refund">("release");

  return (
    <section className="surface-stack">
      <div className="surface-intro">
        <div><span className="eyebrow">SOROBAN · PROGRAMMABLE PAYMENTS</span><h2>Escrow workspace</h2><p>Explore the lifecycle for funds held under programmable contract conditions.</p></div>
        <span className="surface-state">CONCEPT PREVIEW</span>
      </div>
      <div className="escrow-feature">
        <div className="escrow-feature-copy">
          <span className="eyebrow">PROGRAMMABLE VALUE CONTROL</span>
          <h3>Funds move when<br /><em>conditions are met.</em></h3>
          <p>Escrow is a separate contract-governed flow alongside direct payments. The interface describes the intended lifecycle; contract funding and execution are not enabled in this preview.</p>
          <div className="escrow-feature-meta"><span>NETWORK <b>Stellar · Soroban</b></span><span>CONTRACT <b>Not deployed</b></span></div>
        </div>
        <div className="escrow-vault" aria-label="Conceptual escrow vault visualization">
          <div className="vault-orbit orbit-one" /><div className="vault-orbit orbit-two" />
          <div className="vault-core"><span>SC</span><b>ESCROW</b><small>CONTRACT CONTROL</small></div>
          <i className="vault-signal signal-one" /><i className="vault-signal signal-two" /><i className="vault-signal signal-three" />
        </div>
      </div>
      <div className="escrow-flow">
        <div className="surface-section-heading"><div><span className="eyebrow">CONTRACT LIFECYCLE</span><h3>From funding to outcome</h3></div><span>THREE STAGES</span></div>
        <div className="escrow-steps">{lifecycle.map((item) => <article className="escrow-step" key={item.state}><span>{item.state}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div></article>)}</div>
      </div>
      <div className="escrow-outcomes">
        <div className="surface-section-heading"><div><span className="eyebrow">PROGRAMMABLE OUTCOMES</span><h3>Release or refund</h3></div></div>
        <div className="outcome-tabs" role="tablist" aria-label="Escrow outcomes">
          <button role="tab" aria-selected={active === "release"} className={active === "release" ? "selected" : ""} onClick={() => setActive("release")}>Release funds</button>
          <button role="tab" aria-selected={active === "refund"} className={active === "refund" ? "selected" : ""} onClick={() => setActive("refund")}>Refund funds</button>
        </div>
        <div className="outcome-detail" role="tabpanel">
          <span className="outcome-symbol">{active === "release" ? "↗" : "↶"}</span>
          <div><strong>{active === "release" ? "Release to beneficiary" : "Return to depositor"}</strong><p>{active === "release" ? "When the configured approval or completion condition is satisfied, the contract can authorize the escrowed amount to move to its beneficiary." : "When a configured refund condition is satisfied, the contract can authorize the escrowed amount to return to its depositor."}</p></div>
          <span className="surface-state">NOT EXECUTABLE</span>
        </div>
      </div>
      <p className="surface-disclaimer">No funds are currently held by this interface. The Soroban contract lifecycle, token custody, release and refund execution must be implemented and tested before these actions become available.</p>
    </section>
  );
}

export function DeveloperWorkspace() {
  const [tab, setTab] = useState<"curl" | "javascript">("curl");
  const snippet = tab === "curl"
    ? [
        "curl https://api.stellar-commerce.example/api/v1/payment-links \\",
        '  -H "Authorization: Bearer YOUR_API_KEY" \\',
        '  -H "Content-Type: application/json" \\',
        '  -d \'{"amount":"25.00","assetCode":"USDC"}\'',
      ].join("\n")
    : [
        'const response = await fetch("/api/v1/payment-links", {',
        '  method: "POST",',
        '  headers: { Authorization: "Bearer YOUR_API_KEY", "Content-Type": "application/json" },',
        '  body: JSON.stringify({ amount: "25.00", assetCode: "USDC" }),',
        '});',
      ].join("\n");

  return (
    <section className="surface-stack">
      <div className="surface-intro">
        <div><span className="eyebrow">BUILD ON STELLAR COMMERCE</span><h2>Developer infrastructure</h2><p>Integration surfaces for payment requests, verification and merchant notifications.</p></div>
        <span className="surface-state">FOUNDATION PREVIEW</span>
      </div>
      <div className="developer-hero">
        <div><span className="eyebrow">ONE API · STELLAR SETTLEMENT</span><h3>Integrate payments<br /><em>into your product.</em></h3><p>Build around payment links and server-verified transaction outcomes using a consistent API contract.</p></div>
        <div className="developer-hero-mark"><span>API</span><i /><i /><i /><b>SC / 01</b></div>
      </div>
      <div className="developer-resource-grid">
        <article><span className="resource-index">01 / API</span><h3>Payment API</h3><p>Create and retrieve payment links, then request server-side verification against the Stellar network.</p><span className="resource-status">API FOUNDATION</span></article>
        <article><span className="resource-index">02 / EVENTS</span><h3>Webhooks</h3><p>Receive payment lifecycle notifications in your application after backend event delivery is implemented.</p><span className="resource-status">INTEGRATION SURFACE</span></article>
        <article><span className="resource-index">03 / LIBRARIES</span><h3>SDKs</h3><p>Use the documented HTTP contract as the integration baseline. Official SDK packages are not published yet.</p><span className="resource-status">PLANNED</span></article>
      </div>
      <div className="developer-code-panel">
        <div className="surface-section-heading"><div><span className="eyebrow">QUICKSTART</span><h3>Create a payment link</h3></div><span>ILLUSTRATIVE REQUEST</span></div>
        <div className="code-tabs" role="tablist" aria-label="Code language">
          <button role="tab" aria-selected={tab === "curl"} className={tab === "curl" ? "selected" : ""} onClick={() => setTab("curl")}>cURL</button>
          <button role="tab" aria-selected={tab === "javascript"} className={tab === "javascript" ? "selected" : ""} onClick={() => setTab("javascript")}>JavaScript</button>
        </div>
        <pre><code>{snippet}</code></pre>
        <p className="surface-disclaimer">Example only. Replace the placeholder host and credential with the deployed API details when merchant authentication and API key issuance are available. Never place secret credentials in browser code.</p>
      </div>
      <div className="developer-connection-row"><div><span className="eyebrow">API CREDENTIALS</span><strong>No API keys issued</strong><p>Credential creation and rotation are not available yet.</p></div><span className="surface-state">NOT CONNECTED</span></div>
    </section>
  );
}

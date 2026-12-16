"use client";

import Link from "next/link";

const stages = [
  { number: "01", title: "Merchant", detail: "Creates a request", kind: "merchant" },
  { number: "02", title: "Payment link", detail: "Secure request URL", kind: "link" },
  { number: "03", title: "Customer checkout", detail: "Selects Stellar asset", kind: "checkout" },
  { number: "04", title: "Stellar network", detail: "On-chain transfer", kind: "stellar" },
  { number: "05", title: "Verification", detail: "Backend checks ledger", kind: "verify" },
  { number: "06", title: "Notification", detail: "Webhook delivery planned", kind: "webhook" },
];

export default function InfrastructureScene() {
  return (
    <section className="infrastructure-hero" aria-labelledby="infrastructure-title">
      <div className="infrastructure-copy">
        <span className="infrastructure-kicker"><i /> PAYMENT INFRASTRUCTURE · STELLAR</span>
        <h2 id="infrastructure-title">Payments in motion.<br /><em>Verified on-chain.</em></h2>
        <p>
          From a merchant payment request to a verified Stellar settlement.
          A connected flow for payment links, checkout and backend transaction
          verification, with merchant webhooks planned as a next integration.
        </p>
        <div className="infrastructure-actions">
          <Link href="/dashboard/payment-links" className="infrastructure-primary">Create a payment link <span>↗</span></Link>
          <Link href="/dashboard/transactions" className="infrastructure-secondary">Explore transactions</Link>
        </div>
        <div className="infrastructure-proof">
          <span><b>REQUEST</b> MERCHANT INITIATED</span>
          <span><b>SETTLEMENT</b> STELLAR LEDGER</span>
          <span><b>CONFIRMATION</b> SERVER VERIFIED</span>
        </div>
      </div>

      <div className="infrastructure-visual" aria-label="Schematic payment infrastructure flow from merchant request through customer checkout and Stellar ledger verification to merchant webhook notification">
        <div className="infra-visual-caption"><span>PAYMENT LIFECYCLE</span><b>REQUEST → SETTLEMENT → CONFIRMATION</b></div>
        <div className="infra-flow-scene">
          <div className="infra-flow-track" aria-hidden="true"><span /><span /><span /><span /><span /></div>
          <div className="infra-flow-grid" aria-hidden="true" />
          <div className="infra-flow-nodes">
            {stages.map((stage) => (
              <div className={"infra-flow-node infra-" + stage.kind} key={stage.number}>
                <span className="infra-node-index">{stage.number}</span>
                <span className="infra-node-symbol" aria-hidden="true">
                  {stage.kind === "merchant" ? "M" : stage.kind === "link" ? "↗" : stage.kind === "checkout" ? "▤" : stage.kind === "stellar" ? "✳" : stage.kind === "verify" ? "✓" : "⇢"}
                </span>
                <strong>{stage.title}</strong>
                <small>{stage.detail}</small>
              </div>
            ))}
          </div>
          <div className="infra-ledger-base" aria-hidden="true"><span>STELLAR LEDGER</span><i /><i /><i /><i /><i /></div>
          <div className="infra-escrow-branch">
            <span className="infra-escrow-line" />
            <span className="infra-escrow-chip">SOROBAN ESCROW</span>
            <small>Programmable hold · release · refund</small>
          </div>
        </div>
        <div className="infra-visual-footer"><span>END-TO-END PAYMENT FLOW</span><span>SC / FLOW 001</span></div>
      </div>
    </section>
  );
}

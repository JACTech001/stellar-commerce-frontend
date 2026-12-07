"use client";

import Link from "next/link";

export default function InfrastructureScene() {
  return (
    <section className="infrastructure-hero" aria-labelledby="infrastructure-title">
      <div className="infrastructure-copy">
        <span className="infrastructure-kicker"><i /> PAYMENT INFRASTRUCTURE · STELLAR</span>
        <h2 id="infrastructure-title">Move value.<br /><em>Without boundaries.</em></h2>
        <p>
          One connected layer for payment requests, on-network settlement and
          programmable escrow—built around the Stellar network.
        </p>
        <div className="infrastructure-actions">
          <Link href="/dashboard/payment-links" className="infrastructure-primary">Create a payment link <span>↗</span></Link>
          <Link href="/dashboard/transactions" className="infrastructure-secondary">Explore transactions</Link>
        </div>
        <div className="infrastructure-proof">
          <span><b>01</b> PAYMENT REQUESTS</span>
          <span><b>02</b> NETWORK SETTLEMENT</span>
          <span><b>03</b> VERIFIED ACTIVITY</span>
        </div>
      </div>

      <div className="infrastructure-visual" role="img" aria-label="Abstract three-dimensional Stellar payment network visualization">
        <div className="infra-visual-caption"><span>NETWORK LAYER</span><b>STELLAR / GLOBAL</b></div>
        <div className="infra-space">
          <div className="infra-grid" />
          <div className="infra-orbit infra-orbit-a"><i /><i /><i /></div>
          <div className="infra-orbit infra-orbit-b"><i /><i /></div>
          <div className="infra-orbit infra-orbit-c" />
          <div className="infra-core">
            <div className="infra-core-inner"><span>SC</span><small>VALUE<br />LAYER</small></div>
          </div>
          <div className="infra-node infra-node-one"><i /><span>PAYMENT<br />REQUEST</span></div>
          <div className="infra-node infra-node-two"><i /><span>STELLAR<br />NETWORK</span></div>
          <div className="infra-node infra-node-three"><i /><span>SETTLEMENT<br />VERIFICATION</span></div>
          <div className="infra-signal infra-signal-one" />
          <div className="infra-signal infra-signal-two" />
        </div>
        <div className="infra-visual-footer"><span>CONNECTED INFRASTRUCTURE</span><span>01 — 03</span></div>
      </div>
    </section>
  );
}

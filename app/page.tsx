const capabilities = [
  {
    number: "01",
    title: "Payment links",
    label: "IN DEVELOPMENT",
    description: "A simple way for businesses to request Stellar payments through shareable checkout links.",
    detail: "Create · Share · Receive",
  },
  {
    number: "02",
    title: "On-chain verification",
    label: "DESIGNED",
    description: "A backend-led verification layer that checks transaction details against the selected Stellar network.",
    detail: "Inspect · Verify · Reconcile",
  },
  {
    number: "03",
    title: "Programmable escrow",
    label: "CONTRACT FOUNDATION",
    description: "Soroban smart-contract foundations for conditional fund holding and settlement workflows.",
    detail: "Fund · Confirm · Release",
  },
];

type BackendStatus = {
  status?: string;
  service?: string;
  network?: string;
  timestamp?: string;
};

async function getBackendStatus(): Promise<BackendStatus | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) return null;

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return (await response.json()) as BackendStatus;
  } catch {
    return null;
  }
}

function ArrowUpRight() {
  return <span aria-hidden="true" className="arrow">↗</span>;
}

export default async function Home() {
  const backend = await getBackendStatus();
  const backendOnline = backend?.status === "ok";

  return (
    <main>
      <div className="announcement">
        <span className="announcement-pulse" />
        <span>BUILDING THE NEXT LAYER OF COMMERCE ON STELLAR</span>
        <a href="https://github.com/JACTech001/stellar-commerce-frontend">View the project <ArrowUpRight /></a>
      </div>

      <div className="site-shell">
        <nav className="nav" aria-label="Main navigation">
          <a className="brand" href="/" aria-label="Stellar Commerce home">
            <span className="brand-mark"><span /><span /><span /></span>
            <span className="brand-name">STELLAR<span>COMMERCE</span></span>
          </a>
          <div className="nav-links">
            <a href="#platform">Platform</a>
            <a href="#architecture">Architecture</a>
            <a href="#status">Network status</a>
          </div>
          <a className="nav-cta" href="https://github.com/JACTech001">GitHub <ArrowUpRight /></a>
        </nav>

        <section className="hero">
          <div className="hero-copy">
            <div className="kicker"><span className="kicker-line" /> PAYMENT INFRASTRUCTURE FOR THE OPEN ECONOMY</div>
            <h1>Commerce moves<br />at the <em>speed of Stellar.</em></h1>
            <p className="hero-description">
              A developer-first foundation for payment links, transaction verification
              and programmable escrow — bringing practical commerce flows to the Stellar ecosystem.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#platform">Explore the platform <ArrowUpRight /></a>
              <a className="button button-quiet" href="https://developers.stellar.org/">Stellar documentation <ArrowUpRight /></a>
            </div>
            <div className="hero-meta">
              <span className="meta-check">✓</span>
              <span>OPEN DEVELOPMENT</span><i />
              <span>STELLAR TESTNET</span><i />
              <span>BUILT IN PUBLIC</span>
            </div>
          </div>

          <div className="visual-wrap" aria-label="Illustration of the Stellar Commerce payment infrastructure">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="visual-glow" />
            <div className="visual-core">
              <div className="core-symbol"><span /><span /><span /></div>
              <div className="core-name">STELLAR<span>COMMERCE</span></div>
              <div className="core-caption">COMMERCE INFRASTRUCTURE</div>
            </div>
            <div className="float-card float-top">
              <span className="float-icon icon-link">↗</span>
              <span><b>Payment links</b><small>Simple payment requests</small></span>
              <span className="float-state">01</span>
            </div>
            <div className="float-card float-right">
              <span className="float-icon icon-verify">✓</span>
              <span><b>Verification</b><small>Network-aware checks</small></span>
              <span className="float-state">02</span>
            </div>
            <div className="float-card float-bottom">
              <span className="float-icon icon-escrow">◇</span>
              <span><b>Programmable escrow</b><small>Soroban contract layer</small></span>
              <span className="float-state">03</span>
            </div>
            <div className="visual-label">ONE FOUNDATION. CONNECTED COMMERCE.</div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Technology stack">
          <span className="trust-label">THE STACK</span>
          <div className="stack-item"><b className="stack-stellar">✳</b> STELLAR</div>
          <div className="stack-item"><b className="stack-soroban">◇</b> SOROBAN</div>
          <div className="stack-item"><b className="stack-ts">TS</b> TYPESCRIPT</div>
          <div className="stack-item"><b className="stack-db">▤</b> POSTGRESQL</div>
          <div className="stack-item"><b className="stack-cloud">⌁</b> CLOUD INFRASTRUCTURE</div>
        </section>

        <section className="platform-section section" id="platform">
          <div className="section-topline">
            <span className="section-index">01 / THE PLATFORM</span>
            <span className="section-note">A modular foundation for real-world payment flows.</span>
          </div>
          <div className="section-heading">
            <h2>From payment intent<br />to <em>verified settlement.</em></h2>
            <p>Build on a clear, composable foundation. Each layer has a defined role, from the customer-facing experience to the network-level source of truth.</p>
          </div>
          <div className="capability-grid">
            {capabilities.map((item) => (
              <article className="capability-card" key={item.number}>
                <div className="card-top"><span>{item.number}</span><span className="card-label">{item.label}</span></div>
                <div className="capability-icon" aria-hidden="true">
                  {item.number === "01" ? "↗" : item.number === "02" ? "✓" : "◇"}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="card-detail">{item.detail}<span>→</span></div>
              </article>
            ))}
          </div>
        </section>

        <section className="architecture-section section" id="architecture">
          <div className="section-topline">
            <span className="section-index">02 / SYSTEM ARCHITECTURE</span>
            <span className="section-note">Separation of concerns. Verifiable by design.</span>
          </div>
          <div className="architecture-panel">
            <div className="architecture-copy">
              <span className="eyebrow">BUILT AS CONNECTED LAYERS</span>
              <h2>One flow.<br /><em>Clear responsibilities.</em></h2>
              <p>The frontend handles the experience. The backend coordinates requests and independently verifies network activity. Soroban provides the programmable contract layer for escrow.</p>
              <a className="text-link" href="https://github.com/JACTech001/stellar-commerce-backend">Explore backend repository <ArrowUpRight /></a>
            </div>
            <div className="architecture-flow">
              <div className="flow-node">
                <span className="flow-node-icon">⌘</span>
                <span><b>Commerce interface</b><small>Next.js · Vercel</small></span>
                <span className="node-number">01</span>
              </div>
              <div className="flow-connector"><span>API REQUEST</span><i /></div>
              <div className="flow-node active-node">
                <span className="flow-node-icon">⌁</span>
                <span><b>Application services</b><small>NestJS · Render · PostgreSQL</small></span>
                <span className="node-number">02</span>
              </div>
              <div className="flow-branches">
                <div className="branch-line" />
                <div className="flow-branch">
                  <span className="flow-node-icon">✳</span>
                  <span><b>Stellar network</b><small>Transaction verification</small></span>
                </div>
                <div className="flow-branch">
                  <span className="flow-node-icon">◇</span>
                  <span><b>Soroban contracts</b><small>Programmable escrow</small></span>
                </div>
              </div>
              <div className="flow-caption"><span className="live-dot" /> NETWORK INTEGRATION IS UNDER ACTIVE DEVELOPMENT</div>
            </div>
          </div>
        </section>

        <section className="status-section section" id="status">
          <div className="section-topline">
            <span className="section-index">03 / DEVELOPMENT STATUS</span>
            <span className="section-note">Transparent progress, from foundation to production.</span>
          </div>
          <div className="status-panel">
            <div className="status-intro">
              <span className="eyebrow">LIVE SERVICE CHECK</span>
              <h2>Infrastructure<br />you can <em>inspect.</em></h2>
              <p>This page checks the backend health endpoint at request time. It does not represent payment processing or transaction verification status.</p>
            </div>
            <div className="status-readout">
              <div className="readout-head"><span>BACKEND API</span><span className={backendOnline ? "readout-pill is-online" : "readout-pill"}><i />{backendOnline ? "RESPONDING" : "NOT REACHABLE"}</span></div>
              <div className="readout-value">{backendOnline ? "Operational" : "Awaiting response"}</div>
              <div className="readout-meta"><span>Service</span><b>{backend?.service ?? "Stellar Commerce API"}</b></div>
              <div className="readout-meta"><span>Network</span><b>{backend?.network ?? "Stellar Testnet (target)"}</b></div>
              <div className="readout-meta"><span>Health route</span><b>/api/v1/health</b></div>
              <a className="readout-link" href="https://stellar-commerce-backend.onrender.com/api/v1/health" target="_blank" rel="noreferrer">Open health endpoint <ArrowUpRight /></a>
            </div>
          </div>
          <div className="milestone-row">
            <div><span className="milestone-dot done" /><b>Project foundations</b><small>Repositories and deployment foundations</small></div>
            <div><span className="milestone-dot progress" /><b>Core integrations</b><small>Database and network services</small></div>
            <div><span className="milestone-dot planned" /><b>Payment workflows</b><small>Implementation and verification</small></div>
          </div>
        </section>

        <section className="closing-cta">
          <div><span className="eyebrow">OPEN SOURCE · BUILT IN PUBLIC</span><h2>Build the future<br />of <em>commerce.</em></h2></div>
          <div className="closing-copy"><p>Explore the code, follow development, and help shape a more connected commerce experience on Stellar.</p><a className="button button-primary" href="https://github.com/JACTech001/stellar-commerce-frontend">Explore on GitHub <ArrowUpRight /></a></div>
        </section>

        <footer className="footer">
          <a className="brand footer-brand" href="/"><span className="brand-mark"><span /><span /><span /></span><span className="brand-name">STELLAR<span>COMMERCE</span></span></a>
          <span>STELLAR COMMERCE INFRASTRUCTURE</span>
          <div><a href="https://github.com/JACTech001/stellar-commerce-frontend">Frontend</a><a href="https://github.com/JACTech001/stellar-commerce-backend">Backend</a><a href="https://github.com/JACTech001/stellar-commerce-contracts">Contracts</a></div>
          <span className="footer-year">© 2026 · DEVELOPMENT PREVIEW</span>
        </footer>
      </div>
    </main>
  );
}

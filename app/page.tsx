const capabilities = [
  { title: "Payment links", description: "Create a shareable request and let customers pay from their own Stellar wallet." },
  { title: "Transaction verification", description: "Track payment status against the Stellar network, not just a browser confirmation." },
  { title: "Escrow workflows", description: "Use Soroban contracts to hold and release funds under agreed conditions." },
];

export const dynamic = "force-dynamic";

type BackendStatus = { status?: string; service?: string; network?: string; timestamp?: string };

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

export default async function Home() {
  const backend = await getBackendStatus();
  const backendOnline = backend?.status === "ok";
  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="/">STELLAR<span>COMMERCE</span></a>
        <a className="nav-link" href="#capabilities">Explore infrastructure</a>
      </nav>
      <section className="hero">
        <p className="eyebrow">PAYMENTS · SETTLEMENT · ESCROW</p>
        <h1>Commerce payments,<br /><span>built on Stellar.</span></h1>
        <p className="intro">A developer-first foundation for payment links, verified transactions and programmable escrow.</p>
        <div className="actions">
          <a className="button primary" href="#capabilities">Explore the platform <span aria-hidden="true">↗</span></a>
          <a className="button secondary" href="https://developers.stellar.org/">Stellar developer docs</a>
        </div>
        <div className="network-note"><span className="pulse" /> INITIAL NETWORK <strong>Stellar Testnet</strong><span className="divider">/</span> STATUS <strong>Development preview</strong></div>
      </section>
      <section className="service-status" aria-live="polite">
        <div>
          <p className="eyebrow">PLATFORM CONNECTIVITY</p>
          <h2>Backend API</h2>
          <p>{backendOnline ? "The API health endpoint responded successfully." : "The API is not responding yet. It may be starting up or temporarily unavailable."}</p>
        </div>
        <div className="status-indicator">
          <span className={backendOnline ? "status-dot online" : "status-dot offline"} />
          <strong>{backendOnline ? "Connected" : "Unavailable"}</strong>
          <small>{backend?.network ? `Network: ${backend.network}` : "Health check pending"}</small>
        </div>
      </section>
      <section className="capabilities" id="capabilities">
        <div className="section-heading"><p className="eyebrow">FOUNDATION</p><h2>One connected payment layer.</h2></div>
        <div className="cards">
          {capabilities.map((item, index) => (
            <article className="card" key={item.title}>
              <span className="card-index">0{index + 1}</span>
              <h3>{item.title}</h3><p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer><span>STELLAR COMMERCE INFRASTRUCTURE</span><span>Built for the Stellar ecosystem</span></footer>
    </main>
  );
}

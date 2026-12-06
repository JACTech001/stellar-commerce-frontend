const capabilities = [
  { title: "Payment links", description: "Create a shareable request and let customers pay from their own Stellar wallet." },
  { title: "Transaction verification", description: "Track payment status against the Stellar network, not just a browser confirmation." },
  { title: "Escrow workflows", description: "Use Soroban contracts to hold and release funds under agreed conditions." },
];

export default function Home() {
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

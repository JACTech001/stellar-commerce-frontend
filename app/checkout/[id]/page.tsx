"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Asset, BASE_FEE, Networks, Operation, Server, TransactionBuilder } from "@stellar/stellar-sdk";
import { getNetworkDetails, isConnected, requestAccess, signTransaction } from "@stellar/varial-sdk";
import "./checkout.css";

type PaymentLink = {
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
};

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1").replace(/\/$/, "");

function errorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }
  return fallback;
}

function formatRemaining(expiresAt: string | null, now: number): string | null {
  if (!expiresAt) return null;
  const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000));
  return String(Math.floor(remaining / 60)).padStart(2, "0") + ":" + String(remaining % 60).padStart(2, "0");
}

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const [paymentId, setPaymentId] = useState("");
  const [payment, setPayment] = useState<PaymentLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletBusy, setWalletBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let active = true;
    params.then(({ id }) => {
      if (active) setPaymentId(id);
    });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    if (!paymentId) return;
    const controller = new AbortController();
    setLoading(true);
    fetch(API_BASE + "/payment-links/" + encodeURIComponent(paymentId), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(errorMessage(payload, "Unable to load this payment request."));
        return payload.paymentLink as PaymentLink;
      })
      .then((value) => {
        setPayment(value);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Unable to load this payment request.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [paymentId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = useMemo(() => formatRemaining(payment?.expiresAt ?? null, now), [payment?.expiresAt, now]);
  const expiredLocally = Boolean(payment?.status === "PENDING" && payment.expiresAt && remaining === "00:00");


  function getNetworkConfig(network: "testnet" | "public") {
    return network === "public"
      ? { passphrase: Networks.PUBLIC, horizon: "https://horizon.stellar.org", walletNetwork: "PUBLIC" as const }
      : { passphrase: Networks.TESTNET, horizon: "https://horizon-testnet.stellar.org", walletNetwork: "TESTNET" as const };
  }

  async function connectWallet() {
    if (!payment) return;
    setWalletBusy(true);
    setNotice("");
    try {
      const connection = await isConnected();
      if (connection.error) throw new Error(connection.error.message);
      if (!connection.isConnected) throw new Error("Install the Varial (formerly Freighter) browser wallet to continue.");
      const access = await requestAccess();
      if (access.error) throw new Error(access.error.message);
      if (!access.address) throw new Error("The wallet did not return a public address.");
      const network = await getNetworkDetails();
      if (network.error) throw new Error(network.error.message);
      const expected = getNetworkConfig(payment.network).passphrase;
      if (network.networkPassphrase !== expected) {
        throw new Error("Your wallet is connected to a different Stellar network. Switch it to " + (payment.network === "public" ? "Public" : "Testnet") + " and reconnect.");
      }
      setWalletAddress(access.address);
      setNotice("Wallet connected. Review the payment details before approving the transaction in your wallet.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to connect your Stellar wallet.");
    } finally {
      setWalletBusy(false);
    }
  }

  async function payWithWallet() {
    if (!payment || !walletAddress || isUnavailable || isPaid) return;
    setPaying(true);
    setNotice("");
    try {
      const config = getNetworkConfig(payment.network);
      const server = new Server(config.horizon);
      const account = await server.loadAccount(walletAddress);
      const asset = payment.assetCode === "XLM"
        ? Asset.native()
        : new Asset(payment.assetCode, payment.assetIssuer || "");
      const transaction = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: config.passphrase,
      })
        .addOperation(Operation.payment({
          destination: payment.merchantAddress,
          asset,
          amount: payment.amount,
        }))
        .setTimeout(180)
        .build();

      const signed = await signTransaction(transaction.toXDR(), {
        network: config.walletNetwork,
        networkPassphrase: config.passphrase,
        address: walletAddress,
      });
      if (signed.error) throw new Error(signed.error.message);
      if (!signed.signedTxXdr) throw new Error("The wallet did not return a signed transaction.");
      if (signed.signerAddress && signed.signerAddress !== walletAddress) {
        throw new Error("The wallet signed with a different account. Reconnect and try again.");
      }

      const signedTransaction = TransactionBuilder.fromXDR(signed.signedTxXdr, config.passphrase);
      const submitted = await server.submitTransaction(signedTransaction);
      setTransactionHash(submitted.hash);

      const response = await fetch(API_BASE + "/payment-links/" + encodeURIComponent(payment.id) + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionHash: submitted.hash }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setNotice("Transaction submitted (" + submitted.hash + "), but verification needs a retry: " + errorMessage(payload, "The backend could not verify it yet."));
        return;
      }
      setPayment(payload.paymentLink as PaymentLink);
      setNotice("Payment submitted and independently verified on Stellar.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "The wallet payment could not be completed.");
    } finally {
      setPaying(false);
    }
  }

  async function copyAddress() {
    if (!payment) return;
    try {
      await navigator.clipboard.writeText(payment.merchantAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Clipboard access is unavailable. Copy the address manually.");
    }
  }

  async function submitVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payment || !/^[0-9a-fA-F]{64}$/.test(transactionHash.trim())) {
      setNotice("Enter the 64-character Stellar transaction hash.");
      return;
    }
    setVerifying(true);
    setNotice("");
    try {
      const response = await fetch(API_BASE + "/payment-links/" + encodeURIComponent(payment.id) + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionHash: transactionHash.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(errorMessage(payload, "Transaction verification failed. Please try again."));
      setPayment(payload.paymentLink as PaymentLink);
      setNotice(payload.alreadyVerified ? "This payment was already verified." : "Payment verified successfully on Stellar.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to verify this transaction right now.");
    } finally {
      setVerifying(false);
    }
  }

  const isPaid = payment?.status === "PAID";
  const isUnavailable = payment?.status === "EXPIRED" || payment?.status === "CANCELLED" || expiredLocally;

  return (
    <main className="checkout-shell">
      <header className="checkout-header">
        <a className="checkout-brand" href="/" aria-label="Stellar Commerce home">
          <span className="checkout-brand-mark">✳</span>
          <span>STELLAR<span>COMMERCE</span></span>
        </a>
        <span className="checkout-network"><i /> {payment?.network === "public" ? "STELLAR PUBLIC NETWORK" : "STELLAR TESTNET"}</span>
      </header>

      <section className="checkout-card" aria-labelledby="checkout-title">
        {loading ? (
          <div className="checkout-state"><span className="checkout-spinner" /><strong>Loading payment request</strong><p>Connecting to the merchant payment service.</p></div>
        ) : error ? (
          <div className="checkout-state"><span className="checkout-state-icon">!</span><strong>Payment request unavailable</strong><p>{error}</p><a href="/">Return to Stellar Commerce</a></div>
        ) : payment ? (
          <>
            <div className="checkout-merchant">
              <div className="merchant-mark">✳</div>
              <div><strong>Merchant payment request</strong><span>Verified by Stellar Commerce</span></div>
              <span className={"checkout-status status-" + payment.status.toLowerCase()}>{payment.status}</span>
            </div>

            <div className="checkout-total">
              <span className="checkout-kicker">AMOUNT DUE</span>
              <h1 id="checkout-title">{payment.amount} <small>{payment.assetCode}</small></h1>
              <p>{payment.description || "Stellar payment request"}</p>
            </div>

            {payment.expiresAt && payment.status === "PENDING" && (
              <div className="checkout-expiry">
                <span><i /> {expiredLocally ? "Expiry reached — refreshing status" : "Payment request expires in"}</span>
                <strong>{remaining}</strong>
              </div>
            )}

            <div className="checkout-destination">
              <div className="destination-heading"><strong>Payment destination</strong><span>{payment.network === "public" ? "Stellar Public" : "Stellar Testnet"}</span></div>
              <div className="destination-address">
                <span className="destination-address-icon">✳</span>
                <code>{payment.merchantAddress}</code>
                <button type="button" onClick={copyAddress}>{copied ? "Copied" : "Copy"}</button>
              </div>
              {payment.assetIssuer && <p className="asset-issuer">Asset issuer: <code>{payment.assetIssuer}</code></p>}
              <div className="reference-row"><span>PAYMENT REFERENCE</span><code>{payment.id}</code></div>
            </div>

            {isPaid ? (
              <div className="checkout-result success"><strong>Payment confirmed</strong><p>The backend independently verified this transaction on Stellar.</p>{payment.transactionHash && <code>{payment.transactionHash}</code>}</div>
            ) : isUnavailable ? (
              <div className="checkout-result warning"><strong>Payment request {expiredLocally ? "expired" : payment.status.toLowerCase()}</strong><p>This request is no longer accepting payment verification.</p></div>
            ) : (
              <>

                <div className="wallet-panel">
                  <div className="wallet-panel-copy"><strong>Pay with your Stellar wallet</strong><span>{walletAddress ? walletAddress.slice(0, 8) + "…" + walletAddress.slice(-6) : "Connect Varial / Freighter to sign securely"}</span></div>
                  {!walletAddress ? (
                    <button type="button" className="wallet-connect-button" onClick={connectWallet} disabled={walletBusy || expiredLocally}>
                      {walletBusy ? "Connecting…" : "Connect wallet"}
                    </button>
                  ) : (
                    <button type="button" className="wallet-connect-button" onClick={() => { setWalletAddress(""); setNotice("Wallet disconnected from this checkout."); }}>Disconnect</button>
                  )}
                  <button type="button" className="checkout-pay-button wallet-pay-button" onClick={payWithWallet} disabled={!walletAddress || paying || expiredLocally}>
                    {paying ? "Signing and submitting…" : "Pay " + payment.amount + " " + payment.assetCode} <span>→</span>
                  </button>
                  <p>Your wallet keeps control of your keys and asks you to approve the exact payment before it is submitted.</p>
                </div>
                <div className="checkout-instructions"><strong>Or pay using another Stellar wallet</strong><p>Send the exact amount and asset to the destination above using the displayed network. Then submit your transaction hash below. A submitted hash is not confirmation; the server checks it against Stellar.</p></div>
                <form className="verify-form" onSubmit={submitVerification}>
                  <label htmlFor="transaction-hash">Stellar transaction hash</label>
                  <input id="transaction-hash" value={transactionHash} onChange={(event) => setTransactionHash(event.target.value)} placeholder="64-character transaction hash" autoComplete="off" spellCheck={false} />
                  <button className="checkout-pay-button" type="submit" disabled={verifying || expiredLocally}>
                    {verifying ? "Verifying on Stellar…" : "Verify payment"} <span>→</span>
                  </button>
                </form>
              </>
            )}
            {notice && <p className="checkout-notice" role="status">{notice}</p>}
            <div className="checkout-security"><span>⌑</span> Never share your wallet secret key or recovery phrase.</div>
          </>
        ) : null}
      </section>

      <footer className="checkout-footer"><span>POWERED BY STELLAR COMMERCE</span><a href="/">Merchant infrastructure <span>↗</span></a></footer>
    </main>
  );
}

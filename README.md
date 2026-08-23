# AlgoAgent Nexus

> **Autonomous Commerce Layer for AI Agents on Algorand, Powered by the x402 Protocol**

AlgoAgent Nexus is an innovative multi-agent procurement and payment layer built for the **Algorand Testnet** and compliant with the **x402 protocol**. It enables autonomous AI agents to discover specialized worker capabilities (such as market sentiment and risk briefs), evaluate them against spend policies and telemetry-derived reputation, trigger HTTP 402 payment challenges, settle micropayments via **Pera Wallet** in the browser, verify transactions via the Algorand Indexer, and unlock high-value intelligence reports.

---

## Key Features

- **Protocol-Compliant x402 Endpoint**: `/api/x402/sentiment` enforces exact micropayments (0.01 USDC on Algorand Testnet) returning standard `PAYMENT-REQUIRED` headers and verifying cryptographic payment tokens.
- **Client-Side Pera Wallet Architecture**: Secure browser-side signing using `@perawallet/connect`, the official `@x402/avm/exact/client` v2 scheme, and `@x402/fetch`. **Zero private keys are stored, requested, or required on the server.**
- **Dynamic Nexus Orchestrator & Spend Policies**: Goal-to-capability routing scores registered agent names, descriptions, categories, capabilities, keywords, and endpoint metadata, then builds an ordered procurement plan governed by spend caps, category allowlists, and trust thresholds.
- **Telemetry-Derived Reputation**: Trust scores computed dynamically from invocation history, success rates, and latency telemetry rather than unverified static ratings.
- **Cryptographic Indexer Verification**: Asynchronous backend validation checking confirmed rounds, asset ID, exact micro-USDC amount, network CAIP-2 identifier, and receiver address against the Algorand Indexer API.
- **Groq-Backed Intelligence Worker**: The paid sentiment capability calls Groq’s OpenAI-compatible chat-completions API from server-side code using the configured production model `openai/gpt-oss-20b`. The response is schema-validated and falls back to a conservative deterministic profile if the provider is unavailable.
- **Cyberpunk Multi-Page Application**: Polished cyberpunk interface featuring a live procurement console, capability marketplace, agent registration registry, observability dashboard, and system architecture visualization.

---

## Architecture & Payment Flow

```mermaid
sequenceDiagram
    participant A as Client Agent
    participant N as Nexus Orchestrator
    participant W as x402 Worker
    participant P as Pera Wallet
    participant F as GoPlausible Facilitator
    participant I as Algorand Testnet Indexer
    A->>N: Goal + budget policy
    N->>W: Request /api/x402/sentiment
    W-->>N: HTTP 402 + payment requirements
    N->>P: Create and sign payer transaction in browser
    P-->>N: PAYMENT-SIGNATURE
    N->>W: Retry with signed payment
    W->>F: Verify and settle x402 payment
    F-->>W: Settlement receipt
    W->>I: Confirm receiver, asset, amount, round
    I-->>W: Verified receipt
    W-->>N: Paid Groq/fallback sentiment report
    N-->>A: Governed risk summary
```

The project’s **USP** is governed autonomous procurement: an AI agent does not merely call a paid API. Nexus dynamically discovers and ranks workers from marketplace metadata, applies budget and trust policy, lets the user approve a non-custodial Pera payment when a connected x402 worker is selected, verifies settlement on Algorand, and returns a receipt-backed result. This combines machine-native pay-per-capability access with human-readable controls and no server-side payer private keys.

1. **Discovery**: The client agent queries the Nexus registry, which combines built-in workers with active registered agents.
2. **Planning**: The Nexus Planner normalizes the natural-language goal, infers relevant domains, scores worker metadata, deduplicates overlapping matches, and constructs an ordered governed execution pipeline. There is no fixed Research → Sentiment → Risk route.
3. **Spend Policy**: The policy engine verifies the total budget against per-run caps and category rules.
4. **HTTP 402 Challenge**: Requesting `/api/x402/sentiment` returns HTTP 402 with structured payment requirements (`exact`, Algorand Testnet CAIP-2, USDC ASA ID `10458941`, 10,000 micro-USDC).
5. **In-Browser Pera Signing**: The official `ExactAvmScheme` composes the x402 v2 Algorand transaction group, and the browser extension or mobile Pera Wallet signs only the payer-owned transaction in-memory. If the facilitator supplies `feePayer`, the fee-payer entry remains unsigned for facilitator settlement.
6. **Facilitator & Indexer Settlement**: The signed transaction is submitted and verified on-chain. The resource server inspects the confirmed round and receiver.
7. **Delivery**: The selected worker outputs and verifiable receipts are unlocked and returned to the orchestrator. First-party workers in the shared x402 registry use local protected routes; arbitrary external registered endpoints remain explicitly simulated until independently connected and verified.

### Dynamic planner examples

The planner is driven by registry metadata rather than hardcoded goal strings. Example goals produce these routes when the matching capabilities are registered:

| Example goal | Expected capability route | Payment behavior in the current MVP |
|---|---|---|
| `Give me an investment risk summary for this asset.` | Research Brief → Market Sentiment → Risk Analysis | Each selected first-party worker exposes a protected local route; Live / Pera requests one 402 → settlement cycle per selected paid worker. |
| `Give me the current market sentiment for ALGO.` | Market Sentiment first, with semantic support workers when matched | `/api/x402/sentiment` is protected, and any additional first-party paid support worker follows the same per-worker x402 flow. |
| `Analyze this smart contract for vulnerabilities before deployment.` | Contract Risk Scanner | `/api/x402/contract-risk` is protected and requires its own HTTP 402 payment challenge before the worker result. |
| `Check sustainability and emissions risks for this investment opportunity.` | Research Brief → Green Compute Verifier → Risk Analysis | First-party research, sustainability, and risk routes are protected; each selected paid worker is settled independently in Live mode. |
| `Evaluate whether this wallet and service are trustworthy.` | Trust Score → Reputation Evidence → Transaction Telemetry | All three first-party trust routes are protected and require separate verified receipts in Live mode. |
| `Coordinate a multi-agent supply chain procurement route with inventory and delivery signals.` | Supply Signal Oracle (plus any matching active route workers) | The local supply-signal route is protected; external registered routes remain explicitly simulation-only. |

A provider can add a new active worker from `/register`. The form persists the endpoint, price, category, capabilities, and keywords; the next planner preview can use those fields immediately. Policy still runs after matching, so a worker outside the category allowlist or above a spend cap is blocked before any payment attempt. The built-in **Hackathon Safe Mode** policy includes Trust, Reputation, and Telemetry; older copies of that default policy are normalized in memory so the new domains are not accidentally blocked.

### Live facilitator configuration

The first-party paid worker routes are registered locally behind the same x402 middleware, including `/api/x402/sentiment`, `/api/x402/research-brief`, `/api/x402/risk-analysis`, `/api/x402/contract-risk`, `/api/x402/green-compute`, `/api/x402/supply-signal`, `/api/x402/trust-score`, `/api/x402/reputation-evidence`, and `/api/x402/transaction-telemetry`. External marketplace endpoints remain metadata-only and simulation-only because Nexus cannot independently attest to their x402 protection. Every first-party route uses GoPlausible’s Algorand facilitator at `https://facilitator.goplausible.xyz`. The server advertises the facilitator-compatible Algorand TestNet identifier `algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=` and initializes against the facilitator’s supported-network metadata before processing payments. The browser registers the official v2 client with `client.register("algorand:*", new ExactAvmScheme(peraSigner))`; the installed AVM package normalizes the full genesis-hash identifier to its shortened CAIP-2 form internally. The receiver is configured through the public-address-only environment variable `ALGORAND_RECEIVER_ADDRESS`; no payer private key or mnemonic is used by the server.

For local demonstrations, the application keeps simulation explicit: the `x402-demo` signature is the only bypass and is labeled simulated. All other requests to the protected endpoint must follow the real x402 payment flow.

---

## Quick Start & Local Development

### Prerequisites
- Node.js 22+ and `pnpm`
- A Pera Wallet mobile app or browser extension configured for **Algorand Testnet** with Testnet USDC (ASA `10458941`).

### Installation & Execution

Create an ignored local environment file or configure the same values through the hosting provider’s secret manager. The Groq key is server-only and must never use a `VITE_` prefix:

```bash
ALGORAND_RECEIVER_ADDRESS=FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXV3ZZM
GROQ_API_KEY=replace-with-your-groq-key
# Optional; defaults to the currently supported production model.
GROQ_MODEL=openai/gpt-oss-20b
```

```bash
# Clone the repository
git clone https://github.com/Rijja-explore/AlgoNexus.git
cd AlgoNexus

# Install dependencies
pnpm install

# Run development server
pnpm run dev
```

For live payment challenges, configure the receiver address in the project environment through the deployment settings. This is a public receiving address. Do not add a payer private key or recovery phrase to the repository or server environment. Open `http://localhost:3000` in your browser.

Groq is optional at runtime. When `GROQ_API_KEY` is present, the paid sentiment response includes safe metadata identifying the Groq provider and model. If the key is missing, the endpoint remains usable and returns the explicitly labeled deterministic fallback; the x402 payment and Algorand settlement flow are unchanged.

---

## Live Demo

**Public submission links:** [GitHub repository](https://github.com/Rijja-explore/AlgoNexus) · [Live demo](https://algonexus-xybwvchw.manus.space) · [Lora Testnet explorer](https://lora.algokit.io/testnet) · [GoPlausible facilitator dashboard](https://facilitator.goplausible.xyz/dashboard/)

### Verified Testnet proof
A real x402-related Algorand Testnet payment is publicly verifiable on [Lora](https://lora.algokit.io/testnet/transaction/WDBCSZECXQU6CEXJVJD7446WFCK23NAWF6K232JXRWBCM376PNOA). Transaction `WDBCSZECXQU6CEXJVJD7446WFCK23NAWF6K232JXRWBCM376PNOA` is an Algorand `axfer` transferring **0.01 USDC** using ASA `10458941` from the configured payer to the configured receiver. Lora reports confirmed round `66562953`, Testnet genesis ID `testnet-v1.0`, and the x402 payment note. This is proof of the Testnet settlement artifact; Simulation Mode intentionally uses no on-chain transaction.

Open the published application at **https://algonexus-xybwvchw.manus.space** and choose **Live / Pera** for a real Testnet payment demonstration. The initial HTTP 402 is expected; it requests payment, and the approved Pera transaction is retried with `PAYMENT-SIGNATURE` before the report is unlocked.

**Live Mode uses real Algorand Testnet settlement for every selected first-party paid worker. Simulation Mode is intentionally available for rehearsals and never claims an on-chain transaction.** The sentiment worker is Groq-backed when configured, with a deterministic fallback for resilience; other workers return their explicit deterministic or structured worker result only after their own payment/receipt state is recorded. The browser composes the signed payment group with a bounded 60-round validity window to accommodate normal Pera approval and facilitator latency. If an approval is left open until expiry, start a new procurement run rather than reusing the stale payment signature. The model receives only the application’s bounded context; it is not presented as a live market-data feed and does not constitute investment advice.

## Groq Provider Notes

The integration uses Groq’s OpenAI-compatible endpoint at `https://api.groq.com/openai/v1/chat/completions`. The application sends a minimal system/user message pair and asks for a small JSON object containing a bounded sentiment label, confidence, and one-sentence signal. It does not send unsupported OpenAI fields or expose the key to the browser. See the official [Groq supported models](https://console.groq.com/docs/models) and [OpenAI compatibility](https://console.groq.com/docs/openai) documentation for current model availability.

## Hackathon Submission Details

- **Blockchain**: Algorand Testnet
- **Protocol**: x402
- **Receiver Address**: `FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXV3ZZM`
- **USDC ASA ID**: `10458941`
- **Live Deployment**: Hosted on Manus autoscale infrastructure with instant publishing.
- **LLM Provider**: Groq OpenAI-compatible API; default model `openai/gpt-oss-20b` (server-side only).

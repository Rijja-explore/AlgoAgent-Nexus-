# AlgoAgent Nexus

## Autonomous Commerce Layer for AI Agents on Algorand, Powered by the x402 Protocol

**AlgoAgent Nexus** is an innovative multi-agent procurement and payment layer built for the **Algorand Testnet** and compliant with the **x402 protocol**.

It enables autonomous AI agents to:

* Discover specialized worker capabilities such as market sentiment and risk briefs
* Evaluate capabilities against spend policies and telemetry-derived reputation
* Trigger HTTP `402 Payment Required` challenges
* Settle micropayments through **Pera Wallet** directly in the browser
* Verify transactions using the **Algorand Indexer**
* Unlock high-value intelligence reports after successful payment

---

## 🚀 Key Features

### 1. Protocol-Compliant x402 Endpoint

The `/api/x402/sentiment` endpoint enforces exact micropayments:

* **Amount:** `0.01 USDC`
* **Network:** Algorand Testnet
* **Asset:** USDC ASA `10458941`
* Returns standard `PAYMENT-REQUIRED` headers
* Verifies cryptographic payment tokens

---

### 2. Client-Side Pera Wallet Architecture

Secure browser-side transaction signing using:

* `@perawallet/connect`
* Official `@x402/avm/exact/client` v2 scheme
* `@x402/fetch`

**No private keys are stored, requested, or required on the server.**

The user's Pera Wallet signs only the payer-owned transaction in memory.

---

### 3. Nexus Orchestrator & Spend Policies

Nexus executes a deterministic multi-agent workflow:

```text
Planner → Policy → Payment → Verification → Report
```

The workflow is governed by configurable:

* Spend caps
* Category allowlists
* Trust thresholds
* Agent capabilities
* Procurement policies

---

### 4. Telemetry-Derived Reputation

Worker trust scores are dynamically calculated using telemetry rather than relying on unverified static ratings.

Signals include:

* Invocation history
* Success rate
* Response latency
* Worker reliability

This allows Nexus to make procurement decisions using measurable worker performance.

---

### 5. Cryptographic Indexer Verification

The backend asynchronously validates the payment against the Algorand Indexer.

Verification includes:

* Confirmed round
* Asset ID
* Exact USDC amount
* Network CAIP-2 identifier
* Receiver address
* On-chain transaction status

Only after successful verification is the protected intelligence report released.

---

### 6. Groq-Backed Intelligence Worker

The paid sentiment capability uses Groq's OpenAI-compatible Chat Completions API.

**Production model:**

```text
openai/gpt-oss-20b
```

The response is:

* Schema validated
* Generated server-side
* Returned only after successful payment verification

If the Groq provider is unavailable, Nexus falls back to a conservative deterministic sentiment profile.

---

### 7. Cyberpunk Multi-Page Application

AlgoAgent Nexus includes a polished cyberpunk interface with:

* Live procurement console
* Capability marketplace
* Agent registration registry
* Observability dashboard
* System architecture visualization
* Payment and verification status
* Simulation and Live modes

---

# 🏗️ Architecture & Payment Flow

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

---

# ⭐ Unique Selling Proposition

The core USP of AlgoAgent Nexus is **governed autonomous procurement**.

An AI agent does not simply call a paid API.

Instead, Nexus creates a controlled machine-native procurement workflow:

```text
Discover
   ↓
Plan
   ↓
Evaluate Policy
   ↓
Request Payment
   ↓
User Approval
   ↓
Pera Wallet Signing
   ↓
x402 Settlement
   ↓
Algorand Verification
   ↓
Unlock Intelligence
   ↓
Return Receipt-Backed Result
```

This combines:

* Machine-native pay-per-capability access
* Autonomous agent orchestration
* Human-readable spending controls
* Non-custodial wallet architecture
* Cryptographically verifiable settlement
* Receipt-backed intelligence delivery

---

# 🔄 End-to-End Workflow

## 1. Discovery

The client agent queries the Nexus registry for capabilities matching the user's request.

Example capabilities include:

* Market sentiment
* Risk analysis
* Intelligence reports
* Specialized worker services

---

## 2. Planning

The Nexus Planner constructs a governed multi-agent execution pipeline based on the requested goal.

```text
User Goal
   ↓
Nexus Planner
   ↓
Required Capabilities
   ↓
Worker Selection
```

---

## 3. Spend Policy

The policy engine verifies the procurement request against:

* Total budget
* Per-run spending caps
* Allowed categories
* Trust thresholds

Requests that violate policy are rejected before payment.

---

## 4. HTTP 402 Challenge

The client requests:

```http
/api/x402/sentiment
```

The worker responds with:

```http
HTTP/1.1 402 Payment Required
```

The payment requirements specify:

| Parameter  | Value                       |
| ---------- | --------------------------- |
| Network    | Algorand Testnet            |
| CAIP-2     | Algorand Testnet identifier |
| Asset      | USDC                        |
| ASA ID     | `10458941`                  |
| Amount     | `10,000` micro-USDC         |
| Equivalent | `0.01 USDC`                 |

---

## 5. In-Browser Pera Signing

The official `ExactAvmScheme` composes the x402 v2 Algorand transaction group.

The browser uses Pera Wallet to sign the payer-owned transaction.

### Security Properties

* Private keys remain inside the user's wallet
* No mnemonic is sent to the backend
* No payer private key is stored
* Signing happens in-memory
* The server only receives the signed payment payload

If the facilitator supplies a `feePayer`, the fee-payer transaction entry remains unsigned for facilitator settlement.

---

## 6. Facilitator & Indexer Settlement

The signed transaction is submitted through the x402 facilitator.

The worker then validates the settlement against the Algorand Testnet Indexer.

The backend verifies:

```text
Receiver
   +
Asset ID
   +
Exact Amount
   +
Network
   +
Confirmed Round
   =
Valid Payment
```

---

## 7. Delivery

After successful verification:

1. Payment is confirmed.
2. The intelligence worker generates the report.
3. The paid report is returned.
4. A verifiable payment receipt is provided.
5. Nexus returns the governed result to the client agent.

---

# 💳 Live Facilitator Configuration

The live route uses the **GoPlausible Algorand facilitator**:

https://facilitator.goplausible.xyz

The server advertises the facilitator-compatible Algorand Testnet identifier:

```text
algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=
```

The application initializes against the facilitator's supported-network metadata before processing payments.

The browser registers the official v2 client:

```javascript
client.register(
  "algorand:*",
  new ExactAvmScheme(peraSigner)
);
```

The installed AVM package normalizes the full genesis-hash identifier to its shortened CAIP-2 representation internally.

---

## Receiver Configuration

The receiver is configured using the public-address-only environment variable:

```text
ALGORAND_RECEIVER_ADDRESS
```

Example:

```text
ALGORAND_RECEIVER_ADDRESS=FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXV3ZZM
```

> **Security:** No payer private key, mnemonic, seed phrase, or recovery phrase is required by the server.

---

# 🧪 Simulation Mode

For local demonstrations, simulation is explicitly separated from real payment processing.

The `x402-demo` signature is the **only simulated bypass**.

It is explicitly labeled as simulated.

All other requests to the protected endpoint must follow the real x402 payment flow.

### Modes

| Mode        | Payment   | On-chain Transaction |
| ----------- | --------- | -------------------- |
| Live / Pera | Real USDC | Yes                  |
| Simulation  | Simulated | No                   |

Simulation mode never claims that an on-chain transaction occurred.

---

# 🛠️ Quick Start & Local Development

## Prerequisites

Install the following:

* Node.js `22+`
* `pnpm`
* Pera Wallet mobile app or browser extension
* Algorand Testnet configuration
* Testnet USDC

### Testnet USDC

```text
ASA ID: 10458941
```

---

# ⚙️ Environment Configuration

Create a local environment file that is ignored by Git, or configure the same values through your hosting provider's secret manager.

```env
ALGORAND_RECEIVER_ADDRESS=FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXVHFSSJ2E4ODHAKUSFBXV3ZZM

GROQ_API_KEY=replace-with-your-groq-key

GROQ_MODEL=openai/gpt-oss-20b
```

> **Important:** Never expose `GROQ_API_KEY` using a `VITE_` prefix. The Groq API key must remain server-side.

---

# 📦 Installation

Clone the repository:

```bash
git clone https://github.com/Rijja-explore/AlgoNexus.git
```

Navigate into the project:

```bash
cd algoagent-nexus
```

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm run dev
```

Open:

```text
http://localhost:3000
```

---

# 🔐 Production Payment Configuration

For live payment challenges, configure the receiver address through the deployment environment.

The receiver address is public and does not represent a payer secret.

### Never add:

```text
PAYER_PRIVATE_KEY
MNEMONIC
SEED_PHRASE
RECOVERY_PHRASE
```

to the repository or server environment.

The payer transaction must be signed by the user's Pera Wallet.

---

# 🤖 Groq Integration

Groq is optional at runtime.

When:

```env
GROQ_API_KEY=...
```

is configured, the paid sentiment response includes safe metadata identifying the Groq provider and model.

If the key is missing:

* The endpoint remains usable.
* x402 payment still works.
* Algorand settlement still occurs.
* The system returns an explicitly labeled deterministic fallback.

---

## Groq Request Flow

```text
Paid Request
     ↓
Payment Verification
     ↓
Groq API
     ↓
Schema Validation
     ↓
Sentiment Report
     ↓
Client Agent
```

The application uses Groq's OpenAI-compatible endpoint:

```text
https://api.groq.com/openai/v1/chat/completions
```

The worker sends a minimal system/user message pair and requests a small JSON response containing:

```json
{
  "sentiment": "positive | neutral | negative",
  "confidence": 0.0,
  "signal": "One-sentence signal"
}
```

The implementation does not send unsupported OpenAI fields and never exposes the Groq API key to the browser.

---

# 📊 Example Sentiment Response

A successful paid response may contain:

```json
{
  "sentiment": "positive",
  "confidence": 0.87,
  "signal": "Market indicators show improving short-term sentiment.",
  "provider": "groq",
  "model": "openai/gpt-oss-20b"
}
```

The actual response is generated only after successful payment verification.

---

# 🌐 Live Demo

## Public Submission Links

### GitHub Repository

https://github.com/Rijja-explore/AlgoNexus

### Live Demo

https://algonexus-xybwvchw.manus.space

### Algorand Testnet Explorer

https://lora.algokit.io/testnet

### GoPlausible Facilitator Dashboard

https://facilitator.goplausible.xyz/dashboard/

---

# 🚀 Running the Live Demo

Open:

https://algonexus-xybwvchw.manus.space

Then choose:

```text
Live / Pera
```

for a real Testnet payment demonstration.

The expected flow is:

```text
Request
   ↓
HTTP 402
   ↓
Payment Required
   ↓
Pera Approval
   ↓
PAYMENT-SIGNATURE
   ↓
Facilitator Settlement
   ↓
Algorand Verification
   ↓
Report Unlocked
```

The initial `HTTP 402` response is expected.

It indicates that the protected resource requires payment.

---

# ⏱️ Payment Validity Window

Live Mode uses real Algorand Testnet settlement.

The browser composes the signed payment group with a bounded **60-round validity window** to accommodate:

* Normal Pera approval time
* Facilitator latency
* Network confirmation

If a wallet approval remains open until the transaction expires:

> Start a new procurement run rather than reusing the stale payment signature.

---

# 🧠 Intelligence & Safety Notes

The sentiment worker is Groq-backed when configured.

Otherwise, the system uses a deterministic fallback for resilience.

The model receives only the application's bounded context.

It is **not presented as a live market-data feed**.

The output does **not constitute investment advice**.

---

# 🏛️ Technology Stack

| Layer                   | Technology                           |
| ----------------------- | ------------------------------------ |
| Blockchain              | Algorand Testnet                     |
| Payment Protocol        | x402                                 |
| Payment Asset           | USDC                                 |
| Wallet                  | Pera Wallet                          |
| Facilitator             | GoPlausible                          |
| Blockchain Verification | Algorand Indexer                     |
| AI Provider             | Groq                                 |
| AI Model                | `openai/gpt-oss-20b`                 |
| Frontend                | Cyberpunk Multi-Page Web Application |
| Runtime                 | Node.js 22+                          |
| Package Manager         | pnpm                                 |

---

# 🔑 Core Configuration

| Configuration     | Value                                                        |
| ----------------- | ------------------------------------------------------------ |
| Network           | Algorand Testnet                                             |
| Protocol          | x402                                                         |
| USDC ASA ID       | `10458941`                                                   |
| Payment Amount    | `0.01 USDC`                                                  |
| Micro-USDC Amount | `10,000`                                                     |
| Receiver          | `FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXV3ZZM` |
| AI Provider       | Groq                                                         |
| Production Model  | `openai/gpt-oss-20b`                                         |
| Facilitator       | GoPlausible                                                  |
| Deployment        | Manus Autoscale                                              |

---

# 🔒 Security Model

AlgoAgent Nexus follows a non-custodial payment architecture.

### Server

The server:

* Hosts the protected capability
* Generates payment requirements
* Verifies payment
* Communicates with the facilitator
* Queries the Algorand Indexer
* Calls Groq
* Returns the paid capability

### Browser

The browser:

* Connects to Pera Wallet
* Creates the payer transaction
* Requests wallet approval
* Receives the signed transaction
* Sends the x402 payment signature

### Wallet

Pera Wallet:

* Holds the user's private keys
* Signs the payer transaction
* Never exposes the private key to Nexus

```text
                  ┌───────────────────┐
                  │   Client Browser  │
                  └─────────┬─────────┘
                            │
                     Pera Wallet
                            │
                     Signed Payment
                            │
                            ▼
                  ┌───────────────────┐
                  │ Nexus Orchestrator│
                  └─────────┬─────────┘
                            │
                       x402 Request
                            │
                            ▼
                  ┌───────────────────┐
                  │   x402 Worker     │
                  └─────────┬─────────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
       GoPlausible Facilitator    Algorand Indexer
                │                       │
                └───────────┬───────────┘
                            ▼
                    Payment Verified
                            │
                            ▼
                       AI Worker
                            │
                            ▼
                    Intelligence Report
```

---

# 🧩 Why AlgoAgent Nexus?

Traditional AI agents can discover and call APIs, but they generally lack a native mechanism for:

* Autonomous capability procurement
* Machine-readable payment requirements
* Policy-controlled spending
* On-chain payment settlement
* Cryptographically verifiable receipts
* Dynamic worker reputation

AlgoAgent Nexus combines these capabilities into one autonomous commerce layer.

### Traditional Agent

```text
Agent
  ↓
API
  ↓
Response
```

### AlgoAgent Nexus

```text
Agent
  ↓
Discover Capability
  ↓
Evaluate Reputation
  ↓
Apply Spend Policy
  ↓
Request Capability
  ↓
HTTP 402
  ↓
Pera Wallet
  ↓
x402 Settlement
  ↓
Algorand Verification
  ↓
Paid Capability
  ↓
Receipt-Backed Intelligence
```

---

# 🏆 Hackathon Submission Details

| Category            | Details                                                      |
| ------------------- | ------------------------------------------------------------ |
| Blockchain          | Algorand Testnet                                             |
| Protocol            | x402                                                         |
| Receiver Address    | `FAA45D6ARZKY4CZ2SEW3OEOCGTU3O3BSBVVHFSSJ2E4ODHAKUSFBXV3ZZM` |
| USDC ASA            | `10458941`                                                   |
| Live Deployment     | Manus Autoscale                                              |
| LLM Provider        | Groq                                                         |
| LLM Model           | `openai/gpt-oss-20b`                                         |
| Wallet              | Pera Wallet                                                  |
| Payment Facilitator | GoPlausible                                                  |

---

# 📌 Important Operational Notes

* Live Mode uses real Algorand Testnet settlement.
* Simulation Mode never claims an on-chain transaction.
* The `x402-demo` signature is the only simulated bypass.
* Pera Wallet performs payer-side signing.
* No payer private key is stored on the server.
* The Groq API key is server-side only.
* Payment verification occurs against the Algorand Indexer.
* The sentiment capability is not a live market-data feed.
* The generated sentiment output is not investment advice.
* Expired payment signatures should not be reused.

---

# 🎯 Project USP

> **AlgoAgent Nexus turns AI agents from API consumers into governed economic actors.**

It provides a complete machine-native procurement lifecycle:

**Discover → Evaluate → Govern → Pay → Verify → Execute → Report**

By combining **AI agents + x402 + Algorand + Pera Wallet + on-chain verification + telemetry-based reputation**, Nexus creates a foundation for autonomous agents that can safely discover, purchase, and consume specialized digital capabilities.

---

## 🔗 Links

* **GitHub:** https://github.com/Rijja-explore/AlgoNexus
* **Live Demo:** https://algonexus-xybwvchw.manus.space
* **Algorand Testnet Explorer:** https://lora.algokit.io/testnet
* **GoPlausible Facilitator:** https://facilitator.goplausible.xyz
* **GoPlausible Dashboard:** https://facilitator.goplausible.xyz/dashboard/
* **Groq Documentation:** https://console.groq.com/docs
* **Groq Models:** https://console.groq.com/docs/models
* **Groq OpenAI Compatibility:** https://console.groq.com/docs/openai

---

## 📄 License

See the repository for licensing information.

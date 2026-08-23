import type { Express } from "express";
import { paymentMiddleware } from "@x402/express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { ALGORAND_TESTNET_CAIP2, USDC_TESTNET_ASA_ID } from "@x402/avm";
import { ExactAvmScheme } from "@x402/avm/exact/server";
import { createTransaction } from "./db";

const SENTIMENT_PRICE_USDC = "0.01";
const SENTIMENT_AMOUNT_MICRO_USDC = "10000";
const DEFAULT_NETWORK = "algorand-testnet";
const FACILITATOR_URL = process.env.X402_FACILITATOR_URL ?? "https://facilitator.goplausible.xyz";
const RECEIVER_ADDRESS = process.env.ALGORAND_RECEIVER_ADDRESS ?? "";

const sentimentProfiles: Record<string, { label: string; confidence: number; signal: string }> = {
  ALGO: { label: "Bullish", confidence: 0.89, signal: "Network activity and builder momentum are trending positively." },
  BTC: { label: "Neutral", confidence: 0.72, signal: "Momentum is balanced while liquidity remains selective." },
  ETH: { label: "Bullish", confidence: 0.84, signal: "Developer activity and settlement demand remain constructive." },
  SOL: { label: "Watch", confidence: 0.68, signal: "Momentum is active, but volatility calls for tighter execution limits." },
};

function requirementsFor(req: { protocol: string; hostname: string }) {
  const payTo = RECEIVER_ADDRESS || "CONFIGURE_ALGORAND_RECEIVER_ADDRESS";
  return {
    x402Version: 2,
    resource: `https://${req.hostname}/api/x402/sentiment`,
    accepts: [
      {
        scheme: "exact",
        network: ALGORAND_TESTNET_CAIP2,
        asset: USDC_TESTNET_ASA_ID,
        amount: SENTIMENT_AMOUNT_MICRO_USDC,
        payTo,
        maxTimeoutSeconds: 60,
        extra: { name: "USDC", decimals: 6 },
      },
    ],
  };
}

function encodePaymentRequirements(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString("base64");
}

function normalizedTicker(value: unknown) {
  return String(value ?? "ALGO").trim().toUpperCase().slice(0, 16) || "ALGO";
}

function buildSentiment(ticker: string) {
  const profile = sentimentProfiles[ticker] ?? {
    label: "Neutral",
    confidence: 0.64,
    signal: "The Nexus demo has no configured live feed for this ticker yet; the agent returns a conservative baseline.",
  };
  return { ticker, sentiment: profile.label, confidence: profile.confidence, signal: profile.signal };
}

async function handleSentiment(req: Parameters<Express["get"]>[1] extends never ? never : any, res: any) {
  const ticker = normalizedTicker(req.query?.ticker);
  const paymentSignature = String(req.header("PAYMENT-SIGNATURE") ?? req.header("X-PAYMENT") ?? "");
  const isDemoSettlement = paymentSignature.toLowerCase() === "x402-demo";

  if (!isDemoSettlement && !RECEIVER_ADDRESS) {
    const paymentRequirements = requirementsFor(req);
    res.setHeader("PAYMENT-REQUIRED", encodePaymentRequirements(paymentRequirements));
    return res.status(402).json({
      status: 402,
      error: "Payment Required",
      message: "This x402 resource requires 0.01 USDC on Algorand Testnet.",
      paymentRequirements,
      demo: {
        paymentSignature: "x402-demo",
        note: "The demo signature is available for local prototyping. Configure an Algorand receiver and facilitator for live settlement.",
      },
    });
  }

  const txId = isDemoSettlement
    ? `DEMO-${ticker}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`
    : `X402-${ticker}-${Date.now().toString(36).toUpperCase()}`;
  const status = isDemoSettlement ? "simulated" : "settled";
  await createTransaction({
    agentId: 1,
    ticker,
    amountUsdc: SENTIMENT_PRICE_USDC,
    txId,
    network: DEFAULT_NETWORK,
    status,
  });

  const result = buildSentiment(ticker);
  res.setHeader(
    "PAYMENT-RESPONSE",
    encodePaymentRequirements({ success: true, transaction: txId, network: ALGORAND_TESTNET_CAIP2 })
  );
  return res.json({
    agent: "Market Sentiment Agent",
    ...result,
    price: `${SENTIMENT_PRICE_USDC} USDC`,
    payment: {
      protocol: "x402",
      network: DEFAULT_NETWORK,
      asset: "USDC",
      status,
      transactionId: txId,
    },
    timestamp: new Date().toISOString(),
  });
}

export function registerX402Routes(app: Express) {
  if (RECEIVER_ADDRESS) {
    const facilitatorClient = new HTTPFacilitatorClient({ url: FACILITATOR_URL });
    const resourceServer = new x402ResourceServer(facilitatorClient);
    resourceServer.register(ALGORAND_TESTNET_CAIP2, new ExactAvmScheme());

    app.use(
      paymentMiddleware(
        {
          "GET /api/x402/sentiment": {
            accepts: {
              scheme: "exact",
              network: ALGORAND_TESTNET_CAIP2,
              price: {
                amount: SENTIMENT_AMOUNT_MICRO_USDC,
                asset: USDC_TESTNET_ASA_ID,
                extra: { name: "USDC", decimals: 6 },
              },
              payTo: RECEIVER_ADDRESS,
              maxTimeoutSeconds: 60,
            },
            description: "Machine-readable market sentiment for a ticker",
            mimeType: "application/json",
          },
        },
        resourceServer,
        undefined,
        undefined,
        false
      )
    );
  }

  app.get("/api/x402/sentiment", (req, res) => {
    void handleSentiment(req, res);
  });
}

export const x402Config = {
  priceUsdc: SENTIMENT_PRICE_USDC,
  amountMicroUsdc: SENTIMENT_AMOUNT_MICRO_USDC,
  network: ALGORAND_TESTNET_CAIP2,
  assetId: USDC_TESTNET_ASA_ID,
  facilitatorUrl: FACILITATOR_URL,
  liveSettlementConfigured: Boolean(RECEIVER_ADDRESS),
};

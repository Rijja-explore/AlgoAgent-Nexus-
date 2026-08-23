import express from "express";
import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { registerX402Routes, x402Config } from "./x402";

const servers: Server[] = [];

async function startTestServer() {
  const app = express();
  registerX402Routes(app);
  const server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  servers.push(server);
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not expose a port");
  return `http://127.0.0.1:${address.port}`;
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise<void>(resolve => server.close(() => resolve()))));
});

describe("x402 sentiment endpoint", () => {
  it("declares exactly 0.01 USDC on Algorand Testnet", () => {
    expect(x402Config.priceUsdc).toBe("0.01");
    expect(x402Config.amountMicroUsdc).toBe("10000");
    expect(x402Config.network).toContain("algorand:");
    expect(x402Config.assetId).toBe("10458941");
  });

  it("returns HTTP 402 with payment requirements before payment", async () => {
    const baseUrl = await startTestServer();
    const response = await fetch(`${baseUrl}/api/x402/sentiment?ticker=algo`);
    const body = await response.json() as { status: number; paymentRequirements: { accepts: Array<{ amount: string; asset: number }> } };
    expect(response.status).toBe(402);
    expect(response.headers.get("payment-required")).toBeTruthy();
    expect(body.status).toBe(402);
    expect(body.paymentRequirements.accepts[0]?.amount).toBe("10000");
    expect(body.paymentRequirements.accepts[0]?.asset).toBe("10458941");
  });

  it("returns the paid sentiment response for the explicit demo signature", async () => {
    const baseUrl = await startTestServer();
    const response = await fetch(`${baseUrl}/api/x402/sentiment?ticker=ALGO`, { headers: { "PAYMENT-SIGNATURE": "x402-demo" } });
    const body = await response.json() as { ticker: string; price: string; payment: { protocol: string; status: string; transactionId: string } };
    expect(response.status).toBe(200);
    expect(response.headers.get("payment-response")).toBeTruthy();
    expect(body.ticker).toBe("ALGO");
    expect(body.price).toBe("0.01 USDC");
    expect(body.payment.protocol).toBe("x402");
    expect(body.payment.status).toBe("simulated");
    expect(body.payment.transactionId).toMatch(/^DEMO-ALGO-/);
  });
});

import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: undefined,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("marketplace procedures", () => {
  it("returns discoverable worker agents with x402 metadata", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const agents = await caller.marketplace.listAgents();
    expect(agents.length).toBeGreaterThanOrEqual(1);
    expect(agents[0]).toMatchObject({ name: expect.any(String), endpointUrl: expect.any(String), priceUsdc: expect.any(String) });
  });

  it("returns a transaction feed with machine-readable settlement fields", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const transactions = await caller.marketplace.listTransactions({ limit: 12 });
    expect(transactions.length).toBeGreaterThanOrEqual(1);
    expect(transactions[0]).toMatchObject({ ticker: expect.any(String), amountUsdc: expect.any(String), txId: expect.any(String), network: "algorand-testnet" });
  });

  it("validates and captures a worker registration payload", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const response = await caller.marketplace.registerAgent({
      name: "Route Signal Worker",
      description: "Returns a machine-readable route signal for autonomous procurement decisions.",
      endpointUrl: "https://worker.example.dev/x402/route",
      priceUsdc: 0.02,
      category: "Data oracle",
    });
    expect(response.success).toBe(true);
    expect(response.message).toContain("Agent");
  });
});

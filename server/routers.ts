import { nanoid } from "nanoid";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createAgent, createTransaction, listAgents, listTransactions } from "./db";
import { x402Config } from "./x402";

const tickerSchema = z.string().trim().min(1).max(16).transform(value => value.toUpperCase());

function createSlug(name: string) {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${nanoid(5).toLowerCase()}`;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  marketplace: router({
    listAgents: publicProcedure.query(() => listAgents()),
    listTransactions: publicProcedure
      .input(z.object({ limit: z.number().int().min(1).max(50).default(20) }).optional())
      .query(({ input }) => listTransactions(input?.limit ?? 20)),
    config: publicProcedure.query(() => x402Config),
    registerAgent: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(2).max(120),
          description: z.string().trim().min(20).max(1000),
          endpointUrl: z.string().trim().min(8).max(512),
          priceUsdc: z.coerce.number().positive().max(1000),
          category: z.string().trim().min(2).max(80),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const agent = await createAgent({
          name: input.name,
          slug: createSlug(input.name),
          description: input.description,
          endpointUrl: input.endpointUrl,
          category: input.category,
          priceUsdc: input.priceUsdc.toFixed(2),
          status: "pending",
          ownerId: ctx.user?.id ?? null,
        });

        return {
          success: true,
          agent,
          message: agent
            ? "Agent submitted for registry review."
            : "Agent captured locally for the MVP; connect a database to persist it.",
        };
      }),
    runDemo: publicProcedure
      .input(z.object({ ticker: tickerSchema }))
      .mutation(async ({ input }) => {
        const txId = `DEMO-${input.ticker}-${nanoid(8).toUpperCase()}`;
        const transaction = await createTransaction({
          agentId: 1,
          ticker: input.ticker,
          amountUsdc: x402Config.priceUsdc,
          txId,
          network: "algorand-testnet",
          status: "simulated",
        });

        return {
          ticker: input.ticker,
          amount: x402Config.priceUsdc,
          transaction,
          protocol: "x402",
          network: "Algorand Testnet",
          stages: [
            {
              id: "request",
              label: "Service requested",
              detail: `Client Agent requested ${input.ticker} sentiment from /api/x402/sentiment.`,
            },
            {
              id: "402",
              label: "402 Payment Required",
              detail: "Worker Agent returned payment requirements for 0.01 USDC.",
            },
            {
              id: "settle",
              label: "Payment settled",
              detail: `Algorand Testnet settlement recorded as ${txId}.`,
            },
            {
              id: "response",
              label: "Service response",
              detail: "Worker Agent returned a machine-readable sentiment result.",
            },
          ],
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;

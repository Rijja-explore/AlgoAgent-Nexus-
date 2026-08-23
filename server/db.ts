import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  Agent,
  agents,
  InsertAgent,
  InsertTransaction,
  transactions,
  User,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: {
  openId: string;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  role?: "user" | "admin";
  lastSignedIn?: Date;
}): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  const values = {
    openId: user.openId,
    name: user.name ?? null,
    email: user.email ?? null,
    loginMethod: user.loginMethod ?? null,
    role: user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user"),
    lastSignedIn: user.lastSignedIn ?? new Date(),
  } as const;

  await db.insert(users).values(values).onDuplicateKeyUpdate({
    set: {
      name: values.name,
      email: values.email,
      loginMethod: values.loginMethod,
      role: values.role,
      lastSignedIn: values.lastSignedIn,
    },
  });
}

export async function getUserByOpenId(openId: string): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

const builtInAgents: Agent[] = [
  {
    id: 1,
    name: "Market Sentiment Agent",
    slug: "market-sentiment",
    description: "Returns a concise, machine-readable sentiment snapshot for a market ticker.",
    endpointUrl: "/api/x402/sentiment",
    category: "Market intelligence",
    priceUsdc: "0.01",
    status: "active",
    ownerId: null,
    createdAt: new Date("2026-01-12T10:00:00Z"),
    updatedAt: new Date("2026-01-12T10:00:00Z"),
  },
  {
    id: 2,
    name: "Contract Risk Scanner",
    slug: "contract-risk-scanner",
    description: "Flags common risk patterns in smart-contract snippets before an agent interacts with them.",
    endpointUrl: "https://api.example.com/x402/contract-risk",
    category: "Security",
    priceUsdc: "0.05",
    status: "active",
    ownerId: null,
    createdAt: new Date("2026-01-13T10:00:00Z"),
    updatedAt: new Date("2026-01-13T10:00:00Z"),
  },
  {
    id: 3,
    name: "Supply Signal Oracle",
    slug: "supply-signal-oracle",
    description: "Delivers pay-per-query supply and logistics signals for autonomous procurement workflows.",
    endpointUrl: "https://api.example.com/x402/supply-signal",
    category: "Data oracle",
    priceUsdc: "0.02",
    status: "active",
    ownerId: null,
    createdAt: new Date("2026-01-14T10:00:00Z"),
    updatedAt: new Date("2026-01-14T10:00:00Z"),
  },
  {
    id: 4,
    name: "Green Compute Verifier",
    slug: "green-compute-verifier",
    description: "Returns a machine-verifiable sustainability signal for compute and data workflows.",
    endpointUrl: "https://api.example.com/x402/green-compute",
    category: "Sustainability",
    priceUsdc: "0.03",
    status: "active",
    ownerId: null,
    createdAt: new Date("2026-01-15T10:00:00Z"),
    updatedAt: new Date("2026-01-15T10:00:00Z"),
  },
];

export async function listAgents(): Promise<Agent[]> {
  const db = await getDb();
  if (!db) return builtInAgents;
  const rows = await db.select().from(agents).where(eq(agents.status, "active")).orderBy(desc(agents.createdAt));
  return rows.length > 0 ? [...rows, ...builtInAgents] : builtInAgents;
}

export async function getAgentBySlug(slug: string): Promise<Agent | undefined> {
  const builtIn = builtInAgents.find(agent => agent.slug === slug);
  const db = await getDb();
  if (!db) return builtIn;
  const rows = await db.select().from(agents).where(and(eq(agents.slug, slug), eq(agents.status, "active"))).limit(1);
  return rows[0] ?? builtIn;
}

export async function createAgent(input: InsertAgent): Promise<Agent | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(agents).values(input);
  const rows = await db.select().from(agents).where(eq(agents.slug, input.slug)).limit(1);
  return rows[0];
}

const builtInTransactions = [
  {
    id: 1,
    agentId: 1,
    ticker: "ALGO",
    amountUsdc: "0.01",
    txId: "DEMO-ALGO-8X2K9M",
    network: "algorand-testnet",
    status: "simulated" as const,
    createdAt: new Date(Date.now() - 42_000),
  },
  {
    id: 2,
    agentId: 1,
    ticker: "BTC",
    amountUsdc: "0.01",
    txId: "DEMO-BTC-4H7P2Q",
    network: "algorand-testnet",
    status: "simulated" as const,
    createdAt: new Date(Date.now() - 104_000),
  },
  {
    id: 3,
    agentId: 1,
    ticker: "ETH",
    amountUsdc: "0.01",
    txId: "DEMO-ETH-1N6Z8R",
    network: "algorand-testnet",
    status: "simulated" as const,
    createdAt: new Date(Date.now() - 187_000),
  },
];

export async function listTransactions(limit = 20) {
  const db = await getDb();
  if (!db) return builtInTransactions.slice(0, limit);
  const rows = await db.select().from(transactions).orderBy(desc(transactions.createdAt)).limit(limit);
  return rows.length > 0 ? rows : builtInTransactions.slice(0, limit);
}

export async function createTransaction(input: InsertTransaction) {
  const db = await getDb();
  if (!db) return { ...input, id: Date.now() };
  await db.insert(transactions).values(input);
  const rows = await db.select().from(transactions).where(eq(transactions.txId, input.txId)).limit(1);
  return rows[0];
}

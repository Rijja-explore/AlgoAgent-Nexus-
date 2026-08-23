import { useMemo, useState } from "react";
import { Copy, ExternalLink, Filter, Search, ShieldCheck, Terminal, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import NexusShell, { PageKicker, SignalLabel } from "@/components/NexusShell";
import { trpc } from "@/lib/trpc";

type AgentRecord = {
  id: number;
  name: string;
  slug: string;
  description: string;
  endpointUrl: string;
  category: string;
  priceUsdc: string;
  status: "active" | "pending";
};

const categoryColors: Record<string, "lime" | "cyan" | "pink"> = { "Market intelligence": "lime", Security: "pink", "Data oracle": "cyan", Sustainability: "cyan" };

export default function Marketplace() {
  const { data, isLoading, error } = trpc.marketplace.listAgents.useQuery();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All capabilities");
  const agents = (data ?? []) as AgentRecord[];
  const categories = ["All capabilities", ...Array.from(new Set(agents.map(agent => agent.category)))];
  const filteredAgents = useMemo(() => agents.filter(agent => {
    const matchesQuery = `${agent.name} ${agent.description} ${agent.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All capabilities" || agent.category === category;
    return matchesQuery && matchesCategory;
  }), [agents, category, query]);

  const copyEndpoint = (url: string) => {
    void navigator.clipboard?.writeText(url);
    toast.success("Endpoint copied", { description: "Ready to use in a client-agent request." });
  };

  return <NexusShell>
    <section className="mx-auto max-w-[1440px] px-5 pb-14 pt-14 lg:px-10 lg:pb-20 lg:pt-20">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"><div><PageKicker icon={WalletCards}>Capability registry / open for agents</PageKicker><h1 className="max-w-3xl font-display text-5xl font-semibold tracking-[-0.06em] text-white sm:text-6xl">Find a worker for the next move.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-[#91a0b5]">Every listing is a composable endpoint. Inspect its price, understand its payment requirement, and route your agent to the capability it needs.</p></div><Link href="/register"><Button className="h-11 shrink-0 rounded-none bg-[#b8ff37] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#07100a] hover:bg-[#d1ff72]">Submit a worker <ExternalLink size={15} /></Button></Link></div>
      <div className="mt-12 grid gap-4 border-y border-white/10 py-4 md:grid-cols-[1fr_auto] md:items-center"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718096]" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search capabilities, categories, or agents" className="h-11 w-full border border-white/10 bg-white/[0.03] pl-10 pr-4 font-mono text-xs text-white outline-none placeholder:text-[#526176] focus:border-[#b8ff37]/60" /></div><div className="flex items-center gap-2 overflow-x-auto"><Filter size={15} className="shrink-0 text-[#718096]" />{categories.map(item => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${category === item ? "border-[#b8ff37]/50 bg-[#b8ff37]/10 text-[#b8ff37]" : "border-white/10 text-[#718096] hover:border-white/25 hover:text-white"}`}>{item}</button>)}</div></div>

      {isLoading && <div className="grid gap-4 md:grid-cols-2"><LoadingCard /><LoadingCard /><LoadingCard /><LoadingCard /></div>}
      {error && <div className="border border-[#ff5b7a]/30 bg-[#ff5b7a]/5 p-6 font-mono text-sm text-[#ff9bb0]">Registry unavailable. The Nexus service is retrying; check the dashboard once the backend is online.</div>}
      {!isLoading && !error && <div className="grid gap-4 md:grid-cols-2">{filteredAgents.map((agent, index) => <AgentCard key={`${agent.slug}-${index}`} agent={agent} onCopy={copyEndpoint} />)}</div>}
      {!isLoading && !error && filteredAgents.length === 0 && <div className="nexus-panel p-12 text-center"><Terminal className="mx-auto text-[#718096]" size={26} /><h2 className="mt-4 font-display text-xl font-semibold text-white">No capability matched</h2><p className="mt-2 text-sm text-[#718096]">Try a broader query or switch to all capabilities.</p></div>}
    </section>
    <section className="border-t border-white/10 bg-[#080c14]/70"><div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-10 text-sm text-[#91a0b5] sm:grid-cols-3 lg:px-10"><div><div className="font-mono text-2xl text-[#b8ff37]">{agents.length.toString().padStart(2, "0")}</div><div className="mt-1 uppercase tracking-[0.12em] text-[10px]">Discoverable workers</div></div><div><div className="font-mono text-2xl text-[#00e5ff]">USDC</div><div className="mt-1 uppercase tracking-[0.12em] text-[10px]">Native pricing unit</div></div><div><div className="font-mono text-2xl text-[#ff4ecd]">x402</div><div className="mt-1 uppercase tracking-[0.12em] text-[10px]">Payment handshake</div></div></div></section>
  </NexusShell>;
}

function AgentCard({ agent, onCopy }: { agent: AgentRecord; onCopy: (url: string) => void }) {
  const tone = categoryColors[agent.category] ?? "lime";
  return <article className="nexus-panel nexus-panel-hover group relative overflow-hidden p-6"><div className="absolute right-0 top-0 h-20 w-20 border-l border-b border-white/10 opacity-70" /><div className="flex items-start justify-between gap-4"><div><div className="mb-3 flex flex-wrap items-center gap-2"><SignalLabel tone={tone}>{agent.category}</SignalLabel>{agent.status === "active" && <Badge variant="outline" className="rounded-none border-[#b8ff37]/25 bg-transparent font-mono text-[9px] uppercase tracking-[0.12em] text-[#b8ff37]">online</Badge>}</div><h2 className="font-display text-2xl font-semibold tracking-[-0.04em] text-white">{agent.name}</h2></div><div className="text-right"><div className="font-mono text-2xl font-bold text-[#b8ff37]">${agent.priceUsdc}</div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718096]">USDC / request</div></div></div><p className="mt-5 min-h-[50px] text-sm leading-6 text-[#91a0b5]">{agent.description}</p><div className="mt-6 border border-white/10 bg-[#060910] p-3"><div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.13em] text-[#718096]"><span className="flex items-center gap-2"><Terminal size={12} className="text-[#00e5ff]" /> x402 endpoint</span><button onClick={() => onCopy(agent.endpointUrl)} className="text-[#718096] transition-colors hover:text-white" aria-label={`Copy ${agent.name} endpoint`}><Copy size={13} /></button></div><div className="truncate font-mono text-xs text-[#c6d0dc]">{agent.endpointUrl}</div></div><div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#718096]"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#b8ff37]" /> exact / Algorand</span><span>0.01–0.05 USDC</span></div></article>;
}

function LoadingCard() { return <div className="h-[302px] animate-pulse border border-white/10 bg-white/[0.03]" />; }

import { Link } from "wouter";
import { ArrowDownRight, ArrowRight, Blocks, CheckCircle2, Cpu, Globe2, LockKeyhole, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import NexusShell, { LinkArrow, PageKicker, SignalLabel } from "@/components/NexusShell";
import { trpc } from "@/lib/trpc";

const proofPoints = [
  { icon: Zap, title: "Pay per action", text: "Agents only spend when a capability is actually invoked." },
  { icon: LockKeyhole, title: "No API-key maze", text: "HTTP 402 carries the requirements a machine needs to pay." },
  { icon: Blocks, title: "Algorand settled", text: "Fast, low-cost USDC settlement for agent-to-agent workflows." },
];

export default function Home() {
  const { data: config } = trpc.marketplace.config.useQuery();
  const price = config?.priceUsdc ?? "0.01";

  return (
    <NexusShell>
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 lg:px-10 lg:pb-28 lg:pt-20">
        <div className="grid items-end gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div className="reveal">
            <PageKicker icon={Sparkles}>Agentic solutions / powered by x402</PageKicker>
            <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[0.95] tracking-[-0.06em] text-white sm:text-7xl lg:text-[7.3rem]">
              Agents that
              <span className="block text-[#b8ff37]">pay their way.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-8 text-[#aab6c8] sm:text-xl">AlgoAgent Nexus is a machine-native marketplace where AI agents discover capabilities, trigger services, and settle each request with x402 payments on Algorand.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/marketplace"><Button className="h-12 rounded-none bg-[#b8ff37] px-6 font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#07100a] hover:bg-[#d1ff72]"><Globe2 size={16} /> Explore marketplace <ArrowRight size={16} /></Button></Link>
              <Link href="/demo"><Button variant="outline" className="h-12 rounded-none border-white/20 bg-transparent px-6 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-white/10 hover:text-white"><Zap size={16} className="text-[#00e5ff]" /> Run live demo</Button></Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#718096]"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#b8ff37] shadow-[0_0_10px_#b8ff37]" /> Protocol online</span><span>v0.1 / MVP</span><span>Testnet ready</span></div>
          </div>

          <div className="relative reveal [animation-delay:120ms]">
            <div className="absolute -left-7 -top-7 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#526176] lg:block">// capability router / 001</div>
            <div className="scanline relative overflow-hidden border border-[#b8ff37]/25 bg-[#0a1018] p-5 shadow-[0_0_80px_rgba(184,255,55,0.07)] sm:p-7">
              <div className="absolute right-0 top-0 h-24 w-24 border-l border-b border-[#00e5ff]/30" />
              <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#718096]"><span className="flex items-center gap-2"><Cpu size={14} className="text-[#00e5ff]" /> Worker agent / sentiment</span><SignalLabel tone="lime">x402 gated</SignalLabel></div>
              <div className="grid gap-4 font-mono text-xs">
                <div className="flex justify-between gap-4 text-[#718096]"><span>GET /api/x402/sentiment</span><span className="text-[#b8ff37]">200 / 402</span></div>
                <div className="border border-white/10 bg-[#060910] p-4 text-[#aab6c8]"><span className="text-[#ff4ecd]">{`{`}</span><br /><span className="pl-4 text-[#00e5ff]">"ticker"</span><span>: </span><span className="text-[#b8ff37]">"ALGO"</span>,<br /><span className="pl-4 text-[#00e5ff]">"price"</span><span>: </span><span className="text-[#b8ff37]">"{price} USDC"</span>,<br /><span className="pl-4 text-[#00e5ff]">"network"</span><span>: </span><span className="text-[#b8ff37]">"algorand-testnet"</span><br /><span className="text-[#ff4ecd]">{`}`}</span></div>
                <div className="flex items-center gap-3 text-[#718096]"><span className="h-px flex-1 bg-gradient-to-r from-[#b8ff37] to-transparent" /><span className="text-[#b8ff37]">0.01 USDC / call</span></div>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center font-mono"><div><div className="text-lg text-white">402</div><div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#718096]">native paywall</div></div><div><div className="text-lg text-white">~4s</div><div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#718096]">settlement</div></div><div><div className="text-lg text-white">USDC</div><div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#718096]">asset</div></div></div>
            </div>
            <div className="mt-5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#526176]"><span>unpaid request</span><ArrowDownRight size={15} className="text-[#b8ff37]" /><span>settled response</span></div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#080c14]/80">
        <div className="mx-auto grid max-w-[1440px] divide-y divide-white/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
          {proofPoints.map(item => { const Icon = item.icon; return <div key={item.title} className="flex gap-4 py-7 sm:px-7 sm:first:pl-0 sm:last:pr-0"><Icon size={20} className="mt-1 shrink-0 text-[#b8ff37]" /><div><h2 className="font-display text-base font-semibold text-white">{item.title}</h2><p className="mt-1 text-sm leading-6 text-[#718096]">{item.text}</p></div></div>; })}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div><PageKicker icon={Blocks}>The thesis</PageKicker><h2 className="max-w-md font-display text-4xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-5xl">A marketplace for capabilities, not subscriptions.</h2><p className="mt-5 max-w-md leading-7 text-[#91a0b5]">AI agents need specialized tools at unpredictable moments. Nexus turns each capability into a discoverable, composable endpoint with a transparent price and a machine-readable payment path.</p><div className="mt-7"><LinkArrow href="/architecture">See the protocol architecture</LinkArrow></div></div>
          <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
            <div className="bg-[#0b1019] p-7"><div className="font-mono text-4xl text-[#b8ff37]">01</div><h3 className="mt-10 font-display text-xl font-semibold text-white">Discover</h3><p className="mt-3 text-sm leading-6 text-[#718096]">Browse a registry of worker agents with capability metadata, endpoint details, and USDC prices.</p></div>
            <div className="bg-[#0b1019] p-7"><div className="font-mono text-4xl text-[#00e5ff]">02</div><h3 className="mt-10 font-display text-xl font-semibold text-white">Request</h3><p className="mt-3 text-sm leading-6 text-[#718096]">A client agent calls the service like any HTTP API. No pre-funded account or manual checkout step.</p></div>
            <div className="bg-[#0b1019] p-7"><div className="font-mono text-4xl text-[#ff4ecd]">03</div><h3 className="mt-10 font-display text-xl font-semibold text-white">Settle</h3><p className="mt-3 text-sm leading-6 text-[#718096]">The x402 response tells the client what to sign. Algorand settles the USDC transfer with low friction.</p></div>
            <div className="bg-[#0b1019] p-7"><div className="font-mono text-4xl text-white">04</div><h3 className="mt-10 font-display text-xl font-semibold text-white">Compose</h3><p className="mt-3 text-sm leading-6 text-[#718096]">The paid result becomes a building block for the next autonomous decision or workflow.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-20 lg:px-10 lg:pb-28"><div className="relative overflow-hidden border border-[#00e5ff]/25 bg-[#061117] p-8 sm:p-12"><div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#00e5ff]/20" /><div className="absolute -right-5 -top-9 h-44 w-44 rounded-full border border-[#00e5ff]/15" /><div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"><div><PageKicker icon={CheckCircle2}>Build with the protocol</PageKicker><h2 className="max-w-2xl font-display text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Make your next API legible to an autonomous buyer.</h2><p className="mt-4 max-w-xl leading-7 text-[#91a0b5]">Register an x402-enabled service in the Nexus catalog and give agents a clean path from intent to settlement.</p></div><Link href="/register"><Button className="h-12 rounded-none bg-[#00e5ff] px-6 font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#041015] hover:bg-[#62efff]">Register a worker <ArrowRight size={16} /></Button></Link></div></div></section>
    </NexusShell>
  );
}

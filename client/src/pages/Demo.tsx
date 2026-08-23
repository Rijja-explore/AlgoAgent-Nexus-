import { useState } from "react";
import { ArrowRight, Check, CircleDollarSign, Code2, Loader2, Play, Radio, RotateCcw, Server, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import NexusShell, { PageKicker, SignalLabel } from "@/components/NexusShell";

type DemoStage = "idle" | "request" | "402" | "settle" | "response" | "error";

type DemoResult = {
  agent: string;
  ticker: string;
  sentiment: string;
  confidence: number;
  signal: string;
  price: string;
  payment: { protocol: string; network: string; status: string; transactionId: string };
};

const stageOrder: DemoStage[] = ["request", "402", "settle", "response"];
const delay = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));

export default function Demo() {
  const [ticker, setTicker] = useState("ALGO");
  const [stage, setStage] = useState<DemoStage>("idle");
  const [result, setResult] = useState<DemoResult | null>(null);
  const [requirements, setRequirements] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  const runDemo = async () => {
    const normalized = ticker.trim().toUpperCase().slice(0, 16) || "ALGO";
    setTicker(normalized);
    setError("");
    setResult(null);
    setRequirements(null);
    try {
      setStage("request");
      const unpaidResponse = await fetch(`/api/x402/sentiment?ticker=${encodeURIComponent(normalized)}`);
      await delay(650);
      if (unpaidResponse.status !== 402) throw new Error(`Expected HTTP 402, received ${unpaidResponse.status}.`);
      const unpaidBody = await unpaidResponse.json() as { paymentRequirements?: Record<string, unknown> };
      setRequirements(unpaidBody.paymentRequirements ?? null);
      setStage("402");
      await delay(950);
      setStage("settle");
      await delay(1050);
      const paidResponse = await fetch(`/api/x402/sentiment?ticker=${encodeURIComponent(normalized)}`, { headers: { "PAYMENT-SIGNATURE": "x402-demo" } });
      if (!paidResponse.ok) throw new Error(`Settlement retry failed with HTTP ${paidResponse.status}.`);
      const paidBody = await paidResponse.json() as DemoResult;
      setResult(paidBody);
      setStage("response");
    } catch (runError) {
      setStage("error");
      setError(runError instanceof Error ? runError.message : "The demo could not complete.");
    }
  };

  const reset = () => { setStage("idle"); setResult(null); setRequirements(null); setError(""); };
  const activeIndex = stageOrder.indexOf(stage);

  return <NexusShell>
    <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 lg:px-10 lg:pb-24 lg:pt-20">
      <div className="grid gap-12 lg:grid-cols-[0.76fr_1.24fr] lg:gap-20"><div><PageKicker icon={Radio}>Interactive protocol trace / x402</PageKicker><h1 className="max-w-xl font-display text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-6xl">Watch a machine pay for a decision.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-[#91a0b5]">This sandbox runs the same request-response shape as a live x402 integration. First request the endpoint without payment. Then retry with a demo payment signature and inspect the response.</p><div className="mt-8 border border-[#00e5ff]/25 bg-[#071319] p-5"><div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00e5ff]">Demo guardrail</div><p className="mt-3 text-sm leading-6 text-[#91a0b5]">The browser demo uses an explicit <code className="text-[#b8ff37]">x402-demo</code> signature. Configure a receiver wallet and facilitator to switch the endpoint to live Algorand settlement.</p></div></div>
        <div className="nexus-panel p-5 sm:p-7"><div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><div className="font-mono text-[10px] uppercase tracking-[0.17em] text-[#718096]">Client Agent → Worker Agent</div><h2 className="mt-2 font-display text-2xl font-semibold text-white">Market Sentiment Agent</h2></div><SignalLabel tone={stage === "response" ? "lime" : "cyan"}>{stage === "idle" ? "ready" : stage === "error" ? "attention" : stage === "response" ? "response received" : "running"}</SignalLabel></div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row"><label className="flex-1"><span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#718096]">Asset ticker</span><input value={ticker} onChange={event => setTicker(event.target.value.toUpperCase())} maxLength={16} className="h-12 w-full border border-white/10 bg-[#060910] px-4 font-mono text-sm uppercase tracking-[0.15em] text-white outline-none focus:border-[#b8ff37]/60" /></label><Button onClick={() => void runDemo()} disabled={stage !== "idle" && stage !== "response" && stage !== "error"} className="h-12 rounded-none bg-[#b8ff37] px-6 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#07100a] hover:bg-[#d1ff72] sm:mt-6">{stage !== "idle" && stage !== "response" && stage !== "error" ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />} Run trace</Button></div>
          <div className="mt-8 grid gap-3 sm:grid-cols-4">{stageOrder.map((item, index) => <div key={item} className={`relative border p-4 transition-colors ${stage === item ? "border-[#b8ff37]/60 bg-[#b8ff37]/10" : activeIndex > index ? "border-[#b8ff37]/25 bg-[#b8ff37]/5" : "border-white/10 bg-white/[0.02]"}`}><div className="flex items-center justify-between"><span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#718096]">0{index + 1}</span>{activeIndex > index && <Check size={14} className="text-[#b8ff37]" />}</div><div className="mt-5 font-display text-sm font-semibold text-white">{item === "402" ? "HTTP 402" : item === "request" ? "Request" : item === "settle" ? "Settle" : "Response"}</div><div className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#718096]">{item === "402" ? "payment required" : item === "settle" ? "Algorand testnet" : item === "response" ? "data unlocked" : "no signature"}</div></div>)}</div>
          <div className="mt-6 border border-white/10 bg-[#060910] p-5 font-mono text-xs">{stage === "idle" && <div className="flex items-center gap-3 text-[#718096]"><span className="text-[#b8ff37]">$</span> Ready to call GET /api/x402/sentiment?ticker={ticker || "ALGO"}</div>}{stage !== "idle" && stage !== "error" && <TraceOutput stage={stage} requirements={requirements} result={result} />}{stage === "error" && <div className="text-[#ff9bb0]"><span className="text-[#ff5b7a]">ERR</span> {error}</div>}</div>
          {stage !== "idle" && <div className="mt-4 flex justify-end"><Button variant="outline" onClick={reset} className="h-9 rounded-none border-white/15 bg-transparent font-mono text-[10px] uppercase tracking-[0.13em] text-[#91a0b5] hover:bg-white/10 hover:text-white"><RotateCcw size={13} /> Reset trace</Button></div>}
        </div>
      </div>
    </section>
    <section className="border-y border-white/10 bg-[#080c14]/70"><div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 lg:grid-cols-3 lg:px-10"><FlowNote icon={Server} label="Resource server" title="Declares the price" text="The Worker Agent exposes its capability and returns an HTTP 402 with a machine-readable payment requirement." /><FlowNote icon={Wallet} label="Client agent" title="Signs the intent" text="The Client Agent reads the requirement, signs a payment payload, and retries without a human checkout." /><FlowNote icon={CircleDollarSign} label="Algorand settlement" title="Closes the loop" text="The facilitator verifies and settles USDC on Algorand Testnet before the worker releases its result." /></div></section>
  </NexusShell>;
}

function TraceOutput({ stage, requirements, result }: { stage: DemoStage; requirements: Record<string, unknown> | null; result: DemoResult | null }) {
  if (stage === "request") return <div className="flex items-center gap-3 text-[#c6d0dc]"><span className="text-[#00e5ff]">GET</span> /api/x402/sentiment <span className="text-[#718096]">→ no payment header</span></div>;
  if (stage === "402") return <div><div className="flex items-center gap-3 text-[#ff4ecd]"><span>← 402</span> Payment Required</div><pre className="mt-4 max-h-40 overflow-auto whitespace-pre-wrap text-[10px] leading-5 text-[#91a0b5]">{JSON.stringify(requirements, null, 2)}</pre></div>;
  if (stage === "settle") return <div className="flex items-center gap-3 text-[#00e5ff]"><Loader2 size={14} className="animate-spin" /> PAYMENT-SIGNATURE: x402-demo <span className="text-[#718096]">→ settling on Algorand Testnet</span></div>;
  return <div><div className="flex items-center gap-3 text-[#b8ff37]"><span>← 200</span> Sentiment response unlocked</div><pre className="mt-4 max-h-48 overflow-auto whitespace-pre-wrap text-[10px] leading-5 text-[#91a0b5]">{JSON.stringify(result, null, 2)}</pre></div>;
}

function FlowNote({ icon: Icon, label, title, text }: { icon: typeof Server; label: string; title: string; text: string }) { return <div className="flex gap-4"><Icon size={20} className="mt-1 shrink-0 text-[#b8ff37]" /><div><div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#718096]">{label}</div><h2 className="mt-2 font-display text-lg font-semibold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-[#718096]">{text}</p></div></div>; }

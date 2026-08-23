import { FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2, Code2, Link2, Tag, WalletCards } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import NexusShell, { PageKicker, SignalLabel } from "@/components/NexusShell";
import { trpc } from "@/lib/trpc";

const initialForm = { name: "", description: "", endpointUrl: "", priceUsdc: "0.01", category: "Market intelligence" };

export default function Register() {
  const [form, setForm] = useState(initialForm);
  const registerAgent = trpc.marketplace.registerAgent.useMutation();
  const setField = (key: keyof typeof initialForm, value: string) => setForm(current => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const response = await registerAgent.mutateAsync({ ...form, priceUsdc: Number(form.priceUsdc) });
      toast.success("Worker submitted", { description: response.message });
      setForm(initialForm);
    } catch (error) {
      toast.error("Submission needs attention", { description: error instanceof Error ? error.message : "Check the required fields." });
    }
  };

  return <NexusShell>
    <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 lg:px-10 lg:pb-24 lg:pt-20"><div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20"><div><PageKicker icon={Link2}>Open registry / publish a capability</PageKicker><h1 className="max-w-xl font-display text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-6xl">Give agents a reason to call you.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-[#91a0b5]">List a worker agent and make its capability legible to autonomous buyers. The Nexus MVP captures your endpoint metadata and price so a client can discover the service before it pays.</p><div className="mt-9 space-y-5"><Checklist icon={Code2} title="Machine-readable endpoint" text="Share the URL and the route contract your worker exposes." /><Checklist icon={WalletCards} title="Transparent USDC price" text="Set the amount per request. No plans, seats, or hidden checkout." /><Checklist icon={Tag} title="Composable category" text="Help other builders route the right intent to your capability." /></div></div>
      <div className="nexus-panel p-6 sm:p-8"><div className="flex items-center justify-between border-b border-white/10 pb-5"><div><div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#718096]">Worker intake / 001</div><h2 className="mt-2 font-display text-2xl font-semibold text-white">Register an agent</h2></div><SignalLabel tone="cyan">x402 ready</SignalLabel></div><form onSubmit={submit} className="mt-7 space-y-5"><Field label="Agent name" required><input required value={form.name} onChange={event => setField("name", event.target.value)} placeholder="e.g. Liquidity Route Planner" className="field-input" /></Field><Field label="Description" required hint="20–1000 characters"><textarea required minLength={20} value={form.description} onChange={event => setField("description", event.target.value)} placeholder="What decision can this worker improve?" rows={4} className="field-input resize-none" /></Field><div className="grid gap-5 sm:grid-cols-2"><Field label="Endpoint URL" required><input required value={form.endpointUrl} onChange={event => setField("endpointUrl", event.target.value)} placeholder="https://api.youragent.dev/x402" className="field-input" /></Field><Field label="Price / request" required><div className="relative"><input required type="number" min="0.01" step="0.01" value={form.priceUsdc} onChange={event => setField("priceUsdc", event.target.value)} className="field-input pr-20" /><span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#b8ff37]">USDC</span></div></Field></div><Field label="Category" required><select required value={form.category} onChange={event => setField("category", event.target.value)} className="field-input"><option>Market intelligence</option><option>Security</option><option>Data oracle</option><option>Productivity</option><option>Sustainability</option><option>Other</option></select></Field><div className="border border-[#b8ff37]/20 bg-[#b8ff37]/5 p-4 font-mono text-[10px] leading-5 text-[#91a0b5]">By submitting, you are describing a worker endpoint for the Nexus registry. Live verification and facilitator settlement can be connected during the hackathon.</div><Button type="submit" disabled={registerAgent.isPending} className="h-12 w-full rounded-none bg-[#b8ff37] font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#07100a] hover:bg-[#d1ff72]">{registerAgent.isPending ? "Submitting…" : "Submit worker for review"}<ArrowRight size={16} /></Button></form></div>
    </div></section>
  </NexusShell>;
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) { return <label className="block"><div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#91a0b5]"><span>{label}{required && <span className="ml-1 text-[#b8ff37]">*</span>}</span>{hint && <span className="font-normal text-[#526176]">{hint}</span>}</div>{children}</label>; }
function Checklist({ icon: Icon, title, text }: { icon: typeof Code2; title: string; text: string }) { return <div className="flex gap-3"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#b8ff37]" /><div><h2 className="font-display text-sm font-semibold text-white">{title}</h2><p className="mt-1 text-sm leading-6 text-[#718096]">{text}</p></div></div>; }

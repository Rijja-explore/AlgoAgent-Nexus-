import { Link, useLocation } from "wouter";
import { Activity, ArrowUpRight, Bot, Boxes, CircuitBoard, Code2, GitBranch, LayoutDashboard, Menu, Network, Plus, Radio, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navigation = [
  { href: "/marketplace", label: "Marketplace", icon: Boxes },
  { href: "/demo", label: "Live demo", icon: Radio },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/architecture", label: "Architecture", icon: GitBranch },
];

export default function NexusShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#05070c] text-[#f4f7fb] selection:bg-[#b8ff37] selection:text-[#07100a]">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_0%,rgba(184,255,55,0.09),transparent_32%),radial-gradient(circle_at_90%_20%,rgba(0,218,255,0.08),transparent_28%)]" />
      <div className="pointer-events-none fixed inset-0 z-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.022)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.022)_1px,transparent_1px)] [background-size:44px_44px]" />

      <header className="relative z-20 border-b border-white/10 bg-[#05070c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 lg:px-10">
          <Link href="/" className="group flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <div className="relative flex h-10 w-10 items-center justify-center border border-[#b8ff37]/50 bg-[#b8ff37]/10 text-[#b8ff37] shadow-[0_0_28px_rgba(184,255,55,0.16)]">
              <CircuitBoard size={21} strokeWidth={1.7} />
              <span className="absolute -right-1 -top-1 h-2 w-2 bg-[#ff4ecd] shadow-[0_0_12px_#ff4ecd]" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-[0.18em] text-white">ALGOAGENT</div>
              <div className="font-mono text-[10px] tracking-[0.32em] text-[#91a0b5]">NEXUS / 402</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navigation.map(item => {
              const Icon = item.icon;
              const active = location === item.href;
              return (
                <Link key={item.href} href={item.href} className={`nav-link ${active ? "nav-link-active" : ""}`}>
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <div className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#91a0b5]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#b8ff37] shadow-[0_0_10px_#b8ff37]" />
              Algorand testnet
            </div>
            <Link href="/register">
              <Button className="h-10 rounded-none border border-[#b8ff37]/60 bg-[#b8ff37] px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#07100a] hover:bg-[#d1ff72]">
                <Plus size={15} /> List agent
              </Button>
            </Link>
          </div>

          <button className="flex h-10 w-10 items-center justify-center border border-white/10 text-[#b8ff37] lg:hidden" onClick={() => setMobileOpen(value => !value)} aria-label="Toggle navigation">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#080c14] px-5 py-4 lg:hidden">
            <div className="grid gap-1">
              {navigation.map(item => {
                const Icon = item.icon;
                const active = location === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-3 font-mono text-xs uppercase tracking-[0.14em] ${active ? "bg-[#b8ff37]/10 text-[#b8ff37]" : "text-[#aab6c8]"}`}>
                    <Icon size={15} /> {item.label}
                  </Link>
                );
              })}
            </div>
            <Link href="/register" onClick={() => setMobileOpen(false)}>
              <Button className="mt-4 h-11 w-full rounded-none bg-[#b8ff37] font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#07100a]">
                <Plus size={15} /> List agent
              </Button>
            </Link>
          </div>
        )}
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 border-t border-white/10 bg-[#05070c]/90">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-7 text-[11px] text-[#718096] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div className="flex items-center gap-3 font-mono uppercase tracking-[0.15em]"><Bot size={14} className="text-[#b8ff37]" /> Machine-native commerce layer</div>
          <div className="flex items-center gap-5 font-mono uppercase tracking-[0.12em]"><span>USDC / 0.01</span><span>Algorand / Testnet</span><span>x402 / exact</span></div>
        </div>
      </footer>
    </div>
  );
}

export function PageKicker({ children, icon: Icon = Activity }: { children: React.ReactNode; icon?: typeof Activity }) {
  return <div className="mb-5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8ff37]"><Icon size={14} /> {children}</div>;
}

export function LinkArrow({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.13em] text-[#b8ff37] transition-colors hover:text-white">{children}<ArrowUpRight size={14} /></Link>;
}

export function SignalLabel({ children, tone = "lime" }: { children: React.ReactNode; tone?: "lime" | "cyan" | "pink" }) {
  const colors = { lime: "text-[#b8ff37] border-[#b8ff37]/30 bg-[#b8ff37]/10", cyan: "text-[#00e5ff] border-[#00e5ff]/30 bg-[#00e5ff]/10", pink: "text-[#ff4ecd] border-[#ff4ecd]/30 bg-[#ff4ecd]/10" };
  return <span className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.13em] ${colors[tone]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>;
}

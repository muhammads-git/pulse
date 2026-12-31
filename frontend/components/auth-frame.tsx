import type { ReactNode } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/brand";

interface AuthFrameProps {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

export function AuthFrame({ children, eyebrow, title, description }: AuthFrameProps) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(380px,0.86fr)_1.14fr]">
      <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-ink-950 px-12 py-10 text-white lg:flex xl:px-16">
        <div className="absolute -right-36 -top-32 h-[440px] w-[440px] rounded-full border border-white/[0.06]" />
        <div className="absolute -right-20 -top-16 h-[310px] w-[310px] rounded-full border border-white/[0.07]" />
        <Brand inverse />
        <div className="relative mt-auto max-w-md pb-10">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-teal-300">
            <ShieldCheck aria-hidden="true" className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-teal-300">
            Clarity for every request
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.14] tracking-tight">
            Know when the APIs you depend on need attention.
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-slate-400">
            A focused workspace for keeping tabs on the services behind your product.
          </p>
          <div className="mt-10 flex items-center gap-2 text-sm text-slate-500">
            <span>Built for teams that ship</span>
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </div>
        </div>
        <div className="relative mt-8 border-t border-white/10 pt-5 text-xs text-slate-500">
          Pulse · API reliability
        </div>
      </aside>

      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14">
        <div className="lg:hidden">
          <Brand />
        </div>
        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10">
          <p className="text-sm font-semibold text-accent-700">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-center text-xs text-slate-400">
          Secure access to your Pulse workspace
        </p>
      </section>
    </main>
  );
}

"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Scroll fade-up (.rv), hairline draw (.line-rv), masked headline lines
 *  and count-up stats — IntersectionObserver, reduced-motion safe.
 *  Safety: anything already in view reveals immediately; a timeout
 *  force-reveals so content is never stuck hidden. */
export function MotionFX() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv,.line-rv"));
    if (reduced) { els.forEach(e => e.classList.add("in")); return; }
    // Above-fold content reveals synchronously — never depend on IO for it.
    els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < window.innerHeight * 0.96) e.classList.add("in"); });
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(e => io.observe(e));
    // Content mounted later (Suspense, tabs) must reveal too.
    const scan = () => document.querySelectorAll<HTMLElement>(".rv:not(.in),.line-rv:not(.in)").forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96) e.classList.add("in"); else io.observe(e);
    });
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    const safety = setTimeout(scan, 1400);

    const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target as HTMLElement; cio.unobserve(el);
        const target = parseFloat(el.dataset.count || "0");
        const dec = (el.dataset.count || "").includes(".") ? 1 : 0;
        const t0 = performance.now(), dur = 1500;
        const tick = (t: number) => {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counters.forEach(e => cio.observe(e));
    return () => { io.disconnect(); cio.disconnect(); mo.disconnect(); clearTimeout(safety); };
  }, [pathname]);
  return null;
}

/** Reference loading screen: grey screen, centred wordmark + tagline,
 *  soft fade in, then fade out to reveal the page. */
export function Loader() {
  const [phase,setPhase]=useState<"in"|"out"|"gone">("in");
  useEffect(()=>{
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1=setTimeout(()=>{setPhase("out");document.documentElement.classList.add("loaded");},reduced?150:1450);
    const t2=setTimeout(()=>setPhase("gone"),reduced?250:2250);
    return ()=>{clearTimeout(t1);clearTimeout(t2);};
  },[]);
  if(phase==="gone") return null;
  return <div className={`loader ${phase}`} role="status" aria-label="Precedent Ledger loading">
    <div className="loader-in">
      <div className="loader-word">Precedent Ledger<em>.</em></div>
      <div className="loader-tag">Governed Memory Partners</div>
    </div>
  </div>;
}

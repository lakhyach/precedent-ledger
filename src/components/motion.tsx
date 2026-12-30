"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";

/** Unique animation per element: 10 distinct reveal signatures cycled by index,
 *  so neighbouring sections/cards never share the same motion. */
const SIGNATURES = [
  { y: 56, opacity: 0, filter: "blur(10px)", duration: 1.05, ease: "power3.out" },
  { x: -72, opacity: 0, rotate: -1.6, duration: 1.0, ease: "expo.out" },
  { x: 72, opacity: 0, rotate: 1.6, duration: 1.0, ease: "expo.out" },
  { scale: 0.86, opacity: 0, y: 30, duration: 1.1, ease: "back.out(1.6)" },
  { clipPath: "inset(0 0 100% 0)", opacity: 0, duration: 1.15, ease: "power4.inOut" },
  { rotateX: 38, y: 60, opacity: 0, transformPerspective: 900, duration: 1.1, ease: "power3.out" },
  { y: -44, opacity: 0, scale: 1.04, duration: 0.95, ease: "power2.out" },
  { clipPath: "inset(0 100% 0 0)", opacity: 0, duration: 1.1, ease: "power4.inOut" },
  { rotate: -3, scale: 0.92, opacity: 0, duration: 1.05, ease: "elastic.out(1,0.65)" },
  { y: 80, opacity: 0, skewY: 3, duration: 1.0, ease: "power3.out" },
] as const;

export function MotionFX() {
  const pathname = usePathname();
  const glowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      /* --- hero headline: word-by-word mask rise (unique to hero) --- */
      document.querySelectorAll<HTMLElement>(".hero h1,.page-hero h1").forEach((h) => {
        if (h.dataset.split) return; h.dataset.split = "1";
        h.innerHTML = h.textContent!.split(" ").map(w =>
          `<span class="w-mask"><span class="w-in">${w}</span></span>`).join(" ");
        gsap.from(h.querySelectorAll(".w-in"), { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.055, ease: "expo.out", delay: 0.1 });
      });
      /* --- code cards: staggered 3D deal-in + perpetual float at different periods --- */
      gsap.from(".code-card", { y: 90, x: 60, rotateY: -22, opacity: 0, duration: 1.3, stagger: 0.18, ease: "expo.out", delay: 0.35 });
      document.querySelectorAll(".code-card").forEach((c, i) =>
        gsap.to(c, { yPercent: i % 2 ? 3 : -3, duration: 2.6 + i * 0.9, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.8 }));
      /* --- arcs: draw-on dash flow + scroll parallax at distinct speeds --- */
      document.querySelectorAll<SVGPathElement>(".arcs path,.green-arcs path").forEach((p, i) => {
        gsap.to(p, { strokeDashoffset: i % 2 ? 240 : -240, duration: 9 + i * 1.7, repeat: -1, ease: "none" });
      });
      gsap.utils.toArray<HTMLElement>(".hero-arcs,.page-arcs").forEach((el, i) =>
        gsap.to(el, { y: i ? -70 : 90, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top top", end: "bottom top", scrub: 1.2 } }));
      gsap.utils.toArray<HTMLElement>(".green-arcs").forEach(el =>
        gsap.to(el, { x: 46, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top bottom", end: "bottom top", scrub: 1.4 } }));
      /* --- section/card reveals: unique signature per element --- */
      const targets = gsap.utils.toArray<HTMLElement>(
        ".feature,.inspire-card,.tile,.team,.console-wrap,.packet,.page-panel,.agent-detail,.card-grid>*," +
        ".page-section>h2,.inspire-copy,.tile-copy,.next-btn,.chip-row,.bar-row,.tevent,.step,.draft,.team-logo");
      targets.forEach((el, i) => {
        const sig = SIGNATURES[i % SIGNATURES.length];
        gsap.from(el, { ...sig, immediateRender: false, clearProps: "clipPath,filter,transform", delay: (i % 3) * 0.07,
          scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
      /* --- benchmark bars grow + counters count --- */
      gsap.utils.toArray<HTMLElement>(".bar i").forEach((b, i) => {
        const w = b.style.width; gsap.fromTo(b, { width: 0 }, { width: w, duration: 1.4 + (i % 4) * 0.2, ease: "expo.out",
          scrollTrigger: { trigger: b, start: "top 94%", once: true } });
      });
      document.querySelectorAll<HTMLElement>(".bar-row b,.packet code").forEach(el => {
        const m = el.textContent?.match(/([\d.]+)%/); if (!m) return;
        const end = parseFloat(m[1]), obj = { v: 0 };
        gsap.to(obj, { v: end, duration: 1.6, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
          onUpdate: () => { el.textContent = el.textContent!.replace(/[\d.]+%/, obj.v.toFixed(1) + "%"); } });
      });
      /* --- table rows cascade from alternating sides --- */
      gsap.utils.toArray<HTMLElement>("tbody tr").forEach((r, i) =>
        gsap.from(r, { immediateRender: false, x: i % 2 ? 34 : -34, opacity: 0, duration: 0.7, delay: Math.min(i, 8) * 0.05, ease: "power2.out",
          scrollTrigger: { trigger: r, start: "top 96%", once: true } }));
      /* --- magnetic primary buttons + tilt cards --- */
      document.querySelectorAll<HTMLElement>(".green,.side-cta").forEach(btn => {
        btn.addEventListener("pointermove", e => {
          const r = btn.getBoundingClientRect();
          gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.34, duration: 0.4, ease: "power2.out" });
        });
        btn.addEventListener("pointerleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.45)" }));
      });
      document.querySelectorAll<HTMLElement>(".feature,.tile,.inspire-card").forEach(card => {
        card.addEventListener("pointermove", e => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, { rotateY: px * 7, rotateX: -py * 7, transformPerspective: 850, duration: 0.45, ease: "power2.out" });
          card.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
          card.style.setProperty("--my", `${(py + 0.5) * 100}%`);
        });
        card.addEventListener("pointerleave", () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.5)" }));
      });
      /* --- logo seal spin-in, nav stagger, topbar drop --- */
      gsap.from(".logo-mark", { rotate: -160, scale: 0.4, opacity: 0, duration: 1.1, ease: "back.out(2)", stagger: 0.15 });
      gsap.from(".sidebar nav a", { x: -26, opacity: 0, duration: 0.7, stagger: 0.07, ease: "power3.out", delay: 0.2 });
      gsap.from(".topbar", { y: -54, opacity: 0, duration: 0.9, ease: "expo.out" });
      gsap.from(".side-card", { y: 44, opacity: 0, duration: 1, ease: "back.out(1.5)", delay: 0.55 });
    });
    /* safety net: never leave content hidden if rAF is throttled */
    const safety = setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".w-in,.code-card,.feature,.inspire-card,.tile,.team,.console-wrap,.logo-mark,.sidebar nav a,.topbar,.side-card,tbody tr,.bar-row,.tevent,.step")
        .forEach(el => { el.style.opacity = "1"; el.style.filter = "none"; el.style.clipPath = "none"; });
    }, 3200);
    /* cursor glow + scroll progress (rAF, transform only) */
    const glow = glowRef.current, bar = barRef.current;
    const move = (e: PointerEvent) => { if (glow) glow.style.transform = `translate(${e.clientX - 260}px,${e.clientY - 260}px)`; };
    const scroll = () => { if (bar) { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; } };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true }); scroll();
    return () => { clearTimeout(safety); ctx.revert(); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", scroll); };
  }, [pathname]);

  return <>
    <div ref={barRef} className="scroll-progress" aria-hidden="true"/>
    <div ref={glowRef} className="cursor-glow" aria-hidden="true"/>
  </>;
}

/** Framer Motion page transition — distinct wipe+fade per route change. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <AnimatePresence mode="wait">
    <motion.div key={pathname} className="page-transition"
      initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  </AnimatePresence>;
}

/** Infinite marquee strip (unique motion: horizontal loop). */
export function Marquee() {
  const items = ["Correct once","Prove every decision","Governed memory","Stale facts blocked","Poison quarantined","Sealed packets","Human approval","Meko context layer"];
  const row = [...items, ...items];
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">
    {row.map((t, i) => <span key={i}>{t}<i>◆</i></span>)}
  </div></div>;
}

"use client";

/*
 * Small motion pieces, ported from Magic UI ideas into Aryon's own CSS and
 * Motion: Number Ticker, Highlighter, Animated Circular Progress Bar and
 * Blur Fade. No Tailwind, no copied styles; each one carries a state change.
 */

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Magic UI "Number Ticker": the number is right on first paint, then counts to each new value. */
export function NumberTicker({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduce || shown.current === value) {
      node.textContent = String(value);
      shown.current = value;
      return;
    }
    const controls = animate(shown.current, value, {
      duration: 0.6,
      ease: EASE,
      onUpdate: (latest) => { node.textContent = String(Math.round(latest)); },
    });
    shown.current = value;
    return () => controls.stop();
  }, [value, reduce]);
  return <span ref={ref} className={`num${className ? ` ${className}` : ""}`}>{value}</span>;
}

/** Magic UI "Highlighter" (highlight action): a marker band drawn once under the words that matter, on every wrapped line. */
export function Highlight({ children }: { children: ReactNode }) {
  return <span className="mark">{children}</span>;
}

/** Magic UI "Animated Circular Progress Bar", used only for the Focus timer, where the ring is the clock. */
export function TimerRing({ progress, phase, children }: { progress: number; phase: "focus" | "break"; children: ReactNode }) {
  const radius = 47;
  const length = 2 * Math.PI * radius;
  return (
    <div className="ring" data-phase={phase}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="track" cx="50" cy="50" r={radius} />
        <motion.circle
          className="bar" cx="50" cy="50" r={radius}
          strokeDasharray={length}
          animate={{ strokeDashoffset: length * (1 - Math.min(1, Math.max(0, progress))) }}
          transition={{ duration: 0.5, ease: "linear" }}
        />
      </svg>
      <div>{children}</div>
    </div>
  );
}

/** Magic UI "Blur Fade", without the blur: content is already visible and settles in, once per view. */
export function Settle({ children, id }: { children: ReactNode; id: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={id}
      initial={reduce ? false : { opacity: 0.6, y: 4 }}
      animate={{ opacity: 1, y: 0, transitionEnd: { transform: "none" } }}
      transition={{ duration: 0.18, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const CONFETTI = ["var(--logo-blue)", "var(--logo-flame)", "var(--logo-ember)", "var(--green)"];

/**
 * A small burst of confetti in the logo's colours from the control that finished a task.
 * Plain DOM and the Web Animations API, gone after a second; skipped for reduced motion.
 */
export function celebrate(from?: Element | null) {
  if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = from?.isConnected ? from.getBoundingClientRect() : null;
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : innerHeight / 3;
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  for (let i = 0; i < 22; i++) {
    const piece = document.createElement("i");
    const angle = ((-90 + (Math.random() * 150 - 75)) * Math.PI) / 180;
    const speed = 60 + Math.random() * 80;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    const spin = (Math.random() - 0.5) * 540;
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    piece.style.background = CONFETTI[i % CONFETTI.length];
    if (i % 3 === 0) piece.style.borderRadius = "50%";
    layer.append(piece);
    piece.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.6)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(calc(-50% + ${dx * 1.25}px), calc(-50% + ${dy + 80}px)) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 850 + Math.random() * 300, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
    );
  }
  setTimeout(() => layer.remove(), 1300);
}

/** A placeholder line while something loads: the shape of what is coming, softly pulsing. */
export function SkeletonLine({ width = "100%", height = "0.875rem" }: { width?: string; height?: string }) {
  return <span className="skeleton" style={{ width, height }} aria-hidden="true" />;
}

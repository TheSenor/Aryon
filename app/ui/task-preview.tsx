"use client";

import { useT } from "./lang.tsx";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { FocusEvent, PointerEvent } from "react";
import { createPortal } from "react-dom";
import type { Item } from "../../lib/items.ts";
import { CourseTag, Slip, StatusPill, TypeLabel } from "./task.tsx";

const HOVER = "(hover: hover) and (pointer: fine)";
const subscribeHover = (onChange: () => void) => {
  const query = window.matchMedia(HOVER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** True on a computer with a mouse; phones open the full task sheet on tap instead. */
const useCanHover = () => useSyncExternalStore(subscribeHover, () => window.matchMedia(HOVER).matches, () => false);

const WIDTH = 304;
const GAP = 10;
const DELAY = 350;

type Place = { left: number; top: number; side: "right" | "left" };

/**
 * US-50: hovering a Week card on a computer previews the task in place — brief,
 * instructions, submission requirements, deadline and status — without leaving Week.
 * Returns handlers for the card and the preview itself.
 */
export function useTaskPreview(item: Item) {
  const canHover = useCanHover();
  const id = useId();
  const [place, setPlace] = useState<Place | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const anchor = useRef<HTMLElement | null>(null);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setPlace(null);
  }, []);

  const show = useCallback((target: HTMLElement, delay: number) => {
    clearTimeout(timer.current);
    anchor.current = target;
    timer.current = setTimeout(() => {
      const rect = target.getBoundingClientRect();
      const room = window.innerWidth - rect.right;
      const side = room >= WIDTH + GAP + 8 ? "right" : "left";
      const left = side === "right" ? rect.right + GAP : Math.max(8, rect.left - GAP - WIDTH);
      const top = Math.min(Math.max(8, rect.top - 4), window.innerHeight - 220);
      setPlace({ left, top, side });
    }, delay);
  }, []);

  // Leave the preview out of the way of scrolling, dragging and Esc.
  useEffect(() => {
    if (!place) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("dragstart", hide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("dragstart", hide);
    };
  }, [place, hide]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const cardProps = canHover
    ? {
        onPointerEnter: (event: PointerEvent<HTMLElement>) => event.pointerType === "mouse" && show(event.currentTarget, DELAY),
        onPointerLeave: hide,
        onPointerDown: hide,
        onFocus: (event: FocusEvent<HTMLElement>) => event.target.matches(":focus-visible") && show(event.currentTarget, 0),
        onBlur: hide,
      }
    : {};

  const preview = canHover ? <Preview item={item} id={id} place={place} /> : null;
  return { cardProps, describedBy: place ? id : undefined, preview };
}

function Preview({ item, id, place }: { item: Item; id: string; place: Place | null }) {
  const reduce = useReducedMotion();
  const t = useT();
  if (typeof document === "undefined") return null;
  const details = item.brief || item.instructions || item.submissionRequirements;
  return createPortal(
    <AnimatePresence>
      {place && (
        <motion.div
          key="preview" id={id} role="tooltip" className="task-preview"
          style={{ left: place.left, top: place.top, width: WIDTH }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: place.side === "right" ? -4 : 4, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="tp-title">{item.title}</p>
          <div className="tp-meta">
            <CourseTag course={item.course} />
            <TypeLabel item={item} />
            <StatusPill item={item} />
          </div>
          {details ? (
            <dl className="tp-details">
              {item.brief && <><dt>{t.panel.brief}</dt><dd>{item.brief}</dd></>}
              {item.instructions && <><dt>{t.panel.instructions}</dt><dd className="clamp">{item.instructions}</dd></>}
              {item.submissionRequirements && <><dt>{t.panel.toSubmit}</dt><dd className="clamp">{item.submissionRequirements}</dd></>}
            </dl>
          ) : (
            <p className="tp-none">{item.source === "manual" ? t.week.noBriefOwn : t.week.noBriefCanvas}</p>
          )}
          <div className="tp-foot"><Slip item={item} /><span className="tp-hint">{t.week.clickForDetails}</span></div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

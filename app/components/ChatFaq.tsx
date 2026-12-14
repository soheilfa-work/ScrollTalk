"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { chat } from "../data/chat";
import "../chat-faq.css";
import "lenis/dist/lenis.css";

const COLLAPSED = 64;

export function ChatFaq() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let cancelled = false;
    let lenis: Lenis | null = null;
    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    const setup = () => {
      if (cancelled) return;

      const list = root.querySelector<HTMLElement>(".chat-list");
      if (!list) return;

      if (reduceMotion) {
        list.classList.add("is-ready");
        return;
      }

      lenis = new Lenis({ autoRaf: false });
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const syncs: Array<() => void> = [];

      const ctx = gsap.context(() => {
        const rows = gsap.utils.toArray<HTMLElement>(".row", root);

        rows.forEach((row) => {
          const message = row.querySelector<HTMLElement>(".message");
          const typing = row.querySelector<HTMLElement>(".typing");
          const paragraphs = row.querySelectorAll<HTMLElement>(".content p");
          if (!message || !typing) return;

          const fullWidth = message.offsetWidth;
          gsap.set(message, { width: fullWidth, maxWidth: fullWidth });
          const fullHeight = message.offsetHeight;
          row.style.minHeight = `${fullHeight}px`;

          const computed = getComputedStyle(message);
          const open = {
            borderRadius: computed.borderRadius,
            paddingTop: computed.paddingTop,
            paddingRight: computed.paddingRight,
            paddingBottom: computed.paddingBottom,
            paddingLeft: computed.paddingLeft,
          };

          gsap.set(message, {
            width: COLLAPSED,
            height: COLLAPSED,
            borderRadius: "100%",
            padding: 0,
            scale: 0,
          });

          let phase: "closed" | "dot" | "open" = "closed";
          let dot: "hidden" | "showing" | "shown" | "hiding" = "hidden";
          let collapseAfterExpand = false;

          const expandTl = gsap.timeline({
            paused: true,
            onReverseComplete: () => {
              if (!collapseAfterExpand) return;
              collapseAfterExpand = false;
              hideDot();
            },
          });

          expandTl
            .to(typing, { autoAlpha: 0, duration: 0.2 })
            .to(message, {
              width: fullWidth,
              borderRadius: open.borderRadius,
              paddingLeft: open.paddingLeft,
              paddingRight: open.paddingRight,
              duration: 0.55,
              ease: "power3.inOut",
            })
            .to(
              message,
              {
                height: fullHeight,
                paddingTop: open.paddingTop,
                paddingBottom: open.paddingBottom,
                duration: 0.5,
                ease: "power3.inOut",
              },
              "-=0.2",
            )
            .to(
              paragraphs,
              {
                opacity: 1,
                duration: 0.4,
                stagger: 0.08,
                ease: "power2.out",
              },
              "-=0.25",
            );

          const showDot = () => {
            if (dot === "showing" || dot === "shown") return;
            dot = "showing";
            ctx.add(() => {
              gsap.to(message, {
                scale: 1,
                duration: 0.45,
                ease: "back.out(1.7)",
                overwrite: "auto",
                onComplete: () => {
                  if (dot === "showing") dot = "shown";
                },
              });
            });
          };

          const hideDot = () => {
            if (dot === "hiding" || dot === "hidden") return;
            dot = "hiding";
            ctx.add(() => {
              gsap.to(message, {
                scale: 0,
                duration: 0.3,
                ease: "power2.in",
                overwrite: "auto",
                onComplete: () => {
                  if (dot === "hiding") dot = "hidden";
                },
              });
            });
          };

          const openBubble = () => {
            collapseAfterExpand = false;
            expandTl.timeScale(1);
            if (expandTl.reversed() || expandTl.progress() < 1) expandTl.play();
          };

          const closeBubble = () => {
            if (expandTl.progress() === 0) return;
            expandTl.timeScale(1.35);
            if (!expandTl.reversed()) expandTl.reverse();
          };

          syncs.push(() => {
            const top = row.getBoundingClientRect().top;
            const view = window.innerHeight;
            const enterLine = view * 0.85;
            const expandLine = view * 0.75;
            const slack = 16;

            if (phase === "closed") {
              if (top <= enterLine) phase = "dot";
            } else if (top > enterLine + slack) {
              phase = "closed";
            }

            if (phase === "dot" && top <= expandLine) phase = "open";
            else if (phase === "open" && top > expandLine + slack) phase = "dot";

            if (phase === "open") {
              showDot();
              openBubble();
              return;
            }

            if (phase === "dot") {
              showDot();
              closeBubble();
              return;
            }

            if (expandTl.progress() > 0) {
              collapseAfterExpand = true;
              closeBubble();
              return;
            }

            collapseAfterExpand = false;
            hideDot();
          });
        });
      }, root);

      const syncAll = () => {
        if (cancelled) return;
        syncs.forEach((sync) => sync());
      };

      lenis.on("scroll", syncAll);
      window.addEventListener("resize", syncAll);
      list.classList.add("is-ready");
      syncAll();

      return () => {
        window.removeEventListener("resize", syncAll);
        ctx.revert();
      };
    };

    let release: (() => void) | undefined;

    const start = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;
      release = setup();
    };

    void start();

    return () => {
      cancelled = true;
      root.querySelectorAll<HTMLElement>(".row").forEach((row) => {
        row.style.minHeight = "";
      });
      release?.();
      gsap.ticker.remove(onTick);
      lenis?.destroy();
    };
  }, []);

  return (
    <main className="chat-page" ref={rootRef}>
      <div className="status-bar">
        <span>scrolltalk</span>
        <span>tty/2027</span>
        <span className="status-live">live</span>
      </div>
      <section className="panel intro">
        <p className="eyebrow">~/thread · 2027</p>
        <h1>Scroll the thread.</h1>
        <p className="lede">
          Nia and Jules are texting about the technology that might actually
          show up in 2027. Keep scrolling and the chat types itself.
        </p>
        <p className="scroll-cue">scroll --follow</p>
      </section>

      <section
        className="chat-section"
        aria-label="Chat about technology in 2027"
      >
        <header className="chat-heading">
          <h2>A random Tuesday, sometime in 2027.</h2>
          <p className="lede">
            Not a keynote. Just two friends arguing about what is real, what is
            still a trailer, and what is worth learning before it lands.
          </p>
          <div className="legend">
            <span>
              <i className="swatch nia" aria-hidden="true" /> Nia
            </span>
            <span>
              <i className="swatch jules" aria-hidden="true" /> Jules
            </span>
          </div>
        </header>

        <div className="chat-list">
          {chat.map((line) => (
            <div className={`row ${line.side}`} key={line.id}>
              <div className="message">
                <div className="typing" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="content">
                  <p className="who">{line.speaker}</p>
                  {line.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel outro">
        <p className="eyebrow">exit 0</p>
        <h1>See you in 2027.</h1>
        <p className="lede">
          The tools will get new names. The useful skill is knowing what to hand
          off, and what to keep.
        </p>
      </section>
    </main>
  );
}

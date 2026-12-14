"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { chat } from "../data/chat";
import "../chat-faq.css";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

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
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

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

          let collapseWhenDone = false;

          const enterTl = gsap.timeline({ paused: true });
          enterTl.to(message, {
            scale: 1,
            duration: 0.45,
            ease: "back.out(1.7)",
          });

          const expandTl = gsap.timeline({
            paused: true,
            onReverseComplete: () => {
              if (!collapseWhenDone) return;
              collapseWhenDone = false;
              enterTl.reverse();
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

          ScrollTrigger.create({
            trigger: row,
            start: "top 85%",
            onEnter: () => {
              collapseWhenDone = false;
              enterTl.play();
            },
            onLeaveBack: () => {
              if (expandTl.progress() > 0) {
                collapseWhenDone = true;
                return;
              }
              enterTl.reverse();
            },
          });

          ScrollTrigger.create({
            trigger: row,
            start: "top 75%",
            onEnter: () => {
              collapseWhenDone = false;
              expandTl.play();
            },
            onLeaveBack: () => {
              expandTl.reverse();
            },
          });
        });
      }, root);

      list.classList.add("is-ready");
      ScrollTrigger.refresh();

      return ctx;
    };

    let ctx: gsap.Context | undefined;

    const start = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      ctx = setup();
    };

    void start();

    return () => {
      cancelled = true;
      root.querySelectorAll<HTMLElement>(".row").forEach((row) => {
        row.style.minHeight = "";
      });
      ctx?.revert();
      gsap.ticker.remove(onTick);
      lenis?.destroy();
    };
  }, []);

  return (
    <main className="chat-page" ref={rootRef}>
      <section className="panel intro">
        <p className="eyebrow">Upcoming tech · 2027</p>
        <h1>Scroll the thread.</h1>
        <p className="lede">
          Nia and Jules are texting about the technology that might actually
          show up in 2027. Keep scrolling and the chat types itself.
        </p>
        <p className="scroll-cue">Scroll</p>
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
        <p className="eyebrow">End of thread</p>
        <h1>See you in 2027.</h1>
        <p className="lede">
          The tools will get new names. The useful skill is knowing what to hand
          off, and what to keep.
        </p>
      </section>
    </main>
  );
}

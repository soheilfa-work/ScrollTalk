# Script: build the 2027 chat from the beginning

This document is the full script for the project in this folder. Follow it from an empty directory and you end up with the same page: a scroll-driven chat about technology that may actually show up in 2027.

The interaction comes from Codegrid’s video, [Making an FAQ So Good People Will Scroll to the Bottom Just to Watch It Happen with GSAP](https://www.youtube.com/watch?v=zs0OH5Nz_jY). In that video the FAQ is a conversation. Questions sit on the left, answers on the right. As each line reaches the viewport it pops in as a small circle with a typing indicator, then opens into the full message. Scroll back up and it closes in the opposite order. This project keeps that sequence and replaces the copy with a text thread between two friends, Nia and Jules.

The original lesson is plain HTML, CSS, and JavaScript, plus GSAP, ScrollTrigger, and Lenis. Here those pieces live inside the Next.js app that was already in this folder.

## What you should see when it is done

1. A full-screen title: “Scroll the thread.”
2. A chat heading, then empty space.
3. As you scroll, a pale blue circle appears on the left with three bouncing dots.
4. A little further, that circle stretches into Nia’s message and the words fade in.
5. Jules answers on the right, in yellow.
6. That beat repeats for the rest of the thread.
7. The page ends on “See you in 2027.”
8. Scroll back up and each bubble shrinks to a circle before the circle disappears.

Nia is the blue bubble. Jules is the yellow one.

---

## Step 1 — Create the Next.js app

From the folder where you keep projects, create the app with the App Router and TypeScript. This repository was already created with `create-next-app`, so this step is only for a brand-new folder.

```bash
npx create-next-app@latest my-app
cd my-app
```

Accept TypeScript, the App Router, and Tailwind when the prompts ask. Tailwind is already in this repo. The chat itself is styled with a plain CSS file so the bubble animation stays easy to read.

## Step 2 — Install GSAP and Lenis

GSAP plays the bubble animation. ScrollTrigger starts each timeline when that message reaches a point on the screen. Lenis smooths the scroll and tells ScrollTrigger about every scroll update, so the bubbles stay locked to your position.

```bash
npm install gsap lenis
```

Versions used here: `gsap@3.15.1` and `lenis@1.3.30`.

## Step 3 — Set the title and the display font

Open `app/layout.tsx`.

Keep the Geist fonts that Next.js already loaded. Add Instrument Serif for the big titles, and change the metadata so the browser tab says what the page is.

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Instrument_Serif({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "2027, in a chat",
  description:
    "A scroll-driven conversation about the technology that may actually arrive in 2027.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
```

`LayoutProps<"/">` is the type this version of Next.js already uses in the generated layout. Leave it as it is.

## Step 4 — Write the conversation

Create `app/data/chat.ts`.

Each item is one message.

- `side: "question"` is Nia, aligned left, blue.
- `side: "answer"` is Jules, aligned right, yellow.
- `paragraphs` is the text inside the bubble. A message with two paragraphs fades them in one after another.

The thread is a casual argument, not a product FAQ. They talk about on-device assistants, glasses, solid-state batteries, quantum-safe encryption, home robots, the power grid, and the one skill worth learning before 2027.

The full file is in the appendix and at `app/data/chat.ts`.

## Step 5 — Style the page

Create `app/chat-faq.css`. These are the rules the animation depends on. The rest is layout and color.

1. **Intro and outro** are at least one screen tall, with the heading centered.
2. **The list** is about 75% of the page width and centered, matching the video. On a phone it widens to 92% so the text still fits.
3. **Rows** push questions left and answers right. `align-items: flex-start` keeps the top of the bubble still while it grows downward.
4. **`.message`** is the bubble. `overflow: hidden` is what lets it start as a circle and clip the text until it opens. `width: fit-content` makes the bubble only as wide as the words, up to a max width.
5. **Paragraphs start at `opacity: 0`.** JavaScript fades them in after the bubble has opened.
6. **`.typing`** is three dots, absolutely centered over the bubble. A staggered bounce makes them ripple. They are visible while the bubble is still a circle, then the timeline fades them out.
7. **`.chat-list` starts as `visibility: hidden`.** The script measures the real bubble size, collapses each one, then adds `.is-ready`. That avoids a flash of the full messages before the animation is armed.
8. **`prefers-reduced-motion`** shows the finished thread immediately, with no dot animation.

Nia’s bubble is `#d5e4ff`. Jules’s bubble is `#f0d56a`. Both have a light border, which is the shared bubble look from the video.

The full stylesheet is in the appendix and at `app/chat-faq.css`.

## Step 6 — Build the scroll animation

Create `app/components/ChatFaq.tsx` and mark it with `"use client"`, because it measures the DOM and runs GSAP after the page loads.

The component does three jobs: render the intro, the messages, and the outro; start Lenis; and give every message the same two-step timeline.

### 6.1 Smooth scroll

```tsx
lenis = new Lenis({ autoRaf: false });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(onTick);
gsap.ticker.lagSmoothing(0);
```

`onTick` calls `lenis.raf(time * 1000)`. GSAP’s ticker time is in seconds. Lenis expects milliseconds. `autoRaf: false` matters: if Lenis also ran its own frame loop, the scroll would step twice.

### 6.2 Measure, then collapse

For each `.row`:

1. Read the bubble’s natural width and lock that width, so a later height measurement matches how the text actually wraps.
2. Read the height.
3. Set that height as `min-height` on the row. Every bubble is about to become a 64px circle. Without the reserved height, everything below would jump upward, then jump again when the bubble opens.
4. Remember the computed border radius and padding.
5. Shrink the bubble to a 64px square, make the radius a full circle, remove the padding, and scale it to 0. It is now an invisible dot, waiting.

Do this only after `document.fonts.ready`. If you measure before Instrument Serif and Geist load, the locked sizes will be wrong.

### 6.3 First timeline: the circle appears

A paused timeline scales the bubble from 0 to 1. That is the typing circle popping into view. The dots are already bouncing inside it because of the CSS animation.

### 6.4 Second timeline: the bubble opens

Also paused. It runs in this order:

1. Fade the dots out.
2. Animate the width back to the full width, and restore the side padding and corner radius.
3. Animate the height back to the full height, and restore the top and bottom padding. The position parameter `"-=0.2"` starts the height slightly before the width finishes, so the bubble grows out and down as one motion.
4. Fade the paragraphs in with a small stagger. `"-=0.25"` starts the words while the height is still opening.

### 6.5 Two scroll triggers

Each row gets two triggers, not one.

| Trigger | When the top of the row hits | What plays |
| --- | --- | --- |
| Enter | 85% down the screen | The circle pops in |
| Expand | 75% down the screen | The circle opens into the message |

Scrolling down, you see the dots first, then the message. That gap is the “someone is typing” beat.

Both triggers reverse on the way back up. There is a catch: a fast scroll can ask the circle to vanish while the bubble is still shrinking. A flag, `collapseWhenDone`, handles that.

- If the expand timeline is still open when the enter trigger wants to reverse, set the flag and wait.
- When the expand timeline finishes reversing, `onReverseComplete` sees the flag and only then reverses the circle.

So the close always happens in order: words and size first, circle second.

### 6.6 People who prefer less motion

If `prefers-reduced-motion: reduce` matches, skip Lenis and the timelines. The CSS already shows the paragraphs. The script only adds `.is-ready` so the list is visible.

### 6.7 Cleanup

When the component unmounts, clear the row `min-height`, revert the GSAP context (that kills the ScrollTriggers and inline animation styles), remove the ticker callback, and destroy Lenis.

The markup inside the component is the video’s structure, repeated from the data file:

```tsx
<div className={`row ${line.side}`}>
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
```

The full component is in the appendix and at `app/components/ChatFaq.tsx`.

## Step 7 — Put the chat on the home page

Replace `app/page.tsx` with:

```tsx
import { ChatFaq } from "./components/ChatFaq";

export default function Home() {
  return <ChatFaq />;
}
```

The page stays a Server Component. Only the chat is a Client Component.

## Step 8 — Run it

```bash
npm run dev
```

Open the local URL Next prints, usually `http://localhost:3000`. Scroll slowly through the first two messages and confirm the circle appears before the text. Then scroll back to the top and confirm the bubbles close.

To change the conversation later, edit only `app/data/chat.ts`. The animation treats every row the same way.

---

## File map

| File | Role |
| --- | --- |
| `app/layout.tsx` | Title and fonts |
| `app/page.tsx` | Renders the chat |
| `app/data/chat.ts` | Nia and Jules, 2027 |
| `app/chat-faq.css` | Layout, bubble colors, typing dots |
| `app/components/ChatFaq.tsx` | Lenis, GSAP timelines, scroll triggers |
| `package.json` | `gsap` and `lenis` dependencies |

---

## Appendix: full source

The blocks below are the files this script creates. They match the project as built.

### `app/page.tsx`

```tsx
import { ChatFaq } from "./components/ChatFaq";

export default function Home() {
  return <ChatFaq />;
}
```

### `app/layout.tsx`

See Step 3. The file on disk is the same block.

### `app/data/chat.ts`

```ts
export type ChatSide = "question" | "answer";

export type ChatLine = {
  id: string;
  side: ChatSide;
  speaker: string;
  paragraphs: string[];
};

export const chat: ChatLine[] = [
  {
    id: "wake-up",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "Be honest. If we jump to 2027, what is actually different when I wake up, besides a new phone wallpaper?",
    ],
  },
  {
    id: "on-device",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "The assistant finally lives on the phone, not in a tab you forget to open. It can summarize the night's messages, draft the awkward reply, and translate your cousin's voice note before you've found your keys.",
      "The cloud still exists. It just stops being the place every sentence has to visit.",
    ],
  },
  {
    id: "deal-with-it",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "So I can tell it to deal with my life and go back to sleep?",
    ],
  },
  {
    id: "seatbelt",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "The boring slice of your life, yes. Reorder the thing you always reorder, move a meeting, chase a refund, pull the two documents a form is asking for.",
      "It still pings you before it spends money or sends anything with your name on it. Autonomy, with a seatbelt.",
    ],
  },
  {
    id: "glasses",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "Everyone keeps promising glasses. Are we actually wearing them, or is that still a demo with a fog machine?",
    ],
  },
  {
    id: "second-screen",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "People who already wear glasses will try a pair, because the useful tricks are small. Live captions in a loud room. A recipe that stays put while your hands are wet. A quiet reminder of someone's name.",
      "They will not replace the phone in your pocket. They are a second screen that knows when to shut up.",
    ],
  },
  {
    id: "battery",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "Battery anxiety. Tell me 2027 is the year a laptop survives a flight and the meeting after it.",
    ],
  },
  {
    id: "solid-state",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "Premium laptops and a few cars start shipping solid-state packs. Denser, calmer when they get hot, less likely to fade into a sad two-hour battery by year three.",
      "Everything cheaper still uses today's chemistry, just with less dumb fast-charging. Your bargain earbuds are not getting a miracle.",
    ],
  },
  {
    id: "quantum",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "I keep seeing headlines that quantum computers are going to pop every password. Should I print my life onto paper?",
    ],
  },
  {
    id: "keys",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "Nothing dramatic pops. What you notice is banks, browsers, and messaging apps quietly swapping in quantum-safe keys, the way they once swapped in HTTPS and nobody threw a parade.",
      "The messy version is a long migration, not a single Tuesday where every lock falls open.",
    ],
  },
  {
    id: "robots",
    side: "question",
    speaker: "Nia",
    paragraphs: ["Robots. In the apartment. Be serious."],
  },
  {
    id: "laundry",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "Warehouses are already full of them. Sidewalks are next, on routes a city has actually mapped. Homes get one patient machine that can fetch, wipe a counter, and admit defeat.",
      "Laundry folding is still the final boss. Anyone who promises a robot butler by 2027 is selling the trailer, not the film.",
    ],
  },
  {
    id: "grid",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "And the power grid? I don't want a future that needs a charger the size of a brick.",
    ],
  },
  {
    id: "power",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "Solar panels start stacking a new crystal layer on the old silicon and squeezing more out of the same roof. A handful of small modular reactors leave the slide deck and join real grids.",
      "Your bill does not go to zero. The mix behind the outlet gets cleaner, and a heat wave is less likely to take the whole block with it.",
    ],
  },
  {
    id: "skill",
    side: "question",
    speaker: "Nia",
    paragraphs: [
      "Last one, then I'll let you go. If I only learn one skill before this stuff lands, what is it?",
    ],
  },
  {
    id: "judgment",
    side: "answer",
    speaker: "Jules",
    paragraphs: [
      "How to brief a machine, check its work, and keep the private parts private. The product names will change twice before 2027.",
      "What sticks is knowing what to hand off, what to verify, and what you still want to understand with your own brain.",
    ],
  },
];
```

### `app/chat-faq.css`

```css
.chat-page {
  background:
    radial-gradient(1200px 700px at 50% -10%, rgba(213, 228, 255, 0.16), transparent 55%),
    radial-gradient(900px 500px at 100% 40%, rgba(240, 213, 106, 0.08), transparent 50%),
    #0c0d10;
  color: #f4f1ea;
  min-height: 100vh;
  font-family: var(--font-geist-sans), "Segoe UI", sans-serif;
}

.panel {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4rem 1.5rem;
}

.eyebrow {
  margin: 0 0 1rem;
  font-size: 0.78rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #f0d56a;
}

.panel h1,
.chat-heading h2 {
  margin: 0;
  font-family: var(--font-display), Georgia, serif;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 0.95;
}

.panel h1 {
  font-size: clamp(3.5rem, 10vw, 8rem);
  max-width: 12ch;
}

.panel p.lede {
  max-width: 36rem;
  margin: 1.5rem 0 0;
  font-size: 1.15rem;
  line-height: 1.6;
  color: rgba(244, 241, 234, 0.72);
}

.scroll-cue {
  margin-top: 3rem;
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(244, 241, 234, 0.45);
}

.chat-section {
  padding: 8vh 0 18vh;
}

.chat-heading {
  width: min(75%, 920px);
  margin: 0 auto 4rem;
  text-align: center;
}

.chat-heading h2 {
  font-size: clamp(2.5rem, 6vw, 4.5rem);
}

.chat-heading .lede {
  margin: 1rem auto 0;
  max-width: 38rem;
  color: rgba(244, 241, 234, 0.7);
  line-height: 1.6;
}

.legend {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-top: 1.5rem;
  font-size: 0.85rem;
  color: rgba(244, 241, 234, 0.7);
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.swatch {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.8);
}

.swatch.nia {
  background: #d5e4ff;
}

.swatch.jules {
  background: #f0d56a;
}

.chat-list {
  width: min(75%, 920px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16vh;
  visibility: hidden;
}

.chat-list.is-ready {
  visibility: visible;
}

.row {
  display: flex;
  align-items: flex-start;
}

.row.question {
  justify-content: flex-start;
}

.row.answer {
  justify-content: flex-end;
}

.message {
  position: relative;
  box-sizing: border-box;
  width: fit-content;
  max-width: min(34rem, 78%);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 1.6rem;
  padding: 1.15rem 1.3rem 1.2rem;
}

.row.question .message {
  background: #d5e4ff;
  color: #12151c;
}

.row.answer .message {
  background: #f0d56a;
  color: #1c1608;
}

.content p {
  margin: 0;
  opacity: 0;
  line-height: 1.55;
  font-size: 1.05rem;
}

.content p + p {
  margin-top: 0.8rem;
}

.content .who {
  margin-bottom: 0.35rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.typing {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  pointer-events: none;
}

.typing span {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: currentColor;
  animation: typing-bounce 1s infinite ease-in-out;
}

.typing span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes typing-bounce {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }

  40% {
    transform: translateY(-6px);
    opacity: 1;
  }
}

@media (max-width: 720px) {
  .chat-heading,
  .chat-list {
    width: min(92%, 920px);
  }

  .message {
    max-width: 100%;
  }

  .chat-list {
    gap: 12vh;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing span {
    animation: none;
    opacity: 0;
  }

  .chat-list {
    visibility: visible;
  }

  .content p {
    opacity: 1;
  }
}
```

### `app/components/ChatFaq.tsx`

```tsx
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
          // Keep the open height on the row so later messages do not jump
          // when this bubble shrinks down to a circle.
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

      <section className="chat-section" aria-label="Chat about technology in 2027">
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
          The tools will get new names. The useful skill is knowing what to
          hand off, and what to keep.
        </p>
      </section>
    </main>
  );
}
```

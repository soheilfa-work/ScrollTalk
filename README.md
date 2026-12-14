# ScrollTalk

A scroll-driven chat between Nia and Jules about technology that might actually show up in 2027. Each line starts as a typing bubble, then opens into the message. Scroll back up and it closes the other way.

The motion follows [Codegrid’s GSAP FAQ](https://www.youtube.com/watch?v=zs0OH5Nz_jY). Nia is the blue bubble on the left. Jules is the yellow one on the right.

live demo:
https://scroll-talk.vercel.app/

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Change the thread

Edit `app/data/chat.ts`.

- `side: "question"` is Nia.
- `side: "answer"` is Jules.
- `paragraphs` is the text inside the bubble. Extra paragraphs fade in one after another.

## Stack

Next.js, GSAP ScrollTrigger, and Lenis. The page is `app/page.tsx`. The animation lives in `app/components/ChatFaq.tsx`, and the styles are in `app/chat-faq.css`.

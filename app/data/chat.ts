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

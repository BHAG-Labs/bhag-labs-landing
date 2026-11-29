import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useDarkMode } from "@/hooks/use-dark-mode";
import BhagMark from "@/components/BhagMark";

// The live app (repo: pitchwala, served at app.bhaglabs.com).
const APP = "https://app.bhaglabs.com";

// Links into the app carry the visitor's original campaign tags (and any promo
// code) with them. This page used to stamp every click as "landing", which
// erased the one fact worth knowing: which community the visitor came from. If
// they arrived with no tags, the referring site is used instead.
function appUrl(path: string): string {
  const out = new URLSearchParams();
  try {
    const q = new URLSearchParams(window.location.search);
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "code"]) {
      const v = q.get(k);
      if (v) out.set(k, v.slice(0, 80));
    }
    if (!out.get("utm_source")) {
      const ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
      if (ref && ref !== window.location.hostname) {
        out.set("utm_source", ref);
        out.set("utm_medium", "referral");
      } else {
        out.set("utm_source", "landing");
      }
    }
  } catch {
    out.set("utm_source", "landing");
  }
  return `${APP}${path}?${out.toString()}`;
}
const START_URL = appUrl("/new");
const SAMPLE_URL = appUrl("/sample");
const SIGINT_URL = "https://sigint.bhaglabs.com";

// The slides on this page are the sample deck (SPOT) exactly as the app draws
// it: public/sample/slide-NN.jpg are captures of app.bhaglabs.com/sample, not
// mock-ups. Re-capture them whenever the deck design changes, so this page can
// never show a better deck than the product makes.
const slide = (n: number) => `/sample/slide-${String(n).padStart(2, "0")}.jpg`;

const SLIDE_NAMES: Record<number, string> = {
  1: "Cover",
  2: "Protagonist",
  3: "Pain point",
  4: "Existing solutions",
  5: "The problem",
  6: "The solution",
  7: "How it works",
  8: "Competitive landscape",
  9: "Market size",
  10: "Business model",
  11: "Traction",
  12: "Go-to-market",
  13: "Roadmap and the ask",
  14: "Team",
  15: "Closing",
};

const HERO_SLIDES = [3, 7, 9, 11, 13];
const ALL_SLIDES = Array.from({ length: 15 }, (_, i) => i + 1);

// What the founder says while slide 3 is up, in both lengths. Taken from the
// sample deck's script.
const SCRIPT_5 =
  "But is it the real model? A study this year audited these endpoints, and 45.8% of them were not serving the model they claimed. Almost half. Ryan is paying for one thing and getting another, and nothing on his screen tells him.";
const SCRIPT_3 =
  "But is it the real model? In an audit this year, 45.8% of endpoints were not serving the model they claimed.";

const LEFT_TO_YOU = [
  {
    title: "The order is already decided",
    desc: "Every deck follows one 15-slide structure: a named customer, what is broken for them, your product, the market, the money, and an explicit ask on slide 13. You do not design a deck. You answer questions.",
  },
  {
    title: "It tells you which numbers it looked up",
    desc: "Traction, revenue, team and the raise come only from you. Anything researched to fill a gap, such as a market size, is marked in red on its slide and listed at the end, so you check it before an investor does.",
  },
  {
    title: "You get the words, not only the slides",
    desc: "A word-for-word script in a 3-minute and a 5-minute version, mapped slide by slide. It ships as Word files and in the PowerPoint speaker notes.",
  },
  {
    title: "You can rehearse it against the clock",
    desc: "Practice mode puts each slide next to its lines, paces you word by word, and times every slide. The timer turns red when you run over.",
  },
];

const STEPS = [
  {
    title: "Answer seven questions",
    desc: "What you're building, who it's for, what's broken, how it earns. Plain language, and blanks are fine. No account yet. Point it at a public GitHub repo or paste your README and it reads that to fill the gaps.",
  },
  {
    title: "See your first slides",
    desc: "Your cover, business model, roadmap and team slides are drawn from your answers straight away, in the finished design. Free.",
  },
  {
    title: "Add a credit",
    desc: "One credit generates one deck. Nothing is charged before this step and there is no subscription after it.",
  },
  {
    title: "Generate",
    desc: "The other eleven slides and both scripts take about ten minutes. Close the tab if you like. You get an email when it's ready.",
  },
  {
    title: "Download and rehearse",
    desc: "Take the deck as PowerPoint or PDF and the scripts as Word files, then run it in practice mode. Two re-runs per deck are free when your answers change.",
  },
];

const PACKS = [
  { name: "One deck", price: "$9.99", desc: "One credit. The 15-slide deck and both scripts." },
  { name: "Three decks", price: "$24.99", desc: "$8.33 each. Credits never expire." },
  { name: "Ten decks", price: "$69.99", desc: "$7.00 each. For a cohort or an accelerator batch." },
];

const FAQ = [
  {
    q: "Is this written by AI?",
    a: "Yes. Claude, Anthropic's model, writes the slides and the script from your answers, inside a fixed structure and a set of rules about what it may and may not claim. The layout is drawn by our own code, which is why every deck looks the same quality.",
  },
  {
    q: "Will it make up numbers?",
    a: "Not about your company. Traction, revenue, customers, team and the raise come only from what you type. If you leave those blank, the slide says so honestly instead of inventing something. Where it researches a figure to fill a gap, that figure is marked in red and listed at the end of the deck for you to check.",
  },
  {
    q: "Can I edit the deck afterwards?",
    a: "Yes. The download is a normal PowerPoint file with real text boxes, so you can change anything in PowerPoint, Keynote or Google Slides. You can also change your answers and generate again: two re-runs per deck are free.",
  },
  {
    q: "What if my answers are thin?",
    a: "You still get all fifteen slides. Give it a public GitHub repo or paste your README and it reads that to understand the product. Slides that depend on facts only you know stay honest about what is missing.",
  },
  {
    q: "What if I don't like it?",
    a: "If the first deck we generate is not one you would present, write to hello@bhaglabs.com within 7 days and we return the credit. If a run fails or never finishes, the credit comes back on its own.",
  },
];

const Nav = () => {
  const [dark, setDark] = useDarkMode();
  const [open, setOpen] = useState(false);
  const links = [
    { label: "Sample deck", href: SAMPLE_URL },
    { label: "How it works", href: "#how" },
    { label: "Pricing", href: "#pricing" },
    { label: "Questions", href: "#questions" },
  ];
  return (
    <nav className="lp-nav fixed top-0 left-0 right-0 z-50">
      <div className="max-w-6xl mx-auto px-5 md:px-8 flex items-center justify-between h-16">
        <a href="#" className="flex items-center gap-2.5 leading-none">
          <BhagMark size={26} mode={dark ? "dark" : "light"} className="shrink-0" />
          <span className="font-bold text-lg tracking-tight">BHAG Labs</span>
        </a>

        <div className="hidden md:flex items-center gap-7">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {l.label}
            </a>
          ))}
          <button
            onClick={() => setDark(!dark)}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <a href={START_URL} className="btn btn-primary !min-h-10 !px-4 !text-sm">
            Start my deck
          </a>
        </div>

        <div className="md:hidden flex items-center gap-1">
          <button
            onClick={() => setDark(!dark)}
            className="p-2"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button className="p-2" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t rule bg-background px-5 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="text-base">
              {l.label}
            </a>
          ))}
          <a href={START_URL} className="btn btn-primary">
            Start my deck
          </a>
        </div>
      )}
    </nav>
  );
};

// The hero is the product's output: a real slide, large, that steps through
// five of the fifteen until the visitor takes over.
const HeroDeck = () => {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % HERO_SLIDES.length), 4000);
    return () => clearInterval(t);
  }, [auto]);

  const n = HERO_SLIDES[i];
  return (
    <div>
      <a href={SAMPLE_URL} aria-label="Open the full sample deck" className="relative block">
        {HERO_SLIDES.map((s, j) => (
          <img
            key={s}
            src={slide(s)}
            alt={j === i ? `Sample deck, slide ${s}: ${SLIDE_NAMES[s]}` : ""}
            aria-hidden={j !== i}
            width={1200}
            height={675}
            loading={j === 0 ? "eager" : "lazy"}
            className={`slide-img transition-opacity duration-300 ${j === 0 ? "" : "absolute inset-0"} ${j === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </a>
      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="flex gap-2" role="tablist" aria-label="Sample slides">
          {HERO_SLIDES.map((s, j) => (
            <button
              key={s}
              role="tab"
              aria-selected={j === i}
              aria-label={`Slide ${s}: ${SLIDE_NAMES[s]}`}
              onClick={() => { setAuto(false); setI(j); }}
              className="h-11 w-8 flex items-center"
            >
              <span
                className="block h-1 w-full rounded-full"
                style={{ background: j === i ? "hsl(var(--foreground))" : "hsl(var(--foreground) / 0.18)" }}
              />
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground text-right">
          Slide {n} of 15: {SLIDE_NAMES[n]}
        </p>
      </div>
    </div>
  );
};

const Hero = () => (
  <section className="pt-28 md:pt-36 pb-16 md:pb-24 px-5 md:px-8">
    <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-center">
      <div>
        <h1 className="font-bold text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.2rem]">
          Seven answers in. An investor deck out.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
          Answer seven questions about your startup in plain language. About ten
          minutes later you have a 15-slide deck and the exact words to say on
          every slide.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={START_URL} className="btn btn-primary">Start my deck</a>
          <a href={SAMPLE_URL} className="btn btn-quiet">See a finished deck</a>
        </div>
        <p className="mt-5 text-sm text-muted-foreground max-w-md leading-relaxed">
          No account to start. You see your own first slides before you pay.
          $9.99 for the full deck and both scripts.
        </p>
      </div>
      <HeroDeck />
    </div>
  </section>
);

const Deck = () => (
  <section className="py-16 md:py-24 px-5 md:px-8 border-t rule">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-2xl">
        <h2 className="font-bold text-3xl md:text-5xl leading-tight">This is the whole deck</h2>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          All fifteen slides. SPOT checks whether an AI provider is really serving the
          model it claims, and this is its pitch in the structure every deck here follows.
          It is an example, adapted from a real demo-day pitch with the names, the first
          market and the raise changed.
        </p>
      </div>

      <ol className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {ALL_SLIDES.map((n) => (
          <li key={n}>
            <a href={SAMPLE_URL} className="block transition-opacity hover:opacity-80">
              <img
                src={slide(n)}
                alt={`Slide ${n}: ${SLIDE_NAMES[n]}`}
                width={1200}
                height={675}
                loading="lazy"
                className="slide-img"
              />
              <span className="mt-2 flex gap-2 text-sm">
                <span className="text-muted-foreground tabular-nums">{n}</span>
                <span>{SLIDE_NAMES[n]}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <a href={SAMPLE_URL} className="btn btn-quiet">Open it and download the PowerPoint</a>
        <p className="text-sm text-muted-foreground max-w-md">
          You get an editable .pptx with the script in the speaker notes, a PDF, and each
          script as a Word file.
        </p>
      </div>
    </div>
  </section>
);

const Script = () => {
  const [len, setLen] = useState<"3" | "5">("5");
  return (
    <section className="py-16 md:py-24 px-5 md:px-8 border-t rule">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div>
          <h2 className="font-bold text-3xl md:text-5xl leading-tight">And what you say while it is on screen</h2>
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-xl">
            A deck gets you the meeting. The talk track gets you through it. Every slide
            comes with its lines, written for a 3-minute demo-day slot and a 5-minute
            pitch, so when someone interrupts you on slide nine you know the sentence
            you were about to say.
          </p>
        </div>
        <div className="surface p-4 md:p-5">
          <img src={slide(3)} alt="Slide 3 of the sample deck: the pain point" width={1200} height={675} loading="lazy" className="slide-img" />
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Slide 3, what the founder says</p>
            <div className="flex overflow-hidden rounded border rule text-sm" role="group" aria-label="Script length">
              {(["3", "5"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setLen(k)}
                  aria-pressed={len === k}
                  className="px-3 min-h-9"
                  style={len === k ? { background: "hsl(var(--foreground))", color: "hsl(var(--background))" } : undefined}
                >
                  {k} min
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[1.05rem] leading-relaxed min-h-[7.5rem]">
            {len === "5" ? SCRIPT_5 : SCRIPT_3}
          </p>
        </div>
      </div>
    </section>
  );
};

const LeftToYou = () => (
  <section className="py-16 md:py-24 px-5 md:px-8 border-t rule">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-2xl">
        <h2 className="font-bold text-3xl md:text-5xl leading-tight">Why not just ask a chatbot?</h2>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          You can, and you will get slides. These are the four jobs it leaves with you,
          and the reason this exists.
        </p>
      </div>
      <div className="mt-10 grid md:grid-cols-2 gap-x-12 gap-y-10">
        {LEFT_TO_YOU.map((r) => (
          <div key={r.title} className="border-t rule pt-5">
            <h3 className="font-bold text-xl">{r.title}</h3>
            <p className="mt-2 text-muted-foreground leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const How = () => (
  <section id="how" className="py-16 md:py-24 px-5 md:px-8 border-t rule scroll-mt-16">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-2xl">
        <h2 className="font-bold text-3xl md:text-5xl leading-tight">Five steps, and you pay at the third</h2>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          The first two are free and need no account.
        </p>
      </div>
      <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-8">
        {STEPS.map((s, i) => (
          <li key={s.title} className="border-t rule pt-4">
            <div className="text-sm font-bold accent tabular-nums">Step {i + 1}</div>
            <h3 className="mt-2 font-bold text-lg leading-snug">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const Pricing = () => (
  <section id="pricing" className="py-16 md:py-24 px-5 md:px-8 border-t rule scroll-mt-16">
    <div className="max-w-6xl mx-auto">
      <div className="max-w-2xl">
        <h2 className="font-bold text-3xl md:text-5xl leading-tight">You pay for the deck, once</h2>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          The questions and your first slides are free. One credit generates one deck
          with both scripts. Credits never expire and there is no subscription.
        </p>
      </div>

      <div className="mt-10 grid sm:grid-cols-3 gap-4">
        {PACKS.map((p) => (
          <div key={p.name} className="surface p-6 flex flex-col">
            <div className="text-sm text-muted-foreground">{p.name}</div>
            <div className="mt-1 font-bold text-5xl tracking-tight">{p.price}</div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">{p.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid md:grid-cols-[1fr_auto] gap-6 items-center">
        <p className="text-muted-foreground leading-relaxed max-w-2xl">
          <span className="text-foreground font-semibold">If the first deck is not one you would present</span>,
          write to{" "}
          <a href="mailto:hello@bhaglabs.com" className="underline">hello@bhaglabs.com</a>{" "}
          within 7 days and we return the credit. If a run fails or never finishes, the
          credit comes back on its own. Editing your answers is free, and every deck
          gets two free re-runs.
        </p>
        <a href={START_URL} className="btn btn-primary justify-self-start">Start my deck</a>
      </div>
    </div>
  </section>
);

const Origin = () => (
  <section className="py-16 md:py-24 px-5 md:px-8 border-t rule">
    <div className="max-w-3xl mx-auto">
      <h2 className="font-bold text-3xl md:text-4xl leading-tight">Where the structure comes from</h2>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        The fifteen slides and their order were worked out from decks founders stood up
        and pitched at real demo days. They open on one person with one problem, name
        what that person does today and why it fails, and only then show the product.
        The ask goes on slide 13, where an investor looks for it.
      </p>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
        The product is new. If you pitch with one of these, tell us how it went at{" "}
        <a href="mailto:hello@bhaglabs.com" className="underline text-foreground">hello@bhaglabs.com</a>.
        We read every reply.
      </p>
    </div>
  </section>
);

const Questions = () => (
  <section id="questions" className="py-16 md:py-24 px-5 md:px-8 border-t rule scroll-mt-16">
    <div className="max-w-3xl mx-auto">
      <h2 className="font-bold text-3xl md:text-4xl leading-tight">Questions founders ask first</h2>
      <div className="mt-8 border-b rule">
        {FAQ.map((f) => (
          <details key={f.q} className="border-t rule group">
            <summary className="flex items-center justify-between gap-6 py-5 min-h-12 font-semibold text-lg">
              {f.q}
              <span aria-hidden="true" className="text-muted-foreground text-2xl leading-none group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="pb-6 pr-10 text-muted-foreground leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

const FinalCta = () => (
  <section className="py-20 md:py-28 px-5 md:px-8 border-t rule">
    <div className="max-w-6xl mx-auto md:flex md:items-end md:justify-between gap-10">
      <h2 className="font-bold text-4xl md:text-6xl leading-[1.03] max-w-3xl">
        Your next investor meeting is closer than your deck.
      </h2>
      <div className="mt-8 md:mt-0 flex flex-wrap gap-3 shrink-0">
        <a href={START_URL} className="btn btn-primary">Start my deck</a>
        <a href={SAMPLE_URL} className="btn btn-quiet">See a finished deck</a>
      </div>
    </div>
  </section>
);

const Foot = () => (
  <footer className="border-t rule py-10 px-5 md:px-8">
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-start md:justify-between gap-8">
      <div className="max-w-sm">
        <div className="flex items-center gap-2.5">
          <BhagMark size={22} />
          <span className="font-bold">BHAG Labs</span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          From the same lab: <a href={SIGINT_URL} className="underline">SIGINT</a>, a free daily
          briefing on the startup economy, in your inbox at 9 every morning.
        </p>
      </div>
      <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted-foreground">
        <a href={SAMPLE_URL} className="hover:text-foreground">Sample deck</a>
        <a href="mailto:hello@bhaglabs.com" className="hover:text-foreground">hello@bhaglabs.com</a>
        <a href={`${APP}/privacy`} className="hover:text-foreground">Privacy</a>
        <a href={`${APP}/terms`} className="hover:text-foreground">Terms</a>
      </div>
    </div>
    <div className="max-w-6xl mx-auto mt-8 text-xs text-muted-foreground">
      &copy; {new Date().getFullYear()} BHAG Labs, Inc.
    </div>
  </footer>
);

const Index = () => (
  <div className="lp min-h-screen">
    <Nav />
    <main>
      <Hero />
      <Deck />
      <Script />
      <LeftToYou />
      <How />
      <Pricing />
      <Origin />
      <Questions />
      <FinalCta />
    </main>
    <Foot />
  </div>
);

export default Index;

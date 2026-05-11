import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/timeline")({
  head: () => ({
    meta: [
      { title: "Timeline of Memory — Mudaheranwa" },
      { name: "description", content: "A scrollytelling timeline of the Genocide Against the Tutsi — context, events, and remembrance." },
      { property: "og:title", content: "Timeline of Memory — Mudaheranwa" },
      { property: "og:description", content: "Scroll through key moments preserved in honor of the victims and survivors." },
    ],
  }),
  component: TimelinePage,
});

interface Era {
  year: string;
  title: string;
  body: string;
}

const ERAS: Era[] = [
  {
    year: "Before 1994",
    title: "Decades of dehumanization",
    body: "Long before April 1994, propaganda, discriminatory laws, and waves of violence laid the groundwork. Remembering means understanding how a society can be turned against its neighbors.",
  },
  {
    year: "April 7, 1994",
    title: "The genocide begins",
    body: "Within hours of the assassination of the president, organized killings of Tutsi began across Rwanda. Roadblocks went up. Lists were read. Neighbors became targets.",
  },
  {
    year: "April – July 1994",
    title: "100 days",
    body: "Over a million Tutsi were murdered in approximately 100 days. Churches, schools, and stadiums — places that should have been sanctuaries — became sites of unimaginable loss.",
  },
  {
    year: "July 1994",
    title: "The killing ends",
    body: "The genocide was halted by the Rwandan Patriotic Front. Survivors emerged into a country broken in body and spirit, beginning the long work of return, justice, and grief.",
  },
  {
    year: "1995 – Today",
    title: "Justice, gacaca, and remembrance",
    body: "Through international tribunals, community gacaca courts, and annual Kwibuka commemorations, Rwanda has carried memory forward — refusing forgetting, insisting on dignity.",
  },
  {
    year: "Now",
    title: "We carry the names",
    body: "Mudaheranwa exists so that names, places, and stories are preserved. Each contribution is a candle. Each story is a refusal to let memory fade.",
  },
];

function TimelinePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="Timeline" />

      <section className="px-5 pt-8 pb-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-primary/80 mb-2">Kwibuka — Remember</p>
        <h1 className="text-3xl font-display gold-text leading-tight">A timeline of memory</h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Scroll gently. Each marker holds a moment in the long story of the Genocide Against the Tutsi —
          before, during, and the unfinished work of remembrance.
        </p>
      </section>

      <div ref={containerRef} className="relative px-5 pb-32">
        <div className="absolute left-8 top-0 bottom-0 w-px bg-border" />
        <motion.div
          style={{ height: lineHeight }}
          className="absolute left-8 top-0 w-px bg-gradient-to-b from-primary via-primary/60 to-transparent"
        />

        <div className="space-y-12 pt-4">
          {ERAS.map((era, i) => (
            <motion.article
              key={era.year}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="relative pl-12"
            >
              <span className="absolute left-[26px] top-2 w-3 h-3 rounded-full bg-primary ring-4 ring-background" />
              <p className="text-[11px] uppercase tracking-widest text-primary/80">{era.year}</p>
              <h2 className="mt-1 text-lg font-display text-foreground">{era.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{era.body}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}

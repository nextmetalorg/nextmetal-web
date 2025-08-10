import { useEffect, useState } from "react";
import BackgroundVideo from "@/components/BackgroundVideo";
import { Button } from "@/components/ui/button";
import { BACKGROUND_VIDEOS } from "@/constants/backgroundVideos";

/* ------------------------------------------------------------------ */
/*  CONFIG – tweak copy / links here                                  */
/* ------------------------------------------------------------------ */
const HERO = {
  headline: "NEXTMETAL",
  subtitle: "NEXT-GENERATION UNSTOPPABLE CLOUD",
  panelTag: "PROTOCOL",
};

const ACTIONS = [
  {
    label: "NODE.OPERATORS",
    href: "https://www.nextmetal.org/dashboard",
    variant: "primary",          // our own flag – mapped to Button props below
  },
  {
    label: "AI.DEVELOPERS",
    href: "https://www.nextmetal.org/dashboard",
    variant: "outline",
  },
] as const;


/* ------------------------------------------------------------------ */
/*  HOOK – simple typing effect                                        */
/* ------------------------------------------------------------------ */
function useTypewriter(full: string, speed = 90) {
  const [txt, setTxt] = useState("");

  useEffect(() => {
    if (txt.length === full.length) return;
    const t = setTimeout(() => setTxt(full.slice(0, txt.length + 1)), speed);
    return () => clearTimeout(t);
  }, [txt, full, speed]);

  return txt;
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */
const HeroSection = () => {
  const subtitle = useTypewriter(HERO.subtitle);

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <BackgroundVideo videos={BACKGROUND_VIDEOS} />
      {/* BACKGROUND */}
      <div className="absolute inset-0">
        <div className="cyber-grid opacity-20" />
        <div className="absolute inset-0 bg-gradient-radial from-cyber-blue/10 via-transparent to-cyber-yellow/5" />

        {/* Scan-lines */}
        <div className="absolute inset-0">
          <div className="h-px w-full animate-scan-line bg-gradient-to-r from-transparent via-cyber-blue to-transparent opacity-30" />
          <div
            className="h-px w-full animate-scan-line bg-gradient-to-r from-transparent via-cyber-yellow to-transparent opacity-20"
            style={{ animationDelay: "1.5s" }}
          />
        </div>
      </div>

      {/* GRID */}
      <div className="container px-4 sm:px-6 relative z-10 mx-auto grid items-center gap-8 lg:grid-cols-5">
        {/* ── LEFT (40 %) */}
        <header className="space-y-10 lg:col-span-2">
          {/* Cyber-panel heading */}
          <div className="cyber-panel relative p-6">
            {/* tab */}
            <div
              className="absolute -top-3 left-6 border border-cyber-yellow bg-cyber-dark px-4 py-1"
              style={{
                clipPath: "polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
              }}
            >
              <span className="font-mono text-xs text-cyber-yellow">
                {HERO.panelTag}
              </span>
            </div>

            <h1
              className="glitch-text mb-4 font-cyber text-4xl tracking-widest text-cyber-yellow md:text-5xl"
              data-text={HERO.headline}
            >
              {HERO.headline}
            </h1>

            {/* typewriter subtitle */}
            <p className="font-mono text-lg text-cyber-blue md:text-xl">
              {subtitle}
              <span className="animate-pulse">▍</span>
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <nav className="flex flex-col gap-4 sm:flex-row">
            {ACTIONS.map(({ label, href, variant }) => (
              <Button
                key={label}
                asChild   /* allow <a> inside Button */
                variant={variant === "outline" ? "outline" : "default"}
                className={
                  variant === "outline"
                    ? "border-cyber-yellow text-cyber-yellow hover:bg-cyber-yellow hover:text-cyber-black hover:ring ring-cyber-yellow/20 transition-all duration-300 font-mono text-lg px-8 py-3"
                    : "cyber-border bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue hover:text-cyber-black hover:ring ring-cyber-blue/20 transition-all duration-300 font-mono text-lg px-8 py-3"
                }
              >
                <a href={href}>{label}</a>
              </Button>
            ))}
          </nav>
        </header>

        {/* ── RIGHT (60 %)  – decorative animated cluster */}
        <div className="flex items-center justify-center lg:col-span-3">
          <div className="relative h-60 w-60 sm:h-72 sm:w-72 md:h-96 md:w-96">
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={i}
                className="absolute h-1 w-1 animate-ping rounded-full bg-cyber-blue"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${20 + Math.random() * 60}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

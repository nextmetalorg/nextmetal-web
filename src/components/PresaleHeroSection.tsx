import { useEffect, useState } from 'react'
import BackgroundVideo from '@/components/BackgroundVideo'
import { Button } from '@/components/ui/button'
import { BACKGROUND_VIDEOS } from '@/constants/backgroundVideos'
import JoinPresaleCard from '@/components/joinpresale/JoinPresaleCard'

/* ------------------------------------------------------------------ */
/*  CONFIG                                                            */
/* ------------------------------------------------------------------ */
const HERO = {
  headline: 'NEXTMETAL',
  subtitle: 'NEXT-GENERATION UNSTOPPABLE CLOUD',
  panelTag: 'PROTOCOL'
}

const ACTIONS = [
  {
    label: 'NODE.OPERATORS',
    href: 'https://www.nextmetal.org/dashboard',
    variant: 'default'
  },
  {
    label: 'AI.DEVELOPERS',
    href: 'https://www.nextmetal.org/dashboard',
    variant: 'default'
  }
] as const

const PRESALE = [
  {
    label: 'JOIN PRESALE',
    href: '/joinpresale',
    variant: 'outline'
  }
] as const


const priceCurve = [
  { stage: 'ANGEL', price: 0.05 },
  { stage: 'SEED', price: 0.12 },
  { stage: 'VC', price: 0.25 },
  { stage: 'COMMUNITY', price: 0.5 }
]


function useCounter(target: number) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const step = target / 80
    const id = setInterval(() => {
      setValue(v => {
        const next = v + step
        if (next >= target) {
          clearInterval(id)
          return target
        }
        return next
      })
    }, 40)
    return () => clearInterval(id)
  }, [target])
  return value
}

function useTypewriter(full: string, speed = 90) {
  const [txt, setTxt] = useState('')

  useEffect(() => {
    if (txt.length === full.length) return
    const t = setTimeout(() => setTxt(full.slice(0, txt.length + 1)), speed)
    return () => clearTimeout(t)
  }, [txt, full, speed])

  return txt
}

const PresaleHeroSection = () => {
  const subtitle = useTypewriter(HERO.subtitle)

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
            style={{ animationDelay: '1.5s' }}
          />
        </div>
      </div>

      {/* GRID */}
      <div className="container px-4 sm:px-6 relative z-10 mx-auto grid items-center gap-8 lg:grid-cols-4">
        <header className="space-y-10 lg:col-span-2">
          <div className="cyber-panel relative p-6">
            <div
              className="absolute -top-3 left-6 border border-cyber-yellow bg-cyber-dark px-4 py-1"
              style={{ clipPath: 'polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)' }}
            >
              <span className="font-mono text-xs text-cyber-yellow">{HERO.panelTag}</span>
            </div>
            <h1 className="glitch-text mb-4 font-cyber text-4xl tracking-widest text-cyber-yellow md:text-5xl" data-text={HERO.headline}>
              {HERO.headline}
            </h1>
            <p className="font-mono text-lg text-cyber-blue md:text-xl">
              {subtitle}
              <span className="animate-pulse">▍</span>
            </p>
          </div>
          <nav className="flex flex-col gap-4 sm:flex-row">
            {ACTIONS.map(({ label, href, variant }) => (
              <Button
                key={label}
                asChild
                variant="default"
                className="cyber-border bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue hover:text-cyber-black hover:ring ring-cyber-blue/20 transition-all duration-300 font-mono text-lg px-8 py-3"
              >
                <a href={href}>{label}</a>
              </Button>
            ))}
          </nav>

          {/* Join Presale Card */}
          <JoinPresaleCard />
          <nav className="flex flex-col gap-4 sm:flex-row">
            {PRESALE.map(({ label, href, variant }) => (
              <Button
                key={label}
                asChild
                variant="outline"
                className={
                  variant === 'outline'
                    ? 'border-cyber-yellow text-cyber-yellow hover:bg-cyber-yellow hover:text-cyber-black hover:ring ring-cyber-yellow/20 transition-all duration-300 font-mono text-lg px-8 py-3'
                    : 'cyber-border bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue hover:text-cyber-black hover:ring ring-cyber-blue/20 transition-all duration-300 font-mono text-lg px-8 py-3'
                }
              >
                <a href={href}>{label}</a>
              </Button>
            ))}
          </nav>

        </header>

      </div>
    </section>
  )
}

export default PresaleHeroSection

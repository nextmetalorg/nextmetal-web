import React from "react";
import { Skeleton } from '@/components/ui/skeleton';
import { useNetworkMetrics } from '@/hooks/useNetworkMetrics';

type FooterFeature = {
    label: string;
    value: string;
};

type FooterProps = {
    /** left-column status text */
    statusText?: string;
    /** animated network badge */
    network?: string;
    nodes?: string;

    /** provenance address */
    provenance?: string;
    /** on-chain/network stats */
    netStats?: string;
    /** quick links */
    links?: { href: string; title: string }[];
    /** extra facts (rendered as small “feature badges”) */
    facts?: FooterFeature[];
};

const defaultLinks = [
    { href: "https://x.com/nextmetalorg", title: "X" },
    { href: "#", title: "Instagram" },
    { href: "https://discord.gg/RvwJq7tTET", title: "Discord" },
];

const FooterSection: React.FC<FooterProps> = ({
    statusText = "All systems operational.",
    network = "99.97%",
    nodes = "Nodes: 0",
    provenance = "0x3ce78378F6fcdAA8F17e82745bEfE5352a4Ce385",
    netStats = "NODE.COUNT: 57 | BLOCK.HEIGHT: 1,567,000",
    links = defaultLinks,
    facts = [],
}) => {
    const { data, isLoading } = useNetworkMetrics();
    // Safely access metric data when API responses are missing
    const metrics = data?.data?.row;
    const year = new Date().getFullYear();

    return (
        <footer
            aria-label="Site footer"
            className="relative z-10 border-t border-cyber-blue/20 bg-cyber-dark/90 backdrop-blur-sm"
        >
            <div className="container mx-auto px-4 py-12">
                {/* GRID */}
                <div className="grid gap-10 md:grid-cols-3">
                    {/* STATUS */}
                    <section>
                        <h3 className="mb-4 font-cyber text-lg tracking-widest text-cyber-yellow">
                            SYSTEM.STATUS
                        </h3>
                        <p className="font-mono text-sm leading-relaxed text-cyber-blue/70">
                            {statusText}
                        </p>
                        <div className="mt-2 flex items-center space-x-2">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-cyber-blue" />
                            {isLoading ? (
                                <Skeleton className="h-4 w-20" />
                            ) : (
                                <span className="font-mono text-xs text-cyber-blue">
                                    Network: {metrics ? `${metrics.signal_strength}%` : network}
                                </span>
                            )}
                        </div>
                        <div className="mt-2 flex items-center space-x-2">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-cyber-blue" />
                            {isLoading ? (
                                <Skeleton className="h-4 w-20" />
                            ) : (
                                <span className="font-mono text-xs text-cyber-blue">
                                    Nodes: {metrics ? metrics.node_count : nodes.replace('Nodes: ', '')}
                                </span>
                            )}
                        </div>
                    </section>

                    {/* LINKS */}
                    <nav aria-label="Footer links">
                        <h3 className="mb-4 font-cyber text-lg tracking-widest text-cyber-yellow">
                            CONNECT
                        </h3>
                        <ul className="space-y-2">
                            {links.map((l) => (
                                <li key={l.title}>
                                    <a
                                        href={l.href}
                                        className="block font-mono text-sm text-cyber-blue/70 transition-colors hover:text-cyber-blue"
                                        rel="noopener noreferrer"
                                    >
                                        &gt; {l.title}
                                    </a>
                                </li>
                            ))}
                        </ul>

                        {/* optional small badges */}
                        {facts.length > 0 && (
                            <div className="mt-6 grid gap-2 sm:grid-cols-2">
                                {facts.map((f) => (
                                    <div
                                        key={f.label}
                                        className="cyber-panel cyber-border flex flex-col items-center justify-center rounded p-2 text-center"
                                    >
                                        <span className="font-cyber text-cyber-yellow">{f.value}</span>
                                        <span className="font-mono text-xs text-cyber-blue/60">
                                            {f.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </nav>

                    {/* PROVENANCE */}
                    <section>
                        <h3 className="mb-4 font-cyber text-lg tracking-widest text-cyber-yellow">
                            PROVENANCE
                        </h3>
                        <p className="font-mono text-xs text-cyber-blue/50">{provenance}</p>
                        <p className="mt-4 font-mono text-xs text-cyber-blue/40">EVM</p>
                    </section>
                </div>

                {/* COPYRIGHT */}
                <div className="mt-12 border-t border-cyber-blue/20 pt-8 text-center">
                    <p className="mb-2 font-mono text-xs text-cyber-blue/50">
                        <a href="/docs/disclaimer.md" target="_blank" rel="noreferrer">Disclaimer</a>
                    </p>
                    <p className="font-mono text-xs text-cyber-blue/50">
                        © {year} NEXTMETAL.ORG &gt; ALL.RIGHTS.RESERVED
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default FooterSection;

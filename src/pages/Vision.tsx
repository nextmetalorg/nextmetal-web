import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";

const Vision = () => {
  const scrollToNext = (nextId: string) => {
    document.getElementById(nextId)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  return (
    <div className="min-h-screen bg-cyber-black text-cyber-blue relative">
      <Navigation />

      {/* Background effects */}
      <div className="cyber-grid fixed inset-0 opacity-20 pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-radial from-cyber-blue/5 via-transparent to-cyber-yellow/5 pointer-events-none" />

      {/* Section 1 */}
      <div
        className="min-h-screen flex flex-col items-center py-16"
        id="section1"
      >
        <div className="container mx-auto px-4 max-w-6xl overflow-x-auto no-scrollbar">
          <div className="cyber-panel rounded-lg p-8 text-center mb-8 mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-4 font-mono">
              Next Metal
            </h2>
            <h3 className="text-xl text-secondary mb-6">
              The future of AI should be shaped by the people.
            </h3>
            <Button
              onClick={() => scrollToNext("section2")}
              className="bg-secondary/20 border border-secondary/30 text-secondary hover:bg-secondary/30 font-mono"
            >
              RESIST
            </Button>
          </div>

          <div className="text-foreground/80 leading-relaxed space-y-4 w-full sm:columns-2">
            <div className="float-left mr-6 mb-4">
              <img
                src="/images/exponential.jpg"
                alt="Exponential growth"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              Artificial Intelligence (AI) is a transformative force with the
              power to reshape every aspect of our lives—from healthcare and
              finance to transportation and beyond. While AI breakthroughs solve
              complex problems and automate tedious tasks, it also introduces
              urgent challenges: job displacement, privacy, bias, and the moral
              weight of machine-driven decisions.
            </p>

            <p>
              The speed of AI development is accelerating and unfortunately the
              people are not keeping up with the pace. Thus we risk that the AI
              systems we build are not aligned with values and priorities of
              broader community. We believe a different path is necessary—one
              rooted in open-source collaboration and decentralized AI. By
              distributing blockchain incentives, every contributor—whether
              providing data, writing code, or advocating for the network—should
              share equitably in the value they help create.
            </p>

            <div className="float-right ml-6 mb-4">
              <img
                src="/images/nodes.jpg"
                alt="Network nodes"
                className="w-48 rounded-lg cyber-border"
              />
            </div>

            <p>
              Just as early Internet pioneers hosted websites on home servers
              and cypherpunks ran Bitcoin nodes on personal machines, today's
              Web3 ethos empowers us to build a peer-to-peer AI cloud. By
              harnessing idle GPUs and uniting the global Web3 community, we
              equip developers with the tools to create truly open-source
              models—aligned in both purpose and incentive.
            </p>

            <p>
              Next Metal brings this vision to life through three core pillars:
              1. Next Metal Network—orchestrates and manages compute resources.
              2. Next Metal Protocol—incentivizes contributions and fairly
              allocates $MET rewards. 3. Next Metal Platform—enables building,
              deploying, and scaling decentralized AI models.
            </p>

            <div className="float-left mr-6 mb-4">
              <img
                src="/images/decentralized.jpg"
                alt="Decentralized network"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              Ultimately, this decentralized AI infrastructure will reshape not
              only how models are developed and deployed, but who gets to
              participate in that process. The next AI innovation will spring
              from dorm rooms, garages, community projects, and co-working
              spaces around the world.
            </p>
          </div>
        </div>
      </div>

      {/* Section 2 */}
      <div
        className="min-h-screen flex flex-col items-center py-16"
        id="section2"
      >
        <div className="container mx-auto px-4 max-w-6xl overflow-x-auto no-scrollbar">
          <div className="cyber-panel rounded-lg p-8 text-center mb-8 mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-4 font-mono">
              Next Metal
            </h2>
            <h3 className="text-xl text-secondary mb-6">
              We can build a truly distributed, decentralized, and opensource
              AI.
            </h3>
            <Button
              onClick={() => scrollToNext("section3")}
              className="bg-secondary/20 border border-secondary/30 text-secondary hover:bg-secondary/30 font-mono"
            >
              BUILD
            </Button>
          </div>
          <div className="text-foreground/80 leading-relaxed space-y-4 w-full sm:columns-2">
            <div className="float-left mr-6 mb-4">
              <img
                src="/images/bitcoin.jpg"
                alt="Bitcoin"
                className="w-48 rounded-lg cyber-border"
              />
            </div>

            <p>
              The Bitcoin whitepaper introduced a radical idea: a decentralized
              digital currency that could operate without a central authority.
              This concept has since evolved into a broader vision of
              decentralized systems, where power is distributed among
              participants rather than concentrated in a few entities.
            </p>

            <div className="float-left mr-6 mb-4">
              <img
                src="/images/justice.jpg"
                alt="Justice"
                className="w-48 rounded-lg cyber-border"
              />
            </div>

            <p>
              The Next Metal project is a response to these questions. We
              envision a world where AI is a tool designed by the people and for
              the people. A world where individuals can contribute their unique
              skills and resources to build AI systems that reflect their values
              and priorities.
            </p>

            <div className="float-left mr-6 mb-4">
              <img
                src="/images/fruit.jpg"
                alt="Low hanging fruit"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              The low hanging fruit is to start with the decentralized
              infrastructure. Where individuals can contribute their idle
              computer to serve as a node in the AI network. By doing so, we can
              create an AI infrastructure that owned by the people.
            </p>

            <p>
              Next we can focus fine-tuning and distiling the models for
              specific tasks. By using the decentralized infrastructure, we can
              create a marketplace for AI models. This will create a more
              diverse and inclusive AI ecosystem, where individuals can
              contribute their unique skills and knowledge.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3 */}
      <div
        className="min-h-screen flex flex-col items-center py-16"
        id="section3"
      >
        <div className="container mx-auto px-4 max-w-6xl overflow-x-auto no-scrollbar">
          <div className="cyber-panel rounded-lg p-8 text-center mb-8 mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-4 font-mono">
              NEXT METAL
            </h2>
            <h3 className="text-xl text-secondary mb-6">
              We can contribute our individual resources and together capture
              the value generated by AI.
            </h3>
            <Button
              onClick={() => scrollToNext("section4")}
              className="bg-secondary/20 border border-secondary/30 text-secondary hover:bg-secondary/30 font-mono"
            >
              EARN
            </Button>
          </div>
          <div className="text-foreground/80 leading-relaxed space-y-4 w-full sm:columns-2">
            <div className="float-left mr-6 mb-4">
              <img
                src="/images/you.jpg"
                alt="You"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              The opportunity to capture market share in the artificial
              intelligence space is larger than ever. The global AI market is
              projected to reach $190 billion by 2025, with a compound annual
              growth rate (CAGR) of 42.2%.
            </p>

            <p>
              At Next Metal, we are building a decentralized AI infrastructure
              and platform that empowers individuals to contribute to the
              network. Our platform empowers users to contribute and monetize
              their own hardware, skills, and data, participating directly in
              the AI economy.
            </p>

            <div className="float-left mr-6 mb-4">
              <img
                src="/images/party.jpg"
                alt="Community"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              We aim to build a community of developers, researchers, and
              enthusiasts who are passionate about AI and its potential to
              transform the world. A community that embraces the ethos of
              decentralization, the principles of Web3, and open-source culture.
            </p>

            <p>
              The special feature of the Next Metal is permissionless incentives
              mechanism. The Next Metal project is designed to capture the value
              generated by AI and distribute it fairly among all contributors
              through $MET tokens.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4 */}
      <div
        className="min-h-screen flex flex-col items-center py-16"
        id="section4"
      >
        <div className="container mx-auto px-4 max-w-6xl overflow-x-auto no-scrollbar">
          <div className="cyber-panel rounded-lg p-8 text-center mb-8 mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-4 font-mono">
              Next Metal
            </h2>
            <h3 className="text-xl text-secondary mb-6">
              Those who own the infrastructure control the AI.
            </h3>
            <Button
              onClick={() => (window.location.href = "/")}
              className="bg-secondary/20 border border-secondary/30 text-secondary hover:bg-secondary/30 font-mono"
            >
              CONTROL
            </Button>
          </div>

          <div className="text-foreground/80 leading-relaxed space-y-4 w-full sm:columns-2">
            <div className="float-left mr-6 mb-4">
              <img
                src="/images/nextmetal_.jpg"
                alt="Next Metal"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              By building an AI infrastructure governed collectively by the
              people, we unlock a new paradigm in how artificial intelligence is
              developed, deployed, and owned. This model ensures that the
              benefits of AI—compute access, data, model outputs, and economic
              upside—are distributed equitably and permissionlessly.
            </p>

            <p>
              Control over infrastructure means control over direction. In a
              community-driven system, resource allocation can be decided
              transparently by those who participate. The community can choose
              which datasets to prioritize, which models to refine, which
              projects to fund, and which teams to empower.
            </p>

            <p>
              A democratized infrastructure flips that logic. It fosters
              accountability, experimentation, and resilience. It gives rise to
              AI systems that reflect the needs of diverse communities—not just
              shareholders.
            </p>

            <div className="float-left mr-6 mb-4">
              <img
                src="/images/orchard.jpg"
                alt="Orchard"
                className="w-64 rounded-lg cyber-border"
              />
            </div>

            <p>
              In short, by collectively owning and governing the substrate of
              AI, we gain the power not just to build better models, but to
              decide what "better" actually means.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Vision;

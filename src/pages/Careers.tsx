import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';

interface Role {
  title: string;
  description: string;
  responsibilities: string;
  requirements: string;
  applyUrl: string;
}

interface Department {
  name: string;
  roles: Role[];
}

const Careers = () => {
  const [expandedRole, setExpandedRole] = useState<string | null>(null);

  const departments: Department[] = [
    {
      name: "AI Research & Engineering",
      roles: [
        {
          title: "Senior AI Engineer",
          description: "Own end-to-end lifecycle of large-scale ML systems in a decentralized environment.",
          responsibilities: "Lead design, training, fine-tuning and deployment of cutting-edge models. Define architecture standards and best practices for model governance. Mentor junior engineers and collaborate closely with protocol and platform teams. Optimize performance for distributed, peer-to-peer inferencing workloads.",
          requirements: "5+ years in AI/ML engineering, ideally at scale. Expertise with TensorFlow, PyTorch or equivalent frameworks. Proven track record deploying models in production environments. Familiarity with decentralized systems, blockchain protocols a plus. Excellent communication, leadership and problem-solving skills.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        },
        {
          title: "Research Scientist",
          description: "Drive breakthrough ML research and translate prototypes into production.",
          responsibilities: "Advocate and publish novel ML architectures in top-tier venues. Prototype algorithms for decentralized AI orchestration. Collaborate with engineering to productionize research prototypes. Represent Next Metal at conferences, workshops and online forums.",
          requirements: "PhD in Machine Learning, Computer Science or related field. Strong publication record in leading journals or conferences. Hands-on experience with deep learning toolkits (TensorFlow, PyTorch). Understanding of distributed systems and blockchain integration. Excellent written and verbal communication skills.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        }
      ]
    },
    {
      name: "Blockchain Development",
      roles: [
        {
          title: "Smart-Contract Developer",
          description: "Architect, audit and deploy high-security smart contracts in Solidity & Rust.",
          responsibilities: "Design and implement modular, upgradeable contracts. Perform rigorous security audits and formal verifications. Collaborate with protocol engineers to integrate chain logic. Write comprehensive test suites and maintain CI pipelines.",
          requirements: "3+ years in smart-contract development (Solidity, Rust). Deep understanding of EVM, WASM and other chain VM internals. Experience on Ethereum and at least one other blockchain. Strong focus on security, gas optimization and best practices. Demonstrated ability to work in fast-paced, cross-functional teams.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        },
        {
          title: "Protocol Engineer",
          description: "Design and optimize consensus protocols for performance and decentralization.",
          responsibilities: "Architect consensus and networking layers for robust throughput. Benchmark and tune protocol parameters under real-world conditions. Collaborate on cross-chain and interoperability initiatives. Maintain high availability and resilience SLAs.",
          requirements: "5+ years in blockchain protocol design & development. Expertise in consensus algorithms (PoS, DAGs, BFT variants). Strong systems programming skills (Go, Rust, C++). Experience with distributed databases and P2P networks. Excellent analytical, troubleshooting and communication skills.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        }
      ]
    },
    {
      name: "Cloud & Infrastructure",
      roles: [
        {
          title: "Infrastructure Architect",
          description: "Build and maintain our peer-to-peer GPU cloud for industry-leading uptime.",
          responsibilities: "Design scalable, fault-tolerant GPU clusters on AWS/GCP/Azure. Implement container orchestration (Kubernetes, Nomad, etc.). Monitor performance, automate fail-over and capacity planning. Ensure security compliance across the infrastructure stack.",
          requirements: "5+ years in cloud architecture and operations. Proficiency with IaC tools (Terraform, Pulumi). Deep knowledge of Docker, Kubernetes or similar platforms. Experience integrating on-chain and off-chain systems. Strong communication and teamwork skills.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        }
      ]
    },
    {
      name: "Business & Marketing",
      roles: [
        {
          title: "Growth Marketing Lead",
          description: "Own user-acquisition strategy and drive growth across digital channels.",
          responsibilities: "Develop and optimize multi-channel marketing campaigns. Analyze performance data and pivot strategies in real time. Collaborate with product to align messaging and positioning. Lead A/B testing and growth-hacking experiments.",
          requirements: "5+ years in growth or digital marketing, preferably in tech. Proven track record scaling user-acquisition funnels. Strong SQL/data-analysis skills (Mixpanel, Google Analytics). Excellent communication and cross-functional collaboration. Passion for AI, blockchain and decentralized technologies.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        },
        {
          title: "Partnerships Manager",
          description: "Establish and nurture strategic alliances across Web3 and enterprise.",
          responsibilities: "Identify and negotiate high-value partnerships. Develop joint offerings with ecosystem partners. Track and report on partnership performance metrics. Represent Next Metal at industry events and conferences.",
          requirements: "3+ years in business development or strategic partnerships. Strong network in blockchain/Web3 or enterprise sectors. Excellent negotiation, presentation and relationship-building skills. Self-starter who thrives in fast-moving environments.",
          applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfSv4hvA9bdlWat-YcyWUUEdTZp3PCd_0svhU_888ezlq52mQ/formResponse"
        }
      ]
    }
  ];

  const teamMembers = [
    {
      name: "Five",
      title: "AI Lord & Founder",
      description: "12+ years of experience in AI, specializing in large-scale model training and deployment.",
      image: "/images/five.jpg",
      link: "https://x.com/fiveoceans_dev"
    },
    {
      name: "LevX",
      title: "Crypto czar",
      description: "12+ years of blockchain architecture experience, building resilient, permissionless networks.",
      image: "/images/levx.jpg",
      link: "https://x.com/levx_me"
    },
    {
      name: "DK Jang",
      title: "Lead Cloud Engineer",
      description: "5+ years crafting scalable, high-performance systems for global platforms.",
      image: "/images/member.jpg",
      link: null
    },
    {
      name: "A Park",
      title: "Senior Software Developer",
      description: "7+ years high-performance software development, specializing in distributed systems.",
      image: "/images/member.jpg",
      link: null
    },
    {
      name: "Roman",
      title: "Product Lead",
      description: "7+ years in product management, driving user-centric design and innovation.",
      image: "/images/member.jpg",
      link: null
    }
  ];

  const toggleRole = (roleKey: string) => {
    setExpandedRole(expandedRole === roleKey ? null : roleKey);
  };

  return (
    <div className="min-h-screen bg-cyber-black text-cyber-blue relative">
      <Navigation />

      {/* Background effects */}
      <div className="cyber-grid fixed inset-0 opacity-20 pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-radial from-cyber-blue/5 via-transparent to-cyber-yellow/5 pointer-events-none" />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <div className="h-px bg-primary/30 mb-8"></div>
          
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <img 
                src="/images/nextmetal_.jpg" 
                alt="Next Metal" 
                className="w-full max-w-md rounded-lg cyber-border"
              />
              
              <div className="space-y-4">
                <h1 className="text-4xl font-bold text-primary font-mono">
                  Careers at Next Metal
                </h1>
                <p className="text-foreground/80 leading-relaxed">
                  Next Metal is democratizing AI by fusing it with secure, blockchain-powered infrastructure.
                  We empower individuals to own, build, and deploy AI at scale—together.
                  If you thrive in a fast-paced, mission-driven culture where every voice matters, you belong here.
                </p>
                
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-secondary">Why Next Metal?</h2>
                  <p className="text-foreground/80 leading-relaxed">
                    Joining Next Metal means more than a job—you become part of a movement to decentralize AI.
                    You'll work alongside passionate experts, enjoy limitless opportunities for growth, and share in the company's success.
                  </p>
                  <p className="text-foreground/80 leading-relaxed">
                    As an early team member, you'll have outsized impact, equity upside, and direct influence on our roadmap.
                    We seek creative problem-solvers who care deeply about open-source, fairness, and pushing technology forward.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-primary/30 mb-12"></div>

        {/* Open Roles Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-secondary mb-8 font-mono">Open Roles</h2>
          
          <div className="space-y-8">
            {departments.map((department, deptIndex) => (
              <div key={department.name} className="space-y-4">
                <h3 className="text-xl font-bold text-primary">{department.name}</h3>
                
                <div className="space-y-4">
                  {department.roles.map((role, roleIndex) => {
                    const roleKey = `${deptIndex}-${roleIndex}`;
                    const isExpanded = expandedRole === roleKey;
                    
                    return (
                      <div 
                        key={roleKey}
                        className="cyber-panel rounded-lg p-6 cursor-pointer hover:bg-primary/5 transition-colors"
                        onClick={(e) => {
                          if (!(e.target as HTMLElement).closest('.apply-btn')) {
                            toggleRole(roleKey);
                          }
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-foreground mb-2">
                              {role.title}
                            </h4>
                            <p className="text-foreground/70 mb-4">
                              {role.description}
                            </p>
                          </div>
                          
                          <Button
                            asChild
                            className="apply-btn bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 font-mono text-sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a href={role.applyUrl} target="_blank" rel="noopener noreferrer">
                              Apply
                            </a>
                          </Button>
                        </div>
                        
                        {isExpanded && (
                          <div className="border-t border-primary/20 pt-4 space-y-4">
                            <div>
                              <h5 className="font-semibold text-secondary mb-2">Responsibilities:</h5>
                              <p className="text-foreground/80 text-sm leading-relaxed">
                                {role.responsibilities}
                              </p>
                            </div>
                            
                            <div>
                              <h5 className="font-semibold text-secondary mb-2">Requirements:</h5>
                              <p className="text-foreground/80 text-sm leading-relaxed">
                                {role.requirements}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Meet Our Team Section */}
        <section>
          <h2 className="text-3xl font-bold text-secondary mb-8 font-mono">Meet Our Team</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamMembers.map((member, index) => (
              <div key={index} className="cyber-panel rounded-lg p-6 text-center">
                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-4 cyber-border object-cover"
                />
                
                {member.link ? (
                  <a 
                    href={member.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block hover:text-primary transition-colors"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {member.name}
                    </h3>
                  </a>
                ) : (
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {member.name}
                  </h3>
                )}
                
                <h4 className="text-secondary font-medium mb-3">
                  {member.title}
                </h4>
                
                <p className="text-foreground/70 text-sm leading-relaxed">
                  {member.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Careers;
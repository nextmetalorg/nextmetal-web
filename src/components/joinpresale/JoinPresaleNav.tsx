import { Link } from 'react-router-dom'

const JoinPresaleNav = () => (
  <nav className="sticky top-0 z-50 bg-cyber-dark/90 backdrop-blur border-b border-cyber-blue/30">
    <div className="container mx-auto flex items-center justify-between h-14 px-4">
      <Link to="/">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border border-cyber-yellow cyber-border bg-cyber-yellow/10 flex items-center justify-center">
            <div className="w-7 h-7 animate-glow-pulse">
              <svg viewBox="0 0 617 300" className="w-full h-full fill-cyber-yellow">
                <path d="M0,0l150,150.5-.2-150.5h150.2v300H0V0Z" />
                <path d="M317,0l150,150.5L617,0v300h-300V0Z" />
              </svg>
            </div>
          </div>
          <span className="font-cyber text-2xl text-cyber-yellow glitch-text" data-text="NEXT METAL">
            NEXT METAL
          </span>
        </div>
      </Link>
      <Link to="/" className="font-mono text-cyber-blue hover:text-cyber-yellow text-base">
        &lt; Back to Home
      </Link>
    </div>
  </nav>
)

export default JoinPresaleNav

import { motion } from 'framer-motion';
import BloodMoon from './BloodMoon';

interface LandingPageProps {
  onLaunch: () => void;
}

export default function LandingPage({ onLaunch }: LandingPageProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-space-dark">
      {/* 3D Background */}
      <div className="absolute inset-0 z-0">
        <BloodMoon />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 pointer-events-none">
        <motion.div
          className="pointer-events-auto"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          <div className="mb-6 flex justify-center">
            {/* Fake pulsing logo/core behind text */}
            <div className="w-32 h-32 rounded-full border border-crimson/30 bg-crimson/10 flex items-center justify-center animate-pulse-slow shadow-[0_0_20px_rgba(193,18,31,0.5)]">
              <span className="text-4xl font-title font-bold tracking-widest text-[#D4AF37] opacity-90">AI</span>
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-title font-black tracking-[0.1em] mb-4 text-[#C1121F]" style={{ textShadow: '0 0 20px rgba(193,18,31,0.6)' }}>
            DEMON SLAYER
          </h1>
          <p className="text-xl md:text-2xl text-gold-dim font-body tracking-widest mb-12 uppercase flex flex-col gap-2">
            <span>Standup AI — Async Reporter</span>
            <span className="text-sm">刀 日誌システム 刀</span>
          </p>

          <div className="flex gap-6 justify-center">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(232,93,4,0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={onLaunch}
              className="ds-btn px-8 py-4 bg-flame/10 border-flame text-ghost text-lg"
            >
              Launch Dashboard 刀
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
              whileTap={{ scale: 0.95 }}
              className="ds-btn px-8 py-4 bg-transparent border-ghost-dim text-ghost text-lg"
            >
              Docs 巻物
            </motion.button>
          </div>
        </motion.div>
      </div>
      
      {/* Decorative overlays */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-space-dark/20 to-space-dark/80" />
    </div>
  );
}

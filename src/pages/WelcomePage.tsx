import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/Primitives';

export function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#111111] text-white relative overflow-hidden flex flex-col justify-between px-6 py-10 sm:py-14">
      {/* Subtle golden ambient glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.25, scale: 0.95 }}
        animate={{ opacity: [0.25, 0.45, 0.25], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[#D4AF37]/15 blur-[130px]"
      />

      <div className="relative z-10 max-w-3xl mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-8">
        {/* Official FC Handshake Logo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <img
            src="/logo.jpg"
            alt="Founder Connect"
            className="h-20 sm:h-24 w-auto object-contain rounded-2xl border border-[#292929] shadow-2xl shadow-black/60 mx-auto"
          />
        </motion.div>

        {/* Headings & Copy */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="space-y-4 max-w-2xl"
        >
          <p className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[#F2C94C]">
            FOUNDER CONNECT
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]">
            Your next opportunity starts with a connection.
          </h1>
          <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-xl mx-auto">
            Discover founders. Build relationships. Turn conversations into opportunities.
          </p>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto pt-2"
        >
          <Link to="/auth?mode=signup" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto px-7 py-3 text-[15px] font-semibold">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/auth?mode=signin" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              className="w-full sm:w-auto px-7 py-3 text-[15px] font-semibold border border-[#292929]"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Footer Tagline */}
      <footer className="relative z-10 text-center pt-8">
        <p className="text-xs sm:text-sm tracking-widest uppercase text-[#A1A1AA]">
          Meet. Connect. Collaborate.
        </p>
      </footer>
    </div>
  );
}

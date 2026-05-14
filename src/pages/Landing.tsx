import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Zap, Target, Search, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Landing: React.FC = () => {
  const { user, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const features = [
    { icon: Search, title: 'Deep Research', desc: 'Analyzes multiple top-ranking sources to extract unique insights.' },
    { icon: Zap, title: 'AI SEO Engine', desc: 'Optimizes keywords, structure, and readability automatically.' },
    { icon: Target, title: 'Human-Like Tone', desc: 'Avoids robotic patterns—content that resonates with humans.' },
    { icon: BarChart3, title: 'Analytics Tracking', desc: 'Monitor your content performance and SEO growth.' },
  ];

  return (
    <div className="min-h-screen bg-black overflow-hidden relative selection:bg-white selection:text-black">
      <div className="scanline" />
      
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]" />

      <nav className="relative z-10 flex items-center justify-between px-6 py-8 md:px-12 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          <span className="font-bold text-xl tracking-tight">SEO Master</span>
        </div>
        <button 
          onClick={loginWithGoogle}
          className="btn-secondary text-sm px-5 py-2"
        >
          Sign In
        </button>
      </nav>

      <main className="relative z-10 pt-20 pb-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full glass text-xs font-mono tracking-widest uppercase mb-6 text-white/60">
              The Future of Content Operations
            </span>
            <h1 className="text-5xl md:text-8xl font-bold tracking-tight mb-8 leading-[1.1] gradient-text">
              High Performance <br /> SEO Content
            </h1>
            <p className="text-lg md:text-xl text-white/50 mb-10 max-w-2xl mx-auto leading-relaxed">
              Research, generate, and optimize professional blog articles that rank on Google. 
              No generic AI spam. Just results.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <button 
                onClick={loginWithGoogle}
                className="btn-primary w-full md:w-auto px-10 py-5 text-lg group"
              >
                Start Generating Free
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
              <button className="btn-secondary w-full md:w-auto px-10 py-5 text-lg">
                View Sample Blogs
              </button>
            </div>
          </motion.div>

          {/* Features Grid */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-32"
          >
            {features.map((f, i) => (
              <div key={i} className="glass-card text-left group hover:border-white/20 transition-all">
                <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center mb-6 group-hover:bg-white group-hover:text-black transition-all">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-100">
            <Sparkles className="w-5 h-5" />
            <span className="font-bold text-lg tracking-tight">SEO Master</span>
          </div>
          <p className="text-sm text-white/30 font-mono">
            © 2026 SEO MASTER CO. SYSTEM VERSION 1.0.42
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-white/40 hover:text-white transition-colors text-sm underline underline-offset-4 decoration-white/10">Twitter</a>
            <a href="#" className="text-white/40 hover:text-white transition-colors text-sm underline underline-offset-4 decoration-white/10">Discord</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

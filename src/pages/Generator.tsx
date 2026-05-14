import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { generateBlogArticle, BlogGenRequest } from '../services/gemini';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BlogStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  ChevronRight, 
  Target, 
  Type, 
  Hash,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Generator: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BlogGenRequest>({
    topic: '',
    keywords: [],
    targetAudience: '',
    tone: 'Professional',
  });
  const [keywordInput, setKeywordInput] = useState('');

  const handleAddKeyword = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && keywordInput.trim()) {
      e.preventDefault();
      if (!formData.keywords.includes(keywordInput.trim())) {
        setFormData({ ...formData, keywords: [...formData.keywords, keywordInput.trim()] });
      }
      setKeywordInput('');
    }
  };

  const removeKeyword = (kw: string) => {
    setFormData({ ...formData, keywords: formData.keywords.filter(k => k !== kw) });
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await generateBlogArticle(formData);
      
      const blogData = {
        ...result,
        userId: user.uid,
        status: BlogStatus.DRAFT,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        keywords: formData.keywords,
      };

      const docRef = await addDoc(collection(db, 'blogs'), blogData);
      navigate(`/blog/${docRef.id}`);
    } catch (error) {
      console.error('Generation failed:', error);
      handleFirestoreError(error, OperationType.CREATE, 'blogs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="flex items-center gap-4 mb-10">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm transition-all border", step >= 1 ? "bg-white text-black border-white" : "border-white/10 text-white/30")}>1</div>
        <div className={cn("h-px flex-1 bg-white/10 transition-all", step > 1 && "bg-white/40")} />
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm transition-all border", step >= 2 ? "bg-white text-black border-white" : "border-white/10 text-white/30")}>2</div>
        <div className={cn("h-px flex-1 bg-white/10 transition-all", step > 2 && "bg-white/40")} />
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm transition-all border", step >= 3 ? "bg-white text-black border-white" : "border-white/10 text-white/30")}>3</div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                <Type className="w-8 h-8 text-white/20" />
                Define the Topic
              </h2>
              <p className="text-white/40">What should the article be about? Be specific for better results.</p>
            </div>
            <textarea 
              className="input-field h-40 resize-none pt-4 text-lg"
              placeholder="e.g. Modern UI Design Trends in 2026 for SaaS Applications"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            />
            <button 
              disabled={!formData.topic}
              onClick={() => setStep(2)}
              className="btn-primary w-full py-4 text-lg group"
            >
              Continue to Preferences
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Hash className="w-6 h-6 text-white/20" />
                <h3 className="text-xl font-semibold">Keywords & SEO</h3>
              </div>
              <div className="space-y-2">
                <input 
                  type="text" 
                  placeholder="Press Enter to add keywords..."
                  className="input-field"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleAddKeyword}
                />
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.keywords.map(kw => (
                    <span key={kw} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm flex items-center gap-2 group">
                      {kw}
                      <button onClick={() => removeKeyword(kw)} className="text-white/30 hover:text-white">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6 text-white/20" />
                <h3 className="text-xl font-semibold">Target Audience</h3>
              </div>
              <input 
                type="text" 
                placeholder="e.g. Startup founders, Product designers..."
                className="input-field"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
              />
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1">Review & Launch</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="glass-card p-10 space-y-8 text-center relative overflow-hidden">
              <div className="scanline" />
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-4">Ready to Generate?</h2>
                <div className="space-y-4 max-w-sm mx-auto text-left py-6 border-y border-white/5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/40 italic">Topic</span>
                    <span className="font-medium truncate max-w-[200px]">{formData.topic}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/40 italic">Keywords</span>
                    <span className="font-medium truncate max-w-[200px]">{formData.keywords.length} tags</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/40 italic">Tone</span>
                    <span className="font-medium">Confident</span>
                  </div>
                </div>

                <div className="pt-8">
                  <button 
                    onClick={handleSubmit}
                    disabled={loading}
                    className="btn-primary w-full py-5 text-xl relative group overflow-hidden"
                  >
                    {loading ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Analyzing Sources...
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                        Initiate AI Research
                      </div>
                    )}
                  </button>
                  <p className="mt-4 text-xs text-white/30 font-mono uppercase tracking-widest leading-relaxed">
                    Powered by Gemini 2.0 Flash • Multi-Source Validation Active
                  </p>
                </div>
              </div>
            </div>
            
            {!loading && <button onClick={() => setStep(2)} className="w-full text-white/40 hover:text-white transition-colors text-sm">Return to settings</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

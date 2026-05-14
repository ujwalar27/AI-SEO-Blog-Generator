import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BlogArticle, BlogStatus } from '../types';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Share2, 
  Download, 
  Trash2, 
  TrendingUp, 
  Clock, 
  Calendar,
  Check
} from 'lucide-react';
import { cn } from '../lib/utils';

export const BlogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!id) return;
      try {
        const snap = await getDoc(doc(db, 'blogs', id));
        if (snap.exists()) {
          setBlog({ id: snap.id, ...snap.data() } as BlogArticle);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `blogs/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  const formatDate = (val: any) => {
    if (!val) return '';
    const date = val?.toDate ? val.toDate() : new Date(val);
    return date.toLocaleDateString();
  };

  const togglePublish = async () => {
    if (!blog) return;
    setPublishing(true);
    const newStatus = blog.status === BlogStatus.PUBLISHED ? BlogStatus.DRAFT : BlogStatus.PUBLISHED;
    try {
      await updateDoc(doc(db, 'blogs', blog.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setBlog({ ...blog, status: newStatus });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `blogs/${blog.id}`);
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return <div className="py-20 text-center animate-pulse">Loading content...</div>;
  if (!blog) return <div className="py-20 text-center">Article not found.</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </button>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white"><Share2 className="w-5 h-5" /></button>
          <button className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white"><Download className="w-5 h-5" /></button>
          <button 
            onClick={togglePublish}
            disabled={publishing}
            className={cn(
              "btn-secondary py-2 px-4 text-sm gap-2",
              blog.status === BlogStatus.PUBLISHED && "bg-white text-black hover:bg-white/90"
            )}
          >
            {blog.status === BlogStatus.PUBLISHED ? (
              <><Check className="w-4 h-4" /> Published</>
            ) : (
              publishing ? 'Updating...' : 'Publish'
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-10">
          <header className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight">
              {blog.title}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/40 font-mono">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {formatDate(blog.createdAt)}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {(blog.content.split(' ').length / 200).toFixed(0)} min read
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                SEO Score: <span className="text-white">{blog.seoScore}/100</span>
              </div>
            </div>
          </header>

          <div className="article-content prose prose-invert prose-lg max-w-none prose-headings:text-white prose-p:text-white/70 prose-strong:text-white prose-a:text-blue-400">
            <ReactMarkdown>{blog.content}</ReactMarkdown>
          </div>
        </div>

        {/* Sidebar Analytics/Meta */}
        <div className="space-y-6">
          <div className="glass-card !p-5 space-y-6 sticky top-24">
            <div>
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-[2px] mb-3">SEO Health</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Score</span>
                  <span className="font-mono text-xs">{blog.seoScore}%</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-linear-to-r from-blue-500 to-indigo-500"
                    style={{ width: `${blog.seoScore}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="divider !my-4" />

            <div>
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-[2px] mb-3">Target Keywords</p>
              <div className="flex flex-wrap gap-2">
                {blog.keywords?.map(kw => (
                  <span key={kw} className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/60">
                    {kw}
                  </span>
                )) || <span className="text-xs text-white/20 italic">No keywords</span>}
              </div>
            </div>

            <div className="divider !my-4" />

            <div>
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-[2px] mb-3">Generation Params</p>
              <div className="space-y-2 text-xs text-white/50">
                <p>Model: Gemini 2.0 Flash</p>
                <p>Tone: Professional</p>
                <p>Ref: Extracted Insights</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

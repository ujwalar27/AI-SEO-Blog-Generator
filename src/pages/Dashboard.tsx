import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { BlogArticle, BlogStatus } from '../types';
import { motion } from 'motion/react';
import { 
  Plus, 
  MoreHorizontal, 
  Trash2, 
  Eye, 
  Search,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const fetchBlogs = async () => {
      try {
        const q = query(
          collection(db, 'blogs'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const fetchedBlogs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogArticle));
        setBlogs(fetchedBlogs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'blogs');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;
    try {
      await deleteDoc(doc(db, 'blogs', id));
      setBlogs(blogs.filter(b => b.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
    }
  };

  const formatDate = (val: any) => {
    if (!val) return '';
    const date = val?.toDate ? val.toDate() : new Date(val);
    return date.toLocaleDateString();
  };

  const filteredBlogs = blogs.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold mb-2">Workspace</h1>
          <p className="text-white/40">Manage your AI-powered content repository.</p>
        </div>
        <Link to="/generator" className="btn-primary">
          <Plus className="w-5 h-5" />
          New Article
        </Link>
      </div>

      {/* Stats Quick Look */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Articles', value: blogs.length, icon: Sparkles },
          { label: 'Avg SEO Score', value: blogs.length ? (blogs.reduce((acc, curr) => acc + curr.seoScore, 0) / blogs.length).toFixed(0) : 0, icon: ArrowUpRight },
          { label: 'Published', value: blogs.filter(b => b.status === BlogStatus.PUBLISHED).length, icon: Eye },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-white/40 mb-1">{stat.label}</p>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-white/50">
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="divider" />

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          <input 
            type="text" 
            placeholder="Search articles..."
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Blog List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="py-20 text-center animate-pulse">
            <p className="text-white/40 font-mono text-sm uppercase tracking-widest">Initalizing content stream...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Plus className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-white/40 font-medium text-lg mb-2">No articles found</p>
            <p className="text-white/20 text-sm mb-6">Start by generating your first SEO article.</p>
            <Link to="/generator" className="btn-secondary">Get Started</Link>
          </div>
        ) : (
          filteredBlogs.map((blog) => (
            <div 
              key={blog.id} 
              className="glass-card flex items-center justify-between group hover:bg-white/[0.03] transition-all cursor-pointer"
              onClick={() => navigate(`/blog/${blog.id}`)}
            >
              <div className="flex-1 min-w-0 pr-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className={cn(
                    "status-pill",
                    blog.status === BlogStatus.PUBLISHED ? "text-green-400 border-green-500/20 bg-green-500/5" : "text-amber-400 border-amber-500/20 bg-amber-500/5"
                  )}>
                    {blog.status}
                  </span>
                  <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">
                    {formatDate(blog.createdAt)}
                  </span>
                </div>
                <h3 className="text-lg font-semibold truncate group-hover:text-white transition-colors">
                  {blog.title}
                </h3>
                <p className="text-sm text-white/40 truncate mt-1">{blog.excerpt}</p>
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest mb-1">SEO Score</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-white transition-all" style={{ width: `${blog.seoScore}%` }} />
                    </div>
                    <span className="text-xs font-mono font-medium">{blog.seoScore}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); navigate(`/blog/${blog.id}`); }}
                    className="p-2.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(blog.id); }}
                    className="p-2.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Clock, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';

// 1. Updated type constraints to perfectly map the active database categories
type CategoryTab = 'all' | 'Studio' | 'Maintenance' | 'Trends' | 'Nail Health';

export default function Journal() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');

  useEffect(() => {
    const fetchLivePosts = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('journal')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) setPosts(data);
      } catch (err: any) {
        console.error("Error retrieving live journal pipeline:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLivePosts();
  }, []);

  // Filter cleanly against our local state context array
  const filteredPosts = activeTab === 'all' 
    ? posts 
    : posts.filter(post => post.category === activeTab);

  // 2. Extracted categories array for cleaner component architecture
  const categories: CategoryTab[] = ['all', 'Studio', 'Maintenance', 'Trends', 'Nail Health'];

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <Link href="/"><h1 className="text-2xl font-black tracking-tighter text-zinc-900 cursor-pointer">IC NAIL SPOT</h1></Link>
          <div className="hidden md:flex space-x-8 font-black text-[11px] uppercase tracking-widest text-zinc-400">
            <Link href="/" className="hover:text-zinc-900 transition-colors">Home</Link>
            <Link href="/gallery" className="hover:text-zinc-900 transition-colors">Gallery</Link>
            <Link href="/services" className="hover:text-zinc-900 transition-colors">Services</Link>
            <Link href="/journal" className="text-zinc-900 border-b-2 border-zinc-950 pb-1">Journal</Link>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider hover:bg-zinc-800 transition-all shadow-sm">BOOK NOW</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto pt-20 pb-12 px-6 w-full">
        <span className="text-[10px] font-black tracking-[0.4em] text-zinc-400 uppercase mb-3 block">Editorial Insights</span>
        <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-zinc-900 uppercase italic leading-none">STUDIO JOURNAL</h2>
        <p className="mt-4 text-zinc-500 max-w-xl text-sm font-medium leading-relaxed">
          Uncompromising nail care concepts, color architectural breakdowns, and curated styling guides fresh from the studio canvas.
        </p>

        {/* Filter Navigation */}
        <div className="mt-12 flex flex-wrap gap-2 border-b border-zinc-100 pb-6">
          {categories.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-zinc-900 text-white shadow-sm' : 'bg-zinc-50 text-zinc-400 hover:text-zinc-900 border border-zinc-200/40'
              }`}
            >
              {tab === 'all' ? 'All Logs' : tab}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid Feed */}
      <main className="flex-grow max-w-7xl mx-auto px-6 pb-32 w-full">
        {loading ? (
          <div className="text-center py-24 font-black uppercase text-xs text-zinc-300 flex items-center justify-center gap-2 tracking-widest">
            <RefreshCw size={14} className="animate-spin" /> Gathering studio blueprints...
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-24 text-zinc-300 font-black uppercase tracking-widest text-xs">
            No dynamic journal logs found matching this configuration.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {filteredPosts.map((post) => {
              const formattedDate = post.created_at 
                ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                : 'Recent';

              return (
                <Link href={`/journal/${post.id}`} key={post.id} className="group flex flex-col cursor-pointer">
                  {/* Image Container */}
                  <div className="w-full aspect-[4/3] rounded-[32px] overflow-hidden bg-zinc-50 shadow-sm mb-6 relative border border-zinc-100">
                    {post.banner_url ? (
                      <img 
                        src={post.banner_url} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-102 brightness-[0.97]"
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-50 flex items-center justify-center font-black text-zinc-300 text-[10px] uppercase tracking-widest">Asset Missing</div>
                    )}
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-900 shadow-sm">
                      {post.category}
                    </div>
                  </div>

                  {/* Meta Blocks */}
                  <div className="flex items-center gap-4 text-[10px] font-black text-zinc-400 uppercase tracking-wider mb-2.5 px-1">
                    <div className="flex items-center gap-1"><Calendar size={12} /> <span>{formattedDate}</span></div>
                    <div className="flex items-center gap-1"><Clock size={12} /> <span>{post.read_time}</span></div>
                  </div>

                  {/* Typography Text */}
                  <h3 className="text-lg leading-tight text-zinc-900 font-black tracking-tight uppercase italic px-1 group-hover:text-zinc-600 transition-colors flex justify-between items-start gap-4">
                    <span className="line-clamp-2">{post.title}</span>
                    <ArrowUpRight size={18} className="shrink-0 opacity-0 group-hover:opacity-100 transition-all text-zinc-900 translate-y-1 group-hover:translate-y-0" />
                  </h3>

                  {/* Snippet summary input */}
                  <p className="mt-3 text-zinc-400 text-xs font-medium leading-relaxed px-1 line-clamp-2">
                    {post.content}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Modern Compact Minimalist Footer */}
      <footer className="w-full bg-[#09090b] text-zinc-500 px-6 py-8 border-t border-zinc-900 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black tracking-widest uppercase">
          <p>&copy; {new Date().getFullYear()} IC NAIL SPOT LLC.</p>
          <p className="text-zinc-700">DESIGNED BY FERNANDO PARUNGAO</p>
        </div>
      </footer>
    </div>
  );
}
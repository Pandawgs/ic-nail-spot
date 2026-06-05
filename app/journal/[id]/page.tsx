"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Clock, Calendar, Sparkles, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase'; // ⚠️ Ensure this path points to your initialized client initialization file

export default function JournalPostDetail() {
  const params = useParams();
  const router = useRouter();
  
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Safe extraction and type-guarding for Next.js App Router params
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  useEffect(() => {
    if (!id) return;

    const fetchSinglePost = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('journal')
          .select('*')
          .eq('id', id)
          .single(); // Pull exactly one single matching data ledger map array line input item

        if (error || !data) {
          console.error("Target missing or corrupted registry lookup parameters.");
          router.push('/journal'); // Gracefully back out to ledger directory path list if item doesn't exist
          return;
        }

        setPost(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSinglePost();
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center font-black uppercase text-xs tracking-widest text-zinc-300 gap-2">
        <RefreshCw size={14} className="animate-spin" /> Unpacking content stream assets...
      </div>
    );
  }

  if (!post) return null;

  const formattedDate = post.created_at 
    ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Recent';

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="w-full bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <Link href="/">
            <h1 className="text-2xl font-black tracking-tighter text-zinc-900 cursor-pointer">IC NAIL SPOT</h1>
          </Link>
          <Link href="/journal" className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-zinc-400 hover:text-zinc-900 transition-colors">
            <ArrowLeft size={14} /> Back to Journal
          </Link>
        </div>
      </nav>

      {/* Main Column */}
      <main className="flex-grow max-w-3xl w-full mx-auto px-6 py-16">
        
        {/* Article Metadata Wrapper */}
        <div className="mb-10 text-center md:text-left">
          <span className="bg-zinc-100 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-500 inline-block mb-4">
            {post.category} Focus
          </span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-zinc-900 uppercase italic leading-tight">
            {post.title}
          </h2>
          
          <div className="mt-6 flex flex-wrap justify-center md:justify-start items-center gap-6 text-[10px] font-black text-zinc-400 uppercase tracking-widest border-y border-zinc-100 py-4">
            <div className="flex items-center gap-1.5">
              <Calendar size={13} /> <span>Published {formattedDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={13} /> <span>Reading Configuration: {post.read_time}</span>
            </div>
            <div className="text-zinc-900">BY STUDIO CARE TEAM</div>
          </div>
        </div>

        {/* Big Premium Image Banner */}
        <div className="w-full aspect-[16/10] rounded-[32px] overflow-hidden bg-zinc-100 border border-zinc-100 mb-12 shadow-sm relative">
          {post.banner_url ? (
            <img 
              src={post.banner_url} 
              alt={post.title} 
              className="w-full h-full object-cover" 
            />
          ) : (
            <div className="w-full h-full bg-zinc-50 flex items-center justify-center font-black text-zinc-300 uppercase text-xs tracking-widest">No Asset Loaded</div>
          )}
        </div>

        {/* Deep High-Fidelity Article Body */}
        <article className="prose prose-zinc max-w-none text-zinc-600 font-medium text-sm md:text-base leading-relaxed whitespace-pre-wrap space-y-6">
          {/* Renders custom paragraphs cleanly from your saved backend string value */}
          {post.content}
        </article>

        {/* Inline Bottom CTA Box */}
        <div className="mt-16 p-8 bg-gradient-to-br from-zinc-50 to-zinc-100/60 rounded-[32px] border border-zinc-100 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-center sm:text-left">
            <h4 className="font-black text-zinc-900 text-lg uppercase tracking-tight">Need A Structural Reset?</h4>
            <p className="text-zinc-400 text-xs font-medium mt-1">Book your tailored appointment with our application system.</p>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#484540] transition-all whitespace-nowrap shadow-sm">
            Schedule Appointment
          </Link>
        </div>

      </main>

      {/* Minimal Footer */}
      <footer className="w-full bg-[#09090b] text-zinc-500 px-6 py-8 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black tracking-widest uppercase">
          <p>&copy; {new Date().getFullYear()} IC NAIL SPOT LLC.</p>
          <p className="text-zinc-700">DESIGNED BY FERNANDO PARUNGAO</p>
        </div>
      </footer>
    </div>
  );
}
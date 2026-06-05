'use client';
import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ContactSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');

    try {
      // Direct insertion to your Supabase subscribers table
      const { error } = await supabase
        .from('subscribers')
        .insert([{ email: email.trim(), source: 'footer_signup' }]);

      if (error) {
        if (error.code === '23505') {
          throw new Error("You're already on our luxury list!");
        }
        throw error;
      }

      setStatus('success');
      setMessage('Welcome to the inner circle. Stay tuned for luxury launches.');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <section className="bg-white py-24 px-6 border-t border-zinc-100 font-sans text-zinc-900">
      <div className="max-w-4xl mx-auto text-center">
        
        {/* BRAND IDENTITY */}
        <span className="text-[11px] font-black tracking-[0.6em] text-zinc-400 uppercase block mb-4">
          Join the Elite List
        </span>
        <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter mb-6 text-zinc-900">
          IC NAIL SPOT
        </h2>
        
        <p className="text-xs md:text-sm font-semibold text-zinc-500 max-w-xl mx-auto leading-relaxed uppercase tracking-wider mb-10">
          Sign up to receive email updates, luxury portfolio launches, and special seasonal availability slots.
        </p>

        {/* SUBSCRIPTION FORM */}
        <div className="max-w-md mx-auto mb-12">
          {status === 'success' ? (
            <div className="p-6 bg-zinc-50 rounded-[24px] border border-zinc-100 flex items-center gap-3 text-left animate-in fade-in duration-300">
              <CheckCircle2 className="text-[#484540] shrink-0" size={24} />
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-zinc-900">Subscription Confirmed</p>
                <p className="text-[11px] font-bold text-zinc-400 mt-0.5">{message}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="relative flex items-center group">
              <div className="absolute left-4 text-zinc-400 group-focus-within:text-[#484540] transition-colors pointer-events-none">
                <Mail size={18} />
              </div>
              
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                placeholder="ENTER YOUR EMAIL ADDRESS" 
                className="w-full p-5 pl-12 pr-36 bg-zinc-50 border-2 border-zinc-100 rounded-[20px] text-xs font-black tracking-widest outline-none transition-all placeholder:text-zinc-300 text-zinc-900 focus:border-[#484540] focus:bg-white"
              />
              
              <button 
                type="submit"
                disabled={status === 'loading'}
                className="absolute right-2 top-2 bottom-2 bg-zinc-900 text-white px-5 rounded-[14px] text-[10px] font-black uppercase tracking-widest transition-all hover:bg-[#484540] flex items-center gap-2 disabled:bg-zinc-200 disabled:text-zinc-400"
              >
                {status === 'loading' ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <>
                    Join <ArrowRight size={12} strokeWidth={3} />
                  </>
                )}
              </button>
            </form>
          )}

          {status === 'error' && (
            <p className="text-[10px] font-black tracking-wider uppercase text-zinc-500 mt-3 text-left pl-2 animate-in slide-in-from-top-1 duration-200">
              * {message}
            </p>
          )}
        </div>

        {/* GET IN TOUCH FOOTER LINK */}
        <div className="border-t border-zinc-100 pt-10 inline-block w-full max-w-xs">
          <Link 
            href="/contact" 
            className="group text-xs font-black uppercase tracking-[0.3em] text-zinc-400 hover:text-[#484540] transition-colors inline-flex items-center gap-2"
          >
            Get In Touch 
            <span className="transform group-hover:translate-x-1 transition-transform text-zinc-300 group-hover:text-[#484540]">
              →
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
}
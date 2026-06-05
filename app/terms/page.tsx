"use client";

import React from 'react';
import Link from 'next/link';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <Link href="/">
            <h1 className="text-2xl font-black tracking-tighter text-zinc-900 cursor-pointer">IC NAIL SPOT</h1>
          </Link>
          <div className="hidden md:flex space-x-8 font-black text-[11px] uppercase tracking-widest text-zinc-400">
            <Link href="/" className="hover:text-zinc-900 transition-colors">Home</Link>
            <Link href="/gallery" className="hover:text-zinc-900 transition-colors">Gallery</Link>
            <Link href="/services" className="hover:text-zinc-900 transition-colors">Services</Link>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider hover:bg-zinc-800 transition-all shadow-sm">
            BOOK NOW
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Sidebar Sticky Header */}
        <div className="md:col-span-1 md:sticky md:top-32 h-fit">
          <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400 uppercase block mb-2">Studio Rules</span>
          <h2 className="text-2xl font-black tracking-tight uppercase italic text-zinc-900">TERMS OF SERVICE</h2>
          <p className="text-[11px] font-medium text-zinc-400 mt-2">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>

        {/* Content Body */}
        <div className="md:col-span-3 space-y-10 text-sm leading-relaxed text-zinc-600 font-medium">
          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">1. Appointment Booking & Allocations</h3>
            <p>
              By scheduling an appointment via our digital application framework, you accept our standard parameters. Time slots are calculated strictly around specified anatomical configurations. Late arrivals extending beyond 15 minutes may result in automated adjustments or cancellation to protect scheduled windows for subsequent clients.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">2. Cancellation & Rescheduling Tiers</h3>
            <p>
              Cancellations or session movements must be processed at least 24 hours prior to your designated studio window. Repeated late-stage modifications without notification may restrict future allocations on our premium scheduling server.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">3. Rates & Financial Settlements</h3>
            <p>
              Prices showcased transparently within the Service Menu represent baseline rate configurations. Intricate hand-painted additions, custom gemstone arrays, or extended reconstructive adjustments will dynamically influence final transaction totals at checkout.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">4. Intellectual Property & Digital Content</h3>
            <p>
              All custom web compositions, interface graphic balances, and premium photography assets rendered on this destination are protected under active copyright standards. Re-publishing structural visual concepts or UI fragments without credit is strictly regulated.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">5. Studio Health Limitations</h3>
            <p>
              For complete client protection, artists retain individual professional rights to postpone mechanical treatments if severe dermatological infections or structural nail mutations are present on a natural nail bed until safe levels of healing occur.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full relative mt-auto bg-white border-t border-zinc-100">
        <div className="w-full bg-[#09090b] text-zinc-400 px-6 py-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black tracking-widest uppercase">
            <p>&copy; {new Date().getFullYear()} IC NAIL SPOT LLC.</p>
            <p className="text-zinc-600">DESIGNED BY FERNANDO PARUNGAO</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
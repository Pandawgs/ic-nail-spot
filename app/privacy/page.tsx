"use client";

import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicy() {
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
          <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400 uppercase block mb-2">Legal Compliance</span>
          <h2 className="text-2xl font-black tracking-tight uppercase italic text-zinc-900">PRIVACY POLICY</h2>
          <p className="text-[11px] font-medium text-zinc-400 mt-2">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>

        {/* Content Body */}
        <div className="md:col-span-3 space-y-10 text-sm leading-relaxed text-zinc-600 font-medium">
          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">1. Information Collection</h3>
            <p>
              We collect information necessary to deliver luxury nail care and secure your studio appointments. This includes data provided explicitly during booking or list registration: name, email address, mobile phone number, appointment histories, and specific structural preferences or nail health details you choose to share.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">2. How We Use Data</h3>
            <p>
              Your gathered information is strictly applied to schedule confirmation automation, secure newsletter distribution, processing targeted service updates, or responding directly to client care requests. We do not engage in information brokerage. Your data remains in our inner circle.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">3. Database Infrastructure & Security</h3>
            <p>
              Data pipelines are captured and safeguarded through encrypted, modern server operations supported via Supabase database architectures. Physical records are not retained at our storefront location.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">4. Cookies & Web Tokens</h3>
            <p>
              We integrate minor session-based caching mechanics and analytics tokens strictly to optimize dynamic theme configurations and layout responsiveness on our custom frontend interface. You retain the ability to dismiss tracking through standard browser tools.
            </p>
          </section>

          <section>
            <h3 className="text-base font-black text-zinc-900 uppercase tracking-tight mb-3">5. Client Rights & Opt-Outs</h3>
            <p>
              You maintain total dominion over your electronic profiles. At any absolute point, you can request total removal from our luxury subscriber directories or structural records by communicating directly with the administrator.
            </p>
          </section>
        </div>
      </main>

      {/* Reused Footer Component Styling matching Home/Services pages */}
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
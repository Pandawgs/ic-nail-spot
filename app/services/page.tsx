"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Clock, Tag, HelpCircle, ChevronRight } from 'lucide-react';

export default function Services() {
  // Active category filter state
  const [activeCategory, setActiveCategory] = useState<'all' | 'specialties' | 'care'>('all');

  // Hardcoded rows mapping to your exact database fields
  const specialties = [
    {
      id: "840a7858-7ce1-40f8-bc9d-311458295462",
      name: "Structured Gel",
      price: "₱1,000",
      duration_minutes: 180,
      description: "A premium, reinforcing gel overlay built to reinforce thin or weak nails, establishing perfect apex structures and long-lasting durability.",
      category: "specialties"
    },
    {
      id: "c8db8357-23a3-4747-9313-cb6741f86dca",
      name: "Gel-x Nail Extension",
      price: "₱1,000",
      duration_minutes: 180,
      description: "Full-coverage soft gel extensions sculpted directly on your natural nails. Lightweight, seamlessly fast installation for instant premium length.",
      category: "specialties"
    },
    {
      id: "27e6adf7-47dc-42d2-94dc-78fcdf4de30a",
      name: "Removal Only (BIAB/GEL-X)",
      price: "₱400",
      duration_minutes: 90,
      description: "Safe, non-damaging mechanical and chemical e-file removal process designed to preserve the absolute integrity of your natural nail bed.",
      category: "care"
    },
    {
      id: "9c4b499f-29bc-40a9-9342-a0b2f31338e8",
      name: "Nail Reconstruction",
      price: "₱50 per finger",
      duration_minutes: 30,
      description: "Advanced cosmetic repair for damaged, cracked, or uneven natural nails. Restores anatomical symmetry using custom composite materials.",
      category: "care"
    }
  ];

  const filteredServices = activeCategory === 'all' 
    ? specialties 
    : specialties.filter(item => item.category === activeCategory);

  const faqs = [
    {
      q: "What exactly is Structured Gel?",
      a: "Unlike traditional thin gel polish, structured gel adds a thicker, high-durability layer that aligns with your nail's natural stress points (the apex). It provides maximum strength, preventing flexing and chipping."
    },
    {
      q: "How long do Gel-X extensions last?",
      a: "With proper prep and care, standard Gel-X extensions can comfortably last anywhere from 3 to 4 weeks before requiring professional removal or adjustment."
    },
    {
      q: "Can I add nail art to these menu items?",
      a: "Yes. These represent baseline curated items. Detailed custom graphics, tiers of hand-painted nail artistry, and individual custom stones can be tailored directly inside our Booking selection portal."
    }
  ];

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
            <Link href="/services" className="text-zinc-900 border-b-2 border-zinc-950 pb-1">Services</Link>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider hover:bg-zinc-800 transition-all shadow-sm">
            BOOK NOW
          </Link>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow">
        
        {/* Header Section */}
        <section className="bg-gradient-to-br from-zinc-50 via-zinc-100/40 to-white py-20 border-b border-zinc-100">
          <div className="max-w-4xl mx-auto text-center px-6">
            <span className="text-[10px] font-black tracking-[0.4em] text-zinc-400 uppercase mb-3 block">Bespoke Treatments</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-zinc-900 uppercase italic">
              THE SERVICE MENU
            </h2>
            <p className="mt-4 text-zinc-500 max-w-xl mx-auto text-sm font-medium leading-relaxed">
              Transparent structural configurations, premium material curation, and calculated application windows engineered to bring longevity and art directly to your fingertips.
            </p>

            {/* Filter Pill Badges */}
            <div className="mt-10 flex justify-center items-center gap-2 bg-zinc-100 p-1.5 rounded-full max-w-sm mx-auto border border-zinc-200/50">
              <button 
                onClick={() => setActiveCategory('all')}
                className={`px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${activeCategory === 'all' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                All Menu
              </button>
              <button 
                onClick={() => setActiveCategory('specialties')}
                className={`px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${activeCategory === 'specialties' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                Specialties
              </button>
              <button 
                onClick={() => setActiveCategory('care')}
                className={`px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${activeCategory === 'care' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-900'}`}
              >
                Care & Prep
              </button>
            </div>
          </div>
        </section>

        {/* Dynamic Services List Section */}
        <section className="max-w-5xl mx-auto py-24 px-6">
          <div className="space-y-6">
            {filteredServices.map((service) => (
              <div 
                key={service.id} 
                className="group relative bg-white border border-zinc-100 rounded-[32px] p-6 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm hover:shadow-xl hover:border-zinc-200 transition-all duration-300"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-7 h-7 bg-[#484540] text-white rounded-full flex items-center justify-center shadow-sm">
                      <Sparkles size={12} />
                    </div>
                    <div className="flex items-center text-zinc-400 gap-1.5 font-black text-[10px] tracking-widest uppercase">
                      <Clock size={12} className="text-zinc-400" />
                      <span>{service.duration_minutes} Minutes</span>
                    </div>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-zinc-900 tracking-tight uppercase italic group-hover:text-zinc-600 transition-colors">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-zinc-400 text-xs md:text-sm font-medium leading-relaxed max-w-xl">
                    {service.description}
                  </p>
                </div>

                <div className="w-full md:w-auto shrink-0 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-zinc-100">
                  <div className="text-left md:text-right">
                    <span className="text-[9px] font-black tracking-widest text-zinc-400 block uppercase">Base Rate</span>
                    <span className="text-xl font-black text-[#484540] tracking-wider uppercase">{service.price}</span>
                  </div>
                  <Link 
                    href={`/booking?serviceId=${service.id}`}
                    className="bg-zinc-900 text-white md:bg-zinc-50 md:text-zinc-900 p-3 md:p-4 rounded-xl group-hover:bg-zinc-900 group-hover:text-white transition-all flex items-center justify-center"
                    aria-label={`Book ${service.name}`}
                  >
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Studio Etiquette / FAQ Section */}
        <section className="bg-zinc-50 border-t border-zinc-100 py-24 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col items-center mb-16 text-center">
              <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400 uppercase mb-2">Studio Intelligence</span>
              <h3 className="text-3xl font-black tracking-tight text-zinc-900 uppercase italic">FREQUENT INQUIRIES</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white p-8 rounded-[24px] border border-zinc-200/40 shadow-sm flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-600 shrink-0 flex items-center justify-center">
                    <HelpCircle size={15} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm tracking-tight text-zinc-900 uppercase italic mb-2">{faq.q}</h4>
                    <p className="text-xs font-medium leading-relaxed text-zinc-500">{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Direct CTA Panel */}
        <section className="w-full bg-white py-24 text-center border-t border-zinc-100">
          <div className="max-w-2xl mx-auto px-6">
            <h3 className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-zinc-900 mb-6">
              SECURE YOUR SLOTS <br />FOR THE MONTH
            </h3>
            <p className="text-zinc-400 text-sm font-medium mb-10 max-w-md mx-auto leading-relaxed">
              Our bespoke, structural slots fill up safely in advance. Click below to view detailed real-time availability configurations.
            </p>
            <Link href="/booking" className="bg-zinc-900 text-white px-12 py-4 rounded-xl font-black text-xs tracking-widest uppercase shadow-md hover:bg-[#484540] transition-all inline-block">
              Launch Live Booking App
            </Link>
          </div>
        </section>
      </main>

      {/* Footer Section */}
      <footer className="w-full relative mt-auto bg-white">
        <div className="absolute top-0 left-0 w-full overflow-hidden leading-[0] transform translate-y-[-99%]">
          <svg 
            viewBox="0 0 1200 120" 
            preserveAspectRatio="none" 
            className="relative block w-full h-[50px] md:h-[80px] fill-[#1f1f23]"
          >
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V0C26.9,4.75,55.05,16.32,83.1,26.31,141.13,47,203.4,65.25,321.39,56.44Z"></path>
          </svg>
        </div>

        <div className="w-full bg-gradient-to-b from-[#1f1f23] to-[#09090b] text-zinc-300 px-6 pt-16 pb-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row justify-between items-start gap-12 pb-14 border-b border-zinc-800">
              <div className="max-w-xl w-full">
                <h3 className="text-xl font-black tracking-tighter text-white mb-3">IC NAIL SPOT</h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                  Premium portfolio releases and secure seasonal schedule distributions.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-20 gap-y-4 text-xs font-black uppercase tracking-widest pt-2 w-full lg:w-auto">
                <Link href="/" className="text-zinc-400 hover:text-white transition-colors">Home</Link>
                <Link href="/services" className="text-zinc-400 hover:text-white transition-colors">Services</Link>
                <Link href="/gallery" className="text-zinc-400 hover:text-white transition-colors">Gallery</Link>
                <Link href="/booking" className="text-zinc-400 hover:text-white transition-colors">Book Now</Link>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black tracking-widest text-zinc-500 uppercase">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <p>&copy; {new Date().getFullYear()} IC NAIL SPOT LLC.</p>
                <span className="text-zinc-700 hidden sm:inline">•</span>
                <Link href="/privacy" className="hover:text-zinc-300 transition-colors">Privacy</Link>
                <span className="text-zinc-700">•</span>
                <Link href="/terms" className="hover:text-zinc-300 transition-colors">Terms</Link>
              </div>
              <p className="tracking-widest text-zinc-600 text-center sm:text-right">
                DESIGNED BY FERNANDO PARUNGAO
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
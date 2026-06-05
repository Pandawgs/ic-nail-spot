"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase'; 
import { 
  Loader2, 
  CheckCircle2, 
  Sparkles, 
  ArrowUpRight, 
  MapPin, 
  Map,
  RefreshCw
} from 'lucide-react';

export default function Home() {
  // Newsletter Form States
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  // Dynamic Database Data States
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [nailCareTips, setNailCareTips] = useState<any[]>([]);
  const [loadingSpecialties, setLoadingSpecialties] = useState(true);
  const [loadingJournal, setLoadingJournal] = useState(true);

  // Fetch Live Database Blueprints
  useEffect(() => {
    const fetchHomeData = async () => {
      // 1. Fetch Specialties/Services
      try {
        setLoadingSpecialties(true);
        const { data: servicesData, error: servicesError } = await supabase
          .from('services') // ⚠️ Adjust to your exact services/specialties table name if different
          .select('id, name, price, duration_minutes')
          .order('name', { ascending: true });

        if (servicesError) throw servicesError;
        if (servicesData) setSpecialties(servicesData);
      } catch (err: any) {
        console.error("Error loading specialties pipeline:", err.message);
      } finally {
        setLoadingSpecialties(false);
      }

      // 2. Fetch Latest 3 Journal Entries
      try {
        setLoadingJournal(true);
        const { data: journalData, error: journalError } = await supabase
          .from('journal')
          .select('id, title, banner_url, category')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(6); // Grab only the latest 3 for clean design alignment

        if (journalError) throw journalError;
        if (journalData) setNailCareTips(journalData);
      } catch (err: any) {
        console.error("Error loading home journal widgets:", err.message);
      } finally {
        setLoadingJournal(false);
      }
    };

    fetchHomeData();
  }, []);

  // Configured with custom SVG icons matching each brand's official shape
  const socialLinks = [
    { 
      name: 'Instagram', 
      url: 'https://www.instagram.com/ic.nailspot/', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
      ) 
    },
    { 
      name: 'Facebook', 
      url: 'https://www.facebook.com/ic.nailspot', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
        </svg>
      ) 
    },
    { 
      name: 'TikTok', 
      url: 'https://www.tiktok.com/@ic.nailspot', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path>
        </svg>
      ) 
    }
  ];

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');

    try {
      const { error } = await supabase
        .from('subscribers')
        .insert([{ email: email.trim(), source: 'home_footer' }]);

      if (error) {
        if (error.code === '23505') {
          throw new Error("You're already on our luxury list!");
        }
        throw error;
      }

      setStatus('success');
      setMessage('Welcome to the inner circle.');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <Link href="/"><h1 className="text-2xl font-black tracking-tighter text-zinc-900 cursor-pointer">IC NAIL SPOT</h1></Link>
          <div className="hidden md:flex space-x-8 font-black text-[11px] uppercase tracking-widest text-zinc-400">
            <Link href="/" className="text-zinc-900 border-b-2 border-zinc-950 pb-1">Home</Link>
            <Link href="/gallery" className="hover:text-zinc-900 transition-colors">Gallery</Link>
            <Link href="/services" className="hover:text-zinc-900 transition-colors">Services</Link>
            <Link href="/journal" className="hover:text-zinc-900 transition-colors">Journal</Link>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider hover:bg-zinc-800 transition-all shadow-sm">
            BOOK NOW
          </Link>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow">
        
        {/* Hero Section */}
        <section className="relative w-full h-[70vh] md:h-[85vh] grid md:grid-cols-2 border-b border-zinc-100">
          <div className="flex flex-col justify-center p-8 md:p-24 bg-gradient-to-br from-zinc-50 to-zinc-100/60">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight text-zinc-900">
              YOUR NAILS, <br /> OUR <span className="text-zinc-500 italic font-light">CANVAS.</span>
            </h2>
            <p className="mt-6 text-zinc-500 max-w-md text-sm font-medium leading-relaxed">
              Experience premium artistry and care. From sleek structure configurations to intricate, bespoke hand-painted detailing.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/booking" className="bg-zinc-900 text-white px-10 py-4 rounded-xl font-black text-xs tracking-widest uppercase text-center shadow-md hover:bg-[#484540] transition-all">
                Schedule Appointment
              </Link>
              <Link href="/gallery" className="border-2 border-zinc-200 bg-white text-zinc-400 px-10 py-4 rounded-xl font-black text-xs tracking-widest uppercase text-center hover:border-zinc-900 hover:text-zinc-900 transition-all">
                View Portfolio
              </Link>
            </div>
          </div>
          <div className="hidden md:block relative h-full grayscale-[15%] brightness-95">
            <img 
              src="https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=1000" 
              className="absolute inset-0 w-full h-full object-cover"
              alt="Nail Art Display"
            />
          </div>
        </section>

        {/* Specialties Grid */}
        <section className="max-w-7xl mx-auto py-24 px-6">
          <div className="flex flex-col items-center mb-16 text-center">
            <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400 uppercase mb-2">Curated Menu</span>
            <h3 className="text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl uppercase italic">OUR SPECIALTIES</h3>
          </div>
          
          {loadingSpecialties ? (
            <div className="text-center py-12 font-black uppercase text-xs text-zinc-300 flex items-center justify-center gap-2 tracking-widest">
              <RefreshCw size={14} className="animate-spin" /> Unrolling structure menu...
            </div>
          ) : specialties.length === 0 ? (
            <div className="text-center py-12 text-zinc-300 font-black uppercase tracking-widest text-xs">
              No menu variants synchronized.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialties.map((item) => (
                <div key={item.id} className="p-8 bg-white rounded-[32px] border border-zinc-100 hover:border-zinc-200 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col justify-between min-h-[220px]">
                  <div>
                    <div className="w-10 h-10 bg-[#484540] text-white rounded-full mb-6 flex items-center justify-center shadow-md">
                      <Sparkles size={16} />
                    </div>
                    <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest block mb-1">
                      {item.duration_minutes} Mins
                    </span>
                    <h4 className="font-black text-lg text-zinc-900 tracking-tight leading-tight uppercase italic">{item.name}</h4>
                  </div>
                  <p className="text-[#484540] text-sm font-black tracking-wider mt-6 uppercase">
                    ₱{item.price}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Dynamic Studio Journal Feed */}
        <section className="max-w-7xl mx-auto py-12 pb-24 px-6">
          <div className="flex flex-col items-center mb-16 text-center">
            <span className="text-[10px] font-black tracking-[0.3em] text-zinc-400 uppercase mb-2">Studio Journal</span>
            <h3 className="text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl uppercase italic">IC NAIL CARE TIPS</h3>
          </div>
          
          {loadingJournal ? (
            <div className="text-center py-12 font-black uppercase text-xs text-zinc-300 flex items-center justify-center gap-2 tracking-widest">
              <RefreshCw size={14} className="animate-spin" /> Synching latest content streams...
            </div>
          ) : nailCareTips.length === 0 ? (
            <div className="text-center py-12 text-zinc-300 font-black uppercase tracking-widest text-xs">
              No items published in studio journal logs.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {nailCareTips.map((post) => (
                <Link href={`/journal/${post.id}`} key={post.id} className="group cursor-pointer flex flex-col">
                  <div className="w-full aspect-[4/3] rounded-[32px] overflow-hidden bg-zinc-50 shadow-sm mb-5 relative border border-zinc-100">
                    {post.banner_url ? (
                      <img 
                        src={post.banner_url} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-102 brightness-[0.97]"
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-50 flex items-center justify-center font-black text-zinc-300 uppercase text-[10px] tracking-widest">No Banner asset</div>
                    )}
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-900 shadow-sm">
                      {post.category || 'Focus'}
                    </div>
                  </div>
                  <h4 className="text-sm leading-relaxed text-zinc-800 font-black tracking-tight uppercase italic px-1 group-hover:text-zinc-950 transition-colors flex justify-between items-start gap-2">
                    <span className="line-clamp-2">{post.title}</span>
                    <ArrowUpRight size={16} className="shrink-0 opacity-0 group-hover:opacity-100 transition-all text-zinc-950 translate-y-0.5" />
                  </h4>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Studio Location Section */}
        <section className="border-t border-zinc-100 bg-zinc-50/50 py-24 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white border border-zinc-200 px-4 py-1.5 rounded-full shadow-sm">
                <MapPin size={12} className="text-[#484540]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Flagship Studio</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-black tracking-tighter text-zinc-900 uppercase italic">
                VISIT THE <br />STUDIO SPACE
              </h3>
              <p className="text-zinc-500 text-sm font-medium leading-relaxed max-w-sm">
                Experience meticulous attention to detail in a pristine, professional nail environment built for dynamic structure care.
              </p>
              <div className="space-y-3 pt-2 text-xs font-black uppercase tracking-wider text-zinc-600">
                <p className="flex items-start gap-2">
                  <span className="text-zinc-400 shrink-0">ADR:</span> 
                  <span className="text-zinc-900 font-bold">Purok 1, San Fernando Sur, Cabiao, 3107 Nueva Ecija, Philippines</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-zinc-400">HRS:</span> 
                  <span className="text-zinc-900 font-bold">09:00 AM — 05:00 PM (Mon - Sat)</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-zinc-400">TEL:</span> 
                  <span className="text-zinc-900 font-bold">+63 945 137 5959</span>
                </p>
              </div>

              {/* Inline Social Badges in Studio Details */}
              <div className="pt-2 flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a 
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:border-zinc-400 shadow-sm transition-all"
                    title={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>

              <div className="pt-2">
                <a 
                  href="https://maps.google.com" // ⚠️ Add clean fallback links
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3.5 rounded-xl font-black text-xs tracking-widest uppercase hover:bg-[#484540] transition-all shadow-md group"
                >
                  <Map size={14} />
                  Open in Google Maps
                  <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Embedded Google Maps Viewport */}
            <div className="lg:col-span-7 w-full aspect-[16/10] bg-zinc-100 rounded-[32px] border border-zinc-200 overflow-hidden relative shadow-sm group">
              <iframe
                title="IC Nail Spot Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3844.404283861271!2d120.8447833!3d15.2452222!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3396ef76b70ef477%3A0xe54d6fcb27be304b!2sIC%20Nail%20Spot!5e0!3m2!1sen!2sph!4v1710000000000!5m2!1sen!2sph"
                className="w-full h-full border-0 grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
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
                <p className="text-sm text-zinc-400 leading-relaxed mb-6 max-w-md">
                  Sign up to receive email updates, luxury portfolio launches, and special seasonal availability slots.
                </p>
                
                {status === 'success' ? (
                  <div className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-xl flex items-center gap-3 text-left max-w-md">
                    <CheckCircle2 className="text-[#484540]" size={20} />
                    <p className="text-xs font-black text-zinc-300 uppercase tracking-wider">Welcome to the inner circle.</p>
                  </div>
                ) : (
                  <form className="flex flex-col sm:flex-row gap-2.5 w-full max-w-md" onSubmit={handleSubscribe}>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="Email Address" 
                      className="flex-grow bg-zinc-900/60 text-white text-sm px-5 py-3 rounded-xl outline-none border border-zinc-800 focus:border-[#484540] focus:bg-zinc-900 transition-all font-medium placeholder:text-zinc-600"
                    />
                    <button 
                      type="submit"
                      disabled={status === 'loading'}
                      className="bg-white text-zinc-950 hover:bg-[#484540] hover:text-white text-xs uppercase tracking-widest font-black px-6 py-3.5 transition-all rounded-xl shrink-0 shadow-sm flex items-center justify-center gap-2 min-w-[140px]"
                    >
                      {status === 'loading' ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Get In Touch'
                      )}
                    </button>
                  </form>
                )}

                {status === 'error' && (
                  <p className="text-[11px] font-black uppercase tracking-wider text-zinc-500 mt-2.5 pl-1">
                    * {message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-x-20 gap-y-8 w-full lg:w-auto">
                <div className="grid grid-cols-1 gap-y-4 text-xs font-black uppercase tracking-widest text-zinc-400">
                  <span className="text-zinc-600 text-[10px] tracking-[0.2em] mb-1">Explore</span>
                  <Link href="/" className="hover:text-white transition-colors">Home</Link>
                  <Link href="/services" className="hover:text-white transition-colors">Services</Link>
                  <Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link>
                  <Link href="/journal" className="hover:text-white transition-colors">Journal</Link>
                </div>

                <div className="flex flex-col gap-y-4">
                  <span className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em]">Connect</span>
                  <div className="flex items-center gap-2.5 pt-1">
                    {socialLinks.map((social) => (
                      <a 
                        key={social.name} 
                        href={social.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="w-9 h-9 rounded-xl bg-zinc-900/50 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-900 transition-all shadow-sm"
                        title={social.name}
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>
                  <Link href="/booking" className="text-xs font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-colors mt-2">
                    Book Now →
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-black tracking-widest text-zinc-500 uppercase">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <p>© {new Date().getFullYear()} IC NAIL SPOT LLC.</p>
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
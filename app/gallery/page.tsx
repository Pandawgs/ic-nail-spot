'use client';
import React, { useState, useEffect } from 'react'; // Added useEffect
import { Camera, Heart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase'; // Import your supabase client

const CATEGORIES = ["All", "Gel Mani", "Nail Extension", "Art"];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [galleryItems, setGalleryItems] = useState<any[]>([]); // State for DB items
  const [loading, setLoading] = useState(true);

  // FETCH FROM DATABASE
  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setGalleryItems(data);
      }
      setLoading(false);
    };

    fetchImages();
  }, []);

  // FILTER LOGIC
  const filteredImages = filter === "All" 
    ? galleryItems 
    : galleryItems.filter(img => img.category === filter);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* HEADER */}
      <nav className="p-8 flex justify-between items-center max-w-7xl mx-auto">
        <Link href="/" className="p-3 bg-gray-50 rounded-full hover:bg-gray-100 transition-all text-gray-400 hover:text-gray-900">
          <ArrowLeft size={20} />
        </Link>
        <div className="text-center">
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Inspo Gallery</h1>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mt-1">IC Nail Spot • Lookbook</p>
        </div>
        <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-200">
          <Camera size={18} />
        </div>
      </nav>

      {/* FILTER BAR */}
      <div className="flex justify-center gap-2 mb-12 overflow-x-auto px-6 no-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2 rounded-full font-black text-[11px] uppercase tracking-widest transition-all border-2 
              ${filter === cat ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* MASONRY GRID */}
      <main className="max-w-7xl mx-auto px-6 pb-20">
        {loading ? (
          <div className="text-center py-20 font-black uppercase italic text-gray-200 tracking-widest">Loading Inspo...</div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredImages.map((img) => (
              <div key={img.id} className="relative break-inside-avoid group">
                <div className="overflow-hidden rounded-[32px] border border-gray-100 bg-gray-50 shadow-sm transition-all duration-500 group-hover:shadow-2xl group-hover:border-gray-200">
                  <img 
                    src={img.image_url} // Note: Use image_url from your DB
                    alt={img.title}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  
                  {/* OVERLAY */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-8 text-left">
                    <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] mb-1">{img.category}</span>
                    <div className="flex justify-between items-center">
                      <h3 className="text-white text-xl font-black italic tracking-tight">{img.title}</h3>
                      <button className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-red-600 transition-colors">
                        <Heart size={16} fill="white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CALL TO ACTION */}
      <footer className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
        <Link href="/" className="bg-red-600 text-white px-10 py-5 rounded-full font-black uppercase tracking-[0.2em] shadow-2xl shadow-red-300 hover:scale-105 active:scale-95 transition-all text-sm flex items-center gap-3">
          Book This Look <ArrowRight size={18} />
        </Link>
      </footer>
    </div>
  );
}

function ArrowRight({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14m-7-7 7 7-7 7"/>
    </svg>
  );
}
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Heart, ArrowLeft, Trash2, Plus, RefreshCw, X, Upload } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const CATEGORIES = ["All", "Structured Gel", "Gel-x Nail Extension", "Removal Only (BIAB/GEL-X)", "Nail Reconstruction"];
const UPLOAD_CATEGORIES = ["Structured Gel", "Gel-x Nail Extension", "Removal Only (BIAB/GEL-X)", "Nail Reconstruction"];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedLook, setSelectedLook] = useState<{ id: any; title: string; category: string; image_url: string } | null>(null);

  const [isAdmin, setIsAdmin] = useState(false); 
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deletingId, setDeletingId] = useState<any>(null);
  
  const [title, setTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Structured Gel');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    fetchImages();
  }, []);

  const filteredImages = filter === "All" 
    ? galleryItems 
    : galleryItems.filter(img => img.category === filter);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

      // MATCHED TO BUCKET ID: nail-inspo
      const { error: uploadError } = await supabase.storage
        .from('nail-inspo')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // MATCHED TO BUCKET ID: nail-inspo
      const { data: { publicUrl } } = supabase.storage
        .from('nail-inspo')
        .getPublicUrl(fileName);

      const { data, error: dbError } = await supabase
        .from('gallery')
        .insert([{
          title: title.trim(),
          category: uploadCategory,
          image_url: publicUrl
        }])
        .select();

      if (dbError) throw dbError;

      if (data) {
        setGalleryItems(prev => [data[0], ...prev]);
      }
      
      setTitle('');
      setFile(null);
      setPreviewUrl(null);
      setShowUploadModal(false);
    } catch (err: any) {
      alert(err.message || 'Error occurred during entry upload');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (id: any, imageUrl: string) => {
    if (!window.confirm("Permanently delete this style entry from lookbook?")) return;
    setDeletingId(id);

    try {
      const urlParts = imageUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];

      if (fileName) {
        // MATCHED TO BUCKET ID: nail-inspo
        await supabase.storage.from('nail-inspo').remove([fileName]);
      }

      const { error } = await supabase.from('gallery').delete().eq('id', id);
      if (error) throw error;

      setGalleryItems(prev => prev.filter(item => item.id !== id));
      if (selectedLook?.id === id) {
        setSelectedLook(null);
      }
    } catch (err: any) {
      alert(err.message || 'Error executing item deletion');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white relative">
      <nav className="p-8 flex justify-between items-center max-w-7xl mx-auto">
        <Link href="/" className="p-3 bg-zinc-50 rounded-full hover:bg-zinc-100 transition-all text-zinc-400 hover:text-zinc-900">
          <ArrowLeft size={20} />
        </Link>
        
        <div className="text-center cursor-pointer select-none" onClick={() => setIsAdmin(!isAdmin)}>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-zinc-900">
            {isAdmin ? "Studio Dashboard" : "Inspo Gallery"}
          </h1>
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mt-1">
            {isAdmin ? "⚠️ ADMIN CONTROL ACTIVE" : "IC Nail Spot • Lookbook"}
          </p>
        </div>
        
        {isAdmin ? (
          <button 
            onClick={() => setShowUploadModal(true)}
            className="h-10 px-4 bg-[#484540] text-white rounded-full flex items-center gap-2 text-xs font-black uppercase tracking-wider shadow-lg hover:bg-zinc-900 transition-all"
          >
            <Plus size={14} /> New Post
          </button>
        ) : (
          <div className="w-10 h-10 bg-[#484540] rounded-full flex items-center justify-center text-white shadow-lg shadow-zinc-200">
            <Camera size={18} />
          </div>
        )}
      </nav>

      <div className="flex justify-start sm:justify-center gap-2 mb-12 overflow-x-auto px-6 no-scrollbar whitespace-nowrap">
        {CATEGORIES.map(cat => {
          const isActive = filter === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full font-black text-[11px] uppercase tracking-widest transition-all border-2 shrink-0
                ${isActive 
                  ? 'bg-[#484540] text-white border-[#484540]' 
                  : 'bg-white text-zinc-400 border-zinc-100 hover:border-[#484540] hover:text-[#484540]'
                }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <main className="max-w-7xl mx-auto px-6 pb-32">
        {loading ? (
          <div className="text-center py-20 font-black uppercase italic text-zinc-200 tracking-widest flex items-center justify-center gap-2">
            <RefreshCw size={16} className="animate-spin" /> Loading Inspo...
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredImages.map((img) => {
              const isItemDeleting = deletingId === img.id;
              const isCurrentlySelected = selectedLook?.id === img.id;

              return (
                <div 
                  key={img.id} 
                  onClick={() => !isAdmin && setSelectedLook({ id: img.id, title: img.title, category: img.category, image_url: img.image_url })}
                  className={`relative break-inside-avoid group transition-all duration-300 cursor-pointer select-none
                    ${isItemDeleting ? 'opacity-30 scale-95' : ''} 
                    ${isCurrentlySelected && !isAdmin ? 'ring-4 ring-[#484540] ring-offset-4 rounded-[32px]' : ''}`}
                >
                  <div className="overflow-hidden rounded-[32px] border border-zinc-100 bg-zinc-50 shadow-sm transition-all duration-500 group-hover:shadow-2xl group-hover:border-zinc-200 relative">
                    
                    <img 
                      src={img.image_url} 
                      alt={img.title}
                      className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePost(img.id, img.image_url);
                        }}
                        disabled={isItemDeleting}
                        className="absolute top-4 right-4 z-30 p-3 bg-white/90 hover:bg-red-600 backdrop-blur-md rounded-full text-zinc-600 hover:text-white transition-all shadow-md active:scale-90"
                        title="Delete lookbook post"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                    
                    {isCurrentlySelected && !isAdmin && (
                      <div className="absolute top-4 left-4 z-20 bg-[#484540] text-white text-[9px] font-black tracking-widest px-4 py-2 uppercase rounded-full shadow-md">
                        ✓ Chosen Look
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 text-left">
                      <span className="text-[10px] font-black text-zinc-300 uppercase tracking-[0.3em] mb-1">{img.category}</span>
                      <div className="flex justify-between items-center">
                        <h3 className="text-white text-xl font-black italic tracking-tight">{img.title}</h3>
                        <div className={`p-3 rounded-full border transition-all ${
                          isCurrentlySelected 
                            ? 'bg-[#484540] border-[#484540] text-white' 
                            : 'bg-white/10 backdrop-blur-md border-white/20 text-white'
                        }`}>
                          <Heart size={16} fill={isCurrentlySelected ? "white" : "none"} stroke="white" />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {!isAdmin && selectedLook && (
        <footer className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-white/90 backdrop-blur-xl border border-zinc-200/80 p-3 rounded-full shadow-2xl flex items-center justify-between gap-4">
            <div className="pl-4 flex flex-col min-w-0">
              <span className="text-[9px] font-black uppercase text-zinc-400 tracking-widest truncate">Selected Style</span>
              <span className="text-xs font-black text-zinc-800 uppercase italic tracking-tight truncate">{selectedLook.title}</span>
            </div>
            
            <Link 
              href={`/booking?lookId=${selectedLook.id}&title=${encodeURIComponent(selectedLook.title)}&defaultLook=${encodeURIComponent(selectedLook.category)}&imageUrl=${encodeURIComponent(selectedLook.image_url)}`} 
              className="bg-zinc-900 text-white px-6 py-4 rounded-full font-black uppercase tracking-[0.15em] hover:bg-[#484540] transition-all text-xs flex items-center gap-2 shrink-0"
            >
              Book This Look 
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14m-7-7 7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </footer>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl border border-zinc-100 animate-in zoom-in-95 duration-200_">
            <div className="p-8 relative">
              <button 
                onClick={() => {
                  setShowUploadModal(false);
                  setPreviewUrl(null);
                  setFile(null);
                  setTitle('');
                }}
                className="absolute top-6 right-6 p-2 bg-zinc-50 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 transition-colors"
              >
                <X size={16} />
              </button>

              <h3 className="text-xl font-black italic uppercase tracking-tighter mb-1">New Lookbook Post</h3>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-6">Pushes custom assets into live feed</p>

              <form onSubmit={handleUploadSubmit} className="space-y-5">
                {!previewUrl ? (
                  <label className="flex flex-col items-center justify-center w-full aspect-video border-4 border-dashed border-zinc-100 rounded-[28px] cursor-pointer hover:bg-zinc-50/50 transition-all">
                    <Upload size={32} className="text-zinc-300 mb-2" />
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider">Select Style Image</span>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" required />
                  </label>
                ) : (
                  <div className="relative w-full aspect-video rounded-[24px] overflow-hidden border border-zinc-200 shadow-inner">
                    <img src={previewUrl} className="w-full h-full object-cover" alt="Upload Preview" />
                    <button 
                      type="button"
                      onClick={() => { setFile(null); setPreviewUrl(null); }}
                      className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow-md text-zinc-500 hover:text-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <div className="flex flex-col text-left">
                  <label className="text-[11px] font-black text-zinc-400 mb-2 uppercase tracking-wider">Style Title</label>
                  <input 
                    type="text" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Pink Velvet Glaze Aura" 
                    className="p-4 border-2 border-zinc-200 rounded-[20px] focus:border-[#484540] outline-none font-bold bg-white text-zinc-800 text-sm transition-colors"
                    required
                  />
                </div>

                <div className="flex flex-col text-left">
                  <label className="text-[11px] font-black text-zinc-400 mb-2 uppercase tracking-wider">Treatment Category</label>
                  <div className="relative">
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full p-4 border-2 border-zinc-200 rounded-[20px] outline-none font-bold focus:border-[#484540] bg-white text-zinc-800 text-sm transition-colors appearance-none cursor-pointer"
                    >
                      {UPLOAD_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-zinc-400 font-bold text-xs">
                      ▼
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting || !file || !title.trim()} 
                  className={`w-full py-4 font-black rounded-2xl text-xs uppercase tracking-widest shadow-lg transition-all text-white
                    ${isSubmitting || !file || !title.trim() 
                      ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed shadow-none' 
                      : 'bg-zinc-900 hover:bg-[#484540]'
                    }`}
                >
                  {isSubmitting ? 'Publishing Design...' : 'Publish to Lookbook'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
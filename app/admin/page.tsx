'use client';
import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Check, 
  Trash2, 
  Lock, 
  ArrowRight, 
  Clock, 
  Calendar, 
  LayoutDashboard, 
  ImagePlus, 
  LogOut, 
  Upload, 
  Camera,
  Eye,
  X,
  Plus,
  Loader2,
  RefreshCw,
  Sparkles,
  Sliders,
  Save,
  DollarSign,
  FileText
} from 'lucide-react';

const VIEW_CATEGORIES = ["All", "Structured Gel", "Gel-x Nail Extension", "Removal Only (BIAB/GEL-X)", "Nail Reconstruction"];
const UPLOAD_CATEGORIES = ["Structured Gel", "Gel-x Nail Extension", "Removal Only (BIAB/GEL-X)", "Nail Reconstruction"];
const JOURNAL_CATEGORIES = ["Studio", "Maintenance", "Trends", "Nail Health"];

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const SkeletonCard = () => (
  <div className="bg-white border-2 border-gray-100 rounded-[36px] p-6 md:p-8 animate-pulse">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="space-y-3 flex-1">
        <div className="h-4 bg-gray-100 rounded-full w-24"></div>
        <div className="h-8 bg-gray-100 rounded-xl w-48"></div>
        <div className="h-4 bg-gray-100 rounded-full w-32"></div>
      </div>
      <div className="flex gap-12 flex-1">
        <div className="space-y-2"><div className="h-3 bg-gray-100 rounded w-16"></div><div className="h-5 bg-gray-100 rounded w-24"></div></div>
        <div className="space-y-2"><div className="h-3 bg-gray-100 rounded w-16"></div><div className="h-5 bg-gray-100 rounded w-24"></div></div>
      </div>
      <div className="flex gap-3">
        <div className="h-12 w-32 bg-gray-100 rounded-2xl"></div>
        <div className="h-12 w-12 bg-gray-100 rounded-2xl"></div>
      </div>
    </div>
  </div>
);

// ============================================
// SERVICES CONTROL SUB-VIEW COMPONENT
// ============================================
const ServicesManagementView = () => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  
  const [editingId, setEditingId] = useState<any>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [serviceToDelete, setServiceToDelete] = useState<any | null>(null);
  const fetchServices = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setServices(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !duration || !price) return;
    setSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('services')
        .insert([{ 
          name: name.trim(), 
          duration_minutes: parseInt(duration, 10), 
          price: parseFloat(price) 
        }])
        .select();

      if (error) throw error;
      if (data) setServices(prev => [data[0], ...prev]);
      
      setName('');
      setDuration('');
      setPrice('');
    } catch (err: any) {
      alert(err.message || "Failed to append treatment node");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveInlineEdit = async (id: any) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({
          price: parseFloat(editPrice),
          duration_minutes: parseInt(editDuration, 10)
        })
        .eq('id', id);

      if (error) throw error;
      
      setServices(prev => prev.map(s => s.id === id ? { ...s, price: parseFloat(editPrice), duration_minutes: parseInt(editDuration, 10) } : s));
      setEditingId(null);
    } catch (err: any) {
      alert(err.message || "Failed to apply dynamic configuration update");
    }
  };

  const handleDeleteService = async (id: any) => {
    if (!confirm("Permanently wipe this treatment offering?")) return;
    try {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      setServices(prev => prev.filter(s => s.id !== id));
    } catch (err: any) {
      alert(err.message || "Error running deletion context command");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left animate-in fade-in duration-500">
      <div className="bg-white border-2 border-gray-100 rounded-[36px] p-6 md:p-8 h-fit shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="p-2.5 bg-red-50 text-red-600 rounded-xl"><Plus size={18} /></div>
          <div>
            <h2 className="text-xl font-black uppercase italic tracking-tight text-gray-900">Add Offer</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Deploy a fresh runtime treatment profile</p>
          </div>
        </div>

        <form onSubmit={handleAddService} className="space-y-4">
          <div className="flex flex-col">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Offer Identifier Title</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Russian structured overlay" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Time Frame (Mins)</label>
              <input type="number" required value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="120" min="1" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold transition-all" />
            </div>
            <div className="flex flex-col">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Base Flat Rate (PHP)</label>
              <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1500" min="0" step="0.01" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold transition-all" />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full bg-gray-900 text-white hover:bg-black disabled:bg-gray-100 disabled:text-gray-400 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg">
            {submitting ? <Loader2 size={14} className="animate-spin" /> : 'Register Catalog Option'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border-2 border-gray-100 rounded-[36px] p-6 overflow-x-auto shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4 px-2">Live Production Inventory Matrix</h3>
          
          {loading ? (
            <div className="text-center py-12 font-black uppercase text-xs text-gray-300 flex items-center justify-center gap-2">
              <RefreshCw size={14} className="animate-spin" /> Fetching production rates...
            </div>
          ) : services.length === 0 ? (
            <p className="text-center py-12 text-gray-300 font-black uppercase tracking-wider text-xs">No entries deployed to inventory</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <th className="pb-3 pl-2">System Service Profile</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Rate Value</th>
                  <th className="pb-3 text-right pr-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs font-bold text-gray-700">
                {services.map((service) => {
                  const isEditing = editingId === service.id;
                  return (
                    <tr key={service.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="py-4 pl-2 font-black text-gray-900 max-w-[180px] truncate">{service.name}</td>
                      <td className="py-4">
                        {isEditing ? (
                          <input type="number" value={editDuration} onChange={(e) => setEditDuration(e.target.value)} className="w-16 border border-gray-200 px-2 py-1 rounded bg-white text-xs outline-none focus:border-red-600" />
                        ) : (
                          <span>{service.duration_minutes} Mins</span>
                        )}
                      </td>
                      <td className="py-4 text-gray-900 font-extrabold">
                        {isEditing ? (
                          <div className="flex items-center border border-gray-200 rounded px-1.5 py-1 bg-white max-w-[90px] focus-within:border-red-600">
                            <span className="text-gray-400 text-[10px]">₱</span>
                            <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} step="0.01" className="w-full outline-none pl-0.5 text-xs font-bold" />
                          </div>
                        ) : (
                          <span>₱{parseFloat(service.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        )}
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button onClick={() => handleSaveInlineEdit(service.id)} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all"><Save size={14} /></button>
                              <button onClick={() => setEditingId(null)} className="p-2 bg-gray-50 text-gray-400 rounded-lg hover:bg-gray-200 hover:text-gray-900 transition-all"><X size={14} /></button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => { setEditingId(service.id); setEditPrice(String(service.price)); setEditDuration(String(service.duration_minutes)); }} className="px-3 py-1.5 bg-gray-50 text-gray-500 rounded-xl hover:bg-gray-900 hover:text-white transition-all text-[10px] uppercase font-black tracking-wider">Configure</button>
                              <button onClick={() => handleDeleteService(service.id)} className="p-2 bg-gray-50 text-gray-300 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"><Trash2 size={14} /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================
// GALLERY MANAGEMENT SUB-VIEW COMPONENT
// ============================================
const GalleryManagementView = () => {
  const [filter, setFilter] = useState("All");
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deletingId, setDeletingId] = useState<any>(null);
  
  const [title, setTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Structured Gel');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const fetchImages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setGalleryItems(data);
    setLoading(false);
  };

  useEffect(() => { fetchImages(); }, []);

  const filteredImages = filter === "All" ? galleryItems : galleryItems.filter(img => img.category === filter);

  const handleUploadPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return alert('Please complete title parameters.');
    setIsSubmitting(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const { error: storageError } = await supabase.storage.from('nail-inspo').upload(fileName, file);
      if (storageError) throw storageError;

      const { data: { publicUrl } } = supabase.storage.from('nail-inspo').getPublicUrl(fileName);
      const { data: insertedData, error: dbError } = await supabase
        .from('gallery')
        .insert([{ title: title.trim(), category: uploadCategory, image_url: publicUrl }])
        .select();

      if (dbError) throw dbError;
      if (insertedData) setGalleryItems(prev => [insertedData[0], ...prev]);

      setTitle(''); setFile(null); setPreviewUrl(null); setShowUploadModal(false);
    } catch (err: any) {
      alert(err.message || 'Error processing request');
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
      if (fileName) await supabase.storage.from('nail-inspo').remove([fileName]);

      const { error } = await supabase.from('gallery').delete().eq('id', id);
      if (error) throw error;
      setGalleryItems(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      alert(err.message || 'Error executing item deletion');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="text-left animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-gray-100 pb-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto">
          {VIEW_CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} className={`px-5 py-2 rounded-full font-black text-[11px] uppercase tracking-widest transition-all border-2 shrink-0 ${filter === cat ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-900 hover:text-gray-900'}`}>{cat}</button>
          ))}
        </div>
        <button onClick={() => setShowUploadModal(true)} className="flex items-center gap-2 bg-red-600 text-white px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-red-100 hover:bg-red-700 transition-all w-full sm:w-auto justify-center"><Plus size={16} /> New Look</button>
      </div>

      {loading ? (
        <div className="text-center py-20 font-black uppercase italic text-gray-300 tracking-widest flex items-center justify-center gap-2"><RefreshCw size={16} className="animate-spin" /> Fetching asset list...</div>
      ) : galleryItems.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[48px] border-4 border-dashed border-gray-100"><p className="font-black italic text-gray-300 uppercase tracking-widest">No media uploaded in gallery</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map((img) => {
            const isItemDeleting = deletingId === img.id;
            return (
              <div key={img.id} className={`bg-white border-2 border-gray-100 rounded-[32px] p-4 flex flex-col relative transition-all duration-300 shadow-sm hover:shadow-xl group ${isItemDeleting ? 'opacity-30 scale-95' : ''}`}>
                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-gray-50 relative mb-4 border border-gray-100">
                  <img src={img.image_url} alt={img.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <button onClick={() => handleDeletePost(img.id, img.image_url)} disabled={isItemDeleting} className="absolute top-3 right-3 z-30 p-2.5 bg-white/90 hover:bg-red-600 rounded-full text-gray-500 hover:text-white transition-all shadow-md"><Trash2 size={14} /></button>
                </div>
                <div className="px-1 flex flex-col justify-between flex-1">
                  <div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-0.5">{img.category}</span>
                    <h4 className="text-base font-extrabold text-gray-800 tracking-tight group-hover:text-gray-950 transition-colors truncate">{img.title}</h4>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[40px] w-full max-w-md p-6 md:p-8 border border-gray-100 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setShowUploadModal(false)} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-900 rounded-full bg-gray-50"><X size={16} /></button>
            <div className="mb-6 flex items-center gap-2.5">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl"><Camera size={18} /></div>
              <div>
                <h2 className="text-xl font-black uppercase italic tracking-tight text-gray-900">Publish Look</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Add a fresh design concept to lookbook</p>
              </div>
            </div>
            <form onSubmit={handleUploadPost} className="space-y-4">
              <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center cursor-pointer bg-gray-50/60 hover:bg-gray-100/50 transition-all flex flex-col items-center justify-center aspect-[16/10] overflow-hidden relative group">
                {previewUrl ? <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-cover" /> : (
                  <>
                    <Upload size={24} className="text-gray-300 mb-2 group-hover:text-red-600" />
                    <span className="text-xs font-black uppercase tracking-wider text-gray-700">Select Inspiration Asset</span>
                  </>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Style Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Apricot Velvet Almond Shells 🍑" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold transition-all" />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Category Node</label>
                <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} className="w-full p-4 border-2 border-gray-100 rounded-xl outline-none font-bold focus:border-red-600 bg-gray-50 text-gray-800 text-xs appearance-none cursor-pointer">
                  {UPLOAD_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full mt-2 bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-100 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg"><Loader2 size={14} className={isSubmitting ? 'animate-spin' : 'hidden'} /> Publish Live Look</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// NEW: JOURNAL MANAGEMENT SUB-VIEW COMPONENT
// ============================================
// ============================================
// NEW: JOURNAL MANAGEMENT SUB-VIEW COMPONENT
// ============================================
const JournalManagementView = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states normalized to match standard database definitions
  const [editingPostId, setEditingPostId] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Studio');
  const [readTime, setReadTime] = useState('5 MIN READ');
  const [body, setBody] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [postToDelete, setPostToDelete] = useState<any | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('journal')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setPosts(data);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const openCreateModal = () => {
    setEditingPostId(null);
    setTitle('');
    setCategory('Studio');
    setReadTime('5 MIN READ');
    setBody('');
    setFile(null);
    setPreviewUrl(null);
    setModalOpen(true);
  };

  const openEditModal = (post: any) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setCategory(post.category);
    setReadTime(post.read_time || '5 MIN READ');
    setBody(post.content || '');         // Fixed: Fallback onto database column string 'content'
    setFile(null);
    setPreviewUrl(post.banner_url || null); // Fixed: Fallback onto database column string 'banner_url'
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreviewUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return alert("Fill required parameters.");
    setSubmitting(true);

    try {
      let finalImageUrl = previewUrl;

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `journal-${Date.now()}.${fileExt}`;
        const { error: storageError } = await supabase.storage.from('journal-banners').upload(fileName, file);
        if (storageError) throw storageError;
        
        const { data: { publicUrl } } = supabase.storage.from('journal-banners').getPublicUrl(fileName);
        finalImageUrl = publicUrl;
      }

      // Payload strictly aligned to match Postgres schema parameters
      const postPayload = {
        title: title.trim(),
        category,
        read_time: readTime.trim(),
        content: body.trim(),
        banner_url: finalImageUrl,
        is_published: true
      };

      if (editingPostId) {
        const { error } = await supabase.from('journal').update(postPayload).eq('id', editingPostId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('journal').insert([postPayload]);
        if (error) throw error;
      }

      setModalOpen(false);
      fetchPosts();
    } catch (err: any) {
      alert(err.message || "Failed running engine statement");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeletePost = async () => {
  if (!postToDelete) return;

  try {
    const { error } = await supabase.from('journal').delete().eq('id', postToDelete);
    if (error) throw error;

    // Remove from UI dynamically
    setPosts(prev => prev.filter(p => p.id !== postToDelete));
  } catch (err: any) {
    alert(err.message || "Deletion error loop captured");
  } finally {
    // Close the modal canvas
    setPostToDelete(null);
  }
};

  return (
    <div className="text-left animate-in fade-in duration-500">
      <div className="flex justify-end mb-8 border-b border-gray-100 pb-6">
        <button onClick={openCreateModal} className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-lg">
          <Plus size={16} /> Compose Post
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 font-black uppercase text-xs text-gray-300 flex items-center justify-center gap-2">
          <RefreshCw size={14} className="animate-spin" /> Fetching ledger content...
        </div>
      ) : posts.length === 0 ? (
        <p className="text-center py-12 text-gray-300 font-black uppercase tracking-wider text-xs">No documentation posts configured</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-white border-2 border-gray-100 rounded-[36px] p-6 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all group">
              <div className="flex gap-4 items-start">
                <div className="w-24 h-24 rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0 relative">
                  {post.banner_url ? (
                    <img src={post.banner_url} alt="Cover" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[10px] uppercase font-bold text-gray-300">No Asset</div>
                  )}
                </div>
                <div className="space-y-1 truncate flex-1">
                  <span className="bg-gray-100 px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest text-gray-500 inline-block">{post.category}</span>
                  <h3 className="font-black text-lg text-gray-900 tracking-tight truncate uppercase italic">{post.title}</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Clock size={10} /> {post.read_time}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-gray-50">
                <button onClick={() => openEditModal(post)} className="px-4 py-2 bg-gray-50 text-gray-700 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-gray-900 hover:text-white transition-all">Modify</button>
                <button 
                  onClick={() => setPostToDelete(post.id)} 
                  className="p-2 bg-zinc-50 text-zinc-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  title="Wipe Record"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Editorial Deletion Confirmation Canvas */}
      {postToDelete !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop blur overlay */}
          <div 
            className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => setPostToDelete(null)}
          />
          
          {/* Modal Container Body */}
          <div className="relative bg-white w-full max-w-md rounded-[32px] p-8 shadow-xl border border-zinc-100 flex flex-col text-left overflow-hidden transform transition-all animate-in fade-in-50 zoom-in-95 duration-200">
            
            {/* Title */}
            <h3 className="text-xl font-black tracking-tight text-zinc-900 uppercase italic">
              Wipe Log Blueprint?
            </h3>
            
            {/* Content Text */}
            <p className="mt-3 text-zinc-400 text-xs font-medium leading-relaxed">
              Permanently wipe this article from lookbook log database entries? This action breaks the pipeline node link and cannot be recovered.
            </p>

            {/* Modern High-Contrast Action Rows */}
            <div className="mt-8 flex items-center gap-3 w-full">
              <button
                onClick={() => setPostToDelete(null)}
                className="flex-1 bg-zinc-50 hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 border border-zinc-200/40 py-3 rounded-full font-black text-[10px] uppercase tracking-widest transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeletePost}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white shadow-sm py-3 rounded-full font-black text-[10px] uppercase tracking-widest transition-all"
              >
                Wipe Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPOSER / EDITOR MODAL WINDOW ELEMENT */}
      {modalOpen && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-6 md:p-8 border border-gray-100 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setModalOpen(false)} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-900 rounded-full bg-gray-50"><X size={16} /></button>
            
            <div className="mb-6 flex items-center gap-2.5">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl"><FileText size={18} /></div>
              <div>
                <h2 className="text-xl font-black uppercase italic tracking-tight text-gray-900">{editingPostId ? 'Edit Article' : 'Compose Article'}</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Publish technical insights to lookbook client view</p>
              </div>
            </div>

            <form onSubmit={handleSavePost} className="space-y-4">
              <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-2xl p-4 text-center cursor-pointer bg-gray-50/60 hover:bg-gray-100/50 transition-all flex flex-col items-center justify-center aspect-[21/9] overflow-hidden relative group">
                {previewUrl ? <img src={previewUrl} alt="Cover Preview" className="absolute inset-0 w-full h-full object-cover" /> : (
                  <>
                    <Upload size={20} className="text-gray-300 mb-1 group-hover:text-red-600" />
                    <span className="text-xs font-black uppercase tracking-wider text-gray-700">Upload Header Banner asset</span>
                  </>
                )}
              </div>
              <input type="file" ref={fileRef} onChange={handleFileChange} accept="image/*" className="hidden" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col md:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Article Title</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Apex Stress Distributions Mechanics" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold" />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Reading Runtime Frame</label>
                  <input type="text" required value={readTime} onChange={(e) => setReadTime(e.target.value)} placeholder="5 MIN READ" className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl px-4 py-3 outline-none text-xs font-bold" />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Category Node Focus</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3.5 border-2 border-gray-100 rounded-xl outline-none font-bold focus:border-red-600 bg-gray-50 text-gray-800 text-xs cursor-pointer">
                  {JOURNAL_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Body Core Script content</label>
                <textarea required rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Supports raw layout prose paragraphs..." className="w-full bg-gray-50 border-2 border-gray-100 focus:border-red-600 focus:bg-white rounded-xl p-4 outline-none text-xs font-medium leading-relaxed resize-none" />
              </div>

              <button type="submit" disabled={submitting} className="w-full bg-gray-900 text-white hover:bg-black py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg"><Loader2 size={14} className={submitting ? 'animate-spin' : 'hidden'} /> Save Live Structure Data</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function AdminDashboard() {
  // CONFIG STATE EXTENSION PATH
  const [activeTab, setActiveTab] = useState<'bookings' | 'upload' | 'services' | 'journal'>('bookings');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && activeTab === 'bookings') fetchAppointments();
  }, [session, activeTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert("Access Denied: " + error.message);
    setAuthLoading(false);
  };

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('appointment_date', { ascending: true });
    if (!error) setAppointments(data);
    setLoading(false);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase.from('appointments').update({ status: newStatus }).eq('id', id);
    if (!error) fetchAppointments();
  };

  const deleteBooking = async (id: string) => {
    if (confirm("Permanently delete this booking?")) {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (!error) fetchAppointments();
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 font-sans">
        <form onSubmit={handleLogin} className="bg-white p-10 rounded-[40px] shadow-2xl max-w-sm w-full border border-gray-100 animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-6 mx-auto">
            <Lock className="text-red-600" size={28} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter mb-8 italic text-gray-900 text-center">Admin Access</h1>
          <div className="space-y-4">
            <input type="email" placeholder="Email" className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 transition-all font-bold" onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 transition-all font-bold" onChange={(e) => setPassword(e.target.value)} required />
            <button disabled={authLoading} className="w-full py-5 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-red-100 uppercase tracking-widest">
              {authLoading ? 'Verifying...' : 'SIGN IN'} <ArrowRight size={18} />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {selectedImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-12 animate-in fade-in duration-300" onClick={() => setSelectedImage(null)}>
          <button className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all" onClick={() => setSelectedImage(null)}><X size={24} /></button>
          <div className="relative max-w-2xl w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImage} className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/10" alt="Preview" />
          </div>
        </div>
      )}

      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 px-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center h-20">
          <div className="flex gap-8 overflow-x-auto no-scrollbar">
            <button onClick={() => setActiveTab('bookings')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all shrink-0 font-black text-[10px] uppercase tracking-widest ${activeTab === 'bookings' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <LayoutDashboard size={14} /> Bookings
            </button>
            <button onClick={() => setActiveTab('upload')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all shrink-0 font-black text-[10px] uppercase tracking-widest ${activeTab === 'upload' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <ImagePlus size={14} /> Gallery Control
            </button>
            <button onClick={() => setActiveTab('services')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all shrink-0 font-black text-[10px] uppercase tracking-widest ${activeTab === 'services' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <Sliders size={14} /> Studio Services
            </button>
            {/* LINK NAV ELEMENT FOR THE LIVE JOURNAL PANEL ROW */}
            <button onClick={() => setActiveTab('journal')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all shrink-0 font-black text-[10px] uppercase tracking-widest ${activeTab === 'journal' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <FileText size={14} /> Journal Log
            </button>
          </div>
          <button onClick={() => supabase.auth.signOut()} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all ml-4 shrink-0"><LogOut size={20} /></button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 md:p-12">
        {activeTab === 'bookings' && (
          <>
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
              <div className="text-left">
                <h1 className="text-5xl font-black uppercase tracking-tighter text-gray-900 italic">Queue</h1>
                <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.3em] mt-2">Appointment Management</p>
              </div>
              <button onClick={fetchAppointments} className="bg-white border-2 border-gray-200 px-6 py-3 rounded-2xl font-black text-xs hover:border-gray-900 transition-all uppercase tracking-widest">Refresh</button>
            </header>

            {loading ? (
              <div className="grid gap-6">{[1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-[48px] border-4 border-dashed border-gray-100"><p className="font-black italic text-gray-300 uppercase tracking-widest">The queue is empty</p></div>
            ) : (
              <div className="grid gap-6 animate-in fade-in duration-700">
                {appointments.map((apt) => (
                  <div key={apt.id} className="bg-white border-2 border-gray-100 rounded-[36px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm hover:shadow-xl transition-all group">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-5 mb-6 md:mb-0 text-left">
                      {apt.selected_look_url ? (
                        <div onClick={() => setSelectedImage(apt.selected_look_url)} className="w-20 h-20 rounded-2xl overflow-hidden relative cursor-pointer border border-gray-100 shadow-sm shrink-0 hover:scale-105 transition-all group/inspo">
                          <img src={apt.selected_look_url} alt="Chosen Look" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/inspo:opacity-100 transition-opacity"><Sparkles size={14} className="text-white" /></div>
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center text-gray-300 shrink-0"><Sparkles size={16} /><span className="text-[8px] font-black uppercase tracking-wider mt-1">No Inspo</span></div>
                      )}

                      <div className="flex flex-col space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{apt.status.replace('_', ' ')}</span>
                          <div className="flex items-center gap-1 text-gray-400 font-bold text-[10px] uppercase"><Calendar size={12} /> {new Date(apt.appointment_date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 tracking-tight">{apt.customer_name}</h3>
                        <div className="flex items-center gap-1.5 text-red-600 font-black text-sm italic"><InstagramIcon /> <span>@{apt.instagram_handle}</span></div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 md:gap-12 mb-6 md:mb-0">
                      <div className="text-left">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Service</p>
                        <p className="font-extrabold text-gray-800 uppercase text-sm">{apt.service_name}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Manila Time</p>
                        <div className="flex items-center gap-1.5 font-extrabold text-gray-800 text-sm"><Clock size={14} className="text-gray-400" />{new Date(apt.appointment_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}</div>
                      </div>
                    </div>

                    <div className="flex gap-3 items-center justify-end min-w-[260px]">
                      <button onClick={() => apt.proof_url && setSelectedImage(apt.proof_url)} className={`flex items-center justify-center bg-blue-50 text-blue-600 p-4 rounded-2xl hover:bg-blue-600 transition-all h-[52px] w-[52px] ${apt.proof_url ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}><Eye size={18} /></button>
                      <div className="w-[140px] flex justify-end">
                        {apt.status === 'pending_verification' ? (
                          <button onClick={() => updateStatus(apt.id, 'confirmed')} className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black h-[52px]"><Check size={16} /> Confirm</button>
                        ) : <div className="w-[140px] h-[52px]" />}
                      </div>
                      <button onClick={() => deleteBooking(apt.id)} className="flex items-center justify-center bg-gray-50 text-gray-300 p-4 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all h-[52px] w-[52px]"><Trash2 size={18} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'upload' && <GalleryManagementView />}
        {activeTab === 'services' && (
          <>
            <header className="text-left mb-12">
              <h1 className="text-5xl font-black uppercase tracking-tighter text-gray-900 italic">Services</h1>
              <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.3em] mt-2">Price tier configuration layout control</p>
            </header>
            <ServicesManagementView />
          </>
        )}

        {/* CONDITION MATCH RENDER VIEW FOR THE DYNAMIC JOURNAL ELEMENT */}
        {activeTab === 'journal' && (
          <>
            <header className="text-left mb-12">
              <h1 className="text-5xl font-black uppercase tracking-tighter text-gray-900 italic">Journal</h1>
              <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.3em] mt-2">Editorial copy documentation control panel</p>
            </header>
            <JournalManagementView />
          </>
        )}
      </div>
    </div>
  );
}
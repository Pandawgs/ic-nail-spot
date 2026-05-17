'use client';
import React, { useEffect, useState } from 'react';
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
  X
} from 'lucide-react';

// --- CUSTOM COMPONENTS ---

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

// --- UI: LOADING SKELETON ---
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

// --- SUB-VIEW: GALLERY UPLOAD ---
const GalleryUploadView = () => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Gel Mani');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const uploadNailInspo = async () => {
    if (!file || !title) return alert("Add a photo and a name!");
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `gallery/${fileName}`;

      const { error: storageError } = await supabase.storage.from('nail-inspo').upload(filePath, file);
      if (storageError) throw storageError;

      const { data: { publicUrl } } = supabase.storage.from('nail-inspo').getPublicUrl(filePath);
      const { error: dbError } = await supabase.from('gallery').insert([{ title, category, image_url: publicUrl }]);
      if (dbError) throw dbError;

      alert("Aura Uploaded!");
      setPreview(null); setTitle(''); setFile(null);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[40px] p-10 shadow-2xl border border-gray-100">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-red-600 rounded-2xl text-white"><Camera size={20} /></div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">New Inspo</h1>
        </div>
        <label className="relative block w-full aspect-square bg-gray-50 border-4 border-dashed border-gray-100 rounded-[32px] overflow-hidden cursor-pointer group mb-8">
          {preview ? <img src={preview} className="w-full h-full object-cover" alt="Preview" /> : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 group-hover:text-red-600 transition-colors">
              <Upload size={40} /><span className="font-black text-[10px] uppercase tracking-widest mt-4">Select Photo</span>
            </div>
          )}
          <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
        </label>
        <div className="space-y-4">
          <input type="text" placeholder="Design Title" className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 font-bold" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 font-bold" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Gel Mani</option><option>Nail Extension</option><option>Art</option>
          </select>
          <button onClick={uploadNailInspo} disabled={uploading} className={`w-full py-5 text-white font-black rounded-2xl transition-all shadow-xl uppercase tracking-widest ${uploading ? 'bg-gray-300' : 'bg-red-600 hover:bg-red-700'}`}>
            {uploading ? 'Uploading...' : 'Publish to Gallery'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN ADMIN DASHBOARD ---

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'upload'>('bookings');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  
  // Modal State for Receipts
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
      {/* --- RECEIPT MODAL INTERFACE --- */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-12 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
            onClick={() => setSelectedImage(null)}
          >
            <X size={24} />
          </button>
          <div className="relative max-w-2xl w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img 
              src={selectedImage} 
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/10" 
              alt="Payment Proof Mapping" 
            />
          </div>
        </div>
      )}

      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 px-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center h-20">
          <div className="flex gap-8">
            <button onClick={() => setActiveTab('bookings')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all font-black text-[10px] uppercase tracking-widest ${activeTab === 'bookings' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <LayoutDashboard size={14} /> Bookings
            </button>
            <button onClick={() => setActiveTab('upload')} className={`flex items-center gap-2 pb-7 pt-8 border-b-4 transition-all font-black text-[10px] uppercase tracking-widest ${activeTab === 'upload' ? 'border-red-600 text-gray-900' : 'border-transparent text-gray-300'}`}>
              <ImagePlus size={14} /> Gallery Upload
            </button>
          </div>
          <button onClick={() => supabase.auth.signOut()} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 md:p-12">
        {activeTab === 'bookings' ? (
          <>
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
              <div className="text-left">
                <h1 className="text-5xl font-black uppercase tracking-tighter text-gray-900 italic">Queue</h1>
                <p className="text-gray-400 font-black uppercase text-[10px] tracking-[0.3em] mt-2">Appointment Management</p>
              </div>
              <button onClick={fetchAppointments} className="bg-white border-2 border-gray-200 px-6 py-3 rounded-2xl font-black text-xs hover:border-gray-900 transition-all uppercase tracking-widest">
                Refresh
              </button>
            </header>

            {loading ? (
              <div className="grid gap-6">
                {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-[48px] border-4 border-dashed border-gray-100">
                <p className="font-black italic text-gray-300 uppercase tracking-widest">The queue is empty</p>
              </div>
            ) : (
              <div className="grid gap-6 animate-in fade-in duration-700">
                {appointments.map((apt) => (
                  <div key={apt.id} className="bg-white border-2 border-gray-100 rounded-[36px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm hover:shadow-xl transition-all group">
                    <div className="flex flex-col mb-6 md:mb-0 space-y-2 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {apt.status.replace('_', ' ')} 
                        </span>
                        <div className="flex items-center gap-1 text-gray-400 font-bold text-[10px] uppercase">
                          <Calendar size={12} /> {new Date(apt.appointment_date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <h3 className="text-2xl font-black text-gray-900 tracking-tight">{apt.customer_name}</h3>
                      <div className="flex items-center gap-1.5 text-red-600 font-black text-sm italic">
                        <InstagramIcon /> <span>@{apt.instagram_handle}</span>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 md:gap-12 mb-6 md:mb-0">
                      <div className="text-left">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Service</p>
                        <p className="font-extrabold text-gray-800 uppercase text-sm">{apt.service_name}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Manila Time</p>
                        <div className="flex items-center gap-1.5 font-extrabold text-gray-800 text-sm">
                          <Clock size={14} className="text-gray-400" />
                          {new Date(apt.appointment_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}
                        </div>
                      </div>
                    </div>

                    {/* --- ACTION ROW WITH STRUCTURAL LAYOUT LOCKING --- */}
                    <div className="flex gap-3 items-center justify-end min-w-[260px]">
                      {/* RECEIPT EYE BUTTON */}
                      <button 
                        onClick={() => apt.proof_url && setSelectedImage(apt.proof_url)} 
                        className={`flex items-center justify-center bg-blue-50 text-blue-600 p-4 rounded-2xl hover:bg-blue-600 hover:text-white transition-all border border-transparent h-[52px] w-[52px] ${
                          apt.proof_url ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                        title="View Receipt"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {/* CONFIRM ACTION ANCHOR CONTAINER */}
                      <div className="w-[140px] flex justify-end">
                        {apt.status === 'pending_verification' ? (
                          <button 
                            onClick={() => updateStatus(apt.id, 'confirmed')} 
                            className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black shadow-lg h-[52px]"
                          >
                            <Check size={16} /> Confirm
                          </button>
                        ) : (
                          /* Maintains symmetric placeholder width if already confirmed */
                          <div className="w-[140px] h-[52px]" />
                        )}
                      </div>
                      
                      {/* DELETE ACTION BUTTON */}
                      <button 
                        onClick={() => deleteBooking(apt.id)} 
                        className="flex items-center justify-center bg-gray-50 text-gray-300 p-4 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all border border-transparent h-[52px] w-[52px]"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <GalleryUploadView />
        )}
      </div>
    </div>
  );
}
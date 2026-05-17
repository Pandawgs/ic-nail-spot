'use client';
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Upload, CheckCircle, ArrowLeft, Camera } from 'lucide-react';
import Link from 'next/link';

export default function AdminUpload() {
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
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `gallery/${fileName}`;

    // 1. Upload to Storage
    const { error: storageError } = await supabase.storage
      .from('nail-inspo')
      .upload(filePath, file);

    if (storageError) {
      alert("Storage Error: " + storageError.message);
      setUploading(false);
      return;
    }

    // 2. Get the Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('nail-inspo')
      .getPublicUrl(filePath);

    // 3. Save to a new 'gallery' table in DB
    const { error: dbError } = await supabase
      .from('gallery') // Make sure you create this table in Supabase!
      .insert([{ title, category, image_url: publicUrl }]);

    setUploading(false);
    if (!dbError) {
      alert("Aura Uploaded!");
      setPreview(null);
      setTitle('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-xl mx-auto">
        <Link href="/admin" className="flex items-center gap-2 text-gray-400 font-black text-[10px] uppercase tracking-widest mb-8 hover:text-gray-900 transition-all">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        <div className="bg-white rounded-[40px] p-10 shadow-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-red-600 rounded-2xl text-white"><Camera size={20} /></div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Add New Inspo</h1>
          </div>

          {/* PREVIEW BOX */}
          <label className="relative block w-full aspect-square bg-gray-50 border-4 border-dashed border-gray-100 rounded-[32px] overflow-hidden cursor-pointer group mb-8">
            {preview ? (
              <img src={preview} className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 group-hover:text-red-600 transition-colors">
                <Upload size={40} />
                <span className="font-black text-[10px] uppercase tracking-widest mt-4">Tap to upload photo</span>
              </div>
            )}
            <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
          </label>

          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Design Name (e.g. Chrome Aura)" 
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 font-bold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            
            <select 
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-red-600 font-bold appearance-none"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Gel Mani</option>
              <option>Nail Extension</option>
              <option>Art</option>
            </select>

            <button 
              onClick={uploadNailInspo}
              disabled={uploading}
              className={`w-full py-5 text-white font-black rounded-2xl transition-all shadow-xl uppercase tracking-widest ${uploading ? 'bg-gray-300' : 'bg-red-600 hover:bg-red-700'}`}
            >
              {uploading ? 'Uploading...' : 'Publish to Gallery'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
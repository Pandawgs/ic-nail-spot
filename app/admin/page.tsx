// app/admin/page.tsx
import { supabase } from '@/lib/supabase';

export default async function AdminDashboard() {
  const { data: appointments } = await supabase
    .from('appointments')
    .select('*, services(name)')
    .order('appointment_time', { ascending: true });

    const GallerySection = () => (
  <section className="py-8">
    <h2 className="px-6 text-xl font-bold mb-4">Latest Creations</h2>
    <div className="flex overflow-x-auto gap-4 px-6 pb-4 scrollbar-hide no-scrollbar">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex-shrink-0 w-64 h-80 bg-zinc-200 rounded-[2.5rem] overflow-hidden shadow-md">
          <img 
            src={`/nails-${i}.jpg`} 
            className="w-full h-full object-cover" 
            alt="Nail Art"
          />
        </div>
      ))}
    </div>
  </section>
);

  return (
    <div className="max-w-md mx-auto p-6 bg-zinc-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Todays Schedule</h1>
      <div className="space-y-4">
        {appointments?.map((app) => (
          <div key={app.id} className="bg-white p-4 rounded-2xl shadow-sm border">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg">{app.customer_name}</p>
                <p className="text-pink-600 font-medium text-sm">{app.services.name}</p>
              </div>
              <span className="bg-zinc-100 px-3 py-1 rounded-full text-xs font-bold uppercase">
                {app.status}
              </span>
            </div>
            <div className="mt-4 flex gap-4 text-zinc-500 text-sm">
              <span>📅 {new Date(app.appointment_time).toLocaleDateString()}</span>
              <span>⏰ {new Date(app.appointment_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <a href={`tel:${app.customer_phone}`} className="mt-4 block text-center bg-zinc-900 text-white py-2 rounded-xl text-sm font-bold">
              Call Client
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
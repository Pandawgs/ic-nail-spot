import { supabase } from '@/lib/supabase';
import BookingForm from '@/components/BookingForm';

export default async function BookingPage() {
  // Fetch services from Supabase (Server Side)
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .order('price', { ascending: true });

  return (
    <main className="bg-white min-h-screen">
      <BookingForm services={services || []} />
    </main>
  );
}
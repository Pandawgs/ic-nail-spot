import { supabase } from '@/lib/supabase';
import BookingForm from '@/components/BookingForm';

export const revalidate = 0;

interface PageProps {
  searchParams: Promise<{
    lookId?: string;
    title?: string;
    defaultLook?: string;
    imageUrl?: string; // Add typing for imageUrl
  }>;
}

export default async function BookingPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialLookName = params.defaultLook ? decodeURIComponent(params.defaultLook) : null;
  const initialInspoImage = params.imageUrl ? decodeURIComponent(params.imageUrl) : null;

  // Fetch services from Supabase
  const { data: rawServices } = await supabase
    .from('services')
    .select('id, name, duration_minutes, price')
    .order('price', { ascending: true });

  const services = (rawServices || []).map(service => ({
    ...service,
    price: typeof service.price === 'number' 
      ? new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(service.price)
      : service.price
  }));

  return (
    <main className="bg-white min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      {/* Pass both the category string and the image link down */}
      <BookingForm services={services} defaultLook={initialLookName} inspoImage={initialInspoImage} />
    </main>
  );
}
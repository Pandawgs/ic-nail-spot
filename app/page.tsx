import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900">
      {/* Navigation - Normal Web Style */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-tighter text-pink-600">IC NAIL SPOT</h1>
          <div className="hidden md:flex space-x-8 font-bold text-sm uppercase tracking-widest text-zinc-500">
            <Link href="/" className="text-zinc-900 border-b-2 border-pink-500">Home</Link>
            <Link href="/gallery" className="hover:text-pink-500 transition-colors">Gallery</Link>
            <Link href="/services" className="hover:text-pink-500 transition-colors">Services</Link>
          </div>
          <Link href="/booking" className="bg-zinc-900 text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-pink-600 transition-all">
            BOOK NOW
          </Link>
        </div>
      </nav>

      {/* Hero Section - Responsive Grid */}
      <section className="relative w-full h-[70vh] md:h-[85vh] grid md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 md:p-24 bg-zinc-50">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight">
            YOUR NAILS, <br /> OUR <span className="text-pink-500 italic">CANVAS.</span>
          </h2>
          <p className="mt-6 text-zinc-500 max-w-md text-lg">
            Experience premium artistry and care in Chiba. From Poly Gel to intricate hand-painted designs.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link href="/booking" className="bg-pink-500 text-white px-10 py-5 rounded-2xl font-bold text-center shadow-lg hover:translate-y-[-2px] transition-all">
              Schedule Appointment
            </Link>
            <Link href="/gallery" className="border-2 border-zinc-200 px-10 py-5 rounded-2xl font-bold text-center hover:bg-white transition-all">
              View Portfolio
            </Link>
          </div>
        </div>
        <div className="hidden md:block relative h-full">
          <img 
            src="https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=1000" 
            className="absolute inset-0 w-full h-full object-cover"
            alt="Nail Art Display"
          />
        </div>
      </section>

      {/* Specialty Grid - 1 col on mobile, 4 on desktop */}
      <section className="max-w-7xl mx-auto py-20 px-6">
        <h3 className="text-3xl font-bold mb-12">Our Specialties</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'Poly Gel Full Set', price: '¥8,500' },
            { name: 'SNS Dip Powder', price: '¥6,000' },
            { name: 'Gel Mani', price: '¥5,000' },
            { name: 'Hand Painted Art', price: '¥500+' }
          ].map((item) => (
            <div key={item.name} className="p-8 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 hover:shadow-xl transition-all group">
              <div className="w-12 h-12 bg-white rounded-2xl mb-6 flex items-center justify-center shadow-sm group-hover:bg-pink-500 group-hover:text-white transition-colors">
                ✨
              </div>
              <h4 className="font-bold text-xl mb-2">{item.name}</h4>
              <p className="text-pink-600 font-black">{item.price}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
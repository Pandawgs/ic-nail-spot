"use client";
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Calendar, Clock, User, CheckCircle2, ChevronLeft } from 'lucide-react';

// --- TYPES ---
interface Service {
  id: string;
  name: string;
  price: number;
  duration_minutes: number;
}

interface BookingFormProps {
  services: Service[];
}

// --- COMPONENT ---
export default function BookingForm({ services }: BookingFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [customer, setCustomer] = useState({ name: '', phone: '' });

  const TIME_SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedTime) return;
    
    setLoading(true);
    const { error } = await supabase.from('appointments').insert([{
      customer_name: customer.name,
      customer_phone: customer.phone,
      service_id: selectedService.id,
      appointment_time: `${selectedDate}T${selectedTime}:00Z`,
      total_price: selectedService.price,
      status: 'pending'
    }]);

    setLoading(false);
    if (!error) setStep(4);
    else alert("Booking failed. Please try again.");
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white text-zinc-900 shadow-2xl">
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur-md z-10 px-6 py-4 border-b flex items-center justify-between">
        {step > 1 && step < 4 ? (
          <button onClick={() => setStep(step - 1)} className="p-2 -ml-2 text-zinc-500">
            <ChevronLeft size={24} />
          </button>
        ) : <div className="w-6" />}
        <h1 className="font-bold text-lg tracking-widest text-pink-600">IC NAIL SPOT</h1>
        <div className="w-6" />
      </div>

      <div className="p-6">
        {/* STEP 1: SERVICE */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-6 italic">Select Treatment</h2>
            <div className="space-y-3">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setSelectedService(s); setStep(2); }}
                  className="w-full flex justify-between items-center p-6 rounded-[2rem] border-2 border-zinc-50 bg-zinc-50 hover:border-pink-200 transition-all active:scale-[0.96]"
                >
                  <div className="text-left">
                    <p className="font-bold text-zinc-800">{s.name}</p>
                    <p className="text-xs text-zinc-400 uppercase tracking-tighter">{s.duration_minutes} mins</p>
                  </div>
                  <p className="font-bold text-pink-600 font-mono">¥{s.price.toLocaleString()}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: TIME */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold mb-6 italic">Pick a Date & Time</h2>
            <input 
              type="date" 
              className="w-full p-4 rounded-2xl bg-zinc-100 mb-6 font-bold outline-none"
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <div className="grid grid-cols-3 gap-3">
              {TIME_SLOTS.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-4 rounded-2xl border text-sm font-bold transition-all ${
                    selectedTime === time ? 'bg-zinc-900 text-white shadow-xl' : 'bg-white border-zinc-100'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
            {selectedTime && selectedDate && (
              <button onClick={() => setStep(3)} className="w-full mt-8 bg-pink-500 text-white py-4 rounded-2xl font-bold active:scale-95 transition-transform">
                Next Step
              </button>
            )}
          </div>
        )}

        {/* STEP 3: CONFIRMATION */}
        {step === 3 && selectedService && (
          <form onSubmit={handleFinalSubmit} className="animate-in fade-in slide-in-from-right-4">
            <h2 className="text-2xl font-bold mb-6 italic">Your Info</h2>
            <div className="space-y-4">
              <input 
                type="text" required placeholder="Name"
                className="w-full p-4 rounded-2xl bg-zinc-100 outline-none"
                onChange={(e) => setCustomer({...customer, name: e.target.value})}
              />
              <input 
                type="tel" required placeholder="Phone (e.g. 080-xxxx-xxxx)"
                className="w-full p-4 rounded-2xl bg-zinc-100 outline-none"
                onChange={(e) => setCustomer({...customer, phone: e.target.value})}
              />
            </div>

            <div className="mt-8 p-6 bg-zinc-900 rounded-[2.5rem] text-white">
              <p className="text-pink-400 text-xs font-bold mb-1">BOOKING FOR</p>
              <p className="text-xl font-bold">{selectedService.name}</p>
              <p className="text-zinc-400 text-sm mt-1">{selectedDate} @ {selectedTime}</p>
              <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="text-xl text-pink-500 font-bold">¥{selectedService.price.toLocaleString()}</span>
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full mt-6 bg-pink-500 text-white py-5 rounded-2xl font-bold text-lg active:scale-95 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Confirm Now"}
            </button>
          </form>
        )}

        {/* STEP 4: DONE */}
        {step === 4 && (
          <div className="text-center py-12 animate-in zoom-in duration-500">
            <div className="flex justify-center mb-6">
              <CheckCircle2 size={80} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-bold mb-4 italic">Booking Sent!</h2>
            <p className="text-zinc-500 mb-8 px-6">Well verify your slot and contact you at {customer.phone} shortly.</p>
            <button onClick={() => window.location.href = '/'} className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold">
              Return Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
"use client";

import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { enUS } from 'date-fns/locale'; 
import { supabase } from '@/lib/supabase';
import { 
  Clock, 
  Camera, 
  X, 
  ArrowRight, 
  AlertTriangle, 
  ShieldAlert, 
  CreditCard,
  Sparkles,
  MessageCircle
} from 'lucide-react';

const TIME_SLOTS = ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"];

const InstagramIcon = ({ size = 12 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

// RIRI ANIMATED BIRD COMPONENT
const RiriBirdAvatar = () => {
  return (
    <div className="relative w-14 h-14 flex items-center justify-center filter drop-shadow-md">
      {/* Dynamic CSS Injection for unique layout animations */}
      <style>{`
        @keyframes ririFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes wingFlapLeft {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(25deg) translateY(-2px); }
        }
        @keyframes wingFlapRight {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-25deg) translateY(-2px); }
        }
        .animate-riri-float {
          animation: ririFloat 3s ease-in-out infinite;
        }
        .animate-wing-left {
          transform-origin: right center;
          animation: wingFlapLeft 0.6s ease-in-out infinite;
        }
        .animate-wing-right {
          transform-origin: left center;
          animation: wingFlapRight 0.6s ease-in-out infinite;
        }
      `}</style>

      {/* Floating Body Wrapper */}
      <div className="animate-riri-float w-full h-full relative flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Left Wing */}
          <path 
            d="M20 28C12 24 6 28 8 36C10 40 18 36 22 32" 
            className="animate-wing-left" 
            stroke="#484540" 
            strokeWidth="3" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            fill="#F4F4F5"
          />
          
          {/* Right Wing */}
          <path 
            d="M44 28C52 24 58 28 56 36C54 40 46 36 42 32" 
            className="animate-wing-right" 
            stroke="#484540" 
            strokeWidth="3" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            fill="#F4F4F5"
          />

          {/* Bird Body Head base */}
          <circle cx="32" cy="32" r="14" fill="#18181B" stroke="#484540" strokeWidth="3" />
          
          {/* Belly/Chest Accents */}
          <circle cx="32" cy="35" r="8" fill="#FFFFFF" opacity="0.15" />

          {/* Cyber/Animated Eyes */}
          <circle cx="27" cy="30" r="2.5" fill="#2DD4BF" className="animate-pulse" />
          <circle cx="37" cy="30" r="2.5" fill="#2DD4BF" className="animate-pulse" />

          {/* Cute Beak */}
          <path d="M30 34L34 34L32 39Z" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        
        {/* Sparkle Ring Ambient Ring */}
        <span className="absolute inset-0 rounded-full border border-zinc-200/40 animate-ping opacity-25 pointer-events-none" />
      </div>
    </div>
  );
};

interface Service {
  id: string | number;
  name: string;
  duration_minutes: number;
  price: string | number;
}

export default function BookingForm({ services = [] , defaultLook = null, inspoImage = null }: { services: Service[], defaultLook?: string | null, inspoImage?: string | null }) {
  // Form State
  const [selectedService, setSelectedService] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [instagram, setInstagram] = useState('');
  
  // Custom Visual Inspiration Preview State
  const [inspoPicUrl, setInspoPicUrl] = useState<string | null>(inspoImage);
  
  // Client Paper Form Additions
  const [requiresRemoval, setRequiresRemoval] = useState<boolean | null>(null);
  const [hasAllergies, setHasAllergies] = useState<boolean | null>(null);
  const [isDiabetic, setIsDiabetic] = useState<boolean | null>(null);
  const [isSilent, setIsSilent] = useState<boolean | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  // Payment Preference State
  const [paymentOption, setPaymentOption] = useState<'deposit' | 'full'>('deposit');
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [paymentPreview, setPaymentPreview] = useState<string | null>(null);

  // UI & Booking State
  const [step, setStep] = useState<'form' | 'review' | 'payment' | 'upload'>('form');
  const [isMounted, setIsMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isDayFull, setIsDayFull] = useState(false);

  // Custom Warning Modal State
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Riri Interactive Bot States
  const [isRiriOpen, setIsRiriOpen] = useState(true);
  const [showRiriPing, setShowRiriPing] = useState(false);

  useEffect(() => { 
    setIsMounted(true); 
    if (!inspoImage) {
      const timer = setTimeout(() => setShowRiriPing(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [inspoImage]);

  useEffect(() => {
    if (inspoImage) {
      setInspoPicUrl(inspoImage);
    }
  }, [inspoImage]);

  useEffect(() => {
    if (defaultLook && services.length > 0) {
      const decodedLook = decodeURIComponent(defaultLook).toLowerCase().trim();
      const matchedService = services.find(
        (service) => service.name.toLowerCase().trim() === decodedLook
      );
      if (matchedService) {
        setSelectedService(matchedService.name);
      }
    }
  }, [defaultLook, services]);

  const getSelectedServicePriceNum = () => {
    const current = services.find(s => s.name === selectedService);
    if (!current) return 0;
    if (typeof current.price === 'number') return current.price;
    const cleanStr = current.price.replace(/[^0-9.]/g, '');
    return parseFloat(cleanStr) || 0;
  };

  const getAmountToPayNow = () => {
    if (paymentOption === 'full') {
      return getSelectedServicePriceNum();
    }
    return 500; 
  };

  const getRemainingBalance = () => {
    if (paymentOption === 'full') return 0;
    const total = getSelectedServicePriceNum();
    return Math.max(0, total - 500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPaymentFile(file);
      setPaymentPreview(URL.createObjectURL(file));
    }
  };

  const convertToPhISO = (dateTarget: Date, timeSlotString: string) => {
    const y = dateTarget.getFullYear();
    const m = String(dateTarget.getMonth() + 1).padStart(2, '0');
    const d = String(dateTarget.getDate()).padStart(2, '0');
    const datePart = `${y}-${m}-${d}`;

    const [time, modifier] = timeSlotString.split(' ');
    let [hours, minutes] = time.split(':');
    if (modifier === 'PM' && hours !== '12') hours = (parseInt(hours, 10) + 12).toString();
    if (modifier === 'AM' && hours === '12') hours = '00';
    return `${datePart}T${hours.padStart(2, '0')}:${minutes}:00+08:00`;
  };

  const parseTimeToMinutes = (timeString: string) => {
    const [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  useEffect(() => {
    const fetchAndValidateDateSlots = async () => {
      if (!startDate) return;
      
      const y = startDate.getFullYear();
      const m = String(startDate.getMonth() + 1).padStart(2, '0');
      const d = String(startDate.getDate()).padStart(2, '0');
      const searchDate = `${y}-${m}-${d}`;

      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_date')
        .gte('appointment_date', `${searchDate}T00:00:00+08:00`)
        .lte('appointment_date', `${searchDate}T23:59:59+08:00`);

      if (!error && data) {
        if (data.length >= 3) {
          setIsDayFull(true);
          setSelectedTime(null); 
          setBookedSlots([]);
          setWarningMessage("This day is fully booked! We only accept 3 premium slots per day. Please select another date.");
          return;
        } else {
          setIsDayFull(false);
        }

        const strictlyTakenSlots = TIME_SLOTS.filter(slotText => {
          const expectedIsoSignature = convertToPhISO(startDate, slotText);
          return data.some(apt => {
            const dbDate = new Date(apt.appointment_date);
            const targetDate = new Date(expectedIsoSignature);
            return dbDate.getTime() === targetDate.getTime();
          });
        });

        const blockedSlotsWithOverlap = TIME_SLOTS.filter(slotText => {
          const currentSlotMinutes = parseTimeToMinutes(slotText);

          return strictlyTakenSlots.some(takenSlot => {
            const takenSlotMinutes = parseTimeToMinutes(takenSlot);
            const timeDifference = Math.abs(currentSlotMinutes - takenSlotMinutes);
            return timeDifference < 180;
          });
        });

        setBookedSlots(blockedSlotsWithOverlap);
      }
    };
    
    fetchAndValidateDateSlots();
  }, [startDate]);

  const isFormValid = !!(
    selectedService && 
    startDate && 
    selectedTime && 
    customerName.trim() && 
    instagram.trim() && 
    requiresRemoval !== null &&
    hasAllergies !== null &&
    isDiabetic !== null &&
    isSilent !== null &&
    agreedToTerms &&
    !isDayFull && 
    !bookedSlots.includes(selectedTime)
  );

  const handleFinalBooking = async () => {
    if (!paymentFile) {
      setWarningMessage("Please upload your payment screenshot!");
      return;
    }
    setLoading(true);

    try {
      if (!startDate || !selectedTime) throw new Error("Missing booking parameters.");

      const phTimeISO = convertToPhISO(startDate, selectedTime);
      const y = startDate.getFullYear();
      const m = String(startDate.getMonth() + 1).padStart(2, '0');
      const d = String(startDate.getDate()).padStart(2, '0');
      const searchDate = `${y}-${m}-${d}`;

      const { data: existingBookings } = await supabase
        .from('appointments')
        .select('appointment_date')
        .gte('appointment_date', `${searchDate}T00:00:00+08:00`)
        .lte('appointment_date', `${searchDate}T23:59:59+08:00`);

      if (existingBookings) {
        if (existingBookings.length >= 3) {
          throw new Error("This day reached its maximum limit of 3 slots just now! Please select another date.");
        }
        
        const targetSlotMinutes = parseTimeToMinutes(selectedTime);
        const hasTimeConflict = existingBookings.some(apt => {
          const dbDate = new Date(apt.appointment_date);
          const timeString = new Intl.DateTimeFormat('en-US', {
            hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila',
          }).format(dbDate).toUpperCase();
          
          const takenMinutes = parseTimeToMinutes(timeString);
          return Math.abs(targetSlotMinutes - takenMinutes) < 180;
        });

        if (hasTimeConflict) {
          throw new Error("This slot overlaps with an appointment window booked just now! Please select a different window.");
        }
      }

      const fileExt = paymentFile.name.split('.').pop();
      const fileName = `${Date.now()}-${customerName.replace(/\s/g, '_')}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(fileName, paymentFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(fileName);

      const { error } = await supabase
        .from('appointments')
        .insert([{
          customer_name: customerName,
          instagram_handle: instagram,
          service_name: selectedService,
          appointment_date: phTimeISO,
          status: 'pending_verification',
          payment_method: 'QR_PH',
          proof_url: publicUrl,
          requires_removal: requiresRemoval,
          has_allergies: hasAllergies,
          is_diabetic: isDiabetic,
          is_silent_appointment: isSilent,
          deposit_amount: getAmountToPayNow(), 
          selected_look_url: inspoPicUrl
        }]);

      if (error) throw error;
      window.location.href = '/success';
    } catch (err: any) {
      setWarningMessage(err.message || "An unexpected database exception occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative bg-white shadow-2xl rounded-[48px] p-6 md:p-12 border border-zinc-100 mt-8 max-w-5xl mx-auto font-sans text-zinc-900">
      
      {/* FLOATING COMPANION BIRD CONTROLLER (RIRI) */}
      <div className="fixed bottom-6 right-6 z-[150] flex flex-col items-end font-sans">
        {/* Dialog Chat Speech Bubble */}
        {isRiriOpen && (
          <div className="bg-white border border-zinc-100 rounded-[28px] shadow-2xl p-5 mb-3 w-[290px] text-left border-b-[6px] border-zinc-900 animate-in slide-in-from-bottom-3 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-black uppercase tracking-wider text-zinc-800">Hi there! I`m Riri.</span>
              </div>
              <button onClick={() => setIsRiriOpen(false)} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                <X size={14} />
              </button>
            </div>

            {inspoPicUrl ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-zinc-500 leading-relaxed">
                  Chirp! Your custom design inspiration looks perfect. I've linked it safely to your current workspace config below! 🪶
                </p>
                <div className="pt-1 flex justify-end">
                  <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-50 px-2 py-1 rounded">Inspo Set ✓</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-zinc-500 leading-relaxed">
                  Chirp! ✨ Do you want to select a concept setup or custom reference blueprint from our lookbook gallery page first?
                </p>
                <a 
                  href="/gallery" 
                  className="w-full py-2.5 bg-zinc-900 hover:bg-[#484540] text-white font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-sm transition-all text-center"
                >
                  <Sparkles size={11} /> Open Studio Gallery
                </a>
              </div>
            )}
          </div>
        )}

        {/* Animated Custom Bird Trigger Core */}
        <button 
          onClick={() => {
            setIsRiriOpen(!isRiriOpen);
            setShowRiriPing(false);
          }}
          type="button"
          className="relative transition-all active:scale-95 focus:outline-none"
        >
          {/* Unread Visual Alert Ring */}
          {showRiriPing && !inspoPicUrl && !isRiriOpen && (
            <span className="absolute top-1 right-1 flex h-4 w-4 z-10">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-900 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-zinc-900 items-center justify-center text-[8px] text-white font-black">!</span>
            </span>
          )}
          
          <RiriBirdAvatar />
        </button>
      </div>

      {/* GLOBAL WARNING SYSTEM */}
      {warningMessage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl border-b-[8px] border-zinc-900 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center flex flex-col items-center">
              <div className="w-14 h-14 bg-zinc-50 text-zinc-900 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle size={28} />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tight text-zinc-900 mb-2">Attention</h3>
              <p className="text-xs font-semibold text-zinc-500 leading-relaxed mb-6">{warningMessage}</p>
              <button onClick={() => setWarningMessage(null)} className="w-full py-4 bg-zinc-900 text-white font-black rounded-xl text-xs uppercase tracking-wider transition-all hover:bg-zinc-800">Got it</button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: COMPLETE CONFIRMATION MODAL LAYOUT */}
      {step === 'review' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl border-b-[8px] border-zinc-900 p-6 space-y-5 animate-in zoom-in-95 duration-200 text-left">
            <div>
              <h3 className="text-xl font-black italic uppercase tracking-tighter border-b-2 border-zinc-900 pb-1 inline-block">
                Review Details
              </h3>
            </div>

            <div className="space-y-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <div className="flex justify-between items-baseline gap-4">
                <span>Treatment</span>
                <span className="text-zinc-900 text-sm font-black normal-case text-right">{selectedService}</span>
              </div>
              <div className="flex justify-between items-baseline gap-4">
                <span>Date & Time</span>
                <span className="text-zinc-900 text-sm font-black normal-case text-right">
                  {startDate?.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} @ {selectedTime}
                </span>
              </div>
              <div className="flex justify-between items-baseline gap-4">
                <span>Client Name</span>
                <span className="text-zinc-900 text-sm font-black normal-case text-right">{customerName}</span>
              </div>
              <div className="flex justify-between items-baseline gap-4">
                <span>Instagram</span>
                <span className="text-zinc-900 text-sm font-black normal-case text-right">@{instagram.replace(/^@/, '')}</span>
              </div>
            </div>

            {inspoPicUrl && (
              <div className="bg-zinc-50 rounded-2xl p-3 flex items-center gap-3 border border-zinc-100">
                <img 
                  src={inspoPicUrl} 
                  alt="Inspiration concept blueprint" 
                  className="w-12 h-12 object-cover rounded-xl shadow-sm bg-zinc-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] uppercase font-black text-zinc-400 tracking-wider">Attached Concept Inspiration</p>
                  <p className="text-xs font-black italic uppercase text-zinc-900 truncate">
                    {selectedService ? `${selectedService} Look` : "Custom Style Look"}
                  </p>
                  <p className="text-[10px] font-medium text-zinc-500 leading-tight">
                    Nail tech will match this setup dynamically.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <h4 className="text-[9px] uppercase font-black text-zinc-400 tracking-wider">Health & Studio Preferences</h4>
              <div className="bg-zinc-50 rounded-2xl p-3.5 space-y-2 border border-zinc-100 text-[11px] font-bold text-zinc-800">
                <div className="flex items-center justify-between border-b border-zinc-200/50 pb-1.5">
                  <span className="text-zinc-400 uppercase text-[9px] tracking-wide">Product Removal</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${requiresRemoval ? 'bg-amber-50 text-amber-700' : 'bg-zinc-100 text-zinc-600'}`}>
                    {requiresRemoval ? 'Required' : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-200/50 pb-1.5">
                  <span className="text-zinc-400 uppercase text-[9px] tracking-wide">Sensitivities / Allergies</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${hasAllergies ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
                    {hasAllergies ? 'Yes (Alert)' : 'No Allergies'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-200/50 pb-1.5">
                  <span className="text-zinc-400 uppercase text-[9px] tracking-wide">Diabetic Condition</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${isDiabetic ? 'bg-red-50 text-red-600' : 'bg-zinc-100 text-zinc-600'}`}>
                    {isDiabetic ? 'Yes (Adjust Tech)' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 uppercase text-[9px] tracking-wide">Atmosphere Option</span>
                  <span className="text-zinc-700 font-black">
                    {isSilent ? '🤫 Silent Appointment' : '💬 Conversational'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <div className="flex justify-between items-baseline">
                <span>Payment Plan</span>
                <span className="text-zinc-900 font-black tracking-normal text-xs">{paymentOption === 'full' ? 'Full Advance' : 'Slot Deposit'}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span>Total Due Now</span>
                <span className="text-zinc-900 text-sm font-black">₱{getAmountToPayNow().toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span>Salon Balance</span>
                <span className="text-zinc-500 font-black">₱{getRemainingBalance().toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button onClick={() => setStep('form')} className="py-4 bg-zinc-100 text-zinc-500 hover:bg-zinc-200 font-black rounded-2xl text-[11px] uppercase transition-all">
                Edit
              </button>
              <button onClick={() => setStep('payment')} className="py-4 bg-zinc-900 text-white hover:bg-zinc-800 font-black rounded-2xl text-[11px] uppercase shadow-lg shadow-zinc-900/20 transition-all active:scale-[0.99]">
                Secure Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: QR DISPLAY */}
      {step === 'payment' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl border-t-[12px] border-zinc-900 animate-in fade-in zoom-in duration-300">
            <div className="p-8 flex flex-col items-center">
              <span className="text-xs font-black bg-zinc-100 px-3 py-1 rounded-full text-zinc-600 tracking-widest uppercase mb-4">
                {paymentOption === 'full' ? 'Full Settle Amount' : 'Slot Deposit Required'}
              </span>
              <div className="w-full aspect-square bg-zinc-50 rounded-[32px] border-[3px] border-zinc-100 overflow-hidden mb-4 flex items-center justify-center"><img src="/qr-ph1.jpg" alt="GCash QR Ph" className="w-full h-full object-cover" /></div>
              <div className="text-center mb-6"><p className="text-[11px] font-black text-zinc-400 uppercase tracking-widest">GCash Number</p><p className="text-base font-black text-zinc-800">0945 137 5959</p><p className="text-[10px] font-bold text-zinc-500">Ivy N. C.</p></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Total to Transfer</p>
              <p className="text-4xl font-black text-[#484540] italic tracking-tighter mb-6">
                ₱{getAmountToPayNow().toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <button onClick={() => setStep('upload')} className="w-full py-5 bg-zinc-900 text-white font-black rounded-2xl text-xs uppercase shadow-xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all">Next: Upload Receipt <ArrowRight size={16}/></button>
              <button onClick={() => setStep('review')} className="mt-4 text-[10px] font-black text-zinc-400 uppercase tracking-wider">Back</button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: UPLOAD */}
      {step === 'upload' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-8 text-center">
              <h3 className="text-xl font-black italic mb-2 uppercase tracking-tighter">Upload Receipt</h3>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mb-6">Screenshot of GCash Transaction</p>
              {!paymentPreview ? (
                <label className="flex flex-col items-center justify-center w-full aspect-square border-4 border-dashed border-zinc-100 rounded-[32px] cursor-pointer hover:bg-zinc-50 transition-all mb-6"><Camera size={48} className="text-zinc-200 mb-2" /><span className="text-[10px] font-black text-zinc-300 uppercase">Tap to select image</span><input type="file" className="hidden" onChange={handleFileChange} accept="image/*" /></label>
              ) : (
                <div className="relative w-full aspect-[3/4] rounded-[24px] overflow-hidden mb-6 border-2 border-zinc-100"><img src={paymentPreview} className="w-full h-full object-cover" /><button onClick={() => { setPaymentPreview(null); setPaymentFile(null); }} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full shadow-lg text-zinc-600 hover:text-zinc-900 transition-colors"><X size={20} /></button></div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setStep('payment')} className="py-4 bg-zinc-100 text-zinc-400 font-black rounded-2xl text-[11px] uppercase">Back</button>
                <button onClick={handleFinalBooking} disabled={loading || !paymentFile} className={`py-4 font-black rounded-2xl text-[11px] uppercase shadow-lg transition-all ${!paymentFile ? 'bg-zinc-200 text-zinc-400' : 'bg-zinc-900 text-white hover:bg-zinc-800'}`}>{loading ? 'Processing...' : 'Confirm Booking'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* THE MAIN INTERACTIVE BOOKING LAYOUT BASE */}
      <div className="max-w-4xl mx-auto">
        
        {/* SECTION 1: TREATMENT SELECT */}
        <h2 className="text-2xl font-black italic mb-8 border-b-4 border-zinc-900 pb-2 inline-block text-zinc-800 uppercase tracking-tighter">1. Select Treatment</h2>

        {/* INSPO PICTURE PREVIEW COMPONENT CONTAINER */}
        {inspoPicUrl && (
          <div className="mb-8 p-6 bg-zinc-50 border-2 border-zinc-100 rounded-[32px] flex items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-300 text-left relative overflow-hidden">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-zinc-200 border border-zinc-200 shrink-0 shadow-sm">
              <img src={inspoPicUrl} alt="Selected Look Inspo" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] font-black uppercase text-zinc-400 tracking-widest block mb-0.5">Attached Concept Inspiration</span>
              <h4 className="text-lg font-extrabold text-zinc-800 italic uppercase tracking-tight truncate">
                {selectedService ? `${selectedService} Look` : "Custom Style Selection"}
              </h4>
              <p className="text-xs text-zinc-500 font-medium mt-0.5">Your nail tech will automatically reference this style during your design consultation window.</p>
            </div>
            <button 
              type="button"
              onClick={() => {
                setInspoPicUrl(null);
                setSelectedService(''); 
              }}
              className="p-2 bg-white rounded-full text-zinc-400 hover:text-red-600 shadow-sm border border-zinc-100 transition-colors self-start"
              title="Remove reference look"
            >
              <X size={14} />
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {services.map((service) => {
            const isSelected = selectedService === service.name;
            return (
              <label key={service.id} className={`relative flex justify-between items-center p-6 border-2 rounded-[28px] cursor-pointer transition-all ${isSelected ? 'border-[#484540] bg-zinc-50 shadow-md' : 'border-zinc-100 bg-zinc-50/50 hover:border-[#484540]'}`}>
                <input type="radio" name="treatment-selection" className="hidden" value={service.name} checked={isSelected} onChange={(e) => setSelectedService(e.target.value)} />
                <div className="text-left">
                  <p className="font-black text-xl text-zinc-900">{service.name}</p>
                  <p className="text-[10px] text-zinc-400 font-black uppercase mt-1 tracking-widest">{service.duration_minutes} MINS</p>
                </div>
                <span className={`font-black text-2xl tracking-tighter transition-colors ${isSelected ? 'text-[#484540]' : 'text-zinc-900'}`}>₱{service.price}</span>
              </label>
            );
          })}
        </div>
        <div className="flex items-start gap-2 px-2 mb-12">
    {/* SVG Info Icon */}
    <svg 
      className="w-4 h-4 text-[#484540] shrink-0 mt-[2px]" 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth="2.5" 
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 111.084 1.085l-.284.284-1.447.723c-.456.228-.574.82-.197 1.2a2.25 2.25 0 003.079 0M12 22.5c5.66 0 10-4.34 10-10s-4.34-10-10-10-10 4.34-10 10 4.34 10 10 10z" />
    </svg>
    
    <p className="text-xs text-zinc-500 font-medium leading-relaxed">
      Please note that the final price may vary depending on your custom design requests, service complexity, or specific treatment adjustments.
    </p>
  </div>
          
        {/* SECTION 2: APPOINTMENT DETAILS */}
        <div className="bg-zinc-50/60 rounded-[40px] p-6 md:p-10 border border-zinc-200/60 mb-8">
          <h2 className="text-2xl font-black italic mb-8 text-zinc-800 uppercase tracking-tighter">2. Appointment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col text-left"><label className="text-[11px] font-black text-zinc-400 mb-3 ml-1 uppercase">Date</label>{isMounted && (<DatePicker selected={startDate} onChange={(date: Date | null) => { setStartDate(date); setSelectedTime(null); }} locale={enUS} minDate={new Date()} className="w-full p-4 border-2 border-zinc-200 rounded-[20px] outline-none font-bold focus:border-[#484540] bg-white transition-colors" dateFormat="MMMM d, yyyy" />)}</div>
            <div className="flex flex-col text-left"><label className="text-[11px] font-black text-zinc-400 mb-3 ml-1 uppercase flex items-center gap-2"><Clock size={12} /> Time Slot {isDayFull && <span className="text-zinc-600 lowercase">(fully booked)</span>}</label><div className="grid grid-cols-3 gap-2">{TIME_SLOTS.map((time) => { const isSlotTaken = bookedSlots.includes(time); const isButtonDisabled = isDayFull || isSlotTaken || !startDate; const isTimeSelected = selectedTime === time; return (<button key={time} type="button" disabled={isButtonDisabled} onClick={() => setSelectedTime(time)} className={`py-3 rounded-[16px] font-black text-[11px] border-2 transition-all ${isTimeSelected ? 'border-[#484540] bg-[#484540] text-white shadow-md' : isButtonDisabled ? 'border-zinc-100 text-zinc-300 bg-zinc-50 cursor-not-allowed line-through' : 'border-zinc-200 text-zinc-600 bg-white hover:border-[#484540] hover:text-[#484540]'}`}>{time}</button>); })}</div></div>
            <div className="flex flex-col text-left"><label className="text-[11px] font-black text-zinc-400 mb-3 ml-1 uppercase">Full Name</label><input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Complete Name" className="p-4 border-2 border-zinc-200 rounded-[20px] focus:border-[#484540] outline-none font-bold bg-white transition-colors" /></div>
            <div className="flex flex-col text-left"><label className="text-[11px] font-black text-zinc-400 mb-3 ml-1 uppercase flex items-center gap-2"><InstagramIcon /> Instagram Handle</label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-black text-sm">@</span><input type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="username" className="w-full p-4 pl-9 border-2 border-zinc-200 rounded-[20px] focus:border-[#484540] outline-none font-bold bg-white transition-colors" /></div></div>
          </div>
        </div>

        {/* SECTION 3: PAYMENT METHOD */}
        <div className="bg-zinc-50/60 rounded-[40px] p-6 md:p-10 border border-zinc-200/60 mb-8 text-left">
          <h2 className="text-2xl font-black italic mb-6 text-zinc-800 uppercase tracking-tighter flex items-center gap-2">
            <CreditCard size={22} className="text-zinc-700" /> 3. Payment Option
          </h2>
          <p className="text-xs text-zinc-400 font-medium mb-4 -mt-4">Choose whether to lock in your slot with a standard security deposit or settle the invoice in full now.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              type="button" 
              onClick={() => setPaymentOption('deposit')} 
              className={`p-5 rounded-[24px] border-2 text-left transition-all flex flex-col justify-between ${paymentOption === 'deposit' ? 'border-[#484540] bg-white shadow-md' : 'border-zinc-200 bg-zinc-50/30 hover:border-zinc-400'}`}
            >
              <div>
                <span className="text-[9px] font-black tracking-widest text-zinc-400 uppercase block mb-1">Standard Deposit</span>
                <p className="font-black text-lg text-zinc-900 uppercase italic">Pay Security Slot</p>
              </div>
              <p className="text-2xl font-black text-[#484540] mt-4">₱500.00</p>
            </button>

            <button 
              type="button" 
              disabled={!selectedService}
              onClick={() => setPaymentOption('full')} 
              className={`p-5 rounded-[24px] border-2 text-left transition-all flex flex-col justify-between ${!selectedService ? 'opacity-50 cursor-not-allowed border-zinc-100 bg-zinc-50/10' : paymentOption === 'full' ? 'border-[#484540] bg-white shadow-md' : 'border-zinc-200 bg-zinc-50/30 hover:border-zinc-400'}`}
            >
              <div>
                <span className="text-[9px] font-black tracking-widest text-zinc-400 uppercase block mb-1">Fast Track Checkout</span>
                <p className="font-black text-lg text-zinc-900 uppercase italic">Settle Full Amount</p>
              </div>
              <p className="text-2xl font-black text-zinc-900 mt-4">
                {selectedService ? `₱${getSelectedServicePriceNum().toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
              </p>
            </button>
          </div>
          {!selectedService && <p className="text-[10px] text-zinc-400 font-black uppercase tracking-wider mt-2.5 pl-1 text-center sm:text-left">* Please select a treatment above first to unlock full advance pricing options.</p>}
        </div>

        {/* SECTION 4: HEALTH DECLARATIONS */}
        <div className="bg-zinc-50/60 rounded-[40px] p-6 md:p-10 border border-zinc-200/60 mb-8 text-left">
          <h2 className="text-2xl font-black italic mb-6 text-zinc-800 uppercase tracking-tighter">4. Health & Preferences</h2>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/60 pb-4"><div><p className="font-bold text-base text-zinc-900">Gel / BIAB Product Removal</p><p className="text-xs text-zinc-400 font-medium">Do your nails currently have product that needs to be removed?</p></div><div className="flex gap-2">{[true, false].map((val) => (<button key={String(val)} type="button" onClick={() => setRequiresRemoval(val)} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase border-2 transition-all ${requiresRemoval === val ? 'border-[#484540] bg-[#484540] text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#484540]'}`}>{val ? 'Yes' : 'No'}</button>))}</div></div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/60 pb-4"><div><p className="font-bold text-base text-zinc-900">Chemical or Cosmetic Allergies</p><p className="text-xs text-zinc-400 font-medium">Do you have any known adverse reactions to cosmetics or nail prep liquids?</p></div><div className="flex gap-2">{[true, false].map((val) => (<button key={String(val)} type="button" onClick={() => setHasAllergies(val)} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase border-2 transition-all ${hasAllergies === val ? 'border-[#484540] bg-[#484540] text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#484540]'}`}>{val ? 'Yes' : 'No'}</button>))}</div></div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/60 pb-4"><div><p className="font-bold text-base text-zinc-900 flex items-center gap-2">Diabetic Patient Status {isDiabetic && <ShieldAlert size={16} className="text-zinc-500 animate-pulse" />}</p><p className="text-xs text-zinc-400 font-medium">Required for safe Russian deep cuticle treatment adjustments.</p></div><div className="flex gap-2">{[true, false].map((val) => (<button key={String(val)} type="button" onClick={() => setIsDiabetic(val)} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase border-2 transition-all ${isDiabetic === val ? 'border-[#484540] bg-[#484540] text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#484540]'}`}>{val ? 'Yes' : 'No'}</button>))}</div></div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><p className="font-bold text-base text-zinc-900">Silent Appointment Request</p><p className="text-xs text-zinc-400 font-medium">No small talk during your service. Pure quiet relaxation except for tech consultation.</p></div><div className="flex gap-2">{[true, false].map((val) => (<button key={String(val)} type="button" onClick={() => setIsSilent(val)} className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase border-2 transition-all ${isSilent === val ? 'border-[#484540] bg-[#484540] text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-[#484540]'}`}>{val ? 'Yes' : 'No'}</button>))}</div></div>
          </div>
        </div>

        {/* TERMS & ACKNOWLEDGEMENT BANNER */}
        <div className="bg-zinc-900 text-zinc-300 p-6 rounded-[32px] text-left mb-8 border border-zinc-800">
          <p className="text-[10px] font-black tracking-widest text-white uppercase mb-2">Studio Policy & Warranty</p>
          <ul className="text-xs space-y-1.5 list-disc pl-4 text-zinc-400 font-medium mb-4">
            <li>A <strong>security layout down payment</strong> or full treatment pay upfront is required to process and lock this schedule slot.</li>
            <li>A <strong>₱200 fee</strong> if client is 15 minutes late.</li>
            <li>Cancellations or last-minute rescheduling result in a completely <strong>forfeited transaction deposit value</strong>.</li>
            <li>Nail sets are strictly non-refundable once completed, but include a premium <strong>5-day service guarantee</strong>.</li>
          </ul>
          <label className="flex items-center gap-3 cursor-pointer select-none pt-2 border-t border-zinc-800">
            <input type="checkbox" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="accent-[#484540] h-4 w-4 rounded" />
            <span className="text-[11px] font-bold text-zinc-200 uppercase tracking-wide">I accept the standard studio rules & dynamic payment terms above</span>
          </label>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="button"
          disabled={!isFormValid}
          onClick={() => setStep('review')}
          className={`w-full py-5 rounded-[24px] text-xs font-black uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
            isFormValid 
              ? 'bg-zinc-900 text-white hover:bg-zinc-800 active:scale-[0.99] cursor-pointer' 
              : 'bg-zinc-100 text-zinc-300 cursor-not-allowed'
          }`}
        >
          Review Schedule Details <ArrowRight size={14} />
        </button>

      </div>
    </section>
  );
}
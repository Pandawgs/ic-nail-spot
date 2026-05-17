'use client';
import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { enUS } from 'date-fns/locale'; 
import { supabase } from '@/lib/supabase';
import { Clock, Camera, X, ArrowRight, AlertTriangle } from 'lucide-react';

const TIME_SLOTS = ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"];

const InstagramIcon = ({ size = 12 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

interface Service {
  id: string | number;
  name: string;
  duration_minutes: number;
  price: string | number;
}

export default function BookingForm({ services = [] }: { services: Service[] }) {
  // Form State
  const [selectedService, setSelectedService] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [instagram, setInstagram] = useState('');
  
  // Payment Proof State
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

  useEffect(() => { setIsMounted(true); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPaymentFile(file);
      setPaymentPreview(URL.createObjectURL(file));
    }
  };

  // Turn date object and time string ("1:00 PM") into clean local Manila ISO timestamp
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

  // Parse time into total minutes from midnight for layout checks
  const parseTimeToMinutes = (timeString: string) => {
    const [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  // Sync Booked Slots, Handle 3-Hour Overlaps, and Validate Daily 3-Appointment Cap
  useEffect(() => {
    const fetchAndValidateDateSlots = async () => {
      if (!startDate) return;
      
      const y = startDate.getFullYear();
      const m = String(startDate.getMonth() + 1).padStart(2, '0');
      const d = String(startDate.getDate()).padStart(2, '0');
      const searchDate = `${y}-${m}-${d}`;

      // Fixed RPC/ISO-8601 formatting context (+08:00 format)
      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_date')
        .filter('appointment_date', 'gte', `${searchDate}T00:00:00+08:00`)
        .filter('appointment_date', 'lte', `${searchDate}T23:59:59+08:00`);

      if (!error && data) {
        // 1. Check if the daily maximum limit of 3 slots has been hit
        if (data.length >= 3) {
          setIsDayFull(true);
          setSelectedTime(null); 
          setBookedSlots([]);
          setWarningMessage("This day is fully booked! We only accept 3 premium slots per day (3 hours per service). Please select another date.");
          return;
        } else {
          setIsDayFull(false);
        }

        // 2. Identify taken timestamps from the DB
        const strictlyTakenSlots = TIME_SLOTS.filter(slotText => {
          const expectedIsoSignature = convertToPhISO(startDate, slotText);
          return data.some(apt => {
            const dbDate = new Date(apt.appointment_date);
            const targetDate = new Date(expectedIsoSignature);
            return dbDate.getTime() === targetDate.getTime();
          });
        });

        // 3. Block conflicting time frames (Add 3 hours window check)
        const blockedSlotsWithOverlap = TIME_SLOTS.filter(slotText => {
          const currentSlotMinutes = parseTimeToMinutes(slotText);

          return strictlyTakenSlots.some(takenSlot => {
            const takenSlotMinutes = parseTimeToMinutes(takenSlot);
            const timeDifference = currentSlotMinutes - takenSlotMinutes;
            
            // Blocks the exact slot AND any subsequent slots falling within a 3-hour window
            return timeDifference >= 0 && timeDifference < 180;
          });
        });

        setBookedSlots(blockedSlotsWithOverlap);
      }
    };
    
    fetchAndValidateDateSlots();
  }, [startDate]);

  const isFormValid = selectedService && startDate && selectedTime && customerName.trim() && instagram.trim() && !isDayFull && !bookedSlots.includes(selectedTime);

  const handleFinalBooking = async () => {
    if (!paymentFile) {
      setWarningMessage("Please upload your payment screenshot!");
      return;
    }
    setLoading(true);

    try {
      if (!startDate || !selectedTime) throw new Error("Missing details");

      const phTimeISO = convertToPhISO(startDate, selectedTime);

      const y = startDate.getFullYear();
      const m = String(startDate.getMonth() + 1).padStart(2, '0');
      const d = String(startDate.getDate()).padStart(2, '0');
      const searchDate = `${y}-${m}-${d}`;

      const { data: existingBookings } = await supabase
        .from('appointments')
        .select('appointment_date')
        .filter('appointment_date', 'gte', `${searchDate}T00:00:00+08:00`)
        .filter('appointment_date', 'lte', `${searchDate}T23:59:59+08:00`);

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
          const diff = targetSlotMinutes - takenMinutes;
          return diff >= 0 && diff < 180;
        });

        if (hasTimeConflict) {
          throw new Error("This time slot overlaps with a 3-hour service block booked just now! Please select a different window.");
        }
      }

      // 1. Upload to Supabase Storage
      const fileExt = paymentFile.name.split('.').pop();
      const fileName = `${Date.now()}-${customerName.replace(/\s/g, '_')}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(fileName, paymentFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(fileName);

      // 2. Insert Database Record
      const { error } = await supabase
        .from('appointments')
        .insert([{
          customer_name: customerName,
          instagram_handle: instagram,
          service_name: selectedService,
          appointment_date: phTimeISO,
          status: 'pending_verification',
          payment_method: 'QR_PH',
          proof_url: publicUrl
        }]);

      if (error) throw error;
      window.location.href = '/success';
    } catch (err: any) {
      setWarningMessage(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative bg-white shadow-2xl rounded-[48px] p-6 md:p-12 border border-gray-50 mt-8 max-w-5xl mx-auto font-sans">
      
      {/* BRAND CUSTOM WARNING MODAL */}
      {warningMessage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl border-b-[8px] border-red-600 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center flex flex-col items-center">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle size={28} />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tight text-gray-900 mb-2">Attention</h3>
              <p className="text-xs font-semibold text-gray-500 leading-relaxed mb-6">{warningMessage}</p>
              <button 
                onClick={() => setWarningMessage(null)} 
                className="w-full py-4 bg-gray-900 text-white font-black rounded-xl text-xs uppercase tracking-wider transition-all hover:bg-gray-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: REVIEW MODAL */}
      {step === 'review' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-8">
              <h3 className="text-xl font-black italic mb-6 text-gray-900 uppercase tracking-tighter border-b-2 border-red-600 pb-2 inline-block">Review Details</h3>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Service</span>
                  <span className="font-bold text-gray-900">{selectedService}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Date</span>
                  <span className="font-bold text-gray-900">{startDate?.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Time Slot</span>
                  <span className="font-bold text-gray-900">{selectedTime}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Name</span>
                  <span className="font-bold text-gray-900">{customerName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Instagram</span>
                  <span className="font-bold text-gray-900">@{instagram}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">Price</span>
                  <span className="font-bold text-gray-900">{services.find(s => s.name === selectedService)?.price}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setStep('form')} className="py-4 bg-gray-100 text-gray-400 font-black rounded-2xl text-[11px] uppercase">Edit</button>
                <button onClick={() => setStep('payment')} className="py-4 bg-red-600 text-white font-black rounded-2xl text-[11px] uppercase shadow-lg shadow-red-100">Pay Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: PAYMENT QR MODAL */}
      {step === 'payment' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl border-t-[12px] border-blue-600 animate-in fade-in zoom-in duration-300">
            <div className="p-8 flex flex-col items-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/52/GCash_logo.svg" alt="GCash" className="h-6 mb-6" />
              <div className="w-full h-120 bg-white rounded-[32px] border-[3px] border-gray-100 overflow-hidden mb-6">
                <img src="/qr-ph1.jpg" alt="GCash QR" className="w-full h-200 object-cover scale-100" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Amount</p>
              <p className="text-4xl font-black text-gray-900 italic tracking-tighter mb-8">
                {services.find(s => s.name === selectedService)?.price}
              </p>
              <button onClick={() => setStep('upload')} className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl text-xs uppercase shadow-xl flex items-center justify-center gap-2">
                Next: Upload Proof <ArrowRight size={16}/>
              </button>
              <button onClick={() => setStep('review')} className="mt-4 text-[10px] font-black text-gray-400 uppercase">Back</button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: UPLOAD MODAL */}
      {step === 'upload' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-8 text-center">
              <h3 className="text-xl font-black italic mb-2 uppercase tracking-tighter">Upload Receipt</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-6">Screenshot of GCash Transaction</p>
              
              {!paymentPreview ? (
                <label className="flex flex-col items-center justify-center w-full aspect-square border-4 border-dashed border-gray-100 rounded-[32px] cursor-pointer hover:bg-gray-50 transition-all mb-6">
                  <Camera size={48} className="text-gray-200 mb-2" />
                  <span className="text-[10px] font-black text-gray-300 uppercase">Tap to select image</span>
                  <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                </label>
              ) : (
                <div className="relative w-full aspect-[3/4] rounded-[24px] overflow-hidden mb-6 border-2 border-gray-100">
                  <img src={paymentPreview} className="w-full h-full object-cover" />
                  <button onClick={() => setPaymentPreview(null)} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full shadow-lg text-red-600">
                    <X size={20} />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setStep('payment')} className="py-4 bg-gray-100 text-gray-400 font-black rounded-2xl text-[11px] uppercase">Back</button>
                <button 
                  onClick={handleFinalBooking} 
                  disabled={loading || !paymentFile}
                  className={`py-4 font-black rounded-2xl text-[11px] uppercase shadow-lg transition-all ${!paymentFile ? 'bg-gray-200 text-gray-400' : 'bg-red-600 text-white'}`}
                >
                  {loading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* THE MAIN FORM */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-black italic mb-8 border-b-4 border-red-600 pb-2 inline-block text-gray-800 uppercase tracking-tighter">1. Select Treatment</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {services.map((service) => (
            <label key={service.id} className={`relative flex justify-between items-center p-6 border-2 rounded-[28px] cursor-pointer transition-all ${selectedService === service.name ? 'border-red-600 bg-red-50/30' : 'border-gray-100 bg-gray-50/50'}`}>
              <input type="radio" className="hidden" value={service.name} onChange={(e) => setSelectedService(e.target.value)} />
              <div className="text-left">
                <p className="font-black text-xl text-gray-900">{service.name}</p>
                <p className="text-[10px] text-gray-400 font-black uppercase mt-1 tracking-widest">{service.duration_minutes} MINS</p>
              </div>
              <span className="font-black text-red-600 text-2xl tracking-tighter">{service.price}</span>
            </label>
          ))}
        </div>

        <div className="bg-gray-50/50 rounded-[40px] p-6 md:p-10 border border-gray-100">
          <h2 className="text-2xl font-black italic mb-8 text-gray-800 uppercase tracking-tighter">2. Appointment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col text-left">
              <label className="text-[11px] font-black text-gray-400 mb-3 ml-1 uppercase">Date</label>
              {isMounted && (
                <DatePicker
                  selected={startDate}
                  onChange={(date: Date | null) => {
                    setStartDate(date);
                    setSelectedTime(null);
                  }}
                  locale={enUS}
                  minDate={new Date()}
                  className="w-full p-4 border-2 border-gray-200 rounded-[20px] outline-none font-bold focus:border-red-600 bg-white"
                  dateFormat="MMMM d, yyyy"
                />
              )}
            </div>

            <div className="flex flex-col text-left">
              <label className="text-[11px] font-black text-gray-400 mb-3 ml-1 uppercase flex items-center gap-2">
                <Clock size={12} /> Time Slot {isDayFull && <span className="text-red-600 lowercase">(fully booked)</span>}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((time) => {
                  const isSlotTaken = bookedSlots.includes(time);
                  const isButtonDisabled = isDayFull || isSlotTaken || !startDate;
                  
                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={isButtonDisabled}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 rounded-[16px] font-black text-[11px] border-2 transition-all ${
                        selectedTime === time 
                          ? 'border-red-600 bg-red-600 text-white shadow-lg' 
                          : isButtonDisabled
                          ? 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed line-through' 
                          : 'border-gray-200 text-gray-600 bg-white hover:border-red-600'
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col text-left">
              <label className="text-[11px] font-black text-gray-400 mb-3 ml-1 uppercase">Full Name</label>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Juan Dela Cruz" className="p-4 border-2 border-gray-200 rounded-[20px] focus:border-red-600 outline-none font-bold" />
            </div>

            <div className="flex flex-col text-left">
              <label className="text-[11px] font-black text-gray-400 mb-3 ml-1 uppercase flex items-center gap-2"><InstagramIcon /> Instagram</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">@</span>
                <input type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="username" className="w-full p-4 pl-9 border-2 border-gray-200 rounded-[20px] focus:border-red-600 outline-none font-bold" />
              </div>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => isFormValid && setStep('review')} 
            disabled={!isFormValid || loading} 
            className={`w-full mt-10 py-5 text-white font-black text-xl rounded-[24px] transition-all shadow-xl uppercase tracking-[0.2em] ${isFormValid && !loading ? 'bg-red-600 hover:scale-[1.01] shadow-red-100' : 'bg-gray-300 cursor-not-allowed'}`}
          >
            Review & Pay
          </button>
        </div>
      </div>
    </section>
  );
}
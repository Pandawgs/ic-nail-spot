import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>
        </div>
        <h1 className="text-4xl font-black uppercase tracking-tighter italic">Payment Successful!</h1>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
          Your appointment is confirmed. We will reach out to you via Instagram DM shortly.
        </p>
        <Link href="/" className="block w-full py-5 bg-red-600 text-white font-black rounded-2xl hover:scale-[1.02] transition-all shadow-xl shadow-red-100">
          RETURN HOME
        </Link>
      </div>
    </div>
  );
}
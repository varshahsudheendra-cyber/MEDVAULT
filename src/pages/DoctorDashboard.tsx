import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Users, 
  Search, 
  ArrowRight,
  BriefcaseMedical,
  Mail,
  MapPin,
  ClipboardList,
  QrCode,
  Activity,
  History
} from 'lucide-react';
import QRScanner from '../components/QRScanner';
import { motion, AnimatePresence } from 'motion/react';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [showScanner, setShowScanner] = useState(false);

  if (!profile) return null;

  const handleSearch = (e?: FormEvent) => {
    e?.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const handleScan = (id: string) => {
    setShowScanner(false);
    navigate(`/doctor/patient/${id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32 px-4">
      {/* Doctor Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[48px] p-10 text-white shadow-2xl relative overflow-hidden border-b-8 border-blue-600"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-32 -mb-32" />

        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="w-24 h-24 bg-white/10 rounded-[32px] backdrop-blur-xl flex items-center justify-center border-2 border-white/20 shadow-inner">
            <BriefcaseMedical size={48} className="text-blue-400" />
          </div>
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-blue-600/20 text-blue-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-blue-500/20">
              <Activity size={12} />
              <span>Medical Professional</span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter leading-none mb-2 italic">Dr. {profile.name}</h1>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-[0.2em]">{profile.degree || 'Senior Practitioner'}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center md:justify-start gap-6 border-t border-white/5 pt-8">
          <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400 bg-white/5 px-4 py-2.5 rounded-2xl">
            <Mail size={16} className="text-blue-500" /> 
            <span>{profile.email}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400 bg-white/5 px-4 py-2.5 rounded-2xl">
            <MapPin size={16} className="text-blue-500" /> 
            <span>{profile.address?.split(',')[0] || 'Medical Center'}</span>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Patient Lookup */}
        <section className="bg-white border-2 border-slate-50 rounded-[48px] p-10 space-y-8 shadow-xl shadow-slate-200/50">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] ml-1">Access Portal</p>
            <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Patient Lookup</h3>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setShowScanner(true)}
                className="col-span-2 flex flex-col items-center justify-center gap-3 py-10 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[32px] hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all group"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <QrCode size={32} strokeWidth={2.5} />
                </div>
                <span className="text-xs font-black uppercase tracking-[0.2em]">Scan QR Code</span>
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <div className="relative flex justify-center text-[10px] items-center gap-4">
                <span className="bg-white px-4 font-black text-slate-300 uppercase tracking-widest">or search manually</span>
              </div>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter Patient Vault ID"
                  className="w-full pl-6 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-3xl outline-none focus:bg-white focus:border-blue-500 transition-all font-black uppercase tracking-widest text-xs placeholder:text-slate-300"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={!patientId.trim()}
                className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl transition-all pill-btn disabled:opacity-50 flex items-center justify-center gap-3 group"
              >
                <span>Access Vault</span>
                <ArrowRight size={18} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </section>

        {/* Quick Stats & Features */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border-2 border-slate-50 rounded-[40px] p-8 shadow-sm">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                <Users size={24} strokeWidth={2.5} />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue</p>
              <h4 className="text-xl font-black text-slate-900 italic">No Patients</h4>
            </div>
            
            <div className="bg-white border-2 border-slate-50 rounded-[40px] p-8 shadow-sm">
              <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 mb-6">
                <History size={24} strokeWidth={2.5} />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Recent</p>
              <h4 className="text-xl font-black text-slate-900 italic">None today</h4>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[48px] p-10 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
            <h3 className="text-2xl font-black tracking-tighter mb-4 italic">Next Generation Healthcare</h3>
            <p className="text-blue-100 text-sm leading-relaxed font-medium mb-6">
              Access real-time patient data with end-to-end encryption. Your medical practice, powered by MedVault.
            </p>
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-2xl w-fit">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest">Network Secure</span>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showScanner && (
          <QRScanner 
            onScan={handleScan} 
            onClose={() => setShowScanner(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

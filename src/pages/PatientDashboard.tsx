import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { 
  User, 
  Upload, 
  Clock, 
  ShieldCheck, 
  ShieldAlert,
  MapPin,
  Droplets,
  Calendar,
  Activity,
  Bell,
  ChevronRight,
  TrendingUp,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Reminder {
  id: string;
  title: string;
  time: string;
  type: 'medication' | 'appointment' | 'general';
  active: boolean;
}

export default function PatientDashboard() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [updating, setUpdating] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: '1', title: 'Morning Medication', time: '08:00 AM', type: 'medication', active: true },
    { id: '2', title: 'Vitamin C', time: '01:00 PM', type: 'medication', active: true },
  ]);

  if (!profile) return null;

  const toggleSharing = async () => {
    setUpdating(true);
    try {
      const docRef = doc(db, 'users', profile.id);
      await updateDoc(docRef, {
        sharingEnabled: !profile.sharingEnabled
      });
      await refreshProfile();
    } catch (error) {
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-8 pb-32 px-4 max-w-4xl mx-auto">
      {/* Profile Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[48px] p-10 text-white shadow-2xl relative overflow-hidden border-b-8 border-indigo-900"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <div className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-4 inline-block border border-white/10">
              Verified Patient
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-2 leading-none italic">{profile.name}</h1>
            <p className="opacity-60 text-xs font-black uppercase tracking-[0.2em]">MedVault ID: {profile.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-6xl font-black leading-none bg-white/10 w-24 h-24 rounded-[32px] flex items-center justify-center border-2 border-white/20 shadow-inner">
              {profile.bloodGroup}
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest mt-3 opacity-60">Blood Group</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 border-t border-white/10 pt-10">
          <div className="bg-white/10 rounded-3xl p-5 border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Height</p>
            <p className="text-2xl font-black italic">-- <span className="text-[10px] uppercase opacity-50">cm</span></p>
          </div>
          <div className="bg-white/10 rounded-3xl p-5 border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Weight</p>
            <p className="text-2xl font-black italic">-- <span className="text-[10px] uppercase opacity-50">kg</span></p>
          </div>
          <div className="bg-white/10 rounded-3xl p-5 border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Age</p>
            <p className="text-2xl font-black italic">{profile.age} <span className="text-[10px] uppercase opacity-50">yrs</span></p>
          </div>
          <div className="bg-white/10 rounded-3xl p-5 border border-white/10">
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Status</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-sm font-black uppercase">Good</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-8 space-y-8">
          {/* Main Actions */}
          <div className="grid grid-cols-2 gap-6">
            <button
              onClick={() => navigate('/patient/upload')}
              className="group bg-slate-900 text-white rounded-[40px] p-8 font-black text-sm flex flex-col items-center gap-4 shadow-xl hover:bg-slate-800 transition-all pill-btn border-b-4 border-slate-950"
            >
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload size={32} strokeWidth={2.5} />
              </div>
              <span className="uppercase tracking-[0.2em] text-[10px]">Upload Record</span>
            </button>
            <button
              onClick={() => navigate('/patient/timeline')}
              className="group bg-white border-4 border-slate-100 text-slate-900 rounded-[40px] p-8 font-black text-sm flex flex-col items-center gap-4 shadow-sm hover:border-blue-100 transition-all pill-btn"
            >
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock size={32} strokeWidth={2.5} className="text-blue-600" />
              </div>
              <span className="uppercase tracking-[0.2em] text-[10px]">Vault History</span>
            </button>
          </div>

          {/* Reminders Section */}
          <section className="bg-white border-2 border-slate-50 rounded-[48px] p-10 shadow-xl shadow-slate-200/50">
            <div className="flex items-center justify-between mb-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] ml-1">Daily Routine</p>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic">Reminders</h3>
              </div>
              <button className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all">
                <Plus size={24} strokeWidth={3} />
              </button>
            </div>

            <div className="space-y-4">
              {reminders.map(reminder => (
                <div key={reminder.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-[32px] border-2 border-transparent hover:border-blue-100 hover:bg-white transition-all group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <Bell size={20} strokeWidth={2.5} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">{reminder.title}</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">{reminder.time}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="md:col-span-4 space-y-8">
          {/* QR Code Section */}
          <section className="bg-white border-2 border-slate-50 rounded-[48px] p-10 text-center space-y-8 shadow-xl shadow-slate-200/50 border-b-8 border-slate-100">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Access Key</p>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter italic">Vault QR</h3>
            </div>
            
            <div className="mx-auto w-fit p-6 bg-slate-50 rounded-[40px] border-2 border-slate-100 shadow-inner">
              <div className="bg-white p-4 rounded-3xl shadow-md">
                <QRCodeSVG 
                  value={`${window.location.origin}/doctor/patient/${profile.id}`}
                  size={140}
                  level="H"
                  includeMargin={false}
                />
              </div>
            </div>
            
            <p className="text-xs text-slate-400 font-bold uppercase leading-relaxed tracking-wider">
              Grant secure access to medical records by scanning.
            </p>
          </section>

          {/* Privacy Control */}
          <section className="bg-slate-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${profile.sharingEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  <ShieldCheck size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <span className="font-black text-[10px] uppercase tracking-widest text-slate-500 block mb-1">Privacy Mode</span>
                  <span className="font-black text-sm uppercase italic">Sharing: {profile.sharingEnabled ? 'ACTIVE' : 'LOCKED'}</span>
                </div>
              </div>
              <button
                onClick={toggleSharing}
                disabled={updating}
                className={`w-14 h-8 rounded-full transition-all relative ${
                  profile.sharingEnabled ? 'bg-blue-600' : 'bg-slate-700'
                }`}
              >
                <div className={`absolute top-1 bg-white w-6 h-6 rounded-full shadow-xl transition-all ${
                  profile.sharingEnabled ? 'right-1' : 'left-1'
                }`} />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

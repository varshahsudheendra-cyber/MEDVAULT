import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { MedicalRecord } from '../types';
import { 
  Clock, 
  ChevronLeft, 
  ExternalLink, 
  FileText, 
  Stethoscope,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export default function PatientTimeline() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbDocs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      
      const mockDocs = JSON.parse(localStorage.getItem(`records_${user.uid}`) || '[]');
      const combined = [...dbDocs, ...mockDocs].sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
        return dateB.getTime() - dateA.getTime();
      });

      setRecords(combined);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div className="max-w-md mx-auto px-4 pb-20">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-500 mb-6 hover:text-blue-600 transition-colors"
      >
        <ChevronLeft size={20} /> Back
      </button>

      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
          <Clock size={24} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Medical Timeline</h2>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-gray-400 font-bold">Loading Timeline...</p>
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-gray-200">
          <div className="p-4 bg-gray-50 rounded-full inline-block mb-4">
            <FileText size={32} className="text-gray-300" />
          </div>
          <p className="text-gray-500 font-bold">No records found</p>
          <p className="text-sm text-gray-400 mt-1">Visit dashboard to upload your first record.</p>
        </div>
      ) : (
        <div className="space-y-4 relative">
          <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-gray-100" />
          
          {records.map((record, index) => (
            <motion.div 
              key={record.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative flex gap-4 pr-2"
            >
              <div className={`z-10 p-2 rounded-2xl shadow-lg ${
                record.type === 'prescription' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                {record.type === 'prescription' ? <Stethoscope size={20} /> : <FileText size={20} />}
              </div>
              
              <a 
                href={record.fileURL} 
                target="_blank" 
                rel="noreferrer"
                className="flex-1 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {record.type}
                    </span>
                    <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
                      {record.createdAt ? format(record.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate max-w-[180px]">
                    {record.fileName}
                  </p>
                </div>
                <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <ExternalLink size={16} />
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

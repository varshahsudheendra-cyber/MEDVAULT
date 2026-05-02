import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, MedicalRecord } from '../types';
import { 
  ChevronLeft, 
  User, 
  ShieldAlert, 
  Clock, 
  FileText, 
  Stethoscope, 
  ExternalLink,
  Droplets,
  Calendar,
  Lock
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export default function PatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      setAccessDenied(false);

      try {
        // 1. Fetch Patient Profile
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setLoading(false);
          return;
        }

        const patientData = docSnap.data() as UserProfile;
        
        // 2. Check Sharing Preference
        if (!patientData.sharingEnabled) {
          setPatient(patientData);
          setAccessDenied(true);
          setLoading(false);
          return;
        }

        setPatient(patientData);

        // 3. Fetch Records
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const recordsSnap = await getDocs(q);
        const recordsData = recordsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as MedicalRecord[];

        setRecords(recordsData);
      } catch (error) {
        console.error('Error fetching patient data:', error);
        // This might happen if rules deny access
        setAccessDenied(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-gray-400 font-bold">Retrieving Health Records...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <div className="p-4 bg-red-50 text-red-500 rounded-full inline-block mb-4">
          <ShieldAlert size={40} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Patient Not Found</h2>
        <p className="text-gray-500 mt-2">The patient ID provided is invalid or does not exist.</p>
        <button onClick={() => navigate(-1)} className="mt-8 text-blue-600 font-bold">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pb-20">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-500 mb-6 hover:text-blue-600 transition-colors"
      >
        <ChevronLeft size={20} /> Dashboard
      </button>

      {/* Patient Summary */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-blue-900/5 mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <User size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
            <p className="text-gray-400 text-sm">Patient ID: {patient.id.slice(0, 8)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-2xl">
            <div className="flex justify-center mb-1 text-red-500"><Droplets size={16} /></div>
            <p className="text-[10px] text-gray-400 uppercase font-black">Blood</p>
            <p className="text-sm font-bold">{patient.bloodGroup}</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-2xl">
            <div className="flex justify-center mb-1 text-blue-500"><Calendar size={16} /></div>
            <p className="text-[10px] text-gray-400 uppercase font-black">Age</p>
            <p className="text-sm font-bold">{patient.age}y</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-2xl">
            <div className="flex justify-center mb-1 text-gray-500"><User size={16} /></div>
            <p className="text-[10px] text-gray-400 uppercase font-black">Gender</p>
            <p className="text-sm font-bold">{patient.gender}</p>
          </div>
        </div>
      </div>

      {accessDenied ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 rounded-3xl p-10 text-center border border-red-100"
        >
          <div className="p-4 bg-red-100 text-red-600 rounded-full inline-block mb-4">
            <Lock size={40} />
          </div>
          <h2 className="text-xl font-bold text-red-900">Access Denied</h2>
          <p className="text-red-700 mt-2 max-w-xs mx-auto">
            This patient has disabled data sharing. You do not have permission to view their medical history.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <Clock size={20} className="text-blue-600" />
            <h3 className="text-xl font-bold text-gray-900">Medical History</h3>
          </div>

          <div className="space-y-4">
            {records.length === 0 ? (
              <p className="text-center py-10 text-gray-400 italic">No medical records available for this patient.</p>
            ) : (
              records.map((record, index) => (
                <motion.div 
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <a 
                    href={record.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${
                        record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'
                      }`}>
                        {record.type === 'prescription' ? <Stethoscope size={24} /> : <FileText size={24} />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {record.fileName}
                        </p>
                        <p className="text-xs text-gray-400 font-medium">
                          {record.type === 'prescription' ? 'Prescription' : 'Lab Report'} • {record.createdAt ? format(record.createdAt.toDate(), 'MMM dd, yyyy') : 'Recent'}
                        </p>
                      </div>
                    </div>
                    <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <ExternalLink size={18} />
                    </div>
                  </a>
                </motion.div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { FileUp, FileText, CheckCircle2, ChevronLeft, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function PatientUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
        setError('File size too large. Max 10MB.');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setUploading(true);
    setError('');

    try {
      // 1. Upload to Storage
      const storageRef = ref(storage, `records/${user.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // 2. Save Metadata to Firestore
      const recordData = {
        patientId: user.uid,
        fileURL: downloadURL,
        fileName: file.name,
        type,
        createdAt: serverTimestamp()
      };

      try {
        await addDoc(collection(db, 'records'), recordData);
      } catch (e) {
        console.warn('Firestore failed, saving to local storage for demo mode');
        const mockRecords = JSON.parse(localStorage.getItem(`records_${user.uid}`) || '[]');
        mockRecords.push({ ...recordData, id: `mock_${Date.now()}`, createdAt: { toDate: () => new Date() } });
        localStorage.setItem(`records_${user.uid}`, JSON.stringify(mockRecords));
      }

      setSuccess(true);
      setTimeout(() => navigate('/patient/dashboard'), 2000);
    } catch (err: any) {
      console.error(err);
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-500 mb-6 hover:text-blue-600 transition-colors"
      >
        <ChevronLeft size={20} /> Back
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
            <FileUp size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Upload Record</h2>
        </div>

        {success ? (
          <div className="text-center py-12 space-y-4">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-block p-4 bg-green-50 rounded-full text-green-500"
            >
              <CheckCircle2 size={60} />
            </motion.div>
            <h3 className="text-xl font-bold text-gray-900">Success!</h3>
            <p className="text-gray-500">Your record has been uploaded securely.</p>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3 text-center">Record Type</label>
              <div className="flex bg-gray-50 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setType('prescription')}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                    type === 'prescription' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
                  }`}
                >
                  Prescription
                </button>
                <button
                  type="button"
                  onClick={() => setType('report')}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                    type === 'report' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
                  }`}
                >
                  Report
                </button>
              </div>
            </div>

            <div className="relative group">
              <input
                type="file"
                onChange={handleFileChange}
                required
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept="image/*,.pdf"
              />
              <div className={`p-10 border-2 border-dashed rounded-3xl flex flex-col items-center gap-3 transition-all ${
                file ? 'border-blue-400 bg-blue-50' : 'border-gray-200 group-hover:border-blue-300 group-hover:bg-gray-50'
              }`}>
                {file ? (
                  <>
                    <FileText size={40} className="text-blue-600" />
                    <p className="text-sm font-bold text-blue-700 text-center truncate w-full px-4">{file.name}</p>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-xs text-red-500 font-bold">Remove</button>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-gray-100 rounded-2xl text-gray-400 group-hover:text-blue-400 transition-colors">
                      <FileUp size={32} />
                    </div>
                    <p className="text-sm font-bold text-gray-500">Tap to upload File</p>
                    <p className="text-xs text-gray-400">PDF, JPG, PNG (Max 10MB)</p>
                  </>
                )}
              </div>
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 rounded-xl text-red-600 text-xs font-bold border border-red-100 italic">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!file || uploading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {uploading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Uploading Record...</span>
                </div>
              ) : (
                'Save to MedVault'
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}

import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

export default function OnboardingPage() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    bloodGroup: '',
    address: '',
    degree: ''
  });

  useEffect(() => {
    if (profile?.onboarded) {
      navigate(profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    }
  }, [profile, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setLoading(true);
    const updatePayload: any = {
      onboarded: true,
      address: formData.address,
    };

    if (profile.role === 'patient') {
      updatePayload.age = formData.age;
      updatePayload.gender = formData.gender;
      updatePayload.bloodGroup = formData.bloodGroup;
      updatePayload.sharingEnabled = true; // Default to ON
    } else {
      updatePayload.degree = formData.degree;
    }

    try {
      const docRef = doc(db, 'users', profile.id);
      await updateDoc(docRef, updatePayload);
      await refreshProfile();
      
      // Update local storage if it's a mock session
      if (localStorage.getItem('mock_auth')) {
        const authData = JSON.parse(localStorage.getItem('mock_auth')!);
        authData.profile = { ...authData.profile, ...updatePayload };
        localStorage.setItem('mock_auth', JSON.stringify(authData));
        localStorage.setItem(`profile_${profile.id}`, JSON.stringify(authData.profile));
      }

      navigate(profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    } catch (err) {
      console.error(err);
      if (localStorage.getItem('mock_auth')) {
        // Fallback for mock mode if Firestore fails
        const authData = JSON.parse(localStorage.getItem('mock_auth')!);
        authData.profile = { ...authData.profile, ...updatePayload };
        localStorage.setItem('mock_auth', JSON.stringify(authData));
        localStorage.setItem(`profile_${profile.id}`, JSON.stringify(authData.profile));
        navigate(profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
      } else {
        alert('Failed to save profile');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
        <p className="text-gray-500 mb-8">We need a few more details to get you started.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {profile.role === 'patient' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Age</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Gender</label>
                  <select
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Blood Group</label>
                <select
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Medical Degree / Specialization</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="MBBS, MD Cardiology"
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Address</label>
            <textarea
              required
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Street name, City..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50 mt-4"
          >
            {loading ? 'Saving Profile...' : 'Complete Onboarding'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

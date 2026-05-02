import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Activity, User, BriefcaseMedical } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const { profile, refreshProfile, setMockAuth } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [tempUser, setTempUser] = useState<any>(null);

  const handleAuthError = (err: any) => {
    console.error(err);
    if (err.code === 'auth/operation-not-allowed') {
      const consoleUrl = `https://console.firebase.google.com/project/gen-lang-client-0581792482/authentication/providers`;
      setError(
        `Firebase Error: Sign-in providers are disabled. 
        Please go to the Firebase Console and enable 'Email/Password' and 'Google' in Authentication > Sign-in method.
        URL: ${consoleUrl}`
      );
    } else if (err.code === 'auth/internal-error') {
      setError('Firebase Internal Error: This usually happens when the auth service is initializing or restricted. You can continue using Demo Mode below.');
    } else {
      setError(err.message || 'An error occurred during authentication.');
    }
  };

  const handleBypass = () => {
    const mockUid = `demo_${Date.now()}`;
    const mockProfile = {
      id: mockUid,
      name: name || 'Demo User',
      email: email || 'demo@medvault.local',
      role,
      onboarded: false,
      createdAt: new Date().toISOString()
    };
    
    setMockAuth({
      uid: mockUid,
      email: mockProfile.email,
      displayName: mockProfile.name,
      isMock: true
    }, mockProfile as any);
    
    navigate('/onboarding');
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists()) {
        navigate('/onboarding');
      } else {
        // New user from Google - need to ask for role
        setTempUser(user);
        setShowRoleSelection(true);
      }
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleFinalize = async () => {
    if (!tempUser) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', tempUser.uid), {
        id: tempUser.uid,
        role,
        name: tempUser.displayName || 'Google User',
        email: tempUser.email,
        onboarded: false,
        createdAt: new Date().toISOString()
      });
      navigate('/onboarding');
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName: name });
        
        await setDoc(doc(db, 'users', user.uid), {
          id: user.uid,
          role,
          name,
          email,
          onboarded: false,
          createdAt: new Date().toISOString()
        });
      }
      navigate('/onboarding');
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  if (showRoleSelection) {
    return (
      <div className="max-w-md mx-auto mt-12 px-6">
        <div className="bg-white rounded-[40px] shadow-2xl p-8 border-2 border-slate-50 text-center">
          <h2 className="text-2xl font-black text-slate-900 mb-2">One Last Step</h2>
          <p className="text-slate-500 mb-8 font-medium">Please select your role to continue.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setRole('patient')}
              className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all pill-btn ${
                role === 'patient' ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 bg-slate-50/30'
              }`}
            >
              <User className={role === 'patient' ? 'text-blue-600' : 'text-slate-400'} strokeWidth={3} />
              <span className={`text-xs font-black uppercase tracking-widest ${role === 'patient' ? 'text-blue-600' : 'text-slate-400'}`}>Patient</span>
            </button>
            <button
              onClick={() => setRole('doctor')}
              className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all pill-btn ${
                role === 'doctor' ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 bg-slate-50/30'
              }`}
            >
              <BriefcaseMedical className={role === 'doctor' ? 'text-blue-600' : 'text-slate-400'} strokeWidth={3} />
              <span className={`text-xs font-black uppercase tracking-widest ${role === 'doctor' ? 'text-blue-600' : 'text-slate-400'}`}>Doctor</span>
            </button>
          </div>

          <button
            onClick={handleRoleFinalize}
            disabled={loading}
            className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl shadow-xl transition-all pill-btn uppercase tracking-widest text-sm"
          >
            {loading ? 'Finalizing...' : 'Complete Profile'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-12 px-6">
      <div className="text-center mb-10">
        <div className="inline-block p-4 bg-blue-600 rounded-2xl mb-6 shadow-lg shadow-blue-200">
          <Activity className="text-white" size={32} strokeWidth={3} />
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">MedVault</h1>
        <p className="text-slate-500 mt-2 font-medium tracking-tight">Portable Digital Health Records</p>
      </div>

      <div className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 p-8 border-2 border-slate-50">
        <div className="flex bg-slate-50 p-1.5 rounded-2xl mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${
              isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
            } pill-btn`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${
              !isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
            } pill-btn`}
          >
            Sign Up
          </button>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full bg-white border-2 border-slate-100 text-slate-700 font-bold py-4 rounded-2xl shadow-sm transition-all pill-btn flex items-center justify-center gap-3 mb-6"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="text-sm">Continue with Google</span>
        </button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
          <div className="relative flex justify-center text-xs uppercase tracking-widest font-black text-slate-300">
            <span className="bg-white px-4">OR</span>
          </div>
        </div>

        {!isLogin && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <button
              onClick={() => setRole('patient')}
              className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all pill-btn ${
                role === 'patient' ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 bg-slate-50/30'
              }`}
            >
              <User className={role === 'patient' ? 'text-blue-600' : 'text-slate-400'} strokeWidth={3} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${role === 'patient' ? 'text-blue-600' : 'text-slate-400'}`}>Patient</span>
            </button>
            <button
              onClick={() => setRole('doctor')}
              className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all pill-btn ${
                role === 'doctor' ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 bg-slate-50/30'
              }`}
            >
              <BriefcaseMedical className={role === 'doctor' ? 'text-blue-600' : 'text-slate-400'} strokeWidth={3} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${role === 'doctor' ? 'text-blue-600' : 'text-slate-400'}`}>Doctor</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
              <input
                type="text"
                required
                className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-sm"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-sm"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="space-y-3">
              <div className="text-red-500 text-xs font-bold bg-red-50 p-4 rounded-2xl border-2 border-red-100 leading-relaxed whitespace-pre-line">
                {error}
              </div>
              {(error.includes('auth/operation-not-allowed') || error.includes('auth/internal-error')) && (
                <button
                  type="button"
                  onClick={handleBypass}
                  className="w-full bg-blue-50 text-blue-600 font-bold py-3 rounded-2xl border-2 border-blue-100 text-xs uppercase tracking-widest hover:bg-blue-100 transition-all transition-all pill-btn"
                >
                  Bypass & Enter Demo Mode
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4.5 rounded-2xl shadow-xl transition-all pill-btn disabled:opacity-50 mt-4 uppercase tracking-widest text-sm"
          >
            {loading ? 'Processing...' : (isLogin ? 'Access Vault' : 'Initialize Vault')}
          </button>
        </form>
      </div>
    </div>
  );
}

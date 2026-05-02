import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | MockUser | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  setMockAuth: (user: MockUser, profile: UserProfile) => void;
}

interface MockUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  isMock: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | MockUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      // Check local storage first for mock profile
      const localProfile = localStorage.getItem(`profile_${uid}`);
      if (localProfile) {
        setProfile(JSON.parse(localProfile));
        return;
      }

      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    }
  };

  useEffect(() => {
    // Check if there's a saved mock session
    const savedMockAuth = localStorage.getItem('mock_auth');
    if (savedMockAuth) {
      const { user: mUser, profile: mProfile } = JSON.parse(savedMockAuth);
      setUser(mUser);
      setProfile(mProfile);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        await fetchProfile(user.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid);
    }
  };

  const setMockAuth = (mUser: MockUser, mProfile: UserProfile) => {
    setUser(mUser);
    setProfile(mProfile);
    localStorage.setItem('mock_auth', JSON.stringify({ user: mUser, profile: mProfile }));
    localStorage.setItem(`profile_${mUser.uid}`, JSON.stringify(mProfile));
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile, setMockAuth }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

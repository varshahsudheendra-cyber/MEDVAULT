export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  onboarded: boolean;
  sharingEnabled?: boolean;
  age?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  createdAt: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any; // Firestore Timestamp
}

export interface User {
  id: number;
  username: string;
  role: 'Farmer' | 'Veterinarian' | 'Regulator' | 'Admin';
  loggedInAt?: string;
}

export interface Animal {
  id?: number;
  aId: string;
  species: string;
  breed?: string;
  age?: string;
  vaccination?: string;
  notes?: string;
  createdAt?: string;
}

export interface Treatment {
  id?: number;
  animalId: string;
  drugName: string;
  dose: string;
  frequency: string;
  reason: string;
  date: string;
  createdAt?: string;
}

export interface Alert {
  id: number;
  type: 'withdrawal' | 'mrl' | 'info';
  severity: 'high' | 'medium' | 'low';
  message: string;
  date: string;
}

export interface DashboardStats {
  totalAnimals: number;
  totalTreatments: number;
  activeAlerts: number;
  mrlViolations: number;
}

export interface LoginRequest {
  username: string;
  password: string;
  role: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export type UserRole = 'Farmer' | 'Veterinarian' | 'Regulator' | 'Admin';

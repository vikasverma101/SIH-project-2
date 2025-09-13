import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  LoginRequest, 
  LoginResponse, 
  ApiResponse, 
  Animal, 
  Treatment, 
  Alert, 
  DashboardStats 
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem('dfmp:token');
    if (this.token) {
      this.setAuthHeader(this.token);
    }

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.handleUnauthorized();
        }
        return Promise.reject(error);
      }
    );
  }

  private setAuthHeader(token: string) {
    this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  private handleUnauthorized() {
    this.token = null;
    localStorage.removeItem('dfmp:token');
    localStorage.removeItem('dfmp:user');
    window.location.href = '/login';
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('dfmp:token', token);
      this.setAuthHeader(token);
    } else {
      localStorage.removeItem('dfmp:token');
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  // Authentication
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      // For demo purposes, simulate successful login
      const demoUsers = {
        'admin': { password: 'admin123', role: 'Admin' },
        'farmer': { password: 'farmer123', role: 'Farmer' },
        'vet': { password: 'vet123', role: 'Veterinarian' },
        'regulator': { password: 'reg123', role: 'Regulator' },
        'demo': { password: 'demo123', role: credentials.role || 'Farmer' }
      };

      const user = demoUsers[credentials.username as keyof typeof demoUsers];
      
      if (user && user.password === credentials.password) {
        const token = 'demo-token-' + Date.now();
        const userData = {
          id: 1,
          username: credentials.username,
          role: user.role as any,
          loggedInAt: new Date().toISOString()
        };
        
        this.setToken(token);
        return {
          success: true,
          token,
          user: userData
        };
      } else {
        throw new Error('Invalid username or password');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  async logout(): Promise<void> {
    try {
      // For demo purposes, just clear local data
      this.setToken(null);
      localStorage.removeItem('dfmp:user');
    } catch (error) {
      console.warn('Logout failed:', error);
    }
  }

  // Animals
  async getAnimals(): Promise<Animal[]> {
    try {
      const response: AxiosResponse<ApiResponse<Animal[]>> = await this.api.get('/animals');
      return response.data.data || [];
    } catch (error) {
      console.warn('Failed to load animals from API, using fallback');
      return this.getFallbackAnimals();
    }
  }

  async addAnimal(animal: Omit<Animal, 'id' | 'createdAt'>): Promise<Animal> {
    try {
      const response: AxiosResponse<ApiResponse<Animal>> = await this.api.post('/animals', animal);
      return response.data.data!;
    } catch (error) {
      console.warn('Failed to save animal to API, using fallback');
      return this.addFallbackAnimal(animal);
    }
  }

  // Treatments
  async getTreatments(): Promise<Treatment[]> {
    try {
      const response: AxiosResponse<ApiResponse<Treatment[]>> = await this.api.get('/treatments');
      return response.data.data || [];
    } catch (error) {
      console.warn('Failed to load treatments from API, using fallback');
      return this.getFallbackTreatments();
    }
  }

  async addTreatment(treatment: Omit<Treatment, 'id' | 'createdAt'>): Promise<Treatment> {
    try {
      const response: AxiosResponse<ApiResponse<Treatment>> = await this.api.post('/treatments', treatment);
      return response.data.data!;
    } catch (error) {
      console.warn('Failed to save treatment to API, using fallback');
      return this.addFallbackTreatment(treatment);
    }
  }

  // Alerts
  async getAlerts(): Promise<Alert[]> {
    try {
      const response: AxiosResponse<ApiResponse<Alert[]>> = await this.api.get('/alerts');
      return response.data.data || [];
    } catch (error) {
      console.warn('Failed to load alerts from API, using fallback');
      return this.getFallbackAlerts();
    }
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response: AxiosResponse<ApiResponse<DashboardStats>> = await this.api.get('/dashboard/stats');
      return response.data.data!;
    } catch (error) {
      console.warn('Failed to load dashboard stats from API, using fallback');
      return this.getFallbackStats();
    }
  }

  // Fallback methods (localStorage)
  private getFallbackAnimals(): Animal[] {
    try {
      const stored = JSON.parse(localStorage.getItem('dfmp:animals') || '[]');
      if (stored.length > 0) return stored;
    } catch {
      // Fall through to default animals
    }
    
    return [
      {
        id: 1,
        aId: 'COW-101',
        species: 'Cattle',
        breed: 'Holstein',
        age: '3 years',
        vaccination: 'FMD up-to-date',
        notes: 'Healthy, good milk production',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        aId: 'COW-102',
        species: 'Cattle',
        breed: 'Jersey',
        age: '2 years',
        vaccination: 'FMD up-to-date',
        notes: 'Recently treated for mastitis',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 3,
        aId: 'COW-103',
        species: 'Cattle',
        breed: 'Holstein',
        age: '4 years',
        vaccination: 'FMD up-to-date',
        notes: 'Pregnant, due in 2 months',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  private addFallbackAnimal(animal: Omit<Animal, 'id' | 'createdAt'>): Animal {
    const animals = this.getFallbackAnimals();
    const newAnimal: Animal = {
      ...animal,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    animals.unshift(newAnimal);
    localStorage.setItem('dfmp:animals', JSON.stringify(animals));
    return newAnimal;
  }

  private getFallbackTreatments(): Treatment[] {
    try {
      const stored = JSON.parse(localStorage.getItem('dfmp:treatments') || '[]');
      if (stored.length > 0) return stored;
    } catch {
      // Fall through to default treatments
    }
    
    return [
      {
        id: 1,
        animalId: 'COW-101',
        drugName: 'Oxytetracycline',
        dose: '10 mg/kg',
        frequency: 'Once daily',
        reason: 'Treatment for respiratory infection',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        animalId: 'COW-102',
        drugName: 'Penicillin',
        dose: '5 mg/kg',
        frequency: 'Twice daily',
        reason: 'Mastitis treatment',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  private addFallbackTreatment(treatment: Omit<Treatment, 'id' | 'createdAt'>): Treatment {
    const treatments = this.getFallbackTreatments();
    const newTreatment: Treatment = {
      ...treatment,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    treatments.unshift(newTreatment);
    localStorage.setItem('dfmp:treatments', JSON.stringify(treatments));
    return newTreatment;
  }

  private getFallbackAlerts(): Alert[] {
    try {
      const stored = JSON.parse(localStorage.getItem('dfmp:alerts') || '[]');
      if (stored.length > 0) return stored;
    } catch {
      // Fall through to default alerts
    }
    
    return [
      {
        id: 1,
        type: 'withdrawal',
        severity: 'high',
        message: '⚠ Withdrawal period not complete for Animal COW-101',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        type: 'mrl',
        severity: 'medium',
        message: '⚠ MRL exceeded in last lab test for Animal COW-102',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 3,
        type: 'info',
        severity: 'low',
        message: 'ℹ️ Regular health check due for Animal COW-103',
        date: new Date().toISOString(),
      },
    ];
  }

  private getFallbackStats(): DashboardStats {
    const animals = this.getFallbackAnimals();
    const treatments = this.getFallbackTreatments();
    const alerts = this.getFallbackAlerts();

    return {
      totalAnimals: animals.length,
      totalTreatments: treatments.length,
      activeAlerts: alerts.length,
      mrlViolations: alerts.filter(a => a.type === 'mrl').length,
    };
  }
}

export const apiService = new ApiService();

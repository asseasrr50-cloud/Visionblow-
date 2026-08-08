import { AppState, Category, PricingPlan, PromptItem, User, SiteSettings } from '../types';
import { INITIAL_CATEGORIES, INITIAL_PRICING_PLANS, INITIAL_PROMPTS, INITIAL_SETTINGS } from '../data/initialData';

const STORAGE_KEY = 'visionblow_app_state_v1';
const USER_KEY = 'visionblow_current_user_v1';
const SYNC_CHANNEL = 'visionblow_realtime_channel';

// Default Seed Admin user
export const SEED_ADMIN: User = {
  id: 'admin-001',
  name: 'Vision Blow Admin',
  email: 'abdunazarabdunazarov04@gmail.com',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

// Initial state creator
function getInitialState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.prompts && parsed.categories) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load local storage state:', e);
  }

  const defaultState: AppState = {
    prompts: INITIAL_PROMPTS,
    categories: INITIAL_CATEGORIES,
    pricingPlans: INITIAL_PRICING_PLANS,
    settings: INITIAL_SETTINGS,
    users: [SEED_ADMIN],
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
  } catch (e) {
    console.error('Failed to save initial state:', e);
  }

  return defaultState;
}

class Store {
  private state: AppState;
  private currentUser: User | null = null;
  private listeners: Set<() => void> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;

  constructor() {
    this.state = getInitialState();
    this.loadUser();

    // Setup cross-tab real-time communication
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(SYNC_CHANNEL);
        this.broadcastChannel.onmessage = (event) => {
          if (event.data === 'SYNC_STATE') {
            this.reloadFromStorage();
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported:', e);
      }
    }

    // Window storage event fallback
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          this.reloadFromStorage();
        }
      });
    }
  }

  private loadUser() {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser);
      } else {
        // Default to guest (null)
        this.currentUser = null;
      }
    } catch (e) {
      this.currentUser = null;
    }
  }

  public reloadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        this.state = JSON.parse(saved);
        this.notifyListeners();
      }
    } catch (e) {
      console.error('Error reloading state:', e);
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      this.notifyListeners();
      
      // Broadcast real-time sync event to all tabs
      if (this.broadcastChannel) {
        this.broadcastChannel.postMessage('SYNC_STATE');
      }
    } catch (e) {
      console.error('Failed to save state:', e);
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener());
  }

  // Getters
  public getState(): AppState {
    return this.state;
  }

  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  // User Actions
  public login(email: string, pass: string): { success: boolean; user?: User; message?: string } {
    const cleanEmail = email.trim().toLowerCase();
    
    // Check for hardcoded seed admin credential check
    if (cleanEmail === 'abdunazarabdunazarov04@gmail.com' && pass === 'blue#Blink84') {
      const adminUser: User = {
        ...SEED_ADMIN,
        email: cleanEmail,
      };
      this.currentUser = adminUser;
      localStorage.setItem(USER_KEY, JSON.stringify(adminUser));
      this.notifyListeners();
      return { success: true, user: adminUser };
    }

    // Check existing users in state
    const found = this.state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (found) {
      this.currentUser = found;
      localStorage.setItem(USER_KEY, JSON.stringify(found));
      this.notifyListeners();
      return { success: true, user: found };
    }

    // Create new free user if not found
    const newUser: User = {
      id: 'usr-' + Date.now(),
      name: email.split('@')[0],
      email: cleanEmail,
      role: 'free',
      createdAt: new Date().toISOString(),
    };
    
    this.state.users.push(newUser);
    this.currentUser = newUser;
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    this.saveState();
    return { success: true, user: newUser };
  }

  public register(name: string, email: string, role: 'free' | 'premium' = 'free'): User {
    const cleanEmail = email.trim().toLowerCase();
    
    if (cleanEmail === 'abdunazarabdunazarov04@gmail.com') {
      return this.login(cleanEmail, 'blue#Blink84').user!;
    }

    const newUser: User = {
      id: 'usr-' + Date.now(),
      name,
      email: cleanEmail,
      role,
      createdAt: new Date().toISOString(),
    };

    this.state.users.push(newUser);
    this.currentUser = newUser;
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    this.saveState();
    return newUser;
  }

  public logout() {
    this.currentUser = null;
    localStorage.removeItem(USER_KEY);
    this.notifyListeners();
  }

  public updateUserRole(userId: string, role: 'free' | 'premium' | 'admin') {
    this.state.users = this.state.users.map((u) =>
      u.id === userId ? { ...u, role } : u
    );
    if (this.currentUser && this.currentUser.id === userId) {
      this.currentUser.role = role;
      localStorage.setItem(USER_KEY, JSON.stringify(this.currentUser));
    }
    this.saveState();
  }

  // Prompt CRUD
  public addPrompt(promptData: Omit<PromptItem, 'id' | 'createdAt' | 'copiesCount'>) {
    const newPrompt: PromptItem = {
      ...promptData,
      id: 'p-' + Date.now(),
      createdAt: new Date().toISOString(),
      copiesCount: 0,
    };
    this.state.prompts.unshift(newPrompt);
    this.saveState();
    return newPrompt;
  }

  public updatePrompt(id: string, updates: Partial<PromptItem>) {
    this.state.prompts = this.state.prompts.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    );
    this.saveState();
  }

  public deletePrompt(id: string) {
    this.state.prompts = this.state.prompts.filter((p) => p.id !== id);
    this.saveState();
  }

  public incrementCopyCount(id: string) {
    this.state.prompts = this.state.prompts.map((p) =>
      p.id === id ? { ...p, copiesCount: p.copiesCount + 1 } : p
    );
    this.saveState();
  }

  // Category CRUD
  public addCategory(catData: Omit<Category, 'id'>) {
    const newCat: Category = {
      ...catData,
      id: 'cat-' + Date.now(),
    };
    this.state.categories.push(newCat);
    this.saveState();
    return newCat;
  }

  public updateCategory(id: string, updates: Partial<Category>) {
    this.state.categories = this.state.categories.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );
    this.saveState();
  }

  public deleteCategory(id: string) {
    this.state.categories = this.state.categories.filter((c) => c.id !== id);
    this.saveState();
  }

  // Settings & Pricing
  public updateSettings(updates: Partial<SiteSettings>) {
    this.state.settings = { ...this.state.settings, ...updates };
    // Update all pricing plans telegramUrl if telegramAdminUrl changed
    if (updates.telegramAdminUrl) {
      this.state.pricingPlans = this.state.pricingPlans.map((p) => ({
        ...p,
        telegramUrl: updates.telegramAdminUrl!,
      }));
    }
    this.saveState();
  }

  public updatePricingPlan(id: string, updates: Partial<PricingPlan>) {
    this.state.pricingPlans = this.state.pricingPlans.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    );
    this.saveState();
  }
}

export const store = new Store();

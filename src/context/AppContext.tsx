import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Product, 
  WeatherCondition, 
  PriceRecommendation, 
  SpecialOffer, 
  PriceHistoryItem, 
  AppNotification, 
  CompetitorPrice 
} from '../types';
import { storageService } from '../services/storageService';
import { calculatePricingRecommendation } from '../services/pricingEngine';
import { MOCK_COMPETITORS_MAP } from '../data/sampleData';
import { api } from '../services/api';

export type AppView = 
  | 'landing' 
  | 'auth' 
  | 'dashboard' 
  | 'pricing' 
  | 'simulator'
  | 'model-performance'
  | 'competitors' 
  | 'offers' 
  | 'profit-loss' 
  | 'products' 
  | 'history';

export interface UserProfile {
  id?: string | number;
  name: string;
  storeName: string;
  email: string;
  city: string;
  role?: string;
  token?: string;
}

export interface RegisterInput {
  name: string;
  storeName: string;
  email: string;
  password: string;
  city?: string;
}

export interface AnalysisOverrides {
  currentPrice?: number;
  costPrice?: number;
  stock?: number;
}

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface AppContextType {
  user: UserProfile | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (data: RegisterInput, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  products: Product[];
  selectedProduct: Product | undefined;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  weather: WeatherCondition;
  setWeather: React.Dispatch<React.SetStateAction<WeatherCondition>>;
  updateWeather: (updates: Partial<WeatherCondition>) => void;
  activeRecommendation: PriceRecommendation | null;
  runAnalysis: (productId?: string, overrides?: AnalysisOverrides) => PriceRecommendation | null;
  approveRecommendation: (rec: PriceRecommendation) => void;
  keepCurrentPrice: (rec: PriceRecommendation) => void;
  addProduct: (product: Omit<Product, 'id' | 'lastUpdated'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  specialOffers: SpecialOffer[];
  toggleOffer: (id: string) => void;
  priceHistory: PriceHistoryItem[];
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  isNotificationDrawerOpen: boolean;
  setIsNotificationDrawerOpen: (open: boolean) => void;
  toasts: ToastInfo[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
  getCompetitorsForProduct: (productId: string) => CompetitorPrice[];
}

const USER_STORAGE_KEY = 'pricepilot_user';

function loadSavedUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY) || sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    // Reject legacy auto-login/fake demo sessions that lack a real signed token
    if (!parsed || !parsed.email || !parsed.token) {
      localStorage.removeItem(USER_STORAGE_KEY);
      sessionStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

function persistUser(profile: UserProfile, rememberMe: boolean) {
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
  const store = rememberMe ? localStorage : sessionStorage;
  store.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
}

function clearStoredUser() {
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => loadSavedUser());
  const [currentView, setCurrentView] = useState<AppView>(() => (loadSavedUser() ? 'dashboard' : 'auth'));
  const [products, setProducts] = useState<Product[]>(() => storageService.getProducts());
  const [selectedProductId, setSelectedProductId] = useState<string>(() => {
    const initial = storageService.getProducts();
    return initial[0]?.id || 'prod-1';
  });

  const [weather, setWeather] = useState<WeatherCondition>({
    temperature: 34,
    rain: 'No',
    festival: true,
    festivalName: 'Ganesh Chaturthi Festive Rush'
  });

  const [specialOffers, setSpecialOffers] = useState<SpecialOffer[]>(() => storageService.getOffers());
  const [priceHistory, setPriceHistory] = useState<PriceHistoryItem[]>(() => storageService.getHistory());
  const [notifications, setNotifications] = useState<AppNotification[]>(() => storageService.getNotifications());
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const selectedProduct = products.find(p => p.id === selectedProductId) || products[0];

  // Validate stored auth token against backend on initial mount
  useEffect(() => {
    const saved = loadSavedUser();
    if (!saved?.token) return;
    api.getCurrentUser(saved.token).then(result => {
      if (!result.valid) {
        clearStoredUser();
        setUser(null);
        setCurrentView('auth');
        showToast('Your session expired. Please sign in again.', 'info');
      } else if (result.user) {
        setUser(result.user);
      }
    });
  }, []);

  const getCompetitorsForProduct = (productId: string): CompetitorPrice[] => {
    if (MOCK_COMPETITORS_MAP[productId]) {
      return MOCK_COMPETITORS_MAP[productId];
    }
    const currentP = products.find(p => p.id === productId)?.currentPrice || 50;
    return [
      { id: 'c1', sellerName: 'Shop A (QuickMart)', price: Math.round(currentP * 1.05), difference: -Math.round(currentP * 0.05), distance: '150m away', rating: 4.5, lastChecked: '10 mins ago' },
      { id: 'c2', sellerName: 'Shop B (SuperBazaar)', price: Math.round(currentP * 0.98), difference: Math.round(currentP * 0.02), distance: '400m away', rating: 4.3, lastChecked: '45 mins ago' },
      { id: 'c3', sellerName: 'Shop C (Corner Kirana)', price: currentP, difference: 0, distance: '600m away', rating: 4.6, lastChecked: '1 hour ago' },
    ];
  };

  const [activeRecommendation, setActiveRecommendation] = useState<PriceRecommendation | null>(() => {
    const initialProduct = products[0];
    if (!initialProduct) return null;
    return calculatePricingRecommendation({
      product: initialProduct,
      weather: { temperature: 34, rain: 'No', festival: true },
      competitors: MOCK_COMPETITORS_MAP[initialProduct.id] || []
    });
  });

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const login = async (email: string, password: string, rememberMe = true) => {
    const userRes = await api.login(email, password);
    setUser(userRes);
    persistUser(userRes, rememberMe);
    setCurrentView('dashboard');
    showToast(`Welcome back, ${userRes.name}!`);
  };

  const register = async (data: RegisterInput, rememberMe = true) => {
    const userRes = await api.register(data);
    setUser(userRes);
    persistUser(userRes, rememberMe);
    setCurrentView('dashboard');
    showToast(`Account created! Welcome, ${userRes.name}!`);
  };

  const logout = () => {
    setUser(null);
    clearStoredUser();
    setCurrentView('auth');
    showToast('Logged out successfully', 'info');
  };

  const updateWeather = (updates: Partial<WeatherCondition>) => {
    setWeather(prev => {
      const next = { ...prev, ...updates };
      if (selectedProduct) {
        const comps = getCompetitorsForProduct(selectedProduct.id);
        const newRec = calculatePricingRecommendation({
          product: selectedProduct,
          weather: next,
          competitors: comps
        });
        setActiveRecommendation(newRec);
      }
      return next;
    });
  };

  const runAnalysis = (prodId?: string, overrides?: AnalysisOverrides): PriceRecommendation | null => {
    const baseProduct = (prodId ? products.find(p => p.id === prodId) : selectedProduct) || products[0];
    if (!baseProduct) return null;

    const targetProduct: Product = {
      ...baseProduct,
      currentPrice: overrides?.currentPrice !== undefined ? overrides.currentPrice : baseProduct.currentPrice,
      costPrice: overrides?.costPrice !== undefined ? overrides.costPrice : baseProduct.costPrice,
      stock: overrides?.stock !== undefined ? overrides.stock : baseProduct.stock
    };

    const comps = getCompetitorsForProduct(targetProduct.id);
    const rec = calculatePricingRecommendation({
      product: targetProduct,
      weather,
      competitors: comps
    });
    setActiveRecommendation(rec);

    // Call real ML API asynchronously
    api.recommendPrice({
      product_id: targetProduct.id,
      product_name: targetProduct.name,
      category: targetProduct.category,
      current_price: targetProduct.currentPrice,
      cost_price: targetProduct.costPrice,
      competitor_price: comps[0]?.price || targetProduct.currentPrice,
      inventory: targetProduct.stock,
      temperature: weather.temperature,
      festival: weather.festival ? (weather.festivalName || 'Festival Mode') : 'None',
      optimization_objective: 'Max Profit'
    }).then(mlRes => {
      if (mlRes) {
        setActiveRecommendation(prev => {
          if (!prev || prev.productId !== targetProduct.id) return prev;
          const recPrice = mlRes.recommended_price ?? prev.recommendedPrice;
          return {
            ...prev,
            recommendedPrice: recPrice,
            recommendedProfitPerUnit: Math.max(0, Math.round((recPrice - targetProduct.costPrice) * 100) / 100),
            expectedDemand: mlRes.predicted_demand ?? prev.expectedDemand,
            expectedDailyRevenue: mlRes.expected_revenue ?? prev.expectedDailyRevenue,
            expectedDailyProfit: mlRes.expected_profit ?? prev.expectedDailyProfit,
            potentialProfitGain: mlRes.profit_gain !== undefined ? mlRes.profit_gain : prev.potentialProfitGain,
            explanation: mlRes.explanation || prev.explanation
          };
        });
      }
    }).catch(() => {});

    return rec;
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3853f2', '#10b981', '#8b5cf6', '#f59e0b']
      });
    } catch {
      // ignore if confetti fails
    }
  };

  const approveRecommendation = (rec: PriceRecommendation) => {
    // 1. Update product price
    const updatedProducts = products.map(p => {
      if (p.id === rec.productId) {
        return {
          ...p,
          currentPrice: rec.recommendedPrice,
          lastUpdated: 'Just now (AI Approved)'
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    storageService.saveProducts(updatedProducts);
    api.updateProduct(rec.productId, { current_price: rec.recommendedPrice }).catch(() => {});

    // 2. Add history record
    const historyItem: PriceHistoryItem = {
      id: `hist-${Date.now()}`,
      productId: rec.productId,
      productName: rec.productName,
      previousPrice: rec.currentPrice,
      recommendedPrice: rec.recommendedPrice,
      approvedPrice: rec.recommendedPrice,
      date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      salesVolume: rec.expectedDemand,
      profitEarned: rec.expectedDailyProfit,
      changeType: 'Approved AI'
    };
    const nextHistory = [historyItem, ...priceHistory];
    setPriceHistory(nextHistory);
    storageService.saveHistory(nextHistory);

    // 3. Add notification
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      type: 'recommendation',
      title: 'Price Approved & Live',
      message: `${rec.productName} updated from ₹${rec.currentPrice} to ₹${rec.recommendedPrice}. Expected +₹${rec.potentialProfitGain > 0 ? rec.potentialProfitGain : 0} daily profit gain!`,
      time: 'Just now',
      read: false,
      priority: 'high',
      productId: rec.productId
    };
    const nextNotifs = [notif, ...notifications];
    setNotifications(nextNotifs);
    storageService.saveNotifications(nextNotifs);

    // 4. Update recommendation state
    setActiveRecommendation({
      ...rec,
      currentPrice: rec.recommendedPrice,
      approved: true,
      approvedAt: 'Approved Just Now'
    });

    // 5. Celebration effects
    triggerCelebration();
    showToast(`Success! ${rec.productName} updated to ₹${rec.recommendedPrice}`, 'success');
  };

  const keepCurrentPrice = (rec: PriceRecommendation) => {
    const historyItem: PriceHistoryItem = {
      id: `hist-${Date.now()}`,
      productId: rec.productId,
      productName: rec.productName,
      previousPrice: rec.currentPrice,
      recommendedPrice: rec.recommendedPrice,
      approvedPrice: rec.currentPrice,
      date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      salesVolume: rec.demandPrediction.predictedDailySales,
      profitEarned: rec.currentDailyProfit,
      changeType: 'Kept'
    };
    const nextHistory = [historyItem, ...priceHistory];
    setPriceHistory(nextHistory);
    storageService.saveHistory(nextHistory);

    showToast(`Current price of ₹${rec.currentPrice} maintained for ${rec.productName}`, 'info');
  };

  const addProduct = (prodData: Omit<Product, 'id' | 'lastUpdated'>) => {
    const newProd: Product = {
      ...prodData,
      id: `prod-${Date.now()}`,
      lastUpdated: 'Just now'
    };
    const nextProds = [newProd, ...products];
    setProducts(nextProds);
    storageService.saveProducts(nextProds);
    setSelectedProductId(newProd.id);
    api.createProduct({
      id: newProd.id,
      product_name: newProd.name,
      category: newProd.category,
      current_price: newProd.currentPrice,
      base_cost: newProd.costPrice,
      inventory: newProd.stock,
      minimum_price: newProd.minPrice,
      maximum_price: newProd.maxPrice,
      unit: newProd.unit,
      description: newProd.description
    }).catch(() => {});
    showToast(`Added product "${newProd.name}" successfully!`, 'success');
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const nextProds = products.map(p => {
      if (p.id === id) {
        return { ...p, ...updates, lastUpdated: 'Just now' };
      }
      return p;
    });
    setProducts(nextProds);
    storageService.saveProducts(nextProds);
    api.updateProduct(id, {
      ...(updates.name !== undefined ? { product_name: updates.name } : {}),
      ...(updates.category !== undefined ? { category: updates.category } : {}),
      ...(updates.currentPrice !== undefined ? { current_price: updates.currentPrice } : {}),
      ...(updates.costPrice !== undefined ? { base_cost: updates.costPrice } : {}),
      ...(updates.stock !== undefined ? { inventory: updates.stock } : {}),
      ...(updates.unit !== undefined ? { unit: updates.unit } : {}),
      ...(updates.description !== undefined ? { description: updates.description } : {})
    }).catch(() => {});
    showToast('Product details updated', 'info');
  };

  const deleteProduct = (id: string) => {
    const nextProds = products.filter(p => p.id !== id);
    setProducts(nextProds);
    storageService.saveProducts(nextProds);
    api.deleteProduct(id).catch(() => {});
    if (selectedProductId === id && nextProds.length > 0) {
      setSelectedProductId(nextProds[0].id);
    }
    showToast('Product removed from catalog', 'warning');
  };

  const toggleOffer = (id: string) => {
    const updated = specialOffers.map(o => {
      if (o.id === id) {
        const nextState = !o.isActive;
        showToast(nextState ? `Offer "${o.name}" activated!` : `Offer "${o.name}" paused`, nextState ? 'success' : 'info');
        return { ...o, isActive: nextState };
      }
      return o;
    });
    setSpecialOffers(updated);
    storageService.saveOffers(updated);
  };

  const markNotificationRead = (id: string) => {
    const next = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(next);
    storageService.saveNotifications(next);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map(n => ({ ...n, read: true }));
    setNotifications(next);
    storageService.saveNotifications(next);
    showToast('All notifications marked as read', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        currentView,
        setCurrentView,
        products,
        selectedProduct,
        selectedProductId,
        setSelectedProductId,
        weather,
        setWeather,
        updateWeather,
        activeRecommendation,
        runAnalysis,
        approveRecommendation,
        keepCurrentPrice,
        addProduct,
        updateProduct,
        deleteProduct,
        specialOffers,
        toggleOffer,
        priceHistory,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        isNotificationDrawerOpen,
        setIsNotificationDrawerOpen,
        toasts,
        showToast,
        getCompetitorsForProduct
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

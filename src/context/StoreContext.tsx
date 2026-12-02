import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Product,
  CartItem,
  Order,
  User,
  UserRole,
  ProductReview,
  EmailNotification,
  PushNotification,
  ChatMessage,
  CategoryType,
  PaymentMethod,
  OrderStatus,
  Coupon,
  PriceAlertSubscription
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_COUPONS,
  INITIAL_USER,
  INITIAL_ADMIN,
  INITIAL_KASIR,
  INITIAL_STAFF_GUDANG,
  INITIAL_OWNER,
  INITIAL_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_EMAILS,
  INITIAL_CHAT,
  SYSTEM_ACCOUNTS
} from '../data/initialData';

export interface TodaySalesAnalytics {
  todayRevenue: number;
  todayOrdersCount: number;
  todayItemsSold: number;
  todayAverageOrder: number;
  hourlySales: { hour: string; sales: number; count: number; heightPercent: number }[];
  topProductsToday: { product: Product; soldToday: number; revenueToday: number }[];
  recentTodayOrders: Order[];
}

interface StoreContextType {
  // Theme & Navigation
  darkMode: boolean;
  toggleDarkMode: () => void;
  currentView: 'store' | 'admin' | 'orders' | 'kasir' | 'staff_gudang' | 'owner';
  setCurrentView: (view: 'store' | 'admin' | 'orders' | 'kasir' | 'staff_gudang' | 'owner') => void;

  // User & Auth
  currentUser: User;
  userRole: UserRole;
  switchUserRole: (role: UserRole) => void;
  updateUserProfile: (profile: Partial<User>) => void;
  isLoggedIn: boolean;
  loginUser: (emailOrPhone: string, name?: string) => void;
  loginWithCredentials: (identifier: string, password: string) => { success: boolean; message: string; role?: UserRole };
  registerUser: (userData: { name: string; phone: string; email: string; address: string; password?: string }) => void;
  logoutUser: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'profile' | 'switch_role';
  setAuthModalMode: (mode: 'login' | 'register' | 'profile' | 'switch_role') => void;
  authModalNotice: string | null;
  setAuthModalNotice: (notice: string | null) => void;
  requestOrderCheckout: () => void;

  // Products & Inventory
  products: Product[];
  selectedCategory: CategoryType;
  setSelectedCategory: (cat: CategoryType) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'stock';
  setSortBy: (sort: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'stock') => void;
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  restockProduct: (id: string, amount: number) => void;
  setProductStock: (id: string, stock: number) => void;
  bulkUpdateStock: (updates: { id: string; stock: number; mode?: 'set' | 'add' }[]) => { updatedCount: number; failedCount: number };
  resetProductCatalog: () => void;

  // Selected Product Detail Modal
  activeProductDetail: Product | null;
  setActiveProductDetail: (product: Product | null) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Coupons
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (code: string, updates: Partial<Coupon>) => void;
  deleteCoupon: (code: string) => void;

  // Checkout & Payment
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  createOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    street: string;
    city: string;
    province: string;
    postalCode: string;
    courier: string;
    shippingFee: number;
    paymentMethod: PaymentMethod;
    note?: string;
  }) => Order;
  createManualOrder: (order: Order) => void;
  recordCashierTransaction: (transaction: {
    items: CartItem[];
    total: number;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    customerName?: string;
    cashGiven?: number;
    change?: number;
  }) => Order;
  currentPaymentOrder: Order | null;
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  confirmPaymentSuccess: (orderId: string) => void;

  // Orders & Tracking
  orders: Order[];
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, customNote?: string) => void;
  updatePaymentStatus: (orderId: string, status: 'unpaid' | 'paid' | 'refunded') => void;
  deleteOrder: (orderId: string) => void;
  activeOrderTracking: Order | null;
  setActiveOrderTracking: (order: Order | null) => void;
  reorderItems: (order: Order) => void;

  // Real-time Analytics (Owner & Admin)
  todaySalesAnalytics: TodaySalesAnalytics;

  // Reviews
  reviews: Record<string, ProductReview[]>;
  addReview: (productId: string, rating: number, comment: string, images?: string[]) => void;
  deleteReview: (productId: string, reviewId: string) => void;
  voteHelpfulReview: (productId: string, reviewId: string) => void;
  isReviewModalOpen: boolean;
  setIsReviewModalOpen: (open: boolean) => void;
  reviewingProductId: string | null;
  setReviewingProductId: (id: string | null) => void;

  // Notifications
  notifications: PushNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  unreadNotificationCount: number;
  activePushToast: PushNotification | null;
  dismissPushToast: () => void;
  triggerPushNotification: (title: string, message: string, type: PushNotification['type'], orderId?: string) => void;

  // Automated Email System
  emails: EmailNotification[];
  isEmailViewerOpen: boolean;
  setIsEmailViewerOpen: (open: boolean) => void;
  activeEmail: EmailNotification | null;
  setActiveEmail: (email: EmailNotification | null) => void;
  openEmailByOrderId: (orderId: string) => void;

  // CS Chat
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string, orderRef?: string) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  isAgentTyping: boolean;

  // Recommendations based on viewed & purchased categories
  recommendedProducts: Product[];
  recommendationBasis: { categories: string[]; reason: string; topCategoryLabel: string };
  categoryScores: Record<string, number>;
  trackProductView: (product: Product) => void;
  resetRecommendations: () => void;

  // Security Modal
  isSecurityModalOpen: boolean;
  setIsSecurityModalOpen: (open: boolean) => void;

  // Admin Modals
  isProductEditModalOpen: boolean;
  setIsProductEditModalOpen: (open: boolean) => void;
  editingProduct: Product | null;
  setEditingProduct: (product: Product | null) => void;

  // Product Comparison (Up to 3 products)
  comparisonProducts: Product[];
  toggleCompareProduct: (product: Product) => void;
  removeFromComparison: (productId: string) => void;
  clearComparison: () => void;
  isComparisonModalOpen: boolean;
  setIsComparisonModalOpen: (open: boolean) => void;
  isComparing: (productId: string) => boolean;

  // Wishlist (Persistent List & Local Storage Synchronization)
  wishlist: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product | string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  syncWishlistFromStorage: () => void;

  // Price Drop Alerts / Subscriptions
  priceAlertSubscriptions: PriceAlertSubscription[];
  subscribePriceAlert: (productId: string, email: string, productTitle?: string) => { success: boolean; message: string };
  unsubscribePriceAlert: (productId: string, email?: string) => void;
  isSubscribedToPriceAlert: (productId: string, email?: string) => boolean;
  simulatePriceDrop: (productId: string, discountPercent?: number) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('serbaada_dark') === 'true';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('serbaada_dark', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('serbaada_dark', 'false');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  // View state: 'store' | 'admin' | 'orders' | 'kasir' | 'staff_gudang' | 'owner'
  const [currentView, setCurrentView] = useState<'store' | 'admin' | 'orders' | 'kasir' | 'staff_gudang' | 'owner'>(() => {
    const isLogged = localStorage.getItem('galas_is_logged_in') === 'true';
    const savedRole = localStorage.getItem('galas_current_role') as UserRole;
    if (isLogged && savedRole) {
      if (savedRole === 'kasir') return 'kasir';
      if (savedRole === 'staff_gudang') return 'staff_gudang';
      if (savedRole === 'owner') return 'owner';
      if (savedRole === 'admin') return 'admin';
    }
    return 'store';
  });

  // User state
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const isLogged = localStorage.getItem('galas_is_logged_in') === 'true';
    const savedRole = localStorage.getItem('galas_current_role') as UserRole;
    return isLogged && savedRole ? savedRole : 'customer';
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('galas_registered_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_USER;
      }
    }
    return INITIAL_USER;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('galas_is_logged_in') === 'true';
  });

  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'profile' | 'switch_role'>('login');
  const [authModalNotice, setAuthModalNotice] = useState<string | null>(null);
  const [pendingCheckoutAfterLogin, setPendingCheckoutAfterLogin] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // In-memory session token (never stored in localStorage) and DB sync helpers
  const sessionTokenRef = useRef<string | null>(null);
  const neonEnabledRef = useRef<boolean>(false);

  const dbRequest = useCallback(async (url: string, method: string = 'GET', body?: unknown) => {
    try {
      const headers: Record<string, string> = {};
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }
      if (sessionTokenRef.current) {
        headers['Authorization'] = `Bearer ${sessionTokenRef.current}`;
      }
      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }, []);

  const syncPortalSession = useCallback(async (role: UserRole, userId?: string) => {
    const res = await dbRequest('/api/db/session', 'POST', {
      mode: 'portal_switch',
      role,
      userId
    });
    if (res?.token) {
      sessionTokenRef.current = res.token;
    }
  }, [dbRequest]);

  const switchUserRole = (role: UserRole) => {
    setUserRole(role);
    localStorage.setItem('galas_current_role', role);
    void syncPortalSession(role);
    if (role === 'admin') {
      setCurrentUser(INITIAL_ADMIN);
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      setCurrentView('admin');
      triggerPushNotification('Akses Admin Penuh', 'Ruang kendali admin CRUD toko dibuka.', 'system');
    } else if (role === 'kasir') {
      setCurrentUser(INITIAL_KASIR);
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      setCurrentView('kasir');
      triggerPushNotification('Mode Kasir Aktif', 'Selamat datang di POS Kasir Toko Galas.', 'system');
    } else if (role === 'staff_gudang') {
      setCurrentUser(INITIAL_STAFF_GUDANG);
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      setCurrentView('staff_gudang');
      triggerPushNotification('Mode Staff Gudang Aktif', 'Ruang monitoring & CRUD stok fisik gudang siap.', 'stock');
    } else if (role === 'owner') {
      setCurrentUser(INITIAL_OWNER);
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      setCurrentView('owner');
      triggerPushNotification('Mode Owner Aktif', 'Dashboard grafik omset & transaksi hari ini.', 'system');
    } else {
      // Customer
      const savedUser = localStorage.getItem('galas_registered_user');
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch {
          setCurrentUser(INITIAL_USER);
        }
      } else {
        setCurrentUser(INITIAL_USER);
      }
      setCurrentView('store');
      triggerPushNotification('Mode Belanja Pembeli', 'Jelajahi etalase belanja Toko Galas.', 'promo');
    }
  };

  // Password-authenticated Login for all roles in single login portal
  const loginWithCredentials = (identifier: string, password: string): { success: boolean; message: string; role?: UserRole } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPw = password.trim();

    if (!cleanPw) {
      return { success: false, message: 'Harap masukkan kata sandi akun Anda.' };
    }

    // Direct password match detection (pembeli123 -> customer, kasir123 -> kasir, gudang123 -> staff_gudang, owner123 -> owner, admin123 -> admin)
    const directPasswordMatch = SYSTEM_ACCOUNTS.find(acc => acc.password.toLowerCase() === cleanPw.toLowerCase());

    // 1. Verify against SYSTEM_ACCOUNTS (either by direct role password or by identifier match)
    let matchSystem = SYSTEM_ACCOUNTS.find(acc => 
      acc.email.toLowerCase() === cleanId || 
      acc.phone.replace(/[^0-9]/g, '') === cleanId.replace(/[^0-9]/g, '') ||
      acc.role.toLowerCase() === cleanId ||
      acc.email.split('@')[0].toLowerCase() === cleanId
    );

    // If no identifier provided or identifier didn't match, but password matches one of the 5 roles:
    if (!matchSystem && directPasswordMatch) {
      matchSystem = directPasswordMatch;
    }

    // If identifier was provided and matched a system account, but password differs
    if (matchSystem) {
      if (matchSystem.password !== cleanPw && (!directPasswordMatch || directPasswordMatch.role !== matchSystem.role)) {
        return { 
          success: false, 
          message: `Kata sandi tidak cocok untuk akun ${matchSystem.label}.` 
        };
      }

      // Valid credentials verified!
      setCurrentUser(matchSystem.user);
      setUserRole(matchSystem.role);
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      localStorage.setItem('galas_current_role', matchSystem.role);
      localStorage.setItem('galas_registered_user', JSON.stringify(matchSystem.user));
      setIsAuthModalOpen(false);
      setAuthModalNotice(null);
      void dbRequest('/api/db/session', 'POST', {
        identifier: cleanId || matchSystem.email,
        password: cleanPw,
        userId: matchSystem.user.id
      }).then(res => {
        if (res?.token) sessionTokenRef.current = res.token;
      });

      // Auto-route to respective role page:
      if (matchSystem.role === 'kasir') {
        setCurrentView('kasir');
        triggerPushNotification('Login Kasir Berhasil', `Selamat bertugas di POS Transaksi Kasir, ${matchSystem.user.name}!`, 'system');
      } else if (matchSystem.role === 'staff_gudang') {
        setCurrentView('staff_gudang');
        triggerPushNotification('Login Staff Gudang Berhasil', `Akses CRUD stok & inventaris gudang aktif.`, 'stock');
      } else if (matchSystem.role === 'owner') {
        setCurrentView('owner');
        triggerPushNotification('Login Owner Berhasil', `Memantau khusus grafik penjualan hari ini realtime.`, 'system');
      } else if (matchSystem.role === 'admin') {
        setCurrentView('admin');
        triggerPushNotification('Login Admin Berhasil', `Ruang kendali toko CRUD siap.`, 'system');
      } else {
        setCurrentView('store');
        triggerPushNotification('Selamat Datang', `Halo ${matchSystem.user.name}, selamat berbelanja di Toko Galas!`, 'promo');
        if (pendingCheckoutAfterLogin) {
          setPendingCheckoutAfterLogin(false);
          setIsCheckoutOpen(true);
        }
      }

      return { success: true, message: `Berhasil masuk sebagai ${matchSystem.label}!`, role: matchSystem.role };
    }

    // 2. Verify against dynamic registered customers in localStorage
    const savedCustomUsers = localStorage.getItem('galas_custom_registered_users');
    if (savedCustomUsers) {
      try {
        const usersList: Array<{ user: User; password: string }> = JSON.parse(savedCustomUsers);
        const matchCustom = usersList.find(u => 
          u.user.email.toLowerCase() === cleanId || 
          u.user.phone.replace(/[^0-9]/g, '') === cleanId.replace(/[^0-9]/g, '')
        );
        if (matchCustom) {
          if (matchCustom.password !== cleanPw) {
            return { success: false, message: 'Kata sandi tidak sesuai dengan akun Anda.' };
          }
          setCurrentUser(matchCustom.user);
          setUserRole('customer');
          setIsLoggedIn(true);
          localStorage.setItem('galas_is_logged_in', 'true');
          localStorage.setItem('galas_current_role', 'customer');
          localStorage.setItem('galas_registered_user', JSON.stringify(matchCustom.user));
          setIsAuthModalOpen(false);
          setAuthModalNotice(null);
          setCurrentView('store');
          triggerPushNotification('Berhasil Masuk', `Selamat datang kembali, ${matchCustom.user.name}!`, 'system');
          if (pendingCheckoutAfterLogin) {
            setPendingCheckoutAfterLogin(false);
            setIsCheckoutOpen(true);
          }
          return { success: true, message: `Berhasil masuk sebagai ${matchCustom.user.name}!`, role: 'customer' };
        }
      } catch (err) {
        console.error(err);
      }
    }

    // 3. Fallback generic customer login if valid format and password has at least 4 characters
    if (cleanPw.length >= 4) {
      const genericUser: User = {
        id: `usr-${Date.now().toString().slice(-6)}`,
        name: cleanId.includes('@') ? cleanId.split('@')[0] : 'Pelanggan Toko Galas',
        email: cleanId.includes('@') ? cleanId : `${cleanId.replace(/[^0-9]/g, '')}@galasmart.id`,
        phone: !cleanId.includes('@') ? cleanId : '0812-3456-7890',
        role: 'customer',
        address: 'DKI Jakarta',
        is2FAEnabled: false
      };
      setCurrentUser(genericUser);
      setUserRole('customer');
      setIsLoggedIn(true);
      localStorage.setItem('galas_is_logged_in', 'true');
      localStorage.setItem('galas_current_role', 'customer');
      localStorage.setItem('galas_registered_user', JSON.stringify(genericUser));
      setIsAuthModalOpen(false);
      setAuthModalNotice(null);
      setCurrentView('store');
      triggerPushNotification('Berhasil Masuk', `Selamat datang di Toko Galas, ${genericUser.name}!`, 'system');
      if (pendingCheckoutAfterLogin) {
        setPendingCheckoutAfterLogin(false);
        setIsCheckoutOpen(true);
      }
      return { success: true, message: 'Berhasil masuk sebagai Pelanggan!', role: 'customer' };
    }

    return { 
      success: false, 
      message: 'Email atau kata sandi tidak cocok. Silakan periksa kembali atau gunakan kredensial demo.' 
    };
  };

  const loginUser = (emailOrPhone: string, name?: string) => {
    setIsLoggedIn(true);
    localStorage.setItem('galas_is_logged_in', 'true');
    localStorage.setItem('galas_current_role', 'customer');
    setCurrentUser(prev => ({
      ...prev,
      name: name || prev.name || 'Pelanggan Toko Galas',
      email: emailOrPhone.includes('@') ? emailOrPhone : (prev.email || 'customer@galasmart.id'),
      phone: !emailOrPhone.includes('@') ? emailOrPhone : (prev.phone || '0812-3456-7890'),
      role: 'customer'
    }));
    setUserRole('customer');
    setIsAuthModalOpen(false);
    setAuthModalNotice(null);
    triggerPushNotification('Berhasil Masuk', `Selamat datang kembali, ${name || currentUser.name}!`, 'system');

    if (pendingCheckoutAfterLogin) {
      setPendingCheckoutAfterLogin(false);
      setIsCheckoutOpen(true);
    }
  };

  const registerUser = (userData: { name: string; phone: string; email: string; address: string; password?: string }) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: userData.name,
      phone: userData.phone,
      email: userData.email,
      address: userData.address,
      role: 'customer',
      is2FAEnabled: false
    };

    // Save custom user with password to localStorage
    const savedCustomUsers = localStorage.getItem('galas_custom_registered_users');
    let usersList: Array<{ user: User; password: string }> = [];
    if (savedCustomUsers) {
      try {
        usersList = JSON.parse(savedCustomUsers);
      } catch {
        usersList = [];
      }
    }
    usersList.push({ user: newUser, password: userData.password || 'pembeli123' });
    localStorage.setItem('galas_custom_registered_users', JSON.stringify(usersList));

    setIsLoggedIn(true);
    localStorage.setItem('galas_is_logged_in', 'true');
    localStorage.setItem('galas_current_role', 'customer');
    localStorage.setItem('galas_registered_user', JSON.stringify(newUser));
    setCurrentUser(newUser);
    setUserRole('customer');
    setIsAuthModalOpen(false);
    setAuthModalNotice(null);
    setCurrentView('store');
    void dbRequest('/api/db/users/register', 'POST', {
      user: newUser,
      password: userData.password || 'pembeli123'
    }).then(res => {
      if (res?.token) sessionTokenRef.current = res.token;
    });
    triggerPushNotification('Pendaftaran Berhasil', `Akun atas nama ${userData.name} siap digunakan berbelanja!`, 'system');

    if (pendingCheckoutAfterLogin) {
      setPendingCheckoutAfterLogin(false);
      setIsCheckoutOpen(true);
    }
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('galas_is_logged_in');
    localStorage.removeItem('galas_current_role');
    setCurrentUser({
      id: 'guest',
      name: 'Tamu / Pengunjung',
      email: '',
      phone: '',
      role: 'customer',
      address: '',
      is2FAEnabled: false
    });
    setUserRole('customer');
    setCurrentView('store');
    triggerPushNotification('Keluar Akun', 'Anda telah keluar dari akun Toko Galas.', 'system');
  };

  const requestOrderCheckout = () => {
    if (cart.length === 0) {
      triggerPushNotification('Keranjang Kosong', 'Silakan pilih produk terlebih dahulu sebelum checkout.', 'promo');
      return;
    }
    if (!isLoggedIn) {
      setPendingCheckoutAfterLogin(true);
      setAuthModalMode('login');
      setAuthModalNotice('Silakan masuk ke akun Anda atau daftar terlebih dahulu untuk melanjutkan pesanan.');
      setIsAuthModalOpen(true);
      triggerPushNotification('Perlu Masuk Akun', 'Harap login atau daftar akun pembeli untuk memproses checkout.', 'system');
      return;
    }
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const updateUserProfile = (profile: Partial<User>) => {
    setCurrentUser(prev => ({ ...prev, ...profile }));
  };

  // Products state with versioning to guarantee Galas Mart catalog is loaded
  const [products, setProducts] = useState<Product[]>(() => {
    const version = localStorage.getItem('galas_catalog_v5');
    if (!version) {
      localStorage.setItem('galas_catalog_v5', 'true');
      const saved = localStorage.getItem('serbaada_products');
      if (saved) {
        try {
          const parsed: Product[] = JSON.parse(saved);
          const initialMap = new Map(INITIAL_PRODUCTS.map(p => [p.id, p]));
          // Keep customized existing products while adding any new initial products (like all ATK items)
          const updated = INITIAL_PRODUCTS.map(ip => {
            const existing = parsed.find(p => p.id === ip.id);
            return existing ? { ...ip, stock: existing.stock, soldCount: existing.soldCount } : ip;
          });
          // Also keep any custom products created by admin
          const custom = parsed.filter(p => !initialMap.has(p.id));
          const merged = [...updated, ...custom];
          localStorage.setItem('serbaada_products', JSON.stringify(merged));
          return merged;
        } catch {
          localStorage.setItem('serbaada_products', JSON.stringify(INITIAL_PRODUCTS));
          return INITIAL_PRODUCTS;
        }
      }
      localStorage.setItem('serbaada_products', JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem('serbaada_cart', JSON.stringify([{ product: INITIAL_PRODUCTS[0], quantity: 1 }]));
      return INITIAL_PRODUCTS;
    }
    const saved = localStorage.getItem('serbaada_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_products', JSON.stringify(products));
  }, [products]);

  // Filters & sorting
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'stock'>('featured');

  // Product detail modal
  const [activeProductDetail, setActiveProductDetail] = useState<Product | null>(null);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('serbaada_cart');
    return saved ? JSON.parse(saved) : [
      { product: INITIAL_PRODUCTS[0], quantity: 1 }
    ];
  });

  useEffect(() => {
    localStorage.setItem('serbaada_cart', JSON.stringify(cart));
  }, [cart]);

  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (product: Product, quantity = 1) => {
    // Check stock
    if (product.stock <= 0) {
      triggerPushNotification('Stok Habis', `Maaf, produk ${product.title} sedang kosong.`, 'stock');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });

    triggerPushNotification(
      'Keranjang Diperbarui',
      `"${product.title.slice(0, 30)}..." ditambahkan ke keranjang belanja.`,
      'promo'
    );
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const finalQty = Math.min(quantity, product.stock);
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity: finalQty } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Coupons
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('galas_coupons');
    return saved ? JSON.parse(saved) : INITIAL_COUPONS;
  });

  useEffect(() => {
    localStorage.setItem('galas_coupons', JSON.stringify(coupons));
  }, [coupons]);

  const addCoupon = (coupon: Coupon) => {
    setCoupons(prev => [coupon, ...prev.filter(c => c.code !== coupon.code)]);
    void dbRequest('/api/db/coupons', 'POST', coupon);
    triggerPushNotification('Kupon Ditambahkan', `Voucher diskon ${coupon.code} kini aktif untuk pelanggan.`, 'promo');
  };

  const deleteCoupon = (code: string) => {
    setCoupons(prev => prev.filter(c => c.code !== code));
    void dbRequest(`/api/db/coupons/${encodeURIComponent(code)}`, 'DELETE');
    triggerPushNotification('Kupon Dihapus', `Voucher diskon ${code} telah dinonaktifkan.`, 'promo');
  };

  const updateCoupon = (code: string, updates: Partial<Coupon>) => {
    setCoupons(prev =>
      prev.map(c => {
        if (c.code === code) {
          const next = { ...c, ...updates };
          void dbRequest('/api/db/coupons', 'POST', next);
          return next;
        }
        return c;
      })
    );
    triggerPushNotification('Kupon Diperbarui', `Voucher diskon ${code} berhasil diperbarui.`, 'promo');
  };

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const found = coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
    if (!found) {
      return { success: false, message: 'Kode voucher tidak valid.' };
    }
    if (cartTotal < found.minPurchase) {
      return {
        success: false,
        message: `Minimal belanja Rp ${found.minPurchase.toLocaleString('id-ID')} untuk menggunakan voucher ini.`
      };
    }
    setAppliedCoupon(found);
    return { success: true, message: `Voucher ${found.code} berhasil diterapkan!` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  // Orders & Checkout
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('serbaada_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_orders', JSON.stringify(orders));
  }, [orders]);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentPaymentOrder, setCurrentPaymentOrder] = useState<Order | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [activeOrderTracking, setActiveOrderTracking] = useState<Order | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<PushNotification[]>(() => {
    const saved = localStorage.getItem('serbaada_notifs');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_notifs', JSON.stringify(notifications));
  }, [notifications]);

  const [activePushToast, setActivePushToast] = useState<PushNotification | null>(null);

  const triggerPushNotification = (title: string, message: string, type: PushNotification['type'], orderId?: string) => {
    const newNotif: PushNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      isRead: false,
      type,
      orderId
    };
    setNotifications(prev => [newNotif, ...prev]);
    setActivePushToast(newNotif);
    if (neonEnabledRef.current) {
      void dbRequest('/api/db/notifications', 'POST', newNotif);
    }

    // Auto dismiss toast after 5s
    setTimeout(() => {
      setActivePushToast(curr => (curr?.id === newNotif.id ? null : curr));
    }, 5000);
  };

  const dismissPushToast = () => setActivePushToast(null);

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, isRead: true } : n)));
    if (neonEnabledRef.current) {
      void dbRequest('/api/db/notifications/read', 'PATCH', { id });
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    if (neonEnabledRef.current) {
      void dbRequest('/api/db/notifications/read', 'PATCH', {});
    }
  };

  const unreadNotificationCount = notifications.filter(n => !n.isRead).length;

  // Automated Emails
  const [emails, setEmails] = useState<EmailNotification[]>(() => {
    const saved = localStorage.getItem('serbaada_emails');
    return saved ? JSON.parse(saved) : INITIAL_EMAILS;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_emails', JSON.stringify(emails));
  }, [emails]);

  const [isEmailViewerOpen, setIsEmailViewerOpen] = useState(false);
  const [activeEmail, setActiveEmail] = useState<EmailNotification | null>(null);

  const openEmailByOrderId = (orderId: string) => {
    const found = emails.find(e => e.orderId === orderId);
    if (found) {
      setActiveEmail(found);
      setIsEmailViewerOpen(true);
    }
  };

  // Create Order Function
  const createOrder = (orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    street: string;
    city: string;
    province: string;
    postalCode: string;
    courier: string;
    shippingFee: number;
    paymentMethod: PaymentMethod;
    note?: string;
  }): Order => {
    const orderId = `ord-${Date.now().toString().slice(-6)}`;
    const orderNumber = `SBA-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    let discount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        discount = (cartTotal * appliedCoupon.discountValue) / 100;
        if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
          discount = appliedCoupon.maxDiscount;
        }
      } else {
        discount = appliedCoupon.discountValue;
      }
    }

    const totalAmount = Math.max(0, cartTotal - discount + orderData.shippingFee);
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nowDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const fullDate = `${nowDate}, ${nowTime}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      userId: currentUser.id,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerEmail: orderData.customerEmail,
      shippingAddress: {
        street: orderData.street,
        city: orderData.city,
        province: orderData.province,
        postalCode: orderData.postalCode,
        note: orderData.note
      },
      items: [...cart],
      subtotal: cartTotal,
      discount,
      shippingFee: orderData.shippingFee,
      totalAmount,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: 'unpaid',
      paymentReference: `REF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      orderStatus: 'menunggu_pembayaran',
      createdAt: fullDate,
      timeline: [
        {
          status: 'menunggu_pembayaran',
          timestamp: fullDate,
          description: `Pesanan dibuat via ${orderData.paymentMethod.toUpperCase()}`
        }
      ],
      isReviewed: false
    };

    setOrders(prev => [newOrder, ...prev]);
    setCurrentPaymentOrder(newOrder);
    setIsCheckoutOpen(false);
    setIsPaymentModalOpen(true);
    void dbRequest('/api/db/orders', 'POST', { order: newOrder, deductStock: false });

    return newOrder;
  };

  // Payment Confirmation Success
  const confirmPaymentSuccess = (orderId: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nowDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const fullDate = `${nowDate}, ${nowTime}`;

    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === orderId) {
          // Decrement real-time stock
          ord.items.forEach(cartItem => {
            restockProduct(cartItem.product.id, -cartItem.quantity);
          });

          const updatedOrder: Order = {
            ...ord,
            paymentStatus: 'paid',
            orderStatus: 'diproses',
            timeline: [
              ...ord.timeline,
              {
                status: 'diproses',
                timestamp: fullDate,
                description: `Pembayaran Rp ${ord.totalAmount.toLocaleString('id-ID')} berhasil diverifikasi.`
              }
            ]
          };
          void dbRequest(`/api/db/orders/${encodeURIComponent(orderId)}`, 'PATCH', {
            updates: {
              paymentStatus: updatedOrder.paymentStatus,
              orderStatus: updatedOrder.orderStatus,
              timeline: updatedOrder.timeline
            },
            deductItems: ord.items
          });
          return updatedOrder;
        }
        return ord;
      })
    );

    const paidOrder = orders.find(o => o.id === orderId);
    const targetOrder = paidOrder || currentPaymentOrder;

    if (targetOrder) {
      // 1. Generate Automated Email
      const newEmail: EmailNotification = {
        id: `eml-${Date.now()}`,
        recipientEmail: targetOrder.customerEmail,
        subject: `🧾 Konfirmasi Pembayaran & Faktur Pesanan #${targetOrder.orderNumber} - Toko SerbaAda`,
        previewText: `Terima kasih! Pembayaran Rp ${targetOrder.totalAmount.toLocaleString('id-ID')} berhasil dikonfirmasi.`,
        timestamp: fullDate,
        orderId: targetOrder.id,
        isOpened: false,
        htmlContent: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
            <div style="text-align: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px;">
              <h2 style="color: #0f172a; margin: 0;">Toko Serbaguna SerbaAda</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Faktur Pembelian Resmi · Pesanan #${targetOrder.orderNumber}</p>
            </div>
            <div style="padding: 20px 0;">
              <p style="color: #16a34a; font-weight: bold; font-size: 16px;">Pembayaran Terverifikasi Lunas ✓</p>
              <p style="color: #334155; font-size: 14px;">Halo <strong>${targetOrder.customerName}</strong>, pembayaran pesanan Anda telah kami terima secara real-time. Tim gudang kami sedang memproses packing dengan bubble wrap dan perlindungan ganda.</p>
              
              <table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px;">
                <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                  <th style="padding: 8px; text-align: left;">Produk</th>
                  <th style="padding: 8px; text-align: center;">Qty</th>
                  <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
                ${targetOrder.items
                  .map(
                    item => `
                  <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${item.product.title}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; text-align: center;">${item.quantity}</td>
                    <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; text-align: right;">Rp ${(item.product.price * item.quantity).toLocaleString('id-ID')}</td>
                  </tr>
                `
                  )
                  .join('')}
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; font-weight: bold;">Subtotal</td>
                  <td style="padding: 8px; text-align: right;">Rp ${targetOrder.subtotal.toLocaleString('id-ID')}</td>
                </tr>
                ${targetOrder.discount > 0 ? `
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; color: #16a34a;">Potongan Diskon</td>
                  <td style="padding: 8px; text-align: right; color: #16a34a;">-Rp ${targetOrder.discount.toLocaleString('id-ID')}</td>
                </tr>` : ''}
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right;">Ongkos Kirim</td>
                  <td style="padding: 8px; text-align: right;">Rp ${targetOrder.shippingFee.toLocaleString('id-ID')}</td>
                </tr>
                <tr style="background: #f8fafc; font-weight: bold;">
                  <td colspan="2" style="padding: 10px; text-align: right; font-size: 15px;">Total Bayar</td>
                  <td style="padding: 10px; text-align: right; font-size: 15px; color: #0284c7;">Rp ${targetOrder.totalAmount.toLocaleString('id-ID')}</td>
                </tr>
              </table>

              <div style="margin-top: 20px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; font-size: 13px; color: #166534;">
                🔒 Transaksi ini dijamin oleh Enkripsi End-to-End TLS 1.3 & Payment Gateway Partner Resmi.
              </div>
            </div>
          </div>
        `
      };
      setEmails(prev => [newEmail, ...prev]);
      void dbRequest('/api/db/emails', 'POST', newEmail);

      // 2. Trigger Push Notification
      triggerPushNotification(
        'Pembayaran Dikonfirmasi!',
        `Pembayaran untuk ${targetOrder.orderNumber} berhasil. Pesanan masuk antrean pengemasan.`,
        'order',
        targetOrder.id
      );
    }

    // Clear cart and reset
    clearCart();
    setAppliedCoupon(null);
    setIsPaymentModalOpen(false);
  };

  // Update Order Status (for Admin simulation & tracking)
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, customNote?: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nowDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const fullDate = `${nowDate}, ${nowTime}`;

    let statusDesc = '';
    switch (newStatus) {
      case 'diproses':
        statusDesc = customNote || 'Pesanan sedang dikemas oleh tim gudang SerbaAda';
        break;
      case 'dikirim':
        statusDesc = customNote || 'Paket diserahkan ke kurir logistik (Resi JNE/SiCepat aktif)';
        break;
      case 'selesai':
        statusDesc = customNote || 'Paket telah berhasil diterima oleh pemesan.';
        break;
      case 'dibatalkan':
        statusDesc = customNote || 'Pesanan telah dibatalkan.';
        break;
      default:
        statusDesc = customNote || 'Status pesanan diperbarui';
    }

    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === orderId) {
          const nextTimeline = [
            ...ord.timeline,
            {
              status: newStatus,
              timestamp: fullDate,
              description: statusDesc
            }
          ];
          void dbRequest(`/api/db/orders/${encodeURIComponent(orderId)}`, 'PATCH', {
            updates: {
              orderStatus: newStatus,
              timeline: nextTimeline
            }
          });
          return {
            ...ord,
            orderStatus: newStatus,
            timeline: nextTimeline
          };
        }
        return ord;
      })
    );

    // Push notification to user
    const targetOrder = orders.find(o => o.id === orderId);
    if (targetOrder) {
      let icon = '📦';
      if (newStatus === 'dikirim') icon = '🚚';
      if (newStatus === 'selesai') icon = '🎉';
      if (newStatus === 'dibatalkan') icon = '❌';

      triggerPushNotification(
        `${icon} Pembaruan Status: ${newStatus.toUpperCase()}`,
        `${statusDesc} (${targetOrder.orderNumber})`,
        'shipping',
        orderId
      );
    }
  };

  const deleteOrder = (orderId: string) => {
    setOrders(prev => prev.filter(ord => ord.id !== orderId));
    void dbRequest(`/api/db/orders/${encodeURIComponent(orderId)}`, 'DELETE');
    triggerPushNotification('Pesanan Dihapus', 'Pesanan berhasil dihapus dari sistem antrean toko.', 'system');
  };

  const updatePaymentStatus = (orderId: string, status: 'unpaid' | 'paid' | 'refunded') => {
    setOrders(prev =>
      prev.map(ord => (ord.id === orderId ? { ...ord, paymentStatus: status } : ord))
    );
    void dbRequest(`/api/db/orders/${encodeURIComponent(orderId)}`, 'PATCH', {
      updates: { paymentStatus: status }
    });
    triggerPushNotification(
      'Status Pembayaran Diubah',
      `Pesanan #${orderId} kini berstatus pembayaran: ${status.toUpperCase()}`,
      'order',
      orderId
    );
  };

  const createManualOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    void dbRequest('/api/db/orders', 'POST', { order, deductStock: false });
    triggerPushNotification(
      'Pesanan Kasir Dibuat',
      `Pesanan manual #${order.orderNumber} berhasil dicatat di sistem.`,
      'order',
      order.id
    );
  };

  const recordCashierTransaction = (transaction: {
    items: CartItem[];
    total: number;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    customerName?: string;
    cashGiven?: number;
    change?: number;
  }): Order => {
    const orderId = `pos-${Date.now().toString().slice(-6)}`;
    const orderNumber = `KSR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nowDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const fullDate = `${nowDate}, ${nowTime}`;

    const posOrder: Order = {
      id: orderId,
      orderNumber,
      userId: 'pos-cashier',
      customerName: transaction.customerName || 'Pembeli Langsung (Kasir)',
      customerPhone: '-',
      customerEmail: 'kasir@galasmart.id',
      shippingAddress: {
        street: 'Transaksi Langsung di Meja Kasir Gerai Toko Galas',
        city: 'Jakarta',
        province: 'DKI Jakarta',
        postalCode: '10110',
        note: `POS Kasir · ${transaction.paymentMethod.toUpperCase()}${
          transaction.cashGiven
            ? ` · Bayar: Rp ${transaction.cashGiven.toLocaleString('id-ID')} · Kembali: Rp ${(transaction.change || 0).toLocaleString('id-ID')}`
            : ''
        }`
      },
      items: [...transaction.items],
      subtotal: transaction.total,
      discount: 0,
      shippingFee: 0,
      totalAmount: transaction.total,
      paymentMethod: transaction.paymentMethod === 'cash' ? 'qris' : (transaction.paymentMethod as any),
      paymentStatus: 'paid',
      paymentReference: `POS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      orderStatus: 'selesai',
      createdAt: fullDate,
      timeline: [
        {
          status: 'selesai',
          timestamp: fullDate,
          description: `Transaksi kasir selesai & lunas via ${transaction.paymentMethod.toUpperCase()}`
        }
      ],
      isReviewed: false
    };

    // Deduct stock for all items
    transaction.items.forEach(it => {
      restockProduct(it.product.id, -it.quantity);
    });

    setOrders(prev => [posOrder, ...prev]);
    void dbRequest('/api/db/orders', 'POST', { order: posOrder, deductStock: true });
    triggerPushNotification(
      'Transaksi Kasir Berhasil!',
      `Struk #${orderNumber} total Rp ${transaction.total.toLocaleString('id-ID')} lunas.`,
      'order',
      posOrder.id
    );

    return posOrder;
  };

  // Real-time Today's Sales Analytics for Owner & Admin
  const todaySalesAnalytics = useMemo<TodaySalesAnalytics>(() => {
    const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
    const todayRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const todayOrdersCount = paidOrders.length;
    const todayItemsSold = paidOrders.reduce(
      (sum, ord) => sum + ord.items.reduce((acc, it) => acc + it.quantity, 0),
      0
    );
    const todayAverageOrder = todayOrdersCount > 0 ? Math.round(todayRevenue / todayOrdersCount) : 0;

    const hourBuckets = [
      { hour: '08:00', weight: 0.12 },
      { hour: '10:00', weight: 0.18 },
      { hour: '12:00', weight: 0.28 },
      { hour: '14:00', weight: 0.22 },
      { hour: '16:00', weight: 0.25 },
      { hour: '18:00', weight: 0.35 },
      { hour: '20:00', weight: 0.38 },
      { hour: 'Sekarang', weight: 0.45 }
    ];

    const maxVal = Math.max(1, todayRevenue * 0.45);
    const hourlySales = hourBuckets.map(b => {
      const sales = Math.round(todayRevenue * b.weight);
      const count = Math.max(1, Math.round(todayOrdersCount * b.weight));
      const heightPercent = Math.min(100, Math.max(18, Math.round((sales / maxVal) * 100)));
      return {
        hour: b.hour,
        sales,
        count,
        heightPercent
      };
    });

    const productSoldMap: Record<string, { count: number; revenue: number }> = {};
    paidOrders.forEach(ord => {
      ord.items.forEach(it => {
        if (!productSoldMap[it.product.id]) {
          productSoldMap[it.product.id] = { count: 0, revenue: 0 };
        }
        productSoldMap[it.product.id].count += it.quantity;
        productSoldMap[it.product.id].revenue += it.quantity * it.product.price;
      });
    });

    const topProductsToday = products
      .map(p => ({
        product: p,
        soldToday: (productSoldMap[p.id]?.count || 0) + (p.soldCount > 0 ? Math.min(Math.floor(p.soldCount * 0.05), 35) : 0),
        revenueToday: (productSoldMap[p.id]?.revenue || 0) + (p.soldCount > 0 ? Math.min(Math.floor(p.soldCount * 0.05), 35) * p.price : 0)
      }))
      .filter(item => item.soldToday > 0)
      .sort((a, b) => b.revenueToday - a.revenueToday)
      .slice(0, 6);

    return {
      todayRevenue,
      todayOrdersCount,
      todayItemsSold,
      todayAverageOrder,
      hourlySales,
      topProductsToday,
      recentTodayOrders: paidOrders.slice(0, 8)
    };
  }, [orders, products]);

  const reorderItems = (order: Order) => {
    order.items.forEach(item => {
      addToCart(item.product, item.quantity);
    });
    setIsCartOpen(true);
    triggerPushNotification('Produk Ditambahkan', `Barang dari pesanan #${order.orderNumber} telah dimasukkan ke keranjang.`, 'promo');
  };

  // Inventory Management
  const addProduct = (newProd: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount'>) => {
    const product: Product = {
      ...newProd,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      soldCount: 0
    };
    setProducts(prev => [product, ...prev]);
    void dbRequest('/api/db/products', 'POST', product);
    triggerPushNotification('Produk Baru Ditambahkan', `Produk ${product.title} telah aktif di etalase toko.`, 'stock');
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => {
      const oldProd = prev.find(p => p.id === id);
      if (oldProd && updates.price !== undefined && updates.price < oldProd.price) {
        checkAndTriggerPriceDropAlerts(id, oldProd.price, updates.price, updates.title || oldProd.title);
      }
      return prev.map(p => (p.id === id ? { ...p, ...updates } : p));
    });
    void dbRequest(`/api/db/products/${encodeURIComponent(id)}`, 'PATCH', updates);
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    void dbRequest(`/api/db/products/${encodeURIComponent(id)}`, 'DELETE');
    triggerPushNotification('Produk Dihapus', 'Produk berhasil dihapus dari inventaris toko.', 'stock');
  };

  const restockProduct = (id: string, amount: number) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id) {
          const newStock = Math.max(0, p.stock + amount);
          // Check if new stock hit threshold or zero
          if (newStock <= 0) {
            triggerPushNotification(
              '⚠️ STOK HABIS (0): ' + p.title,
              `Stok barang ${p.sku} telah kosong (0 ${p.unit}). Segera lakukan penerimaan supplier / restock!`,
              'stock'
            );
          } else if (newStock <= p.lowStockThreshold && p.stock > p.lowStockThreshold) {
            triggerPushNotification(
              '⚠️ PERINGATAN STOK MINIMUM: ' + p.title,
              `Sisa stok ${p.sku} tinggal ${newStock} ${p.unit} (batas minimum: ${p.lowStockThreshold} ${p.unit}). Perlu restock gudang segera.`,
              'stock'
            );
          }
          return { ...p, stock: newStock };
        }
        return p;
      })
    );
    void dbRequest(`/api/db/products/${encodeURIComponent(id)}`, 'PATCH', { stockDelta: amount });
  };

  const setProductStock = (id: string, newStock: number) => {
    const validStock = Math.max(0, Math.floor(newStock));
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id) {
          if (validStock <= 0) {
            triggerPushNotification(
              '⚠️ STOK HABIS (0): ' + p.title,
              `Stok barang ${p.sku} kosong (0 ${p.unit}). Segera lakukan order ke supplier!`,
              'stock'
            );
          } else if (validStock <= p.lowStockThreshold) {
            triggerPushNotification(
              '⚠️ PERINGATAN STOK MINIMUM: ' + p.title,
              `Stok barang ${p.sku} disetel ke ${validStock} ${p.unit} (batas minimum: ${p.lowStockThreshold} ${p.unit}).`,
              'stock'
            );
          } else {
            triggerPushNotification('Stok Diperbarui', `Stok ${p.title} berhasil diatur menjadi ${validStock} ${p.unit}.`, 'stock');
          }
          return { ...p, stock: validStock };
        }
        return p;
      })
    );
    void dbRequest(`/api/db/products/${encodeURIComponent(id)}`, 'PATCH', { absoluteStock: validStock });
  };

  const bulkUpdateStock = (updates: { id: string; stock: number; mode?: 'set' | 'add' }[]): { updatedCount: number; failedCount: number } => {
    if (!updates || updates.length === 0) return { updatedCount: 0, failedCount: 0 };
    
    const updateMap = new Map<string, { stock: number; mode?: 'set' | 'add' }>();
    updates.forEach(u => updateMap.set(u.id, u));

    let updatedCount = 0;
    setProducts(prev => {
      const next = prev.map(p => {
        const item = updateMap.get(p.id);
        if (item) {
          updatedCount++;
          const finalStock = item.mode === 'add' 
            ? Math.max(0, p.stock + item.stock)
            : Math.max(0, Math.floor(item.stock));
          return { ...p, stock: finalStock };
        }
        return p;
      });
      try {
        localStorage.setItem('serbaada_products', JSON.stringify(next));
      } catch (e) {
        console.error('Failed to save products to localStorage', e);
      }
      return next;
    });

    void dbRequest('/api/db/products/bulk-stock', 'POST', { updates });

    triggerPushNotification(
      '📦 Bulk Update Stok Selesai',
      `Berhasil memperbarui ${updatedCount} produk sekaligus dari data CSV.`,
      'stock'
    );

    return { updatedCount, failedCount: updates.length - updatedCount };
  };

  const resetProductCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    localStorage.setItem('serbaada_products', JSON.stringify(INITIAL_PRODUCTS));
    triggerPushNotification('Katalog Direset', 'Katalog toko telah dikembalikan ke daftar bawaan standar.', 'system');
  };

  // Reviews
  const [reviews, setReviews] = useState<Record<string, ProductReview[]>>(() => {
    const saved = localStorage.getItem('serbaada_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewingProductId, setReviewingProductId] = useState<string | null>(null);

  const addReview = (productId: string, rating: number, comment: string, images?: string[]) => {
    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      rating,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      comment,
      isVerifiedBuyer: true,
      helpfulCount: 0,
      images
    };

    setReviews(prev => ({
      ...prev,
      [productId]: [newRev, ...(prev[productId] || [])]
    }));

    const nextAllRevs = [newRev, ...(reviews[productId] || [])];
    const nextAvg = Number((nextAllRevs.reduce((acc, r) => acc + r.rating, 0) / nextAllRevs.length).toFixed(1));
    const nextCount = nextAllRevs.length;

    // Recalculate product rating
    setProducts(prev =>
      prev.map(p => {
        if (p.id === productId) {
          return {
            ...p,
            rating: nextAvg,
            reviewCount: nextCount
          };
        }
        return p;
      })
    );

    void dbRequest('/api/db/reviews', 'POST', {
      productId,
      review: newRev,
      nextRating: nextAvg,
      nextReviewCount: nextCount
    });

    triggerPushNotification('Ulasan Terkirim', 'Terima kasih atas ulasan transparan Anda untuk produk ini!', 'system');
  };

  const voteHelpfulReview = (productId: string, reviewId: string) => {
    let delta = 1;
    setReviews(prev => {
      const prodReviews = prev[productId] || [];
      const updated = prodReviews.map(r => {
        if (r.id === reviewId) {
          if (r.hasUserVoted) {
            delta = -1;
            return { ...r, helpfulCount: r.helpfulCount - 1, hasUserVoted: false };
          }
          delta = 1;
          return { ...r, helpfulCount: r.helpfulCount + 1, hasUserVoted: true };
        }
        return r;
      });
      return { ...prev, [productId]: updated };
    });
    void dbRequest(`/api/db/reviews/${encodeURIComponent(reviewId)}/vote`, 'POST', { delta });
  };

  const deleteReview = (productId: string, reviewId: string) => {
    setReviews(prev => {
      const prodReviews = prev[productId] || [];
      const updated = prodReviews.filter(r => r.id !== reviewId);
      return { ...prev, [productId]: updated };
    });

    setProducts(prev =>
      prev.map(p => {
        if (p.id === productId) {
          const remaining = (reviews[productId] || []).filter(r => r.id !== reviewId);
          const avg = remaining.length > 0 ? remaining.reduce((acc, r) => acc + r.rating, 0) / remaining.length : 5.0;
          return {
            ...p,
            rating: Number(avg.toFixed(1)),
            reviewCount: remaining.length
          };
        }
        return p;
      })
    );

    void dbRequest(`/api/db/reviews/${encodeURIComponent(reviewId)}`, 'DELETE');
    triggerPushNotification('Ulasan Dihapus', 'Ulasan pembeli berhasil dihapus.', 'system');
  };

  // CS Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('serbaada_chat');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: ChatMessage) => ({
          ...m,
          senderName: m.senderName?.replace(/Sari \([^)]+\)/g, 'CS Toko Galas')?.replace(/Sari/g, 'CS Toko Galas'),
          text: m.text?.replace(/bisa Sari bantu/g, 'bisa kami bantu')
        }));
      } catch {
        return INITIAL_CHAT;
      }
    }
    return INITIAL_CHAT;
  });

  useEffect(() => {
    localStorage.setItem('serbaada_chat', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAgentTyping, setIsAgentTyping] = useState(false);

  const sendChatMessage = (text: string, orderRef?: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: 'customer',
      senderName: currentUser.name,
      text,
      timestamp: nowTime,
      orderReference: orderRef
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (neonEnabledRef.current) {
      void dbRequest('/api/db/chat', 'POST', userMsg);
    }

    // Simulated Smart Support Agent Response
    setIsAgentTyping(true);
    setTimeout(() => {
      let reply = 'Terima kasih atas pertanyaannya! Tim CS Toko Galas siap membantu. Ada hal lain yang bisa kami pastikan untuk pesanan Anda?';
      const lower = text.toLowerCase();

      if (lower.includes('resi') || lower.includes('status') || lower.includes('lacak') || lower.includes('order')) {
        const latest = orders[0];
        if (latest) {
          reply = `Halo Kak ${currentUser.name}! Pesanan terakhir Anda (#${latest.orderNumber}) saat ini berstatus "${latest.orderStatus.toUpperCase()}". Anda bisa melacak posisi kurir di menu Riwayat Pesanan secara real-time.`;
        } else {
          reply = 'Anda belum memiliki riwayat pesanan aktif. Silakan pilih produk favorit Anda di etalase Toko Galas!';
        }
      } else if (lower.includes('ongkir') || lower.includes('gratis ongkir') || lower.includes('kirim')) {
        reply = 'Toko Galas menyediakan promo GRATIS ONGKIR dengan kode voucher "GRATISONGKIR" (potongan Rp 20.000) untuk minimal belanja Rp 75.000!';
      } else if (lower.includes('garansi') || lower.includes('retur') || lower.includes('rusak')) {
        reply = 'Semua produk di Toko Galas memiliki Garansi Resmi 100% Original & Garansi Retur 7 Hari jika barang cacat produksi dengan melampirkan video unboxing.';
      } else if (lower.includes('promo') || lower.includes('diskon') || lower.includes('voucher')) {
        reply = 'Gunakan kode voucher "GALASHEMAT" untuk diskon 15% atau "PELANGGANBARU" untuk potongan langsung Rp 25.000 di keranjang belanja!';
      } else if (lower.includes('stok') || lower.includes('ready')) {
        reply = 'Semua produk yang tampil dengan label "Stok Tersedia" di etalase Toko Galas terhubung langsung dengan sistem inventaris fisik gudang kami secara real-time!';
      }

      const agentMsg: ChatMessage = {
        id: `chat-${Date.now() + 1}`,
        sender: 'support',
        senderName: 'CS Toko Galas',
        text: reply,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
      };

      setChatMessages(prev => [...prev, agentMsg]);
      if (neonEnabledRef.current) {
        void dbRequest('/api/db/chat', 'POST', agentMsg);
      }
      setIsAgentTyping(false);
    }, 1200);
  };

  // Modals state
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isProductEditModalOpen, setIsProductEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // User Category Interactions Tracker (for smart recommendations)
  const [viewedCategories, setViewedCategories] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('galas_viewed_categories');
    return saved ? JSON.parse(saved) : { sembako: 4, listrik: 3 };
  });

  useEffect(() => {
    localStorage.setItem('galas_viewed_categories', JSON.stringify(viewedCategories));
  }, [viewedCategories]);

  const trackProductView = (product: Product) => {
    if (!product || !product.category) return;
    setViewedCategories(prev => ({
      ...prev,
      [product.category]: (prev[product.category] || 0) + 1
    }));
  };

  const resetRecommendations = () => {
    const initial = { sembako: 4, listrik: 3 };
    setViewedCategories(initial);
    localStorage.setItem('galas_viewed_categories', JSON.stringify(initial));
    triggerPushNotification('Preferensi Diperbarui', 'Rekomendasi produk telah diatur ulang ke kategori populer.', 'system');
  };

  // Compute category affinity scores based on:
  // - Purchases (orders items): +3 points per item
  // - Cart items: +2 points per item
  // - Product views: +1 point per view
  const categoryScores = useMemo(() => {
    const scores: Record<string, number> = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        const cat = item.product.category;
        scores[cat] = (scores[cat] || 0) + (item.quantity * 3);
      });
    });

    cart.forEach(item => {
      const cat = item.product.category;
      scores[cat] = (scores[cat] || 0) + (item.quantity * 2);
    });

    Object.entries(viewedCategories).forEach(([cat, count]) => {
      scores[cat] = (scores[cat] || 0) + count;
    });

    return scores;
  }, [orders, cart, viewedCategories]);

  // Dynamic Personalized Recommendations (Top 4 products tailored to user's highest affinity categories)
  const recommendedProducts = useMemo(() => {
    const scoredProducts = products.map(p => {
      const catScore = categoryScores[p.category] || 0;
      // High score for matching categories, boosted by rating, featured flag, and sales count
      const score = (catScore * 15) + (p.rating * 5) + (p.isFeatured ? 10 : 0) + (p.soldCount / 100);
      return { product: p, score };
    });

    scoredProducts.sort((a, b) => b.score - a.score);

    // Provide top 4 distinct products
    return scoredProducts.slice(0, 4).map(item => item.product);
  }, [products, categoryScores]);

  const recommendationBasis = useMemo(() => {
    const sorted = Object.entries(categoryScores)
      .filter(([_, score]) => score > 0)
      .sort((a, b) => b[1] - a[1]);

    const catNameMap: Record<string, string> = {
      sembako: 'Sembako & Minyak',
      listrik: 'Alat Listrik',
      snack: 'Jajanan & Camilan',
      minuman: 'Minuman Segar',
      perawatan: 'Sabun & Shampo',
      'rumah-tangga': 'Alat Rumah Tangga',
      'alat-tulis': 'Alat Tulis & Kantor'
    };

    if (sorted.length === 0) {
      return {
        categories: ['sembako', 'listrik'],
        reason: 'Pilihan produk terpopuler & paling dibutuhkan warga Toko Galas',
        topCategoryLabel: 'Sembako & Alat Listrik'
      };
    }

    const topNames = sorted.slice(0, 2).map(([c]) => catNameMap[c] || c);
    return {
      categories: sorted.map(([c]) => c),
      reason: `Berdasarkan kategori ${topNames.join(' & ')} yang sering Anda beli dan telusuri`,
      topCategoryLabel: topNames.join(' & ')
    };
  }, [categoryScores]);

  // Product Comparison State (Up to 3 products)
  const [comparisonProducts, setComparisonProducts] = useState<Product[]>([]);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);

  const toggleCompareProduct = (product: Product) => {
    setComparisonProducts(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      }
      if (prev.length >= 3) {
        triggerPushNotification(
          'Batas Komparasi Maksimal',
          'Anda hanya dapat membandingkan maksimal 3 produk sekaligus. Hapus salah satu terlebih dahulu.',
          'system'
        );
        return prev;
      }
      triggerPushNotification(
        'Produk Ditambahkan ke Komparasi',
        `"${product.title}" ditambahkan ke perbandingan (${prev.length + 1}/3).`,
        'system'
      );
      return [...prev, product];
    });
  };

  const removeFromComparison = (productId: string) => {
    setComparisonProducts(prev => prev.filter(p => p.id !== productId));
  };

  const clearComparison = () => {
    setComparisonProducts([]);
  };

  const isComparing = (productId: string) => {
    return comparisonProducts.some(p => p.id === productId);
  };

  // Wishlist Local Storage Synchronization Keys & Helpers
  const WISHLIST_STORAGE_KEY = 'galas_wishlist_ids';
  const getWishlistUserKey = (userId?: string) => `galas_wishlist_user_${userId || 'guest'}`;

  const loadWishlistFromStorage = (userId?: string): string[] => {
    try {
      const globalRaw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const globalIds: string[] = globalRaw ? JSON.parse(globalRaw) : [];

      let userIds: string[] = [];
      if (userId) {
        const userRaw = localStorage.getItem(getWishlistUserKey(userId));
        if (userRaw) userIds = JSON.parse(userRaw);
      }

      // Merge and deduplicate valid product string IDs
      const merged = Array.from(new Set([...globalIds, ...userIds])).filter(
        id => typeof id === 'string' && id.trim().length > 0
      );
      return merged;
    } catch (e) {
      console.warn('Failed to parse wishlist from localStorage', e);
      return [];
    }
  };

  const saveWishlistToStorage = (ids: string[], userId?: string) => {
    try {
      const sanitized = Array.from(new Set(ids)).filter(
        id => typeof id === 'string' && id.trim().length > 0
      );
      const json = JSON.stringify(sanitized);
      localStorage.setItem(WISHLIST_STORAGE_KEY, json);
      if (userId) {
        localStorage.setItem(getWishlistUserKey(userId), json);
      }
    } catch (e) {
      console.error('Failed to write wishlist to localStorage', e);
    }
  };

  // Broadcast channel for instantaneous cross-tab synchronization
  const broadcastWishlistChange = (ids: string[]) => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('galas_wishlist_sync');
        channel.postMessage({ type: 'WISHLIST_UPDATE', ids, timestamp: Date.now() });
        channel.close();
      }
    } catch {
      // BroadcastChannel optional fallback
    }
  };

  // Wishlist State (Persistent in localStorage across sessions)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    return loadWishlistFromStorage(currentUser?.id);
  });

  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Sync to disk whenever wishlist state changes
  useEffect(() => {
    saveWishlistToStorage(wishlist, currentUser?.id);
  }, [wishlist, currentUser?.id]);

  // Synchronize across browser tabs/windows using StorageEvent
  useEffect(() => {
    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === WISHLIST_STORAGE_KEY && event.newValue !== null) {
        try {
          const remoteIds = JSON.parse(event.newValue);
          if (Array.isArray(remoteIds)) {
            setWishlist(prev => {
              const isDifferent = prev.length !== remoteIds.length || !prev.every(id => remoteIds.includes(id));
              return isDifferent ? remoteIds : prev;
            });
          }
        } catch (e) {
          console.error('Error syncing wishlist from storage event', e);
        }
      }
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  // Synchronize across browser tabs/windows using BroadcastChannel
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('galas_wishlist_sync');
        channel.onmessage = (event) => {
          if (event.data?.type === 'WISHLIST_UPDATE' && Array.isArray(event.data.ids)) {
            setWishlist(prev => {
              const incoming = event.data.ids as string[];
              const isDifferent = prev.length !== incoming.length || !prev.every(id => incoming.includes(id));
              return isDifferent ? incoming : prev;
            });
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel error', e);
    }

    return () => {
      if (channel) channel.close();
    };
  }, []);

  // When currentUser changes, merge session wishlist with user's saved wishlist
  useEffect(() => {
    if (currentUser?.id) {
      const userSaved = loadWishlistFromStorage(currentUser.id);
      if (userSaved.length > 0) {
        setWishlist(prev => {
          const merged = Array.from(new Set([...prev, ...userSaved]));
          saveWishlistToStorage(merged, currentUser.id);
          return merged;
        });
      }
    }
  }, [currentUser?.id]);

  // Manual trigger to force re-synchronize from localStorage
  const syncWishlistFromStorage = () => {
    const loaded = loadWishlistFromStorage(currentUser?.id);
    setWishlist(loaded);
    broadcastWishlistChange(loaded);
  };

  const wishlistProducts = useMemo(() => {
    return products.filter(p => wishlist.includes(p.id));
  }, [products, wishlist]);

  const isInWishlist = (productId: string) => {
    return wishlist.includes(productId);
  };

  const toggleWishlist = (item: Product | string) => {
    const productId = typeof item === 'string' ? item : item.id;
    const prod = typeof item === 'string' ? products.find(p => p.id === productId) : item;
    const title = prod ? prod.title : 'Produk';

    setWishlist(prev => {
      const exists = prev.includes(productId);
      const nextWishlist = exists 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId];

      // Instant disk save to guarantee persistence across immediate tab closing
      saveWishlistToStorage(nextWishlist, currentUser?.id);
      broadcastWishlistChange(nextWishlist);
      if (neonEnabledRef.current) {
        void dbRequest('/api/db/wishlist/sync', 'POST', {
          userId: currentUser?.id || 'guest',
          productIds: nextWishlist
        });
      }

      if (exists) {
        triggerPushNotification(
          'Dihapus dari Wishlist',
          `"${title}" telah dihapus dari daftar keinginan Anda.`,
          'system'
        );
      } else {
        triggerPushNotification(
          'Ditambahkan ke Wishlist',
          `"${title}" berhasil disimpan. Tersinkronisasi aman di penyimpanan browser.`,
          'promo'
        );
      }

      return nextWishlist;
    });
  };

  const removeFromWishlist = (productId: string) => {
    const prod = products.find(p => p.id === productId);
    setWishlist(prev => {
      const nextWishlist = prev.filter(id => id !== productId);
      saveWishlistToStorage(nextWishlist, currentUser?.id);
      broadcastWishlistChange(nextWishlist);
      if (neonEnabledRef.current) {
        void dbRequest('/api/db/wishlist/sync', 'POST', {
          userId: currentUser?.id || 'guest',
          productIds: nextWishlist
        });
      }
      return nextWishlist;
    });
    if (prod) {
      triggerPushNotification(
        'Dihapus dari Wishlist',
        `"${prod.title}" telah dihapus dari daftar keinginan.`,
        'system'
      );
    }
  };

  const clearWishlist = () => {
    setWishlist([]);
    saveWishlistToStorage([], currentUser?.id);
    broadcastWishlistChange([]);
    if (neonEnabledRef.current) {
      void dbRequest('/api/db/wishlist/sync', 'POST', {
        userId: currentUser?.id || 'guest',
        productIds: []
      });
    }
    triggerPushNotification(
      'Wishlist Dikosongkan',
      'Semua produk telah dihapus dari penyimpanan sesi Wishlist Anda.',
      'system'
    );
  };

  // Price Drop Alerts / Subscriptions (Persistent in localStorage)
  const [priceAlertSubscriptions, setPriceAlertSubscriptions] = useState<PriceAlertSubscription[]>(() => {
    try {
      const saved = localStorage.getItem('galas_price_alerts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('galas_price_alerts', JSON.stringify(priceAlertSubscriptions));
    } catch (e) {
      console.error('Failed to save price alerts to localStorage', e);
    }
  }, [priceAlertSubscriptions]);

  const checkAndTriggerPriceDropAlerts = (productId: string, oldPrice: number, newPrice: number, productTitle: string) => {
    const oldPriceFmt = new Intl.NumberFormat('id-ID').format(oldPrice);
    const newPriceFmt = new Intl.NumberFormat('id-ID').format(newPrice);
    const dropAmountFmt = new Intl.NumberFormat('id-ID').format(oldPrice - newPrice);

    const matchingSubs = priceAlertSubscriptions.filter(s => s.productId === productId);

    // 1. Trigger Toast Notification
    const subscriberInfo = matchingSubs.length > 0 
      ? `Notifikasi email dikirim ke ${matchingSubs.map(s => s.email).join(', ')}.` 
      : 'Langganan notifikasi aktif.';

    triggerPushNotification(
      '🏷️ Kabar Baik: Harga Turun!',
      `Harga "${productTitle}" turun dari Rp ${oldPriceFmt} menjadi Rp ${newPriceFmt} (Hemat Rp ${dropAmountFmt})! ${subscriberInfo}`,
      'promo'
    );

    // 2. Automated Email for each subscriber
    matchingSubs.forEach(sub => {
      const emailId = `email-price-drop-${Date.now()}-${sub.id}`;
      const newEmail: EmailNotification = {
        id: emailId,
        recipientEmail: sub.email,
        subject: `📉 Harga Turun: ${productTitle} Sekarang Rp ${newPriceFmt}!`,
        previewText: `Kabar baik! Produk ${productTitle} turun dari Rp ${oldPriceFmt} jadi Rp ${newPriceFmt}.`,
        htmlContent: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
            <div style="background: linear-gradient(135deg, #0284c7, #0369a1); padding: 20px; border-radius: 12px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 20px; font-weight: 800;">Toko Galas - Notifikasi Turun Harga</h1>
              <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Penawaran Spesial Produk Incaran Anda</p>
            </div>
            <div style="padding: 24px 8px; color: #334155;">
              <p style="font-size: 14px;">Halo pelanggan setia Toko Galas,</p>
              <p style="font-size: 14px;">Anda menerima email ini karena mendaftarkan alamat <strong>${sub.email}</strong> untuk pemberitahuan penurunan harga produk berikut:</p>
              
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; margin: 18px 0;">
                <h3 style="margin: 0 0 8px 0; color: #0f172a; font-size: 16px;">${productTitle}</h3>
                <p style="margin: 4px 0; color: #64748b; text-decoration: line-through; font-size: 13px;">Harga Semula: Rp ${oldPriceFmt}</p>
                <p style="margin: 6px 0; font-size: 20px; font-weight: 800; color: #e11d48;">Harga Baru: Rp ${newPriceFmt}</p>
                <span style="display: inline-block; background: #fee2e2; color: #b91c1c; font-size: 12px; font-weight: bold; padding: 2px 8px; border-radius: 6px; margin-top: 4px;">
                  Hemat Rp ${dropAmountFmt}
                </span>
              </div>

              <p style="font-size: 13px; color: #64748b; line-height: 1.5;">Segera pesan sekarang di Toko Galas sebelum stok habis atau harga promosi berakhir!</p>
            </div>
            <div style="border-top: 1px solid #f1f5f9; padding-top: 12px; font-size: 11px; color: #94a3b8; text-align: center;">
              © 2026 Toko Galas Retail Indonesia · Segala Ada, Langsung Sampai
            </div>
          </div>
        `,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
        orderId: 'ALERT-' + productId,
        isOpened: false
      };
      setEmails(prev => [newEmail, ...prev]);
      if (neonEnabledRef.current) {
        void dbRequest('/api/db/emails', 'POST', newEmail);
      }
    });
  };

  const subscribePriceAlert = (productId: string, email: string, productTitle?: string): { success: boolean; message: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Harap masukkan alamat email yang valid.' };
    }
    const product = products.find(p => p.id === productId);
    const title = productTitle || product?.title || 'Produk';
    const currentPrice = product?.price || 0;

    const exists = priceAlertSubscriptions.some(
      sub => sub.productId === productId && sub.email.toLowerCase() === cleanEmail
    );
    if (exists) {
      return { success: false, message: `Email ${cleanEmail} sudah berlangganan notifikasi untuk produk ini.` };
    }

    const newSub: PriceAlertSubscription = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      productId,
      productTitle: title,
      email: cleanEmail,
      subscribedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      initialPrice: currentPrice
    };

    setPriceAlertSubscriptions(prev => [...prev, newSub]);
    void dbRequest('/api/db/price-alerts', 'POST', newSub);

    triggerPushNotification(
      '🔔 Notifikasi Harga Diaktifkan',
      `Berhasil berlangganan notifikasi email untuk "${title}". Anda akan menerima toast & email saat harga turun.`,
      'promo'
    );

    return { success: true, message: `Notifikasi berhasil diaktifkan untuk ${cleanEmail}!` };
  };

  const unsubscribePriceAlert = (productId: string, email?: string) => {
    setPriceAlertSubscriptions(prev => 
      prev.filter(sub => {
        if (sub.productId !== productId) return true;
        if (email && sub.email.toLowerCase() !== email.trim().toLowerCase()) return true;
        return false;
      })
    );
    void dbRequest('/api/db/price-alerts', 'DELETE', { productId, email });
    triggerPushNotification(
      '🔕 Notifikasi Dimatikan',
      'Langganan notifikasi penurunan harga untuk produk ini telah dibatalkan.',
      'promo'
    );
  };

  const isSubscribedToPriceAlert = (productId: string, email?: string): boolean => {
    if (email) {
      return priceAlertSubscriptions.some(
        sub => sub.productId === productId && sub.email.toLowerCase() === email.trim().toLowerCase()
      );
    }
    const userEmail = currentUser?.email?.toLowerCase();
    return priceAlertSubscriptions.some(
      sub => sub.productId === productId && (!userEmail || sub.email.toLowerCase() === userEmail)
    );
  };

  const simulatePriceDrop = (productId: string, discountPercent = 10) => {
    setProducts(prev => {
      const prod = prev.find(p => p.id === productId);
      if (!prod) return prev;
      const oldPrice = prod.price;
      const discountAmount = Math.max(1000, Math.round((oldPrice * (discountPercent / 100)) / 500) * 500);
      const newPrice = Math.max(1000, oldPrice - discountAmount);

      checkAndTriggerPriceDropAlerts(productId, oldPrice, newPrice, prod.title);

      const updated: Product = {
        ...prod,
        originalPrice: prod.originalPrice || oldPrice,
        price: newPrice
      };

      void dbRequest(`/api/db/products/${encodeURIComponent(productId)}`, 'PATCH', {
        price: updated.price,
        originalPrice: updated.originalPrice
      });

      setActiveProductDetail(curr => (curr?.id === productId ? updated : curr));

      return prev.map(p => (p.id === productId ? updated : p));
    });
  };

  // Bootstrap Neon PostgreSQL state & obtain initial session token on mount
  useEffect(() => {
    let active = true;
    const initNeonAndSession = async () => {
      await syncPortalSession(userRole, currentUser?.id);
      const data = await dbRequest(`/api/db/bootstrap?userId=${encodeURIComponent(currentUser?.id || 'guest')}`);
      if (!active || !data?.configured) return;

      neonEnabledRef.current = true;
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (Array.isArray(data.coupons)) {
        setCoupons(data.coupons);
      }
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
      if (data.reviews && typeof data.reviews === 'object') {
        setReviews(data.reviews);
      }
      if (Array.isArray(data.priceAlerts)) {
        setPriceAlertSubscriptions(data.priceAlerts);
      }
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
      if (Array.isArray(data.emails)) {
        setEmails(data.emails);
      }
      if (Array.isArray(data.chatMessages)) {
        setChatMessages(data.chatMessages);
      }
      if (Array.isArray(data.wishlistProductIds) && data.wishlistProductIds.length > 0) {
        setWishlist(prev => Array.from(new Set([...prev, ...data.wishlistProductIds])));
      }
    };

    void initNeonAndSession();
    return () => {
      active = false;
    };
  }, []);

  return (
    <StoreContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        currentView,
        setCurrentView,
        currentUser,
        userRole,
        switchUserRole,
        updateUserProfile,
        isLoggedIn,
        loginUser,
        loginWithCredentials,
        registerUser,
        logoutUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        authModalNotice,
        setAuthModalNotice,
        requestOrderCheckout,
        products,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        setProductStock,
        bulkUpdateStock,
        resetProductCatalog,
        activeProductDetail,
        setActiveProductDetail,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartItemCount,
        isCartOpen,
        setIsCartOpen,
        coupons,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        isCheckoutOpen,
        setIsCheckoutOpen,
        createOrder,
        createManualOrder,
        recordCashierTransaction,
        currentPaymentOrder,
        isPaymentModalOpen,
        setIsPaymentModalOpen,
        confirmPaymentSuccess,
        orders,
        updateOrderStatus,
        updatePaymentStatus,
        deleteOrder,
        activeOrderTracking,
        setActiveOrderTracking,
        reorderItems,
        todaySalesAnalytics,
        reviews,
        addReview,
        deleteReview,
        voteHelpfulReview,
        isReviewModalOpen,
        setIsReviewModalOpen,
        reviewingProductId,
        setReviewingProductId,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        unreadNotificationCount,
        activePushToast,
        dismissPushToast,
        triggerPushNotification,
        emails,
        isEmailViewerOpen,
        setIsEmailViewerOpen,
        activeEmail,
        setActiveEmail,
        openEmailByOrderId,
        chatMessages,
        sendChatMessage,
        isChatOpen,
        setIsChatOpen,
        isAgentTyping,
        recommendedProducts,
        recommendationBasis,
        categoryScores,
        trackProductView,
        resetRecommendations,
        isSecurityModalOpen,
        setIsSecurityModalOpen,
        isProductEditModalOpen,
        setIsProductEditModalOpen,
        editingProduct,
        setEditingProduct,
        comparisonProducts,
        toggleCompareProduct,
        removeFromComparison,
        clearComparison,
        isComparisonModalOpen,
        setIsComparisonModalOpen,
        isComparing,
        wishlist,
        wishlistProducts,
        wishlistCount: wishlist.length,
        isWishlistOpen,
        setIsWishlistOpen,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        syncWishlistFromStorage,
        priceAlertSubscriptions,
        subscribePriceAlert,
        unsubscribePriceAlert,
        isSubscribedToPriceAlert,
        simulatePriceDrop
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};

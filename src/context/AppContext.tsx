import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CartItem } from '../types';
import { formatVnd } from '../utils/imageFallback';

const CART_STORAGE_KEY = 'fb_cart_items';
const BOOKMARKS_STORAGE_KEY = 'flowerbox_saved_blogs';

export interface AddToCartInput {
  id: number | string;
  title: string;
  sku: string;
  price: number;
  formatted_price?: string;
  image: string;
}

interface ToastState {
  message: string;
  visible: boolean;
}

interface AppContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: AddToCartInput, quantity?: number) => void;
  updateCartQty: (id: number | string, delta: number) => void;
  removeCartItem: (id: number | string) => void;
  clearCart: () => void;
  checkoutDemo: () => void;
  checkoutViaZalo: () => void;
  savedSlugs: string[];
  isBookmarked: (slug: string) => boolean;
  toggleBookmark: (slug: string) => void;
  clearBookmarks: () => void;
  isBookmarksOpen: boolean;
  openBookmarks: () => void;
  closeBookmarks: () => void;
  isCategoryDrawerOpen: boolean;
  openCategoryDrawer: () => void;
  closeCategoryDrawer: () => void;
  toast: ToastState;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => readStoredJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [savedSlugs, setSavedSlugs] = useState<string[]>(() =>
    readStoredJson<string[]>(BOOKMARKS_STORAGE_KEY, [])
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);

  const [toast, setToast] = useState<ToastState>({ message: '', visible: false });
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(savedSlugs));
    } catch {
      // ignore storage errors
    }
  }, [savedSlugs]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openBookmarks = useCallback(() => setIsBookmarksOpen(true), []);
  const closeBookmarks = useCallback(() => setIsBookmarksOpen(false), []);

  const openCategoryDrawer = useCallback(() => setIsCategoryDrawerOpen(true), []);
  const closeCategoryDrawer = useCallback(() => setIsCategoryDrawerOpen(false), []);

  const addToCart = useCallback(
    (item: AddToCartInput, quantity = 1) => {
      const safeQty = Math.max(1, quantity);
      setCart((prev) => {
        const existingIndex = prev.findIndex((i) => i.id === item.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + safeQty,
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: item.id,
            title: item.title,
            sku: item.sku,
            price: item.price,
            formatted_price: item.formatted_price || formatVnd(item.price),
            image: item.image,
            quantity: safeQty,
          },
        ];
      });
      showToast(`🌸 Đã thêm "${item.title}" vào giỏ hoa!`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((id: number | string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback(
    (id: number | string) => {
      setCart((prev) => prev.filter((item) => item.id !== id));
      showToast('Đã xóa sản phẩm khỏi giỏ hoa');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const checkoutDemo = useCallback(() => {
    if (cart.length === 0) {
      showToast('🌸 Hãy chọn ít nhất một bó hoa trước nhé!');
      return;
    }
    setCart([]);
    setIsCartOpen(false);
    showToast('✨ Đặt hoa thành công! Florist sẽ gửi ảnh duyệt mẫu qua Zalo trong 15 phút.');
  }, [cart.length, showToast]);

  const checkoutViaZalo = useCallback(() => {
    if (cart.length === 0) {
      showToast('Giỏ hoa của bạn đang trống!');
      return;
    }
    let msg = 'Xin chào Flower Box, tôi muốn đặt các mẫu hoa sau:\n';
    let total = 0;
    cart.forEach((item, idx) => {
      const sub = item.price * item.quantity;
      total += sub;
      msg += `${idx + 1}. ${item.title} (${item.sku}) - SL: ${item.quantity} - Đơn giá: ${item.formatted_price}\n`;
    });
    msg += `\nTổng giá trị dự kiến: ${formatVnd(total)}.\nVui lòng tư vấn thủ tục đặt hoa và giao nhận giúp tôi.`;
    window.open('https://zalo.me/02866600707?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  }, [cart, showToast]);

  const isBookmarked = useCallback((slug: string) => savedSlugs.includes(slug), [savedSlugs]);

  const toggleBookmark = useCallback(
    (slug: string) => {
      setSavedSlugs((prev) => {
        const exists = prev.includes(slug);
        if (exists) {
          showToast('Đã xóa bài viết khỏi danh sách lưu');
          return prev.filter((s) => s !== slug);
        }
        showToast('❤️ Đã lưu bài viết vào danh sách yêu thích');
        return [...prev, slug];
      });
    },
    [showToast]
  );

  const clearBookmarks = useCallback(() => {
    setSavedSlugs([]);
    showToast('Đã xóa tất cả bài viết đã lưu');
  }, [showToast]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      cart,
      cartCount,
      cartTotal,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      checkoutDemo,
      checkoutViaZalo,
      savedSlugs,
      isBookmarked,
      toggleBookmark,
      clearBookmarks,
      isBookmarksOpen,
      openBookmarks,
      closeBookmarks,
      isCategoryDrawerOpen,
      openCategoryDrawer,
      closeCategoryDrawer,
      toast,
      showToast,
    }),
    [
      cart,
      cartCount,
      cartTotal,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      checkoutDemo,
      checkoutViaZalo,
      savedSlugs,
      isBookmarked,
      toggleBookmark,
      clearBookmarks,
      isBookmarksOpen,
      openBookmarks,
      closeBookmarks,
      isCategoryDrawerOpen,
      openCategoryDrawer,
      closeCategoryDrawer,
      toast,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

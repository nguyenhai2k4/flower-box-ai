import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { FloristChatProvider } from './context/FloristChatContext';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';
import { ToastNotification } from './components/layout/ToastNotification';
import { FloatingFloristChat } from './components/chat/FloatingFloristChat';
import { HomePage } from './pages/HomePage';

const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const BlogsPage = lazy(() =>
  import('./pages/BlogsPage').then((m) => ({ default: m.BlogsPage }))
);

const HOME_SECTION_HASHES = new Set([
  'hero-boutiques',
  'brand-trust',
  'services',
  'products',
  'ai-studio',
  'journal',
  'contract-form',
]);

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const id = hash.slice(1);
    if (pathname === '/' && HOME_SECTION_HASHES.has(id)) {
      const timer = window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [pathname, hash]);

  return null;
};

const PageFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center px-4">
    <div className="glass-panel px-8 py-6 flex flex-col items-center gap-3">
      <div className="w-9 h-9 rounded-full border-2 border-forest border-t-transparent animate-spin" />
      <p className="font-serif italic text-lg text-charcoal">Đang tải không gian hoa...</p>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppProvider>
        <FloristChatProvider>
          <ScrollManager />
          <AmbientBackground />
          <Header />

          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          <Footer />
          <CartDrawer />
          <FloatingFloristChat />
          <ToastNotification />
        </FloristChatProvider>
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;

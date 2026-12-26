/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { BrandsPage } from './pages/BrandsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WholesalePage } from './pages/WholesalePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-white text-[#242424]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/men"
                element={
                  <CatalogPage
                    audience="men"
                    title="Men's Footwear"
                    subtitle="Breathable athletic runners, handcrafted Pakistani leather Oxfords, and imported retro court sneakers."
                  />
                }
              />
              <Route
                path="/women"
                element={
                  <CatalogPage
                    audience="women"
                    title="Women's Footwear"
                    subtitle="Minimalist leather court sneakers, lightweight running shoes, and everyday terrace classics."
                  />
                }
              />
              <Route
                path="/kids"
                element={
                  <CatalogPage
                    audience="kids"
                    title="Kids' Footwear"
                    subtitle="Reinforced school sneakers, cushioned turf runners, and durable strap trainers built for daily play."
                  />
                }
              />
              <Route
                path="/shop"
                element={
                  <CatalogPage
                    title="All Footwear"
                    subtitle="Browse our complete retail and wholesale catalog across locally manufactured Pakistani houses and international brands."
                  />
                }
              />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/wholesale" element={<WholesalePage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <Toast />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

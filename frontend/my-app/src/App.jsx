/**
 * App root — wraps router with AuthProvider, ThemeProvider, ProductProvider, CampaignProvider, SavedProductsProvider.
 */
import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './store/AuthContext';
import { ThemeProvider } from './store/ThemeContext';
import { ProductProvider } from './store/ProductContext';
import { CampaignProvider } from './store/CampaignContext';
import { SavedProductsProvider } from './store/SavedProductsContext';
import { ShopProvider } from './store/ShopContext';
import { Toaster } from 'react-hot-toast';
import router from './routes/AppRoutes';
import InitialLoader from './components/public/InitialLoader';

function AffiliateTracker() {
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const ref = searchParams.get('ref');
      if (ref) {
        // Save to cookie for 30 days
        const d = new Date();
        d.setTime(d.getTime() + (30*24*60*60*1000));
        document.cookie = `dealwear_affiliate_ref=${ref};expires=${d.toUTCString()};path=/;SameSite=Lax`;
      }
    } catch (error) {
      console.error(error);
    }
  }, []);
  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <ProductProvider>
            <CampaignProvider>
              <ShopProvider>
                <SavedProductsProvider>
                  <AffiliateTracker />
                  <InitialLoader />
                  <RouterProvider router={router} />
                  <Toaster 
                    position="top-right"
                    toastOptions={{
                      duration: 4000
                    }}
                  />
                </SavedProductsProvider>
              </ShopProvider>
            </CampaignProvider>
          </ProductProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

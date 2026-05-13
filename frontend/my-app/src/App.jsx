/**
 * App root — wraps router with AuthProvider, ThemeProvider, ProductProvider, CampaignProvider, SavedProductsProvider.
 */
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

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <ProductProvider>
            <CampaignProvider>
              <ShopProvider>
                <SavedProductsProvider>
                  <RouterProvider router={router} />
                  <Toaster 
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      style: {
                        background: '#1e293b',
                        color: '#fff',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.1)'
                      },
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

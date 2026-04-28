/**
 * App root — wraps router with AuthProvider, ThemeProvider, ProductProvider, CampaignProvider, SavedProductsProvider.
 */
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ThemeProvider } from './store/ThemeContext';
import { ProductProvider } from './store/ProductContext';
import { CampaignProvider } from './store/CampaignContext';
import { SavedProductsProvider } from './store/SavedProductsContext';
import router from './routes/AppRoutes';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProductProvider>
          <CampaignProvider>
            <SavedProductsProvider>
              <RouterProvider router={router} />
            </SavedProductsProvider>
          </CampaignProvider>
        </ProductProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

/**
 * App root — wraps router with AuthProvider, ThemeProvider, ProductProvider, CampaignProvider.
 */
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ThemeProvider } from './store/ThemeContext';
import { ProductProvider } from './store/ProductContext';
import { CampaignProvider } from './store/CampaignContext';
import router from './routes/AppRoutes';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProductProvider>
          <CampaignProvider>
            <RouterProvider router={router} />
          </CampaignProvider>
        </ProductProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

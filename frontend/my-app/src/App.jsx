/**
 * App root — wraps router with AuthProvider.
 */
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import router from './routes/AppRoutes';

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

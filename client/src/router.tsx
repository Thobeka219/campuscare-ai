import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminRoute, ProtectedRoute } from './components/ProtectedRoute';
import { Landing } from './pages/Landing';
import { FindSupport } from './pages/FindSupport';
import { RecommendationResult } from './pages/RecommendationResult';
import { ServicesDirectory } from './pages/ServicesDirectory';
import { History } from './pages/History';
import { PrivacyEmergency } from './pages/PrivacyEmergency';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminServiceManagement } from './pages/admin/AdminServiceManagement';
import { NotFound } from './pages/NotFound';

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/services', element: <ServicesDirectory /> },
      { path: '/privacy-emergency', element: <PrivacyEmergency /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/find-support', element: <FindSupport /> },
          {
            path: '/recommendation/:requestId',
            element: <RecommendationResult />,
          },
          { path: '/history', element: <History /> },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          { path: '/admin', element: <AdminDashboard /> },
          { path: '/admin/services', element: <AdminServiceManagement /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import {
  AdminRoute,
  ProtectedRoute,
  StudentRoute,
} from './components/ProtectedRoute';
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
        // Student-only workflows: admins are redirected to /admin.
        element: <StudentRoute />,
        children: [
          { path: '/find-support', element: <FindSupport /> },
          { path: '/history', element: <History /> },
        ],
      },
      {
        // Owner or admin (admins open recommendations for case review);
        // the backend enforces ownership with 404s.
        element: <ProtectedRoute />,
        children: [
          {
            path: '/recommendation/:requestId',
            element: <RecommendationResult />,
          },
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

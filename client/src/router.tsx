import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { FindSupport } from './pages/FindSupport';
import { RecommendationResult } from './pages/RecommendationResult';
import { ServicesDirectory } from './pages/ServicesDirectory';
import { History } from './pages/History';
import { PrivacyEmergency } from './pages/PrivacyEmergency';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminServiceManagement } from './pages/admin/AdminServiceManagement';
import { NotFound } from './pages/NotFound';

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/find-support', element: <FindSupport /> },
      { path: '/recommendation/:requestId', element: <RecommendationResult /> },
      { path: '/services', element: <ServicesDirectory /> },
      { path: '/history', element: <History /> },
      { path: '/privacy-emergency', element: <PrivacyEmergency /> },
      { path: '/admin', element: <AdminDashboard /> },
      { path: '/admin/services', element: <AdminServiceManagement /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

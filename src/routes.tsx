
import { useEffect } from 'react';
import {
  createBrowserRouter,
  Link,
  Outlet,
  useLocation,
} from 'react-router';

import { Navbar } from '@/components/layout/Navbar';
import {
  GuestRoute,
  ProtectedRoute,
} from '@/components/ProtectedRoute';

import { FavoritesProvider } from '@/context/FavoritesContext';

import Home from '@/pages/Home';
import About from '@/pages/About';
import Properties from '@/pages/Properties';
import PropertyDetails from '@/pages/PropertyDetails';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Favorites from '@/pages/Favorites';

import AgentDashboard from '@/pages/agent/AgentDashboard';
import AgentMyProperties from '@/pages/agent/AgentMyProperties';
import AgentAddProperty from '@/pages/agent/AgentAddProperty';
import AgentProfile from '@/pages/agent/AgentProfile';
import AgentInquiries from '@/pages/agent/AgentInquiries';
import AgentViewings from '@/pages/agent/AgentViewings';
import AgentDeals from '@/pages/agent/AgentDeals';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminAgents from '@/pages/admin/AdminAgents';
import AdminProperties from '@/pages/admin/AdminProperties';
import AdminApprovals from '@/pages/admin/AdminApprovals';
import AdminStatistics from '@/pages/admin/AdminStatistics';
import AdminAgentApplications from '@/pages/admin/AdminAgentApplications';
import AdminInquiries from '@/pages/admin/AdminInquiries';
import AdminViewings from '@/pages/admin/AdminViewings';
import AdminDeals from '@/pages/admin/AdminDeals';
import AdminReports from '@/pages/admin/AdminReports';

import Account from '@/pages/account/Account';

import { trackPageView } from '@/utils/analytics';

// Root Layout
function Root() {
  const { pathname } = useLocation();

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return (
    <FavoritesProvider>
      <Outlet />
    </FavoritesProvider>
  );
}

// Public Layout
function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}

// Status Page
function StatusPage({
  code,
  title,
  text,
}: {
  code: string;
  title: string;
  text: string;
}) {
  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center text-center px-4">
      <div>
        <div className="text-7xl font-bold text-navy-100 font-display">
          {code}
        </div>

        <h1 className="text-2xl font-bold text-navy font-display mt-2">
          {title}
        </h1>

        <p className="text-slate-500 text-sm mt-2">
          {text}
        </p>

        <Link
          to="/"
          className="mt-4 inline-block px-5 py-2.5 bg-navy text-white rounded-lg text-sm font-semibold hover:bg-navy-light transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

// Error Pages
const NotFound = () => (
  <StatusPage
    code="404"
    title="Page Not Found"
    text="The page you're looking for doesn't exist."
  />
);

const Forbidden = () => (
  <StatusPage
    code="403"
    title="Access Denied"
    text="You don't have permission to view this page."
  />
);

// Application Routes
export const router = createBrowserRouter([
  {
    Component: Root,

    children: [
      // Public Routes
      {
        path: '/',
        Component: PublicLayout,

        children: [
          {
            index: true,
            Component: Home,
          },
          {
            path: 'about',
            Component: About,
          },
          {
            path: 'properties',
            Component: Properties,
          },
          {
            path: 'properties/:id',
            Component: PropertyDetails,
          },
          {
            path: 'forbidden',
            Component: Forbidden,
          },

          // Protected User Routes
          {
            Component: ProtectedRoute,
            children: [
              {
                path: 'favorites',
                Component: Favorites,
              },
              {
                path: 'account',
                Component: Account,
              },
            ],
          },

          {
            path: '*',
            Component: NotFound,
          },
        ],
      },

      // Guest Routes
      {
        Component: GuestRoute,

        children: [
          {
            path: '/login',
            Component: Login,
          },
          {
            path: '/register',
            Component: Register,
          },
        ],
      },

      // Agent Routes
      {
        element: <ProtectedRoute roles={['agent']} />,

        children: [
          {
            path: '/agent',
            Component: AgentDashboard,
          },
          {
            path: '/agent/properties',
            Component: AgentMyProperties,
          },
          {
            path: '/agent/properties/add',
            Component: AgentAddProperty,
          },
          {
            path: '/agent/properties/edit/:id',
            Component: AgentAddProperty,
          },
          {
            path: '/agent/profile',
            Component: AgentProfile,
          },
          {
            path: '/agent/inquiries',
            Component: AgentInquiries,
          },
          {
            path: '/agent/viewings',
            Component: AgentViewings,
          },
          {
            path: '/agent/deals',
            Component: AgentDeals,
          },
        ],
      },

      // Admin Routes
      {
        element: <ProtectedRoute roles={['admin']} />,

        children: [
          {
            path: '/admin',
            Component: AdminDashboard,
          },
          {
            path: '/admin/users',
            Component: AdminUsers,
          },
          {
            path: '/admin/agents',
            Component: AdminAgents,
          },
          {
            path: '/admin/properties',
            Component: AdminProperties,
          },
          {
            path: '/admin/approvals',
            Component: AdminApprovals,
          },
          {
            path: '/admin/statistics',
            Component: AdminStatistics,
          },
          {
            path: '/admin/agent-applications',
            Component: AdminAgentApplications,
          },
          {
            path: '/admin/inquiries',
            Component: AdminInquiries,
          },
          {
            path: '/admin/viewings',
            Component: AdminViewings,
          },
          {
            path: '/admin/deals',
            Component: AdminDeals,
          },
          {
            path: '/admin/reports',
            Component: AdminReports,
          },
        ],
      },
    ],
  },
]);

import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { UserDashboard } from '@/pages/Dashboard';
import { LoginPage } from '@/pages/Login';
import { SignupPage } from '@/pages/Signup';
import { LandingPage } from '@/pages/LandingPage';
import {BookARide} from '@/pages/BookARide';
import {CentralDashboard} from '@/pages/CentralDashboard';
// Define application routes
const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/book-a-ride',
    element: <BookARide />,
  },
  {
    path: '/userdashboard',
    element: <UserDashboard />,
    // Future Note: You can add an errorElement: <NotFoundPage /> here
  },
  {
    path: '/centraldashboard',
    element: <CentralDashboard />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
  },
  {
    /* Catch-all route to redirect invalid URLs back to the dashboard */
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export const App: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default App;
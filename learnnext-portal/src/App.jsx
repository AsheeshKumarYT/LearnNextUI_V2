import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { RoleRouter } from '@/routes/RoleRouter';
import { PwaUpdater } from '@/components/pwa/PwaPrompts';

/** App = providers + routes. Keep UI out of this file. */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        {/* Installed app: registers the service worker on every page; "New version available" toast */}
        <PwaUpdater />
        <AuthProvider>
          {/* The router sits inside auth: its addresses start with the signed-in portal (/training-partner/…) */}
          <RoleRouter>
            <NotificationProvider>
              <AppRoutes />
            </NotificationProvider>
          </RoleRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

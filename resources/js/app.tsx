import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AuthLayout from '@/layouts/auth-layout';
import AppLayout from '@/layouts/app-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const names = ['welcome', 'contact'];


createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
      switch (true) {
          case names.includes(name):
              return null;

          case name.startsWith('auth/'):
          case name.startsWith('onboarding/'):
              return AuthLayout;
          default:
              return AppLayout;
      }

    },
    // withApp(app) {
    //     return (
    //         <TooltipProvider delayDuration={0}>
    //             {app}
    //             <Toaster richColors />
    //         </TooltipProvider>
    //     );
    // },
    progress: {
        color: '#4B5563',
    },
});

initializeTheme();

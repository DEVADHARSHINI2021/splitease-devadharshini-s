import { useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

/** Renders Google Identity Services sign-in; hidden when no client ID is set. */
export default function GoogleButton() {
  const { loginWithGoogle } = useAuth();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = '';

    const init = () => {
      if (!window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          loginWithGoogle(response.credential).catch(() => {
            // error surfaces via the form-level handler around the button
          });
        },
      });
      window.google.accounts.id.renderButton(container, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
      });
    };

    if (window.google) {
      init();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = init;
      document.head.appendChild(script);
    }

    return () => {
      container.innerHTML = '';
    };
  }, [clientId, loginWithGoogle]);

  if (!clientId) return null;

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-stone-200 dark:bg-stone-600" />
        <span className="text-xs font-medium text-ink-soft dark:text-ink-muted">or</span>
        <span className="h-px flex-1 bg-stone-200 dark:bg-stone-600" />
      </div>
      <div ref={containerRef} className="flex justify-center" />
    </>
  );
}

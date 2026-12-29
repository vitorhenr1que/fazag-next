import type { AppProps } from 'next/app'
import '../styles/global.scss'
import '../styles/portal.css'
import { Header } from '../components/Header'
import Footer from '../components/Footer'
import Script from 'next/script'
import { useRouter } from 'next/router'
import { AuthProvider } from '../contexts/AuthContext'
import { useEffect } from 'react'
import { isMaintenanceExempt } from '../services/maintenance'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  useEffect(() => {
    if (isMaintenanceExempt(window.location.pathname)) return;
    const showingMaintenance = router.pathname === '/manutencao';
    const controller = new AbortController();

    async function checkStatus() {
      try {
        const response = await fetch('/api/maintenance', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const { enabled } = await response.json();
        if (typeof enabled === 'boolean' && enabled !== showingMaintenance && !controller.signal.aborted) {
          window.location.reload();
        }
      } catch {
        // A próxima navegação será verificada pelo middleware.
      }
    }

    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('site-maintenance') : null;
    channel?.addEventListener('message', checkStatus);
    window.addEventListener('focus', checkStatus);
    return () => {
      controller.abort();
      channel?.close();
      window.removeEventListener('focus', checkStatus);
    };
  }, [router.pathname]);

  if (router.pathname === '/manutencao') {
    return <Component {...pageProps} />;
  }

  const showLayout = !['/consulta-diploma', '/consulta-historico'].includes(router.pathname) && !router.pathname.startsWith('/admin');

  return (
    <AuthProvider>
      {showLayout && <Header/>}
      {showLayout ? <div className="portal-body" id="conteudo" tabIndex={-1}><Component {...pageProps}/></div> : <Component {...pageProps}/> }
      {showLayout && <Footer/>}

      <Script
        src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.0-beta1/dist/js/bootstrap.bundle.min.js"
        integrity="sha384-ygbV9kiqUc6oa4msXn9868pTtWMgiQaeYH7/t7LECLbyPA2x65Kgf80OJFdroafW"
        crossOrigin="anonymous"
      />
    </AuthProvider>
  )
}

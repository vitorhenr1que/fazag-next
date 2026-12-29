import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft, ArrowSquareOut } from 'phosphor-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from '../../styles/admin-dashboard.module.scss';

function SiteSettings() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  async function loadOrSave(next?: boolean, signal?: AbortSignal) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/maintenance', next === undefined
        ? { signal, cache: 'no-store' }
        : {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled: next }),
          });
      const data = await response.json();
      if (!response.ok || typeof data.enabled !== 'boolean') {
        setError(data.error || 'Não foi possível consultar a manutenção.');
        setEnabled(null);
        return;
      }
      setEnabled(data.enabled);
      if (next !== undefined && typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('site-maintenance');
        channel.postMessage(data.enabled);
        channel.close();
      }
    } catch {
      if (signal?.aborted) return;
      setEnabled(null);
      setError('Não foi possível confirmar o estado do site.');
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadOrSave(undefined, controller.signal);
    return () => controller.abort();
  }, []);

  function handleClick() {
    if (enabled === null) return loadOrSave();
    const action = enabled ? 'Desativar a manutenção e reabrir o site?' : 'Ativar a manutenção para os visitantes?';
    if (window.confirm(action)) loadOrSave(!enabled);
  }

  return (
    <section className={styles.settings} aria-labelledby="settings-title">
      <div>
        <h2 id="settings-title" className={styles.moduleTitle}>Modo de manutenção</h2>
        <strong aria-live="polite">
          {error || (enabled === null ? 'Consultando site…' : enabled ? 'Manutenção ativa' : 'Site no ar')}
        </strong>
        <p className={styles.moduleDescription}>
          Durante a manutenção, o painel, o calendário acadêmico e as consultas de diploma e histórico continuam disponíveis.
        </p>
      </div>
      <button className={styles.courseShortcut} disabled={busy} onClick={handleClick}>
        {busy ? (enabled === null ? 'Carregando…' : 'Salvando…') :
          enabled === null ? 'Tentar novamente' : enabled ? 'Desativar manutenção' : 'Ativar manutenção'}
      </button>
    </section>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user?.isSuperAdmin) {
      router.replace(user ? '/admin' : '/admin/login');
    }
  }, [user, loading, router]);

  if (loading || !user?.isSuperAdmin) {
    return <div className={styles.loadingScreen}>Verificando acesso…</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      <Head><title>Configurações do site | Admin</title></Head>
      <main className={styles.settingsPage}>
        <Link href="/admin"><ArrowLeft size={18} /> Voltar ao painel</Link>
        <h1 className={styles.title}>Configurações do site</h1>
        <SiteSettings />
        <Link href="/" target="_blank" rel="noopener noreferrer" prefetch={false}>
          Ver site em nova aba <ArrowSquareOut size={18} />
        </Link>
      </main>
    </div>
  );
}

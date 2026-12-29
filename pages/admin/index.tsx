import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import styles from '../../styles/admin-dashboard.module.scss';
import { Calendar, SignOut, User, Layout, ArrowRight, ChatCircleText, Files, BookOpen, Users, TreeStructure, UserPlus } from 'phosphor-react';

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
        <h2 id="settings-title" className={styles.moduleTitle}>Configurações do site</h2>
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

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading, logout, hasPermission } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/admin/login');
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
  };

  if (loading || !user) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.spinner} />
        <p>Carregando painel...</p>
      </div>
    );
  }

  const modules = [
    {
      title: 'Banners da página inicial',
      description: 'Edite as imagens, textos e links do carrossel e escolha a ordem de exibição.',
      icon: <Layout size={32} />,
      link: '/admin/banners',
      color: '#7c3aed',
      permission: 'home_banners' as const,
    },
    {
      title: 'Cursos',
      description: 'Gerencie informações, publicação, grades, corpo docente e matrizes curriculares.',
      icon: <BookOpen size={32} />,
      link: '/admin/cursos',
      color: '#175cd3',
      permission: 'courses' as const,
    },
    {
      title: 'Calendario Academico',
      description: 'Gerencie eventos, feriados e prazos do semestre letivo.',
      icon: <Calendar size={32} />,
      link: '/admin/calendario-academico',
      color: '#3b82f6',
      permission: 'academic_calendar' as const,
    },
    {
      title: 'NUSP - Agendamentos',
      description: 'Configure dias de atendimento e visualize consultas agendadas.',
      icon: <User size={32} />,
      link: '/admin/nusp',
      color: '#10b981',
      permission: 'nusp' as const,
    },
    {
      title: 'Junte-se a nós',
      description: 'Consulte os alunos que fizeram indicações e veja quem cada um indicou.',
      icon: <UserPlus size={32} />,
      link: '/admin/junte-se',
      color: '#0891b2',
      permission: 'referrals' as const,
    },
    {
      title: 'Ouvidoria',
      description: 'Acesse registros, relatorios detalhados e graficos da ouvidoria.',
      icon: <ChatCircleText size={32} />,
      link: '/admin/ouvidoria',
      color: '#f59e0b',
      permission: 'ombudsman' as const,
    },
    {
      title: 'Publicacoes Institucionais',
      description: 'Envie PDFs e imagens para visualizacao no site e no aplicativo.',
      icon: <Files size={32} />,
      link: '/admin/publicacoes-institucionais',
      color: '#8b5cf6',
      permission: 'institutional_publications' as const,
    },
    {
      title: 'Organograma Institucional',
      description: 'Gerencie cargos, responsáveis, setores e vínculos da estrutura institucional.',
      icon: <TreeStructure size={32} />,
      link: '/admin/organograma',
      color: '#0f766e',
      permission: 'organization_chart' as const,
    },
  ].filter((module) => hasPermission(module.permission));

  const navItems = modules.map((module) => ({
    label: module.title,
    link: module.link,
    icon: module.icon,
  }));

  return (
    <div className={styles.dashboardContainer}>
      <Head>
        <title>Admin | Painel de Controle</title>
      </Head>

      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>FAZAG</div>
          <p className={styles.badge}>Admin</p>
        </div>

        <nav className={styles.nav}>
          <div className={`${styles.navItem} ${styles.active}`}>
            <Layout size={20} />
            Dashboard
          </div>
          {navItems.map((item) => (
            <div key={item.link} className={styles.navItem} onClick={() => router.push(item.link)}>
              {React.cloneElement(item.icon, { size: 20 })}
              <span>{item.label}</span>
            </div>
          ))}
          {user.isSuperAdmin && (
            <div className={styles.navItem} onClick={() => router.push('/admin/usuarios')}>
              <Users size={20} />
              <span>Usuários</span>
            </div>
          )}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>
              <User size={20} />
            </div>
            <div className={styles.userDetails}>
              <p className={styles.userName}>{user.name || 'Administrador'}</p>
              <p className={styles.userEmail}>{user.email}</p>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <SignOut size={20} />
            Sair
          </button>
        </div>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Bem-vindo, {user.name?.split(' ')[0]}</h1>
            <p className={styles.subtitle}>O que voce deseja gerenciar hoje?</p>
            {hasPermission('courses') && (
              <button className={styles.courseShortcut} onClick={() => router.push('/admin/cursos')}>
                <BookOpen size={20} />
                Gerenciar informações e arquivos dos cursos
                <ArrowRight size={18} />
              </button>
            )}
          </div>
          <div className={styles.date}>
            {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
          </div>
        </header>

        {user.isSuperAdmin && <SiteSettings />}

        <div className={styles.moduleGrid}>
          {modules.map((module, idx) => (
            <div
              key={idx}
              className={styles.moduleCard}
              onClick={() => router.push(module.link)}
            >
              <div className={styles.moduleIcon} style={{ color: module.color }}>
                {module.icon}
              </div>
              <div className={styles.moduleInfo}>
                <h2 className={styles.moduleTitle}>{module.title}</h2>
                <p className={styles.moduleDescription}>{module.description}</p>
              </div>
              <div className={styles.moduleArrow}>
                <ArrowRight size={24} />
              </div>
            </div>
          ))}

          {user.isSuperAdmin && (
            <div className={styles.moduleCard} onClick={() => router.push('/admin/usuarios')}>
              <div className={styles.moduleIcon} style={{ color: '#ec4899' }}>
                <Users size={32} />
              </div>
              <div className={styles.moduleInfo}>
                <h2 className={styles.moduleTitle}>Usuários administrativos</h2>
                <p className={styles.moduleDescription}>Crie usuários, defina acessos e altere senhas.</p>
              </div>
              <div className={styles.moduleArrow}><ArrowRight size={24} /></div>
            </div>
          )}

          <div className={`${styles.moduleCard} ${styles.disabled}`}>
            <div className={styles.moduleIcon}>
              <Layout size={32} />
            </div>
            <div className={styles.moduleInfo}>
              <h2 className={styles.moduleTitle}>Outros Modulos</h2>
              <p className={styles.moduleDescription}>Em breve novos recursos estarao disponiveis.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

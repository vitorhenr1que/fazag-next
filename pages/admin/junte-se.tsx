import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowClockwise, ArrowElbowDownRight, CalendarBlank, CaretDown, Check,
  Copy, MagnifyingGlass, Phone, SortAscending, UserPlus, Users, X,
} from 'phosphor-react';
import { useAdminPermission } from '../../hooks/useAdminPermission';
import type { Referral } from '../api/junte-se-a-nos';
import styles from '../../styles/admin-junte-se.module.scss';

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Bahia' });
const missingPeriod = 'Sem período';

function filterReferrals(rows: Referral[], search: string, semester: string, capturePeriod: string) {
  const query = normalize(search);
  const groups = new Map<string, Referral[]>();
  const semesters = new Set<string>(capturePeriod ? [capturePeriod] : []);
  let missing = 0;
  const matches = rows.filter(row => {
    if (row.period) semesters.add(row.period);
    else missing++;
    if (semester && semester !== (row.period || missingPeriod)) return false;
    const fields = [row.nome_aluno, row.numero_matricula, row.curso_aluno, row.nome_indicado, row.curso_indicado, row.telefone_indicado];
    const digits = query.replace(/\D/g, '');
    const phoneMatch = digits && /^[\d\s()+.-]+$/.test(query) && row.telefone_indicado.replace(/\D/g, '').includes(digits);
    if (!phoneMatch && !fields.some(field => normalize(field).includes(query))) return false;

    const key = row.numero_matricula.trim();
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
    return true;
  });
  return { matches, groups: Array.from(groups.values()), semesters: Array.from(semesters).sort().reverse(), missing };
}

function Contact({ row, showStudent }: { row: Referral; showStudent: boolean }) {
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 2200);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(row.telefone_indicado);
      setFeedback('Copiado');
    } catch {
      setFeedback('Copie o número manualmente');
    }
  }

  return (
    <li className={styles.contact}>
      <div>
        <strong>{row.nome_indicado}</strong>
        <small>{row.curso_indicado} · {row.period ? `Ingresso ${row.period}` : missingPeriod}</small>
      </div>
      {showStudent && <div><span className={styles.mobile}>Indicado por </span>{row.nome_aluno}<small>Matrícula {row.numero_matricula}</small></div>}
      <div className={styles.phone}>
        <a href={`tel:${row.telefone_indicado.replace(/[^\d+]/g, '')}`}><Phone size={16} />{row.telefone_indicado}</a>
        <button onClick={copy} title="Copiar telefone" aria-label={`Copiar telefone de ${row.nome_indicado}`}>
          {feedback === 'Copiado' ? <Check size={18} /> : <Copy size={18} />}
        </button>
        <span role="status">{feedback}</span>
      </div>
      <time dateTime={row.data}>{dateFormat.format(new Date(row.data))}</time>
    </li>
  );
}

export default function AdminReferrals() {
  const { allowed, loading } = useAdminPermission('referrals');
  const [rows, setRows] = useState<Referral[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [capturePeriod, setCapturePeriod] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const semester = selectedPeriod ?? capturePeriod;
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(true);
  const [contacts, setContacts] = useState(false);
  const [order, setOrder] = useState('recent');

  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    setBusy(true);
    setError('');
    fetch('/api/junte-se-a-nos', { signal: controller.signal })
      .then(async response => {
        const body = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) setRows(null);
          setError(body.error || 'Erro ao consultar as indicações.');
        } else {
          setCapturePeriod(body.period);
          setRows(body.rows);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Não foi possível carregar as indicações. Tente atualizar a página.');
      })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [allowed, reload]);

  if (loading || !allowed) return <div className={styles.loading}>Verificando acesso...</div>;

  const { groups, matches, semesters, missing } = filterReferrals(rows || [], search, semester, capturePeriod);
  const sort = contacts && order === 'count' ? 'recent' : order;
  if (sort === 'count') groups.sort((a, b) => b.length - a.length);
  if (sort === 'name') {
    if (contacts) matches.sort((a, b) => a.nome_indicado.localeCompare(b.nome_indicado, 'pt-BR'));
    else groups.sort((a, b) => a[0].nome_aluno.localeCompare(b[0].nome_aluno, 'pt-BR'));
  }

  function clearFilters() {
    setSearch('');
    setSelectedPeriod('');
  }

  return (
    <div className={styles.page}>
      <Head><title>Admin | Junte-se a nós</title></Head>
      <main className={styles.content}>
        <header className={styles.header}>
          <Link href="/admin"><ArrowLeft size={16} /> Painel administrativo</Link>
          <button onClick={() => setReload(n => n + 1)} disabled={busy}>
            <ArrowClockwise size={18} />{busy ? 'Atualizando…' : 'Atualizar'}
          </button>
        </header>
        <div className={styles.title}>
          <h1>Junte-se a nós</h1>
          {capturePeriod && <span>Captação atual · {capturePeriod}</span>}
        </div>
        <p className={styles.subtitle}>Consulte os alunos que fizeram indicações e os contatos das pessoas indicadas.</p>

        <section className={styles.panel} aria-label="Consulta de indicações" aria-busy={busy}>
          <div className={styles.filters}>
            <label>Buscar aluno ou indicado
              <span>
                <MagnifyingGlass size={20} />
                <input type="search" value={search} onChange={event => setSearch(event.target.value)}
                  placeholder="Nome, matrícula, curso ou telefone" />
              </span>
            </label>
            <label>Semestre de matrícula
              <span>
                <CalendarBlank size={19} />
                <select value={semester} onChange={event => setSelectedPeriod(event.target.value)} disabled={!rows}>
                  <option value="">Todos os semestres</option>
                  {semesters.map(period => (
                    <option key={period} value={period}>{period}{period === capturePeriod ? ' · Atual' : ''}</option>
                  ))}
                  {!!missing && <option value={missingPeriod}>Sem período ({missing})</option>}
                </select>
                <CaretDown size={15} />
              </span>
            </label>
            <button disabled={!search && !semester} onClick={clearFilters}><X size={16} /> Limpar filtros</button>
          </div>
          {!!missing && semester !== missingPeriod && (
            <button className={styles.notice} onClick={() => { setSearch(''); setSelectedPeriod(missingPeriod); }}>
              Ver {missing} {missing === 1 ? 'indicação sem período' : 'indicações sem período'}
            </button>
          )}
          <div className={styles.bar}>
            <div className={styles.tabs} aria-label="Visualização" role="group">
              <button aria-pressed={!contacts} onClick={() => setContacts(false)}>
                <Users size={20} /> Alunos <b>{rows ? groups.length : '–'}</b>
              </button>
              <button aria-pressed={contacts} onClick={() => setContacts(true)}>
                <UserPlus size={20} /> Indicações <b>{rows ? matches.length : '–'}</b>
              </button>
            </div>
            <label className={styles.sort}>
              <SortAscending size={19} />
              <select aria-label="Ordenar por" value={sort} onChange={event => setOrder(event.target.value)}>
                <option value="recent">Mais recentes</option>
                {!contacts && <option value="count">Mais indicações</option>}
                <option value="name">Nome de A a Z</option>
              </select>
              <CaretDown size={14} />
            </label>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {!rows && busy && <p className={styles.empty} role="status">Carregando indicações…</p>}
          {rows && !matches.length && (
            <div className={styles.empty} role="status">
              <MagnifyingGlass size={30} />
              <strong>{rows.length ? 'Nenhum resultado para esses filtros' : 'Nenhuma indicação cadastrada'}</strong>
              {!!rows.length && <button onClick={clearFilters}>Mostrar todas as indicações</button>}
            </div>
          )}
          {!!matches.length && (contacts ? (
            <>
              <div className={styles.contactHead}>
                <span>Pessoa indicada</span><span>Indicado por</span><span>Telefone</span><span>Data</span>
              </div>
              <ul className={styles.list}>
                {matches.map(row => <Contact key={row.id} row={row} showStudent />)}
              </ul>
            </>
          ) : (
            <>
              <div className={styles.columns}>
                <span>Aluno</span><span>Curso</span><span>Indicações</span><span>Última indicação</span>
              </div>
              {groups.map(group => {
                const student = group[0];
                const names = student.nome_aluno.trim().split(/\s+/);
                const initials = names[0][0] + (names.length > 1 ? names[names.length - 1][0] : '');
                return (
                  <details key={student.numero_matricula} className={styles.group}>
                    <summary>
                      <span className={styles.identity}>
                        <span aria-hidden="true">{initials}</span>
                        <span><strong>{student.nome_aluno}</strong><small>Matrícula {student.numero_matricula}</small></span>
                      </span>
                      <span>{student.curso_aluno}</span>
                      <b>{group.length}<span className={styles.mobile}>{group.length === 1 ? ' indicação' : ' indicações'}</span></b>
                      <time dateTime={student.data}><span className={styles.mobile}>Última em </span>{dateFormat.format(new Date(student.data))}</time>
                      <CaretDown size={18} aria-hidden="true" />
                    </summary>
                    <div className={styles.people}>
                      <h2><ArrowElbowDownRight size={18} /> Pessoas indicadas</h2>
                      <ul>{group.map(row => <Contact key={row.id} row={row} showStudent={false} />)}</ul>
                    </div>
                  </details>
                );
              })}
            </>
          ))}
        </section>
      </main>
    </div>
  );
}

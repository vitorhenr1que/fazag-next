import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { eachDayOfInterval, endOfMonth, format, getDay, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarBlank, CaretLeft, CaretRight, Clock, MagnifyingGlass } from 'phosphor-react';
import styles from '../../styles/calendario-academico.module.scss';

type EventStatus = 'normal' | 'recesso' | 'atencao' | 'letivo' | 'reuniao' | 'colacao';

interface CalendarEvent {
  day: number;
  status: EventStatus;
  text: string;
}

interface MonthData {
  monthIndex: number;
  monthName: string;
  events: CalendarEvent[];
}

const statusLabels: Record<EventStatus, string> = {
  normal: 'Evento',
  recesso: 'Recesso/Feriado',
  atencao: 'Importante',
  letivo: 'Dia Letivo',
  reuniao: 'Reunião',
  colacao: 'Colação',
};

const statusOrder: EventStatus[] = ['recesso', 'atencao', 'letivo', 'reuniao', 'colacao', 'normal'];

function buildEmptyMonths(year: number): MonthData[] {
  return Array.from({ length: 12 }, (_, monthIndex) => ({
    monthIndex,
    monthName: format(new Date(year, monthIndex, 1), 'MMMM', { locale: ptBR }),
    events: [],
  }));
}

export default function CalendarioAcademico() {
  const [today, setToday] = useState<Date | null>(null);
  const [year, setYearValue] = useState(0);
  const [semester, setSemester] = useState<'1' | '2'>('1');
  const [months, setMonths] = useState<MonthData[]>([]);
  useEffect(() => {
    const now = new Date();
    setToday(now);
    setYearValue(now.getFullYear());
    setSemester(now.getMonth() < 6 ? '1' : '2');
  }, []);
  const [query, setQuery] = useState('');
  const [selectedEventDay, setSelectedEventDay] = useState<string | null>(null);
  const [expandedEventMonths, setExpandedEventMonths] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!year) return;
    let isMounted = true;

    async function fetchCalendar() {
      setIsLoading(true);
      setError('');

      try {
        const response = await axios.get(`/api/calendario?full=true&ano=${year}`);
        const data = Array.isArray(response.data?.data) ? response.data.data : [];
        if (!isMounted) return;

        setMonths(data);
      } catch (err) {
        if (!isMounted) return;
        setMonths([]);
        setError('Não foi possível carregar o calendário no momento.');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchCalendar();

    return () => {
      isMounted = false;
    };
  }, [year]);

  useEffect(() => {
    setSelectedEventDay(null);
    setExpandedEventMonths([]);
  }, [semester, year]);

  const start = semester === '1' ? 0 : 6;
  const semesterMonths = buildEmptyMonths(year)
    .slice(start, start + 6)
    .map((month) => months.find((item) => item.monthIndex === month.monthIndex) ?? month);
  const term = query.trim().toLowerCase();
  const visibleMonths = semesterMonths.map((month) => ({
    ...month,
    events: month.events.filter((event) => event.text.toLowerCase().includes(term)),
  }));
  const hasPublishedEvents = semesterMonths.some((month) => month.events.length);
  const currentMonth = today && year === today.getFullYear() ? today.getMonth() : -1;
  const initialScrollDone = useRef(false);

  useEffect(() => {
    if (isLoading || initialScrollDone.current) return;
    initialScrollDone.current = true;
    if (error || window.location.hash || currentMonth < 0) return;

    document.getElementById(`mes-${currentMonth}`)?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [currentMonth, error, isLoading]);

  const toggleEventMonth = (monthIndex: number) => {
    setExpandedEventMonths((currentMonths) =>
      currentMonths.includes(monthIndex)
        ? currentMonths.filter((index) => index !== monthIndex)
        : [...currentMonths, monthIndex],
    );
  };
  const renderCalendarGrid = (month: MonthData) => {
    const date = new Date(year, month.monthIndex, 1);
    const daysInMonth = eachDayOfInterval({ start: startOfMonth(date), end: endOfMonth(date) });
    const paddingDays = Array.from({ length: getDay(startOfMonth(date)) }, (_, index) => index);

    return (
      <div className={styles.calendarGrid} aria-label={`Calendário de ${month.monthName}`}>
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((dayName, index) => (
          <span key={`${dayName}-${index}`} className={styles.dayName}>
            {dayName}
          </span>
        ))}

        {paddingDays.map((paddingDay) => (
          <span key={`pad-${paddingDay}`} className={`${styles.dayCell} ${styles.emptyDay}`} />
        ))}

        {daysInMonth.map((dayDate) => {
          const day = dayDate.getDate();
          const event = month.events.find((item) => item.day === day);
          const eventDayKey = `${month.monthIndex}-${day}`;
          const isSelected = selectedEventDay === eventDayKey;

          return (
            <button
              type="button"
              key={day}
              className={`${styles.dayCell} ${event ? styles[`status_${event.status}`] : ''} ${isSelected ? styles.tooltipOpen : ''}`}
              aria-label={
                event ? `${day} de ${month.monthName}: ${event.text}` : `${day} de ${month.monthName}`
              }
              aria-current={
                month.monthIndex === currentMonth && today?.getDate() === day ? 'date' : undefined
              }
              aria-pressed={event ? isSelected : undefined}
              disabled={!event}
              onClick={() => {
                if (!event) return;
                setSelectedEventDay((currentDay) => (currentDay === eventDayKey ? null : eventDayKey));
              }}
              onBlur={() => {
                if (isSelected) {
                  setSelectedEventDay(null);
                }
              }}
            >
              {day}
              {event && (
                <span className={styles.eventTooltip} role="tooltip">
                  {event.text}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Head>
        <title>Calendário Acadêmico | FAZAG</title>
        <meta name="description" content="Consulte as datas importantes do calendário acadêmico da FAZAG." />
      </Head>

      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1>Calendário Acadêmico</h1>
          </div>

          <div className={styles.heroCard}>
            <CalendarBlank size={28} />
            <strong>
              {year || '…'}.{semester}
            </strong>
            <span>{semester === '1' ? 'Janeiro a Junho' : 'Julho a Dezembro'}</span>
          </div>
        </section>

        <section className={styles.toolbar} aria-label="Filtros do calendário">
          <div className={styles.yearControl}>
            <button
              type="button"
              onClick={() => setYearValue((currentYear) => currentYear - 1)}
              aria-label="Ano anterior"
            >
              <CaretLeft size={18} />
            </button>
            <strong>{year || '…'}</strong>
            <button
              type="button"
              onClick={() => setYearValue((currentYear) => currentYear + 1)}
              aria-label="Próximo ano"
            >
              <CaretRight size={18} />
            </button>
          </div>

          <div className={styles.semesterControl}>
            <button
              type="button"
              className={semester === '1' ? styles.active : ''}
              aria-pressed={semester === '1'}
              onClick={() => setSemester('1')}
            >
              {year || '…'}.1
            </button>
            <button
              type="button"
              className={semester === '2' ? styles.active : ''}
              aria-pressed={semester === '2'}
              onClick={() => setSemester('2')}
            >
              {year || '…'}.2
            </button>
          </div>

          <label className={styles.search}>
            <MagnifyingGlass size={18} />
            <input
              type="search"
              aria-label="Buscar eventos no semestre"
              placeholder="Buscar eventos no semestre"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </section>

        <section className={styles.legend} aria-label="Legenda de categorias">
          {statusOrder.map((status) => (
            <span key={status} className={styles.legendItem}>
              <span className={`${styles.legendColor} ${styles[`status_${status}`]}`} />
              {statusLabels[status]}
            </span>
          ))}
        </section>

        {error && <p role="alert">{error}</p>}
        {isLoading ? (
          <p role="status">
            <Clock size={18} /> Carregando calendário…
          </p>
        ) : (
          <>
            {!error && !hasPublishedEvents && (
              <p role="status">
                Ainda não há datas publicadas para {year || '…'}.{semester}.
              </p>
            )}
            {hasPublishedEvents && term && !visibleMonths.some((month) => month.events.length) && (
              <p role="status">Nenhum evento encontrado neste semestre.</p>
            )}
            <section className={styles.monthsGrid} aria-label="Meses do calendário acadêmico">
              {visibleMonths.map((month) => {
                const isEventListExpanded = expandedEventMonths.includes(month.monthIndex);
                const eventListId = `eventos-${month.monthIndex}`;

                return (
                  <article
                    id={`mes-${month.monthIndex}`}
                    key={month.monthIndex}
                    className={`${styles.monthCard} ${month.monthIndex === currentMonth ? styles.featuredMonth : ''}`}
                  >
                    <header>
                      <div>
                        {month.monthIndex === currentMonth && (
                          <span className={styles.monthBadge}>Mês atual</span>
                        )}
                        <h2>{month.monthName}</h2>
                      </div>
                      <span className={styles.eventCount}>
                        {month.events.length} {month.events.length === 1 ? 'data' : 'datas'}
                      </span>
                    </header>

                    {renderCalendarGrid(month)}

                    <button
                      type="button"
                      className={styles.eventListToggle}
                      onClick={() => toggleEventMonth(month.monthIndex)}
                      aria-expanded={isEventListExpanded}
                      aria-controls={eventListId}
                      disabled={month.events.length === 0}
                    >
                      {month.events.length === 0
                        ? term
                          ? 'Sem resultados'
                          : 'Sem eventos'
                        : isEventListExpanded
                          ? 'Ocultar eventos do mês'
                          : 'Mostrar eventos do mês'}
                    </button>

                    <div
                      className={`${styles.eventListWrapper} ${isEventListExpanded ? styles.eventListOpen : ''}`}
                      id={eventListId}
                      aria-hidden={!isEventListExpanded}
                    >
                      <div className={styles.eventList}>
                        {month.events.length > 0 ? (
                          month.events.map((event) => (
                            <div
                              key={`${month.monthIndex}-${event.day}-${event.text}`}
                              className={styles.eventItem}
                            >
                              <span className={`${styles.eventDay} ${styles[`status_${event.status}`]}`}>
                                {event.day}
                              </span>
                              <div>
                                <strong>{statusLabels[event.status]}</strong>
                                <p>{event.text}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className={styles.monthEmpty}>Nenhuma data cadastrada.</p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </>
  );
}

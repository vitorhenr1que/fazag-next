// Fonte: calendario 2027.1_1.pdf, fornecido pela instituição.
// Cada dia de um período recebe o evento, conforme o formato do painel.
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

const monthNames = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const months: MonthData[] = monthNames.map((monthName, monthIndex) => ({
  monthIndex, monthName, events: [],
}));

const priority: EventStatus[] = ['recesso', 'atencao', 'letivo', 'reuniao', 'colacao', 'normal'];

function add(monthIndex: number, days: number[], status: EventStatus, text: string) {
  for (const day of days) {
    const existing = months[monthIndex].events.find((event) => event.day === day);
    if (existing) {
      existing.text += `; ${text}`;
      if (priority.indexOf(status) < priority.indexOf(existing.status)) existing.status = status;
    } else {
      months[monthIndex].events.push({ day, status, text });
    }
  }
}

function range(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

add(0, range(1, 3), 'recesso', 'Recesso — Confraternização Universal (01 a 03/01)');
add(0, [18], 'normal', 'Dia do Esteticista');
add(0, range(4, 31), 'atencao', 'Período de matrículas de alunos veteranos (04 a 31/01)');
add(0, [23], 'reuniao', 'Jornada Pedagógica');
add(0, range(4, 31), 'atencao', 'Matrícula de estágio de todos os cursos (04 a 31/01)');
add(0, [31], 'atencao', 'Último dia para matrícula, trancamento, isenção e trancamento de disciplinas');

add(1, [15], 'atencao', 'Início do semestre letivo');
add(1, range(4, 10), 'recesso', 'Recesso de Carnaval (04 a 10/02)');
add(1, [13, 20, 27], 'letivo', 'Sábado letivo');
add(1, [24], 'reuniao', 'Reunião de Colegiado de Curso');
add(1, range(1, 19), 'atencao', 'Período de entrega de documentos de estágio obrigatório (01 a 19/02)');

add(2, [8], 'normal', 'Dia Internacional da Mulher');
add(2, [6, 13, 20], 'letivo', 'Sábado letivo');
add(2, [12], 'normal', 'Dia do Bibliotecário');
add(2, range(15, 20), 'atencao', 'Período de realização dos trabalhos de AV I (15 a 20/03)');
add(2, [16], 'atencao', 'Último dia de matrícula do semestre — atenção ao limite de 25% de faltas');
add(2, [25], 'colacao', 'Colação de grau sem solenidade para todos os cursos');
add(2, [25], 'reuniao', 'Reunião de NDE de todos os cursos');
add(2, [26, 27], 'recesso', 'Recesso de Sexta Santa (26 e 27/03)');
add(2, [28], 'normal', 'Páscoa');

add(3, [4], 'normal', 'Dia Mundial da Saúde');
add(3, [3, 10, 17, 24], 'letivo', 'Sábado letivo');
add(3, [10], 'normal', 'Dia do Engenheiro Civil');
add(3, range(12, 17), 'atencao', 'Período de envio de certificados de atividades complementares para as Coordenações de Cursos (12 a 17/04)');
add(3, [21], 'recesso', 'Feriado de Tiradentes');
add(3, [22], 'normal', 'Aniversário da FAZAG');
add(3, [22], 'reuniao', 'Reunião de Colegiado de Curso');
add(3, [25], 'normal', 'Dia do Contabilista');
add(3, range(26, 30), 'atencao', 'Período de provas individuais escritas de AV I (26 a 30/04)');
add(3, [28], 'normal', 'Dia da Educação');

add(4, [1], 'recesso', 'Feriado do Dia do Trabalho');
add(4, [7], 'atencao', 'Último prazo para solicitação de provas substitutivas de AV I');
add(4, [8, 15, 22], 'letivo', 'Sábado letivo');
add(4, [9], 'normal', 'Dia das Mães');
add(4, [12], 'normal', 'Dia do Enfermeiro');
add(4, [15], 'normal', 'Dia do Assistente Social');
add(4, range(17, 22), 'atencao', 'Período de trabalhos de AV II (17 a 22/05)');
add(4, [20], 'normal', 'Dia do Pedagogo');
add(4, range(27, 29), 'recesso', 'Recesso de Corpus Christi (27 a 29/05)');

add(5, range(1, 10), 'atencao', 'Solicitação de disciplina de curso de férias (01 a 10/06)');
add(5, [5, 12], 'letivo', 'Sábado letivo');
add(5, range(7, 12), 'atencao', 'Período de provas individuais de AV II (07 a 12/06)');
add(5, [10], 'normal', 'Dia da Língua Portuguesa');
add(5, [14], 'atencao', 'Último prazo para solicitação de provas substitutivas de AV II');
add(5, range(14, 19), 'atencao', 'Período de provas finais (14 a 19/06)');
add(5, [19], 'atencao', 'Último dia letivo — professores devem lançar os resultados da AV2 no Portal do Aluno');
add(5, range(23, 26), 'recesso', 'Recesso Junino (23 a 26/06)');

for (const month of months) month.events.sort((a, b) => a.day - b.day);

export const calendario20271 = { year: 2027, semester: 'anual', data: months };

import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { getOrganizationChart } from '../../services/organizationChart';
import type { OrganizationChartData, OrganizationNodeData as Node } from '../../types/organizationChart';
import styles from '../../styles/organograma.module.scss';

interface OrganogramaProps {
  chart: OrganizationChartData;
}

function Card({ node, tone }: { node: Node; tone: 'dark' | 'medium' | 'light' }) {
  return (
    <div className={`${styles.card} ${styles[tone]}`}>
      <strong>{node.title.replace(/sociopsicopedagógico/i, 'Socio\u00adpsico\u00adpedagógico')}</strong>
      {node.personName && <span>{node.personName}</span>}
      {node.description && <span>{node.description}</span>}
    </div>
  );
}

function Branch({ node, nodes, department = false }: {
  node: Node;
  nodes: Node[];
  department?: boolean;
}) {
  const children = nodes.filter(child => child.parentId === node.id);
  return (
    <li>
      <Card node={node} tone={department ? 'medium' : 'light'} />
      {children.length > 0 && (
        <ul className={styles.sectors}>
          {children.map(child => <Branch key={child.id} node={child} nodes={nodes} />)}
        </ul>
      )}
    </li>
  );
}

function Chart({ root, nodes }: { root: Node; nodes: Node[] }) {
  const sponsor = root.type === 'ENTITY';
  const children = nodes.filter(node => node.parentId === root.id);
  const councils = children.filter(node => node.type === 'ADVISORY');
  const branches = children.filter(node => node.type !== 'ADVISORY');

  return (
    <section className={styles.chart} aria-labelledby={root.id}>
      <h2 id={root.id}>{sponsor ? 'Mantenedora' : 'Mantida'}</h2>
      <div className={styles.top}>
        <Card node={root} tone="dark" />
        {councils.map(node => <Card key={node.id} node={node} tone="medium" />)}
      </div>
      {branches.length > 0 && (
        <ul className={`${styles.branches} ${sponsor ? styles.board : ''}`}>
          {branches.map(node => (
            <Branch key={node.id} node={node} nodes={nodes}
              department={!sponsor || node.type === 'LEADERSHIP'} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Organograma({ chart }: OrganogramaProps) {
  const roots = chart.nodes.filter(node => !node.parentId);
  return (
    <>
      <Head>
        <title>Organogramas institucionais | UNIFAZAG</title>
        <meta name="description" content="Conheça a estrutura da mantenedora e da mantida da UNIFAZAG." />
      </Head>
      <main className={styles.page}>
        <header className={styles.hero}>
          <h1>Organogramas institucionais</h1>
        </header>
        {roots.map(root => <Chart key={root.id} root={root} nodes={chart.nodes} />)}
        {!roots.length && <p className={styles.chart}>Organogramas temporariamente indisponíveis.</p>}
        {chart.courses.length > 0 && (
          <section className={styles.chart}>
            <h2>Coordenação de cursos</h2>
            <div className={styles.courses}>
              {chart.courses.map(course => (
                <Link key={course.id} href={`/cursos/${course.slug}`}>
                  <strong>{course.name}</strong>
                  {course.degree && <small>{course.degree}</small>}
                  <span>{course.coordinator}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<OrganogramaProps> = async () => {
  try {
    return { props: { chart: await getOrganizationChart() } };
  } catch (error) {
    console.error('Erro ao renderizar organograma:', error);
    return { props: { chart: { nodes: [], courses: [] } } };
  }
};

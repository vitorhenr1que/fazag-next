import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import styles from '../styles/manutencao.module.scss';

const whatsappUrl = 'https://wa.me/75981048077';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.statusCode = 503;
  res.setHeader('Cache-Control', 'no-store');
  return { props: {} };
};

export default function Manutencao() {
  return (
    <>
      <Head>
        <title>Site em manutenção | UNIFAZAG</title>
      </Head>
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.message}>
            <Image
              className={styles.logo}
              src="/images/manutencao/unifazag-vermelho.png"
              alt="UNIFAZAG"
              width={900}
              height={240}
              priority
              unoptimized
            />
            <h1>Site em manutenção</h1>
            <p>
              Estamos atualizando nosso site. Para informações sobre o Processo
              Seletivo 2027.1, fale com a nossa equipe pelo WhatsApp.
            </p>
            <a className={styles.contact} href={whatsappUrl}>
              Fale pelo WhatsApp
            </a>
            <nav className={styles.studentLinks} aria-label="Acessos acadêmicos">
              <a className={styles.studentLink} href="https://portais.qualinfonet.com.br/fazag/">
                Portal do Aluno
              </a>
              <a className={styles.studentLink} href="https://moodle.fazag.edu.br">
                Ambiente Virtual
              </a>
              {/* Use a full navigation from the rewritten 503 page. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className={styles.studentLink} href="/calendario-academico">
                Calendário Acadêmico
              </a>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className={styles.studentLink} href="/consulta-diploma">
                Consultar diploma
              </a>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className={styles.studentLink} href="/consulta-historico">
                Consultar histórico
              </a>
            </nav>
          </div>
          <a className={styles.campaign} href={whatsappUrl}>
            <Image
              src="/images/manutencao/processo-seletivo-2027-1.jpg"
              alt="Fale pelo WhatsApp sobre o Processo Seletivo 2027.1 da UNIFAZAG. São 16 cursos de graduação, 24 anos de história e mais de 5 mil formados."
              width={1080}
              height={1080}
              priority
              unoptimized
            />
          </a>
        </div>
      </main>
    </>
  );
}

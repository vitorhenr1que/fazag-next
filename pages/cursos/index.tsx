import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { Finder } from '../../components/Portal'
import { prisma } from '../../services/prisma'
type Course = {
  id: string;
  name: string;
  slug: string;
  summary: string | null;
  degree: string | null;
  duration: string | null;
  modality: string | null;
  featured: boolean;
};

export default function Courses({ courses }: { courses: Course[] }) {
  return <main><Head><title>Cursos de graduação | UNIFAZAG</title></Head><Finder courses={courses}/></main>
}
export const getServerSideProps: GetServerSideProps = async () => {
  const courses = await prisma.course.findMany({
    where: { active: true },
    orderBy: [{ featured: 'desc' }, { order: 'asc' }, { name: 'asc' }],
  });
  return { props: { courses: JSON.parse(JSON.stringify(courses)) } };
};

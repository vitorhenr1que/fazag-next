import type { NextApiRequest, NextApiResponse } from 'next';
import type { JunteSeANos } from '@prisma/client';
import { requireAdmin } from '../../../services/adminAuth';
import { getCapturePeriod } from '../../../services/capturePeriod';
import { prisma } from '../../../services/prisma';

const select = {
  id: true,
  period: true,
  nome_aluno: true,
  numero_matricula: true,
  curso_aluno: true,
  nome_indicado: true,
  curso_indicado: true,
  telefone_indicado: true,
  data: true,
} as const;

export type Referral = Pick<JunteSeANos, Exclude<keyof typeof select, 'data'>> & { data: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método não permitido.' });
  }
  if (!(await requireAdmin(req, res, 'referrals'))) return;

  try {
    const period = await getCapturePeriod();
    const rows = await prisma.junteSeANos.findMany({
      select,
      orderBy: [{ data: 'desc' }, { id: 'asc' }],
    });
    return res.status(200).json({ period, rows });
  } catch {
    return res.status(500).json({ error: 'Não foi possível consultar as indicações.' });
  }
}

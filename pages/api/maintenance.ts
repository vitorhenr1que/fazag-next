import type { NextApiRequest, NextApiResponse } from 'next';
import { getAdminUser } from '../../services/adminAuth';
import { prisma } from '../../services/prisma';

const where = { id: 'site' };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const settings = await prisma.siteSettings.findUnique({ where });
      return res.status(200).json({
        enabled: settings?.maintenanceMode ?? false,
      });
    }

    if (req.method !== 'PUT') {
      res.setHeader('Allow', 'GET, PUT');
      return res.status(405).end();
    }

    const user = await getAdminUser(req);
    if (!user?.isSuperAdmin) {
      return res.status(403).json({ error: 'Entre como superadministrador para alterar a manutenção.' });
    }
    const maintenanceMode = req.body?.enabled;
    if (typeof maintenanceMode !== 'boolean') {
      return res.status(400).json({ error: 'Informe se a manutenção deve ficar ativa.' });
    }

    const settings = await prisma.siteSettings.upsert({
      where,
      create: { ...where, maintenanceMode },
      update: { maintenanceMode },
    });
    return res.status(200).json({ enabled: settings.maintenanceMode });
  } catch (error) {
    console.error('Erro ao acessar o modo de manutenção', error);
    return res.status(503).json({ error: 'Não foi possível acessar o modo de manutenção.' });
  }
}

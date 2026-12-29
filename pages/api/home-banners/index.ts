import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAdmin } from '../../../services/adminAuth';
import { getHomeBannerSettings, updateHomeBannerSettings } from '../../../services/homeBanners';
import { parseHomeBanners } from '../../../types/homeBanners';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'PUT') {
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).end();
  }
  if (!(await requireAdmin(req, res, 'home_banners'))) return;

  try {
    if (req.method === 'GET') return res.status(200).json(await getHomeBannerSettings());

    const { banners: input, version } = req.body ?? {};
    if (!Number.isSafeInteger(version) || version < 0) {
      return res.status(400).json({ error: 'Versão da configuração inválida.' });
    }
    let banners;
    try {
      banners = parseHomeBanners(input);
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
    if (!(await updateHomeBannerSettings(banners, version))) {
      return res.status(409).json({ error: 'A configuração mudou em outra sessão. Recarregue a página antes de editar novamente.' });
    }

    let revalidated = true;
    try {
      await res.revalidate('/');
    } catch (error) {
      revalidated = false;
      console.error('Erro ao atualizar a página inicial', error);
    }
    return res.status(200).json({ banners, version: version + 1, revalidated });
  } catch (error) {
    console.error('Erro nas configurações dos banners', error);
    return res.status(500).json({ error: 'Não foi possível acessar as configurações dos banners.' });
  }
}

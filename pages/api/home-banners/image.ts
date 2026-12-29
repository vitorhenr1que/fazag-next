import { randomUUID } from 'crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAdmin } from '../../../services/adminAuth';
import { uploadToR2 } from '../../../services/r2';
import { MAX_BANNER_IMAGE_BYTES } from '../../../types/homeBanners';

export const config = { api: { bodyParser: { sizeLimit: '3mb' } } };

function detectImage(body: Buffer) {
  if (body.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpeg';
  if (body.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (body.toString('ascii', 0, 4) === 'RIFF' && body.toString('ascii', 8, 12) === 'WEBP') return 'webp';
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (!(await requireAdmin(req, res, 'home_banners'))) return;

  const { base64 } = req.body ?? {};
  const body = typeof base64 === 'string' ? Buffer.from(base64, 'base64') : Buffer.alloc(0);
  const format = detectImage(body);
  if (!format || body.length > MAX_BANNER_IMAGE_BYTES) {
    return res.status(400).json({ error: 'Envie uma imagem JPG, PNG ou WebP de até 2 MB.' });
  }

  try {
    const url = await uploadToR2({
      key: `home-banners/${randomUUID()}.${format}`,
      body,
      contentType: `image/${format}`,
    });
    return res.status(201).json({ url });
  } catch (error) {
    console.error('Erro ao enviar imagem do banner', error);
    return res.status(500).json({ error: 'Não foi possível enviar a imagem. Você também pode informar seu endereço.' });
  }
}

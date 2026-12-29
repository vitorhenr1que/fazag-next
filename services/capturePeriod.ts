import { prisma } from './prisma';

export async function getCapturePeriod(): Promise<string> {
  const [settings] = await prisma.$queryRaw<{ period: string }[]>`
    SELECT period FROM fazag_motivabolsas.CaptureSettings WHERE id = 'global'
  `;
  if (!settings?.period || !/^\d{4}\.[12]$/.test(settings.period)) {
    throw new Error('Semestre de captação inválido ou ausente.');
  }
  return settings.period;
}

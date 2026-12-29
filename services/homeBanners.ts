import { Prisma } from '@prisma/client';
import { defaultHomeBanners, parseHomeBanners, type HomeBanner } from '../types/homeBanners';
import { prisma } from './prisma';

const settingsId = 'home';

export async function getHomeBannerSettings() {
  const settings = await prisma.homeBannerSettings.findUnique({ where: { id: settingsId } });
  return settings
    ? { banners: parseHomeBanners(settings.banners), version: settings.version }
    : { banners: defaultHomeBanners, version: 0 };
}

export async function getPublicHomeBanners() {
  if (!process.env.DATABASE_URL) return defaultHomeBanners;
  try {
    const { banners } = await getHomeBannerSettings();
    return banners.filter((banner) => banner.active);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2021') {
      return defaultHomeBanners;
    }
    throw error;
  }
}

export async function updateHomeBannerSettings(banners: HomeBanner[], version: number) {
  const storedBanners = banners.map((banner) => ({ ...banner }));
  if (version === 0) {
    try {
      await prisma.homeBannerSettings.create({ data: { id: settingsId, banners: storedBanners, version: 1 } });
      return true;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return false;
      throw error;
    }
  }
  const result = await prisma.homeBannerSettings.updateMany({
    where: { id: settingsId, version },
    data: { banners: storedBanners, version: { increment: 1 } },
  });
  return result.count === 1;
}

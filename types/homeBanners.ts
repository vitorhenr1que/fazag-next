export interface HomeBanner {
  id: string;
  image: string;
  eyebrow: string;
  title: string;
  highlight: string;
  linkLabel: string;
  linkUrl: string;
  active: boolean;
}

export const MAX_HOME_BANNERS = 12;
export const MAX_BANNER_IMAGE_BYTES = 2 * 1024 * 1024;

export const defaultHomeBanners: HomeBanner[] = [
  {
    id: 'institucional', image: '/uni/0.jpg', eyebrow: 'Centro Universitário Zacarias de Góes',
    title: 'A FAZAG agora é', highlight: 'UNIFAZAG', linkLabel: 'Conheça a instituição',
    linkUrl: '/institucional', active: true,
  },
  {
    id: 'processo-seletivo', image: '/uni/4.jpg', eyebrow: 'Processo seletivo 2027.1',
    title: 'Sua graduação', highlight: 'em Valença', linkLabel: 'Ver formas de ingresso',
    linkUrl: '/ingresso', active: true,
  },
  {
    id: 'eventos', image: '/uni/1.jpg', eyebrow: 'Vida acadêmica',
    title: 'Encontros no', highlight: 'campus', linkLabel: 'Explorar eventos',
    linkUrl: '/eventos-institucionais', active: true,
  },
];

export const bannerFields = [
  { name: 'eyebrow', label: 'Texto acima do título', maxLength: 100, required: false },
  { name: 'title', label: 'Título', maxLength: 90, required: true },
  { name: 'highlight', label: 'Segunda linha do título', maxLength: 60, required: false },
  { name: 'image', label: 'Endereço da imagem', maxLength: 2048, required: true },
  { name: 'linkLabel', label: 'Texto do botão', maxLength: 80, required: false },
  { name: 'linkUrl', label: 'Endereço do botão', maxLength: 2048, required: false },
] as const;

export function isBannerAddress(value: string) {
  if (/[\\\s\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return /^https:\/\//i.test(value) && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function parseHomeBanners(input: unknown): HomeBanner[] {
  if (!Array.isArray(input) || input.length > MAX_HOME_BANNERS) {
    throw new Error(`Informe até ${MAX_HOME_BANNERS} banners.`);
  }

  const ids = new Set<string>();
  return input.map((value, index) => {
    const banner = value as Record<string, unknown> | null;
    const number = index + 1;
    if (!banner || typeof banner.id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(banner.id)
      || ids.has(banner.id) || typeof banner.active !== 'boolean') {
      throw new Error(`Banner ${number} inválido.`);
    }
    ids.add(banner.id);

    const fields = Object.fromEntries(bannerFields.map(({ name, label, maxLength, required }) => {
      const field = banner[name];
      if (typeof field !== 'string' || field.trim().length > maxLength || (required && !field.trim())) {
        throw new Error(`Confira o campo “${label}” do banner ${number}.`);
      }
      return [name, field.trim()];
    })) as Pick<HomeBanner, typeof bannerFields[number]['name']>;

    if (!isBannerAddress(fields.image) || (fields.linkUrl && !isBannerAddress(fields.linkUrl))) {
      throw new Error(`Use um caminho iniciado por / ou um endereço HTTPS no banner ${number}.`);
    }
    if (Boolean(fields.linkLabel) !== Boolean(fields.linkUrl)) {
      throw new Error(`Preencha o texto e o endereço do botão do banner ${number}.`);
    }
    return { id: banner.id, active: banner.active, ...fields };
  });
}

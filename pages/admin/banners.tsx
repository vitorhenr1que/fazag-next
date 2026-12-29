import { FormEvent, useEffect, useState } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowSquareOut, ArrowUp, ImageSquare, Plus, Trash } from 'phosphor-react';
import { useAdminPermission } from '../../hooks/useAdminPermission';
import { bannerFields, HomeBanner, isBannerAddress, MAX_BANNER_IMAGE_BYTES, MAX_HOME_BANNERS } from '../../types/homeBanners';
import styles from '../../styles/admin-banners.module.scss';

type Settings = { banners: HomeBanner[]; version: number };

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.readAsDataURL(file);
  });
}

function requestError(error: unknown, fallback: string) {
  return axios.isAxiosError(error) ? error.response?.data?.error || fallback : fallback;
}

function BannerPreviews({ image }: { image: string }) {
  const source = isBannerAddress(image) ? image : null;

  return (
    <div className={styles.previews}>
      <figure>
        <div className={styles.desktopPreview}>
          {source ? <img src={source} alt="" /> : <ImageSquare size={26} aria-hidden="true" />}
        </div>
        <figcaption>Prévia desktop · 16:9</figcaption>
      </figure>
      <figure>
        <div className={styles.mobilePreview}>
          {source ? <img src={source} alt="" /> : <ImageSquare size={22} aria-hidden="true" />}
        </div>
        <figcaption>Prévia celular · 4:5</figcaption>
      </figure>
    </div>
  );
}

export default function AdminBanners() {
  const { allowed, loading } = useAdminPermission('home_banners');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    axios.get<Settings>('/api/home-banners', { signal: controller.signal })
      .then(({ data }) => setSettings(data))
      .catch((error) => {
        if (!controller.signal.aborted) setError(requestError(error, 'Não foi possível carregar os banners.'));
      });
    return () => controller.abort();
  }, [allowed]);

  function changeBanners(change: (banners: HomeBanner[]) => HomeBanner[]) {
    setFeedback('');
    setSettings((current) => current && { ...current, banners: change(current.banners) });
  }

  function updateBanner(id: string, changes: Partial<HomeBanner>) {
    changeBanners((banners) => banners.map((banner) => banner.id === id ? { ...banner, ...changes } : banner));
  }

  function addBanner() {
    const id = window.crypto.randomUUID();
    changeBanners((banners) => [...banners, {
      id, title: '', eyebrow: '', highlight: '', image: '', linkLabel: '', linkUrl: '', active: true,
    }]);
  }

  function moveBanner(index: number, step: number) {
    changeBanners((banners) => {
      const reordered = [...banners];
      const [banner] = reordered.splice(index, 1);
      reordered.splice(index + step, 0, banner);
      return reordered;
    });
  }

  async function uploadImage(id: string, file: File) {
    setError('');
    if (file.size > MAX_BANNER_IMAGE_BYTES) {
      setError('A imagem deve ter até 2 MB.');
      return;
    }
    setUploading(true);
    try {
      const base64 = await readImage(file);
      const { data } = await axios.post<{ url: string }>('/api/home-banners/image', { base64 });
      updateBanner(id, { image: data.url });
    } catch (error) {
      setError(requestError(error, 'Não foi possível enviar a imagem.'));
    } finally {
      setUploading(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!settings || saving || uploading) return;
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const { data } = await axios.put<Settings & { revalidated: boolean }>('/api/home-banners', settings);
      setSettings({ banners: data.banners, version: data.version });
      setFeedback(data.revalidated
        ? 'Banners salvos e página inicial atualizada.'
        : 'Banners salvos. A atualização da página inicial está pendente.');
    } catch (error) {
      setError(requestError(error, 'Não foi possível salvar os banners.'));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !allowed) return null;
  return (
    <main className={styles.page}>
      <Head><title>Banners da página inicial | Painel administrativo</title></Head>
      <nav className={styles.masthead} aria-label="Navegação do editor">
        <div className={styles.wrap}>
          <Link href="/admin" className={styles.brand}>
            <img src="/images/manutencao/unifazag-vermelho.png" width={900} height={240} alt="UNIFAZAG · Painel administrativo" />
          </Link>
          <Link href="/" className={styles.siteLink} target="_blank" rel="noopener">
            Ver site <ArrowSquareOut size={18} aria-hidden="true" />
          </Link>
        </div>
      </nav>
      <header className={styles.header}>
        <div className={styles.wrap}>
          <Link href="/admin" className={styles.backLink}><ArrowLeft size={18} aria-hidden="true" /> Voltar ao painel</Link>
          <h1>Banners da página inicial</h1>
          <p>Organize os destaques do carrossel. Salve as alterações para publicar os banners ativos.</p>
        </div>
      </header>
      <div className={`${styles.content} ${styles.wrap}`}>
        {!settings && (error ? <p role="alert" className={styles.error}>{error}</p> : <p role="status">Carregando banners…</p>)}
        {settings && (
          <>
            <aside className={styles.guide} aria-labelledby="banner-image-guide">
              <ImageSquare size={26} aria-hidden="true" />
              <div>
                <h2 id="banner-image-guide">Imagem recomendada</h2>
                <p id="banner-image-specs"><strong>16:9 · 1920 × 1080 px.</strong> Use JPG, PNG ou WebP de até 2 MB.</p>
                <p id="banner-image-crop">O carrossel recorta as laterais no celular. Mantenha o assunto principal perto do centro e confira a prévia vertical. O recorte varia com a tela.</p>
              </div>
            </aside>
            <form onSubmit={save}>
              <fieldset className={styles.editor} disabled={saving || uploading}>
                {settings.banners.length === 0 && <p className={styles.empty}>Nenhum banner cadastrado.</p>}
                {settings.banners.map((banner, index) => (
                  <section key={banner.id} className={styles.card} aria-labelledby={`banner-${banner.id}`}>
                    <div className={styles.cardHeader}>
                      <div>
                        <p className={styles.position}>Banner {index + 1}</p>
                        <h2 id={`banner-${banner.id}`}>{banner.title || 'Novo banner'}</h2>
                      </div>
                      <div className={styles.actions}>
                        <label><input type="checkbox" checked={banner.active}
                          onChange={(event) => updateBanner(banner.id, { active: event.target.checked })} /> Exibir no site</label>
                        <button type="button" className={styles.iconButton} aria-label="Subir banner" title="Subir banner"
                          disabled={index === 0} onClick={() => moveBanner(index, -1)}>
                          <ArrowUp size={20} aria-hidden="true" />
                        </button>
                        <button type="button" className={styles.iconButton} aria-label="Descer banner" title="Descer banner"
                          disabled={index === settings.banners.length - 1} onClick={() => moveBanner(index, 1)}>
                          <ArrowDown size={20} aria-hidden="true" />
                        </button>
                        <button type="button" className={`${styles.iconButton} ${styles.remove}`} aria-label="Remover banner" title="Remover banner"
                          onClick={() => changeBanners((banners) => banners.filter((item) => item.id !== banner.id))}>
                          <Trash size={20} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.media}>
                        <BannerPreviews image={banner.image} />
                        {bannerFields.filter(({ name }) => name === 'image').map(({ name, label, required, maxLength }) => (
                          <label className={styles.field} key={name}>
                            {label}
                            <input required={required} maxLength={maxLength} value={banner[name]} placeholder="/imagem.jpg ou https://…"
                              aria-describedby="banner-image-specs banner-image-crop"
                              onChange={(event) => updateBanner(banner.id, { [name]: event.target.value })} />
                          </label>
                        ))}
                        <label className={styles.field}>
                          Enviar imagem
                          <input type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="banner-image-specs banner-image-crop" onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = '';
                            if (file) void uploadImage(banner.id, file);
                          }} />
                        </label>
                      </div>
                      <div className={styles.fields}>
                        {bannerFields.filter(({ name }) => name !== 'image').map(({ name, label, required, maxLength }) => (
                          <label className={styles.field} key={name}>
                            {label}
                            <input required={required} maxLength={maxLength} value={banner[name]}
                              onChange={(event) => updateBanner(banner.id, { [name]: event.target.value })} />
                          </label>
                        ))}
                      </div>
                    </div>
                  </section>
                ))}
                <div className={styles.toolbar}>
                  <div>
                    {error && <p role="alert" className={styles.error}>{error}</p>}
                    {feedback && <p role="status" className={styles.feedback}>{feedback}</p>}
                    {uploading && <p role="status">Enviando imagem…</p>}
                  </div>
                  <div className={styles.actions}>
                    <button type="button" onClick={addBanner} disabled={settings.banners.length >= MAX_HOME_BANNERS}>
                      <Plus size={18} aria-hidden="true" /> Adicionar banner
                    </button>
                    <button type="submit" className={styles.primary}>{saving ? 'Salvando…' : 'Salvar alterações'}</button>
                  </div>
                </div>
              </fieldset>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

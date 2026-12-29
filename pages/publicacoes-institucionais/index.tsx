import { useEffect, useMemo, useState } from 'react'
import Head from 'next/head'
import axios from 'axios'
import {
    ArrowUpRight,
    DownloadSimple,
    CaretDown,
    FilePdf,
    File as FileIcon,
    Image as ImageIcon,
    MagnifyingGlass,
    WarningCircle,
} from 'phosphor-react'
import styles from '../../styles/publicInstitucionais.module.scss'
import { publicationFileTypeLabels, PublicationFileType } from '../../services/institutionalPublicationFiles'

type Publication = {
    id: string;
    title: string;
    category: string;
    fileUrl: string;
    fileType: PublicationFileType;
}

const normalize = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

export default function PublicacoesInstitucionais(){
    const [publications, setPublications] = useState<Publication[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Todas')
    const [collapsedCategories, setCollapsedCategories] = useState<string[]>([])

    useEffect(() => {
        let isMounted = true

        async function fetchPublications() {
            try {
                const response = await axios.get<Publication[]>('/api/publicacoes-institucionais')

                if (isMounted) {
                    setPublications(response.data)
                }
            } catch (err) {
                if (isMounted) {
                    setError('Não foi possível carregar as publicações institucionais.')
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        fetchPublications()

        return () => {
            isMounted = false
        }
    }, [])

    const categories = useMemo(() => {
        return Array.from(new Set(publications.map((publication) => publication.category)))
    }, [publications])

    const filteredPublications = useMemo(() => {
        const normalizedSearch = normalize(search)

        return publications.filter((publication) => {
            const matchesCategory = selectedCategory === 'Todas' || publication.category === selectedCategory
            const matchesSearch = !normalizedSearch
                || normalize(publication.title).includes(normalizedSearch)
                || normalize(publication.category).includes(normalizedSearch)

            return matchesCategory && matchesSearch
        })
    }, [publications, search, selectedCategory])

    const publicationsByCategory = useMemo(() => {
        return filteredPublications.reduce<Record<string, Publication[]>>((acc, publication) => {
            acc[publication.category] = acc[publication.category] || []
            acc[publication.category].push(publication)
            return acc
        }, {})
    }, [filteredPublications])

    const toggleCategory = (category: string) => {
        setCollapsedCategories((currentCategories) =>
            currentCategories.includes(category)
                ? currentCategories.filter((item) => item !== category)
                : [...currentCategories, category]
        )
    }

    const selectCategory = (category: string) => {
        setSelectedCategory(category)
        setCollapsedCategories([])
    }

    const clearFilters = () => {
        setCollapsedCategories([])
        setSearch('')
        setSelectedCategory('Todas')
    }

    return (
        <>
            <Head>
                <title>Publicações Institucionais | UNIFAZAG</title>
                <meta
                    name="description"
                    content="Consulte documentos oficiais, editais, regulamentos e arquivos institucionais publicados pela UNIFAZAG."
                />
            </Head>

            <main className="uni">
                <header className="cover">
                    <div className="wrap">
                        <span className="eyebrow">UNIFAZAG</span>
                        <h1>Publicações institucionais</h1>
                    </div>
                </header>

                <div className={`wrap ${styles.layout}`}>
                    {!isLoading && !error && publications.length > 0 && (
                        <aside className={styles.filters} aria-label="Filtrar publicações">
                            <label className={styles.searchBox}>
                                <MagnifyingGlass size={21} aria-hidden />
                                <input
                                    type="search"
                                    aria-label="Buscar por título ou categoria"
                                    placeholder="Buscar publicações"
                                    value={search}
                                    onChange={event => {
                                        setSearch(event.target.value)
                                        setCollapsedCategories([])
                                    }}
                                />
                            </label>
                            <div className={styles.categories}>
                                <h2>Categorias</h2>
                                {['Todas', ...categories].map(category => (
                                    <button key={category} type="button"
                                        aria-pressed={selectedCategory === category}
                                        onClick={() => selectCategory(category)}>
                                        {category}
                                        <span>{category === 'Todas' ? publications.length :
                                            publications.filter(item => item.category === category).length}</span>
                                    </button>
                                ))}
                            </div>
                            <select aria-label="Categoria" value={selectedCategory}
                                onChange={event => selectCategory(event.target.value)}>
                                <option value="Todas">Todas as categorias</option>
                                {categories.map(category => <option key={category}>{category}</option>)}
                            </select>
                        </aside>
                    )}
                    <div className={styles.results}>
                        {!isLoading && !error && publications.length > 0 && (
                            <div className={styles.summary}>
                                <span role="status">{filteredPublications.length} {filteredPublications.length === 1 ? 'publicação' : 'publicações'}</span>
                                {(search || selectedCategory !== 'Todas') && (
                                    <button type="button" onClick={clearFilters}>Limpar filtros</button>
                                )}
                            </div>
                        )}

                        {isLoading && (
                            <section className={styles.stateBox} role="status">

                                <h2>Carregando publicações…</h2>

                            </section>
                        )}

                        {!isLoading && error && (
                            <section className={styles.stateBox}>
                                <WarningCircle size={34} />
                                <h2>Não foi possível carregar</h2>
                                <p>{error}</p>
                            </section>
                        )}

                        {!isLoading && !error && publications.length === 0 && (
                            <section className={styles.stateBox}>
                                <FilePdf size={34} />
                                <h2>Nenhuma publicação disponível</h2>
                                <p>Assim que houver arquivos publicados, eles aparecerão nesta página.</p>
                            </section>
                        )}

                        {!isLoading && !error && publications.length > 0 && filteredPublications.length === 0 && (
                            <section className={styles.stateBox}>
                                <MagnifyingGlass size={34} />
                                <h2>Nenhum resultado encontrado</h2>
                                <p>Tente buscar por outro termo ou selecione outra categoria.</p>
                            </section>
                        )}

                        {!isLoading && !error && filteredPublications.length > 0 && (
                            <section className={styles.publicationsGrid} aria-label="Lista de publicações institucionais">
                                {Object.entries(publicationsByCategory).map(([category, items]) => {
                                    const isCollapsed = collapsedCategories.includes(category)
                                    const sectionId = `categoria-${items[0].id}`

                                    return (
                                        <article className={styles.categorySection} key={category}>
                                            <h2>
                                                <button
                                                    type="button"
                                                    className={styles.categoryHeader}
                                                    onClick={() => toggleCategory(category)}
                                                    aria-expanded={!isCollapsed}
                                                    aria-controls={sectionId}
                                                >
                                                    <span>
                                                        <strong>{category}</strong>
                                                        <small>{items.length} {items.length === 1 ? 'arquivo' : 'arquivos'}</small>
                                                    </span>
                                                    <CaretDown className={isCollapsed ? styles.collapsedIcon : ''} size={22} />
                                                </button>
                                            </h2>

                                            <div hidden={isCollapsed} id={sectionId}>
                                                {items.map((publication) => {
                                                    const external = /^https?:\/\//i.test(publication.fileUrl)
                                                    const isImage = publication.fileType === 'image'

                                                    return (
                                                        <a
                                                            key={publication.id}
                                                            className={styles.publicationCard}
                                                            href={publication.fileUrl}
                                                            target={external ? '_blank' : undefined}
                                                            rel={external ? 'noreferrer' : undefined}
                                                            download={external ? undefined : publication.title}
                                                        >
                                                            <span className={styles.fileIcon}>
                                                                {isImage ? <ImageIcon size={24} /> : publication.fileType === 'pdf' ? <FilePdf size={24} /> : <FileIcon size={24} />}
                                                            </span>
                                                            <span className={styles.fileInfo}>
                                                                <strong>{publication.title}</strong>
                                                                <small>{publicationFileTypeLabels[publication.fileType] || 'Arquivo'}</small>
                                                            </span>
                                                            <span className={styles.fileAction}>
                                                                {external ? <>Abrir <ArrowUpRight size={19} /></> : <>Baixar <DownloadSimple size={19} /></>}
                                                            </span>
                                                        </a>
                                                    )
                                                })}
                                            </div>
                                        </article>
                                    )
                                })}
                            </section>
                        )}
                    </div>
                </div>
            </main>
        </>
    )
}

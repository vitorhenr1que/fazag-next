import React,{useState,useRef,useEffect,useContext,createContext} from 'react'
import { defaultHomeBanners } from '../types/homeBanners'
export const Local=createContext(false)
const apply='https://matriculas.fazag.edu.br', student='https://portais.qualinfonet.com.br/fazag/', ava='https://moodle.fazag.edu.br', ps='/processo-seletivo-2027-1',events='/eventos-institucionais',news='/fazaginforma',wa='https://wa.me/5575981048077',pdi='/static/regulamentos/pdi.pdf'
const campus=[['A UNIFAZAG','/institucional'],['História','/historia'],['Reitoria','/reitoria'],['Infraestrutura','/infraestrutura'],['Laboratórios','/laboratorios'],['Biblioteca','/biblioteca'],['Organograma','/organograma'],['Publicações institucionais','/publicacoes-institucionais'],['Missão, visão e valores',news+'/a-faculdade-zacarias-de-goes-tem-como-missao-contribuir'],['CPA',news+'/cpa'],['Regimento geral','/static/regulamentos/regulamentogeral.pdf']]
const academic=[['Portal do Aluno',student],['Ambiente Virtual',ava],['Calendário acadêmico','/calendario-academico'],['Monitoria',news+'/monitoria'],['NUSP','/nusp'],['Egressos','/egressos'],['Consulta de diploma','/consulta-diploma'],['Histórico escolar','/consulta-historico']]
const nav=[['A UNIFAZAG',campus],['Cursos',[['Graduação','/cursos'],['Formas de ingresso','/ingresso'],['Processo seletivo 2027.1',ps]]],['Ingresso','/ingresso'],['Vida acadêmica',[...academic,['Eventos',events],['Feira de Inovação',news+'/feira-de-inovacao']]],['Notícias',news],['Contato','/contato']]
export const pages=['institucional','historia','reitoria','infraestrutura','laboratorios','ingresso','contato','eventos-institucionais','biblioteca']
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function Icon({name='arrow'}){
 const paths={arrow:'M3 12h18m-7-7 7 7-7 7',out:'M5 19 19 5M6 5h13v13',down:'m6 9 6 6 6-6',prev:'M21 12H3m7-7-7 7 7 7',menu:'M2 6h20M2 12h20M2 18h20',close:'M5 5l14 14M19 5 5 19',search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
 return <svg className="od-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
function A({to,children,...rest}){
 const local=useContext(Local)
 const href=!local||!to.startsWith('/')?to:to==='/static/regulamentos/regulamentogeral.pdf'?'https://fazag.edu.br'+to:to.startsWith('/static/')?'portal/public'+to:local.has(to)?'#'+to:'https://fazag.edu.br'+to
 return <a href={href} {...rest}>{children}</a>
}
function Photo({id,alt='',...props}){return <img src={useContext(Local)?'portal/public/uni/'+id+'.jpg':'/uni/'+id+'.jpg'} alt={alt} {...props}/>}
function Brand(){return <A to="/" className="brand"><img src={(useContext(Local)?'portal/public':'')+'/images/logo/unifazag-vermelho.png'} width="900" height="240" alt="UNIFAZAG • Início"/></A>}
function BrandWhite(){return <A to="/" className="brand"><img src={(useContext(Local)?'portal/public':'')+'/images/logo/unifazag-branca.png'} width="900" height="240" alt="UNIFAZAG • Início"/></A>}
function Links({items}){return <>{items.map(([label,path])=><A key={label} to={path}>{label}<Icon name={path.startsWith('http')?'out':'arrow'}/></A>)}</>}
export function Mast({courses=[]}){
 const [menu,set]=useState(''),[mobile,toggle]=useState(false),bar=useRef(null),opener=useRef(null)
 function close(){set('');toggle(false)}
 useEffect(()=>{function outside(e){if(!bar.current?.contains(e.target))close()}
 function esc(e){if(e.key==='Escape'){close();opener.current?.focus()}}
 document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc)}},[])
 return <header ref={bar} className="uni mast" onClick={e=>{if(e.target.closest('a'))close()}}>
 <a href="#conteudo" className="skip" onClick={e=>{e.preventDefault();document.getElementById('conteudo')?.focus()}}>Ir ao conteúdo</a>
 <div className="utility"><div className="wrap"><span><Icon name="pin"/>Valença, Bahia</span><A to="/biblioteca">Biblioteca</A><A to="/calendario-academico">Calendário acadêmico</A><A to={ava}>Ambiente Virtual <Icon name="out"/></A><A to={student}><Icon name="user"/> Portal do Aluno</A></div></div>
 <div className="wrap mainbar"><Brand/><nav aria-label="Navegação principal" className={mobile?'expanded':''}>
 {nav.map(([label,value])=>typeof value==='string'?<A key={label} to={value}>{label}</A>:<div key={label}><button aria-expanded={menu===label} onClick={e=>{opener.current=e.currentTarget;set(menu===label?'':label)}}>{label}<Icon name="down"/></button>
 {menu===label&&<div className="drop"><Links items={value}/>{label==='Cursos'&&courses.map(c=><A key={c.id} to={'/cursos/'+c.slug}>{c.name}</A>)}</div>}</div>)}
 </nav><A to={ps} className="cta">Inscreva-se <Icon name="out"/></A>
 <button className="hamb" aria-label={mobile?'Fechar menu':'Abrir menu'} aria-expanded={mobile} onClick={e=>{opener.current=e.currentTarget;toggle(!mobile);set('')}}><Icon name={mobile?'close':'menu'}/></button></div></header>
}
const emecUrl = 'https://emec.mec.gov.br/emec/consulta-cadastro/detalhamento/d96957f455f6405d14c6542552b0f6eb/MjU2OA=='

export function Base({children,courses=[]}){
 return <footer className="uni base"><div className="wrap"><div className="footgrid"><div><BrandWhite/><p>Centro Universitário Zacarias de Góes</p><p>Rua A, s/n, Jardim Grimaldi<br/>Valença, BA · 45400-000</p><A to="/contato">Fale conosco <Icon/></A>{children}
 <A to={emecUrl} className="emec" target="_blank" rel="noopener noreferrer">
  <span><img src="/uni/emec.png" width="110" height="39" alt=""/>Consulte o cadastro da UNIFAZAG no sistema e-MEC.</span>
  <img src="/uni/emec-qr.png" width="147" height="147" alt=""/>
 </A></div>
 <div><b>Instituição</b><Links items={[...campus.slice(1,6),campus[7],['Plano institucional',pdi],['Cadastro e-MEC',emecUrl]]}/></div>
 <div><b>Vida acadêmica</b><Links items={academic}/></div><div><b>Estude aqui</b><Links items={[['Cursos','/cursos'],['Processo seletivo',ps],['Formas de ingresso','/ingresso'],['Educa Mais Brasil','https://www.educamaisbrasil.com.br/'],['Motiva Bolsas','https://www.motivabolsas.com.br/'],['Quero Bolsa','https://querobolsa.com.br/']]}/></div></div>
 {courses.length>0&&<details><summary>Todos os cursos</summary><div className="degrees">{courses.map(c=><A key={c.id} to={'/cursos/'+c.slug}>{c.name}</A>)}</div></details>}
 <div className="end"><span>© UNIFAZAG</span><A to="/privacy">Privacidade</A><A to="https://instagram.com/faculdade_fazag">Instagram</A><A to="https://facebook.com/fazag">Facebook</A><A to="https://www.youtube.com/channel/UCU97-2ut5JjiS3y9vZPQSGg">YouTube</A></div></div></footer>
}
function HomeCarousel({ banners }) {
  const [index, setIndex] = useState(0)
  const local = useContext(Local)
  const count = banners.length
  if (!count) return null

  const current = index % count
  const banner = banners[current]
  const image = local && banner.image.startsWith('/') ? 'portal/public' + banner.image : banner.image
  const move = step => setIndex(previous => (previous + count + step) % count)

  return (
    <section className="feature" aria-label="Destaques">
      <img key={banner.id} src={image} alt="" fetchpriority="high" className="backdrop" />
      <div className="wrap inner">
        <div className="featurecopy" aria-live="polite">
          {banner.eyebrow && <span className="eyebrow">{banner.eyebrow}</span>}
          <h1>
            {banner.title}{banner.highlight && <><br /><em>{banner.highlight}</em></>}
            {!/[.!?…]$/.test(banner.highlight || banner.title) && <span>.</span>}
          </h1>
          {banner.linkUrl && <A className="plain" to={banner.linkUrl}>{banner.linkLabel}<Icon /></A>}
        </div>
        {count > 1 && (
          <div className="slider">
            <div className="segments">
              {banners.map((item, position) => (
                <button type="button" key={item.id} aria-label={'Mostrar ' + item.title}
                  aria-current={current === position} onClick={() => setIndex(position)} />
              ))}
            </div>
            <span>{String(current + 1).padStart(2, '0')} <small>/ {String(count).padStart(2, '0')}</small></span>
            <button type="button" className="circle" aria-label="Destaque anterior" onClick={() => move(-1)}><Icon name="prev" /></button>
            <button type="button" className="circle" aria-label="Próximo destaque" onClick={() => move(1)}><Icon /></button>
          </div>
        )}
      </div>
    </section>
  )
}

export function Home({courses=[],posts=[],children,banners=defaultHomeBanners}){
 return <div className="uni"><HomeCarousel banners={banners}/>
 <Finder courses={courses} compact primaryHeading={!banners.length}/>
 <section className="band"><div className="wrap split"><Photo id={3} loading="lazy" alt="Encontro de carreira e propósito com o Sebrae"/><div><span className="eyebrow">Ingresso 2027.1</span><h2>Como ingressar na UNIFAZAG</h2><p>Conheça as opções de vestibular, aproveite sua nota do Enem ou veja como solicitar transferência.</p><A className="plain" to="/ingresso">Formas de ingresso <Icon/></A>{children}</div></div></section>
 <Journal posts={posts} compact/></div>
}
export function Finder({courses=[],compact=false,primaryHeading=false}){
 const [q,set]=useState(''),[degree,filter]=useState(''),[all,expand]=useState(!compact)
 const key=compact?'uni-home-search':'uni-course-search'
 useEffect(()=>{try{const state=JSON.parse(sessionStorage.getItem(key)||'null');if(state){set(state.q);filter(state.degree);expand(state.all)}}catch{}},[key])
 useEffect(()=>{try{sessionStorage.setItem(key,JSON.stringify({q,degree,all}))}catch{}},[key,q,degree,all])
 const results=courses.filter(c=>norm(c.name).includes(norm(q))&&(!degree||degree===c.degree))
 const options=Array.from(new Set(courses.map(c=>c.degree).filter(Boolean)))
 const Title=compact&&!primaryHeading?'h2':'h1'
 return <section className="uni wrap finder"><div className="findtop"><div><span className="eyebrow">Graduação</span><Title>{compact?'Encontre seu curso':'Cursos de graduação'}</Title></div>
 <label className="field"><Icon name="search"/><input type="search" aria-label="Buscar curso por nome" placeholder="Digite o nome do curso" value={q} onChange={e=>set(e.target.value)}/>{q&&<button onClick={()=>set('')} aria-label="Limpar busca"><Icon name="close"/></button>}</label></div>
 {!compact&&options.length>0&&<div className="filter">{['',...options].map(d=><button key={d} aria-pressed={degree===d} onClick={()=>filter(d)}>{d||'Todos'}</button>)}</div>}
 <div className="rows">{results.slice(0,all||q?undefined:4).map(c=><A key={c.slug} to={'/cursos/'+c.slug}><span>{c.name}</span><small>{[c.degree,c.duration].filter(Boolean).join(' · ')}</small><Icon name="out"/></A>)}</div>
 {!results.length&&<p role="status">{courses.length?'Nenhum curso encontrado. Tente outro nome ou remova o filtro.':'Consulte o catálogo para verificar a oferta de cursos.'}</p>}
 {compact&&<div className="more">{!all&&!q&&results.length>4&&<button onClick={()=>expand(true)}>Mostrar mais cursos</button>}<A to="/cursos">Ver catálogo completo <Icon/></A></div>}</section>
}


export function Journal({posts=[],compact=false}){
 const Title=compact?'h2':'h1'
 return <section className="uni wrap journal"><span className="eyebrow">UNIFAZAG Informa</span><Title>{compact?'Em destaque':'Notícias'}</Title>
 {posts.length>0?<div className="story">{posts.slice(0,1).map(p=><A key={p.id} to={news+'/'+p.id}>{p.local?<Photo id={p.local} alt={p.title} loading="lazy"/>:p.image&&<img src={p.image} alt="" loading="lazy"/>}<time>{p.updatedAt}</time><h3>{p.title}</h3></A>)}<div>{posts.slice(1,compact?3:undefined).map(p=><A key={p.id} to={news+'/'+p.id}><time>{p.updatedAt}</time><h3>{p.title}</h3></A>)}<A className="plain" to={compact?news:events}>{compact?'Todas as notícias':'Eventos institucionais'} <Icon/></A></div></div>:<p>Nenhuma publicação disponível.</p>}</section>
}
const entry=[
 ['Vestibular online','Escolha o curso e consulte as instruções da prova online no portal de inscrições.'],
 ['Vestibular tradicional','Confira no edital do processo seletivo as datas, o formato da prova e os prazos de matrícula.'],
 ['Nota do Enem','Informe sua nota à equipe de matrículas para consultar as condições de ingresso no curso escolhido.'],
 ['Transferência','Se você já estuda em outra instituição, consulte a documentação para transferência e solicite a análise das disciplinas cursadas.'],
 ['Segunda graduação','Quem já concluiu uma graduação pode apresentar o diploma e o histórico para consultar as condições de ingresso.']
]
const library=[['Curatoria Editora',ava+'/mod/lti/launch.php?id=2'],['Repositório digital','http://zacarias-vlc.conecttelecom.com.br:8080/xmlui/'],['Revista científica','http://zacarias-vlc.conecttelecom.com.br:8081/ojs/index.php/fazag/login'],['Revista FAZAG · Volume 1','/static/revista_fazag_vol_1.pdf'],['Regulamento da biblioteca','/static/regbiblioteca.pdf']]
function LibraryAccess(){
 const [status,set]=useState(''),local=useContext(Local)
 if(local)return <a href="https://fazag.edu.br/biblioteca">Minha Biblioteca <Icon name="out"/></a>
 async function access(){set('Aguarde…');try{const r=await fetch('/api/biblioteca/acesso-direto',{method:'POST'});const data=await r.json();if(!r.ok||!data.url)throw Error();window.location.assign(data.url)}catch{set('Não foi possível abrir o acervo. Tente novamente.')}}
 return <><button className="plain" disabled={status==='Aguarde…'} onClick={access}>Minha Biblioteca <Icon name="out"/></button><span role="status">{status}</span></>
}
export const titles={institucional:'A UNIFAZAG',historia:'Nossa história',reitoria:'Reitoria',infraestrutura:'Infraestrutura',laboratorios:'Laboratórios',biblioteca:'Biblioteca',ingresso:'Formas de ingresso',contato:'Fale conosco','eventos-institucionais':'Eventos institucionais'}
const subjects={
 institucional:['O Centro Universitário Zacarias de Góes tem sede em Valença, no Baixo Sul da Bahia. A história da instituição começou como FAZAG, em 2002.',campus.slice(1)],
 historia:['Em 25 de janeiro de 2002, o Diário Oficial da União publicou a Portaria nº 190, que credenciou a Faculdade Zacarias de Góes Vasconcelos.',[['História da FAZAG',news+'/quem-somos'],['O patrono',news+'/zacarias-de-goes-e-vasconcelos-e-o-patrono-de-maria'],campus[8]]],
 reitoria:['Consulte a estrutura de gestão da UNIFAZAG, as atribuições dos setores e as publicações institucionais.',[campus[6],campus[7],['Plano de Desenvolvimento Institucional',pdi],['Contato com a instituição','/contato']]],
 infraestrutura:['O campus fica na Rua A, no bairro Jardim Grimaldi, em Valença. Conheça os espaços de estudo e os serviços de apoio acadêmico.',[campus[5],campus[4],['Núcleo de apoio · NUSP','/nusp'],['Como chegar','https://www.google.com/maps/search/?api=1&query=FAZAG+Valenca+Bahia']]],
 laboratorios:['O Plano de Desenvolvimento Institucional reúne as normas dos laboratórios de informática e orientações para as aulas práticas.',[['Consultar o regulamento no PDI',pdi],['Falar com a coordenação','https://wa.me/5575982296725'],['Consultar cursos','/cursos']]],
 biblioteca:['Acesse livros digitais, publicações científicas e trabalhos acadêmicos. O acervo virtual está disponível todos os dias, 24 horas por dia.',library],
 ingresso:['Escolha a modalidade de ingresso e confira as condições para o curso que você quer fazer.',[['Processo seletivo 2027.1',ps],['Documentos necessários',news+'/veja-a-lista-de-documentos-necessarios'],['Portal de inscrições',apply]]],
 contato:['Atendimento de segunda a sexta-feira. Selecione um setor para conversar pelo WhatsApp.',[['faculdade@fazag.edu.br','mailto:faculdade@fazag.edu.br'],['Ouvidoria','mailto:ouvidoria@fazag.edu.br'],['Endereço do campus','/infraestrutura']]],
 'eventos-institucionais':['Feira Interdisciplinar e SICFAZ fazem parte da programação acadêmica. Consulte as datas no calendário e acompanhe a cobertura dos encontros.',[['Calendário acadêmico','/calendario-academico'],['Feira de Inovação',news+'/feira-de-inovacao'],['Edital de monitoria · SICFAZ','/static/sicfaz/edital-monitoria-sicfaz.pdf'],['Notícias',news]]]
}
export function Section({page,leader=null,children}){
 const [intro,links]=subjects[page],photo={institucional:0,historia:0,infraestrutura:0,'eventos-institucionais':1,ingresso:4}[page]
 return <main className="uni"><div className="cover">{photo!=null&&<Photo id={photo} className="backdrop"/>}<div className="wrap"><span className="eyebrow">{page==='historia'?'Valença · Desde 2002':'UNIFAZAG'}</span><h1>{titles[page]}</h1></div></div>
 <div className="wrap article"><div className="articlegrid"><div><p className="lead">{intro}</p>
 {page==='historia'&&<p>Ramiro Campelo de Queiroz e Mollie Carol James Cerqueira fundaram a instituição. Hoje, como Centro Universitário Zacarias de Góes, a UNIFAZAG atende estudantes de Valença e das cidades vizinhas.</p>}
 {page==='ingresso'&&<A className="cta" to={apply}>Fazer inscrição <Icon name="out"/></A>}
 {page==='biblioteca'&&<LibraryAccess/>}
 {page==='laboratorios'&&<p>Para consultar horários de uso e atividades de uma disciplina, entre em contato com a coordenação do seu curso.</p>}
 {leader&&<><h2>{leader.title}</h2><p>{leader.personName}</p><p>{leader.description}</p></>}{children}</div>
 <div>{page==='ingresso'&&entry.map(([label,copy])=><details key={label}><summary>{label}</summary><p>{copy}</p><A className="plain" to={wa}>Falar com setor de matrículas <Icon name="out"/></A></details>)}
 {page==='contato'&&<div className="contact">{[['Matrículas','98104-8077','8h às 22h'],['Secretaria acadêmica','98104-4923','13h às 22h'],['Financeiro','98218-1138','8h às 22h'],['Coordenação','98229-6725','9h às 18h']].map(([name,num,time])=><a href={'https://wa.me/5575'+num.replace('-','')} key={num}><strong>{name}</strong><span>(75) {num} <Icon name="out"/></span><small>{time}</small></a>)}</div>}
 <div className="steps"><Links items={links}/></div></div></div>
 {page==='eventos-institucionais'&&<div className="split"><Photo id={5} alt="Encontro sobre Agosto Lilás e Setembro Amarelo"/><div><span className="eyebrow">Memória dos eventos</span><h2>Agosto Lilás e Setembro Amarelo</h2><A className="plain" to={news+'/encontro-fazag-integra-agosto-lilas-e-setembro-ama'}>Ler cobertura <Icon/></A></div></div>}
 </div></main>
}

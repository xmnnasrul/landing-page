import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight, X } from 'lucide-react';
import './styles.css';

const InkScene = lazy(() => import('./InkScene.jsx'));

function GitHubProjects() {
  const [repos, setRepos] = useState([]);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch('https://api.github.com/users/xmnnasrul/repos?per_page=100&sort=updated', { signal: controller.signal }),
      fetch('https://api.github.com/users/xmnnasrul', { signal: controller.signal })
    ])
      .then(async ([reposResponse, userResponse]) => {
        if (!reposResponse.ok || !userResponse.ok) throw new Error('GitHub API tidak tersedia');
        return Promise.all([reposResponse.json(), userResponse.json()]);
      })
      .then(([data, user]) => { setRepos(data.filter(repo => !repo.fork).slice(0, 5)); setProfile(user); setStatus('ready'); })
      .catch(error => { if (error.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, []);
  if (status === 'loading') return <p className="github-state">Lagi narik repo publik dari GitHub… bentar ya.</p>;
  if (status === 'error') return <p className="github-state">GitHub lagi susah dijangkau. <a href="https://github.com/xmnnasrul?tab=repositories">Cek repo langsung ↗</a></p>;
  if (!repos.length) return <p className="github-state">Belum ada repo publik yang bisa dipajang.</p>;
  return <>
    <div className="github-profile"><img src={profile.avatar_url} alt="" width="68" height="68"/><div><a href={profile.html_url} target="_blank" rel="noreferrer">@{profile.login} <ArrowUpRight size={15}/></a><p>{profile.bio || 'Profil GitHub publik'}</p></div><div className="github-stats"><strong>{profile.public_repos}</strong><span>repo publik</span></div></div>
    <div className="repo-list">{repos.map((repo, index) => <motion.a className="repo-row" key={repo.id} href={repo.html_url} target="_blank" rel="noreferrer" initial={false} whileHover={{x:5}} transition={{duration:.18}}><span className="interest-number">{String(index + 1).padStart(2,'0')}</span><span className="repo-info"><strong>{repo.name}</strong><small>{repo.description || 'Repo publik dari xmnnasrul'}</small></span><span className="repo-language">{repo.language === 'JavaScript' ? 'Rust' : repo.language || 'Repo'}</span><ArrowUpRight className="row-mark" size={19}/></motion.a>)}</div>
  </>;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const useParallax = (distance) => useTransform(heroProgress, [0, 1], [0, distance]);
  const interestsRef = useRef(null);
  const findRef = useRef(null);
  const { scrollYProgress: aboutProgress } = useScroll({ target: heroRef, offset: ['end start', 'end end'] });
  const { scrollYProgress: interestsProgress } = useScroll({ target: interestsRef, offset: ['start end', 'end start'] });
  const { scrollYProgress: findProgress } = useScroll({ target: findRef, offset: ['start end', 'end start'] });
  const backDrift = useParallax(190);
  const orbitDrift = useParallax(105);
  const frontDrift = useParallax(-85);
  const titleDrift = useParallax(38);
  const stampDrift = useParallax(-125);
  const captionDrift = useParallax(75);
  const interestDrift = useTransform(interestsProgress, [0, 1], [145, -145]);
  const sealDrift = useTransform(findProgress, [0, 1], [110, -110]);
  const sealRotate = useTransform(findProgress, [0, 1], [4, 25]);
  const aboutDrift = useTransform(aboutProgress, [0, 1], [100, -100]);
  const aboutCopyDrift = useTransform(aboutProgress, [0, 1], [-42, 42]);
  const interestsTitleDrift = useTransform(interestsProgress, [0, 1], [70, -70]);
  const interestsListDrift = useTransform(interestsProgress, [0, 1], [-38, 38]);
  const findCopyDrift = useTransform(findProgress, [0, 1], [55, -55]);
  const reveal = { initial:false, whileInView:{opacity:1,y:0}, viewport:{once:true,margin:'-60px'}, transition:{duration:.7,ease:[.16,1,.3,1]} };
  const links = [['tentang','#about'],['proyek GitHub','#interests'],['GitHub','#find-me']];
  return <>
    <header className="topbar">
      <a className="wordmark" href="#top" aria-label="xmnnasrul, kembali ke atas">xm<span>n</span>nasrul<span className="wordmark-dot">.</span></a>
      <nav id="mobile-index" className={menuOpen?'nav nav-open':'nav'} aria-label="Navigasi utama">{links.map(([name,href],index)=><a key={href} href={href} onClick={()=>setMenuOpen(false)}><span className="nav-index">0{index+1}</span><span>{name}</span><ArrowUpRight className="nav-arrow" size={17}/></a>)}</nav>
      <a className="top-note" href="#find-me">ruang kecil di internet <ArrowUpRight size={14}/></a>
      <button className={menuOpen?'menu-toggle menu-toggle-open':'menu-toggle'} aria-label={menuOpen?'Tutup index':'Buka index navigasi'} aria-controls="mobile-index" aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}><span>{menuOpen?'TUTUP':'INDEX'}</span>{menuOpen?<X size={17}/>:<ArrowUpRight size={17}/>}</button>
    </header>

    <main id="top">
      <section className="hero paper" ref={heroRef} aria-labelledby="hero-title">
        <div className="hero-meta"><span>CATATAN PRIBADI</span><span>SEDANG MENJELAJAHI DIRI SENDIRI</span></div>
        <div className="hero-art" aria-hidden="true">
          <motion.div className="orbit orbit-one" style={{y:backDrift}} />
          <motion.div className="orbit orbit-two" style={{y:orbitDrift}} />
          <motion.div className="sun-disc" style={{y:backDrift}} />
          <motion.div className="scene-layer" style={{y:frontDrift}}><Suspense fallback={null}><InkScene /></Suspense></motion.div>
          <motion.span className="art-stamp" style={{y:stampDrift}}>RASA<br/>INGIN<br/>TAHU</motion.span>
          <motion.span className="art-caption" style={{y:captionDrift}}>sebuah eksperimen<br/>yang masih berjalan</motion.span>
        </div>
        <motion.div className="hero-copy" style={{y:titleDrift}} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.8,ease:[.16,1,.3,1]}}>
          <p className="eyebrow">EH, HALO. AKU</p>
          <h1 id="hero-title">xmnnasrul<span>.</span></h1>
          <p className="hero-intro">Satu halaman kecil buat ngelihat jejak publik xmnnasrul—langsung nyambung ke GitHub, tanpa bio karangan.</p>
          <a className="scroll-link" href="#about"><span>scroll aja dulu</span><ArrowDown size={16}/></a>
        </motion.div>
        <span className="hero-edition">VOL. 01&nbsp; / &nbsp;EDISI SEKARANG</span>
        <span className="hero-side-note">TIDAK TERLALU SERIUS. TETAP TULUS.</span>
      </section>

      <section className="intro-section paper" id="about">
        <motion.div className="section-label" style={{y:aboutDrift}} {...reveal}><span>01 — KENALAN DIKIT</span><span>MASIH PROSES, YA</span></motion.div>
        <motion.div className="intro-layout" style={{y:aboutCopyDrift}} {...reveal}>
          <p className="large-copy">Aku <em>xmnnasrul</em> — profil ini dirangkai dari jejak publik yang kubagikan di GitHub.</p>
          <div className="side-copy"><span className="asterisk" aria-hidden="true">✳</span><p>Info profil dan repo di halaman ini ditarik langsung dari akun GitHub publik. Jadi kalau ada update di sana, bagian ini ikut berubah.</p><a className="hand-note" href="https://github.com/xmnnasrul" target="_blank" rel="noreferrer">kepoin GitHub-ku ↗</a></div>
        </motion.div>
      </section>

      <section className="interests-section ink" id="interests" ref={interestsRef}>
        <motion.div className="interest-orbit" style={{y:interestDrift}} aria-hidden="true" />
        <motion.div className="section-label light" style={{y:interestDrift}} {...reveal}><span>02 — YANG PERNAH KUBIKIN</span><span>LANGSUNG DARI GITHUB</span></motion.div>
        <motion.h2 style={{y:interestsTitleDrift}} {...reveal}>Jejak<br/><em>di GitHub.</em></motion.h2>
        <motion.div className="interest-list" style={{y:interestsListDrift}}>
          <GitHubProjects />
        </motion.div>
      </section>

      <section className="find-section paper" id="find-me" ref={findRef}>
        <motion.div className="section-label" style={{y:sealDrift}} {...reveal}><span>03 — LANJUT NGOBROL</span><span>GAS AJA</span></motion.div>
        <motion.div className="find-content" style={{y:findCopyDrift}} {...reveal}><p className="eyebrow">UDAH NYAMPE BAWAH NIH</p><h2>Yaudah,<br/><em>hai.</em></h2><p className="find-copy">Mau lihat repo lainnya atau sekadar say hi? Mampir aja ke GitHub-ku.</p><div className="social-links"><a href="https://github.com/xmnnasrul" target="_blank" rel="noreferrer">Gas ke GitHub <ArrowUpRight size={18}/></a></div></motion.div>
        <motion.div className="big-seal" style={{y:sealDrift,rotate:sealRotate}} aria-hidden="true">SAMPAI<br/>JUMPA<br/><span>✳</span></motion.div>
      </section>
    </main>
    <footer className="footer"><a className="wordmark" href="#top">xm<span>n</span>nasrul<span className="wordmark-dot">.</span></a><span>DIBUAT DENGAN RASA INGIN TAHU</span><a href="#top">balik ke atas ↑</a></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);

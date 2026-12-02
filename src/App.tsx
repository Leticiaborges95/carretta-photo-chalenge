import { useEffect, useState } from "react";
import { Camera, Clock3, Sparkles, Star } from "lucide-react";
import { challenges } from "./data/challenges";
import { getEventState, releaseTimes, EVENT_DATE } from "./data/schedule";
import Countdown from "./components/Countdown";
import PhotoUpload from "./components/PhotoUpload";
import PhotoGallery from "./components/PhotoGallery";
import Admin from "./pages/Admin";

function Home() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(id); }, []);
  const state = getEventState(now);
  const challenge = state.current >= 0 ? challenges[state.current] : null;
  const nextTime = state.next >= 0 ? releaseTimes[state.next] : null;
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "long", year: "numeric" }).format(new Date(`${EVENT_DATE}T12:00:00-03:00`));

  return <main className="site-shell">
    <header className="topbar"><div className="brand-mark"><Camera size={20}/></div><div className="brand-text"><b>CARRETTA</b><span>FORMANDOS 2026</span></div><a href="admin" className="admin-link">ORGANIZAÇÃO</a></header>
    <section className="hero">
      <div className="hero-glow"></div><span className="eyebrow"><Sparkles size={13}/> UMA NOITE. SETE MISSÕES. INÚMERAS MEMÓRIAS.</span>
      <h1>PHOTO<br/><em>CHALLENGE</em></h1><div className="hero-rule"></div>
      <p className="hero-sub">A formatura acontece uma vez.<br/>As lembranças ficam para sempre.</p>
      <div className="event-date"><Clock3 size={15}/>{dateLabel} <span>·</span> 20h30 às 23h30</div>
    </section>

    <section className="challenge-area">
      {state.status === "before" ? <div className="challenge-card waiting">
        <div className="mission-label"><span className="live-dot muted-dot"></span> A EXPERIÊNCIA COMEÇA EM BREVE</div>
        <div className="mission-number">07 <small>MISSÕES</small></div>
        <h2>Prepare sua câmera!</h2><p>Às 20h30, a primeira missão será liberada. Volte a esta página para participar.</p>
        <Countdown minutes={state.minutesToNext}/>
        <div className="schedule-strip">{releaseTimes.map((t,i)=><span key={t}><b>{String(i+1).padStart(2,"0")}</b>{t}</span>)}</div>
      </div> : state.status === "ended" ? <div className="challenge-card ended">
        <div className="mission-label"><Star size={14}/> DESAFIO CONCLUÍDO</div><div className="mission-number">07 <small>MISSÕES</small></div>
        <h2>Que noite inesquecível!</h2><p>Obrigado por fazer parte do Photo Challenge Carretta 2026. Confira os registros aprovados na galeria.</p>
      </div> : challenge ? <div className="challenge-card">
        <div className="mission-label"><span className="live-dot"></span> MISSÃO LIBERADA <span className="mission-time">{releaseTimes[state.current]}</span></div>
        <div className="mission-number">{String(challenge.number).padStart(2,"0")}<small> / 07</small></div>
        <h2>{challenge.title}</h2><p>{challenge.description}</p><div className="mission-hint"><Sparkles size={15}/>{challenge.hint}</div>
        {nextTime && <Countdown minutes={state.minutesToNext}/>}
        <div className="progress-track">{challenges.map((c,i)=><span key={c.number} className={i<=state.current ? "filled" : ""}></span>)}</div>
      </div> : null}
      {state.status === "live" && <PhotoUpload challengeNumber={state.current+1} disabled={false}/>}
      {state.status === "ended" && <PhotoUpload challengeNumber={7} disabled={false}/>}
    </section>
    <PhotoGallery/>
    <footer><div className="footer-star">✦</div><p>UMA CELEBRAÇÃO DE CONQUISTAS, AMIZADES E NOVOS COMEÇOS.</p><b>CARRETTA <span>·</span> 2026</b></footer>
  </main>;
}

export default function App() {
  const path = window.location.pathname;
  return path.endsWith("/admin") || path.endsWith("/admin/") ? <Admin/> : <Home/>;
}

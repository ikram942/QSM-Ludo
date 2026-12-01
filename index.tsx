import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, Home, RotateCcw, Rocket, Sparkles, Star, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { missions, scoreAnswers } from "@/lib/game";
import world from "@/assets/world.webp.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Quandary — The Lost Sheep Adventure" },
    { name: "description", content: "Deviens capitaine de la colonie ! Quatre missions pour enquêter, écouter et développer ton esprit critique dans une aventure éducative immersive." },
    { property: "og:title", content: "Quandary — The Lost Sheep Adventure" },
    { property: "og:description", content: "Une aventure éducative en quatre missions : observe, réfléchis et sauve la colonie." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

type Screen = "welcome" | "intro" | "game" | "final" | "finished";

function Confetti() {
  return <div className="confetti" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} />)}</div>;
}

function Index() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sound, setSound] = useState(true);
  const mission = missions[current];
  const selected = answers[current];
  const score = scoreAnswers(answers);
  const correct = selected !== undefined && selected === mission?.correct;

  function playTone(success = true) {
    if (!sound) return;
    try {
      const audio = new AudioContext();
      const gain = audio.createGain();
      gain.connect(audio.destination);
      gain.gain.setValueAtTime(0.055, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.45);
      [0, 0.12, 0.24].forEach((offset, index) => {
        const oscillator = audio.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = (success ? [523, 659, 784] : [392, 440, 523])[index] ?? 523;
        oscillator.connect(gain);
        oscillator.start(audio.currentTime + offset);
        oscillator.stop(audio.currentTime + offset + 0.16);
      });
      window.setTimeout(() => { void audio.close(); }, 700);
    } catch { /* Sound is optional when unavailable. */ }
  }
  function changeScreen(next: Screen) { setScreen(next); window.scrollTo({ top: 0, behavior: "instant" }); }
  function restart() { setAnswers([]); setCurrent(0); changeScreen("intro"); }
  function choose(index: number) {
    if (selected !== undefined || !mission) return;
    setAnswers(previous => [...previous, index]);
    playTone(index === mission.correct);
  }
  function next() {
    playTone();
    if (current === 3) changeScreen("final");
    else { setCurrent(current + 1); window.scrollTo({ top: 0, behavior: "instant" }); }
  }

  return <div className="app-shell">
    <header className="site-header">
      <Button variant="ghost" className="brand" onClick={() => changeScreen("welcome")} aria-label="Quandary, accueil">
        <span className="brand-sheep">🐑</span><span>QUANDARY<span className="brand-caption">THE LOST SHEEP ADVENTURE</span></span>
      </Button>
      <nav aria-label="Navigation principale">
        <Button variant="ghost" className={screen === "welcome" ? "nav-link active" : "nav-link"} onClick={() => changeScreen("welcome")}>L’aventure</Button>
        <Button variant="ghost" className={screen !== "welcome" ? "nav-link active" : "nav-link"} onClick={() => changeScreen("intro")}>Les missions <span className="nav-count">4</span></Button>
      </nav>
      <div className="header-actions">{screen === "game" && <span className="score-chip"><Star size={17} fill="currentColor" /> {score} <small>pts</small></span>}
        <Button variant="soft" size="icon" className="sound-control" title={sound ? "Couper le son" : "Activer le son"} aria-label={sound ? "Couper le son" : "Activer le son"} aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</Button>
      </div>
    </header>

    {screen === "welcome" && <main>
      <section className="welcome-scene">
        <img className="world-image" src={world.url} alt="Une colonie fantastique dans une prairie, ses moutons et une jeune capitaine accompagnée d'un robot" />
        <div className="hero-content entrance">
          <span className="eyebrow"><span className="live-dot" /> UNE GRANDE AVENTURE T’ATTEND</span>
          <h1>QUANDARY</h1>
          <div className="adventure-title"><span>THE LOST SHEEP ADVENTURE</span></div>
          <p>Es-tu prêt à devenir un véritable capitaine<br className="desktop-break" /> et à sauver la colonie ?</p>
          <Button variant="adventure" onClick={() => { playTone(); changeScreen("intro"); }}><Rocket /> COMMENCER L’AVENTURE <ArrowRight /></Button>
          <div className="hero-facts"><span><Check /> 4 missions</span><i /><span><Star /> 400 points à gagner</span><i /><span>100 % aventure</span></div>
        </div>
        <span className="floating-token token-star" aria-hidden="true">⭐</span><span className="floating-token token-rocket" aria-hidden="true">🚀</span><span className="floating-token token-light" aria-hidden="true">💡</span>
        <span className="scene-label label-sheep">🐑 La colonie compte sur toi !</span><span className="scene-label label-captain">Prêt pour la mission, capitaine ? ✨</span>
      </section>
      <section className="mission-overview">
        <span className="section-eyebrow">UN PETIT PAS. UNE GRANDE DÉCISION.</span>
        <h2>Quatre missions. Un vrai capitaine.</h2>
        <p>Observe, écoute, réfléchis… et fais la différence !</p>
        <div className="mission-grid">{missions.map((item, i) => <article className={`mission-preview mission-theme-${i}`} key={item.title}>
          <div className="preview-art"><img src={item.image} alt={item.title} /><span className="mission-number">0{i + 1}</span></div>
          <div className="preview-copy"><span>MISSION {i + 1}</span><h3>{item.title}</h3><div className="preview-tag">{item.icon} {item.tag}</div></div>
        </article>)}</div>
        <div className="learning-note"><span>🌱</span><p>Les grandes aventures commencent par de bonnes questions.</p><Sparkles size={18} /></div>
      </section>
    </main>}

    {screen === "intro" && <main className="intro-screen entrance">
      <span className="eyebrow">🚀 LE DÉPART DE TON AVENTURE</span>
      <h1>Bienvenue, jeune capitaine !</h1>
      <p>Quatre missions t’attendent. Observe, réfléchis et choisis<br className="desktop-break" /> intelligemment pour réussir ton aventure.</p>
      <div className="mission-grid">{missions.map((item, i) => <article className={`mission-preview mission-theme-${i}`} key={item.title}><div className="preview-art"><img src={item.image} alt={item.title} /><span className="mission-number">0{i + 1}</span></div><div className="preview-copy"><span>MISSION {i + 1}</span><h3>{item.icon} {item.title}</h3><div className="preview-tag"><Star size={14} /> 100 POINTS</div></div></article>)}</div>
      <Button variant="adventure" onClick={() => { setCurrent(0); setAnswers([]); playTone(); changeScreen("game"); }}>C’EST PARTI ! <ArrowRight /></Button>
    </main>}

    {screen === "game" && mission && <main className={`game-screen mission-theme-${current}`}>
      <div className="game-progress"><div><span>TON AVENTURE</span><strong>Mission {current + 1}<span> / 4</span></strong></div><div className="progress-track"><span className={`progress-fill progress-${current + 1}`} /></div><div className="progress-stops">{missions.map((item, i) => <span key={item.title} className={i <= current ? "reached" : ""}>{i < current ? <Check size={14} /> : i + 1}</span>)}</div></div>
      <div className="mission-layout entrance" key={current}>
        <div className="mission-visual"><img src={mission.image} alt={mission.title} /><span className="visual-label">{mission.icon} MISSION {current + 1} · {mission.tag}</span><div className="visual-spark" aria-hidden="true">{mission.icon}</div></div>
        <section className="question-area"><span className="section-eyebrow">MISSION {current + 1} · {mission.title.toUpperCase()}</span><h1>{mission.question}</h1>
          <div className="answers">{mission.answers.map((answer, i) => <Button variant="answer" key={answer} disabled={selected !== undefined} className={selected !== undefined && i === mission.correct ? "is-correct" : selected === i ? "is-wrong" : ""} onClick={() => choose(i)}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{answer}</span>{selected !== undefined && i === mission.correct ? <Check /> : selected === i ? <X /> : null}</Button>)}</div>
          {selected !== undefined && <div className={`feedback entrance ${correct ? "feedback-correct" : "feedback-wrong"}`} role="status"><strong>{correct ? "🌟 Bravo ! Excellente décision !" : "💡 Oups ! Essaie de réfléchir autrement !"}</strong><p>{mission.explanation}</p><div className="feedback-bottom"><span>{correct ? "+100 points · Une étoile gagnée !" : "Continue, chaque mission t'apprend quelque chose."}</span><Button variant="adventure" onClick={next}>CONTINUER <ArrowRight /></Button></div></div>}
        </section>
      </div>
      {correct && <Confetti />}
    </main>}

    {(screen === "final" || screen === "finished") && <main className="final-screen entrance">
      <Confetti /><div className="trophy-scene"><span className="celebrating-avatar">🧑‍✈️</span><span className="big-trophy">🏆</span><span className="trophy-spark">✨</span></div>
      <span className="eyebrow">AVENTURE ACCOMPLIE</span><h1>{screen === "finished" ? "À bientôt, capitaine !" : "BRAVO, CAPITAINE !"}</h1>
      <div className="final-score">{score}<span> / 400 points</span></div>
      <div className="reward-stars" aria-label={`${score / 100} étoiles sur 4`}>{missions.map((item, i) => <Star key={item.title} className={answers[i] === item.correct ? "earned" : ""} fill="currentColor" />)}</div><p className="correct-count">{score / 100} bonnes réponses sur 4 missions</p>
      <p className="final-message">Félicitations ! Tu as terminé ton aventure Quandary. N'oublie pas : un bon leader ne prend pas ses décisions au hasard. Il écoute les autres, analyse les situations et réfléchit aux conséquences de ses choix.</p>
      <div className="final-actions"><Button variant="adventure" onClick={restart}><RotateCcw /> REJOUER</Button><Button variant="soft" onClick={() => changeScreen(screen === "finished" ? "welcome" : "finished")}>{screen === "finished" ? <Home /> : <Star />}{screen === "finished" ? "ACCUEIL" : "TERMINER"}</Button></div>
    </main>}

    <footer className="site-footer"><span>🐑 <strong>QUANDARY</strong> · Une aventure pour apprendre à décider.</span><span>Réfléchir. Écouter. Grandir. <span>✦</span></span></footer>
  </div>;
}

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Award, BookOpen, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Compass, Download, Flame, Headphones, Home, LockKeyhole, Map, Moon, Pause, Play, Plus, RotateCcw, Search, Settings2, ShoppingBag, Sparkles, Star, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { verifiedWorksheets, workbook, zones } from './data/workbook.js';
import { awardDaily, completeWorksheet, exportProgress, importProgress, levelFor, loadProgress, saveProgress, todayKey, xpToNext } from './lib/progress.js';

const navItems = [
  { id: 'home', label: 'Camp', icon: Home },
  { id: 'map', label: 'World map', icon: Map },
  { id: 'practice', label: 'Practice', icon: Sparkles },
  { id: 'book', label: 'Workbook', icon: BookOpen },
  { id: 'shop', label: 'Field shop', icon: ShoppingBag },
];
const shopItems = [
  { id: 'moss-cloak', name: 'Mossway cloak', type: 'Trail outfit', price: 18, icon: '🧥', description: 'A soft green cloak for long walks between words.', accent: 'mint' },
  { id: 'lantern-glow', name: 'Lantern glow', type: 'Companion light', price: 25, icon: '🏮', description: 'A warm little glow beside your player badge.', accent: 'gold' },
  { id: 'atlas-pin', name: 'Atlas pin', type: 'Map marker', price: 32, icon: '📍', description: 'Mark every place you have explored.', accent: 'coral' },
  { id: 'fern-crown', name: 'Fern crown', type: 'Trail outfit', price: 40, icon: '🌿', description: 'A little forest flair for your explorer avatar.', accent: 'mint' },
  { id: 'starlight-title', name: 'Wordfinder title', type: 'Nameplate', price: 48, icon: '✦', description: 'Show a small title beneath your name.', accent: 'gold' },
  { id: 'compass-spark', name: 'Compass sparks', type: 'Trail effect', price: 60, icon: '🧭', description: 'A soft constellation shimmer around the compass.', accent: 'coral' },
];
const avatars = ['🧭', '🦊', '🦉', '🐿️', '🦋', '🦔'];
const badgeInfo = {
  'first-trail': ['First Footsteps', 'Finish your first worksheet stop.', '🥾', 'BRONZE'],
  'five-stops': ['Five Little Stops', 'Explore five different worksheet stops.', '🗺️', 'SILVER'],
  'ten-stops': ['Ten Stops Wide', 'Complete ten different worksheet trails.', '🥇', 'GOLD'],
  'twentyfive-stops': ['Far-Walker', 'Complete twenty-five different worksheet trails.', '🏆', 'PLATINUM'],
  'steady-steps': ['Steady Steps', 'Keep a three-day learning streak.', '🔥', 'BRONZE'],
  'perfect-page': ['Perfect Page', 'Earn a perfect score on a verified worksheet.', '✨', 'RARE'],
  'secret-grove': ['Secret Grove', 'Complete all six currently verified warm-up stops.', '🌲', 'SECRET'],
};
function beep(enabled, success = true) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination); osc.type = 'sine';
    osc.frequency.value = success ? 660 : 220; gain.gain.setValueAtTime(0.07, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(); osc.stop(ctx.currentTime + 0.19); osc.onended = () => ctx.close();
  } catch { /* Audio is optional; visual feedback remains available. */ }
}
function initials(name) { return name?.trim()?.slice(0, 1)?.toUpperCase() || 'E'; }

export default function App() {
  const [progress, setProgress] = useState(loadProgress);
  const [view, setView] = useState('home');
  const [worksheetNo, setWorksheetNo] = useState(() => Math.max(1, Math.min(110, loadProgress().lastViewedPage - 4)));
  const [readerPage, setReaderPage] = useState(() => Math.max(1, Math.min(120, loadProgress().lastViewedPage)));
  const [toast, setToast] = useState('');
  const [welcome, setWelcome] = useState(() => !loadProgress().welcomeSeen);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [shopFilter, setShopFilter] = useState('All');
  const [pageDraft, setPageDraft] = useState(String(Math.max(1, Math.min(120, loadProgress().lastViewedPage))));
  const [importError, setImportError] = useState('');
  const currentLevel = xpToNext(progress.xp);
  const todayComplete = useMemo(() => Object.values(progress.completed).some(item => item.date === todayKey()), [progress.completed]);
  const verifiedCount = verifiedWorksheets.length;
  const completedCount = Object.keys(progress.completed).length;
  const selectedWorksheet = worksheetNo;
  const allWorksheet = verifiedWorksheets.find(item => item.number === worksheetNo);

  const updateProgress = (next) => setProgress(current => {
    const value = typeof next === 'function' ? next(current) : next;
    saveProgress(value);
    return value;
  });
  const showToast = (message) => { setToast(message); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => setToast(''), 3200); };

  useEffect(() => {
    const { progress: next, reward } = awardDaily(loadProgress());
    if (reward) {
      saveProgress(next);
      setProgress(next);
      window.setTimeout(() => showToast(`Daily trail gift · +${reward} Learning Coins`), 600);
    }
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = progress.dark ? 'dark' : 'light'; }, [progress.dark]);
  useEffect(() => { document.documentElement.style.setProperty('--reading-scale', progress.fontScale); }, [progress.fontScale]);

  const openWorksheet = (number, read = false) => {
    const page = number + 4;
    setWorksheetNo(number); setReaderPage(page); setPageDraft(String(page));
    updateProgress(p => ({ ...p, lastViewedPage: page }));
    if (read || !verifiedWorksheets.some(item => item.number === number)) setView('book');
    else startChallenge(number);
  };
  const startChallenge = (number = worksheetNo) => {
    const selected = verifiedWorksheets.find(item => item.number === number);
    if (!selected) { showToast('That scanned stop is ready in the workbook reader. Practice sets are being verified separately.'); return; }
    setWorksheetNo(number);
    setChallenge({ worksheet: selected, index: 0, score: 0, revealed: false, chosen: null, finished: false, answered: [], usedWords: [] });
    setView('practice');
  };
  const answerQuestion = (answer) => {
    if (!challenge || challenge.revealed) return;
    const item = challenge.worksheet.items[challenge.index];
    const correct = answer.toLowerCase() === item.answer.toLowerCase();
    beep(progress.sound, correct);
    setChallenge(c => ({ ...c, revealed: true, chosen: answer, score: c.score + (correct ? 1 : 0), answered: [...c.answered, { correct, answer }], usedWords: correct && c.worksheet.type === 'cloze' ? [...new Set([...c.usedWords, item.answer])] : c.usedWords }));
  };
  const nextQuestion = () => {
    if (!challenge) return;
    if (challenge.index + 1 >= challenge.worksheet.items.length) {
      const outcome = completeWorksheet(progress, challenge.worksheet.number, challenge.score, challenge.worksheet.items.length);
      updateProgress(outcome.progress);
      setChallenge(c => ({ ...c, finished: true, reward: outcome }));
      beep(progress.sound, true);
      if (outcome.newlyUnlocked.length) {
        const badgeName = badgeInfo[outcome.newlyUnlocked[0]]?.[0] || 'A new achievement';
        window.setTimeout(() => showToast(`Achievement unlocked · ${badgeName}`), 500);
      }
      return;
    }
    setChallenge(c => ({ ...c, index: c.index + 1, revealed: false, chosen: null }));
  };
  const purchase = (item) => {
    if (progress.owned.includes(item.id)) {
      updateProgress(p => ({ ...p, equipped: p.equipped.includes(item.id) ? p.equipped.filter(id => id !== item.id) : [...p.equipped, item.id] }));
      showToast(progress.equipped.includes(item.id) ? `${item.name} put away` : `${item.name} equipped`);
      beep(progress.sound); return;
    }
    if (progress.coins < item.price) { showToast(`You need ${item.price - progress.coins} more coins for ${item.name}.`); beep(progress.sound, false); return; }
    updateProgress(p => ({ ...p, coins: p.coins - item.price, owned: [...p.owned, item.id], equipped: [...p.equipped, item.id] }));
    showToast(`${item.name} added to your kit`); beep(progress.sound);
  };
  const toggleBookmark = () => {
    const has = progress.bookmarks.includes(readerPage);
    updateProgress(p => ({ ...p, bookmarks: has ? p.bookmarks.filter(page => page !== readerPage) : [...p.bookmarks, readerPage] }));
    showToast(has ? 'Bookmark removed' : `Page ${readerPage} saved to bookmarks`); beep(progress.sound);
  };
  const setReader = (page) => {
    const safe = Math.max(1, Math.min(120, Number(page) || 1));
    setReaderPage(safe); setPageDraft(String(safe)); updateProgress(p => ({ ...p, lastViewedPage: safe }));
  };
  const welcomeDone = (name) => {
    const clean = name.trim() || 'Explorer';
    updateProgress(p => ({ ...p, name: clean, welcomeSeen: true })); setWelcome(false); showToast(`Your trail begins, ${clean}.`); beep(progress.sound);
  };
  const saveProfileName = () => { if (nameDraft.trim()) updateProgress(p => ({ ...p, name: nameDraft.trim() })); setEditingName(false); };
  const downloadSave = () => {
    const blob = new Blob([exportProgress(progress)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'wordquest-save.json'; a.click(); URL.revokeObjectURL(url); showToast('Progress file downloaded');
  };
  const loadSave = async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try { updateProgress(importProgress(await file.text())); setImportError(''); showToast('Progress restored on this device'); }
    catch { setImportError('That file is not a valid WordQuest save file.'); }
    event.target.value = '';
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => setView('home')} aria-label="WordQuest home"><span className="brand-mark"><Compass size={22} /></span><span><b>WordQuest</b><small>VOCABULARY ADVENTURE</small></span></button>
      <div className="season-label">YOUR EXPEDITION</div>
      <nav className="side-nav" aria-label="Main navigation">{navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setView(id); if (id === 'practice' && !challenge) startChallenge(worksheetNo); }} className={`nav-link ${view === id ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{id === 'book' && progress.bookmarks.length > 0 && <small className="nav-count">{progress.bookmarks.length}</small>}{id === 'practice' && !todayComplete && <span className="nav-dot" />}</button>)}</nav>
      <div className="sidebar-spacer" />
      <div className="side-streak"><span className="streak-icon"><Flame size={16} /></span><div><b>{progress.streak} day trail</b><small>One small step counts.</small></div></div>
      <button className="profile-mini" onClick={() => setView('profile')}><span className="avatar-circle">{progress.avatar || '🧭'}</span><span className="profile-mini-text"><b>{progress.name || 'Explorer'}</b><small>Level {currentLevel.level} · {progress.xp} XP</small></span><ChevronDown size={15} /></button>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="crumb"><Compass size={17} /><span>{view === 'home' ? 'Your camp' : navItems.find(item => item.id === view)?.label || (view === 'profile' ? 'Explorer profile' : 'Adventure')}</span></div><div className="topbar-actions"><div className="coin-pill"><span>✦</span><b>{progress.coins}</b><small>COINS</small></div><button className="icon-btn sound-toggle" title={progress.sound ? 'Turn sound off' : 'Turn sound on'} aria-label={progress.sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { updateProgress(p => ({ ...p, sound: !p.sound })); showToast(progress.sound ? 'Sound effects off' : 'Sound effects on'); }}><Headphones size={17} /><span>{progress.sound ? 'Sound on' : 'Sound off'}</span></button><button className="avatar-top" title="Open profile" onClick={() => setView('profile')}>{progress.avatar || '🧭'}</button></div></header>
      <div className="content-wrap">
        {view === 'home' && <HomeView progress={progress} level={currentLevel} completedCount={completedCount} verifiedCount={verifiedCount} todayComplete={todayComplete} onOpenMap={() => setView('map')} onStart={() => startChallenge(worksheetNo)} onRead={() => openWorksheet(worksheetNo, true)} onOpenWorksheet={openWorksheet} onShowShop={() => setView('shop')} />}
        {view === 'map' && <MapView progress={progress} onOpenWorksheet={openWorksheet} onRead={(n) => openWorksheet(n, true)} />}
        {view === 'practice' && <PracticeView challenge={challenge} worksheetNo={worksheetNo} onChoose={answerQuestion} onNext={nextQuestion} onRestart={() => startChallenge(challenge?.worksheet.number || worksheetNo)} onOpenMap={() => setView('map')} onReader={() => openWorksheet(challenge?.worksheet.number || worksheetNo, true)} progress={progress} />}
        {view === 'book' && <BookView page={readerPage} pageDraft={pageDraft} progress={progress} onPage={setReader} onDraft={setPageDraft} onSubmitPage={() => setReader(pageDraft)} onBookmark={toggleBookmark} onOpenWorksheet={openWorksheet} />}
        {view === 'shop' && <ShopView progress={progress} filter={shopFilter} setFilter={setShopFilter} onPurchase={purchase} />}
        {view === 'profile' && <ProfileView progress={progress} level={currentLevel} editing={editingName} setEditing={setEditingName} nameDraft={nameDraft} setNameDraft={setNameDraft} saveName={saveProfileName} onAvatar={(avatar) => updateProgress(p => ({ ...p, avatar }))} onTheme={() => updateProgress(p => ({ ...p, dark: !p.dark }))} onFont={(delta) => updateProgress(p => ({ ...p, fontScale: Math.max(0.88, Math.min(1.2, +(p.fontScale + delta).toFixed(2))) }))} onSound={() => updateProgress(p => ({ ...p, sound: !p.sound }))} onExport={downloadSave} onImport={loadSave} importError={importError} onGoBook={() => setView('book')} />}
      </div>
      <footer className="footnote"><span>Based on <i>CASCO New 1000 Vocabulary · Book 4</i></span><span>Progress saves in this browser · <button onClick={() => setView('profile')}>Settings</button></span></footer>
    </main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(({ id, label, icon: Icon }) => <button key={id} className={view === id ? 'mobile-active' : ''} onClick={() => { if (id === 'practice' && !challenge) startChallenge(worksheetNo); else setView(id); }}><Icon size={19} /><span>{label === 'World map' ? 'Map' : label === 'Field shop' ? 'Shop' : label === 'Workbook' ? 'Book' : label}</span></button>)}<button className="mobile-profile" onClick={() => setView('profile')}><span>{progress.avatar || '🧭'}</span><span>Me</span></button></nav>
    {welcome && <WelcomeModal initialName={progress.name} sound={progress.sound} setSound={(value) => updateProgress(p => ({ ...p, sound: value }))} onDone={welcomeDone} />}
    {toast && <div className="toast" role="status"><Sparkles size={15} />{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={14} /></button></div>}
  </div>;
}

function WelcomeModal({ initialName, sound, setSound, onDone }) {
  const [name, setName] = useState(initialName || '');
  return <div className="modal-backdrop"><section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title"><div className="welcome-art"><div className="welcome-compass"><Compass size={44} /></div><span className="firefly one">✦</span><span className="firefly two">✧</span></div><div className="welcome-copy"><p className="eyebrow">THE TRAIL IS YOURS</p><h1 id="welcome-title">A new word<br />is a little world.</h1><p>Step into the workbook, explore one stop at a time, and keep every discovery in your own field journal.</p><label className="field-label" htmlFor="player-name">What should we call you?</label><input id="player-name" value={name} onChange={event => setName(event.target.value)} placeholder="Explorer" maxLength={24} onKeyDown={event => { if (event.key === 'Enter') onDone(name); }} /><div className="welcome-actions"><button className="primary-btn" onClick={() => onDone(name)}>Begin the trail <ArrowRight size={16} /></button><button className="sound-opt" onClick={() => setSound(!sound)}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}{sound ? 'Sound on' : 'Sound off'}</button></div><button className="skip-link" onClick={() => onDone(name)}>Skip introduction</button></div></section></div>;
}

function HomeView({ progress, level, completedCount, verifiedCount, todayComplete, onOpenMap, onStart, onRead, onOpenWorksheet, onShowShop }) {
  const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const nextStop = [1,2,3,4,5,6].find(num => !progress.completed[String(num)]) || 1;
  const stage = zones.find(zone => nextStop >= zone.start && nextStop <= zone.end) || zones[0];
  const progressPct = Math.round(completedCount / 110 * 100);
  return <div className="home-page">
    <div className="hero-card"><div className="hero-overlay" /><div className="hero-content"><div className="hero-kicker"><span className="live-dot" /> YOUR FIELD JOURNAL <span className="hero-date">{today}</span></div><h1>The next trail<br />marker is <em>waiting.</em></h1><p>Every new word opens a door. Start with one small discovery today.</p><div className="hero-ctas"><button className="hero-primary" onClick={onStart}><Play size={15} fill="currentColor" /> {todayComplete ? 'Practice again' : 'Continue your trail'}</button><button className="hero-secondary" onClick={onOpenMap}>Explore the map <ArrowRight size={15} /></button></div></div><div className="hero-tag"><span>YOUR NEXT STOP</span><b>01 · {stage.title}</b><small>Worksheet {nextStop}</small></div></div>
    <div className="welcome-row"><div><p className="eyebrow">GOOD TO SEE YOU, {progress.name || 'EXPLORER'}</p><h2>Your little learning<br className="mobile-break" /> ritual is ready.</h2></div><button className="view-map-link" onClick={onOpenMap}>View world map <ArrowRight size={15} /></button></div>
    <section className="stat-strip"><div className="stat-card stat-progress"><div className="stat-top"><span className="stat-symbol green"><Compass size={17} /></span><span className="tiny-label">EXPEDITION PROGRESS</span><b>{progressPct}%</b></div><div className="meter"><span style={{ width: `${Math.min(100, progressPct)}%` }} /></div><small>{completedCount} of 110 workbook stops completed</small></div><div className="stat-card"><div className="stat-top"><span className="stat-symbol gold"><Star size={16} /></span><span className="tiny-label">EXPERIENCE</span><b>Lv. {level.level}</b></div><div className="meter gold-meter"><span style={{ width: `${Math.min(100, level.current / level.needed * 100)}%` }} /></div><small>{progress.xp} XP · {level.needed - level.current} XP to next level</small></div><div className="stat-card"><div className="stat-top"><span className="stat-symbol coral"><Flame size={16} /></span><span className="tiny-label">TRAIL STREAK</span><b>{progress.streak} days</b></div><div className="streak-markers">{['M','T','W','T','F','S','S'].map((day, i) => <span key={i} className={i < progress.streak % 7 ? 'lit' : ''}>{day}</span>)}</div><small>Gentle practice, at your pace</small></div></section>
    <section className="home-lower"><div className="mission-card"><div className="section-heading"><div><p className="eyebrow">TODAY'S MISSION</p><h3>{todayComplete ? 'Your daily discovery is done.' : 'Find one good word.'}</h3></div><span className="mission-icon">{todayComplete ? '✓' : '✦'}</span></div><p>{todayComplete ? 'You showed up for your learning today. Let that be enough, or explore a little more.' : 'Finish any verified worksheet stop and earn a first-completion reward.'}</p><div className="mission-progress"><span style={{ width: todayComplete ? '100%' : '0%' }} /></div><div className="mission-foot"><span>{todayComplete ? 'Mission complete' : 'One worksheet · about 3 minutes'}</span><b>{todayComplete ? '+15 XP earned' : 'Reward · XP + coins'}</b></div><button className="text-btn" onClick={onStart}>{todayComplete ? 'Try another stop' : 'Begin mission'} <ArrowRight size={14} /></button></div>
    <div className="continue-card"><div className="continue-art"><img src="/images/woodland-grove.svg" alt="A quiet reading grove by the trail" /><span className="continue-art-label">A NOTE FROM THE BOOK</span></div><div className="continue-body"><p className="eyebrow">BACK TO THE PAGES</p><h3>Keep the source<br />close at hand.</h3><p>All 110 worksheet pages and the answer key remain in the original scan.</p><button className="outline-btn" onClick={onRead}>Open the workbook <BookOpen size={15} /></button></div></div></section>
    <section className="quick-row"><div className="section-title"><div><p className="eyebrow">YOUR CURRENT TRAIL</p><h3>Six verified warm-up stops</h3></div><button className="text-btn" onClick={onOpenMap}>See all 110 <ArrowRight size={14} /></button></div><div className="quick-stops">{verifiedWorksheets.map(item => { const done = !!progress.completed[String(item.number)]; return <button key={item.number} className={`quick-stop ${done ? 'done' : ''}`} onClick={() => onOpenWorksheet(item.number)}><span className="stop-no">{done ? <Check size={16} /> : String(item.number).padStart(2, '0')}</span><span className="stop-copy"><b>{item.title}</b><small>Worksheet {item.number} · {item.items.length} questions</small></span><ArrowRight size={15} /></button>; })}</div><p className="source-note"><CircleHelp size={14} /> Practice is currently verified for these six stops; every remaining source page is available in the reader.</p></section>
    <section className="small-teaser"><div><p className="eyebrow">A LITTLE SOMETHING FOR YOUR KIT</p><h3>Earn a small reward, pick something that feels like yours.</h3><p>Cosmetics are bought with earned Learning Coins. No mystery purchases, no real-money items.</p></div><button className="outline-btn" onClick={onShowShop}>Visit the field shop <ShoppingBag size={15} /></button></section>
  </div>;
}

function MapView({ progress, onOpenWorksheet, onRead }) {
  const [expandedZone, setExpandedZone] = useState(1);
  const doneCount = Object.keys(progress.completed).length;
  return <div className="map-page"><div className="page-intro"><div><p className="eyebrow">THE WHOLE BOOK, ONE TRAIL AT A TIME</p><h1>Explore the<br /><em>word woods.</em></h1><p>110 worksheet destinations. The original scans remain available at every stop, with source-verified practice for the first six.</p></div><div className="map-progress"><span className="map-compass"><Compass size={26} /></span><b>{doneCount}<small> / 110</small></b><span>stops completed</span></div></div><div className="map-banner"><img src="/images/woodland-hero.svg" alt="An illustrated woodland trail with gentle sunlight" /><div className="map-banner-copy"><span>YOUR ATLAS</span><h2>Find your own pace.</h2><p>Choose a verified stop to play, or open any worksheet in the original scan.</p></div></div><div className="zone-list">{zones.map(zone => { const isOpen = expandedZone === zone.number; const doneInZone = Array.from({ length: zone.end - zone.start + 1 }, (_, i) => zone.start + i).filter(n => progress.completed[String(n)]).length; return <section className={`zone-section ${isOpen ? 'zone-open' : ''}`} key={zone.number}><button className="zone-heading" onClick={() => setExpandedZone(isOpen ? null : zone.number)}><span className={`zone-seal ${doneInZone === 10 ? 'zone-done' : ''}`}>{zone.number === 1 ? <Compass size={20} /> : String(zone.number).padStart(2, '0')}</span><span className="zone-title"><small>REGION {String(zone.number).padStart(2, '0')}</small><b>{zone.title}</b><em>{doneInZone} of 10 trails complete</em></span><span className="zone-range">Stops {zone.start}–{zone.end}</span><ChevronDown className={isOpen ? 'rotated' : ''} size={18} /></button>{isOpen && <div className="trail-grid">{Array.from({ length: zone.end - zone.start + 1 }, (_, i) => zone.start + i).map(number => { const verified = number <= verifiedWorksheets.length; const done = !!progress.completed[String(number)]; const scanPage = number + 4; const ws = verifiedWorksheets[number - 1]; return <article className={`trail-stop ${done ? 'trail-done' : ''} ${verified ? 'trail-verified' : 'trail-unverified'}`} key={number}><div className="trail-stop-head"><span className="trail-number">{done ? <Check size={16} /> : String(number).padStart(2, '0')}</span><span className={`trail-status ${verified ? 'verified' : ''}`}>{verified ? 'PRACTICE READY' : 'SCAN READY'}</span></div><h3>{ws?.title || `Worksheet ${number}`}</h3><p>{verified ? `${ws.items.length} source-verified questions` : `Original workbook · PDF page ${scanPage}`}</p><div className="trail-actions"><button className="trail-play" onClick={() => verified ? onOpenWorksheet(number) : onRead(number)}>{verified ? done ? 'Practice again' : 'Play stop' : 'Open scan'} {verified ? <Play size={13} /> : <BookOpen size={14} />}</button>{verified && <button className="trail-read" onClick={() => onRead(number)} title="Read the scan"><BookOpen size={15} /></button>}</div></article>; })}</div>}</section>; })}</div><div className="answer-key-note"><BookOpen size={18} /><span><b>Looking for the printed answers?</b><small>The workbook’s original answer key is in the final six PDF pages.</small></span><button className="text-btn" onClick={() => onRead(111)}>Open answer key <ArrowRight size={14} /></button></div></div>;
}

function PracticeView({ challenge, worksheetNo, onChoose, onNext, onRestart, onOpenMap, onReader, progress }) {
  if (!challenge) return <div className="practice-page"><div className="page-intro"><div><p className="eyebrow">VERIFIED WORKBOOK PRACTICE</p><h1>Pick a<br /><em>trail stop.</em></h1><p>Each prompt below is sourced from the corresponding printed worksheet.</p></div><div className="map-progress"><Sparkles size={25} /><b>6<small> source-verified</small></b><span>stops ready</span></div></div><div className="practice-list">{verifiedWorksheets.map(ws => <button key={ws.number} className="practice-pick" onClick={() => onRestart(ws.number)}><span className="stop-no">{String(ws.number).padStart(2, '0')}</span><span className="stop-copy"><b>{ws.title}</b><small>{ws.source} · {ws.items.length} prompts</small></span><ArrowRight size={16} /></button>)}</div><div className="source-note"><CircleHelp size={15} />Original questions stay linked to the scan. The rest of the workbook remains readable even where practice text has not yet been verified.</div></div>;
  const ws = challenge.worksheet;
  const item = ws.items[challenge.index];
  const availableOptions = ws.type === 'cloze' ? item.options.filter(option => !challenge.usedWords.includes(option) || option.toLowerCase() === item.answer.toLowerCase()) : item.options;
  const done = challenge.finished;
  const selectedWasCorrect = item && challenge.chosen?.toLowerCase() === item.answer.toLowerCase();
  if (done) {
    const result = challenge.reward;
    const percent = Math.round(challenge.score / ws.items.length * 100);
    return <div className="practice-page completion-page"><div className="completion-card"><div className="completion-burst">{percent === 100 ? '✦' : '✓'}</div><p className="eyebrow">TRAIL STOP COMPLETE · WORKSHEET {ws.number}</p><h1>{percent === 100 ? 'Every word found.' : 'One more path learned.'}</h1><p>You answered <b>{challenge.score} of {ws.items.length}</b> correctly. {percent === 100 ? 'A perfect page is a lovely thing.' : 'Each explanation is another small foothold.'}</p><div className="reward-row"><span><Star size={18} /> +{result.xp} XP</span><span>✦ +{result.coins} Learning Coins</span></div>{result.firstComplete ? <p className="reward-footnote">First completion bonus earned. Replays can sharpen your score, but do not award coins again.</p> : <p className="reward-footnote">This worksheet has already earned its first-completion coins.</p>}<div className="completion-actions"><button className="primary-btn" onClick={onRestart}><RotateCcw size={16} /> Practice again</button><button className="outline-btn" onClick={onReader}>Read original page <BookOpen size={15} /></button><button className="text-btn" onClick={onOpenMap}>Return to map <ArrowRight size={15} /></button></div></div><div className="source-card"><BookOpen size={18} /><div><b>Back to the original page</b><small>{ws.source}. Question wording is preserved from the scan.</small></div></div></div>;
  }
  const answerIndex = challenge.index + 1;
  const answeredSoFar = challenge.answered.length;
  return <div className="practice-page active-practice"><div className="practice-topline"><button className="back-link" onClick={onOpenMap}><ArrowLeft size={15} /> World map</button><div className="source-pill"><span className="green-dot" /> ORIGINAL WORKSHEET {ws.number}</div><button className="read-source-link" onClick={onReader}><BookOpen size={15} /> View source</button></div><div className="question-layout"><section className="question-panel"><div className="question-meta"><span>{ws.title}</span><span>{ws.difficulty}</span></div><div className="question-counter"><b>{String(answerIndex).padStart(2, '0')}</b><span>/ {String(ws.items.length).padStart(2, '0')}</span><div className="question-bar"><span style={{ width: `${((answerIndex - 1) / ws.items.length) * 100}%` }} /></div></div><p className="question-instruction">{ws.directions}</p><h1 className="question-prompt">{item.prompt.replace(/\((\d+)\)\s*/g, '')}</h1><p className="question-hint">Choose the word that best completes the sentence.</p><div className="answer-list">{availableOptions.map((option, index) => { const chosen = option.toLowerCase() === challenge.chosen?.toLowerCase(); const correct = option.toLowerCase() === item.answer.toLowerCase(); return <button key={`${option}-${index}`} className={`answer-option ${challenge.revealed && correct ? 'answer-correct' : ''} ${challenge.revealed && chosen && !correct ? 'answer-wrong' : ''}`} onClick={() => onChoose(option)} disabled={challenge.revealed}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{challenge.revealed && correct && <Check size={17} />}{challenge.revealed && chosen && !correct && <X size={17} />}</button>; })}</div>{challenge.revealed && <div className={`answer-feedback ${selectedWasCorrect ? 'feedback-correct' : 'feedback-wrong'}`} role="status"><span className="feedback-mark">{selectedWasCorrect ? '✓' : 'i'}</span><div><b>{selectedWasCorrect ? 'That’s right.' : `The answer is “${item.answer}”.`}</b><p>{item.explain}</p></div></div>}<div className="question-footer"><button className="text-btn" onClick={onReader}><BookOpen size={15} /> Read scan</button>{challenge.revealed && <button className="primary-btn" onClick={onNext}>{answeredSoFar + 1 === ws.items.length ? 'Finish this stop' : 'Next question'} <ArrowRight size={15} /></button>}</div></section><aside className="practice-aside"><div className="aside-art"><img src="/images/woodland-grove.svg" alt="A quiet grove for studying" /><span className="aside-art-badge"><Sparkles size={14} /> WORD GARDEN</span></div><div className="aside-tip"><div className="tip-icon">✧</div><p className="eyebrow">A GENTLE REMINDER</p><h3>Try first.<br />Learn either way.</h3><p>The answer explanation stays with you after the choice. Take your time; this is your trail.</p><div className="aside-score"><span><Check size={14} /> Correct</span><b>{challenge.score}</b><span className="aside-separator" /><span>In this set</span><b>{answeredSoFar}</b></div></div></aside></div></div>;
}

function BookView({ page, pageDraft, progress, onPage, onDraft, onSubmitPage, onBookmark, onOpenWorksheet }) {
  const isWorksheet = page >= 5 && page <= 114;
  const currentWorksheet = isWorksheet ? page - 4 : null;
  return <div className="book-page"><div className="reader-heading"><div><p className="eyebrow">THE COMPLETE ORIGINAL SCAN</p><h1>Keep the <em>book</em> close.</h1><p>Browse all 110 worksheet pages, then the answer key. Source pages open exactly as printed.</p></div><div className="reader-tools"><button className={`outline-btn bookmark-btn ${progress.bookmarks.includes(page) ? 'is-bookmarked' : ''}`} onClick={onBookmark}><Bookmark size={15} fill={progress.bookmarks.includes(page) ? 'currentColor' : 'none'} />{progress.bookmarks.includes(page) ? 'Saved' : 'Bookmark page'}</button><a className="outline-btn" href={`${workbook.pdfUrl}#page=${page}`} target="_blank" rel="noreferrer"><Download size={15} /> Open PDF</a></div></div><div className="reader-toolbar"><button className="icon-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button><label htmlFor="reader-page">PDF PAGE</label><input id="reader-page" inputMode="numeric" type="number" min="1" max="120" value={pageDraft} onChange={event => onDraft(event.target.value)} onKeyDown={event => event.key === 'Enter' && onSubmitPage()} onBlur={onSubmitPage} /><span>of 120</span><button className="icon-btn" disabled={page >= 120} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={18} /></button><span className="reader-divider" /><select aria-label="Jump to a section" value={isWorksheet ? 'worksheet' : page < 5 ? 'front' : 'answers'} onChange={event => { const section = event.target.value; onPage(section === 'front' ? 1 : section === 'answers' ? 115 : 5); }}><option value="worksheet">Worksheet pages</option><option value="front">Front matter</option><option value="answers">Answer key</option></select><span className="reader-section-label">{isWorksheet ? `WORKSHEET ${currentWorksheet}` : page >= 115 ? 'ANSWER KEY' : 'FRONT MATTER'}</span></div><div className="reader-frame"><iframe title={`Original workbook PDF page ${page}`} src={`${workbook.pdfUrl}#page=${page}&toolbar=0&navpanes=0`} loading="lazy" /></div><div className="reader-bottom"><span><BookOpen size={15} /> CASCO New 1000 Vocabulary · Book 4</span><span>PDF page {page} of 120</span></div>{isWorksheet && <div className="reader-practice-bar"><div><span className="verified-icon">{currentWorksheet <= verifiedWorksheets.length ? <Check size={14} /> : <BookOpen size={14} />}</span><span><b>{currentWorksheet <= verifiedWorksheets.length ? 'Source-verified practice is ready.' : 'This scanned page is preserved as printed.'}</b><small>{currentWorksheet <= verifiedWorksheets.length ? `Worksheet ${currentWorksheet} · ${verifiedWorksheets[currentWorksheet - 1].items.length} practice questions.` : 'Interactive transcription for this worksheet has not been verified yet.'}</small></span></div><button className="primary-btn" onClick={() => currentWorksheet <= verifiedWorksheets.length ? onOpenWorksheet(currentWorksheet) : onPage(page)}>{currentWorksheet <= verifiedWorksheets.length ? 'Start practice' : 'Keep reading'} <ArrowRight size={15} /></button></div>}{progress.bookmarks.length > 0 && <div className="bookmark-row"><Bookmark size={15} /><b>Your saved pages</b>{progress.bookmarks.map(saved => <button key={saved} onClick={() => onPage(saved)} className={saved === page ? 'bookmark-active' : ''}>Page {saved}</button>)}</div>}</div>;
}

function ShopView({ progress, filter, setFilter, onPurchase }) {
  const filters = ['All', 'Trail outfit', 'Companion light', 'Map marker', 'Nameplate', 'Trail effect'];
  const items = shopItems.filter(item => filter === 'All' || item.type === filter);
  return <div className="shop-page"><div className="shop-hero"><div><p className="eyebrow">THE FIELD SHOP · COINS ONLY</p><h1>Choose a little<br /><em>trail magic.</em></h1><p>Earn Learning Coins by completing verified worksheets. Every purchase is a clear, one-time spend from your saved balance.</p></div><div className="shop-balance"><span>YOUR BALANCE</span><b><i>✦</i> {progress.coins}</b><small>Learning Coins</small></div></div><div className="shop-tabs">{filters.map(item => <button key={item} className={filter === item ? 'filter-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="shop-grid">{items.map(item => { const owned = progress.owned.includes(item.id); const equipped = progress.equipped.includes(item.id); const canAfford = progress.coins >= item.price; return <article className={`shop-item ${item.accent}`} key={item.id}><div className="item-art"><span>{item.icon}</span><small>{owned ? 'IN YOUR KIT' : item.type.toUpperCase()}</small></div><div className="item-details"><h3>{item.name}</h3><p>{item.description}</p><div className="item-buy"><span className="item-price">✦ {item.price}</span><button className={owned ? 'item-owned' : 'buy-btn'} onClick={() => onPurchase(item)}>{owned ? equipped ? 'Equipped · Put away' : 'Equip' : canAfford ? 'Get item' : 'Not enough'}</button></div></div></article>; })}</div><div className="shop-rule"><span className="shop-rule-icon">✦</span><p><b>Earned, not bought.</b> Learning Coins are in-app only. There are no payments or real-money purchases in this shop.</p></div></div>;
}

function ProfileView({ progress, level, editing, setEditing, nameDraft, setNameDraft, saveName, onAvatar, onTheme, onFont, onSound, onExport, onImport, importError, onGoBook }) {
  const completions = Object.entries(progress.completed).sort(([a],[b]) => Number(a) - Number(b));
  const percent = Math.round(completions.length / 110 * 100);
  return <div className="profile-page"><div className="profile-hero"><div className="profile-avatar-large">{progress.avatar || '🧭'}</div><div className="profile-hero-copy"><p className="eyebrow">YOUR FIELD JOURNAL</p>{editing ? <div className="name-editor"><input value={nameDraft} onChange={e => setNameDraft(e.target.value)} maxLength={24} autoFocus /><button className="primary-btn" onClick={saveName}>Save</button><button className="icon-btn" onClick={() => setEditing(false)} aria-label="Cancel"><X size={16} /></button></div> : <h1>{progress.name || 'Explorer'} <button className="edit-name" onClick={() => { setNameDraft(progress.name || ''); setEditing(true); }}>Edit name</button></h1>}<p>A quiet record of every word you’ve met along the way.</p><div className="profile-tags"><span>LEVEL {level.level}</span><span>{progress.xp} XP</span><span>✦ {progress.coins} COINS</span></div></div></div><div className="profile-stats"><div><small>STOPS COMPLETE</small><b>{completions.length}<i> / 110</i></b></div><div><small>BEST STREAK</small><b>{progress.streak}<i> days</i></b></div><div><small>BEST SCORE</small><b>{Math.max(0, ...Object.values(progress.bestScores))}<i> correct</i></b></div><div><small>ACHIEVEMENTS</small><b>{Object.values(progress.badges || {}).filter(Boolean).length}<i> earned</i></b></div></div><div className="profile-columns"><section className="profile-card"><div className="profile-section-heading"><div><p className="eyebrow">YOUR EXPLORER</p><h3>Choose your trail buddy</h3></div><span className="tiny-label">SAVED ON THIS DEVICE</span></div><div className="avatar-picker">{avatars.map(avatar => <button key={avatar} onClick={() => onAvatar(avatar)} className={progress.avatar === avatar ? 'avatar-selected' : ''} aria-label={`Choose avatar ${avatar}`}>{avatar}</button>)}</div><div className="profile-section-heading achievements-title"><div><p className="eyebrow">LITTLE MILESTONES</p><h3>Achievements</h3></div></div><div className="badge-list">{Object.entries(badgeInfo).map(([id, [name, description, icon, tier]]) => { const earned = !!progress.badges?.[id]; return <div className={`badge-row ${earned ? 'badge-earned' : ''}`} key={id}><span>{icon}</span><div><b>{name}</b><small>{tier} · {description}</small></div>{earned ? <Check size={16} /> : <LockKeyhole size={14} />}</div>; })}</div></section><section className="profile-card settings-card"><div className="profile-section-heading"><div><p className="eyebrow">YOUR READING & SOUND</p><h3>Make it comfortable</h3></div><Settings2 size={18} /></div><div className="setting-line"><span><b>Reading size</b><small>Adjust page interface text</small></span><div className="font-controls"><button onClick={() => onFont(-0.04)} aria-label="Decrease reading size">A−</button><button onClick={() => onFont(0.04)} aria-label="Increase reading size">A+</button></div></div><div className="setting-line"><span><b>Quiet/dark mode</b><small>Change the reading atmosphere</small></span><button className="setting-switch" onClick={onTheme} aria-label="Toggle dark mode">{progress.dark ? <Moon size={16} /> : <Sun size={16} />}<span>{progress.dark ? 'Dark' : 'Light'}</span></button></div><div className="setting-line"><span><b>Sound effects</b><small>Brief tones after answers and rewards</small></span><button className={`setting-switch ${progress.sound ? 'switch-on' : ''}`} onClick={onSound} aria-label="Toggle sound effects">{progress.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}<span>{progress.sound ? 'On' : 'Off'}</span></button></div><div className="profile-section-heading data-title"><div><p className="eyebrow">YOUR LOCAL SAVE</p><h3>Take your journal with you</h3></div></div><p className="data-copy">Export a backup or restore it on another browser. This app does not sync progress to an account.</p><div className="data-actions"><button className="outline-btn" onClick={onExport}><Download size={15} /> Export</button><label className="outline-btn import-btn"><Plus size={15} /> Import<input type="file" accept="application/json,.json" onChange={onImport} /></label><button className="outline-btn" onClick={onGoBook}><BookOpen size={15} /> Saved pages</button></div>{importError && <p className="error-text">{importError}</p>}</section></div><section className="learning-history"><div className="profile-section-heading"><div><p className="eyebrow">TRAIL HISTORY</p><h3>Recent worksheet stops</h3></div><span className="tiny-label">{percent}% OF THE WORKBOOK</span></div>{completions.length ? <div className="history-list">{completions.slice(-8).reverse().map(([number, result]) => <div className="history-row" key={number}><span className="stop-no">{String(number).padStart(2, '0')}</span><span><b>Worksheet {number}</b><small>Finished {result.date}</small></span><strong>{result.score}/{result.total}</strong></div>)}</div> : <div className="empty-history"><Compass size={23} /><b>Your first stop will appear here.</b><span>Finish a verified worksheet to begin your field journal.</span></div>}</section></div>;
}

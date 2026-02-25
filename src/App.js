import { useState, useRef, useEffect } from 'react';
import './App.css';

const SPEED_OPTIONS = [
  { label: '0.5x', value: '-50%' },
  { label: '0.75x', value: '-25%' },
  { label: '1x', value: '+0%' },
  { label: '1.25x', value: '+25%' },
  { label: '1.5x', value: '+50%' },
];

const LANGS = {
  es: {
    flag: '🇲🇽', name: 'Español',
    subtitle: 'Convierte cualquier documento en audio con IA',
    dragText: 'Arrastra tu archivo aquí',
    dragSub: 'o haz clic para seleccionar',
    voice: 'Voz', female: 'Femenina', male: 'Masculina',
    speed: 'Velocidad', convert: '🎵 Convertir a Audio',
    processing: '⏳ Procesando...', generating: 'Generando audio...',
    ready: '✅ ¡Audio listo!', download: '⬇️ Descargar MP3',
    error: 'Error al conectar con el servidor. ¿Está corriendo el backend?',
    history: '📚 Historial reciente', streak: 'Racha actual',
    streakDays: 'días', streakMsg: '¡Sigue así!', streakNew: '🔥 ¡Nueva racha!',
    streakRecord: '🏆 ¡Récord personal!', todayDone: '✅ ¡Meta de hoy completada!',
    todayPending: '📖 Escucha hoy para mantener tu racha',
    pages: 'págs', goal: 'Meta diaria',
  },
  en: {
    flag: '🇺🇸', name: 'English',
    subtitle: 'Convert any document to audio with AI',
    dragText: 'Drag your file here',
    dragSub: 'or click to select',
    voice: 'Voice', female: 'Female', male: 'Male',
    speed: 'Speed', convert: '🎵 Convert to Audio',
    processing: '⏳ Processing...', generating: 'Generating audio...',
    ready: '✅ Audio ready!', download: '⬇️ Download MP3',
    error: 'Connection error. Is the backend running?',
    history: '📚 Recent history', streak: 'Current streak',
    streakDays: 'days', streakNew: '🔥 New streak!',
    streakRecord: '🏆 Personal record!', todayDone: '✅ Today\'s goal completed!',
    todayPending: '📖 Listen today to keep your streak',
    pages: 'pages', goal: 'Daily goal',
  },
  fr: {
    flag: '🇫🇷', name: 'Français',
    subtitle: 'Convertissez n\'importe quel document en audio avec l\'IA',
    dragText: 'Glissez votre fichier ici',
    dragSub: 'ou cliquez pour sélectionner',
    voice: 'Voix', female: 'Féminine', male: 'Masculine',
    speed: 'Vitesse', convert: '🎵 Convertir en Audio',
    processing: '⏳ Traitement...', generating: 'Génération audio...',
    ready: '✅ Audio prêt!', download: '⬇️ Télécharger MP3',
    error: 'Erreur de connexion. Le serveur est-il en marche?',
    history: '📚 Historique récent', streak: 'Série actuelle',
    streakDays: 'jours', streakNew: '🔥 Nouvelle série!',
    streakRecord: '🏆 Record personnel!', todayDone: '✅ Objectif du jour atteint!',
    todayPending: '📖 Écoutez aujourd\'hui pour garder votre série',
    pages: 'pages', goal: 'Objectif quotidien',
  },
  pt: {
    flag: '🇧🇷', name: 'Português',
    subtitle: 'Converta qualquer documento em áudio com IA',
    dragText: 'Arraste seu arquivo aqui',
    dragSub: 'ou clique para selecionar',
    voice: 'Voz', female: 'Feminina', male: 'Masculino',
    speed: 'Velocidade', convert: '🎵 Converter em Áudio',
    processing: '⏳ Processando...', generating: 'Gerando áudio...',
    ready: '✅ Áudio pronto!', download: '⬇️ Baixar MP3',
    error: 'Erro de conexão. O servidor está rodando?',
    history: '📚 Histórico recente', streak: 'Sequência atual',
    streakDays: 'dias', streakNew: '🔥 Nova sequência!',
    streakRecord: '🏆 Recorde pessoal!', todayDone: '✅ Meta de hoje concluída!',
    todayPending: '📖 Ouça hoje para manter sua sequência',
    pages: 'págs', goal: 'Meta diária',
  },
  de: {
    flag: '🇩🇪', name: 'Deutsch',
    subtitle: 'Konvertiere beliebige Dokumente mit KI in Audio',
    dragText: 'Datei hier ablegen',
    dragSub: 'oder klicken zum Auswählen',
    voice: 'Stimme', female: 'Weiblich', male: 'Männlich',
    speed: 'Geschwindigkeit', convert: '🎵 In Audio umwandeln',
    processing: '⏳ Verarbeitung...', generating: 'Audio wird erstellt...',
    ready: '✅ Audio bereit!', download: '⬇️ MP3 herunterladen',
    error: 'Verbindungsfehler. Läuft der Server?',
    history: '📚 Letzter Verlauf', streak: 'Aktuelle Serie',
    streakDays: 'Tage', streakNew: '🔥 Neue Serie!',
    streakRecord: '🏆 Persönlicher Rekord!', todayDone: '✅ Heutiges Ziel erreicht!',
    todayPending: '📖 Heute hören um die Serie zu halten',
    pages: 'Seiten', goal: 'Tagesziel',
  },
};

const WORDS_PER_PAGE = 300;

function getTodayKey() {
  return new Date().toISOString().split('T')[0];
}

function App() {
  const [file, setFile] = useState(null);
  const [gender, setGender] = useState('female');
  const [speed, setSpeed] = useState('+0%');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState([]);
  const [lang, setLang] = useState('es');
  const [showLangs, setShowLangs] = useState(false);
  const [dailyGoal, setDailyGoal] = useState(() => {
    return parseInt(localStorage.getItem('audify_goal') || '10');
  });
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('audify_streak');
    return saved ? JSON.parse(saved) : { current: 0, record: 0, lastDate: null };
  });
  const [todayPages, setTodayPages] = useState(() => {
    const saved = localStorage.getItem('audify_today');
    const parsed = saved ? JSON.parse(saved) : null;
    return parsed && parsed.date === getTodayKey() ? parsed.pages : 0;
  });
  const [streakAnim, setStreakAnim] = useState(null);
  const fileInputRef = useRef();
  const t = LANGS[lang];

  useEffect(() => {
    localStorage.setItem('audify_streak', JSON.stringify(streak));
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('audify_today', JSON.stringify({ date: getTodayKey(), pages: todayPages }));
  }, [todayPages]);

  const changeGoal = (delta) => {
    const newGoal = Math.max(1, dailyGoal + delta);
    setDailyGoal(newGoal);
    localStorage.setItem('audify_goal', newGoal);
  };

  const updateStreak = (wordCount) => {
    const pages = wordCount / WORDS_PER_PAGE;
    const newTodayPages = todayPages + pages;
    setTodayPages(newTodayPages);

    if (newTodayPages >= dailyGoal) {
      const today = getTodayKey();
      if (streak.lastDate === today) return;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = yesterday.toISOString().split('T')[0];

      const newCurrent = streak.lastDate === yesterdayKey ? streak.current + 1 : 1;
      const newRecord = Math.max(newCurrent, streak.record);
      const isRecord = newCurrent > streak.record;

      setStreak({ current: newCurrent, record: newRecord, lastDate: today });
      setStreakAnim(isRecord ? 'record' : 'new');
      setTimeout(() => setStreakAnim(null), 3000);
    }
  };

  const handleFile = (selectedFile) => {
    setFile(selectedFile);
    setAudioUrl(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const simulateProgress = () => {
    setProgress(0);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 12;
      if (current >= 90) { clearInterval(interval); current = 90; }
      setProgress(Math.min(current, 90));
    }, 400);
    return interval;
  };

  const handleConvert = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setAudioUrl(null);

    const interval = simulateProgress();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('gender', gender);
    formData.append('speed', speed);

    try {
      const response = await fetch('http://127.0.0.1:8000/convert', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Error');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      clearInterval(interval);
      setProgress(100);
      setAudioUrl(url);

      const estimatedWords = Math.round(file.size / 6);
      updateStreak(estimatedWords);

      setHistory(prev => [{
        name: file.name,
        date: new Date().toLocaleDateString(),
        url, gender, speed
      }, ...prev.slice(0, 4)]);
    } catch (err) {
      clearInterval(interval);
      setProgress(0);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = Math.min((todayPages / dailyGoal) * 100, 100);
  const todayDone = todayPages >= dailyGoal;

  return (
    <div className="app" onClick={() => setShowLangs(false)}>
      <div className="bg-blobs">
        <div className="blob blob1"></div>
        <div className="blob blob2"></div>
        <div className="blob blob3"></div>
      </div>

      {/* Selector de idioma */}
      <div className="lang-selector" onClick={e => e.stopPropagation()}>
        <button className="lang-btn" onClick={() => setShowLangs(!showLangs)}>
          {LANGS[lang].flag} {LANGS[lang].name} ▾
        </button>
        {showLangs && (
          <div className="lang-dropdown">
            {Object.entries(LANGS).map(([key, val]) => (
              <button
                key={key}
                className={`lang-option ${lang === key ? 'active' : ''}`}
                onClick={() => { setLang(key); setShowLangs(false); }}
              >
                {val.flag} {val.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="logo-wrap">
            <span className="logo-emoji">🐙</span>
            <div className="logo-badge">🎧</div>
          </div>
          <h1 className="title">Audify</h1>
          <p className="subtitle">{t.subtitle}</p>
        </div>

        {/* Racha */}
        <div className={`streak-card ${streakAnim ? 'anim' : ''}`}>
          <div className="streak-left">
            <span className="streak-fire">🔥</span>
            <div>
              <p className="streak-number">{streak.current} <span>{t.streakDays}</span></p>
              <p className="streak-label">{t.streak}</p>
            </div>
          </div>
          <div className="streak-right">
            <p className="streak-record">🏆 {streak.record} {t.streakDays}</p>
            <p className="streak-today">{todayDone ? t.todayDone : t.todayPending}</p>
          </div>
        </div>

        {/* Progreso diario */}
        <div className="daily-card">
          <div className="daily-header">
            <span className="daily-label">{t.goal}</span>
            <div className="goal-setter">
              <button className="goal-btn" onClick={() => changeGoal(-1)}>−</button>
              <span className="goal-number">{dailyGoal} {t.pages}</span>
              <button className="goal-btn" onClick={() => changeGoal(1)}>+</button>
            </div>
          </div>
          <span className="daily-pages">{todayPages.toFixed(1)} / {dailyGoal} {t.pages}</span>
          <div className="daily-bar">
            <div className="daily-fill" style={{ width: `${progressPercent}%` }}>
              {todayDone && <span className="daily-star">⭐</span>}
            </div>
          </div>
        </div>

        {/* Animación racha */}
        {streakAnim && (
          <div className="streak-popup">
            {streakAnim === 'record' ? t.streakRecord : t.streakNew}
          </div>
        )}

        {/* Card principal */}
        <div className="card">
          <div
            className={`dropzone ${dragOver ? 'dragover' : ''} ${file ? 'has-file' : ''}`}
            onClick={() => fileInputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.docx"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="file-info">
                <span className="file-icon">
                  {file.name.endsWith('.pdf') ? '📄' : file.name.endsWith('.docx') ? '📝' : '📃'}
                </span>
                <span className="file-name">{file.name}</span>
                <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            ) : (
              <div className="dropzone-content">
                <div className="upload-icon">☁️</div>
                <p className="dropzone-text">{t.dragText}</p>
                <p className="dropzone-sub">{t.dragSub}</p>
                <span className="dropzone-badge">PDF · DOCX · TXT</span>
              </div>
            )}
          </div>

          <div className="section">
            <p className="section-label">{t.voice}</p>
            <div className="btn-group">
              <button className={`opt-btn ${gender === 'female' ? 'active' : ''}`} onClick={() => setGender('female')}>👩 {t.female}</button>
              <button className={`opt-btn ${gender === 'male' ? 'active' : ''}`} onClick={() => setGender('male')}>👨 {t.male}</button>
            </div>
          </div>

          <div className="section">
            <p className="section-label">{t.speed}</p>
            <div className="btn-group">
              {SPEED_OPTIONS.map(opt => (
                <button key={opt.value} className={`opt-btn speed-btn ${speed === opt.value ? 'active' : ''}`} onClick={() => setSpeed(opt.value)}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="progress-wrap">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="progress-text">{t.generating} {Math.round(progress)}%</p>
            </div>
          )}

          <button className={`convert-btn ${loading ? 'loading' : ''}`} onClick={handleConvert} disabled={!file || loading}>
            {loading ? t.processing : t.convert}
          </button>

          {error && <div className="error-box">⚠️ {error}</div>}

          {audioUrl && (
            <div className="audio-section">
              <p className="audio-label">{t.ready}</p>
              <audio controls src={audioUrl} className="audio-player" />
              <a href={audioUrl} download="audify.mp3" className="download-btn">{t.download}</a>
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="history-card">
            <p className="history-title">{t.history}</p>
            {history.map((item, i) => (
              <div key={i} className="history-item">
                <div className="history-info">
                  <span className="history-name">{item.name}</span>
                  <span className="history-meta">{item.date} · {item.gender === 'female' ? '👩' : '👨'} · {item.speed}</span>
                </div>
                <a href={item.url} download="audify.mp3" className="history-dl">⬇️</a>
              </div>
            ))}
          </div>
        )}

        <p className="footer-text">Soporta Español · Inglés · Francés · Portugués · Alemán</p>
      </div>
    </div>
  );
}

export default App;
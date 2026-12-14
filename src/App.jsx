import { useState, useEffect } from 'react';
import KitobMafiyasi from './games/KitobMafiyasi.jsx';
import './App.css';

const savedProfile = () => {
  try {
    return JSON.parse(localStorage.getItem('oyinzor_profile')) || null;
  } catch {
    return null;
  }
};


function RankingPage() {
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem('oyinzor_leaderboard')) || [];
      setPlayers(
        data
          .filter(p => p && p.username)
          .sort((a, b) => (b.points || 0) - (a.points || 0))
          .slice(0, 10)
      );
    } catch {
      setPlayers([]);
    }
  }, []);

  return (
    <section className="inner-page ranking-page">
      <span className="eyebrow">OYINZOR ORIGINAL</span>
      <h1>O‘YINCHILAR <span>REYTINGI</span></h1>
      <p className="ranking-description">
        Eng yaxshi natija ko‘rsatgan o‘yinchilar.
      </p>

      <div className="ranking-board">
        <div className="ranking-board-head">
          <b>TOP 10</b>
          <span>O‘YIN NATIJALARI</span>
        </div>

        {players.length === 0 ? (
          <div className="ranking-empty">
            <div>♜</div>
            <h2>REYTING HOZIRCHA BO‘SH</h2>
            <p>Birinchi o‘yinlar yakunlangach, natijalar shu yerda ko‘rinadi.</p>
          </div>
        ) : (
          players.map((player, index) => (
            <div className="ranking-player" key={player.username}>
              <div className="ranking-place">
                {String(index + 1).padStart(2, '0')}
              </div>
              <div className="ranking-avatar">
                {player.avatar
                  ? <img src={player.avatar} alt="" />
                  : (player.fullName || player.username).charAt(0).toUpperCase()}
              </div>
              <div className="ranking-player-info">
                <b>{player.fullName || player.username}</b>
                <span>@{player.username} · {player.games || 0} ta o‘yin</span>
              </div>
              <div className="ranking-points">
                <b>{player.points || 0}</b>
                <span>BALL</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="ranking-note">
        Reyting faqat o‘yinlarda yig‘ilgan ballar asosida hisoblanadi.
        Profilning boshlang‘ich 100 reyting bali bu jadvalga qo‘shilmaydi.
      </div>
    </section>
  );
}

function App() {
  const [page, setPage] = useState(
    new URLSearchParams(window.location.search).has('room') ? 'mafia' : 'home'
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(savedProfile);
  const [editing, setEditing] = useState(!savedProfile());
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '');
  const [notice, setNotice] = useState('');

  const go = (p) => {
    setPage(p);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveProfile = (e) => {
    e.preventDefault();

    if (!fullName.trim() || !username.trim()) {
      setNotice('Ism va foydalanuvchi nomini kiriting.');
      return;
    }

    const cleanUsername = username.trim().replace(/^@/, '');

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setNotice('Username 3–20 belgi, faqat harf, raqam va _ bo‘lsin.');
      return;
    }

    const data = {
      fullName: fullName.trim(),
      username: cleanUsername,
      avatar
    };

    localStorage.setItem('oyinzor_profile', JSON.stringify(data));
    setProfile(data);
    setEditing(false);
    setNotice('Profil muvaffaqiyatli saqlandi!');
  };

  const chooseAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setNotice('Faqat rasm tanlang.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setNotice('Rasm hajmi 2 MB dan oshmasin.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const avatarView = (large = false) => (
    <div className={`avatar ${large ? 'large' : ''}`}>
      {avatar
        ? <img src={avatar} alt="Profil rasmi" />
        : profile?.fullName?.charAt(0)?.toUpperCase() || '♙'}
    </div>
  );

  return (
    <div className="app">

      <header className="topbar">
        <button className="brand" onClick={() => go('home')}>
          O‘YIN<span>ZOR</span>
          <small>O‘YINLAR OLAMI</small>
        </button>

        <nav className="desktop-nav">
          <button onClick={() => go('home')}>BOSH SAHIFA</button>
          <button onClick={() => go('ranking')}>REYTING</button>
          <button onClick={() => go('vip')}>VIP CLUB</button>
        </nav>

        <div className="profile-area">
          <button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
            {avatarView()}
            <span>{profile ? profile.fullName.split(' ')[0] : 'KIRISH'}</span>
            <span>⌄</span>
          </button>

          {profileOpen && (
            <div className="profile-menu">
              <div className="menu-heading">SHAXSIY KABINET</div>
              {profile ? (
                <>
                  <button onClick={() => go('profile')}>MENING PROFILIM</button>
                  <button onClick={() => go('vip')}>VIP MAQOMIM</button>
                </>
              ) : (
                <button onClick={() => {
                  setEditing(true);
                  go('profile');
                }}>
                  PROFIL YARATISH
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main>
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-backdrop"></div>
              <div className="hero-content">
                <div className="eyebrow">
                  <span className="live-dot"></span>
                  O‘YINZOR ORIGINAL • 001
                </div>

                <h1>HAR BIR<br/>KITOBNING<br/><span>SIRI BOR.</span></h1>

                <p>
                  Haqiqat va yolg‘on orasidagi chegara juda nozik.
                  Sirlarni ochishga tayyormisan?
                </p>

                <button className="primary-btn" onClick={() => go('mafia')}>
                  <span>O‘YINGA KIRISH</span>
                  <b>↗</b>
                </button>

                <div className="hero-meta">
                  <span>01 — MAXFIY MAYDON</span>
                  <span>PSIXOLOGIK STRATEGIYA</span>
                </div>
              </div>

              <div className="book-scene">
                <div className="scene-glow"></div>
                <div className="book-shadow"></div>
                <div className="mystery-book">
                  <div className="book-cover">
                    <div className="book-border">
                      <span className="book-mark">✦</span>
                      <div className="book-symbol">♜</div>
                      <div className="book-title">MAXFIY<br/>JILD</div>
                      <div className="book-subtitle">O‘YINZOR • 001</div>
                      <span className="book-mark bottom-mark">✦</span>
                    </div>
                  </div>
                  <div className="book-pages"></div>
                </div>
                <div className="scene-caption">SIRLI ARXIV</div>
              </div>

              <div className="hero-number">NO. 001</div>
            </section>

            <section className="status-strip">
              <div><span className="strip-label">PLATFORMA</span><b>OYINZOR</b></div>
              <div><span className="strip-label">ASOSIY O‘YIN</span><b>01 / 01</b></div>
              <div><span className="strip-label">MAYDON</span><b className="online">● ONLAYN</b></div>
            </section>

            <section className="vip-banner">
              <div className="vip-emblem">♛</div>
              <div className="vip-text">
                <span>MAXSUS A’ZOLIK</span>
                <h2>VIP CLUB</h2>
                <p>Maxsus maqom. Yangi imkoniyatlar.</p>
              </div>
              <button onClick={() => go('vip')}>BATAFSIL ↗</button>
            </section>
          </>
        )}

        {page === 'mafia' && <KitobMafiyasi profile={profile} onNeedProfile={() => go('profile')} onBack={() => go('home')} />}

        {page === 'vip' && (
          <section className="inner-page">
            <div className="vip-emblem big">♛</div>
            <span className="eyebrow">MAXSUS A’ZOLIK</span>
            <h1>VIP <span>CLUB</span></h1>
            <p>OYINZOR premium a'zoligi va maxsus imkoniyatlar.</p>
            <div className="coming-panel">VIP OBUNA TIZIMI TAYYORLANMOQDA</div>
          </section>
        )}

        {page === 'ranking' && (
          <section className="inner-page">
            <span className="eyebrow">ENG KUCHLI O‘YINCHILAR</span>
            <h1>O‘YINCHILAR <span>REYTINGI</span></h1>
            <div className="coming-panel">REYTING TIZIMI TEZ KUNDA</div>
          </section>
        )}

        {page === 'profile' && (
          <section className="inner-page profile-page">
            <span className="eyebrow">O‘YINZOR • SHAXSIY KABINET</span>
            <h1>MENING <span>PROFILIM</span></h1>

            {editing || !profile ? (
              <form className="profile-card" onSubmit={saveProfile}>
                <label className="avatar-upload">
                  {avatar
                    ? <img src={avatar} alt="Tanlangan avatar" />
                    : <span>♙</span>}
                  <small>RASМ TANLASH +</small>
                  <input type="file" accept="image/*" onChange={chooseAvatar} />
                </label>

                <label className="profile-label">ISM VA FAMILIYA</label>
                <input
                  className="profile-input"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Masalan: Ali Valiyev"
                  maxLength={40}
                />

                <label className="profile-label">FOYDALANUVCHI NOMI</label>
                <div className="username-field">
                  <span>@</span>
                  <input
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="username"
                    maxLength={20}
                  />
                </div>

                <button className="profile-save" type="submit">
                  PROFILNI SAQLASH ↗
                </button>

                {profile && (
                  <button
                    type="button"
                    className="profile-cancel"
                    onClick={() => {
                      setFullName(profile.fullName);
                      setUsername(profile.username);
                      setAvatar(profile.avatar || '');
                      setEditing(false);
                      setNotice('');
                    }}
                  >
                    BEKOR QILISH
                  </button>
                )}
                {notice && <p className="profile-notice">{notice}</p>}
              </form>
            ) : (
              <div className="profile-card profile-view">
                {avatarView(true)}
                <h2>{profile.fullName}</h2>
                <p className="profile-username">@{profile.username}</p>
                <div className="profile-stats">
                  <div><b>100</b><span>REYTING</span></div>
                  <div><b>0</b><span>O‘YINLAR</span></div>
                  <div><b>10</b><span>BOSHLANG‘ICH BALL</span></div>
                </div>
                <button
                  className="profile-save"
                  onClick={() => {
                    setFullName(profile.fullName);
                    setUsername(profile.username);
                    setAvatar(profile.avatar || '');
                    setEditing(true);
                    setNotice('');
                  }}
                >
                  PROFILNI TAHRIRLASH
                </button>
                {notice && <p className="profile-notice">{notice}</p>}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>
        <div className="footer-brand">O‘YIN<span>ZOR</span></div>
        <p>STRATEGIYA • SIR • G‘ALABA</p>
        <small>© 2026 O‘YINZOR</small>
      </footer>

      <nav className="mobile-nav">
        <button className={page === 'home' ? 'selected' : ''} onClick={() => go('home')}>
          <span>⌂</span>ASOSIY
        </button>
        <button className={page === 'mafia' ? 'selected' : ''} onClick={() => go('mafia')}>
          <span>♜</span>O‘YIN
        </button>
        <button className={page === 'ranking' ? 'selected' : ''} onClick={() => go('ranking')}>
          <span>♙</span>REYTING
        </button>
        <button className={page === 'vip' ? 'selected' : ''} onClick={() => go('vip')}>
          <span>♛</span>VIP
        </button>
        <button className={page === 'profile' ? 'selected' : ''} onClick={() => go('profile')}>
          <span>◯</span>PROFIL
        </button>
      </nav>
    </div>
  );
}

export default App;

import { useState } from 'react';
import './App.css';

const games = [
  { id: 'mafia', number: '01', name: 'KITOB MAFIYASI', type: 'PSIXOLOGIK JANG', desc: 'So‘zlaringga ishonishadimi? Har bir dalil hayotingni saqlab qolishi mumkin.', icon: '▤', theme: 'library', status: 'ONLINE' },
  { id: 'detective', number: '02', name: 'DETEKTIV', type: 'SIRLI TERGOV', desc: 'Jinoyat izlarini top. Haqiqat ko‘pincha eng qorong‘i joyda yashirinadi.', icon: '⌕', theme: 'detective', status: 'ONLINE' },
  { id: 'mind', number: '03', name: 'AQL MAYDONI', type: 'INTELLEKTUAL SINOV', desc: 'Mantiqingni sinovdan o‘tkaz. Har bir xato qimmatga tushadi.', icon: '◉', theme: 'mind', status: 'ONLINE' },
  { id: 'empire', number: '04', name: 'IMPERIYA', type: 'STRATEGIK JANG', desc: 'Taxt uchun kurash. Ishonch, xiyonat va hokimiyat.', icon: '♜', theme: 'empire', status: 'TEZ KUNDA' },
  { id: 'crazy', number: '05', name: 'TELBA BELLASHUV', type: 'SHAFQATSIZ BELLASHUV', desc: 'Chegaralaringni unut. Bu yerda faqat kuchlilar qoladi.', icon: '⚔', theme: 'crazy', status: 'TEZ KUNDA' },
];

function App() {
  const [page, setPage] = useState('home');
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  const go = (p) => {
    setPage(p);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => go('home')}>
          O‘YIN<span>ZOR</span><small>O‘YINLAR MAYDONI</small>
        </button>

        <nav className="desktop-nav">
          <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>BOSH SAHIFA</button>
          <button className={page === 'games' ? 'active' : ''} onClick={() => go('games')}>O‘YINLAR</button>
          <button className={page === 'ranking' ? 'active' : ''} onClick={() => go('ranking')}>REYTING</button>
          <button className={page === 'vip' ? 'active' : ''} onClick={() => go('vip')}>VIP CLUB</button>
        </nav>

        <div className="profile-area">
          <button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
            <span className="avatar">{loggedIn ? 'O' : '↗'}</span>
            <span>{loggedIn ? 'O‘YINCHI' : 'KIRISH'}</span>
            <span className="arrow">⌄</span>
          </button>
          {profileOpen && (
            <div className="profile-menu">
              <div className="menu-heading">SHAXSIY KABINET</div>
              {loggedIn ? (
                <>
                  <button onClick={() => go('profile')}>♙ Mening profilim</button>
                  <button onClick={() => go('vip')}>♛ VIP maqomim</button>
                  <button onClick={() => go('settings')}>⚙ Sozlamalar</button>
                  <button onClick={() => { setLoggedIn(false); setProfileOpen(false); }}>↪ Chiqish</button>
                </>
              ) : (
                <>
                  <p>O‘yinlarga qo‘shilish uchun profilingizga kiring.</p>
                  <button className="menu-login" onClick={() => { setLoggedIn(true); setProfileOpen(false); go('profile'); }}>KIRISH / RO‘YXATDAN O‘TISH</button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <main>
        {page === 'home' && <>
          <section className="hero">
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <div className="eyebrow"><span className="red-dot"></span> BU YERDA HECH KIMGA ISHONMA</div>
              <h1>QO‘RQUVNI<br />YENG. <span>O‘YINNI</span><br />BOSHLA.</h1>
              <p>Sirlar, strategiyalar va kutilmagan burilishlar olamiga sho‘ng‘i. O‘zingni sinashga jur’ating yetadimi?</p>
              <div className="hero-actions">
                <button className="primary-btn" onClick={() => go('games')}>O‘YINNI BOSHLA <span>→</span></button>
                <button className="outline-btn" onClick={() => go('ranking')}>REYTINGNI KO‘RISH</button>
              </div>
              <div className="hero-foot"><span>01 / 05</span><span className="hero-line"></span><span>O‘YINZOR OLAMIGA KIRISH</span></div>
            </div>
            <div className="hero-warning"> <span>!</span> O‘YIN BOSHLANDI. ORTGA QAYTISH YO‘Q.</div>
          </section>

          <section className="stats">
            <div><strong>05</strong><span>O‘YINLAR</span></div>
            <div><strong>∞</strong><span>IMKONIYATLAR</span></div>
            <div><strong>01</strong><span>G‘ALABA EGASI</span></div>
            <div><strong className="green">●</strong><span>MAYDON HOLATI</span></div>
          </section>

          <section className="section games-section">
            <div className="section-top">
              <div><div className="eyebrow">QORONG‘ULIKKA QADAM QO‘Y</div><h2>O‘YINLAR <span>MAYDONI</span></h2></div>
              <button className="text-link" onClick={() => go('games')}>BARCHASINI KO‘RISH ↗</button>
            </div>
            <div className="game-grid">
              {games.map(game => <GameCard key={game.id} game={game} onClick={() => go(game.id)} />)}
            </div>
          </section>

          <section className="vip-banner">
            <div className="vip-symbol">♛</div>
            <div><div className="eyebrow gold">MAXSUS TAKLIF • FAQAT TANLANGANLAR UCHUN</div><h2>ODDIY O‘YINCHI BO‘LIB QOLMA.</h2><p>VIP CLUB bilan maxsus imkoniyatlar va yopiq o‘yinlar olamiga kir.</p></div>
            <button className="vip-button" onClick={() => go('vip')}>VIP CLUB <span>→</span></button>
          </section>
        </>}

        {page === 'games' && <section className="section page-section"><div className="eyebrow">SENING SINOVING SHU YERDA</div><h2>BARCHA <span>O‘YINLAR</span></h2><p className="page-intro">O‘zingga mos sinovni tanla. Har bir maydonning o‘z qonunlari bor.</p><div className="game-grid">{games.map(game => <GameCard key={game.id} game={game} onClick={() => go(game.id)} />)}</div></section>}

        {games.some(g => g.id === page) && <section className="game-detail page-section">
          <div className="eyebrow">O‘YINZOR / O‘YINLAR / {games.find(g => g.id === page).name}</div>
          <div className="detail-panel"><div className="detail-icon">{games.find(g => g.id === page).icon}</div><h1>{games.find(g => g.id === page).name}</h1><p>{games.find(g => g.id === page).desc}</p><div className="detail-status">{games.find(g => g.id === page).status}</div><button className="primary-btn" onClick={() => alert('O‘yin xonalari tez orada ishga tushadi.')}>XONAGA KIRISH →</button></div>
          <button className="text-link" onClick={() => go('games')}>← O‘YINLARGA QAYTISH</button>
        </section>}

        {page === 'vip' && <section className="vip-page page-section"><div className="eyebrow gold">YOPIQ KLUB • MAXSUS MAQOM</div><div className="vip-crown">♛</div><h1>VIP <span>CLUB</span></h1><p>Oddiy chegaralardan tashqariga chiq. Maxsus imkoniyatlar dunyosiga qadam qo‘y.</p><div className="vip-benefits"><div>♛ <b>VIP BELGISI</b><small>Profilingda maxsus maqom</small></div><div>◆ <b>MAXSUS O‘YINLAR</b><small>Yopiq o‘yin maydonlari</small></div><div>★ <b>EKSKLYUZIV BONUSLAR</b><small>Maxsus sovg‘alar va tadbirlar</small></div></div><div className="price-note">VIP obuna narxlari va to‘lov tizimi tayyorlanmoqda.</div><button className="vip-button" onClick={() => alert('VIP obuna imkoniyati tez orada ishga tushadi.')}>VIP HAQIDA BATAFSIL →</button></section>}

        {page === 'ranking' && <section className="page-section"><div className="eyebrow">ENG KUCHLILAR MAYDONI</div><h2>O‘YINCHILAR <span>REYTINGI</span></h2><div className="empty-panel">🏆<h3>REYTING TEZ ORADA</h3><p>G‘alabalaringni qo‘lga kirit. Eng kuchlilar shu yerda ko‘rinadi.</p></div></section>}

        {page === 'profile' && <section className="page-section"><div className="eyebrow">SHAXSIY HUDUD</div><h2>MENING <span>PROFILIM</span></h2><div className="empty-panel"><div className="large-avatar">O</div><h3>O‘YINCHI PROFILI</h3><p>Akkaunt statistikasi, g‘alabalar va yutuqlar shu yerda ko‘rsatiladi.</p><span className="status-pill">ODDIY A’ZO</span></div></section>}

        {page === 'settings' && <section className="page-section"><div className="eyebrow">SHAXSIY HUDUD</div><h2>PROFIL <span>SOZLAMALARI</span></h2><div className="empty-panel"><p>Profil sozlamalari tez orada qo‘shiladi.</p></div></section>}
      </main>

      <footer><div className="brand">O‘YIN<span>ZOR</span></div><p>QO‘RQUV. STRATEGIYA. G‘ALABA.</p><small>© 2026 O‘YINZOR. BARCHA HUQUQLAR HIMOYALANGAN.</small></footer>
    </div>
  );
}

function GameCard({ game, onClick }) {
  return <button className={`game-card ${game.theme}`} onClick={onClick}>
    <div className="card-top"><span>{game.number} / O‘YIN</span><span className={game.status === 'ONLINE' ? 'online' : 'soon'}>● {game.status}</span></div>
    <div className="game-icon">{game.icon}</div>
    <div className="game-info"><small>{game.type}</small><h3>{game.name}</h3><p>{game.desc}</p><span className="card-enter">MAYDONGA KIRISH ↗</span></div>
  </button>;
}

export default App;

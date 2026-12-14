import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, set, update, onValue } from 'firebase/database';
import { db, auth, loginGuest } from '../lib/firebase';
import './KitobMafiyasi.css';

export default function KitobMafiyasi({ profile, onNeedProfile, onBack }) {
  const inviteCode = new URLSearchParams(window.location.search)
    .get('room')?.trim().toUpperCase() || '';

  const [mode, setMode] = useState(() =>
    inviteCode ? 'join' :
    localStorage.getItem('oyinzor_mafia_room') ? 'created' : ''
  );
  const [code, setCode] = useState(inviteCode);
  const [players, setPlayers] = useState(8);
  const [roomCode, setRoomCode] = useState(() =>
    localStorage.getItem('oyinzor_mafia_room') || ''
  );
  const [message, setMessage] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [members, setMembers] = useState({});
  const [roomMax, setRoomMax] = useState(8);
  const [host, setHost] = useState('');
  const [busy, setBusy] = useState(false);

  async function ensureLogin() {
    if (!auth.currentUser) {
      await loginGuest();
    }
    return auth.currentUser.uid;
  }

  function memberData(uid) {
    return {
      name: profile?.fullName || 'O‘yinchi',
      username: profile?.username || '',
      avatar: '',
      ready: false
    };
  }

  useEffect(() => {
    if (mode !== 'created' || !roomCode) return;

    let unsubscribeRoom;

    const unsubscribeAuth = onAuthStateChanged(auth, user => {
      if (!user) {
        loginGuest().catch(error => {
          setMessage('Hisobga ulanish xatosi: ' + error.message);
        });
        return;
      }

      if (unsubscribeRoom) unsubscribeRoom();

      const roomRef = ref(db, `rooms/${roomCode}`);

      unsubscribeRoom = onValue(
        roomRef,
        snapshot => {
          if (!snapshot.exists()) {
            setMessage('Xona topilmadi yoki yopilgan.');
            return;
          }

          const data = snapshot.val();
          setMembers(data.members || {});
          setRoomMax(data.maxPlayers || 8);
          setHost(data.host || '');
          setGameStarted(Boolean(data.gameStarted));
          setIsReady(Boolean(data.members?.[user.uid]?.ready));
        },
        error => setMessage('Ulanish xatosi: ' + error.message)
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeRoom) unsubscribeRoom();
    };
  }, [mode, roomCode]);

  async function createRoom() {
    if (!profile || busy) return;

    setBusy(true);
    setMessage('Xona yaratilmoqda...');

    try {
      const uid = await ensureLogin();
      const newCode = Math.random().toString(36)
        .slice(2, 8).toUpperCase();

      const roomRef = ref(db, `rooms/${newCode}`);

      await set(roomRef, {
        host: uid,
        maxPlayers: players,
        createdAt: Date.now(),
        gameStarted: false,
        members: {
          [uid]: memberData(uid)
        }
      });

      localStorage.setItem('oyinzor_mafia_room', newCode);
      setRoomCode(newCode);
      setRoomMax(players);
      setMode('created');
      setMessage('Xona muvaffaqiyatli yaratildi!');
    } catch (error) {
      setMessage('Xona yaratilmadi: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  async function invite() {
    const link = `${window.location.origin}/?room=${roomCode}`;
    const text = `KITOB MAFIYASI\nXona kodi: ${roomCode}\n${link}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'KITOB MAFIYASI', text });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(text);
        setMessage('Taklif matni nusxalandi.');
      } catch {
        setMessage(text);
      }
    }
  }

  async function joinRoom() {
    if (!profile || busy) return;

    const cleanCode = code.trim().toUpperCase();

    if (cleanCode.length !== 6) {
      setMessage('6 belgili xona kodini kiriting.');
      return;
    }

    setBusy(true);
    setMessage('Xonaga ulanmoqda...');

    try {
      const uid = await ensureLogin();

      await set(
        ref(db, `rooms/${cleanCode}/members/${uid}`),
        memberData(uid)
      );

      localStorage.setItem('oyinzor_mafia_room', cleanCode);
      setRoomCode(cleanCode);
      setMode('created');
      setMessage('Xonaga muvaffaqiyatli qo‘shildingiz!');
    } catch (error) {
      setMessage(
        'Xonaga kirib bo‘lmadi. Kodni tekshiring. ' + error.message
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleReady() {
    if (!auth.currentUser || !roomCode) return;

    try {
      await update(
        ref(db, `rooms/${roomCode}/members/${auth.currentUser.uid}`),
        { ready: !isReady }
      );
    } catch (error) {
      setMessage('Tayyorlikni yangilashda xatolik: ' + error.message);
    }
  }

  async function startGame() {
    if (!isHost || gameStarted) return;

    const list = Object.values(members);
    if (list.length < 5) {
      setMessage('O‘yinni boshlash uchun kamida 5 nafar o‘yinchi kerak.');
      return;
    }
    if (list.length > roomMax || !list.every(player => player.ready)) {
      setMessage('Barcha o‘yinchilar tayyor bo‘lishi kerak.');
      return;
    }

    try {
      await set(ref(db, `rooms/${roomCode}/gameStarted`), true);
      setMessage('O‘yin boshlandi!');
    } catch (error) {
      setMessage('O‘yinni boshlashda xatolik: ' + error.message);
    }
  }

  const memberList = Object.entries(members);
  const isHost = auth.currentUser?.uid === host;

  return (
    <div className="mafia-page">
      <div className="mafia-top">
        <button onClick={onBack}>← ORTGA</button>
        <span>OYINZOR <i>/</i> MAXFIY MAYDON</span>
        <div className="mafia-online"><span /> O‘YIN</div>
      </div>

      <header className="mafia-heading">
        <div className="mafia-emblem">♜</div>
        <div className="mafia-label">OYINZOR ORIGINAL · 001</div>
        <h1>KITOB <span>MAFIYASI</span></h1>
        <p>Har bir so‘z ortida sir yashiringan.</p>
        <div className="mafia-tags">
          <span>5–10 O‘YINCHI</span>
          <span>MAXFIY ROLLAR</span>
          <span>MANTIQ VA STRATEGIYA</span>
        </div>
      </header>

      <div className="mafia-content">
        <section className="mafia-profile">
          <div className="mafia-avatar">
            {profile?.avatar
              ? <img src={profile.avatar} alt="Profil rasmi" />
              : <span>{profile?.fullName?.charAt(0)?.toUpperCase() || '♙'}</span>}
          </div>
          <div className="mafia-player-info">
            <small>SIZNING PROFILINGIZ</small>
            <b>{profile?.fullName || 'Profil mavjud emas'}</b>
            {profile?.username && <span>@{profile.username}</span>}
          </div>
          {profile && <div className="profile-ready">● TAYYOR</div>}
        </section>

        {!profile ? (
          <section className="mafia-no-profile">
            <div>♙</div>
            <h2>AVVAL PROFIL YARATING</h2>
            <p>O‘yinga kirish uchun O‘YINZOR profilingiz kerak.</p>
            <button className="mafia-submit" onClick={onNeedProfile}>
              PROFIL YARATISH ↗
            </button>
          </section>
        ) : (
          <>
            <div className="mafia-section-title">
              <span>01</span>
              <div>
                <b>O‘YIN MAYDONI</b>
                <small>Yangi xona oching yoki mavjud xonaga qo‘shiling.</small>
              </div>
            </div>

            <div className="mafia-actions">
              <button
                className={`mafia-choice ${mode === 'create' ? 'active' : ''}`}
                onClick={() => {
                  setMode('create');
                  setMessage('');
                }}
              >
                <div className="choice-top"><span>♜</span><small>01 / YARATISH</small></div>
                <h2>YANGI XONA</h2>
                <p>O‘zingiz xona egasi bo‘ling va do‘stlaringizni taklif qiling.</p>
                <div className="choice-bottom">XONA YARATISH <b>↗</b></div>
              </button>

              <button
                className={`mafia-choice ${mode === 'join' ? 'active' : ''}`}
                onClick={() => {
                  setMode('join');
                  setMessage('');
                }}
              >
                <div className="choice-top"><span>⌕</span><small>02 / QO‘SHILISH</small></div>
                <h2>XONAGA KIRISH</h2>
                <p>Do‘stingiz yuborgan maxsus kod orqali xonaga qo‘shiling.</p>
                <div className="choice-bottom">KODNI KIRITISH <b>↗</b></div>
              </button>
            </div>

            {mode === 'create' && (
              <section className="mafia-form">
                <div className="form-heading">
                  <span>♜</span>
                  <div><b>YANGI O‘YIN XONASI</b><small>O‘yinchilar sonini belgilang.</small></div>
                </div>
                <label>O‘YINCHILAR SONI</label>
                <select value={players} onChange={e => setPlayers(Number(e.target.value))}>
                  {[5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={n}>{n} NAFAR O‘YINCHI</option>
                  ))}
                </select>
                <div className="mafia-hint">Xonada {players} nafar ishtirokchi bo‘ladi.</div>
                <button className="mafia-submit" onClick={createRoom} disabled={busy}>
                  {busy ? 'KUTILMOQDA...' : 'XONA YARATISH ↗'}
                </button>
              </section>
            )}

            {mode === 'join' && (
              <section className="mafia-form">
                <div className="form-heading">
                  <span>⌕</span>
                  <div><b>XONAGA QO‘SHILISH</b><small>Taklif kodini kiriting.</small></div>
                </div>
                <label>6 BELGILI XONA KODI</label>
                <input
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="ABC123"
                  maxLength={6}
                />
                <button className="mafia-submit" onClick={joinRoom} disabled={busy}>
                  {busy ? 'ULANMOQDA...' : 'KODNI TEKSHIRISH ↗'}
                </button>
              </section>
            )}

            {mode === 'created' && (
              <section className="lobby">
                <div className="lobby-heading">
                  <div>
                    <small>MAXFIY O‘YIN MAYDONI</small>
                    <h2>O‘YIN <span>LOBBISI</span></h2>
                  </div>
                  <span className="lobby-status">ONLAYN</span>
                </div>

                <div className="lobby-code">
                  <div>
                    <small>XONA KODI</small>
                    <strong>{roomCode}</strong>
                  </div>
                  <button onClick={invite}>TAKLIF ↗</button>
                </div>

                <div className="lobby-count">
                  <b>ISHTIROKCHILAR</b>
                  <span>{memberList.length} / {roomMax}</span>
                </div>

                <div className="lobby-slots">
                  {memberList.map(([uid, player]) => (
                    <div className="lobby-player" key={uid}>
                      <div className="lobby-player-avatar">
                        {player.name?.charAt(0)?.toUpperCase() || '♙'}
                      </div>
                      <div className="lobby-player-name">
                        <b>{player.name || 'O‘yinchi'}</b>
                        <small>
                          @{player.username || 'oyinchi'}
                          {uid === host ? ' · XONA EGASI' : ''}
                        </small>
                      </div>
                      <span className="lobby-player-ready">
                        {player.ready ? 'TAYYOR' : 'KUTMOQDA'}
                      </span>
                    </div>
                  ))}

                  {Array.from(
                    { length: Math.max(0, roomMax - memberList.length) },
                    (_, i) => (
                      <div className="lobby-empty-slot" key={i}>
                        <span>＋</span>
                        <small>O‘YINCHI {memberList.length + i + 1}</small>
                        <i>BO‘SH JOY</i>
                      </div>
                    )
                  )}
                </div>

                <button
                  className={`lobby-ready ${isReady ? 'is-ready' : ''}`}
                  onClick={toggleReady}
                >
                  {isReady ? '✓  TAYYORLIK BEKOR QILISH' : 'MEN TAYYORMAN'}
                </button>

                <button
                  className="lobby-start"
                  onClick={startGame}
                  disabled={!isHost || gameStarted || memberList.length < 5 || memberList.length > roomMax || !memberList.every(([, player]) => player.ready)}
                >
                  {gameStarted ? 'O‘YIN BOSHLANDI' : 'O‘YINNI BOSHLASH'}
                </button>

                <p className="lobby-info">
                  {isHost
                    ? 'Siz xona egasisiz. O‘yin boshlash funksiyasi keyingi bosqichda ulanadi.'
                    : 'Xona egasi o‘yinni boshlash funksiyasini boshqaradi.'}
                </p>
              </section>
            )}
          </>
        )}

        {message && <div className="mafia-message">{message}</div>}

        <div className="mafia-rules">
          <div className="rules-icon">✦</div>
          <div>
            <b>O‘YIN QOIDALARI</b>
            <p>Ishtirokchilar maxfiy rollarga ega bo‘ladi. Kitobxonlar bir xil adabiy mavzuni biladi, Qora muqovalar esa uni topishga urinadi. Muhokama va yashirin ovoz berish orqali g‘olib aniqlanadi.</p>
          </div>
        </div>

        <div className="mafia-footer">OYINZOR ORIGINAL <span>·</span> 001</div>
      </div>
    </div>
  );
}

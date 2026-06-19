const express = require('express');
const sqlite3 = require('better-sqlite3');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const cors    = require('cors');
const path    = require('path');

const app    = express();
const SECRET = 'betzone_secret_2026';
const PORT   = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3('./betzone.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, phone TEXT,
    password TEXT NOT NULL, balance REAL DEFAULT 5000, role TEXT DEFAULT 'user',
    created TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_name TEXT, league TEXT, home TEXT, home_flag TEXT,
    away TEXT, away_flag TEXT, score TEXT, match_date TEXT, match_time TEXT,
    status TEXT DEFAULT 'upcoming', odd_h REAL, odd_d REAL, odd_a REAL
  );
  CREATE TABLE IF NOT EXISTS bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, match_id INTEGER, bet_type TEXT, odd REAL,
    stake REAL, potential REAL, status TEXT DEFAULT 'pending',
    created TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS deposits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, amount REAL, method TEXT, status TEXT DEFAULT 'pending',
    created TEXT DEFAULT (datetime('now'))
  );
`);

// Seed matchs CDM 2026
const cnt = db.prepare('SELECT COUNT(*) as c FROM matches').get().c;
if (cnt === 0) {
  const ins = db.prepare(`INSERT INTO matches (group_name,league,home,home_flag,away,away_flag,score,match_date,match_time,status,odd_h,odd_d,odd_a) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const seed = db.transaction(() => {
    const M = [
      ['A','CDM 2026 – Gr.A','Mexique','🇲🇽','Afrique du Sud','🇿🇦','2-0','11 juin','21h00','finished',1.55,3.60,5.50],
      ['A','CDM 2026 – Gr.A','Corée du Sud','🇰🇷','Tchéquie','🇨🇿','2-1','12 juin','04h00','finished',2.55,3.15,2.90],
      ['A','CDM 2026 – Gr.A','Tchéquie','🇨🇿','Afrique du Sud','🇿🇦','1-1','18 juin','19h00','finished',1.82,3.60,4.30],
      ['A','CDM 2026 – Gr.A','Mexique','🇲🇽','Corée du Sud','🇰🇷','1-0','19 juin','04h00','finished',2.00,3.20,3.90],
      ['D','CDM 2026 – Gr.D','États-Unis','🇺🇸','Australie','🇦🇺','1-0','19 juin','20h00','finished',1.60,3.40,5.00],
      ['C','CDM 2026 – Gr.C','Écosse','🏴󠁧󠁢󠁳󠁣󠁴󠁿','Maroc','🇲🇦',null,'19 juin','21h00','upcoming',3.80,3.10,1.90],
      ['C','CDM 2026 – Gr.C','Brésil','🇧🇷','Haïti','🇭🇹',null,'19 juin','24h00','upcoming',1.14,7.50,18.00],
      ['F','CDM 2026 – Gr.F','Turquie','🇹🇷','Paraguay','🇵🇾',null,'20 juin','02h00','upcoming',2.10,3.00,3.40],
      ['F','CDM 2026 – Gr.F','Pays-Bas','🇳🇱','Suède','🇸🇪',null,'20 juin','21h00','upcoming',1.55,3.60,5.50],
      ['E','CDM 2026 – Gr.E','Allemagne','🇩🇪','Côte d\'Ivoire','🇨🇮',null,'20 juin','24h00','upcoming',1.45,4.00,7.00],
      ['E','CDM 2026 – Gr.E','Équateur','🇪🇨','Curaçao','🇨🇼',null,'21 juin','21h00','upcoming',1.30,5.00,9.00],
      ['F','CDM 2026 – Gr.F','Tunisie','🇹🇳','Japon','🇯🇵',null,'21 juin','24h00','upcoming',3.20,3.10,2.10],
      ['G','CDM 2026 – Gr.G','Espagne','🇪🇸','Arabie saoudite','🇸🇦',null,'21 juin','21h00','upcoming',1.25,5.50,10.00],
      ['G','CDM 2026 – Gr.G','Belgique','🇧🇪','Iran','🇮🇷',null,'21 juin','24h00','upcoming',1.35,4.80,7.50],
      ['H','CDM 2026 – Gr.H','Uruguay','🇺🇾','Cap-Vert','🇨🇻',null,'22 juin','21h00','upcoming',1.28,5.00,10.00],
      ['I','CDM 2026 – Gr.I','France','🇫🇷','Irak','🇮🇶',null,'22 juin','24h00','upcoming',1.18,7.00,16.00],
      ['I','CDM 2026 – Gr.I','Norvège','🇳🇴','Sénégal','🇸🇳',null,'23 juin','21h00','upcoming',2.30,3.10,3.00],
      ['J','CDM 2026 – Gr.J','Jordanie','🇯🇴','Algérie','🇩🇿',null,'23 juin','21h00','upcoming',4.00,3.20,1.80],
      ['K','CDM 2026 – Gr.K','Portugal','🇵🇹','Ouzbékistan','🇺🇿',null,'23 juin','24h00','upcoming',1.22,6.50,12.00],
      ['L','CDM 2026 – Gr.L','Angleterre','🏴󠁧󠁢󠁥󠁮󠁧󠁿','Ghana','🇬🇭',null,'24 juin','21h00','upcoming',1.40,4.20,7.50],
      ['I','CDM 2026 – Gr.I','France','🇫🇷','Norvège','🇳🇴',null,'26 juin','22h00','upcoming',1.90,3.40,3.80],
      ['A','CDM 2026 – Gr.A','Tchéquie','🇨🇿','Mexique','🇲🇽',null,'25 juin','03h00','upcoming',2.85,3.30,1.92],
      ['A','CDM 2026 – Gr.A','Afrique du Sud','🇿🇦','Corée du Sud','🇰🇷',null,'25 juin','03h00','upcoming',4.40,3.20,1.80],
      ['J','CDM 2026 – Gr.J','Argentine','🇦🇷','Autriche','🇦🇹',null,'26 juin','21h00','upcoming',1.35,4.50,7.00],
      ['L','CDM 2026 – Gr.L','Angleterre','🏴󠁧󠁢󠁥󠁮󠁧󠁿','Croatie','🇭🇷',null,'26 juin','24h00','upcoming',1.55,3.50,5.50],
      ['I','CDM 2026 – Gr.I','France','🇫🇷','Sénégal','🇸🇳','?-?','16 juin','22h00','finished',1.50,3.80,6.00],
      ['K','CDM 2026 – Gr.K','Portugal','🇵🇹','France','🇫🇷',null,'22 juin','24h00','upcoming',2.30,3.30,2.80],
      ['16e','CDM 2026 – 16ème','1er Gr.A','🏆','2ème Gr.B','🏆',null,'28 juin','21h00','upcoming',1.80,null,3.90],
      ['QF','CDM 2026 – Quarts','Vainqueur 16e1','🏆','Vainqueur 16e2','🏆',null,'4 juil.','21h00','upcoming',1.90,null,3.80],
      ['SF','CDM 2026 – Demi','Vainqueur QF1','🏆','Vainqueur QF2','🏆',null,'14 juil.','21h00','upcoming',1.90,null,3.80],
      ['FIN','CDM 2026 – FINALE','Vainqueur SF1','🏆','Vainqueur SF2','🏆',null,'19 juil.','21h00','upcoming',2.00,null,3.50],
    ];
    for (const r of M) ins.run(...r);
  });
  seed();
  console.log('✅ Matchs CDM 2026 chargés');
}

// AUTH
function auth(req, res, next) {
  const t = req.headers.authorization?.split(' ')[1];
  if (!t) return res.status(401).json({ error: 'Non authentifié' });
  try { req.user = jwt.verify(t, SECRET); next(); }
  catch { res.status(401).json({ error: 'Token invalide' }); }
}
function admin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin requis' });
  next();
}

// ROUTES AUTH
app.post('/api/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Champs manquants' });
  if (password.length < 6) return res.status(400).json({ error: 'Mot de passe trop court (min 6)' });
  try {
    const hash = bcrypt.hashSync(password, 10);
    const r = db.prepare('INSERT INTO users (name,email,phone,password) VALUES (?,?,?,?)').run(name, email, phone||'', hash);
    const user = db.prepare('SELECT id,name,email,balance,role FROM users WHERE id=?').get(r.lastInsertRowid);
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch(e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Email déjà utilisé' });
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
  const { password: _, ...safe } = user;
  res.json({ token, user: safe });
});

app.get('/api/me', auth, (req, res) => {
  const u = db.prepare('SELECT id,name,email,balance,role FROM users WHERE id=?').get(req.user.id);
  res.json(u);
});

// ROUTES MATCHS
app.get('/api/matches', (req, res) => {
  res.json(db.prepare('SELECT * FROM matches ORDER BY id ASC').all());
});

app.put('/api/matches/:id', auth, admin, (req, res) => {
  const { score, status } = req.body;
  db.prepare('UPDATE matches SET score=COALESCE(?,score), status=COALESCE(?,status) WHERE id=?').run(score||null, status||null, req.params.id);
  if (status === 'finished' && score) {
    const parts = score.split('-').map(Number);
    const result = parts[0] > parts[1] ? 'h' : parts[0] < parts[1] ? 'a' : 'd';
    const bets = db.prepare('SELECT * FROM bets WHERE match_id=? AND status=?').all(req.params.id, 'pending');
    db.transaction(() => {
      for (const b of bets) {
        if (b.bet_type === result) {
          db.prepare('UPDATE bets SET status=? WHERE id=?').run('won', b.id);
          db.prepare('UPDATE users SET balance=balance+? WHERE id=?').run(b.potential, b.user_id);
        } else {
          db.prepare('UPDATE bets SET status=? WHERE id=?').run('lost', b.id);
        }
      }
    })();
  }
  res.json({ ok: true });
});

// ROUTES PARIS
app.post('/api/bets', auth, (req, res) => {
  const { selections, stake } = req.body;
  if (!selections?.length) return res.status(400).json({ error: 'Aucune sélection' });
  if (!stake || stake < 100) return res.status(400).json({ error: 'Mise minimum 100 FCFA' });
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  if (user.balance < stake) return res.status(400).json({ error: 'Solde insuffisant' });
  let totalOdd = 1;
  const enriched = [];
  for (const s of selections) {
    const m = db.prepare('SELECT * FROM matches WHERE id=?').get(s.match_id);
    if (!m || m.status !== 'upcoming') return res.status(400).json({ error: 'Match non disponible' });
    const odd = parseFloat(s.bet_type==='h'?m.odd_h:s.bet_type==='d'?m.odd_d:m.odd_a);
    if (!odd) return res.status(400).json({ error: 'Côte invalide' });
    totalOdd *= odd;
    enriched.push({ ...s, odd });
  }
  const potential = Math.floor(stake * totalOdd * 100) / 100;
  db.transaction(() => {
    db.prepare('UPDATE users SET balance=balance-? WHERE id=?').run(stake, user.id);
    for (const s of enriched) {
      db.prepare('INSERT INTO bets (user_id,match_id,bet_type,odd,stake,potential) VALUES (?,?,?,?,?,?)').run(req.user.id, s.match_id, s.bet_type, s.odd, stake, potential);
    }
  })();
  res.json({ ok: true, potential, totalOdd });
});

app.get('/api/bets/me', auth, (req, res) => {
  res.json(db.prepare('SELECT b.*,m.home,m.away,m.home_flag,m.away_flag,m.group_name FROM bets b JOIN matches m ON b.match_id=m.id WHERE b.user_id=? ORDER BY b.created DESC').all(req.user.id));
});

// ROUTES DÉPÔTS
app.post('/api/deposits', auth, (req, res) => {
  const { amount, method } = req.body;
  if (!amount || amount < 500) return res.status(400).json({ error: 'Minimum 500 FCFA' });
  const r = db.prepare('INSERT INTO deposits (user_id,amount,method) VALUES (?,?,?)').run(req.user.id, amount, method);
  res.json({ ok: true, id: r.lastInsertRowid });
});

app.put('/api/deposits/:id/confirm', auth, admin, (req, res) => {
  const d = db.prepare('SELECT * FROM deposits WHERE id=?').get(req.params.id);
  if (!d || d.status !== 'pending') return res.status(400).json({ error: 'Introuvable ou déjà traité' });
  db.prepare('UPDATE deposits SET status=? WHERE id=?').run('confirmed', d.id);
  db.prepare('UPDATE users SET balance=balance+? WHERE id=?').run(d.amount, d.user_id);
  res.json({ ok: true });
});

// ROUTES ADMIN
app.get('/api/admin/deposits', auth, admin, (req, res) => {
  res.json(db.prepare('SELECT d.*,u.name,u.email FROM deposits d JOIN users u ON d.user_id=u.id ORDER BY d.created DESC').all());
});
app.get('/api/admin/stats', auth, admin, (req, res) => {
  res.json({
    totalUsers:    db.prepare('SELECT COUNT(*) as c FROM users').get().c,
    totalBets:     db.prepare('SELECT COUNT(*) as c FROM bets').get().c,
    totalStake:    db.prepare('SELECT COALESCE(SUM(stake),0) as s FROM bets').get().s,
    totalDeposits: db.prepare("SELECT COALESCE(SUM(amount),0) as s FROM deposits WHERE status='confirmed'").get().s,
  });
});
app.post('/api/admin/init', (req, res) => {
  if (req.body.secret !== 'BETZONE_ADMIN_2026') return res.status(403).json({ error: 'Interdit' });
  const { name, email, password } = req.body;
  try {
    db.prepare('INSERT INTO users (name,email,password,role,balance) VALUES (?,?,?,?,?)').run(name, email, bcrypt.hashSync(password,10), 'admin', 0);
    res.json({ ok: true });
  } catch { res.status(409).json({ error: 'Email déjà pris' }); }
});

app.listen(PORT, () => console.log(`🚀 BetZone démarré → http://localhost:${PORT}`));

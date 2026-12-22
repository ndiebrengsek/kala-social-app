import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { db, initDb } from './db.js';
import { authMiddleware, signToken, type AuthRequest } from './auth.js';
import { seedIfEmpty } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', 'uploads');

initDb();
seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});
const upload = multer({ storage });

const MAX_FRIENDS = 150;

function sanitizeUser(u: any) {
  if (!u) return null;
  const { password_hash, ...rest } = u;
  return rest;
}

function hydrateMoment(m: any, viewerId: string) {
  const reactions = db.prepare(`
    SELECT r.id, r.emotion, r.user_id, u.name, u.avatar_url
    FROM reactions r
    JOIN users u ON u.id = r.user_id
    WHERE r.moment_id = ?
  `).all(m.id);

  const comments = db.prepare(`
    SELECT c.id, c.text, c.created_at, c.user_id, u.name, u.username, u.avatar_url
    FROM comments c
    JOIN users u ON u.id = c.user_id
    WHERE c.moment_id = ?
    ORDER BY c.created_at ASC
  `).all(m.id);

  const seenBy = db.prepare(`
    SELECT u.id, u.name, u.avatar_url, mv.viewed_at
    FROM moment_views mv
    JOIN users u ON u.id = mv.user_id
    WHERE mv.moment_id = ?
    ORDER BY mv.viewed_at DESC
  `).all(m.id);

  const myReaction = reactions.find((r: any) => r.user_id === viewerId) as any;

  let metadata = {};
  try {
    metadata = JSON.parse(m.metadata || '{}');
  } catch {
    metadata = {};
  }

  return {
    id: m.id,
    user_id: m.user_id,
    type: m.type,
    content: m.content,
    media_url: m.media_url,
    metadata,
    visibility: m.visibility,
    created_at: m.created_at,
    author: {
      id: m.author_id,
      name: m.author_name,
      username: m.author_username,
      avatar_url: m.author_avatar,
      sleep_status: m.author_sleep_status,
    },
    reactions,
    myReaction: myReaction ? myReaction.emotion : null,
    comments,
    seenBy,
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'Kala', version: '1.0.0' });
});

// Upload image endpoint
app.post('/api/upload', authMiddleware, upload.single('file'), (req: AuthRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  const url = `/uploads/${req.file.filename}`;
  res.json({ url });
});

// Auth: Register
app.post('/api/auth/register', (req, res) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password) {
    res.status(400).json({ error: 'Semua field wajib diisi.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
  if (existing) {
    res.status(409).json({ error: 'Email atau username sudah digunakan.' });
    return;
  }

  const id = `u_${crypto.randomUUID().slice(0, 8)}`;
  const passwordHash = bcrypt.hashSync(password, 10);
  const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&q=80';
  const defaultCover = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80';

  db.prepare(`
    INSERT INTO users (id, name, username, email, password_hash, avatar_url, cover_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, username.toLowerCase(), email.toLowerCase(), passwordHash, defaultAvatar, defaultCover);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = signToken(id);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email dan password wajib diisi.' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ? OR username = ?').get(email.toLowerCase(), email.toLowerCase()) as any;
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).json({ error: 'Email/username atau password salah.' });
    return;
  }

  const token = signToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
});

// Auth: Me
app.get('/api/auth/me', authMiddleware, (req: AuthRequest, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const friendCount = (db.prepare(`SELECT COUNT(*) as c FROM friendships WHERE user_id = ? AND status = 'accepted'`).get(req.userId!) as any).c;
  const innerCount = (db.prepare(`SELECT COUNT(*) as c FROM friendships WHERE user_id = ? AND status = 'accepted' AND is_inner_circle = 1`).get(req.userId!) as any).c;
  res.json({ ...sanitizeUser(user), friendCount, innerCount, maxFriends: MAX_FRIENDS });
});

// Update profile
app.put('/api/auth/profile', authMiddleware, (req: AuthRequest, res) => {
  const { name, bio, avatar_url, cover_url } = req.body;
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!) as any;
  if (!current) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  db.prepare(`
    UPDATE users SET name = ?, bio = ?, avatar_url = ?, cover_url = ? WHERE id = ?
  `).run(
    name ?? current.name,
    bio ?? current.bio,
    avatar_url ?? current.avatar_url,
    cover_url ?? current.cover_url,
    req.userId!
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!);
  res.json(sanitizeUser(updated));
});

// Timeline Moments Feed
app.get('/api/moments', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const filter = (req.query.filter as string) || 'all'; // all | inner_circle | me

  let rows: any[] = [];
  if (filter === 'me') {
    rows = db.prepare(`
      SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
      FROM moments m
      JOIN users u ON u.id = m.user_id
      WHERE m.user_id = ?
      ORDER BY m.created_at DESC
    `).all(userId);
  } else if (filter === 'inner_circle') {
    rows = db.prepare(`
      SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
      FROM moments m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN friendships f ON f.user_id = ? AND f.friend_id = m.user_id AND f.status = 'accepted'
      WHERE m.user_id = ? OR (f.is_inner_circle = 1 AND m.visibility != 'private')
      ORDER BY m.created_at DESC
    `).all(userId, userId);
  } else {
    rows = db.prepare(`
      SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
      FROM moments m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN friendships f ON f.user_id = ? AND f.friend_id = m.user_id AND f.status = 'accepted'
      WHERE m.user_id = ?
         OR (f.id IS NOT NULL AND m.visibility = 'all')
         OR (f.is_inner_circle = 1 AND m.visibility = 'inner_circle')
      ORDER BY m.created_at DESC
    `).all(userId, userId);
  }

  const hydrated = rows.map((m) => hydrateMoment(m, userId));
  res.json(hydrated);
});

// Create Moment
app.post('/api/moments', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { type, content, media_url, metadata, visibility } = req.body;
  if (!type) {
    res.status(400).json({ error: 'Jenis moment wajib diisi.' });
    return;
  }

  const id = `m_${crypto.randomUUID().slice(0, 8)}`;
  const metaObj = metadata || {};

  // Handle Sleep / Awake status update on user
  if (type === 'sleep') {
    db.prepare(`UPDATE users SET sleep_status = 'sleeping', last_sleep_at = datetime('now') WHERE id = ?`).run(userId);
  } else if (type === 'awake') {
    const u = db.prepare('SELECT last_sleep_at FROM users WHERE id = ?').get(userId) as any;
    if (u?.last_sleep_at && !metaObj.sleepDuration) {
      const diffMs = Date.now() - new Date(u.last_sleep_at + 'Z').getTime();
      const hours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
      metaObj.sleepDuration = `${hours} jam`;
    }
    db.prepare(`UPDATE users SET sleep_status = 'awake' WHERE id = ?`).run(userId);
  }

  db.prepare(`
    INSERT INTO moments (id, user_id, type, content, media_url, metadata, visibility)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, type, content || '', media_url || '', JSON.stringify(metaObj), visibility || 'all');

  const row = db.prepare(`
    SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
    FROM moments m JOIN users u ON u.id = m.user_id WHERE m.id = ?
  `).get(id);

  res.status(201).json(hydrateMoment(row, userId));
});

// Delete Moment
app.delete('/api/moments/:id', authMiddleware, (req: AuthRequest, res) => {
  const result = db.prepare('DELETE FROM moments WHERE id = ? AND user_id = ?').run(String(req.params.id), req.userId!);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Moment not found or unauthorized' });
    return;
  }
  res.json({ ok: true });
});

// React to Moment (5 Path emotions: love | smile | laugh | surprised | sad)
app.post('/api/moments/:id/react', authMiddleware, (req: AuthRequest, res) => {
  const { emotion } = req.body;
  const userId = req.userId!;
  const momentId = String(req.params.id);

  const valid = ['love', 'smile', 'laugh', 'surprised', 'sad'];
  if (!valid.includes(emotion)) {
    res.status(400).json({ error: 'Invalid emotion' });
    return;
  }

  const moment = db.prepare('SELECT user_id FROM moments WHERE id = ?').get(momentId) as any;
  if (!moment) {
    res.status(404).json({ error: 'Moment not found' });
    return;
  }

  const existing = db.prepare('SELECT * FROM reactions WHERE moment_id = ? AND user_id = ?').get(momentId, userId) as any;
  if (existing && existing.emotion === emotion) {
    db.prepare('DELETE FROM reactions WHERE id = ?').run(existing.id);
  } else if (existing) {
    db.prepare('UPDATE reactions SET emotion = ? WHERE id = ?').run(emotion, existing.id);
  } else {
    db.prepare('INSERT INTO reactions (id, moment_id, user_id, emotion) VALUES (?, ?, ?, ?)').run(
      `r_${crypto.randomUUID().slice(0, 8)}`,
      momentId,
      userId,
      emotion
    );
    if (moment.user_id !== userId) {
      const emojiMap: Record<string, string> = { love: '❤️', smile: '😊', laugh: '😂', surprised: '😮', sad: '😢' };
      db.prepare(`
        INSERT INTO notifications (id, user_id, actor_id, type, moment_id, message)
        VALUES (?, ?, ?, 'reaction', ?, ?)
      `).run(`n_${crypto.randomUUID().slice(0, 8)}`, moment.user_id, userId, momentId, `memberi reaksi ${emojiMap[emotion]} pada momenmu`);
    }
  }

  const row = db.prepare(`
    SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
    FROM moments m JOIN users u ON u.id = m.user_id WHERE m.id = ?
  `).get(momentId);

  res.json(hydrateMoment(row, userId));
});

// Add Comment
app.post('/api/moments/:id/comments', authMiddleware, (req: AuthRequest, res) => {
  const { text } = req.body;
  const userId = req.userId!;
  const momentId = String(req.params.id);
  if (!text?.trim()) {
    res.status(400).json({ error: 'Komentar tidak boleh kosong' });
    return;
  }

  const moment = db.prepare('SELECT user_id FROM moments WHERE id = ?').get(momentId) as any;
  if (!moment) {
    res.status(404).json({ error: 'Moment not found' });
    return;
  }

  const id = `c_${crypto.randomUUID().slice(0, 8)}`;
  db.prepare('INSERT INTO comments (id, moment_id, user_id, text) VALUES (?, ?, ?, ?)').run(id, momentId, userId, text.trim());

  if (moment.user_id !== userId) {
    db.prepare(`
      INSERT INTO notifications (id, user_id, actor_id, type, moment_id, message)
      VALUES (?, ?, ?, 'comment', ?, ?)
    `).run(`n_${crypto.randomUUID().slice(0, 8)}`, moment.user_id, userId, momentId, `mengomentari momenmu: "${text.trim()}"`);
  }

  const row = db.prepare(`
    SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
    FROM moments m JOIN users u ON u.id = m.user_id WHERE m.id = ?
  `).get(momentId);

  res.status(201).json(hydrateMoment(row, userId));
});

// Record Moment View (Seen By)
app.post('/api/moments/:id/view', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const momentId = String(req.params.id);
  const moment = db.prepare('SELECT user_id FROM moments WHERE id = ?').get(momentId) as any;
  if (!moment || moment.user_id === userId) {
    res.json({ ok: true });
    return;
  }

  db.prepare(`
    INSERT INTO moment_views (moment_id, user_id, viewed_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(moment_id, user_id) DO UPDATE SET viewed_at = datetime('now')
  `).run(momentId, userId);

  res.json({ ok: true });
});

// Friends & Inner Circle
app.get('/api/friends', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const friends = db.prepare(`
    SELECT u.id, u.name, u.username, u.bio, u.avatar_url, u.sleep_status, f.is_inner_circle
    FROM friendships f
    JOIN users u ON u.id = f.friend_id
    WHERE f.user_id = ? AND f.status = 'accepted'
    ORDER BY f.is_inner_circle DESC, u.name ASC
  `).all(userId);

  const incomingRequests = db.prepare(`
    SELECT f.id as request_id, u.id, u.name, u.username, u.bio, u.avatar_url
    FROM friendships f
    JOIN users u ON u.id = f.user_id
    WHERE f.friend_id = ? AND f.status = 'pending'
  `).all(userId);

  const discover = db.prepare(`
    SELECT u.id, u.name, u.username, u.bio, u.avatar_url
    FROM users u
    WHERE u.id != ?
      AND u.id NOT IN (SELECT friend_id FROM friendships WHERE user_id = ?)
      AND u.id NOT IN (SELECT user_id FROM friendships WHERE friend_id = ?)
  `).all(userId, userId, userId);

  res.json({ friends, incomingRequests, discover, maxFriends: MAX_FRIENDS });
});

app.post('/api/friends/request', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { targetUserId } = req.body;
  const count = (db.prepare(`SELECT COUNT(*) as c FROM friendships WHERE user_id = ? AND status = 'accepted'`).get(userId) as any).c;
  if (count >= MAX_FRIENDS) {
    res.status(400).json({ error: `Batas maksimal ${MAX_FRIENDS} teman di lingkaran Kala sudah tercapai.` });
    return;
  }

  db.prepare(`
    INSERT OR IGNORE INTO friendships (id, user_id, friend_id, status) VALUES (?, ?, ?, 'pending')
  `).run(`f_${crypto.randomUUID().slice(0, 8)}`, userId, targetUserId);

  db.prepare(`
    INSERT INTO notifications (id, user_id, actor_id, type, message)
    VALUES (?, ?, ?, 'friend_request', 'mengirim permintaan pertemanan ke lingkaran Kala-mu')
  `).run(`n_${crypto.randomUUID().slice(0, 8)}`, targetUserId, userId);

  res.json({ ok: true });
});

app.post('/api/friends/respond', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { fromUserId, accept } = req.body;

  if (accept) {
    const count = (db.prepare(`SELECT COUNT(*) as c FROM friendships WHERE user_id = ? AND status = 'accepted'`).get(userId) as any).c;
    if (count >= MAX_FRIENDS) {
      res.status(400).json({ error: `Batas maksimal ${MAX_FRIENDS} teman sudah tercapai.` });
      return;
    }
    db.prepare(`UPDATE friendships SET status = 'accepted' WHERE user_id = ? AND friend_id = ?`).run(fromUserId, userId);
    db.prepare(`INSERT OR IGNORE INTO friendships (id, user_id, friend_id, status) VALUES (?, ?, ?, 'accepted')`).run(
      `f_${crypto.randomUUID().slice(0, 8)}`,
      userId,
      fromUserId
    );
    db.prepare(`
      INSERT INTO notifications (id, user_id, actor_id, type, message)
      VALUES (?, ?, ?, 'friend_accept', 'menerima permintaan pertemananmu')
    `).run(`n_${crypto.randomUUID().slice(0, 8)}`, fromUserId, userId);
  } else {
    db.prepare(`DELETE FROM friendships WHERE user_id = ? AND friend_id = ?`).run(fromUserId, userId);
  }

  res.json({ ok: true });
});

app.post('/api/friends/inner-circle', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { friendId, isInnerCircle } = req.body;
  db.prepare(`UPDATE friendships SET is_inner_circle = ? WHERE user_id = ? AND friend_id = ?`).run(
    isInnerCircle ? 1 : 0,
    userId,
    friendId
  );
  res.json({ ok: true });
});

// User Profile & Profile Visits
app.get('/api/users/:id', authMiddleware, (req: AuthRequest, res) => {
  const targetId = String(req.params.id);
  const viewerId = req.userId!;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as any;
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  if (targetId !== viewerId) {
    db.prepare('INSERT INTO profile_visits (id, profile_user_id, visitor_user_id) VALUES (?, ?, ?)').run(
      `v_${crypto.randomUUID().slice(0, 8)}`,
      targetId,
      viewerId
    );
  }

  const moments = db.prepare(`
    SELECT m.*, u.id as author_id, u.name as author_name, u.username as author_username, u.avatar_url as author_avatar, u.sleep_status as author_sleep_status
    FROM moments m JOIN users u ON u.id = m.user_id
    WHERE m.user_id = ? AND (m.user_id = ? OR m.visibility != 'private')
    ORDER BY m.created_at DESC
  `).all(targetId, viewerId);

  res.json({
    user: sanitizeUser(user),
    moments: moments.map((m) => hydrateMoment(m, viewerId)),
  });
});

app.get('/api/profile/visitors', authMiddleware, (req: AuthRequest, res) => {
  const visitors = db.prepare(`
    SELECT u.id, u.name, u.username, u.avatar_url, MAX(pv.visited_at) as visited_at
    FROM profile_visits pv
    JOIN users u ON u.id = pv.visitor_user_id
    WHERE pv.profile_user_id = ?
    GROUP BY u.id
    ORDER BY visited_at DESC
    LIMIT 20
  `).all(req.userId!);
  res.json(visitors);
});

// Kala Talk (Private Chat)
app.get('/api/chats', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const friends = db.prepare(`
    SELECT u.id, u.name, u.username, u.avatar_url, u.sleep_status
    FROM friendships f JOIN users u ON u.id = f.friend_id
    WHERE f.user_id = ? AND f.status = 'accepted'
  `).all(userId) as any[];

  const chats = friends.map((friend) => {
    const lastMsg = db.prepare(`
      SELECT * FROM messages
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
      ORDER BY created_at DESC LIMIT 1
    `).get(userId, friend.id, friend.id, userId) as any;

    const unread = (db.prepare(`
      SELECT COUNT(*) as c FROM messages
      WHERE sender_id = ? AND receiver_id = ? AND is_read = 0
    `).get(friend.id, userId) as any).c;

    return {
      friend,
      lastMessage: lastMsg || null,
      unreadCount: unread,
    };
  });

  chats.sort((a, b) => {
    const ta = a.lastMessage?.created_at || '';
    const tb = b.lastMessage?.created_at || '';
    return tb.localeCompare(ta);
  });

  res.json(chats);
});

app.get('/api/chats/:friendId', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const friendId = String(req.params.friendId);

  db.prepare(`UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?`).run(friendId, userId);

  const messages = db.prepare(`
    SELECT * FROM messages
    WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    ORDER BY created_at ASC
  `).all(userId, friendId, friendId, userId);

  res.json(messages);
});

app.post('/api/chats/:friendId', authMiddleware, (req: AuthRequest, res) => {
  const userId = req.userId!;
  const friendId = String(req.params.friendId);
  const { type = 'text', content, metadata = {} } = req.body;

  if (!content?.trim()) {
    res.status(400).json({ error: 'Pesan tidak boleh kosong' });
    return;
  }

  const id = `msg_${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(`
    INSERT INTO messages (id, sender_id, receiver_id, type, content, metadata)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, userId, friendId, type, content.trim(), JSON.stringify(metadata));

  const created = db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
  res.status(201).json(created);
});

// Notifications
app.get('/api/notifications', authMiddleware, (req: AuthRequest, res) => {
  const notifs = db.prepare(`
    SELECT n.*, u.name as actor_name, u.username as actor_username, u.avatar_url as actor_avatar
    FROM notifications n
    JOIN users u ON u.id = n.actor_id
    WHERE n.user_id = ?
    ORDER BY n.created_at DESC
    LIMIT 50
  `).all(req.userId!);
  res.json(notifs);
});

app.post('/api/notifications/read', authMiddleware, (req: AuthRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.userId!);
  res.json({ ok: true });
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Kala backend running on http://0.0.0.0:${PORT}`);
});

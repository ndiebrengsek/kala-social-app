import bcrypt from 'bcryptjs';
import { db } from './db.js';

export function seedIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (countRow.count > 0) return;

  const passwordHash = bcrypt.hashSync('password123', 10);

  const users = [
    {
      id: 'u_kamu',
      name: 'Kamu (Demo)',
      username: 'kamu',
      email: 'kamu@kala.app',
      bio: 'Menyimpan momen-momen kecil bersama lingkaran terdekat ✨',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&q=80',
      cover_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80',
      sleep_status: 'awake',
    },
    {
      id: 'u_raka',
      name: 'Raka Pratama',
      username: 'raka',
      email: 'raka@kala.app',
      bio: 'Kopi, musik indie, dan jalanan sore Jakarta.',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80',
      cover_url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900&q=80',
      sleep_status: 'awake',
    },
    {
      id: 'u_sinta',
      name: 'Sinta Kirana',
      username: 'sinta',
      email: 'sinta@kala.app',
      bio: 'Bookworm & film enthusiast 🎬📚',
      avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&q=80',
      cover_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80',
      sleep_status: 'awake',
    },
    {
      id: 'u_bima',
      name: 'Bima Sakti',
      username: 'bima',
      email: 'bima@kala.app',
      bio: 'Night owl. Coding & stargazing.',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&q=80',
      cover_url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&q=80',
      sleep_status: 'sleeping',
    },
    {
      id: 'u_nadia',
      name: 'Nadia Larasati',
      username: 'nadia',
      email: 'nadia@kala.app',
      bio: 'Exploring hidden coffee shops.',
      avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&q=80',
      cover_url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&q=80',
      sleep_status: 'awake',
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, username, email, password_hash, bio, avatar_url, cover_url, sleep_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const u of users) {
    insertUser.run(u.id, u.name, u.username, u.email, passwordHash, u.bio, u.avatar_url, u.cover_url, u.sleep_status);
  }

  // Friendships: Raka, Sinta, Bima are accepted friends of Kamu (Raka & Sinta in Inner Circle). Nadia has a pending request to Kamu.
  const insertFriend = db.prepare(`
    INSERT INTO friendships (id, user_id, friend_id, status, is_inner_circle)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertFriend.run('f1', 'u_kamu', 'u_raka', 'accepted', 1);
  insertFriend.run('f2', 'u_raka', 'u_kamu', 'accepted', 1);
  insertFriend.run('f3', 'u_kamu', 'u_sinta', 'accepted', 1);
  insertFriend.run('f4', 'u_sinta', 'u_kamu', 'accepted', 1);
  insertFriend.run('f5', 'u_kamu', 'u_bima', 'accepted', 0);
  insertFriend.run('f6', 'u_bima', 'u_kamu', 'accepted', 0);
  insertFriend.run('f7', 'u_nadia', 'u_kamu', 'pending', 0);

  // Moments
  const insertMoment = db.prepare(`
    INSERT INTO moments (id, user_id, type, content, media_url, metadata, visibility, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  insertMoment.run(
    'm1',
    'u_raka',
    'photo',
    'Sore tenang di pinggir kota sebelum hujan turun.',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80',
    JSON.stringify({ location: 'Senopati, Jakarta Selatan', weather: '28°C Berawan' }),
    'all',
    '-45 minutes'
  );

  insertMoment.run(
    'm2',
    'u_sinta',
    'music',
    'Lagu yang selalu nemenin kerja sore ini.',
    '',
    JSON.stringify({ musicTitle: 'Evaluasi', musicArtist: 'Hindia', location: 'Kemang, Jakarta' }),
    'inner_circle',
    '-2 hours'
  );

  insertMoment.run(
    'm3',
    'u_kamu',
    'place',
    'Ngopi sebentar sambil nulis catatan harian.',
    '',
    JSON.stringify({ location: 'Kopi Tuku, Cipete', weather: '29°C Cerah' }),
    'all',
    '-4 hours'
  );

  insertMoment.run(
    'm4',
    'u_bima',
    'sleep',
    'Saatnya istirahat setelah begadang ngerjain side project.',
    '',
    JSON.stringify({ location: 'Bandung' }),
    'all',
    '-6 hours'
  );

  insertMoment.run(
    'm5',
    'u_sinta',
    'movie',
    'Baru selesai nonton ulang. Sinematografinya masih juara!',
    '',
    JSON.stringify({ movieTitle: 'Past Lives (2023)', rating: '5/5' }),
    'all',
    '-1 day'
  );

  // Reactions
  const insertReaction = db.prepare(`
    INSERT INTO reactions (id, moment_id, user_id, emotion) VALUES (?, ?, ?, ?)
  `);
  insertReaction.run('r1', 'm1', 'u_kamu', 'love');
  insertReaction.run('r2', 'm1', 'u_sinta', 'smile');
  insertReaction.run('r3', 'm2', 'u_kamu', 'love');
  insertReaction.run('r4', 'm3', 'u_raka', 'smile');
  insertReaction.run('r5', 'm3', 'u_sinta', 'laugh');

  // Comments
  const insertComment = db.prepare(`
    INSERT INTO comments (id, moment_id, user_id, text, created_at) VALUES (?, ?, ?, ?, datetime('now', ?))
  `);
  insertComment.run('c1', 'm1', 'u_sinta', 'Warnanya cakep banget Rak!', '-30 minutes');
  insertComment.run('c2', 'm3', 'u_raka', 'Nitip es kopi susu tetangga dong 😄', '-3 hours');

  // Views (Seen By)
  const insertView = db.prepare(`INSERT INTO moment_views (moment_id, user_id) VALUES (?, ?)`);
  insertView.run('m3', 'u_raka');
  insertView.run('m3', 'u_sinta');
  insertView.run('m3', 'u_bima');

  // Profile visits
  const insertVisit = db.prepare(`INSERT INTO profile_visits (id, profile_user_id, visitor_user_id, visited_at) VALUES (?, ?, ?, datetime('now', ?))`);
  insertVisit.run('v1', 'u_kamu', 'u_raka', '-20 minutes');
  insertVisit.run('v2', 'u_kamu', 'u_sinta', '-1 hour');

  // Kala Talk messages
  const insertMsg = db.prepare(`
    INSERT INTO messages (id, sender_id, receiver_id, type, content, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);
  insertMsg.run('msg1', 'u_raka', 'u_kamu', 'text', 'Eh nanti malem jadi kumpul di Cipete?', 1, '-2 hours');
  insertMsg.run('msg2', 'u_kamu', 'u_raka', 'text', 'Jadi dong! Jam 7 ya di tempat biasa.', 1, '-1 hour');
  insertMsg.run('msg3', 'u_raka', 'u_kamu', 'text', 'Siap, Sinta juga ikut kok 🙌', 0, '-15 minutes');
  insertMsg.run('msg4', 'u_sinta', 'u_kamu', 'text', 'Jangan lupa bawa buku yang kemarin ya!', 0, '-50 minutes');

  // Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, actor_id, type, moment_id, message, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);
  insertNotif.run('n1', 'u_kamu', 'u_raka', 'comment', 'm3', 'mengomentari momenmu: "Nitip es kopi susu tetangga dong 😄"', 0, '-3 hours');
  insertNotif.run('n2', 'u_kamu', 'u_sinta', 'reaction', 'm3', 'memberi reaksi 😂 pada momenmu', 0, '-2 hours');
  insertNotif.run('n3', 'u_kamu', 'u_nadia', 'friend_request', null, 'mengirim permintaan pertemanan ke lingkaran Kala-mu', 0, '-40 minutes');
  insertNotif.run('n4', 'u_kamu', 'u_raka', 'visit', null, 'mengunjungi profilmu', 1, '-20 minutes');
}

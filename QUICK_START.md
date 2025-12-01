# 🚀 Quick Start Guide - Neo Whitelist

## ✅ Status Saat Ini

- [x] Dependencies installed
- [x] .env configured with Supabase credentials
- [x] Connection to Supabase verified
- [ ] **Database migration (PERLU DILAKUKAN!)**
- [ ] Start development server

---

## 📋 Langkah 1: Setup Database (PENTING!)

Anda perlu menjalankan SQL untuk membuat tabel-tabel database.

### Cara Tercepat (5 menit):

1. **Buka Supabase SQL Editor:**
   👉 https://app.supabase.com/project/cydyyovmzqpbuhvnjjva/sql/new

2. **Copy seluruh isi file `db.sql`**
   - Buka file `db.sql` di editor
   - Select All (Ctrl+A)
   - Copy (Ctrl+C)

3. **Paste di SQL Editor Supabase**
   - Paste (Ctrl+V) di SQL Editor
   - Klik tombol **"RUN"** atau tekan Ctrl+Enter

4. **Tunggu sampai selesai** (±10-30 detik)
   - Akan muncul "Success. No rows returned"
   - Database siap digunakan!

5. **Verifikasi dengan test:**
   ```bash
   node test-supabase.js
   ```

   Jika berhasil, akan muncul:
   ```
   ✅ Connection successful!
   ✅ All tables exist
   ✅ Functions work correctly
   ```

---

## 📋 Langkah 2: Jalankan Development Server

Setelah database setup selesai:

```bash
npm run dev
```

Aplikasi akan berjalan di: **http://localhost:5173**

---

## 🌐 Akses Aplikasi

### Landing Page Global
```
http://localhost:5173/
```
Showcase halaman untuk semua organisasi

### Admin Panel (Requires Login)
```
http://localhost:5173/admin
```
Dashboard untuk manage waitlist & campaigns

### Organization Landing Page
```
http://localhost:5173/{slug}
```
Contoh: `http://localhost:5173/my-startup`

---

## 👤 First Time Setup

### 1. Buat Akun (Sign Up)
   - Klik "Sign Up" di halaman
   - Daftar dengan email & password
   - Atau gunakan magic link

### 2. Onboarding Flow
   - Isi nama organisasi
   - Pilih slug (URL path)
   - Setup branding (logo, colors)
   - Launch date

### 3. Access Admin Panel
   - Manage waitlist entries
   - Create email campaigns
   - View analytics
   - Build custom landing pages

---

## 🛠️ Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Vite) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `node test-supabase.js` | Test database connection |

---

## 🗄️ Database Info

**Supabase Project:** cydyyovmzqpbuhvnjjva
**Dashboard:** https://app.supabase.com/project/cydyyovmzqpbuhvnjjva

### Tables Created (14):
- `organizations` - Multi-tenant orgs
- `organization_members` - Team members
- `waitlist_entries` - User waitlist data
- `email_campaigns` - Email automation
- `email_templates` - Email templates
- `email_logs` - Email tracking
- `smtp_settings` - Email config
- `reward_tiers` - Gamification
- `user_rewards` - Earned rewards
- `milestones` - Achievements
- `analytics_events` - Event tracking
- `user_tags` - Segmentation
- `landing_page_templates` - Custom pages
- `landing_page_sections` - Page sections

---

## 🔐 Authentication

Supabase Auth sudah dikonfigurasi dengan:
- Email/Password login
- Magic link email
- Row Level Security (RLS) enabled
- Secure multi-tenant isolation

---

## 📊 Features Available

✅ **Viral Waitlist System**
- Unique referral codes
- Position tracking
- Leaderboard

✅ **Email Campaigns**
- Campaign scheduler
- Custom templates
- Segmentation
- Analytics & tracking

✅ **Landing Page Builder**
- Drag & drop sections
- Custom branding
- Dark mode support
- Mobile responsive

✅ **Analytics Dashboard**
- Signup metrics
- Referral tracking
- UTM parameters
- Device & browser stats

✅ **Gamification**
- Reward tiers
- Milestones
- Badges
- Social sharing

✅ **Multi-tenant Architecture**
- Organization management
- Team members
- Custom domains (config)
- Isolated data per org

---

## 🐛 Troubleshooting

### Error: "Table does not exist"
👉 Anda belum run database migration. Lihat Langkah 1.

### Error: "Invalid Supabase credentials"
👉 Check file `.env` - pastikan URL dan ANON_KEY benar

### Error: "Module not found"
👉 Run `npm install` untuk install dependencies

### Port 5173 already in use
👉 Tutup aplikasi lain yang menggunakan port tersebut, atau ubah port di `vite.config.ts`

---

## 📞 Support

- Documentation: `README.md`
- Database Setup: `DATABASE_SETUP.md`
- Migration Script: `run-migration.js`
- Connection Test: `test-supabase.js`

---

## 🎯 Next Steps After Setup

1. ✅ Setup database (Langkah 1)
2. ✅ Test connection
3. ✅ Start dev server
4. Create your first organization
5. Customize landing page
6. Add waitlist entries
7. Create email campaign
8. View analytics

---

**Happy Coding! 🚀**

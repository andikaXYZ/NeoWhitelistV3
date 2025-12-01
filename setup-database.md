# 🗄️ Setup Database Supabase

## Koneksi Berhasil! ✅

Koneksi ke Supabase sudah berhasil, sekarang kita perlu membuat tabel-tabel database.

## Opsi 1: Menggunakan Supabase SQL Editor (RECOMMENDED) 🎯

1. **Buka Supabase Dashboard:**
   https://app.supabase.com/project/cydyyovmzqpbuhvnjjva

2. **Klik "SQL Editor" di sidebar kiri**

3. **Buat New Query**

4. **Copy isi file `db.sql` dan paste ke SQL Editor**

5. **Klik "Run" (Ctrl+Enter)**

6. **Tunggu sampai selesai** - akan membuat:
   - 14 tables
   - Indexes
   - Functions
   - RLS policies
   - Triggers

---

## Opsi 2: Menggunakan PostgreSQL CLI (psql)

Jika sudah install psql:

```bash
# Set password as environment variable (Windows)
set PGPASSWORD=polos123A#@

# Run the SQL file
psql -h db.cydyyovmzqpbuhvnjjva.supabase.co -p 5432 -U postgres -d postgres -f db.sql

# Unset password
set PGPASSWORD=
```

---

## Opsi 3: Jalankan Migrations Satu Per Satu

Jalankan file-file di folder `supabase/migrations/` secara berurutan:

1. 20251123170443_create_waitlist_tables.sql
2. 20251124094048_fix_security_issues.sql
3. 20251124100038_create_smtp_settings_table.sql
4. 20251124102057_add_advanced_email_features.sql
5. 20251124102245_add_milestone_rewards_system.sql
6. 20251124103143_create_multi_tenant_architecture.sql
7. 20251124105836_add_link_clicks_tracking.sql
8. 20251124111258_create_landing_page_builder_tables.sql
9. 20251124140202_fix_performance_and_security_issues_v2.sql
10. 20251125105058_cleanup_unused_indexes_and_fix_policies.sql
11. 20251125105442_add_foreign_key_indexes_and_fix_function.sql
12. 20251125105607_remove_unused_indexes_and_fix_search_path.sql

---

## ✅ Verifikasi Setup

Setelah menjalankan SQL, test lagi dengan:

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

## Database Info

**Host:** db.cydyyovmzqpbuhvnjjva.supabase.co
**Port:** 5432
**Database:** postgres
**User:** postgres
**Password:** polos123A#@

**Supabase URL:** https://cydyyovmzqpbuhvnjjva.supabase.co
**Project ID:** cydyyovmzqpbuhvnjjva

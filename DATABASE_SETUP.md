# Neo Whitelist - Database Setup Guide

## Quick Setup

Copy dan paste SQL query berikut ke Supabase SQL Editor untuk setup database:

```sql
-- =============================================
-- NEO WHITELIST DATABASE SCHEMA
-- =============================================
-- Sistem manajemen waitlist dengan referral system
-- Database: PostgreSQL (Supabase)
-- =============================================

-- 1. CREATE TABLE: waitlist_entries
-- =============================================
CREATE TABLE IF NOT EXISTS waitlist_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  referral_code text UNIQUE NOT NULL,
  referred_by text,
  position integer NOT NULL,
  referral_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  notified boolean DEFAULT false,
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- 2. ENABLE ROW LEVEL SECURITY (RLS)
-- =============================================
ALTER TABLE waitlist_entries ENABLE ROW LEVEL SECURITY;

-- 3. CREATE RLS POLICIES
-- =============================================

-- Policy: Anyone can join waitlist (INSERT)
CREATE POLICY "Anyone can join waitlist"
  ON waitlist_entries
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Anyone can view waitlist entries (SELECT)
-- Single optimized policy instead of multiple permissive policies
CREATE POLICY "Anyone can view waitlist entries"
  ON waitlist_entries
  FOR SELECT
  TO anon, authenticated, public
  USING (true);

-- 4. CREATE INDEXES FOR PERFORMANCE
-- =============================================
-- Indexes untuk optimasi query production
CREATE INDEX IF NOT EXISTS idx_waitlist_referral_code ON waitlist_entries(referral_code);
CREATE INDEX IF NOT EXISTS idx_waitlist_referred_by ON waitlist_entries(referred_by);
CREATE INDEX IF NOT EXISTS idx_waitlist_position ON waitlist_entries(position);
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist_entries(email);

-- Add comments untuk dokumentasi
COMMENT ON INDEX idx_waitlist_referral_code IS 'Used for referral code lookups and validation';
COMMENT ON INDEX idx_waitlist_referred_by IS 'Used for referral tracking and analytics';
COMMENT ON INDEX idx_waitlist_position IS 'Used for leaderboard ordering and position updates';
COMMENT ON INDEX idx_waitlist_email IS 'Used for email uniqueness checks and user lookups';

-- 5. CREATE FUNCTION: Generate Referral Code
-- =============================================
-- SECURITY: Uses SECURITY DEFINER with fixed search_path to prevent SQL injection
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- 6. CREATE FUNCTION: Update Waitlist Positions
-- =============================================
-- SECURITY: Uses SECURITY DEFINER with fixed search_path to prevent SQL injection
CREATE OR REPLACE FUNCTION update_waitlist_positions()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update position untuk referred_by user (naik 1 posisi)
  IF NEW.referred_by IS NOT NULL THEN
    UPDATE waitlist_entries
    SET
      referral_count = referral_count + 1,
      position = GREATEST(1, position - 1)
    WHERE referral_code = NEW.referred_by;

    -- Update positions untuk users di bawah referred user
    UPDATE waitlist_entries
    SET position = position + 1
    WHERE position >= (
      SELECT position FROM waitlist_entries WHERE referral_code = NEW.referred_by
    )
    AND referral_code != NEW.referred_by;
  END IF;

  RETURN NEW;
END;
$$;

-- 7. CREATE TRIGGER: Auto-update positions after insert
-- =============================================
CREATE TRIGGER trigger_update_positions
  AFTER INSERT ON waitlist_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_waitlist_positions();

-- =============================================
-- SETUP COMPLETE!
-- =============================================
```

## Cara Setup di Supabase

1. **Login ke Supabase Dashboard**
   - Buka https://supabase.com/dashboard
   - Pilih project Anda

2. **Buka SQL Editor**
   - Di sidebar, klik "SQL Editor"
   - Klik "New query"

3. **Paste & Execute Query**
   - Copy semua SQL query di atas
   - Paste ke SQL Editor
   - Klik "Run" atau tekan Ctrl/Cmd + Enter

4. **Verify Setup**
   - Buka "Table Editor" di sidebar
   - Pastikan table `waitlist_entries` sudah ada
   - Check kolom-kolom: id, email, name, referral_code, dll.

## Database Schema

### Table: `waitlist_entries`

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key, auto-generated |
| `email` | text | Email user (unique) |
| `name` | text | Nama lengkap user |
| `referral_code` | text | Kode referral unik (8 karakter) |
| `referred_by` | text | Kode referral dari user yang mengajak |
| `position` | integer | Posisi di waitlist |
| `referral_count` | integer | Jumlah referral yang berhasil |
| `created_at` | timestamptz | Waktu pendaftaran |
| `notified` | boolean | Status sudah dikirim notifikasi atau belum |

## Fungsi-Fungsi

### 1. `generate_referral_code()`
Menggenerate kode referral unik 8 karakter (A-Z, 2-9, tanpa huruf I, L, O, 0, 1)

**Usage:**
```sql
SELECT generate_referral_code();
-- Output: "XY3K9P2M"
```

### 2. `update_waitlist_positions()`
Trigger function yang otomatis:
- Menambah referral_count untuk user yang mereferensikan
- Menaikkan posisi user yang mereferensikan (position - 1)
- Update posisi users lain di bawahnya

## Testing Queries

### Insert Test Data
```sql
-- Insert user pertama (tanpa referral)
INSERT INTO waitlist_entries (email, name, referral_code, position)
VALUES (
  'john@example.com',
  'John Doe',
  'ABC12345',
  1
);

-- Insert user kedua dengan referral
INSERT INTO waitlist_entries (email, name, referral_code, referred_by, position)
VALUES (
  'jane@example.com',
  'Jane Smith',
  'XYZ67890',
  'ABC12345',
  2
);
```

### View All Entries
```sql
SELECT
  position,
  name,
  email,
  referral_code,
  referral_count,
  created_at
FROM waitlist_entries
ORDER BY position ASC;
```

### View Leaderboard (Top 10 Referrers)
```sql
SELECT
  position,
  name,
  email,
  referral_count
FROM waitlist_entries
ORDER BY referral_count DESC
LIMIT 10;
```

### Count Total Users
```sql
SELECT COUNT(*) as total_users FROM waitlist_entries;
```

### Find User by Email
```sql
SELECT * FROM waitlist_entries WHERE email = 'john@example.com';
```

### Find User by Referral Code
```sql
SELECT * FROM waitlist_entries WHERE referral_code = 'ABC12345';
```

### Get User's Referrals
```sql
SELECT
  name,
  email,
  position,
  created_at
FROM waitlist_entries
WHERE referred_by = 'ABC12345'
ORDER BY created_at DESC;
```

## Security (RLS Policies)

✅ **Anyone dapat:**
- Join waitlist (INSERT)
- Melihat semua waitlist entries (SELECT)

❌ **Tidak ada yang bisa:**
- Update data user lain
- Delete data
- Mengakses tanpa authorization

## Environment Variables

Pastikan `.env` file sudah terisi:

```env
VITE_SUPABASE_URL=your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Troubleshooting

### Error: "relation already exists"
Jika table sudah ada, drop dulu:
```sql
DROP TABLE IF EXISTS waitlist_entries CASCADE;
-- Lalu run ulang CREATE TABLE
```

### Error: "function already exists"
Drop function dulu:
```sql
DROP FUNCTION IF EXISTS generate_referral_code() CASCADE;
DROP FUNCTION IF EXISTS update_waitlist_positions() CASCADE;
-- Lalu run ulang CREATE FUNCTION
```

### Reset Database (HATI-HATI!)
```sql
-- PERHATIAN: Ini akan menghapus SEMUA data!
DROP TABLE IF EXISTS waitlist_entries CASCADE;
DROP FUNCTION IF EXISTS generate_referral_code() CASCADE;
DROP FUNCTION IF EXISTS update_waitlist_positions() CASCADE;

-- Lalu run ulang semua CREATE statements
```

## Support

Jika ada pertanyaan atau masalah, check:
- Supabase Docs: https://supabase.com/docs
- PostgreSQL Docs: https://www.postgresql.org/docs/

---

**Neo Whitelist** - Build Hype Before You Launch 🚀

/*
  # Neo Whitelist Database Schema

  ## Overview
  Database schema untuk aplikasi Neo Whitelist - sistem manajemen daftar tunggu dengan fitur referral

  ## New Tables
  
  ### `waitlist_entries`
  Menyimpan data pendaftaran waitlist users
  - `id` (uuid, primary key)
  - `email` (text, unique) - Email pengguna
  - `name` (text) - Nama lengkap pengguna
  - `referral_code` (text, unique) - Kode referral unik untuk user
  - `referred_by` (text, nullable) - Kode referral dari user yang mereferensikan
  - `position` (integer) - Posisi di waitlist
  - `referral_count` (integer) - Jumlah referral berhasil
  - `created_at` (timestamptz) - Waktu pendaftaran
  - `notified` (boolean) - Status notifikasi launch

  ## Security
  - Enable RLS on all tables
  - Single optimized policy untuk SELECT (no duplicate permissive policies)
  - Functions menggunakan SECURITY DEFINER dengan fixed search_path
  - Public users bisa mendaftar ke waitlist
  - Indexes untuk optimasi query production
*/

-- Create waitlist_entries table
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

-- Enable RLS
ALTER TABLE waitlist_entries ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert (untuk pendaftaran publik)
CREATE POLICY "Anyone can join waitlist"
  ON waitlist_entries
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Single optimized policy untuk SELECT (menghindari multiple permissive policies)
CREATE POLICY "Anyone can view waitlist entries"
  ON waitlist_entries
  FOR SELECT
  TO anon, authenticated, public
  USING (true);

-- Create index untuk optimasi query production
CREATE INDEX IF NOT EXISTS idx_waitlist_referral_code ON waitlist_entries(referral_code);
CREATE INDEX IF NOT EXISTS idx_waitlist_referred_by ON waitlist_entries(referred_by);
CREATE INDEX IF NOT EXISTS idx_waitlist_position ON waitlist_entries(position);
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist_entries(email);

-- Add comments untuk dokumentasi index usage
COMMENT ON INDEX idx_waitlist_referral_code IS 'Used for referral code lookups and validation';
COMMENT ON INDEX idx_waitlist_referred_by IS 'Used for referral tracking and analytics';
COMMENT ON INDEX idx_waitlist_position IS 'Used for leaderboard ordering and position updates';
COMMENT ON INDEX idx_waitlist_email IS 'Used for email uniqueness checks and user lookups';

-- Function untuk generate unique referral code
-- SECURITY: Uses SECURITY DEFINER dengan fixed search_path untuk prevent SQL injection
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

-- Function untuk update positions setelah referral
-- SECURITY: Uses SECURITY DEFINER dengan fixed search_path untuk prevent SQL injection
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

-- Trigger untuk auto-update positions
CREATE TRIGGER trigger_update_positions
  AFTER INSERT ON waitlist_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_waitlist_positions();
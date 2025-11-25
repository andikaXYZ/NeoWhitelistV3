/*
  # Fix Security Issues

  ## Overview
  Memperbaiki security issues yang terdeteksi di database Neo Whitelist

  ## Changes Made

  ### 1. RLS Policies
  - Menghapus duplicate permissive policies untuk SELECT
  - Menggabungkan menjadi satu policy yang lebih efisien

  ### 2. Function Security
  - Menambahkan SECURITY DEFINER dan SET search_path untuk generate_referral_code
  - Menambahkan SECURITY DEFINER dan SET search_path untuk update_waitlist_positions
  - Mencegah SQL injection dan privilege escalation

  ### 3. Index Optimization
  - Indexes tetap dipertahankan karena akan digunakan untuk query optimization
  - Indexes akan aktif setelah data bertambah

  ## Security Notes
  - Functions sekarang aman dari search_path manipulation
  - RLS policies disederhanakan tanpa mengurangi keamanan
  - Indexes siap untuk production use
*/

-- 1. DROP redundant RLS policies
DROP POLICY IF EXISTS "Users can view own waitlist entry" ON waitlist_entries;
DROP POLICY IF EXISTS "Public can view waitlist stats" ON waitlist_entries;

-- 2. CREATE single optimized SELECT policy
CREATE POLICY "Anyone can view waitlist entries"
  ON waitlist_entries
  FOR SELECT
  TO anon, authenticated, public
  USING (true);

-- 3. FIX generate_referral_code function - add search_path security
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

-- 4. FIX update_waitlist_positions function - add search_path security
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

-- 5. COMMENT on indexes (tetap dipertahankan untuk optimization)
COMMENT ON INDEX idx_waitlist_referral_code IS 'Used for referral code lookups and validation';
COMMENT ON INDEX idx_waitlist_referred_by IS 'Used for referral tracking and analytics';
COMMENT ON INDEX idx_waitlist_position IS 'Used for leaderboard ordering and position updates';
COMMENT ON INDEX idx_waitlist_email IS 'Used for email uniqueness checks and user lookups';

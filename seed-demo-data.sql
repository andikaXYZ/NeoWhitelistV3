-- Seed Demo Data for Hackathon
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/cydyyovmzqpbuhvnjjva/sql

-- Disable RLS temporarily for seeding
ALTER TABLE organizations DISABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events DISABLE ROW LEVEL SECURITY;
ALTER TABLE reward_tiers DISABLE ROW LEVEL SECURITY;

-- Clear existing demo data (optional - comment out if you want to keep existing data)
-- DELETE FROM analytics_events;
-- DELETE FROM waitlist_entries;
-- DELETE FROM organizations WHERE slug IN ('techlaunch-ai', 'fitnesspro', 'cryptovault', 'edulearn', 'foodiehub');

-- Insert Demo Organizations
INSERT INTO organizations (id, name, slug, owner_id, tagline, description, primary_color, secondary_color, launch_date, plan, created_at, updated_at)
VALUES
  (gen_random_uuid(), 'TechLaunch AI', 'techlaunch-ai', (SELECT id FROM auth.users LIMIT 1),
   'Revolutionary AI Platform for Developers',
   'Building the next generation of AI-powered development tools',
   '#3B82F6', '#1E40AF', '2025-03-15T00:00:00', 'pro', NOW(), NOW()),

  (gen_random_uuid(), 'FitnessPro', 'fitnesspro', (SELECT id FROM auth.users LIMIT 1),
   'Your Personal AI Fitness Coach',
   'Transform your body with AI-powered workout plans',
   '#10B981', '#059669', '2025-02-28T00:00:00', 'pro', NOW(), NOW()),

  (gen_random_uuid(), 'CryptoVault', 'cryptovault', (SELECT id FROM auth.users LIMIT 1),
   'Secure Crypto Wallet for Everyone',
   'The most secure and user-friendly crypto wallet',
   '#F59E0B', '#D97706', '2025-04-01T00:00:00', 'enterprise', NOW(), NOW()),

  (gen_random_uuid(), 'EduLearn', 'edulearn', (SELECT id FROM auth.users LIMIT 1),
   'Learn Anything, Anytime',
   'Personalized learning platform powered by AI',
   '#8B5CF6', '#7C3AED', '2025-03-20T00:00:00', 'pro', NOW(), NOW()),

  (gen_random_uuid(), 'FoodieHub', 'foodiehub', (SELECT id FROM auth.users LIMIT 1),
   'Discover Amazing Recipes',
   'AI-powered recipe recommendations based on your taste',
   '#EF4444', '#DC2626', '2025-02-14T00:00:00', 'free', NOW(), NOW())
ON CONFLICT (slug) DO NOTHING;

-- Function to generate sample waitlist entries
DO $$
DECLARE
  org RECORD;
  entry_count INT;
  i INT;
  first_names TEXT[] := ARRAY['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Daniel', 'Jessica', 'Robert', 'Lisa', 'William', 'Amanda', 'James', 'Jennifer', 'Richard', 'Michelle', 'Thomas', 'Karen', 'Christopher', 'Nancy'];
  last_names TEXT[] := ARRAY['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
  domains TEXT[] := ARRAY['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];
  v_first_name TEXT;
  v_last_name TEXT;
  v_email TEXT;
  v_ref_code TEXT;
  v_prev_code TEXT;
BEGIN
  FOR org IN SELECT * FROM organizations WHERE slug IN ('techlaunch-ai', 'fitnesspro', 'cryptovault', 'edulearn', 'foodiehub')
  LOOP
    entry_count := 60 + FLOOR(RANDOM() * 40)::INT; -- 60-100 entries per org
    v_prev_code := NULL;

    RAISE NOTICE 'Creating % entries for %', entry_count, org.name;

    FOR i IN 1..entry_count LOOP
      v_first_name := first_names[1 + FLOOR(RANDOM() * ARRAY_LENGTH(first_names, 1))::INT];
      v_last_name := last_names[1 + FLOOR(RANDOM() * ARRAY_LENGTH(last_names, 1))::INT];
      v_email := LOWER(v_first_name || '.' || v_last_name || FLOOR(RANDOM() * 99)::TEXT || '@' || domains[1 + FLOOR(RANDOM() * ARRAY_LENGTH(domains, 1))::INT]);
      v_ref_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));

      INSERT INTO waitlist_entries (
        id, name, email, referral_code, referred_by, position, referral_count,
        organization_id, created_at, notified
      )
      VALUES (
        gen_random_uuid(),
        v_first_name || ' ' || v_last_name,
        v_email,
        v_ref_code,
        CASE WHEN i > 5 AND RANDOM() > 0.5 THEN v_prev_code ELSE NULL END,
        i,
        0,
        org.id,
        NOW() - (FLOOR(RANDOM() * 30)::INT || ' days')::INTERVAL,
        FALSE
      )
      ON CONFLICT (email) DO NOTHING;

      v_prev_code := v_ref_code;
    END LOOP;
  END LOOP;
END $$;

-- Create Analytics Events
DO $$
DECLARE
  org RECORD;
  event_count INT;
  i INT;
  sources TEXT[] := ARRAY['google', 'facebook', 'twitter', 'linkedin', 'instagram', 'reddit', 'producthunt'];
  devices TEXT[] := ARRAY['desktop', 'mobile', 'tablet'];
  browsers TEXT[] := ARRAY['Chrome', 'Firefox', 'Safari', 'Edge'];
  countries TEXT[] := ARRAY['US', 'UK', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'IN', 'SG'];
BEGIN
  FOR org IN SELECT * FROM organizations WHERE slug IN ('techlaunch-ai', 'fitnesspro', 'cryptovault', 'edulearn', 'foodiehub')
  LOOP
    event_count := 80 + FLOOR(RANDOM() * 70)::INT; -- 80-150 events per org

    RAISE NOTICE 'Creating % analytics events for %', event_count, org.name;

    FOR i IN 1..event_count LOOP
      INSERT INTO analytics_events (
        id, event_type, organization_id, utm_source, utm_medium, utm_campaign,
        device, browser, country, referrer, created_at
      )
      VALUES (
        gen_random_uuid(),
        CASE
          WHEN RANDOM() < 0.6 THEN 'page_view'
          WHEN RANDOM() < 0.8 THEN 'signup'
          ELSE 'referral_click'
        END,
        org.id,
        CASE WHEN RANDOM() > 0.3 THEN sources[1 + FLOOR(RANDOM() * ARRAY_LENGTH(sources, 1))::INT] ELSE NULL END,
        CASE WHEN RANDOM() > 0.5 THEN 'cpc' ELSE 'organic' END,
        CASE WHEN RANDOM() > 0.6 THEN 'launch' ELSE NULL END,
        devices[1 + FLOOR(RANDOM() * ARRAY_LENGTH(devices, 1))::INT],
        browsers[1 + FLOOR(RANDOM() * ARRAY_LENGTH(browsers, 1))::INT],
        countries[1 + FLOOR(RANDOM() * ARRAY_LENGTH(countries, 1))::INT],
        CASE WHEN RANDOM() > 0.5 THEN 'google.com' ELSE 'direct' END,
        NOW() - (FLOOR(RANDOM() * 30)::INT || ' days')::INTERVAL
      );
    END LOOP;
  END LOOP;
END $$;

-- Insert Reward Tiers
INSERT INTO reward_tiers (id, name, referrals_required, reward_description, badge_color, icon, position, active, created_at)
VALUES
  (gen_random_uuid(), 'Early Bird', 1, 'Exclusive early access + 10% lifetime discount', '#3B82F6', 'star', 1, TRUE, NOW()),
  (gen_random_uuid(), 'Super Fan', 5, '20% lifetime discount + Premium features free for 3 months', '#8B5CF6', 'crown', 2, TRUE, NOW()),
  (gen_random_uuid(), 'Ambassador', 10, 'Free Premium account for 1 year + Exclusive swag', '#F59E0B', 'award', 3, TRUE, NOW()),
  (gen_random_uuid(), 'Legend', 25, 'Free lifetime Premium + VIP support + Co-founder recognition', '#EF4444', 'zap', 4, TRUE, NOW())
ON CONFLICT DO NOTHING;

-- Re-enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_tiers ENABLE ROW LEVEL SECURITY;

-- Summary
SELECT
  'Organizations' as table_name,
  COUNT(*)::TEXT as count
FROM organizations
WHERE slug IN ('techlaunch-ai', 'fitnesspro', 'cryptovault', 'edulearn', 'foodiehub')
UNION ALL
SELECT
  'Waitlist Entries',
  COUNT(*)::TEXT
FROM waitlist_entries
UNION ALL
SELECT
  'Analytics Events',
  COUNT(*)::TEXT
FROM analytics_events
UNION ALL
SELECT
  'Reward Tiers',
  COUNT(*)::TEXT
FROM reward_tiers;

-- Show demo URLs
SELECT
  '🌐 Demo URL: http://localhost:5173/' || slug as info,
  name,
  (SELECT COUNT(*) FROM waitlist_entries WHERE organization_id = organizations.id)::TEXT || ' signups' as stats
FROM organizations
WHERE slug IN ('techlaunch-ai', 'fitnesspro', 'cryptovault', 'edulearn', 'foodiehub')
ORDER BY name;

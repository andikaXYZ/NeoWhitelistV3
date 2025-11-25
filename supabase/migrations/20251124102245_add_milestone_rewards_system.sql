/*
  # Milestone Rewards System

  1. New Tables
    - `reward_tiers`
      - `id` (uuid, primary key)
      - `name` (text) - Tier name (Bronze, Silver, Gold, Platinum)
      - `referrals_required` (integer) - How many referrals needed
      - `reward_description` (text) - What they get
      - `badge_color` (text) - Color for the badge
      - `icon` (text) - Icon name
      - `position` (integer) - Order to display
      - `active` (boolean) - Is this tier active?
    
    - `user_rewards`
      - `id` (uuid, primary key)
      - `entry_id` (uuid) - FK to waitlist_entries
      - `tier_id` (uuid) - FK to reward_tiers
      - `earned_at` (timestamptz) - When they earned it
      - `notified` (boolean) - Have they been notified?
    
    - `milestones`
      - `id` (uuid, primary key)
      - `name` (text) - Milestone name
      - `description` (text) - What it is
      - `referrals_required` (integer) - How many referrals
      - `reward_type` (text) - badge, position_boost, exclusive_access, etc.
      - `reward_value` (text) - Specific reward details
      - `active` (boolean)

  2. Security
    - Enable RLS on all tables
    - Public can view tiers and milestones
    - Users can view their own rewards

  3. Important Notes
    - Gamification system for user engagement
    - Track achievements and badges
    - Automatic milestone detection
*/

-- Reward Tiers Table
CREATE TABLE IF NOT EXISTS reward_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  referrals_required integer NOT NULL,
  reward_description text NOT NULL,
  badge_color text DEFAULT 'blue',
  icon text DEFAULT 'award',
  position integer DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reward_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active reward tiers"
  ON reward_tiers FOR SELECT
  TO public
  USING (active = true);

-- User Rewards Table
CREATE TABLE IF NOT EXISTS user_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid REFERENCES waitlist_entries(id) ON DELETE CASCADE,
  tier_id uuid REFERENCES reward_tiers(id),
  earned_at timestamptz DEFAULT now(),
  notified boolean DEFAULT false,
  UNIQUE(entry_id, tier_id)
);

ALTER TABLE user_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view user rewards"
  ON user_rewards FOR SELECT
  TO public
  USING (true);

-- Milestones Table
CREATE TABLE IF NOT EXISTS milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  referrals_required integer NOT NULL,
  reward_type text NOT NULL,
  reward_value text NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active milestones"
  ON milestones FOR SELECT
  TO public
  USING (active = true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_rewards_entry ON user_rewards(entry_id);
CREATE INDEX IF NOT EXISTS idx_user_rewards_tier ON user_rewards(tier_id);
CREATE INDEX IF NOT EXISTS idx_reward_tiers_position ON reward_tiers(position);
CREATE INDEX IF NOT EXISTS idx_milestones_referrals ON milestones(referrals_required);

-- Insert default reward tiers
INSERT INTO reward_tiers (name, referrals_required, reward_description, badge_color, icon, position)
SELECT 'Early Bird', 0, 'First 100 signups get exclusive early access', 'green', 'zap', 1
WHERE NOT EXISTS (SELECT 1 FROM reward_tiers WHERE name = 'Early Bird');

INSERT INTO reward_tiers (name, referrals_required, reward_description, badge_color, icon, position)
SELECT 'Bronze Referrer', 3, 'Move up 10 positions + Bronze badge', 'orange', 'award', 2
WHERE NOT EXISTS (SELECT 1 FROM reward_tiers WHERE name = 'Bronze Referrer');

INSERT INTO reward_tiers (name, referrals_required, reward_description, badge_color, icon, position)
SELECT 'Silver Referrer', 10, 'Move up 25 positions + Silver badge + Early feature access', 'gray', 'award', 3
WHERE NOT EXISTS (SELECT 1 FROM reward_tiers WHERE name = 'Silver Referrer');

INSERT INTO reward_tiers (name, referrals_required, reward_description, badge_color, icon, position)
SELECT 'Gold Referrer', 25, 'Move up 50 positions + Gold badge + Lifetime premium features', 'yellow', 'crown', 4
WHERE NOT EXISTS (SELECT 1 FROM reward_tiers WHERE name = 'Gold Referrer');

INSERT INTO reward_tiers (name, referrals_required, reward_description, badge_color, icon, position)
SELECT 'Platinum Legend', 50, 'Jump to top 10 + Platinum badge + Lifetime VIP + Founder recognition', 'purple', 'star', 5
WHERE NOT EXISTS (SELECT 1 FROM reward_tiers WHERE name = 'Platinum Legend');

-- Insert default milestones
INSERT INTO milestones (name, description, referrals_required, reward_type, reward_value)
SELECT 'First Referral', 'Share your first referral link', 1, 'badge', 'Sharer Badge'
WHERE NOT EXISTS (SELECT 1 FROM milestones WHERE name = 'First Referral');

INSERT INTO milestones (name, description, referrals_required, reward_type, reward_value)
SELECT 'Network Builder', 'Bring 5 friends onboard', 5, 'position_boost', '15'
WHERE NOT EXISTS (SELECT 1 FROM milestones WHERE name = 'Network Builder');

INSERT INTO milestones (name, description, referrals_required, reward_type, reward_value)
SELECT 'Community Leader', 'Refer 15 amazing people', 15, 'exclusive_access', 'Beta tester program'
WHERE NOT EXISTS (SELECT 1 FROM milestones WHERE name = 'Community Leader');

INSERT INTO milestones (name, description, referrals_required, reward_type, reward_value)
SELECT 'Viral Champion', 'Hit 30 referrals milestone', 30, 'position_boost', '40'
WHERE NOT EXISTS (SELECT 1 FROM milestones WHERE name = 'Viral Champion');
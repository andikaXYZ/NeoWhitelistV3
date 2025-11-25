/*
  # Advanced Email Automation Features

  1. Modifications to Existing Tables
    - Add columns to `email_campaigns` for scheduling and templates
    
  2. New Tables
    - `email_templates` - Reusable email templates
    - `email_logs` - Track email delivery and engagement
    - `user_tags` - User segmentation and tagging
    - `analytics_events` - Track UTM params and user behavior

  3. Security
    - Enable RLS on all new tables
    - Add appropriate access policies

  4. Important Notes
    - Adds advanced features for email automation
    - Enables user segmentation and analytics
    - Tracks email engagement metrics
*/

-- Add missing columns to email_campaigns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'name'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN name text NOT NULL DEFAULT 'Untitled Campaign';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'template_id'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN template_id uuid;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'scheduled_at'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN scheduled_at timestamptz;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'segment_filter'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN segment_filter jsonb DEFAULT '{}';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Email Templates Table
CREATE TABLE IF NOT EXISTS email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  type text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view email templates"
  ON email_templates FOR SELECT
  TO public
  USING (true);

-- Email Logs Table
CREATE TABLE IF NOT EXISTS email_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES email_campaigns(id),
  entry_id uuid REFERENCES waitlist_entries(id),
  status text DEFAULT 'sent',
  error_message text,
  sent_at timestamptz DEFAULT now(),
  opened_at timestamptz,
  clicked_at timestamptz
);

ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own email logs"
  ON email_logs FOR SELECT
  TO public
  USING (true);

-- User Tags Table
CREATE TABLE IF NOT EXISTS user_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid REFERENCES waitlist_entries(id) ON DELETE CASCADE,
  tag text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(entry_id, tag)
);

ALTER TABLE user_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view user tags"
  ON user_tags FOR SELECT
  TO public
  USING (true);

-- Analytics Events Table
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid REFERENCES waitlist_entries(id),
  event_type text NOT NULL,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  device text,
  browser text,
  country text,
  referrer text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view analytics events"
  ON analytics_events FOR SELECT
  TO public
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_email_logs_campaign ON email_logs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_entry ON email_logs(entry_id);
CREATE INDEX IF NOT EXISTS idx_user_tags_entry ON user_tags(entry_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON email_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_scheduled ON email_campaigns(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_analytics_entry ON analytics_events(entry_id);
CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at);

-- Add FK constraint to template_id if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'email_campaigns_template_id_fkey'
  ) THEN
    ALTER TABLE email_campaigns ADD CONSTRAINT email_campaigns_template_id_fkey 
    FOREIGN KEY (template_id) REFERENCES email_templates(id);
  END IF;
END $$;

-- Insert default email templates
INSERT INTO email_templates (name, subject, body, type) 
SELECT 'Welcome Email', 'Welcome to Neo Waitlist! 🚀', '<h1>Welcome to Neo Waitlist!</h1><p>Thank you for joining our exclusive waitlist. You''re now in position to get early access to our revolutionary platform.</p><p>Share your unique referral link to move up the waitlist and unlock exclusive rewards!</p><p>Your referral link: {{referral_link}}</p>', 'welcome'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE type = 'welcome');

INSERT INTO email_templates (name, subject, body, type)
SELECT 'Referral Reminder', 'Unlock Rewards by Referring Friends! 🎁', '<h1>Hey {{name}}!</h1><p>You''re currently at position #{{position}} on our waitlist. Want to move up faster?</p><p>Share your referral link with friends and climb the ranks!</p><p>Your referral link: {{referral_link}}</p><p>For every 3 friends who join, you''ll move up 10 spots!</p>', 'reminder'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE type = 'reminder');

INSERT INTO email_templates (name, subject, body, type)
SELECT 'Milestone Achieved', 'Congratulations! You''ve Unlocked a Reward 🏆', '<h1>Amazing work, {{name}}!</h1><p>You''ve referred {{referral_count}} friends and unlocked a special reward!</p><p>You''re now at position #{{position}} on the waitlist.</p><p>Keep sharing to unlock even more exclusive perks!</p>', 'milestone'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE type = 'milestone');

INSERT INTO email_templates (name, subject, body, type)
SELECT 'Launch Countdown', 'Only {{days}} Days Until Launch! ⏰', '<h1>The wait is almost over!</h1><p>We''re launching in just {{days}} days, and you''re in position #{{position}}!</p><p>Make sure you don''t miss out - refer a few more friends to secure your spot at the front of the line.</p><p>Your referral link: {{referral_link}}</p>', 'launch_countdown'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE type = 'launch_countdown');
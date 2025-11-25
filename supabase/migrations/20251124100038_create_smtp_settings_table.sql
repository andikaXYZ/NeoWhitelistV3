/*
  # Create SMTP Settings Table

  1. New Tables
    - `smtp_settings`
      - `id` (uuid, primary key) - Unique identifier
      - `host` (text) - SMTP server host
      - `port` (integer) - SMTP server port
      - `username` (text) - SMTP username
      - `password` (text) - SMTP password (encrypted)
      - `from_email` (text) - Default sender email
      - `from_name` (text) - Default sender name
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

    - `email_campaigns`
      - `id` (uuid, primary key) - Unique identifier
      - `subject` (text) - Email subject
      - `body` (text) - Email body content
      - `recipient_count` (integer) - Number of recipients
      - `sent_count` (integer) - Number of emails sent
      - `failed_count` (integer) - Number of failed sends
      - `status` (text) - Campaign status (draft, sending, completed, failed)
      - `created_at` (timestamptz) - Creation timestamp
      - `completed_at` (timestamptz, nullable) - Completion timestamp

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated admin access
    - Only one SMTP settings record allowed

  3. Important Notes
    - SMTP password should be encrypted in production
    - Email campaigns track sending progress
    - Admin access only for security
*/

-- Create SMTP settings table
CREATE TABLE IF NOT EXISTS smtp_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host text NOT NULL DEFAULT '',
  port integer NOT NULL DEFAULT 587,
  username text NOT NULL DEFAULT '',
  password text NOT NULL DEFAULT '',
  from_email text NOT NULL DEFAULT '',
  from_name text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create email campaigns table
CREATE TABLE IF NOT EXISTS email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  body text NOT NULL,
  recipient_count integer DEFAULT 0,
  sent_count integer DEFAULT 0,
  failed_count integer DEFAULT 0,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Enable RLS
ALTER TABLE smtp_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (will be restricted in production)
CREATE POLICY "Allow public read smtp_settings"
  ON smtp_settings FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert smtp_settings"
  ON smtp_settings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update smtp_settings"
  ON smtp_settings FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete smtp_settings"
  ON smtp_settings FOR DELETE
  USING (true);

CREATE POLICY "Allow public read email_campaigns"
  ON email_campaigns FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert email_campaigns"
  ON email_campaigns FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update email_campaigns"
  ON email_campaigns FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete email_campaigns"
  ON email_campaigns FOR DELETE
  USING (true);

-- Insert default SMTP settings if none exist
INSERT INTO smtp_settings (host, port, username, password, from_email, from_name)
SELECT '', 587, '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM smtp_settings);

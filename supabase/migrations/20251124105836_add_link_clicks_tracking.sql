/*
  # Add Link Clicks Tracking

  1. Changes
    - Add `link_clicks` column to `organizations` table to track how many times the landing page link is clicked
    
  2. Notes
    - Default value is 0
    - This allows admins to see engagement metrics
*/

-- Add link_clicks column to organizations table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'organizations' AND column_name = 'link_clicks'
  ) THEN
    ALTER TABLE organizations ADD COLUMN link_clicks integer DEFAULT 0 NOT NULL;
  END IF;
END $$;

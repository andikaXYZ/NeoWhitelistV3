-- Fix infinite recursion in organization_members RLS policy
-- The issue: policy queries organization_members table from within itself

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can view their organization memberships" ON organization_members;

-- Create simplified policy without self-reference
CREATE POLICY "Users can view their organization memberships"
  ON organization_members
  FOR SELECT
  TO authenticated
  USING (
    -- Users can view their own memberships without checking other memberships
    user_id = (select auth.uid())
  );

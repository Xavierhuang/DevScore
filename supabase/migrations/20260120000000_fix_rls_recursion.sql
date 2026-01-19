-- Fix infinite recursion in RLS policies
-- The issue: The "Investors can view shared projects" policy checks project_shares,
-- which in turn checks projects, creating a circular dependency

-- Solution: Use a security definer function to bypass RLS when checking project_shares

-- Create a function to check if user has access via shares (bypasses RLS)
CREATE OR REPLACE FUNCTION public.user_has_shared_access(project_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.project_shares 
    WHERE project_id = project_uuid 
    AND shared_with = auth.uid()
  );
END;
$$;

-- Drop the problematic policy
DROP POLICY IF EXISTS "Investors can view shared projects" ON public.projects;

-- Recreate it using the function to avoid recursion
CREATE POLICY "Investors can view shared projects" ON public.projects 
  FOR SELECT 
  USING (
    -- User is not the owner, but check if they have shared access
    auth.uid() != user_id 
    AND public.user_has_shared_access(id)
  );

-- Ensure INSERT policy is correct (should already be fine, but being explicit)
DROP POLICY IF EXISTS "Users can insert their own projects" ON public.projects;
CREATE POLICY "Users can insert their own projects" ON public.projects 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Also fix project_shares policies to avoid recursion
-- Create function to check project ownership (bypasses RLS)
CREATE OR REPLACE FUNCTION public.user_owns_project(project_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.projects 
    WHERE id = project_uuid 
    AND user_id = auth.uid()
  );
END;
$$;

-- Drop and recreate project_shares policies to use the function
DROP POLICY IF EXISTS "Project owners can manage shares" ON public.project_shares;
CREATE POLICY "Project owners can manage shares" ON public.project_shares 
  FOR ALL 
  USING (public.user_owns_project(project_id));

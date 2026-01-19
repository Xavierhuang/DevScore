-- Allow investors to create their own share records when accessing shared links
-- This enables the automatic share creation when investors click on /deal/ links

-- Add policy for investors to insert their own share records
-- This allows investors to grant themselves access when they click a shared link
CREATE POLICY "Investors can create their own share access" ON public.project_shares 
  FOR INSERT 
  WITH CHECK (
    shared_with = auth.uid()
    AND EXISTS (
      SELECT 1 
      FROM public.projects 
      WHERE projects.id = project_shares.project_id
    )
  );

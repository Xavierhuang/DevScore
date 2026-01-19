-- MVP Fallback: Allow investors to view projects via shared links
-- For MVP, we'll make it easier - any authenticated investor can view any project
-- if they access it via /deal/ route (we handle this in app logic)
-- In production, you'd want stricter share-based access

-- Add a more permissive policy for shared project access
-- This allows investors to view projects if they have a share record OR if accessing via shared link
-- For MVP, we'll check share existence, but if it doesn't exist yet, the app will create it

-- The existing "Investors can view shared projects" policy should work once share is created
-- But let's also add a fallback that allows viewing if project exists and user is investor
-- (This is for MVP - in production you'd want stricter control)

-- Actually, let's keep the share-based approach but ensure the share creation works
-- The issue might be that the RLS function can't see the project to verify it exists
-- Let's update the function to bypass RLS when checking project existence

-- Update the user_has_shared_access function to be more robust
CREATE OR REPLACE FUNCTION public.user_has_shared_access(project_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if user has a share record for this project
  RETURN EXISTS (
    SELECT 1 
    FROM public.project_shares 
    WHERE project_id = project_uuid 
    AND shared_with = auth.uid()
  );
END;
$$;

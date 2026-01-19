-- Combined Migration: Complete Database Setup
-- Run this entire file in Supabase SQL Editor to set up your database
-- This combines both migrations in the correct order

-- ============================================================================
-- MIGRATION 1: Initial Schema Setup
-- ============================================================================

-- Create profiles table for additional user information
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  user_type TEXT NOT NULL DEFAULT 'developer' CHECK (user_type IN ('developer', 'investor')),
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  total_cost NUMERIC,
  unit_count INTEGER,
  status TEXT DEFAULT 'Draft',
  
  -- Scores (0-5 each)
  pre_construction_score NUMERIC(3,2) DEFAULT 0,
  exit_strategy_score NUMERIC(3,2) DEFAULT 0,
  developer_score NUMERIC(3,2) DEFAULT 0,
  total_score NUMERIC(4,2) DEFAULT 0,
  
  -- Developer info
  developer_name TEXT,
  prior_projects INTEGER DEFAULT 0,
  budget_performance TEXT,
  gc_name TEXT,
  gc_status TEXT,
  
  -- Extracted data
  hard_costs NUMERIC,
  soft_costs NUMERIC,
  land_cost NUMERIC,
  contingency_pct NUMERIC(4,2),
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Projects policies
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
CREATE POLICY "Users can view their own projects" ON public.projects FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own projects" ON public.projects;
CREATE POLICY "Users can insert their own projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
CREATE POLICY "Users can update their own projects" ON public.projects FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;
CREATE POLICY "Users can delete their own projects" ON public.projects FOR DELETE USING (auth.uid() = user_id);

-- Documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_url TEXT,
  file_type TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Documents policies (will be updated in migration 2 to avoid recursion)
DROP POLICY IF EXISTS "Users can view documents of their projects" ON public.documents;
CREATE POLICY "Users can view documents of their projects" ON public.documents 
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = documents.project_id AND projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert documents to their projects" ON public.documents;
CREATE POLICY "Users can insert documents to their projects" ON public.documents 
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = documents.project_id AND projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can delete documents of their projects" ON public.documents;
CREATE POLICY "Users can delete documents of their projects" ON public.documents 
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = documents.project_id AND projects.user_id = auth.uid()));

-- Project shares table for investor access
CREATE TABLE IF NOT EXISTS public.project_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  shared_with UUID REFERENCES auth.users(id),
  shared_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on project_shares
ALTER TABLE public.project_shares ENABLE ROW LEVEL SECURITY;

-- Project shares policies (will be updated in migration 2)
DROP POLICY IF EXISTS "Project owners can manage shares" ON public.project_shares;
CREATE POLICY "Project owners can manage shares" ON public.project_shares 
  FOR ALL USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = project_shares.project_id AND projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "Shared users can view shares" ON public.project_shares;
CREATE POLICY "Shared users can view shares" ON public.project_shares 
  FOR SELECT USING (shared_with = auth.uid());

-- Recommendations table
CREATE TABLE IF NOT EXISTS public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  recommendation TEXT NOT NULL,
  impact_points NUMERIC(3,2),
  priority INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on recommendations
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- Recommendations policies
DROP POLICY IF EXISTS "Users can view recommendations of their projects" ON public.recommendations;
CREATE POLICY "Users can view recommendations of their projects" ON public.recommendations 
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = recommendations.project_id AND projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert recommendations" ON public.recommendations;
CREATE POLICY "Users can insert recommendations" ON public.recommendations 
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = recommendations.project_id AND projects.user_id = auth.uid()));

-- Create storage bucket for project documents (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('project-documents', 'project-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Anyone can view project documents" ON storage.objects;
CREATE POLICY "Anyone can view project documents" ON storage.objects 
  FOR SELECT USING (bucket_id = 'project-documents');

DROP POLICY IF EXISTS "Authenticated users can upload documents" ON storage.objects;
CREATE POLICY "Authenticated users can upload documents" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'project-documents' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete their own documents" ON storage.objects;
CREATE POLICY "Users can delete their own documents" ON storage.objects 
  FOR DELETE USING (bucket_id = 'project-documents' AND auth.role() = 'authenticated');

-- Updated at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON public.profiles 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_projects_updated_at ON public.projects;
CREATE TRIGGER update_projects_updated_at 
  BEFORE UPDATE ON public.projects 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- MIGRATION 2: Fix RLS Recursion Issues
-- ============================================================================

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

-- Drop and recreate investor policy to avoid recursion
DROP POLICY IF EXISTS "Investors can view shared projects" ON public.projects;
CREATE POLICY "Investors can view shared projects" ON public.projects 
  FOR SELECT 
  USING (
    auth.uid() != user_id 
    AND public.user_has_shared_access(id)
  );

-- Update project_shares policy to use function
DROP POLICY IF EXISTS "Project owners can manage shares" ON public.project_shares;
CREATE POLICY "Project owners can manage shares" ON public.project_shares 
  FOR ALL 
  USING (public.user_owns_project(project_id));

-- Update documents policies to use function (prevents recursion)
DROP POLICY IF EXISTS "Users can view documents of their projects" ON public.documents;
CREATE POLICY "Users can view documents of their projects" ON public.documents 
  FOR SELECT USING (public.user_owns_project(project_id));

DROP POLICY IF EXISTS "Users can insert documents to their projects" ON public.documents;
CREATE POLICY "Users can insert documents to their projects" ON public.documents 
  FOR INSERT WITH CHECK (public.user_owns_project(project_id));

DROP POLICY IF EXISTS "Users can delete documents of their projects" ON public.documents;
CREATE POLICY "Users can delete documents of their projects" ON public.documents 
  FOR DELETE USING (public.user_owns_project(project_id));

-- Update recommendations policies to use function
DROP POLICY IF EXISTS "Users can view recommendations of their projects" ON public.recommendations;
CREATE POLICY "Users can view recommendations of their projects" ON public.recommendations 
  FOR SELECT USING (public.user_owns_project(project_id));

DROP POLICY IF EXISTS "Users can insert recommendations" ON public.recommendations;
CREATE POLICY "Users can insert recommendations" ON public.recommendations 
  FOR INSERT WITH CHECK (public.user_owns_project(project_id));

-- ============================================================================
-- Setup Complete!
-- ============================================================================

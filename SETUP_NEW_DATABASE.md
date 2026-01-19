# Setting Up a New Supabase Database

Since you don't have access to the Lovable-created database, here's how to create your own:

## Step 1: Create New Supabase Project

1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - **Name:** DevScore (or whatever you prefer)
   - **Database Password:** Create a strong password (save this!)
   - **Region:** Choose closest to you
   - **Pricing Plan:** Free tier is fine for development
4. Click **"Create new project"**
5. Wait 2-3 minutes for project to be created

## Step 2: Get Your Project Credentials

Once project is created:

1. Go to **Settings** (gear icon) > **API**
2. Copy these values:
   - **Project URL:** `https://xxxxx.supabase.co`
   - **anon/public key:** `eyJhbGci...` (long JWT token)

3. Go to **Settings** > **Database**
   - Copy **Database Password** (the one you created)
   - Note the **Connection string** format (you'll need this for CLI)

## Step 3: Update Environment Variables

1. Open `.env` file in your project
2. Replace with your new values:
   ```
   VITE_SUPABASE_URL="https://YOUR-PROJECT-ID.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="YOUR-ANON-KEY"
   ```

## Step 4: Apply Database Migrations

You have two options:

### Option A: Via Supabase Dashboard (Easiest)

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **"New query"**
3. Copy and paste the contents of `supabase/migrations/20260119095811_182dca0d-c98d-4d94-9505-7d0afdd9ddef.sql`
4. Click **"Run"**
5. Then copy and paste `supabase/migrations/20260120000000_fix_rls_recursion.sql`
6. Click **"Run"**

### Option B: Via Supabase CLI

1. Login: `npm run supabase:login`
2. Link to your new project: `npm run supabase:link` (use your new project ID)
3. Apply migrations: `npm run supabase:migrate`

## Step 5: Verify Setup

1. Go to **Table Editor** in Supabase Dashboard
2. You should see these tables:
   - `profiles`
   - `projects`
   - `documents`
   - `project_shares`
   - `recommendations`

3. Test the app:
   - Sign up a new user
   - Create a project assessment
   - Generate a score

## What Gets Created

The migrations will create:
- All database tables
- Row Level Security (RLS) policies
- Helper functions for RLS
- Storage bucket for documents
- Triggers for updated_at timestamps
- Auto-profile creation on signup

## Troubleshooting

**If migrations fail:**
- Check SQL Editor for error messages
- Make sure you're running migrations in order
- Verify you have admin access to the project

**If app doesn't connect:**
- Double-check `.env` values match your project
- Restart your dev server after changing `.env`
- Check browser console for connection errors

**If RLS errors occur:**
- Make sure both migrations ran successfully
- The second migration fixes RLS recursion issues

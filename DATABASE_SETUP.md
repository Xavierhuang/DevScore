# Complete Database Setup Guide

## Quick Start: Create Your Own Supabase Database

Since you don't have access to the Lovable-created database, here's how to set up your own:

### Step 1: Create Supabase Account & Project

1. **Sign up/Login:**
   - Go to https://supabase.com
   - Sign up or login with your account

2. **Create New Project:**
   - Click **"New Project"** button
   - Fill in:
     - **Name:** DevScore (or any name)
     - **Database Password:** Create a strong password (SAVE THIS!)
     - **Region:** Choose closest to you
     - **Pricing:** Free tier is fine
   - Click **"Create new project"**
   - Wait 2-3 minutes for setup

### Step 2: Get Your Credentials

Once project is ready:

1. **Go to Settings > API:**
   - Copy **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - Copy **anon public** key (long JWT token starting with `eyJ...`)

2. **Go to Settings > Database:**
   - Note your **Database Password** (you'll need this for CLI)

### Step 3: Update Environment Variables

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file:**
   - Replace `YOUR-PROJECT-ID` with your actual project ID
   - Replace `YOUR-ANON-KEY-HERE` with your anon key
   - The URL should auto-update based on project ID

### Step 4: Apply Database Schema

You need to run TWO migrations in order:

#### Migration 1: Initial Schema
Run the contents of: `supabase/migrations/20260119095811_182dca0d-c98d-4d94-9505-7d0afdd9ddef.sql`

#### Migration 2: RLS Fix
Run the contents of: `supabase/migrations/20260120000000_fix_rls_recursion.sql`

**How to apply:**

**Option A: Via Supabase Dashboard (Easiest)**
1. Go to **SQL Editor** in your Supabase Dashboard
2. Click **"New query"**
3. Copy entire contents of first migration file → Paste → Click **"Run"**
4. Copy entire contents of second migration file → Paste → Click **"Run"**

**Option B: Via CLI**
```bash
# Login to Supabase
npm run supabase:login

# Link to your project (will ask for project ID and database password)
npm run supabase:link

# Apply all migrations
npm run supabase:migrate
```

### Step 5: Verify Setup

1. **Check Tables:**
   - Go to **Table Editor** in Supabase Dashboard
   - You should see: `profiles`, `projects`, `documents`, `project_shares`, `recommendations`

2. **Test the App:**
   - Restart your dev server: `npm run dev`
   - Sign up a new user
   - Go through assessment flow
   - Generate a score

## What Gets Created

The migrations create:
- ✅ All database tables with proper schema
- ✅ Row Level Security (RLS) policies
- ✅ Helper functions to prevent RLS recursion
- ✅ Storage bucket for file uploads
- ✅ Triggers for auto-updating timestamps
- ✅ Auto-profile creation on user signup

## Troubleshooting

**"Project not found" errors:**
- Double-check your `.env` file has correct values
- Restart dev server after changing `.env`

**"Infinite recursion" errors:**
- Make sure you ran BOTH migrations
- The second migration fixes this issue

**"Table doesn't exist" errors:**
- Verify migrations ran successfully
- Check SQL Editor for any error messages

**Can't see tables:**
- Make sure you're looking at the correct project
- Check that migrations completed without errors

## Sharing with Team

Once set up, to share with your team:

1. **Share the `.env` values:**
   - Project URL
   - Anon key
   - (These are safe to share - they're public in frontend code anyway)

2. **Each developer:**
   - Creates their own user account in your app
   - Can only see their own data (RLS enforces this)
   - Uses the same database but data is separated by user_id

3. **For admin access:**
   - Invite team members via Supabase Dashboard > Team Settings
   - They get dashboard access without your password

## Next Steps

After setup:
1. Test creating a project assessment
2. Verify score generation works
3. Test file uploads (if implemented)
4. Share credentials with your team

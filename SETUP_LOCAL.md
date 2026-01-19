# Local Supabase Setup Guide

## Prerequisites
- Supabase CLI installed (already done via npm)
- Access to your Supabase project dashboard

## Step-by-Step Setup

### 1. Login to Supabase CLI
```bash
npm run supabase:login
```
This will:
- Open your browser
- Ask you to authenticate with Supabase
- Save your access token locally

### 2. Link to Your Remote Project
```bash
npm run supabase:link
```
When prompted:
- **Project reference:** `cbeuqfjsqvtifpotdzei` (already configured)
- **Database password:** Get this from Supabase Dashboard > Settings > Database > Database Password

### 3. Apply the Migration
```bash
npm run supabase:migrate
```
This will apply the RLS recursion fix migration to your remote database.

## Alternative: Manual Application

If CLI doesn't work, apply via Supabase Dashboard:

1. Go to: https://supabase.com/dashboard/project/cbeuqfjsqvtifpotdzei
2. Click **SQL Editor** in left sidebar
3. Click **New query**
4. Copy entire contents of: `supabase/migrations/20260120000000_fix_rls_recursion.sql`
5. Paste into SQL Editor
6. Click **Run** (or press Ctrl+Enter)

## Verify It Worked

After applying:
1. Try generating a score in step 4 of the assessment
2. The "infinite recursion" error should be gone
3. Score should be generated and saved successfully

## Troubleshooting

**If login fails:**
- Make sure you're logged into Supabase in your browser
- Try: `npx supabase login --token YOUR_ACCESS_TOKEN`
  - Get token from: https://supabase.com/dashboard/account/tokens

**If link fails:**
- Verify database password is correct
- Check that project ID `cbeuqfjsqvtifpotdzei` is correct

**If migration fails:**
- Check SQL Editor for error messages
- Verify you have admin access to the project

# How to Apply the RLS Recursion Fix Migration

## Quick Method (Recommended)

1. **Login to Supabase CLI:**
   ```bash
   npm run supabase:login
   ```
   This will open your browser to authenticate. Follow the prompts.

2. **Link to your project:**
   ```bash
   npm run supabase:link
   ```
   When prompted, enter your database password (found in Supabase Dashboard > Settings > Database)

3. **Apply the migration:**
   ```bash
   npm run supabase:migrate
   ```

## Alternative: Apply via Supabase Dashboard

If you prefer not to use CLI:

1. Go to https://supabase.com/dashboard
2. Select your project
3. Navigate to **SQL Editor**
4. Click **New query**
5. Copy and paste the contents of `supabase/migrations/20260120000000_fix_rls_recursion.sql`
6. Click **Run**

## What This Migration Does

- Fixes infinite recursion in RLS policies
- Creates helper functions to check project ownership and shared access
- Updates policies to use these functions, breaking the circular dependency
- Allows score generation to work properly

## Verification

After applying, try generating a score in step 4 of the assessment flow. It should work without the "infinite recursion" error.

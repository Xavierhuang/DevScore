# Quick Database Setup

## Your Project Details
- **Project ID:** `scglqrzxhohhrqdyzvik`
- **Project URL:** `https://scglqrzxhohhrqdyzvik.supabase.co`
- **Database Password:** `!ywk*nD9c3_AJ2K`

## Fastest Method: SQL Editor (Recommended)

1. **Open SQL Editor:**
   - Go to: https://supabase.com/dashboard/project/scglqrzxhohhrqdyzvik/sql/new

2. **Copy the migration:**
   - Open file: `supabase/migrations/000_combined_setup.sql`
   - Copy ALL contents (Ctrl+A, Ctrl+C)

3. **Paste and Run:**
   - Paste into SQL Editor
   - Click **"Run"** button
   - Wait for success message

4. **Verify:**
   - Go to **Table Editor**
   - You should see: `profiles`, `projects`, `documents`, `project_shares`, `recommendations`

## Update .env File

Update your `.env` file with:

```env
VITE_SUPABASE_URL="https://scglqrzxhohhrqdyzvik.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR-ANON-KEY"
VITE_SUPABASE_PROJECT_ID="scglqrzxhohhrqdyzvik"
```

**To get your anon key:**
1. Go to: https://supabase.com/dashboard/project/scglqrzxhohhrqdyzvik/settings/api
2. Copy the **"anon public"** key
3. Paste it as `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`

## Alternative: CLI Method

If you want to use CLI (requires login):

1. **Login to Supabase CLI:**
   ```bash
   npx supabase login
   ```
   - This will open a browser for authentication
   - Use your email: jimmynicolee@gmail.com

2. **Link project:**
   ```bash
   npx supabase link --project-ref scglqrzxhohhrqdyzvik
   ```
   - When prompted for database password, enter: `!ywk*nD9c3_AJ2K`

3. **Apply migrations:**
   ```bash
   npx supabase db push
   ```

## Troubleshooting

**If SQL Editor method fails:**
- Check for error messages in the SQL Editor
- Make sure you're in the correct project
- Verify you have admin access

**If CLI method fails:**
- Make sure you're logged in: `npx supabase login`
- Verify project ID is correct
- Check database password is correct

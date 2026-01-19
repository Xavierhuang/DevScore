# Apply Database Migrations

## Your Database is Ready!

I've updated your `.env` file with your new Supabase credentials.

## Next Step: Apply Migrations

You need to apply the database schema. Here's the easiest way:

### Method 1: SQL Editor (Recommended - 2 minutes)

1. **Open SQL Editor:**
   - Go to: https://supabase.com/dashboard/project/scglqrzxhohhrqdyzvik/sql/new

2. **Copy the migration:**
   - Open file: `supabase/migrations/000_combined_setup.sql` in your project
   - Copy ALL contents (Ctrl+A, Ctrl+C)

3. **Paste and Run:**
   - Paste into SQL Editor
   - Click **"Run"** button (or press Ctrl+Enter)
   - Wait for success message

4. **Verify:**
   - Go to **Table Editor** in Supabase Dashboard
   - You should see these tables:
     - ✅ `profiles`
     - ✅ `projects`
     - ✅ `documents`
     - ✅ `project_shares`
     - ✅ `recommendations`

### Method 2: Via CLI (If you prefer)

If you want to use CLI:

```bash
# 1. Login (opens browser)
npx supabase login

# 2. Link project
npx supabase link --project-ref scglqrzxhohhrqdyzvik
# When prompted for password, enter: !ywk*nD9c3_AJ2K

# 3. Apply migrations
npx supabase db push
```

## What Gets Created

The migration creates:
- ✅ All database tables with proper schema
- ✅ Row Level Security (RLS) policies
- ✅ Helper functions to prevent RLS recursion
- ✅ Storage bucket for file uploads
- ✅ Triggers for auto-updating timestamps
- ✅ Auto-profile creation on user signup

## After Migration

Once migrations are applied:

1. **Restart your dev server:**
   ```bash
   npm run dev
   ```

2. **Test the app:**
   - Sign up a new user
   - Create a project assessment
   - Generate a score (Step 4)

3. **Verify in Supabase:**
   - Check Table Editor to see your data
   - Verify RLS policies are active

## Troubleshooting

**If migration fails:**
- Check SQL Editor for error messages
- Make sure you're in the correct project
- Verify you have admin access

**If app doesn't connect:**
- Double-check `.env` file has correct values
- Restart dev server after changing `.env`
- Check browser console for connection errors

---

**Ready? Just apply the migration and you're all set!** 🚀

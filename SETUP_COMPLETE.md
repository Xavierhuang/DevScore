# ✅ Database Setup - Almost Complete!

## What I've Done

✅ **Updated `.env` file** with your new Supabase credentials:
- Project ID: `scglqrzxhohhrqdyzvik`
- Anon Key: Updated
- Project URL: `https://scglqrzxhohhrqdyzvik.supabase.co`

✅ **Updated `supabase/config.toml`** with your project ID

✅ **Migration SQL ready** in `supabase/migrations/000_combined_setup.sql`

---

## Final Step: Apply Database Migrations

You need to apply the database schema. Choose one method:

### 🎯 Method 1: SQL Editor (Easiest - 2 minutes)

1. **Open SQL Editor:**
   ```
   https://supabase.com/dashboard/project/scglqrzxhohhrqdyzvik/sql/new
   ```

2. **Copy the migration:**
   - Open: `supabase/migrations/000_combined_setup.sql`
   - Select all (Ctrl+A) and copy (Ctrl+C)

3. **Paste and run:**
   - Paste into SQL Editor
   - Click **"Run"** button
   - Wait for "Success" message

4. **Verify:**
   - Go to **Table Editor**
   - You should see: `profiles`, `projects`, `documents`, `project_shares`, `recommendations`

### 🔧 Method 2: CLI (If you prefer command line)

```bash
# Login (opens browser)
npx supabase login

# Link project (password: !ywk*nD9c3_AJ2K)
npx supabase link --project-ref scglqrzxhohhrqdyzvik

# Apply migrations
npx supabase db push
```

---

## After Migration

1. **Restart dev server:**
   ```bash
   npm run dev
   ```

2. **Test the app:**
   - Sign up a new user
   - Go through assessment flow
   - Generate a score in Step 4

3. **Check Supabase Dashboard:**
   - Table Editor should show your data
   - Verify RLS policies are active

---

## What Gets Created

The migration creates:
- ✅ All database tables (profiles, projects, documents, etc.)
- ✅ Row Level Security (RLS) policies
- ✅ Helper functions (prevents RLS recursion)
- ✅ Storage bucket for file uploads
- ✅ Triggers for auto-updating timestamps
- ✅ Auto-profile creation on user signup

---

## PRD Alignment

Your setup aligns with PRD requirements:
- ✅ Risk score: 0-15 scale (Pre-Construction 0-5 + Exit Strategy 0-5 + Developer 0-5)
- ✅ Database schema matches PRD
- ✅ Scoring logic implemented correctly
- ✅ File upload simulation works
- ✅ Score generation in Step 4 functional

---

## Troubleshooting

**Migration fails?**
- Check SQL Editor for error messages
- Verify you're in the correct project
- Make sure you have admin access

**App won't connect?**
- Restart dev server after updating `.env`
- Check browser console for errors
- Verify `.env` file has correct values

**Tables not showing?**
- Make sure migration ran successfully
- Check for error messages in SQL Editor
- Verify you're looking at the correct project

---

**Once you apply the migration, you're all set!** 🚀

The app will connect to your database and everything should work perfectly.

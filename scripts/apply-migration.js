/**
 * Script to apply the RLS recursion fix migration
 * This can be run after linking to Supabase project
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const migrationFile = join(__dirname, '../supabase/migrations/20260120000000_fix_rls_recursion.sql');
const migrationSQL = readFileSync(migrationFile, 'utf-8');

console.log('Migration SQL to apply:');
console.log('='.repeat(80));
console.log(migrationSQL);
console.log('='.repeat(80));
console.log('\nTo apply this migration:');
console.log('1. Run: npx supabase login');
console.log('2. Run: npx supabase link --project-ref cbeuqfjsqvtifpotdzei');
console.log('3. Run: npx supabase db push');
console.log('\nOr apply directly via Supabase Dashboard SQL Editor.');

// Helper script to guide database setup
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRef = 'scglqrzxhohhrqdyzvik';
const sqlEditorUrl = `https://supabase.com/dashboard/project/${projectRef}/sql/new`;
const migrationFile = join(__dirname, 'supabase', 'migrations', '000_combined_setup.sql');
const sql = readFileSync(migrationFile, 'utf-8');

console.log('='.repeat(70));
console.log('DATABASE SETUP GUIDE');
console.log('='.repeat(70));
console.log('');
console.log('Project ID:', projectRef);
console.log('SQL Editor URL:', sqlEditorUrl);
console.log('');
console.log('METHOD 1: SQL Editor (Fastest & Most Reliable)');
console.log('-'.repeat(70));
console.log('1. Open this URL in your browser:');
console.log(`   ${sqlEditorUrl}`);
console.log('');
console.log('2. Copy the SQL below (or from: supabase/migrations/000_combined_setup.sql)');
console.log('');
console.log('3. Paste into SQL Editor and click "Run"');
console.log('');
console.log('SQL Migration:');
console.log('='.repeat(70));
console.log(sql);
console.log('='.repeat(70));
console.log('');
console.log('METHOD 2: CLI (Requires Manual Login)');
console.log('-'.repeat(70));
console.log('1. Run: npx supabase login');
console.log('   (This will open browser - use: jimmynicolee@gmail.com)');
console.log('');
console.log('2. Run: npx supabase link --project-ref ' + projectRef);
console.log('   (Password: !ywk*nD9c3_AJ2K)');
console.log('');
console.log('3. Run: npx supabase db push');
console.log('');
console.log('After setup, update .env with your new project credentials!');
console.log('='.repeat(70));

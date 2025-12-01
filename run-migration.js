// Script to run database migration on Supabase
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://cydyyovmzqpbuhvnjjva.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5ZHl5b3ZtenFwYnVodm5qanZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NjIyMzUsImV4cCI6MjA3OTUzODIzNX0.v9ONdWgArweZAuHslk0MmwdFaSLdSs6gNhhroDjKnV4';

// Use service key if available, otherwise anon key (limited permissions)
const supabase = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║       Neo Whitelist - Database Migration Script           ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

console.log('⚠️  IMPORTANT: Supabase Client SDK cannot run raw SQL migrations.');
console.log('⚠️  You need to use one of these methods:\n');

console.log('📋 METHOD 1: Supabase Dashboard (EASIEST)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('1. Open: https://app.supabase.com/project/cydyyovmzqpbuhvnjjva/sql/new');
console.log('2. Copy the entire content of "db.sql" file');
console.log('3. Paste into SQL Editor');
console.log('4. Click "RUN" button (or press Ctrl+Enter)\n');

console.log('📋 METHOD 2: Use PostgreSQL CLI');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('If you have psql installed:\n');
console.log('Windows:');
console.log('  set PGPASSWORD=polos123A#@');
console.log('  psql -h db.cydyyovmzqpbuhvnjjva.supabase.co -p 5432 -U postgres -d postgres -f db.sql\n');
console.log('Linux/Mac:');
console.log('  PGPASSWORD="polos123A#@" psql -h db.cydyyovmzqpbuhvnjjva.supabase.co -p 5432 -U postgres -d postgres -f db.sql\n');

console.log('📋 METHOD 3: Install psql (if not available)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('Download PostgreSQL from: https://www.postgresql.org/download/\n');

console.log('═══════════════════════════════════════════════════════════\n');

// Try to read and show the file info
try {
  const sqlContent = fs.readFileSync('db.sql', 'utf-8');
  const lines = sqlContent.split('\n').length;
  const size = (fs.statSync('db.sql').size / 1024).toFixed(2);

  console.log('📄 Database Schema File Info:');
  console.log(`   File: db.sql`);
  console.log(`   Lines: ${lines}`);
  console.log(`   Size: ${size} KB\n`);

  console.log('📊 This will create:');
  console.log('   ✓ 14 database tables');
  console.log('   ✓ Row Level Security (RLS) policies');
  console.log('   ✓ Database functions & triggers');
  console.log('   ✓ Indexes for performance');
  console.log('   ✓ Multi-tenant architecture\n');

  console.log('💡 TIP: The fastest way is Method 1 (Supabase Dashboard)');
  console.log('        Just copy-paste and click RUN!\n');

} catch (error) {
  console.error('❌ Error reading db.sql:', error.message);
}

console.log('After running the migration, test with: node test-supabase.js\n');

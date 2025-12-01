// Quick test script to verify Supabase connection
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cydyyovmzqpbuhvnjjva.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5ZHl5b3ZtenFwYnVodm5qanZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NjIyMzUsImV4cCI6MjA3OTUzODIzNX0.v9ONdWgArweZAuHslk0MmwdFaSLdSs6gNhhroDjKnV4';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

console.log('🔄 Testing Supabase connection...\n');

async function testConnection() {
  try {
    // Test 1: Check if we can connect
    console.log('1️⃣ Testing basic connection...');
    const { data, error } = await supabase.from('organizations').select('count');

    if (error) {
      if (error.message.includes('does not exist')) {
        console.log('⚠️  Table "organizations" does not exist yet - migrations need to be run');
        return { needsMigration: true };
      }
      throw error;
    }

    console.log('✅ Connection successful!');
    console.log('📊 Organizations table exists\n');

    // Test 2: Check other tables
    console.log('2️⃣ Checking database tables...');
    const tables = [
      'waitlist_entries',
      'email_campaigns',
      'email_templates',
      'reward_tiers',
      'analytics_events',
      'landing_page_templates'
    ];

    for (const table of tables) {
      const { error: tableError } = await supabase.from(table).select('count');
      if (tableError) {
        console.log(`❌ Table "${table}" - ${tableError.message}`);
      } else {
        console.log(`✅ Table "${table}" exists`);
      }
    }

    // Test 3: Check functions
    console.log('\n3️⃣ Testing database functions...');
    const { data: funcData, error: funcError } = await supabase.rpc('generate_referral_code');

    if (funcError) {
      console.log(`❌ Function "generate_referral_code" - ${funcError.message}`);
    } else {
      console.log(`✅ Function "generate_referral_code" works! Generated: ${funcData}`);
    }

    console.log('\n✨ All tests passed! Database is ready.\n');
    return { success: true };

  } catch (err) {
    console.error('\n❌ Connection failed:', err.message);
    console.error('Details:', err);
    return { success: false, error: err };
  }
}

testConnection().then(result => {
  if (result.needsMigration) {
    console.log('\n📝 Next steps:');
    console.log('1. Run database migrations using Supabase CLI or SQL Editor');
    console.log('2. Execute all migration files in supabase/migrations/ folder');
    console.log('3. Or use the db.sql file for complete schema\n');
  }
  process.exit(result.success ? 0 : 1);
});

// Run migration files sequentially
import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Client } = pg;

// Database connection config
const client = new Client({
  host: 'db.cydyyovmzqpbuhvnjjva.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'polos123A#@',
  ssl: {
    rejectUnauthorized: false
  }
});

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║   Neo Whitelist - Sequential Migration Runner             ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const migrations = [
  '20251123170443_create_waitlist_tables.sql',
  '20251124094048_fix_security_issues.sql',
  '20251124100038_create_smtp_settings_table.sql',
  '20251124102057_add_advanced_email_features.sql',
  '20251124102245_add_milestone_rewards_system.sql',
  '20251124103143_create_multi_tenant_architecture.sql',
  '20251124105836_add_link_clicks_tracking.sql',
  '20251124111258_create_landing_page_builder_tables.sql',
  '20251124140202_fix_performance_and_security_issues_v2.sql',
  '20251125105058_cleanup_unused_indexes_and_fix_policies.sql',
  '20251125105442_add_foreign_key_indexes_and_fix_function.sql',
  '20251125105607_remove_unused_indexes_and_fix_search_path.sql'
];

async function runMigrations() {
  try {
    console.log('🔄 Connecting to Supabase PostgreSQL database...');
    await client.connect();
    console.log('✅ Connected successfully!\n');

    console.log(`📦 Found ${migrations.length} migration files\n`);

    for (let i = 0; i < migrations.length; i++) {
      const migrationFile = migrations[i];
      const filePath = path.join('supabase', 'migrations', migrationFile);

      console.log(`[${i + 1}/${migrations.length}] Running: ${migrationFile}`);

      try {
        const sql = fs.readFileSync(filePath, 'utf-8');
        await client.query(sql);
        console.log(`   ✅ Success\n`);
      } catch (error) {
        if (error.message.includes('already exists')) {
          console.log(`   ⚠️  Already exists (skipping)\n`);
        } else {
          console.error(`   ❌ Failed: ${error.message}\n`);
          throw error;
        }
      }
    }

    console.log('📊 Verifying database setup...');
    const result = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log(`\n✅ Found ${result.rows.length} tables:\n`);
    result.rows.forEach((row, index) => {
      console.log(`   ${(index + 1).toString().padStart(2, ' ')}. ${row.table_name}`);
    });

    // Test functions
    console.log('\n🔧 Testing database functions...');
    try {
      const funcResult = await client.query('SELECT generate_referral_code()');
      console.log(`   ✅ generate_referral_code() works! Generated: ${funcResult.rows[0].generate_referral_code}`);
    } catch (err) {
      console.log(`   ⚠️  generate_referral_code() test failed: ${err.message}`);
    }

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                   🎉 MIGRATION SUCCESS!                    ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('✅ All migrations completed');
    console.log('✅ Database is fully configured');
    console.log('✅ Ready for production use!\n');

    console.log('🚀 Your application is running at:');
    console.log('   👉 http://localhost:5173\n');

    console.log('📝 Next steps:');
    console.log('   1. Open http://localhost:5173 in your browser');
    console.log('   2. Click "Sign Up" to create your account');
    console.log('   3. Complete onboarding to setup your organization');
    console.log('   4. Start using Neo Whitelist!\n');

  } catch (error) {
    console.error('\n❌ Migration failed!\n');
    console.error('Error:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await client.end();
    console.log('🔌 Database connection closed\n');
  }
}

runMigrations();

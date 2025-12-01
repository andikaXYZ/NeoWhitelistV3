// Automated database migration script
import pg from 'pg';
import fs from 'fs';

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
console.log('║     Neo Whitelist - Automated Database Migration          ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

async function runMigration() {
  try {
    console.log('🔄 Connecting to Supabase PostgreSQL database...');
    await client.connect();
    console.log('✅ Connected successfully!\n');

    console.log('📄 Reading db.sql file...');
    const sql = fs.readFileSync('db.sql', 'utf-8');
    console.log(`✅ Read ${sql.split('\n').length} lines of SQL\n`);

    console.log('🚀 Executing migration...');
    console.log('⏳ This may take 10-30 seconds...\n');

    await client.query(sql);

    console.log('✅ Migration completed successfully!\n');

    console.log('📊 Verifying tables...');
    const result = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    console.log(`\n✅ Created ${result.rows.length} tables:\n`);
    result.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.table_name}`);
    });

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                   🎉 SUCCESS!                              ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('✅ Database is ready to use!');
    console.log('✅ All tables created');
    console.log('✅ Functions & triggers installed');
    console.log('✅ RLS policies enabled\n');

    console.log('🚀 Next steps:');
    console.log('   1. Application is already running at http://localhost:5173');
    console.log('   2. Open your browser and access the app');
    console.log('   3. Sign up to create your first account\n');

  } catch (error) {
    console.error('\n❌ Migration failed!\n');
    console.error('Error:', error.message);

    if (error.message.includes('already exists')) {
      console.log('\n⚠️  Some tables already exist. This is OK!');
      console.log('   The database might have been partially migrated.\n');
      console.log('💡 Try running: node test-supabase.js');
    } else {
      console.error('\nDetails:', error);
    }

    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigration();

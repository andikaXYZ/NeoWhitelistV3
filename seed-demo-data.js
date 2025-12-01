// Seed Demo Data for Hackathon Demo
// Run with: node seed-demo-data.js

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cydyyovmzqpbuhvnjjva.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5ZHl5b3ZtenFwYnVodm5qanZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NjIyMzUsImV4cCI6MjA3OTUzODIzNX0.v9ONdWgArweZAuHslk0MmwdFaSLdSs6gNhhroDjKnV4';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

console.log('🌱 Seeding Demo Data for Neo Waitlist...\n');

// Demo organizations
const demoOrgs = [
  {
    name: 'TechLaunch AI',
    slug: 'techlaunch-ai',
    tagline: 'Revolutionary AI Platform for Developers',
    description: 'Building the next generation of AI-powered development tools',
    primary_color: '#3B82F6',
    secondary_color: '#1E40AF',
    launch_date: '2025-03-15T00:00:00',
    plan: 'pro'
  },
  {
    name: 'FitnessPro',
    slug: 'fitnesspro',
    tagline: 'Your Personal AI Fitness Coach',
    description: 'Transform your body with AI-powered workout plans',
    primary_color: '#10B981',
    secondary_color: '#059669',
    launch_date: '2025-02-28T00:00:00',
    plan: 'pro'
  },
  {
    name: 'CryptoVault',
    slug: 'cryptovault',
    tagline: 'Secure Crypto Wallet for Everyone',
    description: 'The most secure and user-friendly crypto wallet',
    primary_color: '#F59E0B',
    secondary_color: '#D97706',
    launch_date: '2025-04-01T00:00:00',
    plan: 'enterprise'
  },
  {
    name: 'EduLearn',
    slug: 'edulearn',
    tagline: 'Learn Anything, Anytime',
    description: 'Personalized learning platform powered by AI',
    primary_color: '#8B5CF6',
    secondary_color: '#7C3AED',
    launch_date: '2025-03-20T00:00:00',
    plan: 'pro'
  },
  {
    name: 'FoodieHub',
    slug: 'foodiehub',
    tagline: 'Discover Amazing Recipes',
    description: 'AI-powered recipe recommendations based on your taste',
    primary_color: '#EF4444',
    secondary_color: '#DC2626',
    launch_date: '2025-02-14T00:00:00',
    plan: 'free'
  }
];

// Sample names for waitlist entries
const firstNames = [
  'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Daniel', 'Jessica',
  'Robert', 'Lisa', 'William', 'Amanda', 'James', 'Jennifer', 'Richard', 'Michelle',
  'Thomas', 'Karen', 'Christopher', 'Nancy', 'Matthew', 'Laura', 'Anthony', 'Betty',
  'Mark', 'Sandra', 'Donald', 'Ashley', 'Steven', 'Kimberly', 'Paul', 'Donna',
  'Andrew', 'Carol', 'Joshua', 'Rebecca', 'Kenneth', 'Sharon', 'Kevin', 'Cynthia'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris',
  'Clark', 'Lewis', 'Robinson', 'Walker', 'Hall', 'Allen', 'Young', 'King',
  'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Carter', 'Mitchell'
];

const emailDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];
const utmSources = ['google', 'facebook', 'twitter', 'linkedin', 'instagram', 'tiktok', 'reddit', 'producthunt'];
const devices = ['desktop', 'mobile', 'tablet'];
const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];
const countries = ['US', 'UK', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'IN', 'SG'];

function generateReferralCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail(firstName, lastName) {
  const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}`;
  return `${username}@${randomElement(emailDomains)}`;
}

async function seedData() {
  try {
    console.log('📦 Step 1: Creating Demo Organizations...\n');

    const createdOrgs = [];

    for (const org of demoOrgs) {
      console.log(`   Creating: ${org.name} (/${org.slug})...`);

      const { data, error } = await supabase
        .from('organizations')
        .insert(org)
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          console.log(`   ⚠️  Already exists: ${org.name}`);
          const { data: existing } = await supabase
            .from('organizations')
            .select('*')
            .eq('slug', org.slug)
            .single();
          if (existing) createdOrgs.push(existing);
        } else {
          throw error;
        }
      } else {
        console.log(`   ✅ Created: ${org.name}`);
        createdOrgs.push(data);
      }
    }

    console.log(`\n✅ ${createdOrgs.length} organizations ready\n`);

    // Create waitlist entries for each org
    console.log('👥 Step 2: Creating Waitlist Entries...\n');

    let totalEntries = 0;

    for (const org of createdOrgs) {
      const entryCount = Math.floor(Math.random() * 50) + 50; // 50-100 entries per org
      console.log(`   Generating ${entryCount} entries for ${org.name}...`);

      const entries = [];
      const referralCodes = [];

      for (let i = 0; i < entryCount; i++) {
        const firstName = randomElement(firstNames);
        const lastName = randomElement(lastNames);
        const email = generateEmail(firstName, lastName);
        const referralCode = generateReferralCode();
        const referredBy = i > 0 && Math.random() > 0.6 ? randomElement(referralCodes) : null;

        const daysAgo = Math.floor(Math.random() * 30);
        const createdAt = new Date();
        createdAt.setDate(createdAt.getDate() - daysAgo);

        entries.push({
          name: `${firstName} ${lastName}`,
          email,
          referral_code: referralCode,
          referred_by: referredBy,
          position: i + 1,
          referral_count: 0,
          organization_id: org.id,
          created_at: createdAt.toISOString(),
          notified: false
        });

        referralCodes.push(referralCode);
      }

      const { error } = await supabase
        .from('waitlist_entries')
        .insert(entries);

      if (error) {
        console.log(`   ⚠️  Error inserting entries: ${error.message}`);
      } else {
        console.log(`   ✅ Created ${entryCount} entries`);
        totalEntries += entryCount;
      }
    }

    console.log(`\n✅ ${totalEntries} total waitlist entries created\n`);

    // Create analytics events
    console.log('📊 Step 3: Creating Analytics Events...\n');

    let totalEvents = 0;

    for (const org of createdOrgs) {
      const eventCount = Math.floor(Math.random() * 100) + 50; // 50-150 events per org
      console.log(`   Generating ${eventCount} events for ${org.name}...`);

      const events = [];

      for (let i = 0; i < eventCount; i++) {
        const daysAgo = Math.floor(Math.random() * 30);
        const createdAt = new Date();
        createdAt.setDate(createdAt.getDate() - daysAgo);

        events.push({
          event_type: randomElement(['signup', 'page_view', 'referral_click']),
          organization_id: org.id,
          utm_source: Math.random() > 0.3 ? randomElement(utmSources) : null,
          utm_medium: Math.random() > 0.5 ? randomElement(['cpc', 'social', 'email', 'organic']) : null,
          utm_campaign: Math.random() > 0.6 ? randomElement(['launch', 'beta', 'early-access']) : null,
          device: randomElement(devices),
          browser: randomElement(browsers),
          country: randomElement(countries),
          referrer: Math.random() > 0.5 ? randomElement(['google.com', 'facebook.com', 'twitter.com', 'direct']) : 'direct',
          created_at: createdAt.toISOString()
        });
      }

      const { error } = await supabase
        .from('analytics_events')
        .insert(events);

      if (error) {
        console.log(`   ⚠️  Error inserting events: ${error.message}`);
      } else {
        console.log(`   ✅ Created ${eventCount} events`);
        totalEvents += eventCount;
      }
    }

    console.log(`\n✅ ${totalEvents} total analytics events created\n`);

    // Create reward tiers
    console.log('🏆 Step 4: Creating Reward Tiers...\n');

    const rewardTiers = [
      {
        name: 'Early Bird',
        referrals_required: 1,
        reward_description: 'Exclusive early access + 10% lifetime discount',
        badge_color: '#3B82F6',
        icon: 'star',
        position: 1,
        active: true
      },
      {
        name: 'Super Fan',
        referrals_required: 5,
        reward_description: '20% lifetime discount + Premium features free for 3 months',
        badge_color: '#8B5CF6',
        icon: 'crown',
        position: 2,
        active: true
      },
      {
        name: 'Ambassador',
        referrals_required: 10,
        reward_description: 'Free Premium account for 1 year + Exclusive swag',
        badge_color: '#F59E0B',
        icon: 'award',
        position: 3,
        active: true
      },
      {
        name: 'Legend',
        referrals_required: 25,
        reward_description: 'Free lifetime Premium + VIP support + Co-founder recognition',
        badge_color: '#EF4444',
        icon: 'zap',
        position: 4,
        active: true
      }
    ];

    const { error: tierError } = await supabase
      .from('reward_tiers')
      .insert(rewardTiers);

    if (tierError) {
      if (tierError.code === '23505') {
        console.log('   ⚠️  Reward tiers already exist');
      } else {
        console.log(`   ⚠️  Error: ${tierError.message}`);
      }
    } else {
      console.log(`   ✅ Created ${rewardTiers.length} reward tiers`);
    }

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║              🎉 SEED DATA COMPLETE! 🎉                     ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('📊 Summary:');
    console.log(`   ${createdOrgs.length} Organizations`);
    console.log(`   ${totalEntries} Waitlist Entries`);
    console.log(`   ${totalEvents} Analytics Events`);
    console.log(`   ${rewardTiers.length} Reward Tiers\n`);

    console.log('🌐 Demo URLs:');
    createdOrgs.forEach(org => {
      console.log(`   http://localhost:5173/${org.slug}`);
    });

    console.log('\n✨ Your app is now ready for the hackathon demo!');
    console.log('💡 Open http://localhost:5173 to see the global showcase\n');

  } catch (error) {
    console.error('\n❌ Error seeding data:', error);
    process.exit(1);
  }
}

seedData();

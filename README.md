# Advanced Waitlist Platform

A complete, production-ready waitlist platform with viral referral mechanics, landing page builder, email campaigns, and analytics dashboard.

## Features

### Core Functionality
- **Viral Waitlist System** - Referral-based position climbing
- **Multi-Tenant Architecture** - Support multiple organizations
- **Landing Page Builder** - Drag-and-drop with 15+ section templates
- **Email Campaigns** - SMTP integration with templates
- **Real-time Analytics** - UTM tracking, device detection, conversion metrics
- **Reward System** - Milestone-based rewards and badges
- **Dark Mode** - Full dark mode support

### Landing Page Builder
15 pre-built section templates:
- Hero sections (regular & minimal)
- Features grid with icons
- Stats counters
- Testimonials
- Pricing tables
- Timeline/Roadmap
- FAQ sections
- Team profiles
- Contact information
- Logo cloud
- Text blocks
- Images
- Videos
- Call-to-action sections

### Admin Dashboard Features
- User segmentation and tagging
- Email campaign scheduler
- Custom SMTP settings
- Analytics events tracking
- Link click tracking
- Leaderboard management
- Milestone configuration
- Organization settings

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful icons

### Backend
- **Supabase** - PostgreSQL database with real-time subscriptions
- **Row Level Security** - Enterprise-grade security
- **Edge Functions** - Serverless API endpoints

### Database Schema
14 tables with comprehensive RLS policies:
- waitlist_entries
- organizations
- organization_members
- email_campaigns
- email_templates
- email_logs
- smtp_settings
- reward_tiers
- user_rewards
- milestones
- analytics_events
- user_tags
- landing_page_templates
- landing_page_sections

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy .env.example to .env
cp .env.example .env
```

Add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

4. Run database migrations:
```bash
# Migrations are in supabase/migrations/
# Apply them through Supabase dashboard or CLI
```

5. Start development server:
```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
project/
├── src/
│   ├── components/           # React components
│   │   ├── builder/         # Landing page builder components
│   │   ├── AdminPanel.tsx   # Admin dashboard
│   │   ├── Dashboard.tsx    # User dashboard
│   │   ├── LandingPageBuilder.tsx
│   │   └── ...
│   ├── lib/                 # Utility libraries
│   │   ├── supabase.ts     # Supabase client
│   │   ├── auth.ts         # Authentication
│   │   ├── organizations.ts # Multi-tenant logic
│   │   └── landingPageBuilder.ts
│   ├── hooks/              # Custom React hooks
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── supabase/
│   └── migrations/         # Database migrations
├── public/                 # Static assets
└── dist/                   # Build output

```

## Key Features Explained

### Drag & Drop Landing Page Builder
- HTML5 native drag and drop
- Inline text editing
- Auto-save on blur
- Image upload support
- Live preview
- Reorderable sections

### Referral System
- Unique referral codes per user
- Position climbing based on referrals
- Real-time leaderboard
- Social sharing integration
- UTM parameter tracking

### Email Campaigns
- Custom SMTP configuration
- Email templates with variables
- Scheduled campaigns
- Delivery tracking (sent, opened, clicked)
- Segmentation support

### Analytics
- Event tracking
- UTM source attribution
- Device and browser detection
- Country-level geo data
- Custom metadata storage
- Link click tracking

## Security

- Row Level Security (RLS) enabled on all tables
- Email/password authentication via Supabase
- Secure SMTP credential storage
- Input validation and sanitization
- HTTPS-only in production

## Database Migrations

All migrations are in `supabase/migrations/`:
1. `20251123170443_create_waitlist_tables.sql` - Core waitlist tables
2. `20251124094048_fix_security_issues.sql` - RLS policies
3. `20251124100038_create_smtp_settings_table.sql` - Email config
4. `20251124102057_add_advanced_email_features.sql` - Email templates
5. `20251124102245_add_milestone_rewards_system.sql` - Rewards system
6. `20251124103143_create_multi_tenant_architecture.sql` - Organizations
7. `20251124105836_add_link_clicks_tracking.sql` - Click tracking
8. `20251124111258_create_landing_page_builder_tables.sql` - Page builder

## Environment Variables

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # TypeScript type checking
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using React, TypeScript, Tailwind CSS, and Supabase

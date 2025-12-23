# ShipStreak 🔥

**Stop Quitting. Start Shipping.**

A high-octane accountability engine for indie hackers. Your #buildinpublic streak dies if you stop. Keep the flame alive.

![ShipStreak](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Enabled-green?logo=supabase)

---

## 🎯 What is ShipStreak?

ShipStreak is a **single-page accountability app** that tracks your #buildinpublic streak on X (Twitter). Post daily with #buildinpublic or watch your flame die. Simple. Brutal. Effective.

### The Marc Lou Way
- ✅ **Single-Page App**: Everything on one page, no navigation
- ✅ **10-Second Onboarding**: Land → Auth → Synced
- ✅ **Real Stakes**: Automated cron job resets streaks at midnight
- ✅ **Social Proof**: Public leaderboard creates FOMO
- ✅ **Viral Loop**: Share after every sync
- ✅ **Simple Monetization**: $9 Streak Freezes

---

## 🚀 Quick Start

### Prerequisites

1. **Supabase Project**: Create at [supabase.com](https://supabase.com)
2. **X (Twitter) API**: Get OAuth credentials at [developer.twitter.com](https://developer.twitter.com)
3. **Stripe Account**: For payments at [stripe.com](https://stripe.com)

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp env.example .env.local
```

Fill in your `.env.local` with:
- Supabase URL and keys
- Twitter/X API credentials
- Stripe keys

3. **Run the SQL schema**:
- Open Supabase SQL Editor
- Copy and paste the contents of `supabase-schema.sql`
- Execute the script

4. **Start the development server**:
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
ship-streak/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/callback/     # X OAuth callback
│   │   │   ├── sync/              # Tweet verification
│   │   │   └── stripe/            # Payment processing
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Single-page app
│   ├── components/
│   │   ├── flame-icon.tsx         # Animated flame
│   │   ├── hero-logged-out.tsx    # Landing page
│   │   ├── flame-dashboard.tsx    # User dashboard
│   │   ├── global-leaderboard.tsx # Rankings
│   │   ├── danger-zone-banner.tsx # Urgency banner
│   │   └── share-streak-button.tsx # Social sharing
│   ├── lib/
│   │   └── supabase/              # Database clients
│   └── types/
│       └── database.ts            # TypeScript types
├── supabase-schema.sql            # Database schema
└── env.example                    # Environment template
```

---

## 🔥 Features

### 1. Animated Flame States
- **Normal** (0-12 hours): Static orange flame
- **Warning** (12-20 hours): Flickering animation
- **Danger** (20-24 hours): Intense pulse + red banner
- **Dead** (24+ hours): Gray/ash color

### 2. X API Integration
- Fetches recent tweets
- Validates #buildinpublic hashtag
- Prevents double-syncing with tweet ID tracking
- Updates streak automatically

### 3. Global Leaderboard
- Real-time updates via Supabase subscriptions
- Shows top 10 builders
- Displays current streak and personal best
- Medal icons for top 3

### 4. Danger Zone Banner
- Appears when < 4 hours remain
- Fixed to top of viewport
- Pulsing red background
- CTAs to sync or buy freeze

### 5. Streak Freezes (Monetization)
- $9 per freeze
- Stripe Checkout integration
- Webhook handler for fulfillment
- Automatic credit application

### 6. Social Sharing
- Pre-filled Twitter intent
- Encourages viral growth
- Shows after successful sync

---

## 🗄️ Database Schema

### Tables

#### `profiles`
- User authentication and streak data
- Columns: `id`, `twitter_handle`, `streak_count`, `best_streak`, `last_sync_at`, `freeze_credits`

#### `ships`
- Individual tweet records
- Prevents double-syncing
- Columns: `id`, `user_id`, `tweet_id`, `shipped_at`, `tweet_content`

### Functions

- `increment_streak(user_uuid, tweet_id)`: Updates streak after valid tweet
- `check_and_reset_streaks()`: Cron job that runs at midnight UTC
- `get_leaderboard(limit_count)`: Returns top builders

### Cron Job

Runs daily at midnight UTC:
1. Checks users where `last_sync_at > 24 hours`
2. If `freeze_credits > 0`: consume freeze, update timestamp
3. If `freeze_credits = 0`: reset `streak_count` to 0

---

## 🔧 Configuration

### Supabase Setup

1. Create a new project
2. Run `supabase-schema.sql` in SQL Editor
3. Enable X OAuth in Authentication → Providers
4. Copy URL and anon key to `.env.local`

### X (Twitter) API Setup

1. Create app at [developer.twitter.com](https://developer.twitter.com)
2. Enable OAuth 2.0
3. Add callback URL: `http://localhost:3000/api/auth/callback`
4. Copy Client ID, Client Secret, and Bearer Token
5. **Note**: Free tier has strict rate limits. Consider Basic tier ($100/month) for production.

### Stripe Setup

1. Create account at [stripe.com](https://stripe.com)
2. Get publishable and secret keys
3. Set up webhook endpoint: `/api/stripe/webhook`
4. Add webhook secret to `.env.local`
5. Test with Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

---

## 🎨 Design System

### Colors
- **Background**: `#09090b` (Deep Zinc)
- **Text**: `#ffffff` (White)
- **Primary**: `#f97316` (Orange)
- **Danger**: `#dc2626` (Red)
- **Success**: `#10b981` (Green)

### Typography
- **Headlines**: Font-weight 900 (Black)
- **Body**: Font-weight 400-500
- **CTAs**: Font-weight 700 (Bold)

### Animations
- Framer Motion for flame states
- Tailwind transitions for buttons
- Pulse effect for danger banner

---

## 🧪 Testing

### Manual Testing Checklist

1. **Auth Flow**:
   - Click "Sign in with X"
   - Authorize app
   - Verify redirect to home page
   - Check profile created in Supabase

2. **Sync Logic**:
   - Post tweet with #buildinpublic
   - Click "Sync My Progress"
   - Verify streak increments
   - Check tweet_id saved in `ships` table

3. **Leaderboard**:
   - Create multiple test users
   - Verify rankings update in real-time
   - Check sorting by streak_count

4. **Danger Zone**:
   - Manually set `last_sync_at` to 21 hours ago in Supabase
   - Refresh page
   - Verify red banner appears

5. **Stripe**:
   - Click "Buy Streak Freeze"
   - Complete test payment (use test card: `4242 4242 4242 4242`)
   - Verify freeze_credits increments

6. **Cron Job**:
   - Run manually: `select check_and_reset_streaks();` in Supabase SQL Editor
   - Verify streaks reset for users past 24 hours

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Update these in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TWITTER_CLIENT_ID`
- `TWITTER_CLIENT_SECRET`
- `TWITTER_BEARER_TOKEN`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL` (your production URL)

### Post-Deployment

1. Update X OAuth callback URL to production domain
2. Update Stripe webhook endpoint to production
3. Test entire flow in production

---

## 📊 Success Metrics

- **Time to Auth**: < 10 seconds
- **Daily Active Users**: Track sync rate
- **Viral Coefficient**: Shares per successful sync
- **Conversion Rate**: Free users → Freeze buyers

---

## 🤝 Contributing

This is a personal project, but feel free to fork and customize for your own use!

---

## 📄 License

MIT License - feel free to use this for your own projects!

---

## 🙏 Credits

Built following Marc Lou's "Painkiller, not Platform" philosophy.

**Tech Stack**:
- [Next.js](https://nextjs.org) - React framework
- [Supabase](https://supabase.com) - Database and auth
- [Stripe](https://stripe.com) - Payments
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [Tailwind CSS](https://tailwindcss.com) - Styling

---

**Built with ❤️ by indie hackers, for indie hackers.**

🔥 **Keep the flame alive. Keep shipping.**

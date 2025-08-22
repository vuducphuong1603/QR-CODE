# Vercel Deployment Guide

## Prerequisites
- Vercel account (sign up at https://vercel.com)
- Vercel CLI installed (`npm i -g vercel`)

## Deployment Steps

### 1. Install Vercel CLI
```bash
npm i -g vercel
```

### 2. Deploy to Vercel
```bash
vercel
```

Follow the prompts:
- Link to your Vercel account
- Set up a new project (or link to existing)
- Accept the default settings

### 3. Configure Environment Variables

Go to your Vercel project dashboard and add these environment variables:

- `DATABASE_URL` - Your production database URL (e.g., PostgreSQL, MySQL)
- `VITE_API_URL` - Set to `https://your-app-name.vercel.app/api`

### 4. Deploy to Production
```bash
vercel --prod
```

### 5. Update Frontend Configuration

After deployment, update `frontend/.env.production`:
```
VITE_API_URL=https://your-vercel-app.vercel.app/api
```

## Database Setup

For production, you'll need to:
1. Set up a cloud database (e.g., Supabase, PlanetScale, Neon)
2. Update the Prisma schema if needed
3. Run migrations: `npx prisma migrate deploy`

## File Structure for Vercel

```
/
├── api/              # Serverless functions
│   ├── products.ts   # Products API endpoint
│   └── package.json  # API dependencies
├── frontend/         # React app
│   ├── dist/        # Build output
│   └── ...
└── vercel.json      # Vercel configuration
```

## Troubleshooting

- If API calls fail, check CORS settings in `api/products.ts`
- Ensure environment variables are set in Vercel dashboard
- Check Vercel function logs for backend errors
- Make sure database is accessible from Vercel's servers

## Alternative: Separate Deployments

You can also deploy frontend and backend separately:
1. Deploy frontend to Vercel
2. Deploy backend to Railway, Render, or Fly.io
3. Update VITE_API_URL to point to your backend URL
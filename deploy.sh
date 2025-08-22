#!/bin/bash

echo "📦 Preparing for Vercel deployment..."

# Build frontend
echo "🔨 Building frontend..."
cd frontend
npm run build
cd ..

# Install Vercel CLI if not installed
if ! command -v vercel &> /dev/null; then
    echo "📥 Installing Vercel CLI..."
    npm i -g vercel
fi

echo "🚀 Deploying to Vercel..."
echo ""
echo "⚠️  Important: When prompted by Vercel:"
echo "1. Link to existing project or create new one"
echo "2. Set the following environment variables in Vercel dashboard:"
echo "   - DATABASE_URL (for production database)"
echo "   - JWT_SECRET (for authentication)"
echo ""
echo "3. After deployment, update frontend/.env.production with your Vercel URL"
echo ""

# Deploy
vercel --prod

echo "✅ Deployment complete!"
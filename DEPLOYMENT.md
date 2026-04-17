# CodeFolio Deployment Guide

## Vercel Deployment Setup

This guide explains how to deploy CodeFolio on Vercel.

### Architecture
- **Frontend**: React + Vite (deployed on Vercel)
- **Backend**: Express.js API (needs separate deployment)

### Frontend Deployment on Vercel

#### Step 1: Push to GitHub
1. Initialize git if not already done:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/codefolio.git
   git push -u origin main
   ```

#### Step 2: Connect to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework**: Vite
   - **Root Directory**: `./frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

#### Step 3: Set Environment Variables
In Vercel project dashboard, go to Settings → Environment Variables and add:

```
VITE_API_URL=https://your-backend-api-url.com
```

### Backend Deployment

The backend can be deployed to:

#### Option 1: Railway.app (Recommended - Free Tier)
1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Choose this repository
5. Add environment variables:
   ```
   NODE_ENV=production
   PORT=5000
   MONGO_URI=mongodb+srv://YOUR_MONGO_CONNECTION_STRING
   JWT_SECRET=your-production-secret
   CLIENT_ORIGIN=https://your-vercel-frontend-url.com
   GEMINI_API_KEY=your-gemini-key
   GEMINI_MODEL=gemini-2.0-flash
   FEEDBACK_TO_EMAIL=your-email@example.com
   SMTP_HOST=your-smtp-host
   SMTP_PORT=587
   SMTP_USER=your-email
   SMTP_PASS=your-app-password
   ```
6. Deploy

#### Option 2: Render.com
1. Go to [render.com](https://render.com)
2. Click "New +"
3. Select "Web Service"
4. Connect GitHub
5. Configure similar to Railway with same environment variables

#### Option 3: Heroku (Paid - Eco Dyno)
1. Go to [heroku.com](https://www.heroku.com)
2. Create new app
3. Connect GitHub
4. Set environment variables in Settings
5. Deploy

### Environment Variables Checklist

**Frontend (Vercel):**
- `VITE_API_URL`: Point to your backend API URL

**Backend (Railway/Render/Heroku):**
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secure secret for JWT tokens (change from dev secret!)
- `CLIENT_ORIGIN`: Set to your Vercel frontend URL
- `GEMINI_API_KEY`: Your Gemini API key
- `GEMINI_MODEL`: `gemini-2.0-flash`
- `FEEDBACK_TO_EMAIL`: Email for feedback notifications
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: Email settings

### Update Frontend API URLs

Ensure your frontend API client uses the environment variable:

```javascript
// frontend/src/lib/api.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
});
```

### DNS/Domain Configuration

1. Get your Vercel deployment URL from the dashboard
2. Optional: Add a custom domain in Vercel Settings
3. Update backend `CLIENT_ORIGIN` environment variable if domain changes

### Monitoring

- **Vercel**: Check deployments in dashboard
- **Backend Service**: Use service-specific monitoring tools
- **MongoDB**: Monitor connection and usage in MongoDB Atlas dashboard

### Troubleshooting

- **CORS errors**: Verify `CLIENT_ORIGIN` matches your frontend URL
- **API not found**: Check backend service is running and `VITE_API_URL` is correct
- **Database connection**: Verify `MONGO_URI` is correct and MongoDB Atlas allows connections from your server IP
- **Gemini API errors**: Check `GEMINI_API_KEY` is valid

### Production Checklist

- [ ] Change `JWT_SECRET` to a secure value
- [ ] Update SMTP settings for production email
- [ ] Set production-level error logging
- [ ] Enable HTTPS enforcement
- [ ] Set up monitoring/alerts
- [ ] Test all API endpoints
- [ ] Verify CORS settings
- [ ] Test email functionality
- [ ] Review security headers

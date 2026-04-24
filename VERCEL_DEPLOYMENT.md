# Frontend Deployment Guide - Vercel

Complete guide for deploying the React frontend to Vercel.

---

## ✅ Pre-Deployment Checklist

### 1. Frontend Repository Ready
- [ ] Push frontend code to GitHub repository
- [ ] Ensure `.gitignore` excludes:
  ```
  .env
  .env.local
  .env.*.local
  node_modules/
  dist/
  build/
  ```

### 2. Environment Configuration
- [ ] `.env` file exists in `frontendreact/` (local development)
  ```
  VITE_API_URL=http://localhost:8001/api
  ```
- [ ] `.env.example` file exists (for documentation)
- [ ] `.env` is NOT committed to GitHub

### 3. API Configuration
- [ ] All API calls use `authenticatedFetch()` or `apiFetch()`
- [ ] No hardcoded `localhost` URLs in code
- [ ] No hardcoded `http://` in API paths (use `import.meta.env.VITE_API_URL`)

### 4. Required Files
- [ ] `package.json` - Contains all dependencies
- [ ] `vite.config.ts` - Vite configuration
- [ ] `tsconfig.json` - TypeScript configuration
- [ ] `tailwind.config.js` - Tailwind CSS configuration
- [ ] `index.html` - Main HTML entry point

---

## 🚀 Step 1: Prepare Frontend Code

### A. Local Testing
Test that the frontend can connect to backend:

```bash
cd frontendreact
npm install
npm run dev
# Visit http://localhost:3000
# Check browser console for API calls connecting to http://localhost:8001/api
```

### B. Verify API Calls
1. Open browser DevTools → Network tab
2. Perform a login action
3. Look for requests like:
   - `GET http://localhost:8001/api/...`
   - Confirm URL uses `VITE_API_URL` environment variable

### C. Build Test (Optional)
```bash
npm run build
npm run preview
# Test production build locally
```

---

## 🚀 Step 2: Deploy to Vercel

### A. Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub

### B. Create New Project
1. Click **"New Project"**
2. Select your GitHub repository (AI-Interview-Neuro-Sync)
3. Select root directory: `./frontendreact`

### C. Configure Build Settings

**Framework Preset**: Vite

**Build Command**:
```
npm run build
```

**Output Directory**:
```
dist
```

**Install Command**:
```
npm install
```

---

## 🚀 Step 3: Add Environment Variables to Vercel

1. Go to your Vercel project
2. Settings → **Environment Variables**
3. Add new variable:
   ```
   VITE_API_URL = https://your-backend.onrender.com/api
   ```
   (Replace `your-backend` with your actual Render domain)

4. **Important**: Make sure it's available in:
   - ✅ Production
   - ✅ Preview
   - ✅ Development (optional)

5. Click **"Add"**

---

## ✅ Step 4: Verify Deployment

### Test Frontend is Running
```bash
curl https://your-frontend.vercel.app
# Should return HTML content (200 OK)
```

### Test API Connection
1. Go to https://your-frontend.vercel.app
2. Open Browser DevTools → Network tab
3. Try to login
4. Check that API calls go to:
   - ✅ `https://your-backend.onrender.com/api/...`
   - ❌ NOT `http://localhost:8001/api/...`

### Check Vercel Logs
1. Go to your project on Vercel
2. Click **"Deployments"** tab
3. View logs for any errors

---

## 📝 Environment Variables Reference

| Variable | Value | Example |
|----------|-------|---------|
| `VITE_API_URL` | Backend API URL | `https://neurosync-backend.onrender.com/api` |

---

## 🔐 CORS Configuration (Django Backend)

For the frontend to communicate with backend, Django must allow it:

**In backend environment variables on Render:**
```
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
CSRF_TRUSTED_ORIGINS=https://your-frontend.vercel.app
```

**Important**: 
- URLs must be HTTPS
- No trailing slash
- Must match exactly

---

## 🔄 Deploying Updates

### After making code changes:

1. **Commit and push to GitHub**:
```bash
git add .
git commit -m "Your message"
git push origin main
```

2. **Vercel auto-deploys** on push
   - Check the **"Deployments"** tab
   - Green checkmark = success ✅
   - Red X = needs investigation ❌

3. **View live changes**:
   - Go to your Vercel project URL
   - Wait for deployment to complete

---

## 🧪 Testing Common Issues

### Issue: API calls still using localhost in production
**Solution**:
1. Check Vercel environment variable is set
2. Redeploy project
3. Hard refresh browser (Ctrl+Shift+R)
4. Check Network tab to verify URL

### Issue: CORS errors
**Solution**:
1. Update `CORS_ALLOWED_ORIGINS` in Django (Render)
2. Make sure it matches your Vercel domain exactly
3. Restart Django service on Render

### Issue: 403 CSRF Token errors
**Solution**:
1. Update `CSRF_TRUSTED_ORIGINS` in Django
2. Both should match your Vercel frontend domain
3. Ensure both are HTTPS

### Issue: Build failing in Vercel
**Solution**:
1. Check **"Deployments"** → **"Build Logs"**
2. Look for npm install or build errors
3. Verify `package.json` has correct dependencies
4. Check for TypeScript errors: `npm run build` locally

---

## 📚 Additional Resources

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Vercel Deployment Guide](https://vercel.com/docs/concepts/deployments/overview)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [React + Vite Guide](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts)

---

## ✨ You're Done! 🎉

Your React frontend is now deployed on Vercel!

**Next Step**: Configure both frontend (Vercel) and backend (Render) to communicate:
1. Get Vercel frontend URL: `https://your-frontend.vercel.app`
2. Get Render backend URL: `https://your-backend.onrender.com`
3. Update environment variables in both platforms
4. Test API calls work end-to-end

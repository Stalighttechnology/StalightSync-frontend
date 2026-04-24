# Frontend Environment Configuration Guide

## 📝 Overview

The frontend uses environment variables to configure the backend API URL. This allows seamless switching between development and production environments.

---

## 🔧 Local Development Setup

### 1. Create `.env` file

The `.env` file is already created in `frontendreact/` with:

```
VITE_API_URL=http://localhost:8001/api
```

This tells the frontend to connect to the local Django backend on port 8001.

### 2. How it Works

All API calls use the `authenticatedFetch` function which reads from:

```typescript
const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8001/api'
```

**Fallback**: If `VITE_API_URL` is not set, defaults to `http://localhost:8001/api`

---

## 🚀 Production Setup (Vercel)

### 1. Don't commit `.env`

The `.env` file is in `.gitignore` - don't push it to GitHub.

### 2. Set Environment Variables in Vercel

1. Go to **Vercel Dashboard** → Your Project
2. Settings → **Environment Variables**
3. Add:
   ```
   VITE_API_URL = https://your-backend.onrender.com/api
   ```
   (Replace `your-backend` with actual Render domain)

4. Redeploy to apply changes

---

## ✅ API Call Usage

### ✅ CORRECT - Using Environment Variable

```typescript
// Automatically uses import.meta.env.VITE_API_URL
const response = await authenticatedFetch('users/profile')
const response = await authenticatedFetch('api/interviews')
const response = await apiFetch('auth/login', { method: 'POST', body: JSON.stringify(data) })
```

### ❌ WRONG - Hardcoded localhost

```typescript
// Don't do this!
fetch('http://localhost:8001/api/users/profile')
fetch('http://127.0.0.1:8001/api/interviews')
```

---

## 📍 Files That Use VITE_API_URL

| File | Purpose |
|------|---------|
| `src/lib/api.ts` | Main API wrapper function |
| `src/pages/public/CompanyRequest.tsx` | Company request page API calls |
| `src/pages/admin/OnboardingRequests.tsx` | Admin onboarding requests |
| *(All other files use `authenticatedFetch`)* | Uses the wrapper function |

---

## 🧪 Testing

### Test Local Connection
```bash
cd frontendreact
npm run dev
# Should connect to http://localhost:8001/api
# Check browser console logs: [authenticatedFetch] Fetching: ...
```

### Test Production Connection
- After deploying to Vercel with `VITE_API_URL` set
- Frontend should connect to Render backend
- Check browser Network tab → API calls should go to `https://your-backend.onrender.com/api`

---

## 🐛 Troubleshooting

### API calls still going to localhost in production?
1. **Verify Vercel environment variable** is set
2. **Redeploy** the project
3. **Hard refresh** browser (Ctrl+Shift+R)
4. Check **Network tab** to verify URL

### CORS errors?
1. Make sure `CORS_ALLOWED_ORIGINS` in Django includes the frontend URL
2. Frontend URL should be `https://your-frontend.vercel.app` (no trailing slash)
3. Django backend should be on HTTPS (Render auto-provides this)

### 403 CSRF token errors?
1. Ensure `CSRF_TRUSTED_ORIGINS` in Django includes frontend domain
2. Cookies should have `secure` flag (auto-set by Render HTTPS)

---

## 📋 Environment Variable Reference

| Variable | Dev Value | Production Value |
|----------|-----------|------------------|
| `VITE_API_URL` | `http://localhost:8001/api` | `https://your-backend.onrender.com/api` |

---

## 🔐 Security Notes

✅ **Good Practice:**
- Store sensitive URLs in environment variables
- Different URLs for dev/staging/production
- Never commit `.env` to GitHub

❌ **Bad Practice:**
- Hardcoding backend URL in code
- Using localhost URL in production
- Committing `.env` file to repository

---

## 📚 Related Files

- [Backend Render Deployment](../backend/RENDER_DEPLOYMENT.md)
- [Vite Environment Variables Docs](https://vitejs.dev/guide/env-and-mode.html)

---

✨ Frontend is ready for both local development and production deployment!

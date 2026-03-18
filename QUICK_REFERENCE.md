# Quick Reference Guide

## One-Command Startup

### Terminal 1: Backend
```bash
cd server && npm install && npm run dev
```

### Terminal 2: Frontend  
```bash
cd client && npm install && npm run dev
```

Then visit: `http://localhost:5173`

## Key URLs

| Purpose | URL |
|---------|-----|
| Home | http://localhost:5173/ |
| User Register | http://localhost:5173/register |
| User Login | http://localhost:5173/login |
| Products | http://localhost:5173/products |
| Admin Login | http://localhost:5173/admin/login |
| Admin Dashboard | http://localhost:5173/admin/dashboard |
| Backend API | http://localhost:5000/api |

## Default Credentials

**Admin Account:**
- Email: `admin@ecommerce.com`
- Password: `Admin@123456`

## Essential Commands

```bash
# Backend
npm run dev          # Start development server
npm start           # Start production server

# Frontend
npm run dev         # Start development server
npm run build       # Build for production
npm run preview     # Preview production build
```

## Architecture Overview

```
Frontend (React + TS + Vite)
    ├─ AuthContext → JWT Token Management
    ├─ ProtectedRoute → Role-based Access
    └─ API Service → Axios Interceptors

Backend (Express + MongoDB)
    ├─ Auth Routes → JWT Generation
    ├─ Protected Routes → Middleware Validation
    └─ Database → User, Product, Order Models
```

## Authentication Flow

```
1. User submits credentials
   ↓
2. Backend validates & hashes password
   ↓
3. JWT token generated
   ↓
4. Token stored in localStorage
   ↓
5. Token sent in headers for protected requests
   ↓
6. Middleware validates token & role
   ↓
7. Grant/Deny access
```

## Common Tasks

### Add New Protected Page
1. Create page component in `src/pages/`
2. Import `ProtectedRoute`
3. Wrap route in `App.tsx`
```tsx
<Route path="/path" element={
  <ProtectedRoute>
    <YourPage />
  </ProtectedRoute>
} />
```

### Call API
```tsx
import { productService } from '../services/api';

// In component
const response = await productService.getAll();
```

### Get Current User
```tsx
import { useAuth } from '../context/AuthContext';

const { user, token } = useAuth();
```

### Update Cart
```tsx
import { useCart } from '../context/CartContext';

const { addToCart, removeFromCart, items } = useCart();
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| MongoDB not connecting | Start MongoDB: `mongod` |
| Port 5000 in use | Kill process or change PORT in .env |
| CORS errors | Check server CORS config in index.js |
| Token expired | Log out and log back in |
| Page shows 404 | Check route in App.tsx |
| API returns 401 | Token missing or invalid |
| API returns 403 | Admin role required |

## File Locations

| What | Where |
|------|-------|
| Auth Context | `client/src/context/AuthContext.tsx` |
| API Services | `client/src/services/api.ts` |
| Protected Routes | `client/src/components/ProtectedRoute.tsx` |
| Backend Routes | `server/routes/*.js` |
| Database Models | `server/models/*.js` |
| Auth Middleware | `server/middlewares/auth.js` |
| Environment Config | `.env` (backend), `.env.local` (frontend) |

## Database Models

### User
```javascript
{ name, email, password, role, phone, address, status, createdAt }
```

### Product
```javascript
{ name, description, price, category, stock, imageUrl, isActive, createdAt }
```

### Order
```javascript
{ userId, items, totalAmount, shippingAddress, paymentMethod, orderStatus, createdAt }
```

## API Response Format

All successful responses:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* ... */ }
}
```

All error responses:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Git Workflow

```bash
# View changes
git status

# Add changes
git add .

# Commit
git commit -m "Feature description"

# Push
git push origin main
```

## Performance Tips

1. Use lazy loading for pages
2. Cache API responses when possible
3. Use React.memo for expensive components
4. Minimize re-renders with proper dependencies
5. Use code splitting in Vite

## Security Checklist

- [ ] JWT_SECRET changed in production
- [ ] MONGO_URI uses Atlas (production)
- [ ] CORS origins updated to production domains
- [ ] Password requirements enforced
- [ ] API inputs validated
- [ ] Sensitive data not logged
- [ ] HTTPS enforced in production

## Deployment Checklist

### Backend
- [ ] Create `.env` with production values
- [ ] Test all API endpoints
- [ ] Set up MongoDB Atlas
- [ ] Configure CORS origins
- [ ] Deploy to Heroku/Railway/AWS

### Frontend
- [ ] Update API URL in `.env.local`
- [ ] Test all pages
- [ ] Build: `npm run build`
- [ ] Deploy to Vercel/Netlify

## Additional Resources

- React: https://react.dev
- Express: https://expressjs.com
- MongoDB: https://docs.mongodb.com
- JWT: https://jwt.io
- Tailwind: https://tailwindcss.com

## Contact & Support

For issues:
1. Check server console for errors
2. Check browser console for errors
3. Review .env configuration
4. Verify MongoDB connection
5. Check API response in Network tab

---

**Last Updated**: 2026-02-02  
**Version**: 1.0.0

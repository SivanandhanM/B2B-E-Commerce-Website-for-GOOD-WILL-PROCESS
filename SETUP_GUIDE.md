# Installation & Testing Guide

## Quick Start

### Step 1: Backend Setup

```bash
cd server
npm install
```

**Create `.env` file** (if not exists):
```env
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d
PORT=5000
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
```

**Start MongoDB** (if local):
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
mongod
```

**Start server**:
```bash
npm run dev
```

### Step 2: Frontend Setup

```bash
cd client
npm install
```

**Create `.env.local` file**:
```env
VITE_API_URL=http://localhost:5000/api
```

**Start frontend**:
```bash
npm run dev
```

## Default Credentials

### Admin Account
- **Email**: admin@ecommerce.com
- **Password**: Admin@123456

### Test User Account
You can create one by registering at `/register`

## Testing Flow

### 1. Admin Flow
1. Go to `http://localhost:5173/admin/login`
2. Enter admin credentials
3. You should be redirected to `/admin/dashboard`
4. Verify dashboard loads

### 2. User Flow
1. Go to `http://localhost:5173/register`
2. Create a new account
3. Log in with your credentials
4. You should be on the home page
5. Browse products at `/products`

### 3. Product Management (Admin)
- Products API available at `/api/products`
- Only admins can create/edit/delete

### 4. Orders
- Users can place orders (requires cart implementation)
- Admins can view all orders and update status

## API Testing with cURL/Postman

### User Registration
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "1234567890"
}
```

### User Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}
```

### Admin Login
```bash
POST http://localhost:5000/api/admin/auth/login
Content-Type: application/json

{
  "email": "admin@ecommerce.com",
  "password": "Admin@123456"
}
```

### Get Products
```bash
GET http://localhost:5000/api/products
```

### Create Product (Admin Only)
```bash
POST http://localhost:5000/api/products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Test Product",
  "description": "A test product",
  "price": 99.99,
  "category": "textiles",
  "stock": 100,
  "imageUrl": "https://example.com/image.jpg"
}
```

### Create Order (User Only)
```bash
POST http://localhost:5000/api/orders
Authorization: Bearer <user_token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "<product_id>",
      "productName": "Product Name",
      "quantity": 2,
      "price": 99.99,
      "subtotal": 199.98
    }
  ],
  "totalAmount": 199.98,
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card"
}
```

## Common Issues & Solutions

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Start MongoDB service
```bash
# macOS
brew services start mongodb-community

# Check if running
ps aux | grep mongod
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Kill process or change PORT
```bash
# Find process on port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

### CORS Errors
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Check server CORS configuration in `index.js`

### Token Expired
**Solution**: Log out and log back in

## Environment Variables Reference

### Backend (.env)
| Variable | Description | Default |
|----------|-------------|---------|
| MONGO_URI | MongoDB connection string | Required |
| JWT_SECRET | Secret key for JWT signing | Required |
| JWT_EXPIRE | Token expiration time | 7d |
| PORT | Server port | 5000 |
| CLIENT_URL | Frontend client URL | http://localhost:5173 |
| ADMIN_URL | Admin portal URL | http://localhost:5174 |

### Frontend (.env.local)
| Variable | Description | Default |
|----------|-------------|---------|
| VITE_API_URL | Backend API base URL | http://localhost:5000/api |

## File Structure Check

Verify these key files exist:

**Server**:
- [ ] `server/.env`
- [ ] `server/index.js`
- [ ] `server/models/User.js`
- [ ] `server/models/Product.js`
- [ ] `server/models/Order.js`
- [ ] `server/routes/auth.js`
- [ ] `server/routes/admin-auth.js`
- [ ] `server/routes/products.js`
- [ ] `server/routes/orders.js`
- [ ] `server/middlewares/auth.js`

**Client**:
- [ ] `client/.env.local`
- [ ] `client/src/context/AuthContext.tsx`
- [ ] `client/src/context/AdminAuthContext.tsx`
- [ ] `client/src/components/ProtectedRoute.tsx`
- [ ] `client/src/components/AdminProtectedRoute.tsx`
- [ ] `client/src/services/api.ts`
- [ ] `client/src/pages/Login.tsx`
- [ ] `client/src/pages/Register.tsx`
- [ ] `client/src/pages/Products.tsx`
- [ ] `client/src/pages/admin/AdminLogin.tsx`

## Verification Checklist

After setup, verify:

- [ ] Backend server starts without errors
- [ ] Frontend loads at http://localhost:5173
- [ ] Admin can log in at /admin/login
- [ ] Admin dashboard is accessible
- [ ] User can register at /register
- [ ] User can log in at /login
- [ ] Products page loads at /products
- [ ] API endpoints respond correctly
- [ ] Database connection established

## Next Steps

1. Implement remaining pages (Cart, Checkout, Orders)
2. Add product images upload
3. Implement payment gateway
4. Add email notifications
5. Set up admin analytics
6. Add product reviews
7. Implement wish list
8. Add search and filters
9. Create mobile responsive design
10. Set up CI/CD pipeline

## Support

For issues or questions:
1. Check logs in terminal
2. Verify .env files are correct
3. Ensure MongoDB is running
4. Check that ports 5000 and 5173 are available
5. Review console errors in browser DevTools

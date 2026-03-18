# E-Commerce Platform - Complete Refactor

A production-ready e-commerce platform built with React, TypeScript, Vite, Node.js, Express, and MongoDB.

## Features

### Authentication & Authorization
- JWT-based authentication with secure token management
- Role-based access control (Admin, User)
- Auto-logout on token expiry
- Protected routes with role validation
- Secure password hashing with bcrypt

### Admin Portal
- Admin dashboard with statistics
- Product management (CRUD operations)
- Order management with status tracking
- User management
- Secure admin-only access

### E-Commerce Store
- Product catalog with search and filtering
- Product detail pages
- Shopping cart functionality
- Checkout flow
- Order placement and history
- User account management

## Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Tailwind CSS** - Styling
- **React Router v7** - Routing
- **Axios** - HTTP client
- **Context API** - State management
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

## Project Structure

```
client/
├── src/
│   ├── components/        # Reusable components
│   │   ├── ProtectedRoute.tsx
│   │   └── AdminProtectedRoute.tsx
│   ├── context/           # Context providers
│   │   ├── AuthContext.tsx
│   │   └── AdminAuthContext.tsx
│   ├── pages/            # Page components
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Products.tsx
│   │   └── admin/
│   │       ├── AdminLogin.tsx
│   │       └── AdminDashboard.tsx
│   ├── services/         # API services
│   │   └── api.ts
│   └── App.tsx

server/
├── models/              # MongoDB schemas
│   ├── User.js
│   ├── Product.js
│   ├── Order.js
│   └── OrderItem.js
├── routes/              # API endpoints
│   ├── auth.js
│   ├── admin-auth.js
│   ├── products.js
│   └── orders.js
├── middlewares/         # Custom middleware
│   └── auth.js
├── index.js            # Server entry point
└── .env                # Environment variables
```

## Setup Instructions

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```env
   MONGO_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_jwt_secret_key_change_in_production
   JWT_EXPIRE=7d
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ADMIN_URL=http://localhost:5174
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env.local file**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   Client runs on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify token
- `POST /api/auth/logout` - Logout

### Admin Authentication
- `POST /api/admin/auth/login` - Admin login
- `GET /api/admin/auth/verify` - Verify admin token
- `POST /api/admin/auth/logout` - Admin logout

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/user/my-orders` - Get user's orders
- `GET /api/orders` - Get all orders (Admin)
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (Admin)
- `PUT /api/orders/:id/payment` - Update payment status (Admin)

## Default Admin Account

**Email:** admin@ecommerce.com  
**Password:** Admin@123456

## Key Concepts Implemented

### 1. JWT Authentication
- Tokens stored in localStorage
- Auto-logout on token expiry
- Refresh token logic available for enhancement

### 2. Role-Based Access Control
- Admin role has full platform access
- User role limited to customer features
- Protected routes validate roles before rendering

### 3. Protected Routes
- `ProtectedRoute` - For user-authenticated pages
- `AdminProtectedRoute` - For admin-only pages
- Automatic redirects for unauthorized access

### 4. Error Handling
- API error interceptors
- User-friendly error messages
- Loading states for async operations

### 5. State Management
- Context API for auth state
- Cart context for shopping functionality
- Proper provider hierarchy

## Authentication Flow

### User Registration & Login
1. User submits credentials
2. Backend validates and hashes password
3. JWT token generated and returned
4. Token stored in localStorage
5. User redirected to dashboard

### Admin Login
1. Admin submits email/password
2. Backend verifies admin role
3. JWT token generated
4. Admin dashboard becomes accessible
5. Protected routes enforce admin role

## Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'admin' | 'user',
  phone: String,
  address: Object,
  status: 'active' | 'inactive' | 'suspended',
  lastLogin: Date,
  createdAt: Date
}
```

### Product
```javascript
{
  name: String,
  description: String,
  price: Number,
  category: String,
  stock: Number,
  imageUrl: String,
  sku: String,
  isActive: Boolean,
  createdAt: Date
}
```

### Order
```javascript
{
  userId: ObjectId,
  items: Array,
  totalAmount: Number,
  shippingAddress: Object,
  paymentMethod: String,
  paymentStatus: String,
  orderStatus: String,
  timeline: Array,
  createdAt: Date
}
```

## Best Practices Implemented

1. **TypeScript** - Type safety throughout
2. **Clean Code** - Readable, maintainable code
3. **Error Handling** - Comprehensive error management
4. **Security** - Password hashing, JWT, CORS
5. **Scalability** - Modular structure, easy to extend
6. **Performance** - Lazy loading, code splitting
7. **Validation** - Input validation on frontend & backend
8. **Comments** - Clear code documentation

## Future Enhancements

1. Payment gateway integration (Stripe, PayPal)
2. Email notifications
3. Product reviews and ratings
4. Wishlist functionality
5. Admin analytics and reporting
6. Email verification
7. Password reset functionality
8. Order cancellation and returns
9. Product recommendations
10. Inventory alerts

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGO_URI in .env
- Verify connection string format

### CORS Errors
- Check allowed origins in server/index.js
- Verify correct frontend/admin URLs

### Token Expiry
- Users will be auto-logged out
- Clear localStorage and login again

### Port Already in Use
- Change PORT in .env
- Check if another process is using the port

## Contributing

This is a complete refactored project ready for production. Follow the code style and structure when adding new features.

## License

Proprietary - All rights reserved.

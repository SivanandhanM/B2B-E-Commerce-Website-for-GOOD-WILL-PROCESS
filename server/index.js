const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const compression = require('compression');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(compression());

// CORS Configuration for Multiple Frontends
const allowedOrigins = [
    'http://localhost:5173',  // Client app
    'http://localhost:5174',  // Admin portal
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    process.env.CLIENT_URL,   // Production client URL
    process.env.ADMIN_URL     // Production admin URL
].filter(Boolean); // Remove undefined values

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());

// Database Connection
const seedDatabase = require('./seedDatabase');

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        await seedDatabase();
    })
    .catch(err => console.log('MongoDB Error:', err));

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true
    }
});

io.on('connection', (socket) => {
    console.log('User Connected:', socket.id);

    // Join Rooms
    socket.on('join_room', (data) => {
        // data can be { userId: '...'} or { role: 'admin' }
        if (data.role === 'admin') {
            socket.join('admin_room');
            console.log(`Socket ${socket.id} joined admin_room`);
        } else if (data.userId) {
            socket.join(`user_${data.userId}`);
            console.log(`Socket ${socket.id} joined user_${data.userId}`);
        }
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
    });
});

// Make io accessible in routes
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.get('/', (req, res) => {
    res.send('E-Commerce Platform API is Running');
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin/auth', require('./routes/admin-auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/services', require('./routes/services'));
app.use('/api/quotes', require('./routes/quotes'));
app.use('/api/prices', require('./routes/prices'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/user', require('./routes/user'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/chatbot', require('./routes/chatbot'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

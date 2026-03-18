require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find().sort({ createdAt: -1 });
        console.log(`Total users: ${users.length}`);
        users.forEach(u => {
            console.log(`Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`);
        });
        await mongoose.connection.close();
    } catch (err) {
        console.error(err);
    }
}
checkUsers();

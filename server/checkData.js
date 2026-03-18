require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Quote = require('./models/Quote');

async function checkData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const quotes = await Quote.find().populate('userId').limit(5);
        console.log('Recent quotes:');
        quotes.forEach(q => {
            console.log(`Quote ID: ${q._id}, Status: ${q.status}, User Email: ${q.userId ? q.userId.email : 'N/A'}`);
        });

        await mongoose.connection.close();
    } catch (err) {
        console.error(err);
    }
}
checkData();

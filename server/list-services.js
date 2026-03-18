const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const Service = require('./models/Service');
    const services = await Service.find().lean();
    console.log('=== Services in Database ===\n');
    services.slice(0, 15).forEach((s, i) => {
      console.log(`${i+1}. ${s.name}`);
    });
    console.log(`\nTotal: ${services.length} services`);
    process.exit(0);
  })
  .catch(err => {
    console.log('Error:', err.message);
    process.exit(1);
  });

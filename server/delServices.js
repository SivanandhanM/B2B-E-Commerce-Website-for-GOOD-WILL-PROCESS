const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGO_URI).then(async () => {
    const Service = require('./models/Service');
    const allowedNames = ['Lycra Ribbon Fabric', 'Single Jersey Fabric', 'Interlock Fabric', 'Loop Knit Fabric', 'Derby Fabric'];
    const result = await Service.deleteMany({ name: { $nin: allowedNames } });
    console.log('Deleted services:', result.deletedCount);
    process.exit(0);
}).catch(console.error);

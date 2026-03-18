const mongoose = require('mongoose');
const Service = require('./models/Service');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dyeing-platform';

const newServices = [
    {
        name: 'Single Jersey Fabric',
        description: 'High-quality single jersey fabric dyeing service',
        category: 'Fabric Dyeing',
        indicativePrice: 100,
        unit: 'kg',
        materialType: 'Fabric',
        isActive: true
    },
    {
        name: 'Interlock Fabric',
        description: 'Professional interlock fabric dyeing with precision color matching',
        category: 'Fabric Dyeing',
        indicativePrice: 120,
        unit: 'kg',
        materialType: 'Fabric',
        isActive: true
    },
    {
        name: 'Loop Knit Fabric',
        description: 'Specialized loop knit fabric dyeing service',
        category: 'Fabric Dyeing',
        indicativePrice: 115,
        unit: 'kg',
        materialType: 'Fabric',
        isActive: true
    },
    {
        name: 'Lycra Fabric',
        description: 'Premium lycra/elastane fabric dyeing with color permanence',
        category: 'Fabric Dyeing',
        indicativePrice: 150,
        unit: 'kg',
        materialType: 'Fabric',
        isActive: true
    },
    {
        name: 'Derby Fabric',
        description: 'Technical derby fabric dyeing service',
        category: 'Fabric Dyeing',
        indicativePrice: 130,
        unit: 'kg',
        materialType: 'Fabric',
        isActive: true
    }
];

const updateServices = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing services
        const deleteResult = await Service.deleteMany({});
        console.log(`Deleted ${deleteResult.deletedCount} old services`);

        // Insert new services
        const insertedServices = await Service.insertMany(newServices);
        console.log(`Created ${insertedServices.length} new services:`);
        insertedServices.forEach((service) => {
            console.log(`  - ${service.name} (₹${service.indicativePrice}/${service.unit})`);
        });

        console.log('\nServices updated successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error updating services:', error.message);
        process.exit(1);
    }
};

updateServices();

const mongoose = require('mongoose');
const Service = require('./models/Service');
require('dotenv').config();

const services = [
    {
        name: 'Single Jersey Fabric Dyeing',
        description: 'High-quality dyeing service for single jersey fabric. Suitable for t-shirts, undergarments, and casual wear. Available in a wide range of colors with excellent color fastness.',
        category: 'Knit Dyeing',
        basePrice: 120,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Interlock Fabric Dyeing',
        description: 'Premium dyeing service for interlock fabric. Double-knit fabric ideal for polo shirts, sportswear, and baby clothing. Ensures uniform color penetration on both sides.',
        category: 'Knit Dyeing',
        basePrice: 140,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Loop Knit Fabric Dyeing',
        description: 'Professional dyeing service for loop knit (french terry) fabric. Perfect for sweatshirts, hoodies, and joggers. Maintains the soft looped texture after dyeing.',
        category: 'Knit Dyeing',
        basePrice: 150,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Lycra Ribbon Fabric Dyeing',
        description: 'Specialized dyeing service for lycra ribbon fabric with spandex content. Ideal for activewear, swimwear, and stretchable garments. Maintains elasticity after dyeing.',
        category: 'Specialty Dyeing',
        basePrice: 180,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Derby Fabric Dyeing',
        description: 'Expert dyeing service for derby (rib) fabric. Commonly used for collars, cuffs, and trims. Provides excellent stretch recovery and color consistency.',
        category: 'Knit Dyeing',
        basePrice: 130,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Cotton Reactive Dyeing',
        description: 'High-quality reactive dyeing for cotton fabrics with excellent color fastness and vibrant shades.',
        category: 'Cotton Dyeing',
        basePrice: 85,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Polyester HTHP Dyeing',
        description: 'High Temperature High Pressure dyeing for polyester fabrics ensuring deep penetration and durability.',
        category: 'Polyester Dyeing',
        basePrice: 95,
        materialType: 'Fabric',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Yarn Dyeing - Cotton',
        description: 'Premium yarn dyeing service for cotton yarns with uniform color distribution.',
        category: 'Yarn Dyeing',
        basePrice: 90,
        materialType: 'Yarn',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Blended Fabric Dyeing',
        description: 'Specialized dyeing for cotton-polyester and other blended fabrics.',
        category: 'Blended Dyeing',
        basePrice: 85,
        materialType: 'Both',
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Discharge Printing',
        description: 'Advanced discharge printing technique for vibrant prints on dark fabrics.',
        category: 'Printing',
        basePrice: 100,
        materialType: 'Fabric',
        unit: 'meter',
        isActive: true
    }
];

const seedServices = async () => {
    try {
        const existingServices = await Service.countDocuments();
        if (existingServices > 0) {
            console.log(`✓ Database already has ${existingServices} services`);
            return;
        }

        const result = await Service.insertMany(services);
        console.log(`✓ Successfully seeded ${result.length} services to the database!`);
    } catch (err) {
        console.error('Error seeding services:', err.message);
    }
};

// If running as standalone script
if (require.main === module) {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log('MongoDB Connected');
            return seedServices();
        })
        .then(() => {
            console.log('Seed complete');
            process.exit();
        })
        .catch(err => {
            console.error('Error:', err);
            process.exit(1);
        });
}

module.exports = seedServices;

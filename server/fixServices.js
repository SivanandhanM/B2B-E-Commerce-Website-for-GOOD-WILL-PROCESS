const mongoose = require('mongoose');
const Service = require('./models/Service');
require('dotenv').config({ path: './.env' });

const currentProducts = [
    {
        name: 'Derby Fabric',
        imageUrl: '/photos/derby%20fabrics.jpg.jpeg',
        description: 'Tightly woven, heavy-duty fabric perfect for uniforms and workwear with excellent color retention.',
        category: 'Dyeing',
        basePrice: 150,
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Interlock Fabric',
        imageUrl: '/photos/interlock%20dyeing.avif',
        description: 'Smooth double-knit fabric with even surface on both sides, ideal for quality T-shirts and sportswear.',
        category: 'Dyeing',
        basePrice: 140,
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Loop Knit Fabric',
        imageUrl: '/photos/loopknit.jpg.jpeg',
        description: 'Soft looped texture fabric popular for sweatshirts and hoodies with excellent absorbency.',
        category: 'Dyeing',
        basePrice: 160,
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Lycra Ribbon Fabric',
        imageUrl: '/photos/lycra%20ribbon.jpeg',
        description: 'Stretch ribbon fabric with elastane blend for form-fitting apparel and activewear.',
        category: 'Dyeing',
        basePrice: 180,
        unit: 'kg',
        isActive: true
    },
    {
        name: 'Single Jersey Fabric',
        imageUrl: '/photos/Single-Jersey-Fabrics.jpeg',
        description: 'Lightweight, breathable knit fabric widely used for everyday T-shirts and casual wear.',
        category: 'Dyeing',
        basePrice: 120,
        unit: 'kg',
        isActive: true
    }
];

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        await Service.deleteMany({});
        console.log('Deleted old products');
        await Service.insertMany(currentProducts);
        console.log('Inserted current products');
        process.exit();
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });

const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    const User = require('./models/User');
    const Service = require('./models/Service');
    const Product = require('./models/Product');

    // Seed Users
    const adminEmail = 'admin@ecommerce.com';
    const userEmails = [
      'user1@example.com',
      'user2@example.com',
      'user3@example.com'
    ];

    // Check and create admin
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const salt = await bcryptjs.genSalt(10);
      const hashedPassword = await bcryptjs.hash('Admin@123456', salt);

      admin = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin',
        status: 'active'
      });
      console.log('✓ Admin user created');
    } else {
      console.log('✓ Admin user already exists');
    }

    // Check and create test users
    for (const userEmail of userEmails) {
      let user = await User.findOne({ email: userEmail });
      if (!user) {
        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash('User@123456', salt);

        user = await User.create({
          name: userEmail.split('@')[0].charAt(0).toUpperCase() + userEmail.split('@')[0].slice(1),
          email: userEmail,
          password: hashedPassword,
          phone: '9876543210',
          role: 'user',
          status: 'active',
          address: {
            street: '123 Main St',
            city: 'Mumbai',
            state: 'Maharashtra',
            zipCode: '400001',
            country: 'India'
          }
        });
        console.log(`✓ User created: ${userEmail}`);
      }
    }

    // Seed Services
    const services = [
      {
        name: 'Lycra Ribbon Fabric',
        description: 'Premium Lycra Ribbon Fabric with excellent stretch and durability.',
        category: 'Fabric',
        basePrice: 120,
        imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=400',
        isActive: true,
        materialType: 'Fabric',
        unit: 'kg'
      },
      {
        name: 'Single Jersey Fabric',
        description: 'Fine knit Single Jersey Fabric, perfect for comfortable apparel.',
        category: 'Fabric',
        basePrice: 150,
        imageUrl: 'https://images.unsplash.com/photo-1524383537042-5a5dd82aee4e?auto=format&fit=crop&q=80&w=400',
        isActive: true,
        materialType: 'Fabric',
        unit: 'kg'
      },
      {
        name: 'Interlock Fabric',
        description: 'Double-knit Interlock Fabric with a smooth surface on both sides.',
        category: 'Fabric',
        basePrice: 180,
        imageUrl: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&q=80&w=400',
        isActive: true,
        materialType: 'Fabric',
        unit: 'kg'
      },
      {
        name: 'Loop Knit Fabric',
        description: 'High-quality Loop Knit Fabric for casual and athletic wear.',
        category: 'Fabric',
        basePrice: 160,
        imageUrl: 'https://images.unsplash.com/photo-1528476513691-07e6f563d97f?auto=format&fit=crop&q=80&w=400',
        isActive: true,
        materialType: 'Fabric',
        unit: 'kg'
      },
      {
        name: 'Derby Fabric',
        description: 'Textured Derby Fabric suitable for premium garment construction.',
        category: 'Fabric',
        basePrice: 140,
        imageUrl: 'https://images.unsplash.com/photo-1584290867415-527a8475726d?auto=format&fit=crop&q=80&w=400',
        isActive: true,
        materialType: 'Fabric',
        unit: 'kg'
      }
    ];

    // Delete any services not in the allowed list to satisfy "delete balance products"
    const allowedNames = services.map(s => s.name);
    await Service.deleteMany({ name: { $nin: allowedNames } });

    for (const service of services) {
      const existingService = await Service.findOne({ name: service.name });
      if (!existingService) {
        await Service.create(service);
        console.log(`✓ Service created: ${service.name}`);
      }
    }

    // Seed Products
    const products = [
      {
        name: 'White Cotton Fabric',
        description: 'Premium quality white cotton fabric for dyeing. 100% pure cotton material.',
        category: 'fabrics',
        price: 150,
        stock: 100,
        imageUrl: 'https://placehold.co/400x300?text=Cotton+Fabric'
      },
      {
        name: 'Polyester Blend Fabric',
        description: 'Durable polyester blend fabric with excellent color retention properties.',
        category: 'fabrics',
        price: 180,
        stock: 50,
        imageUrl: 'https://placehold.co/400x300?text=Polyester+Fabric'
      },
      {
        name: 'Premium Textiles',
        description: 'High-quality textile materials for professional dyeing operations.',
        category: 'textiles',
        price: 200,
        stock: 75,
        imageUrl: 'https://placehold.co/400x300?text=Textiles'
      }
    ];

    for (const product of products) {
      const existingProduct = await Product.findOne({ name: product.name });
      if (!existingProduct) {
        await Product.create(product);
        console.log(`✓ Product created: ${product.name}`);
      }
    }

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  }
};

module.exports = seedDatabase;

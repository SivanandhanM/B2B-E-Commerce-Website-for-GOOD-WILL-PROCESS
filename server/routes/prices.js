const express = require('express');
const router = express.Router();
const Price = require('../models/Price');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

// ============================================
// PUBLIC ROUTES
// ============================================

// Get all active prices (visible to everyone)
router.get('/', async (req, res) => {
  try {
    const prices = await Price.find({ isActive: true })
      .populate('lastUpdatedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(prices);
  } catch (error) {
    console.error('Error fetching prices:', error);
    res.status(500).json({ message: 'Failed to fetch prices', error: error.message });
  }
});

// Get single price by ID
router.get('/:id', async (req, res) => {
  try {
    const price = await Price.findById(req.params.id)
      .populate('lastUpdatedBy', 'name email')
      .populate('priceHistory.updatedBy', 'name email');
    
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }
    
    res.json(price);
  } catch (error) {
    console.error('Error fetching price:', error);
    res.status(500).json({ message: 'Failed to fetch price', error: error.message });
  }
});

// ============================================
// ADMIN ONLY ROUTES
// ============================================

// Create new price (Admin only)
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { serviceName, basePrice, unit, description, category } = req.body;

    // Validation
    if (!serviceName || !basePrice || !unit) {
      return res.status(400).json({
        message: 'Missing required fields: serviceName, basePrice, unit'
      });
    }

    if (basePrice < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    // Check if service already exists
    const existing = await Price.findOne({ serviceName });
    if (existing) {
      return res.status(400).json({
        message: `Price for "${serviceName}" already exists`
      });
    }

    const newPrice = new Price({
      serviceName: serviceName.trim(),
      basePrice,
      unit,
      description: description?.trim() || '',
      category: category || 'General',
      lastUpdatedBy: req.user.id,
      priceHistory: [
        {
          price: basePrice,
          updatedAt: new Date(),
          updatedBy: req.user.id
        }
      ]
    });

    await newPrice.save();
    await newPrice.populate('lastUpdatedBy', 'name email');

    res.status(201).json({
      message: 'Price created successfully',
      price: newPrice
    });
  } catch (error) {
    console.error('Error creating price:', error);
    res.status(500).json({ message: 'Failed to create price', error: error.message });
  }
});

// Update price (Admin only)
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { serviceName, basePrice, unit, description, category, isActive } = req.body;

    const price = await Price.findById(req.params.id);
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    // Update fields
    if (serviceName) {
      // Check for duplicate if service name is changing
      if (serviceName !== price.serviceName) {
        const existing = await Price.findOne({ serviceName });
        if (existing) {
          return res.status(400).json({
            message: `Price for "${serviceName}" already exists`
          });
        }
      }
      price.serviceName = serviceName.trim();
    }

    if (basePrice !== undefined) {
      if (basePrice < 0) {
        return res.status(400).json({ message: 'Price cannot be negative' });
      }
      
      // Add to price history if price changed
      if (basePrice !== price.basePrice) {
        price.priceHistory.push({
          price: basePrice,
          updatedAt: new Date(),
          updatedBy: req.user.id
        });
      }
      price.basePrice = basePrice;
    }

    if (unit) price.unit = unit;
    if (description !== undefined) price.description = description.trim();
    if (category !== undefined) price.category = category;
    if (isActive !== undefined) price.isActive = isActive;

    price.lastUpdatedBy = req.user.id;
    price.updatedAt = new Date();

    await price.save();
    await price.populate('lastUpdatedBy', 'name email');
    await price.populate('priceHistory.updatedBy', 'name email');

    res.json({
      message: 'Price updated successfully',
      price
    });
  } catch (error) {
    console.error('Error updating price:', error);
    res.status(500).json({ message: 'Failed to update price', error: error.message });
  }
});

// Delete price (Admin only)
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const price = await Price.findByIdAndDelete(req.params.id);
    
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    res.json({
      message: 'Price deleted successfully',
      price
    });
  } catch (error) {
    console.error('Error deleting price:', error);
    res.status(500).json({ message: 'Failed to delete price', error: error.message });
  }
});

// Get price by service name
router.get('/service/:serviceName', async (req, res) => {
  try {
    const price = await Price.findOne({
      serviceName: { $regex: req.params.serviceName, $options: 'i' },
      isActive: true
    }).populate('lastUpdatedBy', 'name email');

    if (!price) {
      return res.status(404).json({ message: 'Price not found for this service' });
    }

    res.json(price);
  } catch (error) {
    console.error('Error fetching price:', error);
    res.status(500).json({ message: 'Failed to fetch price', error: error.message });
  }
});

module.exports = router;

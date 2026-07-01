const express = require('express');
const Bike = require('../models/Bike');
const { protect } = require('../middleware/auth');
const { upload, deleteImage, getPublicIdFromUrl } = require('../config/cloudinary');

const router = express.Router();

// @route   GET /api/bikes
// @desc    Get all bikes (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      brand, 
      minPrice, 
      maxPrice, 
      condition,
      search,
      sort,
      page = 1,
      limit = 12,
      active = 'true'
    } = req.query;

    // Build query
    const query = {};
    
    if (active === 'true') {
      query.isActive = true;
    }
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    if (brand && brand !== 'All') {
      query.brand = brand;
    }
    
    if (condition) {
      query.condition = condition;
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort
    let sortOption = { createdAt: -1 };
    if (sort === 'price-low') sortOption = { price: 1 };
    if (sort === 'price-high') sortOption = { price: -1 };
    if (sort === 'year-new') sortOption = { year: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };

    // Execute query with pagination
    const skip = (Number(page) - 1) * Number(limit);
    
    const [bikes, total] = await Promise.all([
      Bike.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit)),
      Bike.countDocuments(query),
    ]);

    res.json({
      bikes,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bikes/featured
// @desc    Get featured bikes
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const bikes = await Bike.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(8);
    res.json(bikes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bikes/brands
// @desc    Get all unique brands
// @access  Public
router.get('/brands', async (req, res) => {
  try {
    const brands = await Bike.distinct('brand');
    res.json(brands);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bikes/:id
// @desc    Get single bike
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }
    
    res.json(bike);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/bikes
// @desc    Create a new bike
// @access  Private (Admin)
router.post('/', protect, upload.array('images', 10), async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      price,
      originalPrice,
      year,
      kmDriven,
      owner,
      condition,
      engine,
      mileage,
      power,
      topSpeed,
      description,
      features,
      isFeatured,
      rating,
    } = req.body;

    // Process uploaded images
    const images = req.files.map(file => ({
      url: file.path,
      publicId: file.filename,
    }));

    const bike = await Bike.create({
      name,
      brand,
      category,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      year: Number(year),
      kmDriven,
      owner,
      condition,
      engine,
      mileage,
      power,
      topSpeed,
      description,
      features: features ? JSON.parse(features) : [],
      images,
      isFeatured: isFeatured === 'true',
      rating: rating ? Number(rating) : 4.5,
    });

    res.status(201).json(bike);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   PUT /api/bikes/:id
// @desc    Update a bike
// @access  Private (Admin)
router.put('/:id', protect, upload.array('images', 10), async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    const {
      name,
      brand,
      category,
      price,
      originalPrice,
      year,
      kmDriven,
      owner,
      condition,
      engine,
      mileage,
      power,
      topSpeed,
      description,
      features,
      isFeatured,
      isActive,
      rating,
      removeImages,
    } = req.body;

    // Handle image removal
    if (removeImages) {
      const imagesToRemove = JSON.parse(removeImages);
      for (const publicId of imagesToRemove) {
        await deleteImage(publicId);
        bike.images = bike.images.filter(img => img.publicId !== publicId);
      }
    }

    // Add new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: file.path,
        publicId: file.filename,
      }));
      bike.images = [...bike.images, ...newImages];
    }

    // Update fields
    bike.name = name || bike.name;
    bike.brand = brand || bike.brand;
    bike.category = category || bike.category;
    bike.price = price ? Number(price) : bike.price;
    bike.originalPrice = originalPrice ? Number(originalPrice) : bike.originalPrice;
    bike.year = year ? Number(year) : bike.year;
    bike.kmDriven = kmDriven || bike.kmDriven;
    bike.owner = owner || bike.owner;
    bike.condition = condition || bike.condition;
    bike.engine = engine || bike.engine;
    bike.mileage = mileage || bike.mileage;
    bike.power = power || bike.power;
    bike.topSpeed = topSpeed || bike.topSpeed;
    bike.description = description !== undefined ? description : bike.description;
    bike.features = features ? JSON.parse(features) : bike.features;
    bike.isFeatured = isFeatured !== undefined ? isFeatured === 'true' : bike.isFeatured;
    bike.isActive = isActive !== undefined ? isActive === 'true' : bike.isActive;
    bike.rating = rating ? Number(rating) : bike.rating;

    const updatedBike = await bike.save();
    res.json(updatedBike);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   DELETE /api/bikes/:id
// @desc    Delete a bike
// @access  Private (Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    // Delete all images from Cloudinary
    for (const image of bike.images) {
      await deleteImage(image.publicId);
    }

    await Bike.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bike deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PATCH /api/bikes/:id/toggle-active
// @desc    Toggle bike active status
// @access  Private (Admin)
router.patch('/:id/toggle-active', protect, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    bike.isActive = !bike.isActive;
    await bike.save();
    
    res.json(bike);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PATCH /api/bikes/:id/toggle-featured
// @desc    Toggle bike featured status
// @access  Private (Admin)
router.patch('/:id/toggle-featured', protect, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    bike.isFeatured = !bike.isFeatured;
    await bike.save();
    
    res.json(bike);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

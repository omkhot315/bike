const express = require('express');
const Category = require('../models/Category');
const Bike = require('../models/Bike');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 });

    // Get bike count per category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const bikeCount = await Bike.countDocuments({ category: cat.name, isActive: true });
        return {
          ...cat.toObject(),
          bikeCount,
        };
      })
    );

    res.json(categoriesWithCount);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private (Admin)
router.post('/', protect, async (req, res) => {
  try {
    const { name, icon } = req.body;

    const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (exists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = await Category.create({
      name: name.trim(),
      icon: icon || '🏍️',
    });

    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private (Admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, icon } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check for duplicate name
    if (name && name !== category.name) {
      const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') }, _id: { $ne: req.params.id } });
      if (exists) {
        return res.status(400).json({ message: 'Category name already exists' });
      }

      // Update bike category references
      await Bike.updateMany({ category: category.name }, { category: name.trim() });
    }

    category.name = name ? name.trim() : category.name;
    category.icon = icon !== undefined ? icon : category.icon;

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private (Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if any bikes use this category
    const bikeCount = await Bike.countDocuments({ category: category.name });
    if (bikeCount > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${bikeCount} bike(s) are using this category. Reassign them first.`,
      });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PATCH /api/categories/:id/toggle-active
// @desc    Toggle category active status
// @access  Private (Admin)
router.patch('/:id/toggle-active', protect, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    category.isActive = !category.isActive;
    await category.save();

    res.json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

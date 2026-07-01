const mongoose = require('mongoose');

const bikeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Bike name is required'],
    trim: true,
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  originalPrice: {
    type: Number,
    min: 0,
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: 1990,
    max: new Date().getFullYear() + 1,
  },
  kmDriven: {
    type: String,
    required: [true, 'KM driven is required'],
  },
  owner: {
    type: String,
    required: [true, 'Owner info is required'],
    enum: ['1st Owner', '2nd Owner', '3rd Owner', '4th+ Owner'],
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['Excellent', 'Good', 'Fair'],
  },
  engine: {
    type: String,
    required: [true, 'Engine capacity is required'],
  },
  mileage: {
    type: String,
    required: [true, 'Mileage is required'],
  },
  power: {
    type: String,
    required: [true, 'Power is required'],
  },
  topSpeed: {
    type: String,
    required: [true, 'Top speed is required'],
  },
  images: [{
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
  }],
  description: {
    type: String,
    trim: true,
  },
  features: [{
    type: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5,
  },
}, {
  timestamps: true,
});

// Index for search
bikeSchema.index({ name: 'text', brand: 'text' });

module.exports = mongoose.model('Bike', bikeSchema);

const express = require('express');
const { protect } = require('../middleware/auth');
const { upload, deleteImage } = require('../config/cloudinary');

const router = express.Router();

// @route   POST /api/upload
// @desc    Upload images to Cloudinary
// @access  Private (Admin)
router.post('/', protect, upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const images = req.files.map(file => ({
      url: file.path,
      publicId: file.filename,
    }));

    res.json({ images });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Upload failed' });
  }
});

// @route   DELETE /api/upload/:publicId
// @desc    Delete image from Cloudinary
// @access  Private (Admin)
router.delete('/:publicId', protect, async (req, res) => {
  try {
    const { publicId } = req.params;
    const fullPublicId = `motoverse-bikes/${publicId}`;
    
    await deleteImage(fullPublicId);
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;

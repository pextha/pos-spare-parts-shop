const pool = require('../config/db.mysql');
const { successResponse, errorResponse } = require('../utils/response');
const s3Service = require('../services/s3Service');

exports.uploadProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return errorResponse(res, 'No image file provided', 400);
    }

    // Check if product exists
    const [rows] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
      return errorResponse(res, 'Product not found', 404);
    }

    // Upload to S3
    const imageUrl = await s3Service.uploadImage(req.file.buffer, req.file.originalname, req.file.mimetype);

    // Save S3 URL to DB
    await pool.query('UPDATE products SET image_url = ? WHERE id = ?', [imageUrl, id]);

    return successResponse(res, 'Image uploaded successfully', { imageUrl });
  } catch (error) {
    return errorResponse(res, 'Failed to upload image', 500, error.message);
  }
};

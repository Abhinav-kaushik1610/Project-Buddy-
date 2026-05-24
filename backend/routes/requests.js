const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Request = require('../models/Request');
const { protect } = require('../middleware/auth');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/student';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

// @POST /api/requests - Create request
router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    const { title, type, description, deadline, budget } = req.body;
    const requestData = {
      student: req.user._id,
      title, type, description, deadline, budget: budget || 0,
      uploadedFile: req.file ? req.file.path : ''
    };
    const request = await Request.create(requestData);
    res.status(201).json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/requests - Get my requests
router.get('/', protect, async (req, res) => {
  try {
    const requests = await Request.find({ student: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/requests/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate('student', 'name email');
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.student._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

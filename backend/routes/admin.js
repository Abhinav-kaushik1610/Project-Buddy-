const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const Request = require('../models/Request');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/completed';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// @GET /api/admin/requests
router.get('/requests', async (req, res) => {
  try {
    const { status, sort } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    const requests = await Request.find(filter)
      .populate('student', 'name email')
      .sort(sort === 'deadline' ? 'deadline' : '-createdAt');
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PATCH /api/admin/requests/:id/status
router.patch('/requests/:id/status', async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, updatedAt: Date.now() },
      { new: true }
    ).populate('student', 'name email');
    if (!request) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/admin/requests/:id/upload - Upload completed file
router.post('/requests/:id/upload', upload.single('file'), async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { completedFile: req.file.path, status: 'Completed', updatedAt: Date.now() },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/analytics
router.get('/analytics', async (req, res) => {
  try {
    const total = await Request.countDocuments();
    const pending = await Request.countDocuments({ status: 'Pending' });
    const inProgress = await Request.countDocuments({ status: 'In Progress' });
    const completed = await Request.countDocuments({ status: 'Completed' });
    const rejected = await Request.countDocuments({ status: 'Rejected' });
    const totalStudents = await User.countDocuments({ role: 'student' });

    const byType = await Request.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    res.json({ success: true, data: { total, pending, inProgress, completed, rejected, totalStudents, byType } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

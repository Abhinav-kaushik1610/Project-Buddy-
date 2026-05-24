const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

router.use(protect);

// @GET /api/messages/:requestId
router.get('/:requestId', async (req, res) => {
  try {
    const messages = await Message.find({ request: req.params.requestId })
      .populate('sender', 'name role')
      .sort('createdAt');
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/messages/:requestId
router.post('/:requestId', async (req, res) => {
  try {
    const message = await Message.create({
      request: req.params.requestId,
      sender: req.user._id,
      senderRole: req.user.role,
      text: req.body.text
    });
    const populated = await message.populate('sender', 'name role');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

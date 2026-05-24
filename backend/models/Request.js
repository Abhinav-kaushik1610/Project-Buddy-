const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['Assignment', 'Project', 'PPT', 'Code', 'Report', 'Documentation'],
    required: true
  },
  description: { type: String, required: true },
  deadline: { type: Date, required: true },
  budget: { type: Number, default: 0 },
  uploadedFile: { type: String, default: '' },
  completedFile: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Rejected'],
    default: 'Pending'
  },
  adminNote: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

requestSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Request', requestSchema);

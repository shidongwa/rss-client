const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  lastUpdated: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Source', sourceSchema);

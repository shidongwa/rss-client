const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  source: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Source',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  link: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  pubDate: {
    type: Date,
    required: true
  }
}, { timestamps: true });

// 确保每个源只保留最新的3条记录
itemSchema.pre('save', async function(next) {
  const Item = this.constructor;
  const count = await Item.countDocuments({ source: this.source });
  
  if (count >= 3) {
    // 按发布时间排序，删除最旧的
    const oldestItems = await Item.find({ source: this.source })
      .sort({ pubDate: 1 })
      .limit(count - 2); // 保留2条，加上当前要保存的共3条
      
    await Item.deleteMany({ _id: { $in: oldestItems.map(item => item._id) } });
  }
  next();
});

module.exports = mongoose.model('Item', itemSchema);

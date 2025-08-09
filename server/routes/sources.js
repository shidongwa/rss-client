const express = require('express');
const router = express.Router();
const Source = require('../models/Source');
const Item = require('../models/Item');
const { updateSource, updateAllSources } = require('../services/rssService');

// 获取所有源
router.get('/', async (req, res) => {
  try {
    const sources = await Source.find();
    res.json(sources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取单个源及其文章
router.get('/:id', async (req, res) => {
  try {
    const source = await Source.findById(req.params.id);
    if (!source) return res.status(404).json({ error: '源不存在' });
    
    const items = await Item.find({ source: source._id })
      .sort({ pubDate: -1 });
      
    res.json({ ...source.toObject(), items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 添加新源
router.post('/', async (req, res) => {
  try {
    const { name, url } = req.body;
    
    // 验证
    if (!name || !url) {
      return res.status(400).json({ error: '名称和URL都是必填项' });
    }
    
    // 检查是否已存在
    const existing = await Source.findOne({ url });
    if (existing) {
      return res.status(400).json({ error: '该URL已被添加' });
    }
    
    // 创建新源
    const newSource = new Source({ name, url });
    await newSource.save();
    
    // 立即更新
    await updateSource(newSource._id);
    
    res.status(201).json(newSource);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新源信息
router.put('/:id', async (req, res) => {
  try {
    const { name, url } = req.body;
    const source = await Source.findById(req.params.id);
    
    if (!source) return res.status(404).json({ error: '源不存在' });
    
    // 检查URL是否已被其他源使用
    if (url && url !== source.url) {
      const existing = await Source.findOne({ url, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ error: '该URL已被其他源使用' });
      }
    }
    
    // 更新信息
    if (name) source.name = name;
    if (url) source.url = url;
    await source.save();
    
    res.json(source);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 删除源
router.delete('/:id', async (req, res) => {
  try {
    const source = await Source.findById(req.params.id);
    if (!source) return res.status(404).json({ error: '源不存在' });
    
    // 先删除关联的文章
    await Item.deleteMany({ source: source._id });
    // 再删除源
    await source.deleteOne();
    
    res.json({ message: '删除成功' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 手动刷新源
router.post('/:id/refresh', async (req, res) => {
  try {
    const result = await updateSource(req.params.id);
    if (result) {
      // 返回更新后的源和文章
      const source = await Source.findById(req.params.id);
      const items = await Item.find({ source: source._id })
        .sort({ pubDate: -1 });
      res.json({ ...source.toObject(), items });
    } else {
      res.status(500).json({ error: '刷新失败' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 刷新所有源
router.post('/refresh-all', async (req, res) => {
  try {
    const result = await updateAllSources();
    res.json({ success: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

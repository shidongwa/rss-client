const axios = require('axios');
const cheerio = require('cheerio');
const Source = require('../models/Source');
const Item = require('../models/Item');

// 解析RSS XML
const parseRSS = (xml) => {
  const $ = cheerio.load(xml, { xmlMode: true });
  const items = [];
  
  $('item').each((i, el) => {
    const title = $(el).find('title').text().trim();
    const link = $(el).find('link').text().trim();
    const description = $(el).find('description').text().trim();
    const pubDate = new Date($(el).find('pubDate').text().trim());
    
    items.push({ title, link, description, pubDate });
  });
  
  // 按发布时间排序（最新的在前）
  return items.sort((a, b) => b.pubDate - a.pubDate);
};

// 获取并更新单个RSS源
const updateSource = async (sourceId) => {
  try {
    const source = await Source.findById(sourceId);
    if (!source) throw new Error('源不存在');
    
    // 使用CORS代理获取RSS内容
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(source.url)}`;
    const response = await axios.get(proxyUrl);
    
    if (response.data.status.http_code !== 200) {
      throw new Error(`获取失败，状态码: ${response.data.status.http_code}`);
    }
    
    const items = parseRSS(response.data.contents);
    
    // 保存文章
    for (const item of items.slice(0, 3)) { // 只处理前3条
      // 检查是否已存在相同链接的文章
      const existingItem = await Item.findOne({ 
        source: source._id,
        link: item.link 
      });
      
      if (!existingItem) {
        await Item.create({ ...item, source: source._id });
      }
    }
    
    // 更新源的最后更新时间
    source.lastUpdated = new Date();
    await source.save();
    
    return true;
  } catch (error) {
    console.error(`更新源 ${sourceId} 失败:`, error.message);
    return false;
  }
};

// 更新所有RSS源
const updateAllSources = async () => {
  try {
    const sources = await Source.find();
    for (const source of sources) {
      await updateSource(source._id);
    }
    return true;
  } catch (error) {
    console.error('更新所有源失败:', error.message);
    return false;
  }
};

module.exports = { updateSource, updateAllSources, parseRSS };

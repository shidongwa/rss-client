const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const schedule = require('node-schedule');
const sourcesRouter = require('./routes/sources');
const { updateAllSources } = require('./services/rssService');

// 初始化Express
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 连接MongoDB
mongoose.connect('mongodb://localhost:27017/rssclient', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB连接成功'))
.catch(err => console.error('MongoDB连接失败:', err));

// 路由
app.use('/api/sources', sourcesRouter);

// 定时任务 - 每5分钟更新所有RSS源
schedule.scheduleJob('*/5 * * * *', async () => {
  console.log('开始定时更新所有RSS源...');
  await updateAllSources();
  console.log('定时更新完成');
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  // 启动时立即更新一次
  updateAllSources();
});

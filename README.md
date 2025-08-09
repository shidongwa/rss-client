# How to Install

## 代码下载
`git remote add origin git@github.com:shidongwa/rss-client.git`

## Server

```shell
# 1. 进入后端目录
cd rss-client/server

# 2. 安装依赖
npm install

# 如果 Mac 未安装 MongoDB，先安装；否则直接跳到下面第 3 步 
# 启动MongoDB
brew update
# 安装mongoDB brew仓库
brew tap mongodb/brew
# 安装community最新版本
brew install mongodb-community

# 3. 启动mongoDB服务
brew services start mongodb-community

# 4. 启动后端服务（确保MongoDB已运行）
npm start
```


## Client
```shell
cd rss-client/client

# 本地启动web服务器，加载index.html
python3 -m http.server 8001

# 本地浏览器访问
http://localhost:8001
```
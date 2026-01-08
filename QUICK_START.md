# 🚀 快速开始 - 5 分钟上手指南

## ✅ 已完成

- ✅ APPID 已配置：`wx416c1ea2b95e11f6`
- ✅ Web 应用已构建：`dist/` 文件夹
- ✅ 小程序项目已创建：`miniprogram/` 文件夹

## 📥 第一步：下载文件

下载以下文件夹到本地：

```
miniprogram/    # 必须下载
dist/          # 可选（用于部署 Web 应用）
```

## 🛠️ 第二步：打开微信开发者工具

### 2.1 下载工具

如果还没有安装，请下载：
👉 https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 2.2 导入项目

1. 打开微信开发者工具
2. 点击 **"导入项目"** 或 **"+"** 按钮
3. 选择 `miniprogram` 文件夹
4. APPID 自动识别为：`wx416c1ea2b95e11f6`
5. 点击 **"导入"**

## ⚙️ 第三步：配置开发设置

### 3.1 允许测试

1. 点击右上角 **"详情"**
2. 进入 **"本地设置"**
3. ✅ 勾选：**不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**

> 💡 这样可以在开发阶段测试任意 URL

### 3.2 修改测试 URL（可选）

如果你想测试其他 URL：

1. 打开 `miniprogram/app.js`
2. 修改这一行：
   ```javascript
   webAppUrl: 'https://your-domain.com'
   ```

## ▶️ 第四步：编译运行

1. 点击 **"编译"** 按钮
2. 在模拟器中查看效果
3. 点击 **"开始游戏"** 按钮

## 🎉 完成！

现在你应该能看到：
- 启动页展示游戏特色
- 点击"开始游戏"后进入 WebView 页面
- 加载动画显示

---

## 📱 真机测试（可选）

### 开发阶段

1. 确保已勾选"不校验合法域名"
2. 点击 **"预览"** 按钮
3. 使用微信扫描二维码
4. 在手机上测试

---

## 🌐 正式部署（发布前必须）

### 1. 部署 Web 应用

**推荐方案：Vercel（免费 + 简单）**

```bash
# 安装 Vercel CLI
npm install -g vercel

# 进入 dist 目录
cd dist

# 部署
vercel
```

按提示完成，获得 HTTPS 域名（例如：`your-app.vercel.app`）

### 2. 配置业务域名

1. 登录微信公众平台：https://mp.weixin.qq.com
2. 进入：**开发 → 开发管理 → 开发设置 → 业务域名**
3. 添加你的域名（例如：`your-app.vercel.app`）
4. 下载校验文件 `MP_verify_xxx.txt`
5. 上传到服务器根目录
6. 点击"保存"

### 3. 修改小程序配置

打开 `miniprogram/app.js`，修改：

```javascript
webAppUrl: 'https://your-app.vercel.app'  // 改为你的实际地址
```

### 4. 重新编译测试

1. 取消勾选"不校验合法域名"
2. 重新编译
3. 真机测试
4. 提交审核

---

## ⚠️ 常见问题

### Q: 模拟器显示空白？

**A:** 检查：
1. 是否勾选了"不校验合法域名"
2. 查看 Console 是否有错误
3. 确认 `app.js` 中的 URL 是否正确

### Q: 提示"不支持打开非业务域名"？

**A:** 
- 开发阶段：勾选"不校验合法域名"
- 正式发布：必须配置业务域名

### Q: 如何查看日志？

**A:** 
1. 点击"调试器"
2. 选择"Console"标签
3. 查看日志输出

---

## 📚 详细文档

- [DOWNLOAD_GUIDE.md](./DOWNLOAD_GUIDE.md) - 完整使用指南
- [MINIPROGRAM_DEPLOY.md](./MINIPROGRAM_DEPLOY.md) - 详细部署指南
- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - 项目总览

---

## 🎯 检查清单

开发阶段：
- [ ] 已下载 miniprogram 文件夹
- [ ] 已在微信开发者工具中导入
- [ ] 已勾选"不校验合法域名"
- [ ] 可以在模拟器中看到启动页
- [ ] 点击"开始游戏"可以进入 WebView

发布前：
- [ ] Web 应用已部署到 HTTPS 服务器
- [ ] 已配置业务域名
- [ ] 已修改 app.js 中的 webAppUrl
- [ ] 已取消勾选"不校验合法域名"
- [ ] 真机测试通过

---

**准备好了吗？开始吧！🚀**

# 📦 下载和使用指南

## ✅ 已完成的工作

1. ✅ **替换 APPID** 为 `wx416c1ea2b95e11f6`
2. ✅ **构建 Web 应用** - dist 文件夹已生成
3. ✅ **创建微信小程序项目** - miniprogram 文件夹已创建

## 📥 下载源代码

### 方式一：下载整个项目

下载整个 `/workspace/app-8r310b5d1b7l/` 文件夹

### 方式二：只下载必要文件

下载以下两个文件夹：
1. `dist/` - Web 应用构建产物
2. `miniprogram/` - 微信小程序项目

## 🚀 在微信开发者工具中使用

### 步骤 1：打开微信开发者工具

1. 下载并安装微信开发者工具
   - 官网：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

2. 打开微信开发者工具

### 步骤 2：导入项目

1. 点击"导入项目"或"+"按钮
2. 选择项目目录：`miniprogram` 文件夹
3. APPID 会自动识别为：`wx416c1ea2b95e11f6`
4. 项目名称：合成大西瓜（可自定义）
5. 点击"导入"

### 步骤 3：配置开发设置

1. 点击右上角"详情"
2. 进入"本地设置"
3. 勾选以下选项（开发阶段）：
   - ✅ 不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书
   - ✅ 不校验安全域名、TLS 版本以及 HTTPS 证书

### 步骤 4：修改 Web 应用 URL

⚠️ **重要**：在正式使用前，需要修改 Web 应用的 URL

1. 打开 `miniprogram/app.js`
2. 找到这一行：
   ```javascript
   webAppUrl: 'https://your-domain.com'
   ```
3. 改为你部署的实际地址，例如：
   ```javascript
   webAppUrl: 'https://your-game.vercel.app'
   ```

### 步骤 5：编译运行

1. 点击"编译"按钮
2. 在模拟器中查看效果
3. 点击"开始游戏"按钮

## 📱 真机测试

### 开发阶段测试

1. 确保已勾选"不校验合法域名"
2. 点击"预览"按钮
3. 使用微信扫描二维码
4. 在手机上测试

### 正式测试

1. 部署 Web 应用到服务器（HTTPS）
2. 在微信公众平台配置业务域名
3. 修改 `app.js` 中的 `webAppUrl`
4. 取消勾选"不校验合法域名"
5. 重新编译测试

## 🌐 部署 Web 应用

### 推荐方案：Vercel（免费）

1. 注册 Vercel 账号：https://vercel.com
2. 安装 Vercel CLI：
   ```bash
   npm install -g vercel
   ```
3. 在 `dist` 目录下运行：
   ```bash
   cd dist
   vercel
   ```
4. 按提示完成部署
5. 获得 HTTPS 域名（例如：`your-app.vercel.app`）

### 其他方案

- **Netlify**：拖拽 dist 文件夹到 https://netlify.com
- **腾讯云**：使用静态网站托管服务
- **阿里云**：使用 OSS + CDN

## ⚙️ 配置业务域名

### 步骤 1：登录微信公众平台

1. 访问：https://mp.weixin.qq.com
2. 使用小程序管理员账号登录

### 步骤 2：配置业务域名

1. 进入"开发" -> "开发管理" -> "开发设置"
2. 找到"业务域名"部分
3. 点击"开始配置"
4. 输入你的域名（例如：`your-app.vercel.app`）
5. 下载校验文件 `MP_verify_xxx.txt`

### 步骤 3：上传校验文件

1. 将校验文件上传到服务器根目录
2. 确保可以通过 `https://your-domain.com/MP_verify_xxx.txt` 访问
3. 返回微信公众平台，点击"保存"

### 步骤 4：配置服务器域名

如果使用了 Supabase，还需要配置：

1. 在"开发设置"中找到"服务器域名"
2. 添加以下域名：
   - request 合法域名：`https://xxx.supabase.co`
   - uploadFile 合法域名：`https://xxx.supabase.co`
   - downloadFile 合法域名：`https://xxx.supabase.co`

## 📂 文件结构说明

```
miniprogram/
├── app.js                    # 小程序入口，配置 webAppUrl
├── app.json                  # 全局配置
├── app.wxss                  # 全局样式
├── project.config.json       # 项目配置（APPID 已配置）
├── sitemap.json             # 搜索配置
├── assets/
│   └── logo.png             # Logo 图片
└── pages/
    ├── index/               # 启动页
    │   ├── index.js
    │   ├── index.json
    │   ├── index.wxml
    │   └── index.wxss
    └── webview/             # WebView 页面
        ├── webview.js
        ├── webview.json
        ├── webview.wxml
        └── webview.wxss
```

## 🎨 自定义小程序

### 修改启动页文案

编辑 `miniprogram/pages/index/index.wxml`

### 修改主题色

编辑 `miniprogram/app.json`：
```json
{
  "window": {
    "navigationBarBackgroundColor": "#FF6B35"
  }
}
```

### 替换 Logo

1. 准备一张 200x200 的图片
2. 替换 `miniprogram/assets/logo.png`

## ⚠️ 注意事项

### 1. HTTPS 要求

- Web 应用必须部署在 HTTPS 域名下
- 不支持 HTTP 或 IP 地址

### 2. 业务域名配置

- 必须在微信公众平台配置业务域名
- 校验文件必须上传到服务器根目录

### 3. 开发阶段

- 可以勾选"不校验合法域名"进行开发
- 真机测试前必须配置业务域名

### 4. 审核发布

- 提交审核前确保所有域名已配置
- 确保 Web 应用可以正常访问

## 🔍 调试技巧

### 查看 Console 日志

1. 在微信开发者工具中打开"调试器"
2. 选择"Console"标签
3. 查看日志输出

### 查看网络请求

1. 在"调试器"中选择"Network"标签
2. 查看 Web 应用的加载情况

### 真机调试

1. 点击"真机调试"
2. 扫码在手机上调试
3. 在电脑上查看日志

## 📞 常见问题

### Q: WebView 显示空白？

**A:** 
1. 检查 `app.js` 中的 `webAppUrl` 是否正确
2. 检查是否勾选了"不校验合法域名"
3. 查看 Console 是否有错误信息

### Q: 提示"不支持打开非业务域名"？

**A:**
1. 确认已配置业务域名
2. 确认校验文件已上传
3. 等待配置生效（可能需要几分钟）

### Q: 如何更新 Web 应用？

**A:**
1. 重新构建 Web 应用：`npx vite build --outDir dist`
2. 上传新的 dist 文件夹到服务器
3. 小程序会自动加载最新版本

## 📚 相关文档

- [MINIPROGRAM_DEPLOY.md](./MINIPROGRAM_DEPLOY.md) - 详细部署指南
- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - 项目总览
- [ACHIEVEMENT_TESTING.md](./ACHIEVEMENT_TESTING.md) - 成就系统测试

## ✅ 检查清单

部署前请确认：

- [ ] 已下载 miniprogram 文件夹
- [ ] 已下载 dist 文件夹
- [ ] 已安装微信开发者工具
- [ ] 已在微信开发者工具中导入项目
- [ ] APPID 显示为 wx416c1ea2b95e11f6
- [ ] 已勾选"不校验合法域名"（开发阶段）
- [ ] 可以在模拟器中看到启动页

发布前请确认：

- [ ] Web 应用已部署到 HTTPS 服务器
- [ ] 已在微信公众平台配置业务域名
- [ ] 已修改 app.js 中的 webAppUrl
- [ ] 已取消勾选"不校验合法域名"
- [ ] 真机测试通过
- [ ] 所有功能正常

---

**祝你使用愉快！🎉**

如有问题，请查看详细文档或检查 Console 日志。

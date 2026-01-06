# 微信小程序部署指南

## 📋 项目说明

本项目是一个 **Web H5 应用**，要在微信小程序中使用，需要通过 **web-view** 组件嵌入。

已为你配置的 APPID: `wx416c1ea2b95e11f6`

## 📁 文件结构

```
/workspace/app-8r310b5d1b7l/
├── dist/                    # Web 应用构建产物（已生成）
│   ├── index.html
│   └── assets/
├── miniprogram/             # 微信小程序项目（新创建）
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   ├── project.config.json  # 已配置你的 APPID
│   ├── sitemap.json
│   └── pages/
│       ├── index/           # 启动页
│       └── webview/         # WebView 页面
└── src/                     # Web 应用源代码
```

## 🚀 部署步骤

### 第一步：部署 Web 应用

1. **将 `dist` 文件夹部署到服务器**
   - 可以使用：Vercel、Netlify、腾讯云、阿里云等
   - 确保服务器支持 HTTPS（微信小程序要求）

2. **获取部署后的 URL**
   - 例如：`https://your-domain.com`

3. **配置业务域名**
   - 登录微信公众平台：https://mp.weixin.qq.com
   - 进入"开发" -> "开发管理" -> "开发设置"
   - 在"业务域名"中添加你的域名
   - 下载校验文件并上传到服务器根目录

### 第二步：配置小程序

1. **修改 Web 应用 URL**
   - 打开 `miniprogram/app.js`
   - 将 `webAppUrl` 修改为你部署的实际地址：
   ```javascript
   globalData: {
     systemInfo: null,
     webAppUrl: 'https://your-domain.com'  // 改为你的实际地址
   }
   ```

### 第三步：导入微信开发者工具

1. **下载微信开发者工具**
   - 官网：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

2. **导入项目**
   - 打开微信开发者工具
   - 点击"导入项目"
   - 选择 `miniprogram` 文件夹
   - APPID 会自动识别为：`wx416c1ea2b95e11f6`

3. **编译运行**
   - 点击"编译"按钮
   - 在模拟器中查看效果

## ⚠️ 重要注意事项

### 1. 业务域名配置（必须）

微信小程序的 web-view 只能打开已配置的业务域名，步骤：

1. 登录微信公众平台
2. 开发 -> 开发管理 -> 开发设置 -> 业务域名
3. 添加你的域名（例如：`your-domain.com`）
4. 下载校验文件 `MP_verify_xxx.txt`
5. 上传到服务器根目录
6. 点击"保存"完成配置

### 2. HTTPS 要求（必须）

- Web 应用必须部署在 HTTPS 域名下
- 不支持 HTTP 或 IP 地址访问

### 3. Supabase 配置

如果你的 Web 应用使用了 Supabase 后端，需要：

1. 在 Supabase 项目设置中添加小程序域名到白名单
2. 确保 Supabase API 地址也配置在小程序的"服务器域名"中

### 4. 服务器域名配置

在微信公众平台配置以下域名：

- **request 合法域名**：
  - 你的 Supabase API 域名（例如：`https://xxx.supabase.co`）
  
- **uploadFile 合法域名**：
  - 你的 Supabase Storage 域名
  
- **downloadFile 合法域名**：
  - 你的 Supabase Storage 域名

## 📱 测试流程

### 开发阶段

1. 在微信开发者工具中打开项目
2. 点击"详情" -> "本地设置"
3. 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
4. 这样可以在开发阶段测试任意 URL

### 真机测试

1. 确保已配置业务域名
2. 点击"预览"生成二维码
3. 使用微信扫码在真机上测试

## 🎨 自定义小程序

### 修改启动页

编辑 `miniprogram/pages/index/` 下的文件：
- `index.wxml` - 页面结构
- `index.wxss` - 页面样式
- `index.js` - 页面逻辑

### 添加 Logo

1. 准备一张 200x200 的图片
2. 放到 `miniprogram/assets/logo.png`
3. 在 `index.wxml` 中引用

### 修改主题色

在 `miniprogram/app.wxss` 中修改颜色变量

## 🔧 常见问题

### Q1: WebView 显示空白？

**A:** 检查以下几点：
1. 是否配置了业务域名
2. Web 应用是否正确部署（访问 URL 是否正常）
3. 是否使用了 HTTPS
4. 在开发者工具中查看 Console 错误信息

### Q2: 提示"不支持打开非业务域名"？

**A:** 
1. 确认已在微信公众平台配置业务域名
2. 确认校验文件已上传到服务器
3. 等待配置生效（可能需要几分钟）

### Q3: 真机上无法加载？

**A:**
1. 检查手机网络连接
2. 确认服务器可以从外网访问
3. 查看是否有防火墙限制

### Q4: 如何调试 Web 应用？

**A:**
1. 在微信开发者工具中打开"调试器"
2. 选择"Console"标签查看日志
3. 或者在真机上启用"vConsole"调试

## 📦 推荐部署方案

### 方案一：Vercel（推荐）

1. 注册 Vercel 账号：https://vercel.com
2. 安装 Vercel CLI：`npm i -g vercel`
3. 在 `dist` 目录下运行：`vercel`
4. 按提示完成部署
5. 获得 HTTPS 域名（例如：`your-app.vercel.app`）

### 方案二：Netlify

1. 注册 Netlify 账号：https://netlify.com
2. 拖拽 `dist` 文件夹到 Netlify 网站
3. 自动部署并获得 HTTPS 域名

### 方案三：腾讯云静态网站托管

1. 开通腾讯云静态网站托管服务
2. 上传 `dist` 文件夹
3. 配置自定义域名（可选）

## 📝 下一步

1. ✅ 部署 Web 应用到服务器
2. ✅ 配置微信小程序业务域名
3. ✅ 修改 `miniprogram/app.js` 中的 `webAppUrl`
4. ✅ 在微信开发者工具中导入 `miniprogram` 文件夹
5. ✅ 编译运行测试
6. ✅ 提交审核发布

## 🆘 需要帮助？

如果遇到问题，请检查：
1. 微信开发者工具的 Console 日志
2. 网络请求是否成功
3. 业务域名配置是否正确

---

**祝你部署顺利！🎉**

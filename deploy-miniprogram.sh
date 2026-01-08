#!/bin/bash

# 微信小程序快速部署脚本

echo "🚀 开始构建微信小程序项目..."
echo ""

# 检查 dist 目录是否存在
if [ ! -d "dist" ]; then
  echo "❌ dist 目录不存在，正在构建 Web 应用..."
  npx vite build --outDir dist
  if [ $? -ne 0 ]; then
    echo "❌ Web 应用构建失败"
    exit 1
  fi
  echo "✅ Web 应用构建完成"
else
  echo "✅ dist 目录已存在"
fi

echo ""
echo "📦 准备小程序文件..."

# 检查 miniprogram 目录
if [ ! -d "miniprogram" ]; then
  echo "❌ miniprogram 目录不存在"
  exit 1
fi

echo "✅ 小程序文件准备完成"
echo ""
echo "📋 项目信息："
echo "   APPID: wx416c1ea2b95e11f6"
echo "   小程序目录: ./miniprogram"
echo "   Web 应用: ./dist"
echo ""
echo "⚠️  下一步操作："
echo "   1. 部署 dist 文件夹到服务器（HTTPS）"
echo "   2. 在微信公众平台配置业务域名"
echo "   3. 修改 miniprogram/app.js 中的 webAppUrl"
echo "   4. 用微信开发者工具打开 miniprogram 文件夹"
echo ""
echo "📖 详细说明请查看: MINIPROGRAM_DEPLOY.md"
echo ""
echo "✅ 准备完成！"

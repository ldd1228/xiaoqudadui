// pages/index/index.js
const app = getApp();

Page({
  data: {
    
  },

  onLoad() {
    console.log('首页加载');
  },

  startGame() {
    // 检查是否配置了 Web 应用 URL
    if (app.globalData.webAppUrl === 'https://your-domain.com') {
      wx.showModal({
        title: '提示',
        content: '请先在 app.js 中配置 webAppUrl 为你部署的 Web 应用地址',
        showCancel: false
      });
      return;
    }

    // 跳转到 WebView 页面
    wx.navigateTo({
      url: '/pages/webview/webview'
    });
  }
});

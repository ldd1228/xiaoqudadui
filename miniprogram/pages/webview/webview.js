// pages/webview/webview.js
const app = getApp();

Page({
  data: {
    webUrl: '',
    loading: true
  },

  onLoad() {
    // 获取 Web 应用 URL
    const webAppUrl = app.globalData.webAppUrl;
    
    console.log('WebView 加载 URL:', webAppUrl);
    
    this.setData({
      webUrl: webAppUrl
    });
  },

  handleLoad(e) {
    console.log('WebView 加载完成', e);
    
    // 延迟隐藏加载提示，确保页面完全渲染
    setTimeout(() => {
      this.setData({
        loading: false
      });
    }, 1000);
  },

  handleError(e) {
    console.error('WebView 加载失败', e);
    
    this.setData({
      loading: false
    });
    
    wx.showModal({
      title: '加载失败',
      content: '游戏加载失败，请检查网络连接或稍后重试',
      confirmText: '返回',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  handleMessage(e) {
    console.log('收到 WebView 消息', e.detail.data);
    
    // 处理来自 Web 应用的消息
    const data = e.detail.data;
    if (data && data.length > 0) {
      const message = data[0];
      
      // 根据消息类型处理
      switch (message.type) {
        case 'share':
          // 处理分享
          this.handleShare(message.data);
          break;
        case 'navigate':
          // 处理导航
          this.handleNavigate(message.data);
          break;
        default:
          console.log('未知消息类型:', message.type);
      }
    }
  },

  handleShare(data) {
    console.log('分享数据:', data);
    // 实现分享逻辑
  },

  handleNavigate(data) {
    console.log('导航数据:', data);
    // 实现导航逻辑
  },

  onShareAppMessage() {
    return {
      title: '合成大西瓜 - 经典合成消除游戏',
      path: '/pages/index/index',
      imageUrl: '/assets/share.png'
    };
  }
});

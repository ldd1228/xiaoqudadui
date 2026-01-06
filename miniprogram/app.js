// app.js
App({
  onLaunch() {
    console.log('合成大西瓜小程序启动');
    
    // 获取系统信息
    const systemInfo = wx.getSystemInfoSync();
    this.globalData.systemInfo = systemInfo;
    
    console.log('系统信息:', systemInfo);
  },
  
  globalData: {
    systemInfo: null,
    // 这里需要替换为你部署的 Web 应用的实际 URL
    webAppUrl: 'https://your-domain.com'
  }
});

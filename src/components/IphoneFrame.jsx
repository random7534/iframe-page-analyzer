import React from 'react';

/**
 * iPhone设备框架组件
 * 提供不同iPhone型号的尺寸和样式
 */
const IphoneFrame = ({ children, model = 'iphone16', width, height }) => {
  // 如果提供了自定义宽高，使用自定义值
  const frameWidth = width || getIphoneDimensions(model).width;
  const frameHeight = height || getIphoneDimensions(model).height;
  
  // 获取当前时间
  const currentTime = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  
  return (
    <div className="iphone-frame relative">
      {/* 顶部刘海 */}
      <div className="iphone-notch absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-black rounded-b-xl z-20"></div>
      
      {/* iPhone 机身 */}
      <div className="iphone-body bg-black rounded-3xl p-3 shadow-xl">
        {/* iPhone 屏幕 */}
        <div className="iphone-screen bg-white rounded-2xl overflow-hidden" style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}>
          {/* 状态栏 */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-black z-10 flex items-center justify-between px-6">
            <div className="text-white text-xs">{currentTime}</div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-3 bg-white opacity-80 rounded-sm"></div>
              <div className="w-3 h-3 bg-white opacity-80 rounded-full"></div>
              <div className="w-6 h-3 bg-white opacity-80 rounded-sm"></div>
            </div>
          </div>
          
          {/* 内容区域 */}
          {children}
        </div>
        
        {/* 底部指示条 */}
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-400 rounded-full"></div>
      </div>
    </div>
  );
};

/**
 * 获取不同iPhone型号的尺寸
 * @param {string} model - iPhone型号
 * @returns {Object} - 包含宽高的对象
 */
function getIphoneDimensions(model) {
  const dimensions = {
    iphone13: { width: 390, height: 844 },
    iphone13mini: { width: 375, height: 812 },
    iphone13promax: { width: 428, height: 926 },
    iphone14: { width: 390, height: 844 },
    iphone14pro: { width: 393, height: 852 },
    iphone14promax: { width: 430, height: 932 },
    iphone15: { width: 393, height: 852 },
    iphone15pro: { width: 393, height: 852 },
    iphone15promax: { width: 430, height: 932 },
    iphone16: { width: 393, height: 852 },
    iphone16pro: { width: 393, height: 852 },
    iphone16promax: { width: 430, height: 932 }
  };
  
  return dimensions[model] || dimensions.iphone16;
}

export default IphoneFrame;

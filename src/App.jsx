import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  const [iframeUrl, setIframeUrl] = useState('http://43.139.185.136:81/');
  const [inputUrl, setInputUrl] = useState('http://43.139.185.136:81/');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isIphoneMode, setIsIphoneMode] = useState(true); // 默认启用iPhone模式
  const iframeRef = useRef(null);
  
  useEffect(() => {
    // 清除错误消息当URL改变时
    setErrorMessage('');
    setIsLoading(true);
  }, [iframeUrl]);
  
  const handleUrlChange = (e) => {
    setInputUrl(e.target.value);
  };
  
  const handleLoad = () => {
    // 验证URL格式
    try {
      // 处理没有协议的URL
      let urlToLoad = inputUrl;
      if (!urlToLoad.startsWith('http://') && !urlToLoad.startsWith('https://')) {
        urlToLoad = `http://${urlToLoad}`;
        setInputUrl(urlToLoad);
      }
      
      new URL(urlToLoad);
      setIframeUrl(urlToLoad);
      setIsLoading(true);
    } catch (e) {
      setErrorMessage('请输入有效的URL');
    }
  };
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLoad();
    }
  };
  
  const handleReload = () => {
    if (iframeRef.current) {
      setIsLoading(true);
      // 强制重新加载iframe
      iframeRef.current.src = '';
      setTimeout(() => {
        iframeRef.current.src = iframeUrl;
      }, 100);
    }
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
  
  const toggleIphoneMode = () => {
    setIsIphoneMode(!isIphoneMode);
  };
  
  const handleIframeLoad = () => {
    setIsLoading(false);
  };
  
  const handleIframeError = () => {
    setIsLoading(false);
    setErrorMessage('无法加载页面，可能是由于跨域限制或网站不存在');
  };
  
  // 尝试处理iframe加载失败的情况
  useEffect(() => {
    const checkIframeLoaded = () => {
      try {
        // 尝试访问iframe内容，如果成功则表示加载成功
        if (iframeRef.current && iframeRef.current.contentWindow) {
          const iframeDoc = iframeRef.current.contentWindow.document;
          // 如果能访问到文档，说明没有跨域限制
          setIsLoading(false);
        }
      } catch (e) {
        // 如果出现错误，可能是由于跨域限制
        console.log("可能存在跨域限制:", e);
        // 我们不在这里设置错误，因为有些网站虽然有跨域限制但仍然可以显示
      }
    };
    
    // 给iframe一些时间加载
    const timer = setTimeout(checkIframeLoaded, 3000);
    return () => clearTimeout(timer);
  }, [iframeUrl]);
  
  return (
    <div className="iframe-container">
      <div className="controls bg-gray-100 p-4 flex flex-col md:flex-row md:items-center justify-between">
        <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4 mb-2 md:mb-0">
          <h1 className="text-xl font-bold">嵌入式页面查看器</h1>
          <div className="flex items-center space-x-2">
            <input 
              type="text" 
              value={inputUrl} 
              onChange={handleUrlChange}
              onKeyPress={handleKeyPress}
              placeholder="输入网址 (例如: http://example.com)"
              className="px-3 py-2 border border-gray-300 rounded-md w-full md:w-96"
            />
            <button 
              onClick={handleLoad}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md whitespace-nowrap"
            >
              加载
            </button>
            <button 
              onClick={handleReload}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md"
            >
              刷新
            </button>
          </div>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={toggleIphoneMode}
            className={`${isIphoneMode ? 'bg-purple-500 hover:bg-purple-600' : 'bg-gray-500 hover:bg-gray-600'} text-white px-4 py-2 rounded-md`}
          >
            {isIphoneMode ? 'iPhone模式' : '原始尺寸'}
          </button>
          <button 
            onClick={toggleFullscreen}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
          >
            {isFullscreen ? '退出全屏' : '全屏查看'}
          </button>
        </div>
      </div>
      
      {errorMessage && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
          <p>{errorMessage}</p>
          <p className="text-sm mt-2">
            注意：许多网站（如百度、谷歌等）设置了安全限制，不允许被嵌入到iframe中。
            这是一种安全机制，用于防止点击劫持等攻击。
          </p>
          <p className="text-sm mt-1">
            解决方案：尝试使用不设置X-Frame-Options或Content-Security-Policy头部的网站，
            或者使用允许被嵌入的网站（如某些开发测试网站）。
          </p>
        </div>
      )}
      
      <div className={`iframe-wrapper ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''} ${isIphoneMode ? 'flex justify-center items-start py-8' : ''}`}>
        {isLoading && (
          <div className={`${isIphoneMode ? 'absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2' : 'absolute inset-0'} flex items-center justify-center bg-gray-100 bg-opacity-75 z-10`}>
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-2"></div>
              <p>加载中...</p>
            </div>
          </div>
        )}
        
        {isIphoneMode ? (
          <div className="iphone-frame relative">
            <div className="iphone-notch absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-black rounded-b-xl z-20"></div>
            <div className="iphone-body bg-black rounded-3xl p-3 shadow-xl">
              <div className="iphone-screen bg-white rounded-2xl overflow-hidden" style={{ width: '390px', height: '844px' }}>
                <iframe 
                  ref={iframeRef}
                  src={iframeUrl} 
                  title="Embedded Content"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
                  className="w-full h-full border-0"
                  onLoad={handleIframeLoad}
                  onError={handleIframeError}
                ></iframe>
              </div>
            </div>
          </div>
        ) : (
          <iframe 
            ref={iframeRef}
            src={iframeUrl} 
            title="Embedded Content"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
          ></iframe>
        )}
      </div>
    </div>
  );
};

export default App;

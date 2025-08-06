import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  const [iframeUrl, setIframeUrl] = useState('http://43.139.185.136:81/');
  const [inputUrl, setInputUrl] = useState('http://43.139.185.136:81/');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isIphoneMode, setIsIphoneMode] = useState(true); // 默认启用iPhone模式
  const [loadAttempts, setLoadAttempts] = useState(0);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [proxyEnabled, setProxyEnabled] = useState(false);
  const iframeRef = useRef(null);
  
  useEffect(() => {
    // 清除错误消息当URL改变时
    setErrorMessage('');
    setIsLoading(true);
    setLoadAttempts(prev => prev + 1);
  }, [iframeUrl]);
  
  const handleUrlChange = (e) => {
    setInputUrl(e.target.value);
    // 当用户输入时清除错误信息
    if (errorMessage) setErrorMessage('');
  };
  
  const handleLoad = () => {
    // 验证URL格式
    try {
      // 处理没有协议的URL
      let urlToLoad = inputUrl.trim();
      
      // 处理特殊情况：如果是IP地址或本地域名且没有协议
      if (!urlToLoad.startsWith('http://') && !urlToLoad.startsWith('https://')) {
        urlToLoad = `http://${urlToLoad}`;
        setInputUrl(urlToLoad);
      }
      
      // 验证URL格式
      new URL(urlToLoad);
      
      // 如果启用了代理模式，使用代理URL
      if (proxyEnabled) {
        // 这里使用一个简单的CORS代理示例，实际使用时可能需要自己搭建代理服务
        const proxyUrl = `https://cors-anywhere.herokuapp.com/${urlToLoad}`;
        setIframeUrl(proxyUrl);
      } else {
        setIframeUrl(urlToLoad);
      }
      
      setIsLoading(true);
      setLoadAttempts(prev => prev + 1);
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
      setErrorMessage('');
      
      // 强制重新加载iframe
      const currentUrl = iframeUrl;
      iframeRef.current.src = 'about:blank';
      
      setTimeout(() => {
        if (iframeRef.current) {
          iframeRef.current.src = currentUrl;
          setLoadAttempts(prev => prev + 1);
        }
      }, 200);
    }
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
  
  const toggleIphoneMode = () => {
    setIsIphoneMode(!isIphoneMode);
  };
  
  const toggleAdvancedOptions = () => {
    setShowAdvancedOptions(!showAdvancedOptions);
  };
  
  const toggleProxy = () => {
    setProxyEnabled(!proxyEnabled);
    // 当切换代理状态时，如果已经有URL，则重新加载
    if (iframeUrl && iframeUrl !== 'about:blank') {
      setTimeout(handleReload, 100);
    }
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
        
        // 检查是否已经尝试了足够多次，避免无限循环
        if (loadAttempts <= 1) {
          setIsLoading(false);
          // 提供更详细的错误信息
          setErrorMessage(`无法加载页面 "${iframeUrl}"，可能是由于该网站设置了X-Frame-Options或Content-Security-Policy限制。`);
        }
      }
    };
    
    // 给iframe一些时间加载
    const shortTimer = setTimeout(() => {
      // 快速检查一次
      if (isLoading) checkIframeLoaded();
    }, 1500);
    
    // 最终检查
    const finalTimer = setTimeout(() => {
      if (isLoading) {
        checkIframeLoaded();
        // 如果还在加载，可能是网络问题
        setIsLoading(false);
      }
    }, 5000);
    
    return () => {
      clearTimeout(shortTimer);
      clearTimeout(finalTimer);
    };
  }, [iframeUrl, loadAttempts, isLoading]);
  
  return (
    <div className="iframe-container">
      <div className="controls bg-gray-100 p-4 flex flex-col space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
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
            <button 
              onClick={toggleAdvancedOptions}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md"
            >
              {showAdvancedOptions ? '隐藏选项' : '高级选项'}
            </button>
          </div>
        </div>
        
        {showAdvancedOptions && (
          <div className="bg-gray-200 p-3 rounded-md">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center space-x-2">
                <label className="inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={proxyEnabled} 
                    onChange={toggleProxy}
                    className="form-checkbox h-5 w-5 text-blue-600"
                  />
                  <span className="ml-2">使用CORS代理 (尝试解决跨域问题)</span>
                </label>
                <div className="text-xs text-gray-500 ml-2">
                  <span className="bg-yellow-100 px-1 rounded">实验性功能</span>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                <p>提示: 如果网站无法加载，可能是因为该网站设置了X-Frame-Options或Content-Security-Policy头部，禁止在iframe中嵌入。</p>
                <p>常见无法嵌入的网站: 百度、谷歌、淘宝、京东等大型网站通常都禁止被嵌入。</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {errorMessage && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
          <p className="font-medium">{errorMessage}</p>
          <div className="text-sm mt-2 space-y-1">
            <p>
              <span className="font-semibold">原因说明：</span> 许多网站（如百度、谷歌、淘宝等）设置了安全限制，
              不允许被嵌入到iframe中。这是一种安全机制，用于防止点击劫持等攻击。
            </p>
            <p>
              <span className="font-semibold">技术细节：</span> 这些网站通过设置 
              <code className="bg-red-50 px-1 rounded">X-Frame-Options: SAMEORIGIN</code> 或
              <code className="bg-red-50 px-1 rounded">Content-Security-Policy: frame-ancestors 'self'</code> 
              等HTTP头来实现限制。
            </p>
            <p>
              <span className="font-semibold">可能的解决方案：</span>
            </p>
            <ul className="list-disc pl-5">
              <li>尝试使用不设置X-Frame-Options的网站</li>
              <li>使用专门设计用于嵌入的网站或服务</li>
              <li>点击"高级选项"尝试使用CORS代理（实验性功能，不保证成功）</li>
              <li>对于自己的网站，可以设置适当的CORS和CSP策略允许嵌入</li>
            </ul>
          </div>
        </div>
      )}
      
      <div className={`iframe-wrapper ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''} ${isIphoneMode ? 'flex justify-center items-start py-8' : ''}`}>
        {isLoading && (
          <div className={`${isIphoneMode ? 'absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30' : 'absolute inset-0 z-10'} flex items-center justify-center bg-gray-100 bg-opacity-75`}>
            <div className="text-center bg-white p-4 rounded-lg shadow-lg">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-2"></div>
              <p className="text-gray-700">正在加载 {new URL(iframeUrl).hostname}...</p>
              <p className="text-xs text-gray-500 mt-1">加载时间取决于网站响应速度</p>
            </div>
          </div>
        )}
        
        {isIphoneMode ? (
          <div className="iphone-frame relative">
            <div className="iphone-notch absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-black rounded-b-xl z-20"></div>
            <div className="iphone-body bg-black rounded-3xl p-3 shadow-xl">
              <div className="iphone-screen bg-white rounded-2xl overflow-hidden" style={{ width: '390px', height: '844px' }}>
                <div className="absolute top-0 left-0 right-0 h-6 bg-black z-10 flex items-center justify-between px-6">
                  <div className="text-white text-xs">9:41</div>
                  <div className="flex items-center space-x-1">
                    <div className="w-4 h-3 bg-white opacity-80 rounded-sm"></div>
                    <div className="w-3 h-3 bg-white opacity-80 rounded-full"></div>
                    <div className="w-6 h-3 bg-white opacity-80 rounded-sm"></div>
                  </div>
                </div>
                <iframe 
                  key={`iframe-${loadAttempts}`}
                  ref={iframeRef}
                  src={iframeUrl} 
                  title="Embedded Content"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
                  className="w-full h-full border-0"
                  onLoad={handleIframeLoad}
                  onError={handleIframeError}
                ></iframe>
              </div>
              <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-400 rounded-full"></div>
            </div>
          </div>
        ) : (
          <iframe 
            key={`iframe-${loadAttempts}`}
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

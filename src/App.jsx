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
  const [proxyUrl, setProxyUrl] = useState('https://cors-anywhere.herokuapp.com/');
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [debugInfo, setDebugInfo] = useState({});
  const [iframeWidth, setIframeWidth] = useState(390); // iPhone 默认宽度
  const [iframeHeight, setIframeHeight] = useState(844); // iPhone 默认高度
  const iframeRef = useRef(null);
  
  useEffect(() => {
    // 清除错误消息当URL改变时
    setErrorMessage('');
    setIsLoading(true);
    setLoadAttempts(prev => prev + 1);
    
    // 收集调试信息
    try {
      const urlObj = new URL(iframeUrl);
      setDebugInfo(prev => ({
        ...prev,
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        pathname: urlObj.pathname,
        timestamp: new Date().toISOString()
      }));
    } catch (e) {
      // 忽略无效URL的错误
    }
  }, [iframeUrl]);
  
  const handleUrlChange = (e) => {
    setInputUrl(e.target.value);
    // 当用户输入时清除错误信息
    if (errorMessage) setErrorMessage('');
  };
  
  const handleProxyUrlChange = (e) => {
    setProxyUrl(e.target.value);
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
        // 确保代理URL以斜杠结尾
        const formattedProxyUrl = proxyUrl.endsWith('/') ? proxyUrl : `${proxyUrl}/`;
        const finalUrl = `${formattedProxyUrl}${urlToLoad}`;
        
        // 添加到调试信息
        setDebugInfo(prev => ({
          ...prev,
          originalUrl: urlToLoad,
          proxyUrl: formattedProxyUrl,
          finalUrl: finalUrl,
          proxyEnabled: true
        }));
        
        setIframeUrl(finalUrl);
      } else {
        setDebugInfo(prev => ({
          ...prev,
          originalUrl: urlToLoad,
          proxyEnabled: false
        }));
        
        setIframeUrl(urlToLoad);
      }
      
      setIsLoading(true);
      setLoadAttempts(prev => prev + 1);
    } catch (e) {
      setErrorMessage('请输入有效的URL');
      setDebugInfo(prev => ({
        ...prev,
        error: e.message
      }));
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
      
      // 添加到调试信息
      setDebugInfo(prev => ({
        ...prev,
        action: 'reload',
        timestamp: new Date().toISOString()
      }));
      
      setTimeout(() => {
        if (iframeRef.current) {
          iframeRef.current.src = currentUrl;
          setLoadAttempts(prev => prev + 1);
        }
      }, 300); // 增加延迟以确保完全清除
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
      // 添加到调试信息
      setDebugInfo(prev => ({
        ...prev,
        action: 'toggleProxy',
        newProxyState: !proxyEnabled,
        timestamp: new Date().toISOString()
      }));
      
      // 延迟执行以确保状态已更新
      setTimeout(() => {
        handleLoad();
      }, 100);
    }
  };
  
  const toggleDebugInfo = () => {
    setShowDebugInfo(!showDebugInfo);
  };
  
  const handleIframeLoad = () => {
    setIsLoading(false);
    
    // 添加到调试信息
    setDebugInfo(prev => ({
      ...prev,
      status: 'loaded',
      timestamp: new Date().toISOString()
    }));
    
    // 尝试获取iframe内容信息
    try {
      if (iframeRef.current && iframeRef.current.contentWindow) {
        // 使用try-catch包裹每个可能引发跨域错误的属性访问
        try {
          const href = iframeRef.current.contentWindow.location.href;
          const hostname = iframeRef.current.contentWindow.location.hostname;
          const protocol = iframeRef.current.contentWindow.location.protocol;
          
          setDebugInfo(prev => ({
            ...prev,
            iframeLocation: { href, hostname, protocol },
            crossOriginBlocked: false
          }));
        } catch (locationError) {
          // 跨域限制，无法访问location属性
          setDebugInfo(prev => ({
            ...prev,
            crossOriginBlocked: true,
            locationError: locationError.toString()
          }));
        }
      }
    } catch (e) {
      // 跨域限制，无法访问iframe内容
      setDebugInfo(prev => ({
        ...prev,
        crossOriginBlocked: true,
        accessError: e.toString()
      }));
    }
  };
  
  const handleIframeError = () => {
    setIsLoading(false);
    setErrorMessage('无法加载页面，可能是由于跨域限制或网站不存在');
    
    // 添加到调试信息
    setDebugInfo(prev => ({
      ...prev,
      status: 'error',
      timestamp: new Date().toISOString()
    }));
  };
  
  // 处理iPhone尺寸变更
  const handleSizeChange = (preset) => {
    switch(preset) {
      case 'iphone13':
        setIframeWidth(390);
        setIframeHeight(844);
        break;
      case 'iphone13mini':
        setIframeWidth(375);
        setIframeHeight(812);
        break;
      case 'iphone13promax':
        setIframeWidth(428);
        setIframeHeight(926);
        break;
      case 'iphone14':
        setIframeWidth(390);
        setIframeHeight(844);
        break;
      case 'iphone14pro':
        setIframeWidth(393);
        setIframeHeight(852);
        break;
      case 'iphone14promax':
        setIframeWidth(430);
        setIframeHeight(932);
        break;
      case 'iphone15':
        setIframeWidth(393);
        setIframeHeight(852);
        break;
      case 'iphone15pro':
        setIframeWidth(393);
        setIframeHeight(852);
        break;
      case 'iphone15promax':
        setIframeWidth(430);
        setIframeHeight(932);
        break;
      case 'iphone16':
        setIframeWidth(393);
        setIframeHeight(852);
        break;
      case 'iphone16pro':
        setIframeWidth(393);
        setIframeHeight(852);
        break;
      case 'iphone16promax':
        setIframeWidth(430);
        setIframeHeight(932);
        break;
      default:
        setIframeWidth(390);
        setIframeHeight(844);
    }
  };
  
  // 尝试处理iframe加载失败的情况
  useEffect(() => {
    const checkIframeLoaded = () => {
      try {
        // 尝试访问iframe内容，如果成功则表示加载成功
        if (iframeRef.current && iframeRef.current.contentWindow) {
          try {
            // 使用单独的try-catch块来处理document访问
            const iframeDoc = iframeRef.current.contentWindow.document;
            // 如果能访问到文档，说明没有跨域限制
            setIsLoading(false);
            
            // 添加到调试信息
            setDebugInfo(prev => ({
              ...prev,
              accessStatus: 'success',
              documentAccessible: true
            }));
          } catch (docError) {
            // 无法访问document，这是跨域限制的典型情况
            console.log("无法访问iframe文档，存在跨域限制:", docError);
            
            // 添加到调试信息
            setDebugInfo(prev => ({
              ...prev,
              accessStatus: 'blocked',
              documentError: docError.toString(),
              documentAccessible: false
            }));
            
            // 检查是否已经尝试了足够多次，避免无限循环
            if (loadAttempts <= 1) {
              setIsLoading(false);
              
              // 提供更详细的错误信息
              let errorMsg = `无法访问页面内容 "${iframeUrl}"，该网站设置了跨域限制，禁止在iframe中嵌入。`;
              
              // 如果是IP地址，提供更具体的建议
              if (/^http:\/\/\d+\.\d+\.\d+\.\d+/.test(iframeUrl)) {
                errorMsg += " 对于IP地址访问，请确认该服务器允许被嵌入，并且没有设置安全限制头。";
              }
              
              setErrorMessage(errorMsg);
            }
          }
        }
      } catch (e) {
        // 如果出现错误，可能是由于跨域限制
        console.log("访问iframe时出错:", e);
        
        // 添加到调试信息
        setDebugInfo(prev => ({
          ...prev,
          accessStatus: 'error',
          error: e.toString(),
          documentAccessible: false
        }));
        
        // 检查是否已经尝试了足够多次，避免无限循环
        if (loadAttempts <= 1) {
          setIsLoading(false);
          
          // 提供更详细的错误信息
          let errorMsg = `无法加载页面 "${iframeUrl}"，可能是由于该网站设置了X-Frame-Options或Content-Security-Policy限制。`;
          
          // 如果是IP地址，提供更具体的建议
          if (/^http:\/\/\d+\.\d+\.\d+\.\d+/.test(iframeUrl)) {
            errorMsg += " 对于IP地址访问，请确认该服务器允许被嵌入，并且没有设置安全限制头。";
          }
          
          setErrorMessage(errorMsg);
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
        
        // 添加到调试信息
        setDebugInfo(prev => ({
          ...prev,
          loadingTimeout: true,
          timestamp: new Date().toISOString()
        }));
      }
    }, 8000); // 增加超时时间
    
    return () => {
      clearTimeout(shortTimer);
      clearTimeout(finalTimer);
    };
  }, [iframeUrl, loadAttempts, isLoading]);
  
  // 尝试使用fetch检查URL是否可访问及其响应头
  useEffect(() => {
    const checkUrlHeaders = async () => {
      if (!iframeUrl || iframeUrl === 'about:blank') return;
      
      try {
        // 使用no-cors模式，这样即使有CORS限制也不会报错
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5秒超时
        
        try {
          const response = await fetch(iframeUrl, { 
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-cache',
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          // 由于no-cors模式，我们无法读取响应头，但至少知道URL是可访问的
          setDebugInfo(prev => ({
            ...prev,
            urlAccessible: true,
            fetchTimestamp: new Date().toISOString()
          }));
        } catch (fetchError) {
          clearTimeout(timeoutId);
          
          if (fetchError.name === 'AbortError') {
            // 请求超时
            setDebugInfo(prev => ({
              ...prev,
              urlAccessible: 'timeout',
              fetchError: 'Request timeout after 5000ms',
              fetchTimestamp: new Date().toISOString()
            }));
          } else {
            // 其他fetch错误
            setDebugInfo(prev => ({
              ...prev,
              urlAccessible: false,
              fetchError: fetchError.toString(),
              fetchTimestamp: new Date().toISOString()
            }));
          }
        }
      } catch (e) {
        // URL可能无法访问
        setDebugInfo(prev => ({
          ...prev,
          urlAccessible: false,
          fetchError: e.toString(),
          fetchTimestamp: new Date().toISOString()
        }));
      }
    };
    
    checkUrlHeaders();
  }, [iframeUrl]);
  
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
          <div className="flex flex-wrap gap-2 justify-end">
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
            <button 
              onClick={toggleDebugInfo}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
            >
              {showDebugInfo ? '隐藏调试' : '显示调试'}
            </button>
          </div>
        </div>
        
        {showAdvancedOptions && (
          <div className="bg-gray-200 p-3 rounded-md">
            <div className="flex flex-col space-y-4">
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
                
                {proxyEnabled && (
                  <div className="flex items-center space-x-2 ml-7">
                    <input 
                      type="text" 
                      value={proxyUrl} 
                      onChange={handleProxyUrlChange}
                      placeholder="代理服务器URL"
                      className="px-3 py-2 border border-gray-300 rounded-md w-full md:w-96 text-sm"
                    />
                    <div className="text-xs text-gray-500">
                      <span className="bg-blue-100 px-1 rounded">示例: https://cors-anywhere.herokuapp.com/</span>
                    </div>
                  </div>
                )}
              </div>
              
              {isIphoneMode && (
                <div className="border-t border-gray-300 pt-3">
                  <h3 className="font-medium mb-2">iPhone 尺寸预设</h3>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleSizeChange('iphone13')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 13/14</button>
                    <button onClick={() => handleSizeChange('iphone13mini')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 13 Mini</button>
                    <button onClick={() => handleSizeChange('iphone13promax')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 13 Pro Max</button>
                    <button onClick={() => handleSizeChange('iphone14pro')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 14 Pro</button>
                    <button onClick={() => handleSizeChange('iphone14promax')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 14 Pro Max</button>
                    <button onClick={() => handleSizeChange('iphone15')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 15</button>
                    <button onClick={() => handleSizeChange('iphone16')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 16</button>
                    <button onClick={() => handleSizeChange('iphone16promax')} className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-sm">iPhone 16 Pro Max</button>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    当前尺寸: {iframeWidth} × {iframeHeight} px
                  </div>
                </div>
              )}
              
              <div className="text-sm text-gray-600 border-t border-gray-300 pt-3">
                <h3 className="font-medium mb-2">常见问题</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>如果网站无法加载，可能是因为该网站设置了X-Frame-Options或Content-Security-Policy头部，禁止在iframe中嵌入。</li>
                  <li>常见无法嵌入的网站: 百度、谷歌、淘宝、京东等大型网站通常都禁止被嵌入。</li>
                  <li>IP地址访问: 如果您尝试嵌入通过IP地址访问的网站，请确保该服务器没有设置安全限制。</li>
                  <li>尝试使用不同的代理服务器: 如果一个代理服务器不起作用，可以尝试其他代理服务器。</li>
                </ul>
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
              <li>如果您控制目标服务器，可以添加以下HTTP头允许嵌入：
                <code className="bg-red-50 px-1 rounded block mt-1">
                  Access-Control-Allow-Origin: *<br/>
                  X-Frame-Options: ALLOWALL<br/>
                  Content-Security-Policy: frame-ancestors *
                </code>
              </li>
            </ul>
          </div>
          
          {/* 添加更多针对IP地址的建议 */}
          {/^http:\/\/\d+\.\d+\.\d+\.\d+/.test(iframeUrl) && (
            <div className="mt-3 bg-blue-50 p-3 rounded">
              <p className="font-semibold text-blue-700">IP地址访问提示：</p>
              <ul className="list-disc pl-5 text-blue-700">
                <li>对于通过IP地址访问的服务器，确保该服务器没有设置限制iframe嵌入的安全头</li>
                <li>检查服务器的nginx/apache配置，确保没有全局设置X-Frame-Options</li>
                <li>如果是您自己的服务器，可以修改配置允许iframe嵌入</li>
                <li>尝试使用代理模式可能会有所帮助</li>
              </ul>
            </div>
          )}
        </div>
      )}
      
      {showDebugInfo && (
        <div className="bg-gray-800 text-green-400 p-4 mb-4 rounded font-mono text-xs overflow-auto max-h-40">
          <h3 className="text-white mb-2">调试信息</h3>
          <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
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
              <div className="iphone-screen bg-white rounded-2xl overflow-hidden" style={{ width: `${iframeWidth}px`, height: `${iframeHeight}px` }}>
                <div className="absolute top-0 left-0 right-0 h-6 bg-black z-10 flex items-center justify-between px-6">
                  <div className="text-white text-xs">{new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</div>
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
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation allow-modals"
                  className="w-full h-full border-0"
                  onLoad={handleIframeLoad}
                  onError={handleIframeError}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  importance="high" // 提高加载优先级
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
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation allow-modals"
            className="w-full h-full border-0"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            importance="high" // 提高加载优先级
          ></iframe>
        )}
      </div>
    </div>
  );
};

export default App;

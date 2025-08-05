import React, { useState, useEffect } from 'react';

const App = () => {
  const [iframeUrl, setIframeUrl] = useState('http://30.211.129.91:8089/');
  const [inputUrl, setInputUrl] = useState('http://30.211.129.91:8089/');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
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
      new URL(inputUrl);
      setIframeUrl(inputUrl);
    } catch (e) {
      // 如果URL格式不正确，尝试添加http://
      try {
        const urlWithProtocol = `http://${inputUrl}`;
        new URL(urlWithProtocol);
        setIframeUrl(urlWithProtocol);
        setInputUrl(urlWithProtocol);
      } catch (e) {
        setErrorMessage('请输入有效的URL');
      }
    }
  };
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLoad();
    }
  };
  
  const handleReload = () => {
    const iframe = document.getElementById('embedded-iframe');
    if (iframe) {
      setIsLoading(true);
      iframe.src = iframeUrl;
    }
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
  
  const handleIframeLoad = () => {
    setIsLoading(false);
  };
  
  const handleIframeError = () => {
    setIsLoading(false);
    setErrorMessage('无法加载页面，可能是由于跨域限制或网站不存在');
  };
  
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
        <button 
          onClick={toggleFullscreen}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
        >
          {isFullscreen ? '退出全屏' : '全屏查看'}
        </button>
      </div>
      
      {errorMessage && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
          <p>{errorMessage}</p>
          <p className="text-sm mt-2">
            注意：许多网站（如百度、谷歌等）设置了安全限制，不允许被嵌入到iframe中。
            这是一种安全机制，用于防止点击劫持等攻击。
          </p>
        </div>
      )}
      
      <div className={`iframe-wrapper ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75 z-10">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-2"></div>
              <p>加载中...</p>
            </div>
          </div>
        )}
        <iframe 
          id="embedded-iframe"
          src={iframeUrl} 
          title="Embedded Content"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          className="w-full h-full border-0"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        ></iframe>
      </div>
    </div>
  );
};

export default App;

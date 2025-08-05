import React, { useState } from 'react';

const App = () => {
  const [iframeUrl, setIframeUrl] = useState('http://30.211.129.91:8089/');
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const handleReload = () => {
    const iframe = document.getElementById('embedded-iframe');
    if (iframe) {
      iframe.src = iframe.src;
    }
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
  
  return (
    <div className="iframe-container">
      <div className="controls bg-gray-100 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">嵌入式页面查看器</h1>
          <input 
            type="text" 
            value={iframeUrl} 
            onChange={(e) => setIframeUrl(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md w-96"
          />
          <button 
            onClick={() => setIframeUrl(iframeUrl)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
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
        <button 
          onClick={toggleFullscreen}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
        >
          {isFullscreen ? '退出全屏' : '全屏查看'}
        </button>
      </div>
      
      <div className={`iframe-wrapper ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
        <iframe 
          id="embedded-iframe"
          src={iframeUrl} 
          title="Embedded Content"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          className="w-full h-full border-0"
        ></iframe>
      </div>
    </div>
  );
};

export default App;

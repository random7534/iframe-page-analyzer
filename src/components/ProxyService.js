/**
 * 代理服务工具类
 * 用于处理跨域请求和iframe嵌入问题
 */

class ProxyService {
  /**
   * 检查URL是否可能被嵌入到iframe中
   * @param {string} url - 要检查的URL
   * @returns {Promise<Object>} - 包含检查结果的对象
   */
  static async checkEmbeddable(url) {
    try {
      // 尝试使用HEAD请求检查URL
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      try {
        const response = await fetch(url, { 
          method: 'HEAD',
          mode: 'no-cors', // 使用no-cors模式避免CORS错误
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        // 由于使用no-cors，我们无法读取响应头
        // 但至少知道URL是可访问的
        return {
          accessible: true,
          status: 'unknown', // 无法获取实际状态码
          headers: null,     // 无法获取响应头
          error: null
        };
      } catch (error) {
        clearTimeout(timeoutId);
        
        if (error.name === 'AbortError') {
          return {
            accessible: false,
            status: null,
            headers: null,
            error: 'Request timeout'
          };
        }
        
        return {
          accessible: false,
          status: null,
          headers: null,
          error: error.message
        };
      }
    } catch (error) {
      return {
        accessible: false,
        status: null,
        headers: null,
        error: error.message
      };
    }
  }
  
  /**
   * 获取可用的公共CORS代理列表
   * @returns {Array<Object>} - 代理列表
   */
  static getPublicProxies() {
    return [
      {
        name: 'CORS Anywhere (Heroku)',
        url: 'https://cors-anywhere.herokuapp.com/',
        description: '需要临时访问权限，点击代理URL获取'
      },
      {
        name: 'AllOrigins',
        url: 'https://api.allorigins.win/raw?url=',
        description: '公共代理服务，无需权限'
      },
      {
        name: 'CORS.sh',
        url: 'https://cors.sh/',
        description: '需要API密钥'
      },
      {
        name: 'Cloudflare Workers',
        url: 'https://corsproxy.io/?',
        description: '基于Cloudflare Workers的代理'
      }
    ];
  }
  
  /**
   * 检测URL是否可能设置了X-Frame-Options
   * 注意：由于浏览器的安全限制，这个方法不能直接检测X-Frame-Options
   * 我们只能通过间接方式推测
   * 
   * @param {string} url - 要检查的URL
   * @returns {Promise<Object>} - 检查结果
   */
  static async detectFrameRestrictions(url) {
    // 创建一个隐藏的iframe进行测试
    const testFrame = document.createElement('iframe');
    testFrame.style.display = 'none';
    testFrame.src = url;
    
    document.body.appendChild(testFrame);
    
    return new Promise((resolve) => {
      // 设置超时
      const timeout = setTimeout(() => {
        document.body.removeChild(testFrame);
        resolve({
          likely_restricted: true,
          reason: 'timeout',
          message: '加载超时，可能存在限制'
        });
      }, 5000);
      
      // 监听加载事件
      testFrame.onload = () => {
        clearTimeout(timeout);
        
        try {
          // 尝试访问iframe内容
          const frameContent = testFrame.contentWindow.document;
          const title = frameContent.title;
          
          document.body.removeChild(testFrame);
          
          resolve({
            likely_restricted: false,
            reason: 'accessible',
            message: '可以访问iframe内容',
            title: title
          });
        } catch (e) {
          // 如果出现错误，可能是由于跨域限制
          document.body.removeChild(testFrame);
          
          resolve({
            likely_restricted: true,
            reason: 'cross_origin_blocked',
            message: '无法访问iframe内容，可能存在X-Frame-Options或CSP限制',
            error: e.toString()
          });
        }
      };
      
      // 监听错误事件
      testFrame.onerror = (e) => {
        clearTimeout(timeout);
        document.body.removeChild(testFrame);
        
        resolve({
          likely_restricted: true,
          reason: 'error',
          message: '加载iframe时出错',
          error: e.toString()
        });
      };
    });
  }
}

export default ProxyService;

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
        // 使用图片加载测试作为备用方法
        const imgTestPromise = new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ imgLoadable: true });
          img.onerror = () => resolve({ imgLoadable: false });
          img.src = url;
          setTimeout(() => resolve({ imgLoadable: 'timeout' }), 3000);
        });
        
        // 同时尝试fetch请求
        const fetchPromise = fetch(url, { 
          method: 'HEAD',
          mode: 'no-cors', // 使用no-cors模式避免CORS错误
          signal: controller.signal,
          cache: 'no-cache'
        }).then(() => ({ fetchable: true }))
          .catch(error => ({ 
            fetchable: false, 
            fetchError: error.toString() 
          }));
        
        // 使用Promise.race同时尝试多种方法
        const results = await Promise.all([fetchPromise, imgTestPromise]);
        clearTimeout(timeoutId);
        
        // 合并结果
        const combinedResult = Object.assign({}, ...results);
        
        return {
          accessible: combinedResult.fetchable || combinedResult.imgLoadable === true,
          fetchable: combinedResult.fetchable,
          imgLoadable: combinedResult.imgLoadable,
          status: 'unknown', // 无法获取实际状态码
          headers: null,     // 无法获取响应头
          error: combinedResult.fetchError || null,
          timestamp: new Date().toISOString()
        };
      } catch (error) {
        clearTimeout(timeoutId);
        
        if (error.name === 'AbortError') {
          return {
            accessible: false,
            status: null,
            headers: null,
            error: 'Request timeout',
            timestamp: new Date().toISOString()
          };
        }
        
        return {
          accessible: false,
          status: null,
          headers: null,
          error: error.message,
          timestamp: new Date().toISOString()
        };
      }
    } catch (error) {
      return {
        accessible: false,
        status: null,
        headers: null,
        error: error.message,
        timestamp: new Date().toISOString()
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
        description: '需要临时访问权限，点击代理URL获取',
        reliability: 'medium'
      },
      {
        name: 'AllOrigins',
        url: 'https://api.allorigins.win/raw?url=',
        description: '公共代理服务，无需权限',
        reliability: 'high'
      },
      {
        name: 'CORS.sh',
        url: 'https://cors.sh/',
        description: '需要API密钥',
        reliability: 'high'
      },
      {
        name: 'Cloudflare Workers',
        url: 'https://corsproxy.io/?',
        description: '基于Cloudflare Workers的代理',
        reliability: 'high'
      },
      {
        name: 'thingproxy',
        url: 'https://thingproxy.freeboard.io/fetch/',
        description: '开源代理服务',
        reliability: 'medium'
      },
      {
        name: 'YaCDN',
        url: 'https://yacdn.org/proxy/',
        description: '另一个CORS代理',
        reliability: 'medium'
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
    return new Promise((resolve) => {
      // 创建一个隐藏的iframe进行测试
      const testFrame = document.createElement('iframe');
      testFrame.style.position = 'absolute';
      testFrame.style.left = '-9999px';
      testFrame.style.width = '1px';
      testFrame.style.height = '1px';
      testFrame.src = url;
      
      // 添加安全属性
      testFrame.sandbox = 'allow-same-origin allow-scripts';
      
      // 设置超时
      const timeout = setTimeout(() => {
        if (document.body.contains(testFrame)) {
          document.body.removeChild(testFrame);
        }
        resolve({
          likely_restricted: true,
          reason: 'timeout',
          message: '加载超时，可能存在限制',
          timestamp: new Date().toISOString()
        });
      }, 5000);
      
      // 监听加载事件
      testFrame.onload = () => {
        clearTimeout(timeout);
        
        try {
          // 尝试访问iframe内容
          const frameWindow = testFrame.contentWindow;
          
          // 尝试访问location (这通常会在跨域时失败)
          try {
            const href = frameWindow.location.href;
            const frameContent = frameWindow.document;
            const title = frameContent.title;
            
            if (document.body.contains(testFrame)) {
              document.body.removeChild(testFrame);
            }
            
            resolve({
              likely_restricted: false,
              reason: 'accessible',
              message: '可以访问iframe内容',
              title: title,
              href: href,
              timestamp: new Date().toISOString()
            });
          } catch (locationError) {
            // 无法访问location，这是跨域限制的典型情况
            if (document.body.contains(testFrame)) {
              document.body.removeChild(testFrame);
            }
            
            resolve({
              likely_restricted: true,
              reason: 'cross_origin_blocked',
              message: '无法访问iframe内容，可能存在X-Frame-Options或CSP限制',
              error: locationError.toString(),
              errorType: 'location_access',
              timestamp: new Date().toISOString()
            });
          }
        } catch (e) {
          // 如果出现错误，可能是由于跨域限制
          if (document.body.contains(testFrame)) {
            document.body.removeChild(testFrame);
          }
          
          resolve({
            likely_restricted: true,
            reason: 'cross_origin_blocked',
            message: '无法访问iframe内容，可能存在X-Frame-Options或CSP限制',
            error: e.toString(),
            errorType: 'general_access',
            timestamp: new Date().toISOString()
          });
        }
      };
      
      // 监听错误事件
      testFrame.onerror = (e) => {
        clearTimeout(timeout);
        if (document.body.contains(testFrame)) {
          document.body.removeChild(testFrame);
        }
        
        resolve({
          likely_restricted: true,
          reason: 'error',
          message: '加载iframe时出错',
          error: e.toString(),
          timestamp: new Date().toISOString()
        });
      };
      
      // 将iframe添加到文档中
      document.body.appendChild(testFrame);
    });
  }
  
  /**
   * 尝试使用多种方法检测URL是否可以在iframe中嵌入
   * @param {string} url - 要检查的URL
   * @returns {Promise<Object>} - 检查结果
   */
  static async comprehensiveEmbedCheck(url) {
    try {
      // 并行执行多种检查方法
      const [embedResult, accessResult] = await Promise.all([
        this.checkEmbeddable(url),
        this.detectFrameRestrictions(url)
      ]);
      
      // 综合分析结果
      const canEmbed = !accessResult.likely_restricted || embedResult.accessible;
      
      return {
        canEmbed,
        embedResult,
        accessResult,
        timestamp: new Date().toISOString(),
        url
      };
    } catch (error) {
      return {
        canEmbed: false,
        error: error.toString(),
        timestamp: new Date().toISOString(),
        url
      };
    }
  }
}

export default ProxyService;

/**
 * URL处理工具函数
 */

/**
 * 规范化URL，确保URL有正确的协议前缀
 * @param {string} url - 输入的URL
 * @returns {string} - 规范化后的URL
 */
export function normalizeUrl(url) {
  if (!url) return '';
  
  url = url.trim();
  
  // 如果URL已经有协议，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // 对于IP地址或域名，添加http://前缀
  return `http://${url}`;
}

/**
 * 验证URL是否有效
 * @param {string} url - 要验证的URL
 * @returns {boolean} - URL是否有效
 */
export function isValidUrl(url) {
  try {
    new URL(normalizeUrl(url));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 检查URL是否是IP地址
 * @param {string} url - 要检查的URL
 * @returns {boolean} - 是否是IP地址
 */
export function isIpAddress(url) {
  // 提取主机名
  let hostname;
  try {
    hostname = new URL(normalizeUrl(url)).hostname;
  } catch (e) {
    return false;
  }
  
  // 检查是否是IPv4地址
  const ipv4Pattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = hostname.match(ipv4Pattern);
  
  if (!match) return false;
  
  // 验证每个数字是否在有效范围内
  for (let i = 1; i <= 4; i++) {
    const octet = parseInt(match[i], 10);
    if (octet < 0 || octet > 255) {
      return false;
    }
  }
  
  return true;
}

/**
 * 获取URL的域名部分
 * @param {string} url - 完整URL
 * @returns {string} - 域名
 */
export function getDomain(url) {
  try {
    return new URL(normalizeUrl(url)).hostname;
  } catch (e) {
    return '';
  }
}

/**
 * 检查URL是否是本地地址
 * @param {string} url - 要检查的URL
 * @returns {boolean} - 是否是本地地址
 */
export function isLocalUrl(url) {
  const domain = getDomain(url);
  return domain === 'localhost' || 
         domain === '127.0.0.1' || 
         domain.startsWith('192.168.') || 
         domain.startsWith('10.') || 
         domain.endsWith('.local');
}

/**
 * 构建代理URL
 * @param {string} proxyBaseUrl - 代理服务器基础URL
 * @param {string} targetUrl - 目标URL
 * @returns {string} - 完整的代理URL
 */
export function buildProxyUrl(proxyBaseUrl, targetUrl) {
  if (!proxyBaseUrl || !targetUrl) return targetUrl;
  
  // 确保目标URL是完整的URL
  const normalizedTargetUrl = normalizeUrl(targetUrl);
  
  // 处理不同类型的代理URL格式
  if (proxyBaseUrl.includes('?url=')) {
    // 处理查询参数形式的代理 (如 https://example.com/proxy?url=)
    const baseWithoutQuery = proxyBaseUrl.split('?url=')[0];
    return `${baseWithoutQuery}?url=${encodeURIComponent(normalizedTargetUrl)}`;
  } else if (proxyBaseUrl.includes('?')) {
    // 处理其他查询参数形式 (如 https://corsproxy.io/?)
    return `${proxyBaseUrl}${encodeURIComponent(normalizedTargetUrl)}`;
  } else {
    // 处理路径形式的代理 (如 https://cors-anywhere.herokuapp.com/)
    // 确保代理URL以斜杠结尾
    const formattedProxyUrl = proxyBaseUrl.endsWith('/') 
      ? proxyBaseUrl 
      : `${proxyBaseUrl}/`;
    
    return `${formattedProxyUrl}${normalizedTargetUrl}`;
  }
}

/**
 * 检测URL是否可能包含X-Frame-Options或CSP限制
 * 注意：这只是基于常见网站的启发式检查，不能100%准确
 * @param {string} url - 要检查的URL
 * @returns {Object} - 检查结果
 */
export function checkCommonRestrictedSites(url) {
  const normalizedUrl = normalizeUrl(url);
  let hostname;
  
  try {
    hostname = new URL(normalizedUrl).hostname;
  } catch (e) {
    return {
      likelyRestricted: false,
      confidence: 'unknown',
      reason: 'Invalid URL'
    };
  }
  
  // 已知设置了X-Frame-Options的常见网站
  const knownRestrictedSites = [
    { pattern: /baidu\.com$/, name: '百度', confidence: 'high' },
    { pattern: /google\.com$/, name: 'Google', confidence: 'high' },
    { pattern: /taobao\.com$/, name: '淘宝', confidence: 'high' },
    { pattern: /jd\.com$/, name: '京东', confidence: 'high' },
    { pattern: /tmall\.com$/, name: '天猫', confidence: 'high' },
    { pattern: /alipay\.com$/, name: '支付宝', confidence: 'high' },
    { pattern: /weibo\.com$/, name: '微博', confidence: 'high' },
    { pattern: /qq\.com$/, name: '腾讯', confidence: 'high' },
    { pattern: /microsoft\.com$/, name: '微软', confidence: 'high' },
    { pattern: /apple\.com$/, name: '苹果', confidence: 'high' },
    { pattern: /amazon\.com$/, name: '亚马逊', confidence: 'high' },
    { pattern: /facebook\.com$/, name: 'Facebook', confidence: 'high' },
    { pattern: /twitter\.com$/, name: 'Twitter', confidence: 'high' },
    { pattern: /instagram\.com$/, name: 'Instagram', confidence: 'high' },
    { pattern: /youtube\.com$/, name: 'YouTube', confidence: 'high' },
    { pattern: /netflix\.com$/, name: 'Netflix', confidence: 'high' },
    { pattern: /linkedin\.com$/, name: 'LinkedIn', confidence: 'high' },
    { pattern: /github\.com$/, name: 'GitHub', confidence: 'high' },
    { pattern: /stackoverflow\.com$/, name: 'Stack Overflow', confidence: 'high' }
  ];
  
  // 检查是否匹配已知限制网站
  for (const site of knownRestrictedSites) {
    if (site.pattern.test(hostname)) {
      return {
        likelyRestricted: true,
        confidence: site.confidence,
        reason: `${site.name}通常设置了X-Frame-Options或CSP限制`,
        site: site.name
      };
    }
  }
  
  // 检查是否是IP地址
  if (isIpAddress(url)) {
    return {
      likelyRestricted: false,
      confidence: 'medium',
      reason: 'IP地址访问，限制取决于服务器配置'
    };
  }
  
  // 默认返回
  return {
    likelyRestricted: false,
    confidence: 'low',
    reason: '未知网站，无法确定是否有嵌入限制'
  };
}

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
  
  // 确保代理URL以斜杠结尾
  const formattedProxyUrl = proxyBaseUrl.endsWith('/') 
    ? proxyBaseUrl 
    : `${proxyBaseUrl}/`;
  
  // 确保目标URL是完整的URL
  const normalizedTargetUrl = normalizeUrl(targetUrl);
  
  return `${formattedProxyUrl}${normalizedTargetUrl}`;
}

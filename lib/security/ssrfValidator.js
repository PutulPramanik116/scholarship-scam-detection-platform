import dns from 'dns/promises';
import net from 'net';
import * as cheerio from 'cheerio';

/**
 * Checks whether an IP address is private, loopback, link-local, or cloud metadata.
 * Blocks SSRF (Server-Side Request Forgery) attacks.
 */
export function isPrivateOrRestrictedIp(ip) {
  if (!ip) return true;

  // Clean IPv6-mapped IPv4 e.g. "::ffff:127.0.0.1"
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }

  // IPv4 Checks
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map((p) => parseInt(p, 10));
    if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
      return true;
    }

    // 0.0.0.0/8 (Broadcast/This network)
    if (parts[0] === 0) return true;

    // 10.0.0.0/8 (Private RFC 1918)
    if (parts[0] === 10) return true;

    // 127.0.0.0/8 (Loopback)
    if (parts[0] === 127) return true;

    // 100.64.0.0/10 (Shared address space / Carrier Grade NAT)
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;

    // 169.254.0.0/16 (Link Local / AWS/Azure/GCP metadata 169.254.169.254)
    if (parts[0] === 169 && parts[1] === 254) return true;

    // 172.16.0.0/12 (Private RFC 1918)
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;

    // 192.168.0.0/16 (Private RFC 1918)
    if (parts[0] === 192 && parts[1] === 168) return true;

    // 224.0.0.0/4 (Multicast)
    if (parts[0] >= 224 && parts[0] <= 239) return true;

    // 240.0.0.0/4 (Reserved)
    if (parts[0] >= 240) return true;

    // 255.255.255.255 (Broadcast)
    if (ip === '255.255.255.255') return true;

    return false;
  }

  // IPv6 Checks
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    // Loopback ::1
    if (lower === '::1' || lower === '0:0:0:0:0:0:0:1') return true;
    // Unspecified ::
    if (lower === '::' || lower === '0:0:0:0:0:0:0:0') return true;
    // Unique Local (fc00::/7)
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    // Link Local (fe80::/10)
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;

    return false;
  }

  return true; // Unknown address format is blocked by default
}

/**
 * Validates target URL against SSRF rules and resolves DNS
 */
export async function validateSafeUrl(urlString) {
  try {
    let parsedUrl;
    try {
      parsedUrl = new URL(urlString);
    } catch {
      return { isSafe: false, error: 'Invalid URL format' };
    }

    // Enforce HTTP / HTTPS protocol only
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return { isSafe: false, error: `Restricted protocol: ${parsedUrl.protocol}. Only HTTP and HTTPS are permitted.` };
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    // Block localhost, common internal domains and cloud metadata hostnames
    const blockedKeywords = ['localhost', 'local', 'internal', 'metadata.google.internal', 'instance-data'];
    if (blockedKeywords.some((b) => hostname === b || hostname.endsWith('.' + b))) {
      return { isSafe: false, error: 'Access to internal or loopback hostnames is prohibited.' };
    }

    // Direct IP host check
    if (net.isIP(hostname)) {
      if (isPrivateOrRestrictedIp(hostname)) {
        return { isSafe: false, error: 'Access to private, link-local, or metadata IP ranges is prohibited.' };
      }
      return { isSafe: true, url: parsedUrl.toString(), ip: hostname, hostname };
    }

    // Resolve DNS lookup to ensure domain does not point to internal IP (DNS Rebinding protection)
    const lookupResult = await dns.lookup(hostname, { all: true });
    if (!lookupResult || lookupResult.length === 0) {
      return { isSafe: false, error: 'Could not resolve domain name via DNS.' };
    }

    for (const record of lookupResult) {
      if (isPrivateOrRestrictedIp(record.address)) {
        return {
          isSafe: false,
          error: `Security violation: Domain resolves to restricted or internal address (${record.address}).`,
        };
      }
    }

    return {
      isSafe: true,
      url: parsedUrl.toString(),
      ip: lookupResult[0].address,
      hostname,
      allIps: lookupResult.map((r) => r.address),
    };
  } catch (error) {
    return { isSafe: false, error: error.message || 'DNS resolution failed.' };
  }
}

/**
 * Safely fetches webpage text without running JavaScript, capping bytes and enforcing timeouts.
 */
export async function safeFetchScholarshipPage(targetUrl, timeoutMs = 6000, maxBytes = 1.5 * 1024 * 1024) {
  const safeCheck = await validateSafeUrl(targetUrl);
  if (!safeCheck.isSafe) {
    return {
      success: false,
      error: safeCheck.error,
      title: '',
      description: '',
      extractedText: '',
      domain: '',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(safeCheck.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ScholarshipTrustScanner/1.0 (Academic Verification Tool)',
        'Accept': 'text/html,application/xhtml+xml,text/plain',
      },
      redirect: 'follow',
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        success: false,
        error: `Remote server responded with HTTP status ${response.status}`,
        domain: safeCheck.hostname,
        url: safeCheck.url,
      };
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      return {
        success: false,
        error: 'Remote resource is not HTML or plain text.',
        domain: safeCheck.hostname,
        url: safeCheck.url,
      };
    }

    // Limit byte reading to prevent decompression / memory bombs
    const reader = response.body.getReader();
    let receivedBytes = 0;
    const chunks = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      receivedBytes += value.length;
      if (receivedBytes > maxBytes) {
        controller.abort();
        break;
      }
      chunks.push(value);
    }

    const allBytes = new Uint8Array(receivedBytes);
    let position = 0;
    for (const chunk of chunks) {
      allBytes.set(chunk, position);
      position += chunk.length;
    }

    const rawHtml = new TextDecoder('utf-8').decode(allBytes);

    // Parse HTML safely with Cheerio (Does NOT execute JS)
    const $ = cheerio.load(rawHtml);

    // Remove scripts, styles, iframes, and svg
    $('script, style, iframe, noscript, svg, object, embed').remove();

    const title = $('title').text().trim() || $('h1').first().text().trim() || 'Untitled Scholarship Page';
    const metaDescription =
      $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      '';

    const bodyText = $('body')
      .text()
      .replace(/\s+/g, ' ')
      .trim();

    const fullContent = `${title}. ${metaDescription} ${bodyText}`.substring(0, 15000);

    return {
      success: true,
      url: safeCheck.url,
      domain: safeCheck.hostname,
      ip: safeCheck.ip,
      title,
      metaDescription,
      extractedText: fullContent,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    return {
      success: false,
      error: error.name === 'AbortError' ? 'Connection timed out while fetching webpage.' : error.message,
      domain: safeCheck.hostname,
      url: safeCheck.url,
    };
  }
}

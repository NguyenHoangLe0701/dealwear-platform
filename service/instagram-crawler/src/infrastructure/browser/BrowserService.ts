import { Browser, BrowserContext } from 'playwright';
import { chromium as stealthChromium } from 'playwright-extra';
import stealthPlugin from 'puppeteer-extra-plugin-stealth';

stealthChromium.use(stealthPlugin());

export interface BrowserOptions {
  headless?: boolean;
  proxy?: {
    server: string;
    username?: string;
    password?: string;
  };
}

export class BrowserService {
  private browser: Browser | null = null;
  private currentProxyIndex = 0;

  private getNextProxy() {
    const proxyListStr = process.env.PROXY_LIST;
    if (!proxyListStr) return undefined;
    const proxies = proxyListStr.split(',').map(p => p.trim()).filter(Boolean);
    if (proxies.length === 0) return undefined;
    
    // Rotate proxy round-robin
    const proxyUrl = proxies[this.currentProxyIndex % proxies.length];
    this.currentProxyIndex++;
    return { server: proxyUrl };
  }

  async init(options: BrowserOptions = {}) {
    const selectedProxy = options.proxy || this.getNextProxy();

    this.browser = await stealthChromium.launch({
      headless: options.headless ?? true,
      args: [
        '--disable-blink-features=AutomationControlled',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process',
      ],
      proxy: selectedProxy,
    });
  }

  async createContext(cookies?: any[]): Promise<BrowserContext> {
    if (!this.browser) throw new Error('Browser not initialized');

    const context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    });

    if (cookies && cookies.length > 0) {
      await context.addCookies(cookies);
    }

    return context;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

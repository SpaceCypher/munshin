// Chrome Extension API Wrapper
// Safe to use in both the actual extension and the Next.js development environment.

export const isExtension = () => typeof window !== 'undefined' && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;

export const chromeApi = {
  // Tabs API
  async getTabs() {
    if (isExtension()) {
      return await chrome.tabs.query({ currentWindow: true });
    }
    // Mock data for local dev
    return [
      { id: 1, title: 'Google AI Studio', url: 'ai.google.dev', favIconUrl: 'https://docs.google.com/favicon.ico' },
      { id: 2, title: 'Munshin Spec', url: 'docs.google.com', favIconUrl: 'https://docs.google.com/favicon.ico' },
      { id: 3, title: 'GitHub - My Repo', url: 'github.com', favIconUrl: 'https://github.githubassets.com/favicons/favicon.png' },
      { id: 4, title: 'Twitter', url: 'twitter.com', favIconUrl: 'https://abs.twimg.com/favicons/twitter.2.ico' },
    ];
  },

  // Storage API
  async getStorage(keys: string | string[]) {
    if (isExtension()) {
      return await chrome.storage.local.get(keys);
    }
    // Mock storage
    const result: Record<string, any> = {};
    const keyArray = Array.isArray(keys) ? keys : [keys];
    keyArray.forEach(k => {
      const val = localStorage.getItem(`ff_mock_${k}`);
      if (val) {
        try { result[k] = JSON.parse(val); } catch (e) { result[k] = val; }
      }
    });
    return result;
  },

  async setStorage(items: Record<string, any>) {
    if (isExtension()) {
      return await chrome.storage.local.set(items);
    }
    // Mock storage
    Object.keys(items).forEach(k => {
      localStorage.setItem(`ff_mock_${k}`, JSON.stringify(items[k]));
    });
  },

  // Messages
  async sendMessage(message: any) {
    if (isExtension()) {
      return await chrome.runtime.sendMessage(message);
    }
    // Mock message handling
    console.log('Mock sendMessage:', message);
    if (message.action === 'startSession') {
      await this.setStorage({ sessionActive: true, startTime: Date.now(), durationMinutes: message.durationMinutes });
    }
    if (message.action === 'endSessionEarly') {
      await this.setStorage({ sessionActive: false, sessionJustCompleted: true });
    }
    return { success: true };
  }
};

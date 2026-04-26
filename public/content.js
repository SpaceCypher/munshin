// Munshin Content Script - Renders the on-screen alert when a session ends

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showCompletionToast') {
    showToast(request.tabCount);
    sendResponse({ success: true });
  }
});

function showToast(tabCount) {
  // Prevent duplicate toasts
  if (document.getElementById('focus-forge-toast-container')) return;

  const container = document.createElement('div');
  container.id = 'focus-forge-toast-container';
  container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 2147483647; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;';
  
  const shadow = container.attachShadow({ mode: 'open' });

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <style>
      .toast {
        background: rgba(232, 226, 217, 0.92);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.06);
        border: 1px solid rgba(200, 160, 120, 0.25);
        width: 320px;
        overflow: hidden;
        animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        color: #3D2B1F;
        position: relative;
      }
      
      @keyframes slideIn {
        from { transform: translateX(120%) scale(0.9); opacity: 0; }
        to { transform: translateX(0) scale(1); opacity: 1; }
      }
      
      @keyframes slideOut {
        from { transform: translateX(0) scale(1); opacity: 1; }
        to { transform: translateX(120%) scale(0.9); opacity: 0; }
      }

      .content {
        padding: 16px 40px 16px 16px;
        display: flex;
        gap: 12px;
      }

      .icon-circle {
        width: 40px;
        height: 40px;
        background: #C8834A;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .icon-circle svg {
        width: 20px;
        height: 20px;
        color: white;
      }

      .text-content {
        flex: 1;
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 2px;
      }

      .title {
        font-size: 14px;
        font-weight: 700;
        margin: 0;
      }

      .now {
        font-size: 9px;
        color: #B5A090;
        font-weight: 700;
      }

      .description {
        font-size: 11.5px;
        color: #8C7A6B;
        margin: 0 0 12px 0;
        line-height: 1.4;
      }

      .button {
        font-size: 10px;
        font-weight: 700;
        color: #7A4F2D;
        padding: 6px 12px;
        background: #D9D1C5;
        border-radius: 6px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border: none;
        cursor: pointer;
        transition: background 0.2s;
      }

      .button:hover {
        background: #CDC4B6;
      }

      .close-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        background: none;
        border: none;
        padding: 4px;
        cursor: pointer;
        color: #B5A090;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .close-btn:hover {
        color: #3D2B1F;
      }

      .progress-container {
        height: 5px;
        background: #D9D1C5;
        width: 100%;
      }

      .progress-bar {
        height: 100%;
        background: #C8834A;
        width: 100%;
        animation: progress 2s linear forwards;
      }

      @keyframes progress {
        from { width: 100%; }
        to { width: 0%; }
      }
    </style>
    <div class="toast" id="toast-body">
      <div class="content">
        <div class="icon-circle">
          <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none" style="width: 20px; height: 20px; transform: scale(1.2);">
            <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
            <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" stroke-width="10" opacity="0.9" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" stroke-width="8" opacity="0.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <div class="text-content">
          <div class="header">
            <h3 class="title">Munshin — Session Complete</h3>
            <span class="now">NOW</span>
          </div>
          <p class="description">Your ${tabCount} vaulted tabs are being restored now.</p>
          <button class="button">Open Browser</button>
        </div>
      </div>
      <button class="close-btn" id="close-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
      <div class="progress-container">
        <div class="progress-bar"></div>
      </div>
    </div>
  `;

  shadow.appendChild(wrapper);
  document.body.appendChild(container);

  const closeBtn = shadow.getElementById('close-btn');
  const toastBody = shadow.getElementById('toast-body');

  const dismiss = () => {
    toastBody.style.animation = 'slideOut 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    setTimeout(() => {
      container.remove();
    }, 400);
  };

  closeBtn.onclick = dismiss;

  // Auto dismiss after 2s
  setTimeout(dismiss, 2000);
}

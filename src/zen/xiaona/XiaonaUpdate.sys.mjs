/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * XiaonaUpdate - 小雫浏览器版本更新管理器
 * 启动时检查更新，支持强制更新锁死和公告弹窗
 */

var EXPORTED_SYMBOLS = ["XiaonaUpdate"];

var XiaonaUpdate = {
  _checked: false,
  _updateDialog: null,

  /**
   * 初始化更新检查
   * 每次浏览器启动时调用
   */
  async init() {
    if (this._checked) return;
    this._checked = true;

    try {
      const { XiaonaSDK } = ChromeUtils.importESModule(
        "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
      );

      const result = await XiaonaUpdate.checkAndHandle(result);

      if (result.needUpdate) {
        this._showUpdateDialog(result);
      }

      if (result.forceUpdate) {
        this._forceLockdown(result);
      }
    } catch (e) {
      console.warn("[XiaonaUpdate] 更新检查失败:", e);
    }
  },

  /**
   * 检查更新并处理
   */
  async checkAndHandle() {
    const { XiaonaSDK } = ChromeUtils.importESModule(
      "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
    );

    const result = await XiaonaSDK.checkUpdate();

    if (result.code === 0 && result.data) {
      return result.data;
    }

    return { needUpdate: false, forceUpdate: false };
  },

  /**
   * 显示更新提示弹窗
   */
  _showUpdateDialog(data) {
    const { XiaonaSDK } = ChromeUtils.importESModule(
      "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
    );

    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    const dialog = window.document.createXULElement("dialog");
    dialog.setAttribute("title", "小雫浏览器 - 有新版本可用啦喵~");
    dialog.setAttribute("buttons", "accept,cancel");
    dialog.setAttribute("buttonlabelaccept", "立即更新");
    dialog.setAttribute("buttonlabelcancel", "稍后再说");

    const content = window.document.createElement("vbox");
    content.style.padding = "16px";
    content.style.minWidth = "380px";

    const titleEl = window.document.createElement("description");
    titleEl.textContent = `发现新版本: ${data.latest?.version || "未知"}`;
    titleEl.style.fontSize = "16px";
    titleEl.style.fontWeight = "bold";
    titleEl.style.marginBottom = "8px";
    titleEl.style.color = "#4A90D9";

    const descEl = window.document.createElement("description");
    descEl.textContent = data.latest?.description || "新版本包含了重要更新，建议尽快升级喵~";
    descEl.style.marginBottom = "12px";

    content.appendChild(titleEl);
    content.appendChild(descEl);
    dialog.appendChild(content);

    dialog.addEventListener("dialogaccept", () => {
      if (data.latest?.downloadUrl) {
        window.gBrowser.selectedTab = window.gBrowser.addTrustedTab(data.latest.downloadUrl);
      }
    });

    dialog.open();
  },

  /**
   * 强制更新锁死
   * 全屏锁死用户界面，禁止浏览任何内容
   */
  _forceLockdown(data) {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    // 创建全屏锁死层
    const overlay = window.document.createXULElement("vbox");
    overlay.id = "xiaona-force-update-overlay";
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: #1A2332;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #F0F4F8;
      font-family: 'Segoe UI', sans-serif;
    `;

    const icon = window.document.createElement("image");
    icon.src = "chrome://branding/content/about-logo.png";
    icon.style.width = "128px";
    icon.style.height = "128px";
    icon.style.marginBottom = "24px";

    const title = window.document.createElement("description");
    title.textContent = "小雫浏览器需要强制更新喵！";
    title.style.cssText = "font-size: 24px; font-weight: bold; color: #4A90D9; margin-bottom: 12px;";

    const subtitle = window.document.createElement("description");
    subtitle.textContent = "当前版本已被停止服务，必须更新到最新版本才能继续使用喵~";
    subtitle.style.cssText = "font-size: 14px; color: #7BB8F0; margin-bottom: 24px;";

    const versionInfo = window.document.createElement("description");
    versionInfo.textContent = `最新版本: ${data.latest?.version || "?.?.?"}`;
    versionInfo.style.cssText = "font-size: 16px; color: #F0F4F8; margin-bottom: 16px;";

    const downloadBtn = window.document.createXULElement("button");
    downloadBtn.textContent = "前往下载";
    downloadBtn.style.cssText = `
      background: #4A90D9;
      color: white;
      border: none;
      padding: 12px 32px;
      font-size: 16px;
      border-radius: 8px;
      cursor: pointer;
      margin-top: 12px;
    `;
    downloadBtn.addEventListener("click", () => {
      if (data.latest?.downloadUrl) {
        // 尝试通过外部程序打开链接
        const uri = Services.io.newURI(data.latest.downloadUrl);
        ExternalProtocolHandler.loadUrl(uri);
      }
    });

    overlay.appendChild(icon);
    overlay.appendChild(title);
    overlay.appendChild(subtitle);
    overlay.appendChild(versionInfo);
    overlay.appendChild(downloadBtn);

    window.document.documentElement.appendChild(overlay);
  },
};

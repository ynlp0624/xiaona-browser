/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * XiaonaAnnouncements - 小雫浏览器公告推送系统
 * 从后台拉取公告，在浏览器内展示
 */

var EXPORTED_SYMBOLS = ["XiaonaAnnouncements"];

var XiaonaAnnouncements = {
  _checkInterval: null,
  _prefLastCheck: "xiaona.announcements.lastCheck",
  _prefDismissed: "xiaona.announcements.dismissed",

  /**
   * 初始化公告系统
   */
  async init() {
    // 启动时检查一次
    await this.checkAndShow();

    // 每 30 分钟检查一次
    this._checkInterval = Cc["@mozilla.org/timer;1"].createInstance(Ci.nsITimer);
    this._checkInterval.initWithCallback(
      () => this.checkAndShow(),
      30 * 60 * 1000,
      Ci.nsITimer.TYPE_REPEATING_SLACK
    );
  },

  /**
   * 检查并显示公告
   */
  async checkAndShow() {
    try {
      const { XiaonaSDK } = ChromeUtils.importESModule(
        "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
      );

      const result = await XiaonaSDK.getAnnouncements();

      if (result.code === 0 && result.data && result.data.length > 0) {
        const dismissed = this._getDismissed();
        const newAnnouncements = result.data.filter(
          (a) => !dismissed.includes(a.id) && a.active
        );

        if (newAnnouncements.length > 0) {
          this._showAnnouncement(newAnnouncements[0]);
        }
      }

      Services.prefs.setStringPref(
        this._prefLastCheck,
        new Date().toISOString()
      );
    } catch (e) {
      console.warn("[XiaonaAnnouncements] 公告检查失败:", e);
    }
  },

  /**
   * 显示公告弹窗
   */
  _showAnnouncement(announcement) {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    // 使用 Zen 的 toast 系统或自定义弹窗
    const { gZenUIManager } = window;
    if (gZenUIManager) {
      gZenUIManager.showToast("xiaona-announcement-" + announcement.id, {
        timeout: 15000,
        title: announcement.title || "小雫公告喵~",
        description: announcement.content || "",
        type: announcement.type || "text",
      });
    }

    // 图片/视频类公告用弹窗展示
    if (announcement.type === "image" || announcement.type === "video") {
      this._showMediaAnnouncement(announcement);
    }
  },

  /**
   * 显示图片/视频公告
   */
  _showMediaAnnouncement(announcement) {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    const panel = window.document.createXULElement("vbox");
    panel.id = "xiaona-announcement-panel";
    panel.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #243447;
      border: 1px solid #4A90D9;
      border-radius: 12px;
      padding: 20px;
      max-width: 480px;
      max-height: 80vh;
      z-index: 99999;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      color: #F0F4F8;
      font-family: 'Segoe UI', sans-serif;
    `;

    const title = window.document.createElement("description");
    title.textContent = announcement.title || "公告喵~";
    title.style.cssText = "font-size: 18px; font-weight: bold; color: #4A90D9; margin-bottom: 12px;";
    panel.appendChild(title);

    if (announcement.type === "image" && announcement.mediaUrl) {
      const img = window.document.createElement("image");
      img.src = announcement.mediaUrl;
      img.style.cssText = "width: 100%; border-radius: 8px; margin-bottom: 12px;";
      panel.appendChild(img);
    }

    if (announcement.content) {
      const content = window.document.createElement("description");
      content.textContent = announcement.content;
      content.style.cssText = "font-size: 14px; color: #F0F4F8; margin-bottom: 16px; line-height: 1.6;";
      panel.appendChild(content);
    }

    const btnBox = window.document.createXULElement("hbox");
    btnBox.style.cssText = "justify-content: flex-end; gap: 8px;";

    const closeBtn = window.document.createXULElement("button");
    closeBtn.textContent = "知道了喵~";
    closeBtn.style.cssText = `
      padding: 8px 20px;
      background: #4A90D9;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
    `;
    closeBtn.addEventListener("click", () => {
      this._dismissAnnouncement(announcement.id);
      panel.remove();
    });

    btnBox.appendChild(closeBtn);
    panel.appendChild(btnBox);

    // 遮罩层
    const overlay = window.document.createXULElement("box");
    overlay.id = "xiaona-announcement-overlay";
    overlay.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      width: 100vw; height: 100vh;
      background: rgba(0,0,0,0.5);
      z-index: 99998;
    `;
    overlay.addEventListener("click", () => {
      this._dismissAnnouncement(announcement.id);
      panel.remove();
      overlay.remove();
    });

    window.document.documentElement.appendChild(overlay);
    window.document.documentElement.appendChild(panel);
  },

  /**
   * 获取已关闭的公告 ID 列表
   */
  _getDismissed() {
    try {
      const val = Services.prefs.getStringPref(this._prefDismissed, "[]");
      return JSON.parse(val);
    } catch (e) {
      return [];
    }
  },

  /**
   * 标记公告为已关闭
   */
  _dismissAnnouncement(id) {
    const dismissed = this._getDismissed();
    if (!dismissed.includes(id)) {
      dismissed.push(id);
      Services.prefs.setStringPref(
        this._prefDismissed,
        JSON.stringify(dismissed)
      );
    }
  },

  /**
   * 清理资源
   */
  destroy() {
    if (this._checkInterval) {
      this._checkInterval.cancel();
      this._checkInterval = null;
    }
  },
};

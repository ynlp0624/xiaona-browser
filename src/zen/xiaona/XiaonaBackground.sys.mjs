/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * XiaonaBackground - 小雫浏览器自定义背景图功能
 * 支持 Bing 每日随机图片 + 用户自定义上传图片
 */

var EXPORTED_SYMBOLS = ["XiaonaBackground"];

const BING_DAILY_URL = "https://www.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN";
const BING_BASE = "https://www.bing.com";

var XiaonaBackground = {
  _prefMode: "xiaona.background.mode",
  _prefCustomUrl: "xiaona.background.customUrl",
  _prefCustomFile: "xiaona.background.customFile",
  _prefBingEnabled: "xiaona.background.bingEnabled",
  _prefOpacity: "xiaona.background.opacity",

  /**
   * 初始化背景图
   */
  async init() {
    const mode = this.getMode();

    switch (mode) {
      case "bing":
        await this._applyBingBackground();
        break;
      case "custom":
        this._applyCustomBackground();
        break;
      case "none":
      default:
        this._removeBackground();
        break;
    }
  },

  /**
   * 获取当前背景模式
   */
  getMode() {
    try {
      return Services.prefs.getStringPref(this._prefMode, "bing");
    } catch (e) {
      return "bing";
    }
  },

  /**
   * 设置背景模式
   */
  setMode(mode) {
    Services.prefs.setStringPref(this._prefMode, mode);
    this.init();
  },

  /**
   * 获取背景透明度
   */
  getOpacity() {
    try {
      return Services.prefs.getIntPref(this._prefOpacity, 30);
    } catch (e) {
      return 30;
    }
  },

  /**
   * 设置背景透明度
   */
  setOpacity(value) {
    Services.prefs.setIntPref(this._prefOpacity, value);
    this._updateOpacity();
  },

  /**
   * 应用 Bing 每日图片作为背景
   */
  async _applyBingBackground() {
    try {
      const response = await fetch(BING_DAILY_URL);
      if (!response.ok) throw new Error("Bing API 请求失败");

      const data = await response.json();
      if (data.images && data.images.length > 0) {
        const imageUrl = BING_BASE + data.images[0].url;
        this._injectBackground(imageUrl);
      }
    } catch (e) {
      console.warn("[XiaonaBackground] Bing 背景加载失败:", e);
    }
  },

  /**
   * 应用用户自定义背景
   */
  _applyCustomBackground() {
    try {
      const customUrl = Services.prefs.getStringPref(this._prefCustomUrl, "");
      if (customUrl) {
        this._injectBackground(customUrl);
        return;
      }

      const customFile = Services.prefs.getStringPref(this._prefCustomFile, "");
      if (customFile) {
        const file = Cc["@mozilla.org/file/local;1"].createInstance(Ci.nsIFile);
        file.initWithPath(customFile);
        if (file.exists()) {
          const fileUrl = Services.io.newFileURI(file).spec;
          this._injectBackground(fileUrl);
        }
      }
    } catch (e) {
      console.warn("[XiaonaBackground] 自定义背景加载失败:", e);
    }
  },

  /**
   * 设置自定义背景 URL
   */
  setCustomUrl(url) {
    Services.prefs.setStringPref(this._prefCustomUrl, url);
    Services.prefs.setStringPref(this._prefMode, "custom");
    this._injectBackground(url);
  },

  /**
   * 设置自定义背景文件路径
   */
  setCustomFile(filePath) {
    Services.prefs.setStringPref(this._prefCustomFile, filePath);
    Services.prefs.setStringPref(this._prefMode, "custom");
    const file = Cc["@mozilla.org/file/local;1"].createInstance(Ci.nsIFile);
    file.initWithPath(filePath);
    if (file.exists()) {
      const fileUrl = Services.io.newFileURI(file).spec;
      this._injectBackground(fileUrl);
    }
  },

  /**
   * 注入背景图到浏览器
   */
  _injectBackground(imageUrl) {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    const doc = window.document;
    let container = doc.getElementById("xiaona-background-container");

    if (!container) {
      container = doc.createXULElement("box");
      container.id = "xiaona-background-container";
      container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
      `;

      const browserEl = doc.getElementById("browser");
      if (browserEl) {
        browserEl.insertBefore(container, browserEl.firstChild);
      }
    }

    // 清除旧内容
    container.innerHTML = "";

    const img = doc.createElement("image");
    img.src = imageUrl;
    img.style.cssText = `
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: ${this.getOpacity() / 100};
      filter: blur(0px);
    `;

    container.appendChild(img);
    this._updateOpacity();
  },

  /**
   * 更新透明度
   */
  _updateOpacity() {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    const container = window.document.getElementById("xiaona-background-container");
    if (!container) return;

    const img = container.querySelector("image");
    if (img) {
      img.style.opacity = this.getOpacity() / 100;
    }
  },

  /**
   * 移除背景
   */
  _removeBackground() {
    const window = Services.wm.getMostRecentWindow("navigator:browser");
    if (!window) return;

    const container = window.document.getElementById("xiaona-background-container");
    if (container) {
      container.remove();
    }
  },

  /**
   * 刷新 Bing 背景（手动刷新）
   */
  async refreshBingBackground() {
    await this._applyBingBackground();
  },
};

/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * XiaonaSDK - 小雫浏览器后台通信 SDK
 * 负责与 ht.xiaona.cc.cd 后端通信，处理认证、更新、公告等
 */

const XIAONA_API_BASE = "https://ht.xiaona.cc.cd";

var EXPORTED_SYMBOLS = ["XiaonaSDK"];

var XiaonaSDK = {
  _token: null,
  _tokenPref: "xiaona.auth.token",
  _userPref: "xiaona.auth.user",
  _apiVersion: "1.2.0",

  get API_BASE() {
    return XIAONA_API_BASE;
  },

  get APP_VERSION() {
    return this._apiVersion;
  },

  /**
   * 初始化 SDK，读取存储的 token
   */
  init() {
    try {
      if (Services.prefs.prefHasUserValue(this._tokenPref)) {
        this._token = Services.prefs.getStringPref(this._tokenPref);
      }
    } catch (e) {
      console.error("[XiaonaSDK] 初始化失败:", e);
    }
  },

  /**
   * 获取请求头（含认证）
   */
  _getHeaders(includeAuth = true) {
    let headers = {
      "Content-Type": "application/json",
      "X-Xiaona-Version": this._apiVersion,
    };
    if (includeAuth && this._token) {
      headers["Authorization"] = `Bearer ${this._token}`;
    }
    return headers;
  },

  /**
   * 发送 API 请求
   */
  async _fetch(endpoint, options = {}) {
    const url = `${XIAONA_API_BASE}${endpoint}`;
    const { method = "GET", body = null, auth = true } = options;

    let init = {
      method: method,
      headers: this._getHeaders(auth),
    };

    if (body) {
      init.body = JSON.stringify(body);
    }

    const response = await fetch(url, init);

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  },

  // ==================== 认证接口 ====================

  /**
   * 用户登录
   */
  async login(username, password) {
    const result = await this._fetch("/api/auth/login", {
      method: "POST",
      body: { username, password },
      auth: false,
    });

    if (result.code === 0 && result.data?.token) {
      this._token = result.data.token;
      Services.prefs.setStringPref(this._tokenPref, this._token);
      Services.prefs.setStringPref(
        this._userPref,
        JSON.stringify(result.data)
      );
    }

    return result;
  },

  /**
   * 注册账号
   */
  async register(username, password, role = "user") {
    return await this._fetch("/api/auth/register", {
      method: "POST",
      body: { username, password, role },
      auth: false,
    });
  },

  /**
   * 修改密码
   */
  async changePassword(oldPassword, newPassword) {
    return await this._fetch("/api/auth/change-password", {
      method: "POST",
      body: { oldPassword, newPassword },
    });
  },

  /**
   * 登出
   */
  logout() {
    this._token = null;
    Services.prefs.clearUserPref(this._tokenPref);
    Services.prefs.clearUserPref(this._userPref);
  },

  /**
   * 获取当前登录用户信息
   */
  getUser() {
    try {
      if (Services.prefs.prefHasUserValue(this._userPref)) {
        return JSON.parse(Services.prefs.getStringPref(this._userPref));
      }
    } catch (e) {}
    return null;
  },

  /**
   * 检查是否已登录
   */
  isLoggedIn() {
    return !!this._token;
  },

  // ==================== 更新接口 ====================

  /**
   * 检查更新
   */
  async checkUpdate(currentVersion = null) {
    const ver = currentVersion || this._apiVersion;
    return await this._fetch(`/api/sdk/check-update?current=${ver}`, {
      auth: false,
    });
  },

  /**
   * 获取完整更新列表（管理员）
   */
  async getUpdates() {
    return await this._fetch("/api/updates");
  },

  /**
   * 发布新版本（管理员）
   */
  async publishUpdate(data) {
    return await this._fetch("/api/updates", {
      method: "POST",
      body: data,
    });
  },

  // ==================== 公告接口 ====================

  /**
   * 获取启用的公告列表
   */
  async getAnnouncements() {
    return await this._fetch("/api/sdk/announcements", { auth: false });
  },

  /**
   * 获取全部公告（管理员）
   */
  async getAllAnnouncements() {
    return await this._fetch("/api/announcements?all=1");
  },

  /**
   * 创建公告（管理员）
   */
  async createAnnouncement(data) {
    return await this._fetch("/api/announcements", {
      method: "POST",
      body: data,
    });
  },

  // ==================== 卡密接口 ====================

  /**
   * 兑换卡密
   */
  async redeemCard(code) {
    return await this._fetch("/api/cards/redeem", {
      method: "POST",
      body: { code },
    });
  },

  // ==================== 管理员接口 ====================

  /**
   * 获取系统配置
   */
  async getConfig() {
    return await this._fetch("/api/admin/config");
  },

  /**
   * 更新系统配置
   */
  async updateConfig(data) {
    return await this._fetch("/api/admin/config", {
      method: "PUT",
      body: data,
    });
  },

  /**
   * 获取用户列表
   */
  async getUsers() {
    return await this._fetch("/api/admin/users");
  },

  /**
   * 重置用户密码
   */
  async resetPassword(username, newPassword) {
    return await this._fetch("/api/admin/reset-password", {
      method: "POST",
      body: { username, newPassword },
    });
  },

  /**
   * 写入日志
   */
  async writeLog(level, message, meta = null) {
    return await this._fetch("/api/admin/logs", {
      method: "POST",
      body: { level, message, meta },
    });
  },

  // ==================== 域名管理 ====================

  /**
   * 获取域名列表
   */
  async getDomains() {
    return await this._fetch("/api/admin/domains");
  },

  /**
   * 新增域名
   */
  async addDomain(hostname, manual = true, note = "") {
    return await this._fetch("/api/admin/domains", {
      method: "POST",
      body: { hostname, manual, note },
    });
  },

  // ==================== HTML 注入 ====================

  /**
   * 上传 HTML 用于注入
   */
  async uploadHtml(html, domain = null, version = null) {
    const body = { html };
    if (domain) body.domain = domain;
    if (version) body.version = version;
    return await this._fetch("/api/upload-html", {
      method: "POST",
      body,
    });
  },
};

// 初始化
XiaonaSDK.init();

/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * XiaonaAuth - 小雫浏览器登录认证弹窗
 * 首次启动弹出登录窗口
 * 支持账号登录 + 卡密兑换
 */

var EXPORTED_SYMBOLS = ["XiaonaAuth"];

var XiaonaAuth = {
  _window: null,

  /**
   * 初始化认证检查
   * 如果未登录则显示登录窗口
   */
  async checkAuth() {
    const { XiaonaSDK } = ChromeUtils.importESModule(
      "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
    );

    if (XiaonaSDK.isLoggedIn()) {
      return true;
    }

    return await this.showLoginDialog();
  },

  /**
   * 显示登录弹窗
   */
  async showLoginDialog() {
    return new Promise((resolve) => {
      const window = Services.wm.getMostRecentWindow("navigator:browser");
      if (!window) {
        resolve(false);
        return;
      }

      // 创建登录面板
      const panel = window.document.createXULElement("vbox");
      panel.id = "xiaona-auth-panel";
      panel.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: linear-gradient(135deg, #1A2332 0%, #243447 100%);
        z-index: 99999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #F0F4F8;
        font-family: 'Segoe UI', sans-serif;
      `;

      // Logo 区域
      const logo = window.document.createElement("image");
      logo.src = "chrome://branding/content/about-logo.png";
      logo.style.width = "96px";
      logo.style.height = "96px";
      logo.style.marginBottom = "16px";
      logo.style.borderRadius = "50%";

      const title = window.document.createElement("description");
      title.textContent = "欢迎使用小雫浏览器喵~";
      title.style.cssText = `
        font-size: 22px;
        font-weight: bold;
        color: #4A90D9;
        margin-bottom: 4px;
      `;

      const subtitle = window.document.createElement("description");
      subtitle.textContent = "请先登录才能开始使用喵  (=^･ω･^=)♡";
      subtitle.style.cssText = `
        font-size: 14px;
        color: #7BB8F0;
        margin-bottom: 28px;
      `;

      // 表单项
      const formBox = window.document.createXULElement("vbox");
      formBox.style.cssText = "width: 320px; margin-bottom: 10px;";

      // 用户名
      const usernameLabel = window.document.createElement("label");
      usernameLabel.textContent = "用户名";
      usernameLabel.style.cssText = "color: #7BB8F0; font-size: 12px; margin-bottom: 4px;";

      const usernameInput = window.document.createXULElement("textbox");
      usernameInput.id = "xiaona-auth-username";
      usernameInput.placeholder = "请输入用户名喵~";
      usernameInput.style.cssText = `
        width: 100%;
        padding: 10px;
        margin-bottom: 12px;
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(74,144,217,0.5);
        border-radius: 6px;
        color: #F0F4F8;
        font-size: 14px;
      `;

      // 密码
      const passwordLabel = window.document.createElement("label");
      passwordLabel.textContent = "密码";
      passwordLabel.style.cssText = "color: #7BB8F0; font-size: 12px; margin-bottom: 4px;";

      const passwordInput = window.document.createXULElement("textbox");
      passwordInput.id = "xiaona-auth-password";
      passwordInput.type = "password";
      passwordInput.placeholder = "请输入密码喵~";
      passwordInput.style.cssText = `
        width: 100%;
        padding: 10px;
        margin-bottom: 16px;
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(74,144,217,0.5);
        border-radius: 6px;
        color: #F0F4F8;
        font-size: 14px;
      `;

      formBox.appendChild(usernameLabel);
      formBox.appendChild(usernameInput);
      formBox.appendChild(passwordLabel);
      formBox.appendChild(passwordInput);

      // 登录按钮
      const loginBtn = window.document.createXULElement("button");
      loginBtn.textContent = "登录喵~";
      loginBtn.style.cssText = `
        width: 320px;
        padding: 12px;
        background: #4A90D9;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        margin-bottom: 8px;
        transition: background 0.2s;
      `;

      // 卡密兑换按钮
      const cardBtn = window.document.createXULElement("button");
      cardBtn.textContent = "使用卡密激活";
      cardBtn.style.cssText = `
        width: 320px;
        padding: 10px;
        background: transparent;
        color: #F4A7B9;
        border: 1px solid #F4A7B9;
        border-radius: 6px;
        font-size: 14px;
        cursor: pointer;
        margin-bottom: 8px;
      `;

      // 状态提示
      const statusEl = window.document.createElement("description");
      statusEl.id = "xiaona-auth-status";
      statusEl.style.cssText = `
        font-size: 12px;
        color: #F4A7B9;
        min-height: 18px;
        text-align: center;
      `;

      // 登录逻辑
      loginBtn.addEventListener("click", async () => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (!username || !password) {
          statusEl.textContent = "请输入用户名和密码喵!";
          return;
        }

        loginBtn.disabled = true;
        statusEl.textContent = "登录中喵~...";
        statusEl.style.color = "#7BB8F0";

        try {
          const { XiaonaSDK } = ChromeUtils.importESModule(
            "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
          );

          const result = await XiaonaSDK.login(username, password);

          if (result.code === 0) {
            statusEl.textContent = "登录成功喵! 正在进入...";
            statusEl.style.color = "#4A90D9";
            setTimeout(() => {
              panel.remove();
              resolve(true);
            }, 1000);
          } else {
            statusEl.textContent = result.message || "登录失败，请检查账号密码喵!";
            statusEl.style.color = "#F4A7B9";
            loginBtn.disabled = false;
          }
        } catch (e) {
          statusEl.textContent = "网络错误，请稍后再试喵!";
          statusEl.style.color = "#F4A7B9";
          loginBtn.disabled = false;
        }
      });

      // 卡密兑换逻辑
      cardBtn.addEventListener("click", async () => {
        const code = prompt("请输入卡密喵~:\n(格式: XN-XXXX-XXXX-XXXX-XXXX)");
        if (!code) return;

        statusEl.textContent = "兑换中喵~...";
        statusEl.style.color = "#7BB8F0";

        try {
          const { XiaonaSDK } = ChromeUtils.importESModule(
            "resource:///modules/zen/xiaona/XiaonaSDK.sys.mjs"
          );

          const result = await XiaonaSDK.redeemCard(code.trim());

          if (result.code === 0) {
            statusEl.textContent = `兑换成功! 有效期至: ${result.data?.expiresAt || "永久"}`;
            statusEl.style.color = "#4A90D9";
            // 兑换成功后自动登录
            setTimeout(() => {
              panel.remove();
              resolve(true);
            }, 1500);
          } else {
            statusEl.textContent = result.message || "卡密无效喵!";
            statusEl.style.color = "#F4A7B9";
          }
        } catch (e) {
          statusEl.textContent = "兑换失败，请稍后再试喵!";
          statusEl.style.color = "#F4A7B9";
        }
      });

      // 组装
      panel.appendChild(logo);
      panel.appendChild(title);
      panel.appendChild(subtitle);
      panel.appendChild(formBox);
      panel.appendChild(loginBtn);
      panel.appendChild(cardBtn);
      panel.appendChild(statusEl);

      window.document.documentElement.appendChild(panel);
    });
  },
};

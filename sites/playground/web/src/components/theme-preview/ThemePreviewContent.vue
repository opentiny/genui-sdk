<template>
  <div class="theme-card__preview-window">
    <!-- 顶部栏：左上角三个页面按钮 + 右侧用户/操作位，还原真实演练场顶栏 -->
    <div class="theme-card__preview-topbar">
      <div class="theme-card__preview-nav">
        <span class="theme-card__preview-nav-btn"></span>
        <span class="theme-card__preview-nav-btn"></span>
        <span class="theme-card__preview-nav-btn"></span>
      </div>
      <div class="theme-card__preview-topbar-right">
        <span class="theme-card__preview-user"></span>
        <span class="theme-card__preview-topbar-btn"></span>
      </div>
    </div>
    <div class="theme-card__preview-layout">
      <div class="theme-card__preview-sidebar">
        <div class="theme-card__preview-logo"></div>
        <div class="theme-card__preview-new-task"></div>
        <div class="theme-card__preview-tab"></div>
        <div class="theme-card__preview-tab"></div>
        <div class="theme-card__preview-tab"></div>
      </div>
      <div class="theme-card__preview-main">
        <div class="theme-card__preview-chat-header"></div>
        <div class="theme-card__preview-bubble">
          <div class="theme-card__preview-line theme-card__preview-line--long"></div>
          <div class="theme-card__preview-line"></div>
          <div class="theme-card__preview-line theme-card__preview-line--short"></div>
        </div>
        <div class="theme-card__preview-sender">
          <div class="theme-card__preview-input"></div>
          <div class="theme-card__preview-send"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.theme-card__preview-window {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.theme-card__preview-topbar {
  flex: none;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5px;
  background: var(--topbar-bg);
}

.theme-card__preview-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 红黄绿窗口按钮：跨明暗主题均可读，避免白底白钮“隐形” */
.theme-card__preview-nav-btn {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.theme-card__preview-nav-btn:nth-child(1) {
  background: #ff5f57;
}

.theme-card__preview-nav-btn:nth-child(2) {
  background: #febc2e;
}

.theme-card__preview-nav-btn:nth-child(3) {
  background: #28c840;
}

.theme-card__preview-topbar-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.theme-card__preview-user {
  width: 15px;
  height: 7px;
  border-radius: 999px;
  border: 1px solid var(--nav-btn-border);
  background: var(--nav-btn-bg);
  box-sizing: border-box;
}

.theme-card__preview-topbar-btn {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--skeleton-bg);
}

.theme-card__preview-layout {
  flex: 1;
  display: flex;
  min-height: 0;
}

.theme-card__preview-sidebar {
  width: 34%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 6px 5px 4px;
  box-sizing: border-box;
  background: var(--sidebar-bg);
}

.theme-card__preview-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 5px 5px;
  box-sizing: border-box;
  background: var(--main-bg);
}

.theme-card__preview-logo {
  height: 8px;
  width: 72%;
  border-radius: 999px;
  background: var(--skeleton-bg);
}

.theme-card__preview-new-task {
  height: 10px;
  border-radius: 4px;
  background: var(--new-task-bg);
}

.theme-card__preview-tab {
  height: 7px;
  border-radius: 999px;
  background: var(--skeleton-bg);
}

.theme-card__preview-chat-header {
  height: 7px;
  width: 42%;
  border-radius: 999px;
  background: var(--skeleton-bg);
}

.theme-card__preview-bubble {
  border: 1px solid var(--bubble-border);
  border-radius: 6px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: var(--bubble-bg);
  box-sizing: border-box;
}

.theme-card__preview-line {
  height: 6px;
  border-radius: 999px;
  background: var(--skeleton-bg);
  width: 100%;
}

.theme-card__preview-line--long {
  width: 100%;
}

.theme-card__preview-line--short {
  width: 62%;
}

.theme-card__preview-sender {
  margin-top: auto;
  border: 1px solid var(--sender-border);
  border-radius: 6px;
  padding: 4px 5px;
  display: flex;
  align-items: center;
  gap: 5px;
  background: var(--sender-bg);
  box-sizing: border-box;
}

.theme-card__preview-input {
  flex: 1;
  min-width: 0;
  height: 8px;
  border-radius: 999px;
  background: var(--skeleton-bg);
}

.theme-card__preview-send {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--primary-color);
}
</style>

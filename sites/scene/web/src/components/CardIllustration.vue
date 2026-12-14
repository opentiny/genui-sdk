<template>
  <svg class="illustration" viewBox="0 0 320 164" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="illus-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#D9E8FE" />
        <stop offset="1" stop-color="#DFECFE" />
      </linearGradient>
      <linearGradient id="illus-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#E1EDFE" stop-opacity="0" />
        <stop offset="1" stop-color="#E1EDFE" stop-opacity="1" />
      </linearGradient>
    </defs>

    <rect width="320" height="164" rx="10" fill="url(#illus-bg)" />

    <!-- 浏览器窗口 -->
    <rect x="20" y="18" width="280" height="126" rx="8" fill="#fff" opacity="0.95" />
    <circle cx="36" cy="32" r="2.6" fill="#C6D8FA" />
    <circle cx="45" cy="32" r="2.6" fill="#C6D8FA" />
    <circle cx="54" cy="32" r="2.6" fill="#C6D8FA" />
    <path d="M20 44h280" stroke="#EAF1FD" stroke-width="1" />

    <!-- 全部测试题 -->
    <rect x="34" y="58" width="120" height="30" rx="6" fill="#fff" stroke="#EDF1F7" stroke-width="0.8" />
    <rect x="42" y="64" width="14" height="17" rx="2.5" fill="#6763FF" />
    <rect x="45" y="68" width="8" height="1.6" rx="0.8" fill="#fff" />
    <rect x="45" y="72" width="5" height="1.6" rx="0.8" fill="#fff" opacity="0.85" />
    <text x="62" y="72" font-size="8.5" fill="#191919" font-family="inherit">全部测试题：</text>
    <text x="62" y="83" font-size="8.5" fill="#6763FF" font-family="inherit">500W+</text>

    <!-- 多模态数据卡 -->
    <rect x="168" y="54" width="116" height="58" rx="6" fill="#fff" stroke="#EDF1F7" stroke-width="0.8" />
    <text x="177" y="69" font-size="8.6" font-weight="600" fill="#191919" font-family="inherit">多模态数据</text>
    <text x="177" y="82" font-size="7.4" fill="#808080" font-family="inherit">支持文本、图像、视</text>
    <text x="177" y="92" font-size="7.4" fill="#808080" font-family="inherit">频、音频等多个格式</text>

    <!-- 分支连线 -->
    <path
      d="M94 90v18a6 6 0 0 0 6 6h22v12"
      stroke="#6E9BF7"
      stroke-width="1.2"
      stroke-linecap="round"
      fill="none"
    />
    <path
      d="M122 114h94a6 6 0 0 0 6-6v-14"
      stroke="#6E9BF7"
      stroke-width="1.2"
      stroke-linecap="round"
      fill="none"
    />
    <path d="M94 128h42" stroke="#9DBCF9" stroke-width="1.2" stroke-linecap="round" />

    <rect y="104" width="320" height="60" fill="url(#illus-fade)" />
  </svg>
</template>

<style scoped>
.illustration {
  display: block;
  width: 100%;
  height: auto;
}
</style>

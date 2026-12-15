<script setup lang="ts">
import { cases } from '../data/cases'
import { linkMap } from '../utils/link'
import CardIllustration from '../components/CardIllustration.vue'
import { IconAi } from '@opentiny/tiny-robot-svgs'
import Icon from '../components/Icon.vue'

const emit = defineEmits<{ (event: 'open-case', id: string): void; (event: 'home'): void }>()
</script>

<template>
  <div class="landing">
    <header class="landing__head">
      <button class="landing__brand" type="button" @click="emit('home')">
        <IconAi style="font-size: 40px" />
        <span class="landing__brand-text">GenUI</span>
      </button>

      <a class="ghost-pill" :href="linkMap.playground" target="_blank" rel="noopener noreferrer">
        演练场
        <Icon name="chevron-right" :size="13" />
      </a>
    </header>

    <section class="landing__hero">
      <h1 class="landing__title">欢迎体验 GenUI <span class="landing__title-accent">场景案例</span></h1>
      <p class="landing__subtitle">从上下文引用到多场景落地，用实测数据看清效率与成本的取舍</p>
    </section>

    <section class="landing__grid">
      <button
        v-for="item in cases"
        :key="item.id"
        type="button"
        class="card"
        @click="emit('open-case', item.id)"
      >
        <CardIllustration class="card__illus" />
        <h2 class="card__title">{{ item.cardTitle }}</h2>
        <p class="card__desc">{{ item.cardDesc }}</p>
        <span class="card__link">
          查看详情
          <Icon name="arrow-right" :size="14" />
        </span>
      </button>
    </section>

    <footer class="landing__foot"></footer>
  </div>
</template>

<style scoped>
.landing {
  position: relative;
  z-index: 0;
  height: 100vh;
  overflow-y: auto;
  background: #fff;
}

/*
 * 极光背景：设计稿是纯白底 + 一块居中略偏下的紫蓝 / 青蓝双瓣柔光。
 * 光斑最高处只到标题，左右两侧与页面底部完全留白，所以不能铺到顶部或拉满宽度。
 * 光斑按 1920 的设计画布居中摆放，窄屏下收窄裁切即可，不会跟着百分比跑偏。
 */
.landing::before {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: -1;
  width: 1920px;
  height: 1000px;
  margin-left: -960px;
  content: '';
  pointer-events: none;
  background-image:
    radial-gradient(
      ellipse 500px 380px at 33.3% 576px,
      rgba(101, 90, 255, 0.195) 0%,
      rgba(101, 90, 255, 0) 100%
    ),
    radial-gradient(
      ellipse 700px 366px at 54.8% 562px,
      rgba(73, 186, 255, 0.16) 0%,
      rgba(73, 186, 255, 0) 100%
    );
}

.landing__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 104px;
  padding: 0 clamp(20px, 2.14vw, 41px);
}

.landing__brand {
  display: flex;
  gap: 11px;
  align-items: center;
  border-radius: 10px;
}

.landing__brand-text {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.ghost-pill {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 6px 14px;
  font-size: 13.5px;
  line-height: 18px;
  color: #fff;
  background: #191919;
  border-radius: 999px;
  transition: background-color 0.18s ease;
}

.ghost-pill:hover {
  background: #333;
}

.landing__hero {
  padding: 141px 24px 0;
  text-align: center;
}

.landing__title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.5px;
  color: var(--c-text);
}

.landing__title-accent {
  background: linear-gradient(90deg, #6e73ff 0%, #4a88ff 46%, #46b2ff 78%, #3fd3ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.landing__subtitle {
  margin-top: 14px;
  font-size: 14px;
  color: var(--c-text-3);
}

.landing__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 33px;
  max-width: 1680px;
  margin: 91px auto 0;
  padding: 0 48px;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 35px 40px;
  text-align: center;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 22px rgba(28, 48, 92, 0.04);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 36px rgba(23, 44, 86, 0.1);
}

.card__illus {
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
}

.card__title {
  padding: 0 18px;
  margin-top: 24px;
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
  color: var(--c-text);
}

.card__desc {
  padding: 0 20px;
  margin-top: 19px;
  font-size: 13px;
  line-height: 22px;
  color: var(--c-text-3);
}

.card__link {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  margin-top: auto;
  padding-top: 29px;
  font-size: 16px;
  color: var(--c-brand);
}

.landing__foot {
  height: 72px;
}

@media (max-width: 1440px) {
  .landing__grid {
    gap: 24px;
    padding: 0 32px;
  }
}

@media (max-width: 1100px) {
  .landing__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .landing__title {
    font-size: 30px;
  }
}

@media (max-width: 640px) {
  .landing__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

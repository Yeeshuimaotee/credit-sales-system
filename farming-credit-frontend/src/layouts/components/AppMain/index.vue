<script lang="ts" setup>
import { useSettingsStore } from "@/pinia/stores/settings"
import { useTagsViewStore } from "@/pinia/stores/tags-view"
import { Footer } from "../index"

const tagsViewStore = useTagsViewStore()

const settingsStore = useSettingsStore()
const route = useRoute()

console.log('%c🔹 [AppMain] 组件初始化', 'color: #409eff; font-weight: bold; font-size: 14px;')
console.log('当前路由:', route.path)
console.log('路由完整路径:', route.fullPath)

// 使用响应式 ref + watch 来强制每次路由变化时更新 key
const routeKey = ref(0)

watch(() => route.fullPath, () => {
  console.log('%c🔹 [AppMain] 路由变化，更新 Key', 'color: #409eff; font-weight: bold;')
  routeKey.value++
}, { immediate: true })
</script>

<template>
  <section class="app-main">
    <div class="app-scrollbar">
      <!-- key 采用 routeKey，每次路由变化都会强制组件重新渲染 -->
      <router-view v-slot="{ Component, route }">
        <div style="display: none;">
          路由视图：{{ route.fullPath }} | 组件存在：{{ !!Component }}
        </div>
        <component :is="Component" :key="routeKey" class="app-container-grow" />
      </router-view>
      <!-- 页脚 -->
      <Footer v-if="settingsStore.showFooter" />
    </div>
    <!-- 返回顶部 -->
    <el-backtop />
    <!-- 返回顶部（固定 Header 情况下） -->
    <el-backtop target=".app-scrollbar" />
  </section>
</template>

<style lang="scss" scoped>
@import "@@/assets/styles/mixins.scss";

.app-main {
  width: 100%;
  display: flex;
}

.app-scrollbar {
  flex-grow: 1;
  overflow: auto;
  @extend %scrollbar;
  display: flex;
  flex-direction: column;
  .app-container-grow {
    flex-grow: 1;
  }
}
</style>

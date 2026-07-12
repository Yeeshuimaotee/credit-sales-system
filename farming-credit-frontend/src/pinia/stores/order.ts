import { ref, computed } from 'vue'
import { pinia } from '@/pinia'

export const useOrderStore = defineStore('order', () => {
  // 订单列表刷新标志
  const refreshFlag = ref<number>(Date.now())

  // 触发订单列表刷新
  const triggerRefresh = () => {
    refreshFlag.value = Date.now()
  }

  return {
    refreshFlag,
    triggerRefresh
  }
})

export function useOrderStoreOutside() {
  return useOrderStore(pinia)
}

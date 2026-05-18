<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()

const currentRoute = computed(() => router.currentRoute.value.name)

const navItems = [
  { name: 'Dashboard', label: '首页', icon: '🏠' },
  { name: 'Records', label: '记录', icon: '📝' },
  { name: 'Stats', label: '统计', icon: '📊' },
  { name: 'Pomodoro', label: '番茄钟', icon: '🍅' },
  { name: 'Goals', label: '目标', icon: '🎯' },
  { name: 'Countdowns', label: '倒计时', icon: '⏰' },
  { name: 'Quotes', label: '语录', icon: '💬' },
  { name: 'Achievements', label: '成就', icon: '🏆' }
]

function navigate(name) {
  router.push({ name })
}

async function handleLogout() {
  await authStore.signOut()
  router.replace({ name: 'Login' })
}
</script>

<template>
  <nav class="bg-white shadow-lg border-b border-gray-200">
    <div class="container mx-auto px-4 max-w-6xl">
      <div class="flex items-center justify-between h-14">
        <!-- Logo -->
        <div class="flex items-center gap-2">
          <span class="text-2xl">📚</span>
          <span class="font-bold text-lg text-gray-800">自律学习</span>
        </div>

        <!-- 用户状态 -->
        <div class="flex items-center gap-3">
          <div class="text-sm text-gray-600">
            Lv.<span class="font-semibold text-primary-600">{{ userStore.level }}</span>
          </div>
          <div class="text-sm text-gray-600">
            <span class="font-semibold text-orange-500">{{ userStore.points }}</span> 积分
          </div>
          <button
            @click="handleLogout"
            class="text-sm text-gray-400 hover:text-red-500 transition-colors"
            title="退出登录"
          >
            退出
          </button>
        </div>
      </div>

      <!-- 导航链接 -->
      <div class="flex gap-1 pb-2 overflow-x-auto">
        <button
          v-for="item in navItems"
          :key="item.name"
          @click="navigate(item.name)"
          :class="[
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
            currentRoute === item.name
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          <span class="mr-1">{{ item.icon }}</span>
          {{ item.label }}
        </button>
      </div>
    </div>
  </nav>
</template>

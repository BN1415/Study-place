<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from './components/common/Navbar.vue'
import { useAuthStore } from './stores/auth'
import { useUserStore } from './stores/user'
import { useQuoteStore } from './stores/quotes'
import { useRecordStore } from './stores/records'
import { useGoalStore } from './stores/goals'
import { usePomodoroStore } from './stores/pomodoro'
import { useAchievementStore } from './stores/achievements'
import { useCountdownStore } from './stores/countdown'

const router = useRouter()
const authStore = useAuthStore()
const initialized = ref(false)

onMounted(async () => {
  await authStore.init()

  if (!authStore.isLoggedIn) {
    router.replace({ name: 'Login' })
    return
  }

  const userStore = useUserStore()
  const quoteStore = useQuoteStore()
  const recordStore = useRecordStore()
  const goalStore = useGoalStore()
  const pomodoroStore = usePomodoroStore()
  const achievementStore = useAchievementStore()
  const countdownStore = useCountdownStore()

  await Promise.all([
    userStore.init(),
    quoteStore.loadQuotes(),
    recordStore.loadCategories(),
    goalStore.loadGoals(),
    goalStore.loadTodos(),
    pomodoroStore.loadPomodoros(),
    achievementStore.loadAchievements(),
    countdownStore.loadCountdowns()
  ])

  await recordStore.loadRecords()

  initialized.value = true
})
</script>

<template>
  <div class="min-h-screen bg-slate-900 text-gray-100">
    <template v-if="authStore.isLoggedIn && initialized">
      <Navbar />
      <main class="container mx-auto px-4 py-6 max-w-full md:max-w-6xl">
        <router-view />
      </main>
    </template>
    <template v-else>
      <router-view />
    </template>
  </div>
</template>

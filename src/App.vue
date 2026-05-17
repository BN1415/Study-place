<script setup>
import { onMounted } from 'vue'
import Navbar from './components/common/Navbar.vue'
import { useUserStore } from './stores/user'
import { useQuoteStore } from './stores/quotes'
import { useRecordStore } from './stores/records'
import { useGoalStore } from './stores/goals'
import { usePomodoroStore } from './stores/pomodoro'
import { useAchievementStore } from './stores/achievements'

const userStore = useUserStore()
const quoteStore = useQuoteStore()
const recordStore = useRecordStore()
const goalStore = useGoalStore()
const pomodoroStore = usePomodoroStore()
const achievementStore = useAchievementStore()

onMounted(async () => {
  // 初始化所有数据
  await userStore.init()
  await quoteStore.loadQuotes()
  await recordStore.loadCategories()
  await recordStore.loadRecords()
  await goalStore.loadGoals()
  await goalStore.loadTodos()
  await goalStore.loadCheckIns()
  await pomodoroStore.loadPomodoros()
  await achievementStore.loadAchievements()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />
    <main class="container mx-auto px-4 py-6 max-w-full">
      <router-view />
    </main>
  </div>
</template>
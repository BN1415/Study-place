<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useQuoteStore } from '../stores/quotes'
import { useRecordStore } from '../stores/records'
import { useGoalStore } from '../stores/goals'
import { usePomodoroStore } from '../stores/pomodoro'
import { useCountdownStore } from '../stores/countdown'
import CountdownCard from '../components/CountdownCard.vue'

const router = useRouter()
const userStore = useUserStore()
const quoteStore = useQuoteStore()
const recordStore = useRecordStore()
const goalStore = useGoalStore()
const pomodoroStore = usePomodoroStore()
const countdownStore = useCountdownStore()

const quoteIndex = ref(0)
const currentQuote = ref(null)
let quoteInterval = null

onMounted(async () => {
  await quoteStore.loadQuotes()
  if (quoteStore.quotes.length > 0) {
    currentQuote.value = quoteStore.quotes[0]
  } else {
    currentQuote.value = await quoteStore.getRandomQuote()
  }
  startQuoteRotation()
  await countdownStore.loadCountdowns()
})

onUnmounted(() => {
  if (quoteInterval) clearInterval(quoteInterval)
})

function startQuoteRotation() {
  quoteInterval = setInterval(() => {
    if (quoteStore.quotes.length > 0) {
      quoteIndex.value = (quoteIndex.value + 1) % quoteStore.quotes.length
      currentQuote.value = quoteStore.quotes[quoteIndex.value]
    }
  }, 5000)
}

function refreshQuote() {
  quoteIndex.value = Math.floor(Math.random() * quoteStore.quotes.length)
  currentQuote.value = quoteStore.quotes[quoteIndex.value]
}

const todayDuration = computed(() => {
  const hours = Math.floor(recordStore.todayTotalDuration / 60)
  const minutes = recordStore.todayTotalDuration % 60
  return { hours, minutes }
})

const goalProgress = computed(() => {
  const total = goalStore.dailyGoals.length
  const completed = goalStore.completedTodayGoals.length
  return { total, completed }
})

const pendingTodosCount = computed(() => goalStore.pendingTodos.length)

function goTo(route) {
  router.push({ name: route })
}
</script>

<template>
  <div class="space-y-6">
    <!-- 欢迎语和语录 -->
    <div class="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 text-white shadow-lg">
      <h1 class="text-4xl font-bold mb-2 animate-pulse">加油，继续努力！</h1>
      <p class="text-lg opacity-90 mb-4">
        连续学习 <span class="font-bold text-2xl">{{ userStore.streakDays }}</span> 天
      </p>
      <div class="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
        <p class="italic text-xl font-medium">"{{ currentQuote?.content || '加载中...' }}"</p>
        <div class="flex items-center justify-between mt-2">
          <p class="text-sm opacity-80">—— {{ currentQuote?.author || '未知' }}</p>
          <button
            @click="refreshQuote"
            class="text-sm bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 transition-colors"
          >
            换一条
          </button>
        </div>
      </div>
    </div>

    <!-- 倒计时 -->
    <div v-if="countdownStore.countdowns.length > 0" class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-700">倒计时</h2>
        <button @click="goTo('Countdowns')" class="text-sm text-primary-500">管理</button>
      </div>
      <div class="space-y-2">
        <CountdownCard
          v-for="countdown in countdownStore.upcomingCountdowns.slice(0, 3)"
          :key="countdown.id"
          :countdown="countdown"
        />
      </div>
    </div>

    <!-- 今日概览 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- 学习时长 -->
      <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-2xl">⏱️</span>
          <span class="text-gray-500 font-medium">今日学习</span>
        </div>
        <div class="text-3xl font-bold text-primary-600">
          {{ todayDuration.hours }}小时{{ todayDuration.minutes }}分钟
        </div>
        <div class="text-sm text-gray-400 mt-1">
          {{ recordStore.todayRecords.length }} 条记录
        </div>
      </div>

      <!-- 目标进度 -->
      <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-2xl">🎯</span>
          <span class="text-gray-500 font-medium">今日目标</span>
        </div>
        <div class="text-3xl font-bold">
          <span class="text-green-500">{{ goalProgress.completed }}</span>
          <span class="text-gray-300">/{{ goalProgress.total }}</span>
        </div>
        <div class="text-sm text-gray-400 mt-1">已完成打卡</div>
      </div>

      <!-- 待办事项 -->
      <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-2xl">📋</span>
          <span class="text-gray-500 font-medium">待办任务</span>
        </div>
        <div class="text-3xl font-bold text-orange-500">{{ pendingTodosCount }}</div>
        <div class="text-sm text-gray-400 mt-1">待完成</div>
      </div>
    </div>

    <!-- 今日番茄钟 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-700">今日番茄钟</h2>
        <span class="text-xl font-bold text-red-500">{{ pomodoroStore.todayCount }} 🍅</span>
      </div>
      <div class="text-sm text-gray-400">累计专注 {{ recordStore.todayTotalDuration }} 分钟</div>
    </div>

    <!-- 快捷入口 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h2 class="text-lg font-semibold text-gray-700 mb-3">快捷入口</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          @click="goTo('Records')"
          class="bg-blue-50 hover:bg-blue-100 rounded-lg p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <span class="text-2xl">📝</span>
          <span class="text-sm text-gray-600">添加记录</span>
        </button>
        <button
          @click="goTo('Pomodoro')"
          class="bg-red-50 hover:bg-red-100 rounded-lg p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <span class="text-2xl">🍅</span>
          <span class="text-sm text-gray-600">番茄钟</span>
        </button>
        <button
          @click="goTo('Goals')"
          class="bg-green-50 hover:bg-green-100 rounded-lg p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <span class="text-2xl">✅</span>
          <span class="text-sm text-gray-600">打卡目标</span>
        </button>
        <button
          @click="goTo('Stats')"
          class="bg-purple-50 hover:bg-purple-100 rounded-lg p-3 flex flex-col items-center gap-1 transition-colors"
        >
          <span class="text-2xl">📊</span>
          <span class="text-sm text-gray-600">查看统计</span>
        </button>
      </div>
    </div>
  </div>
</template>

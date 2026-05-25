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
    <div class="card-glow p-6 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-3xl -translate-y-8 translate-x-8"></div>
      <h1 class="text-2xl font-bold text-white mb-1 relative">加油，继续努力！</h1>
      <p class="text-sm text-gray-400 mb-4 relative">
        连续学习 <span class="font-semibold text-primary-400 text-glow">{{ userStore.streakDays }}</span> 天
      </p>
      <div class="rounded-lg p-4 relative" style="background: rgba(255,255,255,0.03);">
        <p class="text-gray-300 italic">"{{ currentQuote?.content || '加载中...' }}"</p>
        <div class="flex items-center justify-between mt-2">
          <p class="text-sm text-gray-500">—— {{ currentQuote?.author || '未知' }}</p>
          <button
            @click="refreshQuote"
            class="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors duration-150"
          >
            换一条
          </button>
        </div>
      </div>
    </div>

    <!-- 倒计时 -->
    <div v-if="countdownStore.countdowns.length > 0" class="card-glow p-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-200">倒计时</h2>
        <button @click="goTo('Countdowns')" class="text-sm text-primary-400 hover:text-primary-300">管理</button>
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
      <div class="card-glow p-4 group hover:border-primary-500/30 transition-colors duration-300">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center text-sm">⏱️</div>
          <span class="text-gray-400 font-medium text-sm">今日学习</span>
        </div>
        <div class="text-3xl font-bold text-white text-glow-white">
          {{ todayDuration.hours }}<span class="text-lg text-gray-400 font-normal">小时</span>{{ todayDuration.minutes }}<span class="text-lg text-gray-400 font-normal">分钟</span>
        </div>
        <div class="text-xs text-gray-500 mt-2">
          {{ recordStore.todayRecords.length }} 条记录
        </div>
      </div>

      <!-- 目标进度 -->
      <div class="card-glow p-4 group hover:border-green-500/30 transition-colors duration-300">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-sm">🎯</div>
          <span class="text-gray-400 font-medium text-sm">今日目标</span>
        </div>
        <div class="text-3xl font-bold">
          <span class="text-green-400 text-glow">{{ goalProgress.completed }}</span>
          <span class="text-gray-600">/{{ goalProgress.total }}</span>
        </div>
        <div class="text-xs text-gray-500 mt-2">已完成打卡</div>
      </div>

      <!-- 待办事项 -->
      <div class="card-glow p-4 group hover:border-orange-500/30 transition-colors duration-300">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-sm">📋</div>
          <span class="text-gray-400 font-medium text-sm">待办任务</span>
        </div>
        <div class="text-3xl font-bold text-white text-glow-white">{{ pendingTodosCount }}</div>
        <div class="text-xs text-gray-500 mt-2">待完成</div>
      </div>
    </div>

    <!-- 今日番茄钟 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-1">
        <h2 class="text-lg font-semibold text-gray-200">今日番茄钟</h2>
        <span class="text-xl font-bold text-red-400">{{ pomodoroStore.todayCount }} 🍅</span>
      </div>
      <div class="text-sm text-gray-500">累计专注 {{ recordStore.todayTotalDuration }} 分钟</div>
    </div>

    <!-- 快捷入口 -->
    <div class="card-glow p-4">
      <h2 class="text-lg font-semibold text-gray-200 mb-3">快捷入口</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          @click="goTo('Records')"
          class="rounded-xl p-4 flex flex-col items-center gap-2 transition-all duration-200 border border-white/5 hover:border-primary-500/30 hover:-translate-y-0.5"
          style="background: rgba(255,255,255,0.03);"
        >
          <span class="text-3xl">📝</span>
          <span class="text-sm text-gray-300">添加记录</span>
        </button>
        <button
          @click="goTo('Pomodoro')"
          class="rounded-xl p-4 flex flex-col items-center gap-2 transition-all duration-200 border border-white/5 hover:border-red-500/30 hover:-translate-y-0.5"
          style="background: rgba(255,255,255,0.03);"
        >
          <span class="text-3xl">🍅</span>
          <span class="text-sm text-gray-300">番茄钟</span>
        </button>
        <button
          @click="goTo('Goals')"
          class="rounded-xl p-4 flex flex-col items-center gap-2 transition-all duration-200 border border-white/5 hover:border-green-500/30 hover:-translate-y-0.5"
          style="background: rgba(255,255,255,0.03);"
        >
          <span class="text-3xl">✅</span>
          <span class="text-sm text-gray-300">打卡目标</span>
        </button>
        <button
          @click="goTo('Stats')"
          class="rounded-xl p-4 flex flex-col items-center gap-2 transition-all duration-200 border border-white/5 hover:border-purple-500/30 hover:-translate-y-0.5"
          style="background: rgba(255,255,255,0.03);"
        >
          <span class="text-3xl">📊</span>
          <span class="text-sm text-gray-300">查看统计</span>
        </button>
      </div>
    </div>
  </div>
</template>

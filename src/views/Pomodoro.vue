<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { usePomodoroStore } from '../stores/pomodoro'
import { useRecordStore } from '../stores/records'

const pomodoroStore = usePomodoroStore()
const recordStore = useRecordStore()

const timerRef = ref(null)
const showSettings = ref(false)
const taskInput = ref('')
const selectedCategory = ref(null)

let timerInterval = null

onMounted(() => {
  startTimerLoop()
})

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})

function startTimerLoop() {
  timerInterval = setInterval(() => {
    if (pomodoroStore.isRunning) {
      if (pomodoroStore.timerMode === 'countdown') {
        pomodoroStore.tick()
      } else {
        pomodoroStore.forwardTick()
      }
    }
  }, 1000)
}

const progressStyle = computed(() => {
  if (pomodoroStore.timerMode === 'forward') {
    const maxSeconds = 7200
    const percent = Math.min((pomodoroStore.forwardTime / maxSeconds) * 100, 100)
    return { width: percent + '%' }
  }
  return {
    width: pomodoroStore.progressPercent + '%'
  }
})

function start() {
  pomodoroStore.setTask(taskInput.value, selectedCategory.value)
  pomodoroStore.start()
}

function pause() {
  pomodoroStore.pause()
}

function reset() {
  pomodoroStore.reset()
  taskInput.value = ''
}

function skipBreak() {
  pomodoroStore.isBreak = false
  pomodoroStore.timeLeft = pomodoroStore.workDuration * 60
  pomodoroStore.isRunning = false
}

function switchMode(mode) {
  pomodoroStore.setTimerMode(mode)
  taskInput.value = ''
}

function saveForwardSession() {
  pomodoroStore.saveForwardSession()
}

const todayPomodoros = computed(() => pomodoroStore.getTodayPomodoros())

const totalTodayDuration = computed(() => {
  return pomodoroStore.todayCount * pomodoroStore.workDuration
})
</script>

<template>
  <div class="space-y-4">
    <!-- 模式切换 -->
    <div class="card-glow p-4">
      <div class="flex justify-center gap-2">
        <button
          @click="switchMode('countdown')"
          :class="[
            'px-4 py-2 rounded-lg font-medium transition-all duration-200',
            pomodoroStore.timerMode === 'countdown'
              ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
              : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
          ]"
        >
          倒计时
        </button>
        <button
          @click="switchMode('forward')"
          :class="[
            'px-4 py-2 rounded-lg font-medium transition-all duration-200',
            pomodoroStore.timerMode === 'forward'
              ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
              : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
          ]"
        >
          正计时
        </button>
      </div>
    </div>

    <!-- 计时器主界面 -->
    <div class="card-glow p-8 text-center relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent pointer-events-none"></div>

      <!-- 状态指示 -->
      <div class="mb-6 relative">
        <span
          v-if="pomodoroStore.timerMode === 'countdown'"
          :class="[
            'px-3 py-1 rounded-full text-sm font-medium',
            pomodoroStore.isBreak
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
          ]"
        >
          {{ pomodoroStore.isBreak ? '休息时间' : '工作时间' }}
        </span>
        <span
          v-else
          :class="[
            'px-3 py-1 rounded-full text-sm font-medium',
            pomodoroStore.isRunning
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-white/5 text-gray-400 border border-white/10'
          ]"
        >
          {{ pomodoroStore.isRunning ? '计时中...' : '准备开始' }}
        </span>
      </div>

      <!-- 时间显示 -->
      <div class="text-7xl font-bold text-white mb-6 text-glow-white relative tracking-wider">
        {{ pomodoroStore.timerMode === 'countdown' ? pomodoroStore.formattedTime : pomodoroStore.formattedForwardTime }}
      </div>

      <!-- 进度条 -->
      <div class="w-full bg-white/5 rounded-full h-2 mb-8 relative">
        <div
          class="h-2 rounded-full transition-all duration-1000"
          :style="[
            progressStyle,
            { backgroundColor: pomodoroStore.timerMode === 'forward' ? '#3b82f6' : (pomodoroStore.isBreak ? '#10b981' : '#3b82f6'), boxShadow: '0 0 12px rgba(59,130,246,0.5)' }
          ]"
        ></div>
      </div>

      <!-- 任务输入 -->
      <div v-if="!pomodoroStore.isRunning" class="mb-4 relative">
        <input
          v-model="taskInput"
          type="text"
          class="input-field text-center"
          placeholder="输入当前任务（可选）"
        />
      </div>

      <!-- 分类选择 -->
      <div v-if="!pomodoroStore.isRunning && !pomodoroStore.isBreak && pomodoroStore.timerMode === 'countdown'" class="mb-4 relative">
        <div class="flex flex-wrap justify-center gap-2">
          <button
            v-for="cat in recordStore.parentCategories"
            :key="cat.id"
            @click="selectedCategory = cat.id"
            :class="[
              'px-3 py-1 rounded-lg text-sm transition-colors',
              selectedCategory === cat.id
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
            ]"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <!-- 控制按钮 -->
      <div class="flex justify-center gap-3 relative">
        <button
          v-if="!pomodoroStore.isRunning"
          @click="start"
          class="px-8 py-2.5 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/25"
        >
          {{ pomodoroStore.timerMode === 'forward' ? '开始计时' : '开始' }}
        </button>
        <button
          v-if="pomodoroStore.isRunning"
          @click="pause"
          class="px-8 py-2.5 bg-white/10 text-gray-200 rounded-lg font-medium hover:bg-white/20 transition-colors border border-white/10"
        >
          暂停
        </button>
        <button
          @click="reset"
          class="px-6 py-2.5 text-gray-400 rounded-lg font-medium hover:text-gray-200 hover:bg-white/5 transition-colors"
        >
          重置
        </button>
        <button
          v-if="pomodoroStore.timerMode === 'countdown' && pomodoroStore.isBreak"
          @click="skipBreak"
          class="px-6 py-2.5 bg-green-500/20 text-green-400 rounded-lg font-medium hover:bg-green-500/30 transition-colors border border-green-500/30"
        >
          跳过休息
        </button>
        <button
          v-if="pomodoroStore.timerMode === 'forward' && pomodoroStore.isRunning"
          @click="saveForwardSession"
          class="px-6 py-2.5 bg-green-500/20 text-green-400 rounded-lg font-medium hover:bg-green-500/30 transition-colors border border-green-500/30"
        >
          保存并结束
        </button>
      </div>

      <!-- 当前任务显示 -->
      <div v-if="pomodoroStore.currentTask && pomodoroStore.isRunning" class="mt-4 text-gray-400 relative">
        当前任务: {{ pomodoroStore.currentTask }}
      </div>
    </div>

    <!-- 今日统计 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-1">
        <h3 class="font-semibold text-gray-200">今日番茄钟</h3>
        <div class="text-xl font-bold text-red-400">
          {{ pomodoroStore.todayCount }} 🍅
        </div>
      </div>
      <p class="text-sm text-gray-500">
        累计专注 {{ totalTodayDuration }} 分钟
      </p>
    </div>

    <!-- 设置 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-semibold text-gray-200">时间设置</h3>
        <button
          @click="showSettings = !showSettings"
          class="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          {{ showSettings ? '收起' : '展开' }}
        </button>
      </div>

      <div v-if="showSettings" class="space-y-3">
        <div>
          <label class="block text-sm text-gray-400 mb-1">工作时长（分钟）</label>
          <div class="flex gap-2">
            <button
              v-for="d in [15, 25, 30, 45, 60]"
              :key="d"
              @click="pomodoroStore.setWorkDuration(d)"
              :class="[
                'px-3 py-1 rounded text-sm transition-colors',
                pomodoroStore.workDuration === d
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              ]"
            >
              {{ d }}
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-400 mb-1">休息时长（分钟）</label>
          <div class="flex gap-2">
            <button
              v-for="d in [5, 10, 15]"
              :key="d"
              @click="pomodoroStore.setBreakDuration(d)"
              :class="[
                'px-3 py-1 rounded text-sm transition-colors',
                pomodoroStore.breakDuration === d
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              ]"
            >
              {{ d }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 番茄钟历史 -->
    <div v-if="pomodoroStore.pomodoros.length > 0" class="card-glow p-4">
      <h3 class="font-semibold text-gray-200 mb-3">历史记录</h3>
      <div class="space-y-2">
        <div
          v-for="p in pomodoroStore.pomodoros.slice(0, 10)"
          :key="p.id"
          class="flex items-center justify-between text-sm rounded-lg p-2"
          style="background: rgba(255,255,255,0.03);"
        >
          <div>
            <span class="text-gray-500">{{ new Date(p.completed_at).toLocaleDateString('zh-CN') }}</span>
            <span class="text-gray-300 ml-2">{{ p.task || '未命名任务' }}</span>
          </div>
          <span class="text-gray-400">{{ p.duration }}分钟</span>
        </div>
      </div>
    </div>
  </div>
</template>

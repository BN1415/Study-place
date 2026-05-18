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
    // 正计时显示已用时间比例（上限2小时）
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
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex justify-center gap-2">
        <button
          @click="switchMode('countdown')"
          :class="[
            'px-4 py-2 rounded-lg font-medium transition-colors',
            pomodoroStore.timerMode === 'countdown'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          倒计时
        </button>
        <button
          @click="switchMode('forward')"
          :class="[
            'px-4 py-2 rounded-lg font-medium transition-colors',
            pomodoroStore.timerMode === 'forward'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          正计时
        </button>
      </div>
    </div>

    <!-- 计时器主界面 -->
    <div class="bg-white rounded-xl shadow-md p-6 border border-gray-100 text-center">
      <!-- 状态指示 -->
      <div class="mb-4">
        <span
          v-if="pomodoroStore.timerMode === 'countdown'"
          :class="[
            'px-3 py-1 rounded-full text-sm font-medium',
            pomodoroStore.isBreak
              ? 'bg-green-100 text-green-600'
              : 'bg-primary-100 text-primary-600'
          ]"
        >
          {{ pomodoroStore.isBreak ? '休息时间' : '工作时间' }}
        </span>
        <span
          v-else
          :class="[
            'px-3 py-1 rounded-full text-sm font-medium',
            pomodoroStore.isRunning
              ? 'bg-green-100 text-green-600'
              : 'bg-gray-100 text-gray-600'
          ]"
        >
          {{ pomodoroStore.isRunning ? '计时中...' : '准备开始' }}
        </span>
      </div>

      <!-- 时间显示 -->
      <div class="text-6xl font-bold text-gray-800 mb-4">
        {{ pomodoroStore.timerMode === 'countdown' ? pomodoroStore.formattedTime : pomodoroStore.formattedForwardTime }}
      </div>

      <!-- 进度条 -->
      <div class="w-full bg-gray-200 rounded-full h-3 mb-6">
        <div
          class="h-3 rounded-full transition-all duration-1000"
          :style="[
            progressStyle,
            { backgroundColor: pomodoroStore.timerMode === 'forward' ? '#8b5cf6' : (pomodoroStore.isBreak ? '#10b981' : '#0ea5e9') }
          ]"
        ></div>
      </div>

      <!-- 任务输入 -->
      <div v-if="!pomodoroStore.isRunning" class="mb-4">
        <input
          v-model="taskInput"
          type="text"
          class="input-field text-center"
          placeholder="输入当前任务（可选）"
        />
      </div>

      <!-- 分类选择 -->
      <div v-if="!pomodoroStore.isRunning && !pomodoroStore.isBreak && pomodoroStore.timerMode === 'countdown'" class="mb-4">
        <div class="flex flex-wrap justify-center gap-2">
          <button
            v-for="cat in recordStore.parentCategories"
            :key="cat.id"
            @click="selectedCategory = cat.id"
            :class="[
              'px-3 py-1 rounded-lg text-sm',
              selectedCategory === cat.id
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-600'
            ]"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <!-- 控制按钮 -->
      <div class="flex justify-center gap-3">
        <button
          v-if="!pomodoroStore.isRunning"
          @click="start"
          class="px-6 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600"
        >
          {{ pomodoroStore.timerMode === 'forward' ? '开始计时' : '开始' }}
        </button>
        <button
          v-if="pomodoroStore.isRunning"
          @click="pause"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600"
        >
          暂停
        </button>
        <button
          @click="reset"
          class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
        >
          重置
        </button>
        <button
          v-if="pomodoroStore.timerMode === 'countdown' && pomodoroStore.isBreak"
          @click="skipBreak"
          class="px-6 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600"
        >
          跳过休息
        </button>
        <button
          v-if="pomodoroStore.timerMode === 'forward' && pomodoroStore.isRunning"
          @click="saveForwardSession"
          class="px-6 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600"
        >
          保存并结束
        </button>
      </div>

      <!-- 当前任务显示 -->
      <div v-if="pomodoroStore.currentTask && pomodoroStore.isRunning" class="mt-4 text-gray-500">
        当前任务: {{ pomodoroStore.currentTask }}
      </div>
    </div>

    <!-- 今日统计 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-semibold text-gray-700">今日番茄钟</h3>
        <div class="text-xl font-bold text-red-500">
          {{ pomodoroStore.todayCount }} 🍅
        </div>
      </div>
      <p class="text-sm text-gray-400">
        累计专注 {{ totalTodayDuration }} 分钟
      </p>
    </div>

    <!-- 设置 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-semibold text-gray-700">时间设置</h3>
        <button
          @click="showSettings = !showSettings"
          class="text-sm text-primary-500"
        >
          {{ showSettings ? '收起' : '展开' }}
        </button>
      </div>

      <div v-if="showSettings" class="space-y-3">
        <div>
          <label class="block text-sm text-gray-500 mb-1">工作时长（分钟）</label>
          <div class="flex gap-2">
            <button
              v-for="d in [15, 25, 30, 45, 60]"
              :key="d"
              @click="pomodoroStore.setWorkDuration(d)"
              :class="[
                'px-3 py-1 rounded text-sm',
                pomodoroStore.workDuration === d
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              ]"
            >
              {{ d }}
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm text-gray-500 mb-1">休息时长（分钟）</label>
          <div class="flex gap-2">
            <button
              v-for="d in [5, 10, 15]"
              :key="d"
              @click="pomodoroStore.setBreakDuration(d)"
              :class="[
                'px-3 py-1 rounded text-sm',
                pomodoroStore.breakDuration === d
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              ]"
            >
              {{ d }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 番茄钟历史 -->
    <div v-if="pomodoroStore.pomodoros.length > 0" class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">历史记录</h3>
      <div class="space-y-2">
        <div
          v-for="p in pomodoroStore.pomodoros.slice(0, 10)"
          :key="p.id"
          class="flex items-center justify-between text-sm bg-gray-50 rounded p-2"
        >
          <div>
            <span class="text-gray-400">{{ new Date(p.completed_at).toLocaleDateString('zh-CN') }}</span>
            <span class="text-gray-700 ml-2">{{ p.task || '未命名任务' }}</span>
          </div>
          <span class="text-gray-500">{{ p.duration }}分钟</span>
        </div>
      </div>
    </div>
  </div>
</template>
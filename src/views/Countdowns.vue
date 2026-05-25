<script setup>
import { ref, onMounted } from 'vue'
import { useCountdownStore } from '../stores/countdown'

const countdownStore = useCountdownStore()

const showForm = ref(false)
const newCountdown = ref({
  title: '',
  targetDate: '',
  emoji: '🎯'
})

const emojiOptions = ['🎯', '🎓', '🎂', '✈️', '📅', '💼', '🏆', '📚']

async function addCountdown() {
  if (!newCountdown.value.title || !newCountdown.value.targetDate) {
    alert('请填写完整信息')
    return
  }
  await countdownStore.addCountdown(newCountdown.value)
  newCountdown.value = {
    title: '',
    targetDate: '',
    emoji: '🎯'
  }
  showForm.value = false
}

onMounted(async () => {
  await countdownStore.loadCountdowns()
})
</script>

<template>
  <div class="space-y-4">
    <!-- 头部 -->
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold text-gray-200">目标倒计时</h2>
      <button
        @click="showForm = !showForm"
        class="px-4 py-2 bg-primary-500/20 text-primary-400 rounded-lg hover:bg-primary-500/30 border border-primary-500/30 transition-colors"
      >
        {{ showForm ? '取消' : '+ 新建倒计时' }}
      </button>
    </div>

    <!-- 表单 -->
    <div v-if="showForm" class="card-glow p-4">
      <div class="space-y-3">
        <input
          v-model="newCountdown.title"
          type="text"
          class="input-field"
          placeholder="倒计时名称（如：考试、生日）"
        />
        <div class="flex gap-2">
          <input
            v-model="newCountdown.targetDate"
            type="datetime-local"
            class="input-field flex-1"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-400 mb-1">选择图标</label>
          <div class="flex gap-2">
            <button
              v-for="emoji in emojiOptions"
              :key="emoji"
              @click="newCountdown.emoji = emoji"
              :class="[
                'text-2xl p-2 rounded-lg transition-colors',
                newCountdown.emoji === emoji ? 'bg-primary-500/20 border border-primary-500/30' : 'hover:bg-white/5'
              ]"
            >
              {{ emoji }}
            </button>
          </div>
        </div>
        <button
          @click="addCountdown"
          class="w-full bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30 border border-green-500/30 transition-colors"
        >
          保存倒计时
        </button>
      </div>
    </div>

    <!-- 倒计时列表 -->
    <div v-if="countdownStore.countdowns.length > 0" class="space-y-2">
      <div
        v-for="countdown in countdownStore.sortedCountdowns"
        :key="countdown.id"
        class="card-glow p-4 hover:border-primary-500/20 transition-colors duration-300"
      >
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl">
              {{ countdown.emoji }}
            </div>
            <span class="text-gray-200 font-medium">{{ countdown.title }}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-gray-500">
              {{ new Date(countdown.target_date).toLocaleDateString('zh-CN') }}
            </span>
            <button
              @click="countdownStore.deleteCountdown(countdown.id)"
              class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
            >
              删除
            </button>
          </div>
        </div>
        <div
          :class="[
            'text-2xl font-bold',
            countdownStore.getDaysRemaining(countdown.id) <= 7 && countdownStore.getDaysRemaining(countdown.id) > 0 ? 'text-red-400' : 'text-primary-400 text-glow'
          ]"
        >
          {{ countdownStore.getDaysRemaining(countdown.id) }} 天
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="countdownStore.countdowns.length === 0" class="text-center text-gray-500 py-8">
      还没有倒计时，添加一个吧！
    </div>
  </div>
</template>

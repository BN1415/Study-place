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
      <h2 class="text-lg font-semibold text-gray-700">目标倒计时</h2>
      <button
        @click="showForm = !showForm"
        class="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
      >
        {{ showForm ? '取消' : '+ 新建倒计时' }}
      </button>
    </div>

    <!-- 表单 -->
    <div v-if="showForm" class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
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
          <label class="block text-sm text-gray-500 mb-1">选择图标</label>
          <div class="flex gap-2">
            <button
              v-for="emoji in emojiOptions"
              :key="emoji"
              @click="newCountdown.emoji = emoji"
              :class="[
                'text-2xl p-2 rounded-lg',
                newCountdown.emoji === emoji ? 'bg-primary-100' : 'hover:bg-gray-100'
              ]"
            >
              {{ emoji }}
            </button>
          </div>
        </div>
        <button
          @click="addCountdown"
          class="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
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
        class="bg-white rounded-xl shadow-md p-3 border border-gray-100"
      >
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <span class="text-2xl">{{ countdown.emoji }}</span>
            <span class="text-gray-700">{{ countdown.title }}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-gray-400">
              {{ new Date(countdown.target_date).toLocaleDateString('zh-CN') }}
            </span>
            <button
              @click="countdownStore.deleteCountdown(countdown.id)"
              class="text-red-400 hover:text-red-600 text-sm"
            >
              删除
            </button>
          </div>
        </div>
        <div
          class="text-2xl font-bold text-primary-600"
          :class="[
            countdownStore.getDaysRemaining(countdown.id) <= 7 && countdownStore.getDaysRemaining(countdown.id) > 0 ? 'text-red-500' : ''
          ]"
        >
          {{ countdownStore.getDaysRemaining(countdown.id) }} 天
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="countdownStore.countdowns.length === 0" class="text-center text-gray-400 py-8">
      还没有倒计时，添加一个吧！
    </div>
  </div>
</template>
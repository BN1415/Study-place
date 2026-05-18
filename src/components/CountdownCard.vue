<script setup>
import { computed } from 'vue'
import { useCountdownStore } from '../stores/countdown'

const props = defineProps({
  countdown: {
    type: Object,
    required: true
  }
})

const countdownStore = useCountdownStore()

const remaining = computed(() => {
  return countdownStore.getDaysRemaining(props.countdown.id)
})

const isExpired = computed(() => {
  return remaining.value <= 0
})

const displayText = computed(() => {
  if (isExpired.value) {
    return '已到来'
  }
  if (remaining.value > 0) {
    return `${remaining.value}天`
  }
  return '今天'
})
</script>

<template>
  <div
    :class="[
      'bg-white rounded-xl shadow-md p-4 border',
      isExpired ? 'border-gray-300' : 'border-gray-100',
      remaining.value <= 7 && !isExpired ? 'border-red-300 bg-red-50' : ''
    ]"
  >
    <div class="flex items-start justify-between">
      <div class="flex items-center gap-2">
        <span class="text-2xl">{{ countdown.emoji }}</span>
        <div>
          <h3 class="font-semibold text-gray-700">{{ countdown.title }}</h3>
          <p class="text-xs text-gray-400">
            {{ new Date(countdown.target_date).toLocaleDateString('zh-CN') }}
          </p>
        </div>
      </div>
      <div
        :class="[
          'text-2xl font-bold',
          isExpired ? 'text-gray-400' : remaining.value <= 7 ? 'text-red-500' : 'text-primary-600'
        ]"
      >
        {{ displayText }}
      </div>
    </div>
  </div>
</template>
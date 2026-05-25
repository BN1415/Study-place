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
      'rounded-xl p-4 border transition-colors duration-300',
      isExpired ? 'border-white/5 opacity-50' : 'border-white/10',
      remaining.value <= 7 && !isExpired ? 'border-red-500/30' : ''
    ]"
    style="background: rgba(255,255,255,0.03);"
  >
    <div class="flex items-start justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl">
          {{ countdown.emoji }}
        </div>
        <div>
          <h3 class="font-semibold text-gray-200">{{ countdown.title }}</h3>
          <p class="text-xs text-gray-500">
            {{ new Date(countdown.target_date).toLocaleDateString('zh-CN') }}
          </p>
        </div>
      </div>
      <div
        :class="[
          'text-2xl font-bold',
          isExpired ? 'text-gray-500' : remaining.value <= 7 ? 'text-red-400' : 'text-primary-400 text-glow'
        ]"
      >
        {{ displayText }}
      </div>
    </div>
  </div>
</template>

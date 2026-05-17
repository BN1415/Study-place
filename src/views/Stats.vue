<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRecordStore } from '../stores/records'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title } from 'chart.js'
import { Doughnut, Bar, Line } from 'vue-chartjs'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title)

const recordStore = useRecordStore()

const timeRange = ref('week') // week, month, all

const rangeStart = computed(() => {
  const now = new Date()
  if (timeRange.value === 'week') {
    now.setDate(now.getDate() - 7)
  } else if (timeRange.value === 'month') {
    now.setMonth(now.getMonth() - 1)
  } else {
    now.setMonth(now.getMonth() - 6)
  }
  return now
})

const categoryChartData = computed(() => {
  const stats = recordStore.categoryStats
  return {
    labels: stats.map(s => s.name),
    datasets: [{
      data: stats.map(s => s.duration),
      backgroundColor: stats.map(s => s.color + '80'),
      borderColor: stats.map(s => s.color),
      borderWidth: 2
    }]
  }
})

const categoryChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom'
    },
    title: {
      display: true,
      text: '分类时长统计'
    }
  }
}

const totalDuration = computed(() => {
  return recordStore.records.reduce((sum, r) => sum + r.duration, 0)
})

const formatDuration = (minutes) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}小时${m}分钟` : `${m}分钟`
}

onMounted(async () => {
  await recordStore.loadRecords({ start: rangeStart.value, end: new Date() })
})
</script>

<template>
  <div class="space-y-4">
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h2 class="text-lg font-semibold text-gray-700 mb-3">学习统计</h2>

      <!-- 时间范围选择 -->
      <div class="flex gap-2 mb-4">
        <button
          @click="timeRange = 'week'"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
            timeRange === 'week' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
          ]"
        >
          近一周
        </button>
        <button
          @click="timeRange = 'month'"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
            timeRange === 'month' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
          ]"
        >
          近一月
        </button>
        <button
          @click="timeRange = 'all'"
          :class="[
            'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
            timeRange === 'all' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
          ]"
        >
          全部
        </button>
      </div>

      <!-- 总时长 -->
      <div class="bg-primary-50 rounded-lg p-4 mb-4">
        <p class="text-sm text-gray-500">累计学习时长</p>
        <p class="text-2xl font-bold text-primary-600">{{ formatDuration(totalDuration) }}</p>
      </div>

      <!-- 分类统计图表 -->
      <div v-if="recordStore.categoryStats.length > 0" class="mb-6 chart-container">
        <div class="h-64 w-full">
          <Doughnut :data="categoryChartData" :options="categoryChartOptions" />
        </div>
      </div>
      <div v-else class="text-center text-gray-400 py-8">
        暂无学习数据，开始记录后查看统计
      </div>
    </div>

    <!-- 分类详情 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">分类详情</h3>

      <div v-if="recordStore.categoryStats.length === 0" class="text-center text-gray-400 py-4">
        暂无数据
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="stat in recordStore.categoryStats"
          :key="stat.name"
          class="flex items-center justify-between"
        >
          <div class="flex items-center gap-2">
            <div
              class="w-4 h-4 rounded"
              :style="{ backgroundColor: stat.color }"
            ></div>
            <span class="text-gray-700">{{ stat.name }}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-400">{{ stat.count || 0 }} 次</span>
            <span class="font-medium text-gray-700">{{ formatDuration(stat.duration) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近记录 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">最近记录</h3>

      <div v-if="recordStore.records.length === 0" class="text-center text-gray-400 py-4">
        暂无记录
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="record in recordStore.records.slice(0, 5)"
          :key="record.id"
          class="flex items-center gap-2 text-sm"
        >
          <span class="text-gray-400">{{ new Date(record.date).toLocaleDateString('zh-CN') }}</span>
          <span class="text-gray-700">{{ record.description }}</span>
          <span class="text-gray-500">{{ record.duration }}分钟</span>
        </div>
      </div>
    </div>
  </div>
</template>
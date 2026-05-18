<script setup>
import { computed } from 'vue'
import { useUserStore } from '../stores/user'
import { useAchievementStore } from '../stores/achievements'
import { usePomodoroStore } from '../stores/pomodoro'
import { useGoalStore } from '../stores/goals'
import { achievementTypes } from '../stores/achievements'

const userStore = useUserStore()
const achievementStore = useAchievementStore()
const pomodoroStore = usePomodoroStore()
const goalStore = useGoalStore()

const levelProgress = computed(() => {
  const currentLevelPoints = (userStore.level - 1) * 100
  const nextLevelPoints = userStore.level * 100
  const progress = userStore.points - currentLevelPoints
  const needed = nextLevelPoints - currentLevelPoints
  return Math.min((progress / needed) * 100, 100)
})

const allAchievements = computed(() => achievementStore.allAchievements)

const totalPomodoros = computed(() => pomodoroStore.pomodoros.length)
const totalCheckIns = computed(() => goalStore.checkIns.filter(c => c.completed).length)

// 解锁成就
async function unlockAchievement(typeId) {
  await achievementStore.unlockAchievement(typeId)
}
</script>

<template>
  <div class="space-y-4">
    <!-- 等级和积分 -->
    <div class="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-lg">
      <div class="flex items-center justify-between mb-4">
        <div>
          <p class="text-sm opacity-90">当前等级</p>
          <p class="text-4xl font-bold">Lv.{{ userStore.level }}</p>
        </div>
        <div class="text-right">
          <p class="text-sm opacity-90">总积分</p>
          <p class="text-2xl font-bold">{{ userStore.points }}</p>
        </div>
      </div>
      <!-- 进度条 -->
      <div class="bg-white/20 rounded-full h-3">
        <div
          class="h-3 rounded-full bg-white"
          :style="{ width: levelProgress + '%' }"
        ></div>
      </div>
      <p class="text-sm opacity-80 mt-2">
        距离下一级还需 {{ userStore.level * 100 - userStore.points }} 积分
      </p>
    </div>

    <!-- 统计数据 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div class="bg-white rounded-xl shadow-md p-3 border border-gray-100 text-center">
        <p class="text-2xl font-bold text-primary-600">{{ userStore.streakDays }}</p>
        <p class="text-sm text-gray-500">连续学习天数</p>
      </div>
      <div class="bg-white rounded-xl shadow-md p-3 border border-gray-100 text-center">
        <p class="text-2xl font-bold text-red-500">{{ totalPomodoros }}</p>
        <p class="text-sm text-gray-500">番茄钟数量</p>
      </div>
      <div class="bg-white rounded-xl shadow-md p-3 border border-gray-100 text-center">
        <p class="text-2xl font-bold text-green-500">{{ totalCheckIns }}</p>
        <p class="text-sm text-gray-500">目标打卡次数</p>
      </div>
      <div class="bg-white rounded-xl shadow-md p-3 border border-gray-100 text-center">
        <p class="text-2xl font-bold text-purple-500">{{ achievementStore.unlockedCount }}</p>
        <p class="text-sm text-gray-500">已解锁成就</p>
      </div>
    </div>

    <!-- 成就徽章墙 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h2 class="text-lg font-semibold text-gray-700 mb-3">成就徽章</h2>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div
          v-for="achievement in allAchievements"
          :key="achievement.id"
          :class="[
            'rounded-xl p-3 text-center transition-all',
            achievement.unlocked
              ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200'
              : 'bg-gray-50 border border-gray-200 opacity-60'
          ]"
        >
          <p class="text-3xl mb-1">{{ achievement.icon }}</p>
          <p class="font-medium text-gray-700">{{ achievement.name }}</p>
          <p class="text-xs text-gray-400 mt-1">{{ achievement.description }}</p>
          <div v-if="achievement.unlocked" class="mt-2">
            <span class="text-xs text-green-600 font-medium">✓ 已解锁</span>
          </div>
          <div v-else class="mt-2">
            <span class="text-xs text-gray-400">未解锁</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 积分规则说明 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">积分规则</h3>
      <div class="space-y-2 text-sm text-gray-600">
        <div class="flex items-center gap-2">
          <span class="w-6">📝</span>
          <span>每分钟学习获得 1 积分</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-6">🍅</span>
          <span>每个番茄钟获得相应时长积分</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-6">✅</span>
          <span>每次目标打卡获得 10 积分</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-6">📋</span>
          <span>完成待办获得 5 积分</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-6">⬆️</span>
          <span>每 100 积分升一级</span>
        </div>
      </div>
    </div>

    <!-- 最近解锁的成就 -->
    <div v-if="achievementStore.unlockedAchievements.length > 0" class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">解锁历史</h3>
      <div class="space-y-2">
        <div
          v-for="achievement in achievementStore.unlockedAchievements.slice().reverse().slice(0, 5)"
          :key="achievement.id"
          class="flex items-center gap-2 text-sm bg-yellow-50 rounded-lg p-2"
        >
          <span class="text-lg">{{ achievementTypes.find(t => t.id === achievement.type)?.icon }}</span>
          <span class="text-gray-700">{{ achievementTypes.find(t => t.id === achievement.type)?.name }}</span>
          <span class="text-gray-400">{{ new Date(achievement.unlocked_at).toLocaleDateString('zh-CN') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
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

async function unlockAchievement(typeId) {
  await achievementStore.unlockAchievement(typeId)
}
</script>

<template>
  <div class="space-y-4">
    <!-- 等级和积分 -->
    <div class="card-glow p-6 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl -translate-y-12 translate-x-12"></div>
      <div class="flex items-center justify-between mb-4 relative">
        <div>
          <p class="text-sm text-gray-400">当前等级</p>
          <p class="text-4xl font-bold text-white text-glow-white">Lv.{{ userStore.level }}</p>
        </div>
        <div class="text-right">
          <p class="text-sm text-gray-400">总积分</p>
          <p class="text-2xl font-bold text-primary-400 text-glow">{{ userStore.points }}</p>
        </div>
      </div>
      <!-- 进度条 -->
      <div class="bg-white/5 rounded-full h-2.5 relative">
        <div
          class="h-2.5 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 transition-all duration-500"
          :style="{ width: levelProgress + '%', boxShadow: '0 0 12px rgba(59,130,246,0.5)' }"
        ></div>
      </div>
      <p class="text-sm text-gray-500 mt-2 relative">
        距离下一级还需 <span class="text-gray-300">{{ userStore.level * 100 - userStore.points }}</span> 积分
      </p>
    </div>

    <!-- 统计数据 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div class="card-glow p-3 text-center hover:border-primary-500/30 transition-colors duration-300">
        <p class="text-2xl font-bold text-primary-400 text-glow">{{ userStore.streakDays }}</p>
        <p class="text-xs text-gray-400 mt-1">连续学习天数</p>
      </div>
      <div class="card-glow p-3 text-center hover:border-red-500/30 transition-colors duration-300">
        <p class="text-2xl font-bold text-red-400">{{ totalPomodoros }}</p>
        <p class="text-xs text-gray-400 mt-1">番茄钟数量</p>
      </div>
      <div class="card-glow p-3 text-center hover:border-green-500/30 transition-colors duration-300">
        <p class="text-2xl font-bold text-green-400">{{ totalCheckIns }}</p>
        <p class="text-xs text-gray-400 mt-1">目标打卡次数</p>
      </div>
      <div class="card-glow p-3 text-center hover:border-purple-500/30 transition-colors duration-300">
        <p class="text-2xl font-bold text-purple-400">{{ achievementStore.unlockedCount }}</p>
        <p class="text-xs text-gray-400 mt-1">已解锁成就</p>
      </div>
    </div>

    <!-- 成就徽章墙 -->
    <div class="card-glow p-4">
      <h2 class="text-lg font-semibold text-gray-200 mb-3">成就徽章</h2>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div
          v-for="achievement in allAchievements"
          :key="achievement.id"
          :class="[
            'rounded-xl p-3 text-center transition-all duration-300 border',
            achievement.unlocked
              ? 'border-primary-500/30 hover:border-primary-500/50'
              : 'border-white/5 opacity-40'
          ]"
          :style="achievement.unlocked ? 'background: rgba(59,130,246,0.08);' : 'background: rgba(255,255,255,0.02);'"
        >
          <p class="text-3xl mb-1">{{ achievement.icon }}</p>
          <p class="font-medium text-gray-200 text-sm">{{ achievement.name }}</p>
          <p class="text-xs text-gray-500 mt-1">{{ achievement.description }}</p>
          <div v-if="achievement.unlocked" class="mt-2">
            <span class="text-xs text-primary-400 font-medium">✓ 已解锁</span>
          </div>
          <div v-else class="mt-2">
            <span class="text-xs text-gray-600">未解锁</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 积分规则说明 -->
    <div class="card-glow p-4">
      <h3 class="font-semibold text-gray-200 mb-3">积分规则</h3>
      <div class="space-y-2 text-sm text-gray-400">
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">📝</span>
          <span>每分钟学习获得 1 积分</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">🍅</span>
          <span>每个番茄钟获得相应时长积分</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">✅</span>
          <span>每次目标打卡获得 10 积分</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">📋</span>
          <span>完成待办获得 5 积分</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">⬆️</span>
          <span>每 100 积分升一级</span>
        </div>
      </div>
    </div>

    <!-- 最近解锁的成就 -->
    <div v-if="achievementStore.unlockedAchievements.length > 0" class="card-glow p-4">
      <h3 class="font-semibold text-gray-200 mb-3">解锁历史</h3>
      <div class="space-y-2">
        <div
          v-for="achievement in achievementStore.unlockedAchievements.slice().reverse().slice(0, 5)"
          :key="achievement.id"
          class="flex items-center gap-2 text-sm rounded-lg p-2"
          style="background: rgba(255,255,255,0.03);"
        >
          <span class="text-lg">{{ achievementTypes.find(t => t.id === achievement.type)?.icon }}</span>
          <span class="text-gray-300">{{ achievementTypes.find(t => t.id === achievement.type)?.name }}</span>
          <span class="text-gray-500 ml-auto">{{ new Date(achievement.unlocked_at).toLocaleDateString('zh-CN') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

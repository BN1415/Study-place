import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const achievementTypes = [
  { id: 'first_record', name: '初次记录', description: '完成第一次学习记录', icon: '📝', pointsRequired: 1 },
  { id: 'streak_3', name: '连续3天', description: '连续学习3天', icon: '🔥', condition: 'streakDays >= 3' },
  { id: 'streak_7', name: '连续7天', description: '连续学习7天', icon: '🌟', condition: 'streakDays >= 7' },
  { id: 'streak_30', name: '连续30天', description: '连续学习30天', icon: '💎', condition: 'streakDays >= 30' },
  { id: 'points_100', name: '积分达人', description: '累计获得100积分', icon: '💰', condition: 'points >= 100' },
  { id: 'points_500', name: '积分大师', description: '累计获得500积分', icon: '🏆', condition: 'points >= 500' },
  { id: 'points_1000', name: '积分王者', description: '累计获得1000积分', icon: '👑', condition: 'points >= 1000' },
  { id: 'level_5', name: '等级提升', description: '达到5级', icon: '⬆️', condition: 'level >= 5' },
  { id: 'level_10', name: '高级学者', description: '达到10级', icon: '🎯', condition: 'level >= 10' },
  { id: 'pomodoro_10', name: '番茄新手', description: '完成10个番茄钟', icon: '🍅', condition: 'pomodoros >= 10' },
  { id: 'pomodoro_50', name: '番茄达人', description: '完成50个番茄钟', icon: '🥗', condition: 'pomodoros >= 50' },
  { id: 'goals_complete', name: '目标达成者', description: '完成10个目标打卡', icon: '✅', condition: 'checkIns >= 10' }
]

export const useAchievementStore = defineStore('achievements', {
  state: () => ({
    unlockedAchievements: []
  }),

  getters: {
    allAchievements() {
      return achievementTypes.map(type => ({
        ...type,
        unlocked: this.unlockedAchievements.some(a => a.type === type.id)
      }))
    },

    unlockedCount() {
      return this.unlockedAchievements.length
    }
  },

  actions: {
    async loadAchievements() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', user.id)
      this.unlockedAchievements = data || []
    },

    async checkAndUnlock(userState, pomodoroCount, checkInCount) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []

      const newAchievements = []

      for (const type of achievementTypes) {
        if (this.unlockedAchievements.some(a => a.type === type.id)) continue

        let unlocked = false

        if (type.condition) {
          const condition = type.condition
          if (condition.includes('streakDays')) {
            unlocked = userState.streakDays >= parseInt(condition.match(/\d+/)[0])
          } else if (condition.includes('points')) {
            unlocked = userState.points >= parseInt(condition.match(/\d+/)[0])
          } else if (condition.includes('level')) {
            unlocked = userState.level >= parseInt(condition.match(/\d+/)[0])
          } else if (condition.includes('pomodoros')) {
            unlocked = pomodoroCount >= parseInt(condition.match(/\d+/)[0])
          } else if (condition.includes('checkIns')) {
            unlocked = checkInCount >= parseInt(condition.match(/\d+/)[0])
          }
        } else if (type.pointsRequired) {
          unlocked = true
        }

        if (unlocked) {
          const achievement = { type: type.id, unlocked_at: new Date().toISOString(), user_id: user.id }
          await supabase.from('achievements').insert(achievement)
          newAchievements.push(type)
          this.unlockedAchievements.push(achievement)
        }
      }

      return newAchievements
    },

    async unlockAchievement(typeId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const type = achievementTypes.find(t => t.id === typeId)
      if (!type) return

      const achievement = {
        type: typeId,
        unlocked_at: new Date().toISOString(),
        user_id: user.id
      }
      await supabase.from('achievements').insert(achievement)
      this.unlockedAchievements.push(achievement)

      return type
    }
  }
})

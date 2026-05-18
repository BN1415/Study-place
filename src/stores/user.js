import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const useUserStore = defineStore('user', {
  state: () => ({
    points: 0,
    level: 1,
    streakDays: 0,
    lastStudyDate: null,
    initialized: false
  }),

  actions: {
    async init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      let { data } = await supabase
        .from('user_state')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (!data) {
        const { data: created } = await supabase
          .from('user_state')
          .insert({
            user_id: user.id,
            total_points: 0,
            level: 1,
            streak_days: 0,
            last_study_date: null
          })
          .select()
          .single()
        data = created
      }

      if (data) {
        this.points = data.total_points
        this.level = data.level
        this.streakDays = data.streak_days
        this.lastStudyDate = data.last_study_date
      }
      this.initialized = true
    },

    async addPoints(points) {
      this.points += points
      await this.updateLevel()

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabase
        .from('user_state')
        .update({
          total_points: this.points,
          level: this.level
        })
        .eq('user_id', user.id)
    },

    async updateLevel() {
      const newLevel = Math.floor(this.points / 100) + 1
      if (newLevel > this.level) {
        this.level = newLevel
      }
    },

    async updateStreak(studyDate) {
      const today = new Date().toDateString()
      const lastDate = this.lastStudyDate ? new Date(this.lastStudyDate).toDateString() : null

      if (lastDate === today) return

      const yesterday = new Date(Date.now() - 86400000).toDateString()

      if (lastDate === yesterday) {
        this.streakDays++
      } else if (lastDate !== today) {
        this.streakDays = 1
      }

      this.lastStudyDate = studyDate

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabase
        .from('user_state')
        .update({
          streak_days: this.streakDays,
          last_study_date: this.lastStudyDate
        })
        .eq('user_id', user.id)
    }
  }
})

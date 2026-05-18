import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const useCountdownStore = defineStore('countdown', {
  state: () => ({
    countdowns: []
  }),

  getters: {
    sortedCountdowns() {
      return [...this.countdowns].sort((a, b) => {
        return new Date(a.target_date) - new Date(b.target_date)
      })
    },

    upcomingCountdowns() {
      const thirtyDaysLater = new Date(Date.now() + 30 * 86400000)
      return this.countdowns.filter(c => {
        const target = new Date(c.target_date)
        return target > new Date() && target <= thirtyDaysLater
      })
    },

    expiredCountdowns() {
      return this.countdowns.filter(c => {
        return new Date(c.target_date) <= new Date()
      })
    }
  },

  actions: {
    async loadCountdowns() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('countdowns')
        .select('*')
        .eq('user_id', user.id)
        .order('target_date')
      this.countdowns = data || []
    },

    async addCountdown(countdown) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('countdowns')
        .insert({
          title: countdown.title,
          target_date: countdown.targetDate,
          emoji: countdown.emoji || '🎯',
          user_id: user.id
        })
        .select()
        .single()
      await this.loadCountdowns()
      return data?.id
    },

    async deleteCountdown(id) {
      await supabase.from('countdowns').delete().eq('id', id)
      await this.loadCountdowns()
    },

    async updateCountdown(id, updates) {
      await supabase.from('countdowns').update(updates).eq('id', id)
      await this.loadCountdowns()
    },

    getDaysRemaining(id) {
      const countdown = this.countdowns.find(c => c.id === id)
      if (!countdown) return null

      const now = new Date()
      const target = new Date(countdown.target_date)
      const diff = target - now
      return Math.ceil(diff / (1000 * 60 * 60 * 24))
    }
  }
})

import { defineStore } from 'pinia'
import db from '../db'
import { useUserStore } from './user'

export const useCountdownStore = defineStore('countdown', {
  state: () => ({
    countdowns: []
  }),

  getters: {
    sortedCountdowns() {
      return [...this.countdowns].sort((a, b) => {
        return new Date(a.targetDate) - new Date(b.targetDate)
      })
    },

    upcomingCountdowns() {
      const thirtyDaysLater = new Date(Date.now() + 30 * 86400000)
      return this.countdowns.filter(c => {
        const target = new Date(c.targetDate)
        return target > new Date() && target <= thirtyDaysLater
      })
    },

    expiredCountdowns() {
      return this.countdowns.filter(c => {
        return new Date(c.targetDate) <= new Date()
      })
    }
  },

  actions: {
    async loadCountdowns() {
      this.countdowns = await db.countdowns.orderBy('targetDate').toArray()
    },

    async addCountdown(countdown) {
      const id = await db.countdowns.add({
        title: countdown.title,
        targetDate: countdown.targetDate,
        emoji: countdown.emoji || '🎯',
        createdAt: new Date()
      })
      await this.loadCountdowns()
      return id
    },

    async deleteCountdown(id) {
      await db.countdowns.delete(id)
      await this.loadCountdowns()
    },

    async updateCountdown(id, updates) {
      await db.countdowns.update(id, updates)
      await this.loadCountdowns()
    },

    getDaysRemaining(id) {
      const countdown = this.countdowns.find(c => c.id === id)
      if (!countdown) return null

      const now = new Date()
      const target = new Date(countdown.targetDate)
      const diff = target - now
      return Math.ceil(diff / (1000 * 60 * 60 * 24))
    }
  }
})
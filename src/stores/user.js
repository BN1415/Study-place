import { defineStore } from 'pinia'
import db from '../db'
import { initUserState } from '../db'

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
      await initUserState()
      const state = await db.userState.get(1)
      if (state) {
        this.points = state.totalPoints
        this.level = state.level
        this.streakDays = state.streakDays
        this.lastStudyDate = state.lastStudyDate
      }
      this.initialized = true
    },

    async addPoints(points) {
      this.points += points
      await this.updateLevel()
      await db.userState.update(1, {
        totalPoints: this.points,
        level: this.level
      })
    },

    async updateLevel() {
      // 每100积分升一级
      const newLevel = Math.floor(this.points / 100) + 1
      if (newLevel > this.level) {
        this.level = newLevel
      }
    },

    async updateStreak(studyDate) {
      const today = new Date().toDateString()
      const lastDate = this.lastStudyDate ? new Date(this.lastStudyDate).toDateString() : null

      if (lastDate === today) {
        // 今天已经学习了，不更新
        return
      }

      const yesterday = new Date(Date.now() - 86400000).toDateString()

      if (lastDate === yesterday) {
        // 连续学习
        this.streakDays++
      } else if (lastDate !== today) {
        // 断开了，重新开始
        this.streakDays = 1
      }

      this.lastStudyDate = studyDate
      await db.userState.update(1, {
        streakDays: this.streakDays,
        lastStudyDate: this.lastStudyDate
      })
    }
  }
})
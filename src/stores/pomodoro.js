import { defineStore } from 'pinia'
import db from '../db'
import { useUserStore } from './user'

export const usePomodoroStore = defineStore('pomodoro', {
  state: () => ({
    workDuration: 25, // 默认工作时长（分钟）
    breakDuration: 5, // 默认休息时长（分钟）
    isRunning: false,
    isBreak: false,
    timeLeft: 25 * 60, // 秒
    currentTask: '',
    currentCategoryId: null,
    pomodoros: [],
    todayCount: 0,
    timerMode: 'countdown', // 'countdown' 或 'forward'
    forwardTime: 0 // 正计时累积秒数
  }),

  getters: {
    formattedTime() {
      const minutes = Math.floor(this.timeLeft / 60)
      const seconds = this.timeLeft % 60
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    },

    formattedForwardTime() {
      const hours = Math.floor(this.forwardTime / 3600)
      const minutes = Math.floor((this.forwardTime % 3600) / 60)
      const seconds = this.forwardTime % 60
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    },

    progressPercent() {
      const totalSeconds = this.isBreak ? this.breakDuration * 60 : this.workDuration * 60
      return ((totalSeconds - this.timeLeft) / totalSeconds) * 100
    }
  },

  actions: {
    setWorkDuration(minutes) {
      this.workDuration = minutes
      if (!this.isRunning && !this.isBreak) {
        this.timeLeft = minutes * 60
      }
    },

    setBreakDuration(minutes) {
      this.breakDuration = minutes
      if (!this.isRunning && this.isBreak) {
        this.timeLeft = minutes * 60
      }
    },

    start() {
      this.isRunning = true
    },

    pause() {
      this.isRunning = false
    },

    reset() {
      this.isRunning = false
      this.isBreak = false
      this.timeLeft = this.workDuration * 60
    },

    tick() {
      if (this.timeLeft > 0) {
        this.timeLeft--
      } else {
        this.complete()
      }
    },

    async complete() {
      this.isRunning = false

      if (this.isBreak) {
        // 休息结束，开始工作
        this.isBreak = false
        this.timeLeft = this.workDuration * 60
      } else {
        // 工作结束，记录并开始休息
        const userStore = useUserStore()

        // 记录番茄钟
        await db.pomodoros.add({
          categoryId: this.currentCategoryId,
          task: this.currentTask,
          duration: this.workDuration,
          completedAt: new Date()
        })

        // 添加积分
        await userStore.addPoints(this.workDuration)

        // 更新今日计数
        this.todayCount++

        // 开始休息
        this.isBreak = true
        this.timeLeft = this.breakDuration * 60
      }
    },

    async loadPomodoros() {
      this.pomodoros = await db.pomodoros.orderBy('completedAt').reverse().toArray()

      // 计算今日番茄钟数量
      const today = new Date().toDateString()
      this.todayCount = this.pomodoros.filter(
        p => new Date(p.completedAt).toDateString() === today
      ).length
    },

    setTask(task, categoryId = null) {
      this.currentTask = task
      this.currentCategoryId = categoryId
    },

    async getTodayPomodoros() {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return this.pomodoros.filter(p => new Date(p.completedAt) >= today)
    },

    setTimerMode(mode) {
      this.timerMode = mode
      this.isRunning = false
      this.isBreak = false
      if (mode === 'forward') {
        this.forwardTime = 0
      } else {
        this.timeLeft = this.workDuration * 60
      }
    },

    forwardTick() {
      this.forwardTime++
    },

    async saveForwardSession() {
      const userStore = useUserStore()
      const minutes = Math.floor(this.forwardTime / 60)
      if (minutes > 0) {
        await userStore.addPoints(minutes)
        await db.pomodoros.add({
          categoryId: this.currentCategoryId,
          task: this.currentTask,
          duration: minutes,
          completedAt: new Date()
        })
        this.todayCount++
      }
      this.forwardTime = 0
      this.isRunning = false
    }
  }
})
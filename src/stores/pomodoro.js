import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
import { useUserStore } from './user'

export const usePomodoroStore = defineStore('pomodoro', {
  state: () => ({
    workDuration: 25,
    breakDuration: 5,
    isRunning: false,
    isBreak: false,
    timeLeft: 25 * 60,
    currentTask: '',
    currentCategoryId: null,
    pomodoros: [],
    todayCount: 0,
    timerMode: 'countdown',
    forwardTime: 0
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
    async _userId() {
      return (await supabase.auth.getUser()).data.user?.id
    },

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
        this.isBreak = false
        this.timeLeft = this.workDuration * 60
      } else {
        const userId = await this._userId()
        if (!userId) return

        const userStore = useUserStore()

        await supabase.from('pomodoros').insert({
          category_id: this.currentCategoryId,
          task: this.currentTask,
          duration: this.workDuration,
          completed_at: new Date().toISOString(),
          user_id: userId
        })

        await userStore.addPoints(this.workDuration)
        this.todayCount++

        this.isBreak = true
        this.timeLeft = this.breakDuration * 60
      }
    },

    async loadPomodoros() {
      const userId = await this._userId()
      if (!userId) return

      const { data } = await supabase
        .from('pomodoros')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false })

      this.pomodoros = data || []

      const today = new Date().toDateString()
      this.todayCount = this.pomodoros.filter(
        p => new Date(p.completed_at).toDateString() === today
      ).length
    },

    setTask(task, categoryId = null) {
      this.currentTask = task
      this.currentCategoryId = categoryId
    },

    async getTodayPomodoros() {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return this.pomodoros.filter(p => new Date(p.completed_at) >= today)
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
      const userId = await this._userId()
      if (!userId) return

      const userStore = useUserStore()
      const minutes = Math.floor(this.forwardTime / 60)
      if (minutes > 0) {
        await userStore.addPoints(minutes)
        await supabase.from('pomodoros').insert({
          category_id: this.currentCategoryId,
          task: this.currentTask,
          duration: minutes,
          completed_at: new Date().toISOString(),
          user_id: userId
        })
        this.todayCount++
      }
      this.forwardTime = 0
      this.isRunning = false
    }
  }
})

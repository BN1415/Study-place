import { defineStore } from 'pinia'
import db from '../db'
import { useUserStore } from './user'

export const useGoalStore = defineStore('goals', {
  state: () => ({
    goals: [],
    todos: [],
    checkIns: []
  }),

  getters: {
    dailyGoals() {
      return this.goals.filter(g => g.type === 'daily')
    },

    weeklyGoals() {
      return this.goals.filter(g => g.type === 'weekly')
    },

    todayCheckIns() {
      const today = new Date().toDateString()
      return this.checkIns.filter(c => new Date(c.date).toDateString() === today)
    },

    completedTodayGoals() {
      const todayGoalIds = this.dailyGoals.map(g => g.id)
      return this.todayCheckIns.filter(c => c.completed && todayGoalIds.includes(c.goalId))
    },

    pendingTodos() {
      return this.todos.filter(t => !t.completed).sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      })
    },

    completedTodos() {
      return this.todos.filter(t => t.completed)
    }
  },

  actions: {
    async loadGoals() {
      this.goals = await db.goals.toArray()
    },

    async addGoal(goal) {
      const id = await db.goals.add({
        title: goal.title,
        type: goal.type,
        target: goal.target || 1,
        unit: goal.unit || '次',
        createdAt: new Date()
      })
      await this.loadGoals()
      return id
    },

    async deleteGoal(id) {
      await db.goals.delete(id)
      await db.checkIns.where('goalId').equals(id).delete()
      await this.loadGoals()
    },

    async loadCheckIns() {
      this.checkIns = await db.checkIns.toArray()
    },

    async checkIn(goalId) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // 检查今天是否已经打卡
      const existing = await db.checkIns
        .where('goalId')
        .equals(goalId)
        .and(c => new Date(c.date).toDateString() === today.toDateString())
        .first()

      if (existing) {
        // 更新状态
        await db.checkIns.update(existing.id, { completed: true })
      } else {
        // 新增打卡记录
        await db.checkIns.add({
          goalId,
          date: today,
          completed: true
        })
      }

      // 添加积分
      const userStore = useUserStore()
      await userStore.addPoints(10)

      await this.loadCheckIns()
    },

    async uncheckIn(goalId) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const existing = await db.checkIns
        .where('goalId')
        .equals(goalId)
        .and(c => new Date(c.date).toDateString() === today.toDateString())
        .first()

      if (existing) {
        await db.checkIns.update(existing.id, { completed: false })
        await this.loadCheckIns()
      }
    },

    async loadTodos() {
      this.todos = await db.todos.orderBy('createdAt').reverse().toArray()
    },

    async addTodo(todo) {
      const id = await db.todos.add({
        title: todo.title,
        categoryId: todo.categoryId || null,
        priority: todo.priority || 'medium',
        completed: false,
        dueDate: todo.dueDate || null,
        createdAt: new Date()
      })
      await this.loadTodos()
      return id
    },

    async completeTodo(id) {
      await db.todos.update(id, { completed: true })
      const userStore = useUserStore()
      await userStore.addPoints(5)
      await this.loadTodos()
    },

    async uncompleteTodo(id) {
      await db.todos.update(id, { completed: false })
      await this.loadTodos()
    },

    async deleteTodo(id) {
      await db.todos.delete(id)
      await this.loadTodos()
    },

    async getCheckInHistory(goalId, days = 30) {
      const end = new Date()
      const start = new Date(end.getTime() - days * 86400000)
      return await db.checkIns
        .where('goalId')
        .equals(goalId)
        .and(c => new Date(c.date) >= start)
        .toArray()
    }
  }
})
import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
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
      return this.todayCheckIns.filter(c => c.completed && todayGoalIds.includes(c.goal_id))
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
    async _userId() {
      return (await supabase.auth.getUser()).data.user?.id
    },

    async loadGoals() {
      const userId = await this._userId()
      if (!userId) return
      const { data } = await supabase.from('goals').select('*').eq('user_id', userId)
      this.goals = data || []
    },

    async addGoal(goal) {
      const userId = await this._userId()
      if (!userId) return
      const { data } = await supabase
        .from('goals')
        .insert({
          title: goal.title,
          type: goal.type,
          target: goal.target || 1,
          unit: goal.unit || '次',
          user_id: userId
        })
        .select()
        .single()
      await this.loadGoals()
      return data?.id
    },

    async deleteGoal(id) {
      await supabase.from('check_ins').delete().eq('goal_id', id)
      await supabase.from('goals').delete().eq('id', id)
      await this.loadGoals()
    },

    async loadCheckIns() {
      const userId = await this._userId()
      if (!userId) return
      const { data } = await supabase.from('check_ins').select('*').eq('user_id', userId)
      this.checkIns = data || []
    },

    async checkIn(goalId) {
      const userId = await this._userId()
      if (!userId) return

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: existing } = await supabase
        .from('check_ins')
        .select('*')
        .eq('goal_id', goalId)
        .eq('user_id', userId)
        .gte('date', today.toISOString())
        .lte('date', new Date(today.getTime() + 86400000).toISOString())
        .maybeSingle()

      if (existing) {
        await supabase.from('check_ins').update({ completed: true }).eq('id', existing.id)
      } else {
        await supabase.from('check_ins').insert({
          goal_id: goalId,
          date: today.toISOString(),
          completed: true,
          user_id: userId
        })
      }

      const userStore = useUserStore()
      await userStore.addPoints(10)
      await this.loadCheckIns()
    },

    async uncheckIn(goalId) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const userId = await this._userId()
      if (!userId) return

      const { data: existing } = await supabase
        .from('check_ins')
        .select('*')
        .eq('goal_id', goalId)
        .eq('user_id', userId)
        .gte('date', today.toISOString())
        .lte('date', new Date(today.getTime() + 86400000).toISOString())
        .maybeSingle()

      if (existing) {
        await supabase.from('check_ins').update({ completed: false }).eq('id', existing.id)
        await this.loadCheckIns()
      }
    },

    async loadTodos() {
      const userId = await this._userId()
      if (!userId) return
      const { data } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      this.todos = data || []
    },

    async addTodo(todo) {
      const userId = await this._userId()
      if (!userId) return
      await supabase.from('todos').insert({
        title: todo.title,
        category_id: todo.categoryId || null,
        priority: todo.priority || 'medium',
        completed: false,
        due_date: todo.dueDate || null,
        user_id: userId
      })
      await this.loadTodos()
    },

    async completeTodo(id) {
      await supabase.from('todos').update({ completed: true }).eq('id', id)
      const userStore = useUserStore()
      await userStore.addPoints(5)
      await this.loadTodos()
    },

    async uncompleteTodo(id) {
      await supabase.from('todos').update({ completed: false }).eq('id', id)
      await this.loadTodos()
    },

    async deleteTodo(id) {
      await supabase.from('todos').delete().eq('id', id)
      await this.loadTodos()
    },

    async getCheckInHistory(goalId, days = 30) {
      const userId = await this._userId()
      if (!userId) return []
      const end = new Date()
      const start = new Date(end.getTime() - days * 86400000)
      const { data } = await supabase
        .from('check_ins')
        .select('*')
        .eq('goal_id', goalId)
        .eq('user_id', userId)
        .gte('date', start.toISOString())
      return data || []
    }
  }
})

import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
import { useUserStore } from './user'

export const useRecordStore = defineStore('records', {
  state: () => ({
    records: [],
    categories: []
  }),

  getters: {
    parentCategories() {
      return this.categories.filter(c => !c.parent_id)
    },

    getSubCategories: (state) => (parentId) => {
      return state.categories.filter(c => c.parent_id === parentId)
    },

    todayRecords() {
      const today = new Date().toDateString()
      return this.records.filter(r => new Date(r.date).toDateString() === today)
    },

    todayTotalDuration() {
      return this.todayRecords.reduce((sum, r) => sum + r.duration, 0)
    },

    categoryStats() {
      const stats = {}
      this.records.forEach(record => {
        const cat = this.categories.find(c => c.id === record.category_id)
        if (cat) {
          stats[cat.id] = stats[cat.id] || { name: cat.name, color: cat.color, duration: 0 }
          stats[cat.id].duration += record.duration
        }
      })
      return Object.values(stats)
    }
  },

  actions: {
    _userId() {
      return supabase.auth.getUser().then(({ data }) => data.user?.id)
    },

    async loadCategories() {
      const userId = await this._userId()
      if (!userId) return

      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('id')
      this.categories = data || []

      if (this.categories.length === 0) {
        await this.initDefaultCategories()
      }
    },

    async initDefaultCategories() {
      const userId = await this._userId()
      if (!userId) return

      const parents = [
        { name: '英语', color: '#3b82f6', parent_id: null, user_id: userId },
        { name: '数学', color: '#10b981', parent_id: null, user_id: userId },
        { name: '编程', color: '#f59e0b', parent_id: null, user_id: userId },
        { name: '阅读', color: '#8b5cf6', parent_id: null, user_id: userId }
      ]
      const { data: insertedParents } = await supabase
        .from('categories')
        .insert(parents)
        .select()

      const engCat = insertedParents.find(c => c.name === '英语')
      const mathCat = insertedParents.find(c => c.name === '数学')
      const progCat = insertedParents.find(c => c.name === '编程')

      const subs = [
        { name: '背单词', color: '#3b82f6', parent_id: engCat.id, user_id: userId },
        { name: '听力', color: '#3b82f6', parent_id: engCat.id, user_id: userId },
        { name: '做题', color: '#10b981', parent_id: mathCat.id, user_id: userId },
        { name: '复习', color: '#10b981', parent_id: mathCat.id, user_id: userId },
        { name: '写代码', color: '#f59e0b', parent_id: progCat.id, user_id: userId },
        { name: '看教程', color: '#f59e0b', parent_id: progCat.id, user_id: userId }
      ]
      await supabase.from('categories').insert(subs)

      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('id')
      this.categories = data || []
    },

    async addCategory(category) {
      const userId = await this._userId()
      if (!userId) return

      const { data } = await supabase
        .from('categories')
        .insert({ ...category, user_id: userId })
        .select()
        .single()
      await this.loadCategories()
      return data?.id
    },

    async deleteCategory(id) {
      await supabase.from('categories').delete().eq('id', id)
      await this.loadCategories()
    },

    async loadRecords(dateRange = null) {
      const userId = await this._userId()
      if (!userId) return

      let query = supabase
        .from('records')
        .select('*')
        .eq('user_id', userId)

      if (dateRange) {
        query = query.gte('date', dateRange.start).lte('date', dateRange.end)
      } else {
        query = query.order('date', { ascending: false })
      }

      const { data } = await query
      this.records = data || []
    },

    async addRecord(record) {
      const userId = await this._userId()
      if (!userId) return

      const { data } = await supabase
        .from('records')
        .insert({
          category_id: record.categoryId,
          sub_category_id: record.subCategoryId,
          description: record.description,
          duration: record.duration,
          date: record.date || new Date(),
          user_id: userId
        })
        .select()
        .single()

      const userStore = useUserStore()
      await userStore.addPoints(record.duration)
      await userStore.updateStreak(new Date())

      await this.loadRecords()
      return data?.id
    },

    async deleteRecord(id) {
      await supabase.from('records').delete().eq('id', id)
      await this.loadRecords()
    },

    async getRecordsByCategory(categoryId) {
      return this.records.filter(r => r.category_id === categoryId)
    },

    async getStatsByDateRange(start, end) {
      const userId = await this._userId()
      if (!userId) return

      const { data: records } = await supabase
        .from('records')
        .select('*')
        .eq('user_id', userId)
        .gte('date', start)
        .lte('date', end)

      const stats = {}
      ;(records || []).forEach(record => {
        const cat = this.categories.find(c => c.id === record.category_id)
        if (cat) {
          stats[cat.id] = stats[cat.id] || { name: cat.name, color: cat.color, duration: 0, count: 0 }
          stats[cat.id].duration += record.duration
          stats[cat.id].count++
        }
      })
      return Object.values(stats)
    }
  }
})

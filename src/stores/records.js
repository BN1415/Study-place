import { defineStore } from 'pinia'
import db from '../db'
import { useUserStore } from './user'

export const useRecordStore = defineStore('records', {
  state: () => ({
    records: [],
    categories: []
  }),

  getters: {
    parentCategories() {
      return this.categories.filter(c => !c.parentId)
    },

    getSubCategories: (state) => (parentId) => {
      return state.categories.filter(c => c.parentId === parentId)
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
        const cat = this.categories.find(c => c.id === record.categoryId)
        if (cat) {
          stats[cat.id] = stats[cat.id] || { name: cat.name, color: cat.color, duration: 0 }
          stats[cat.id].duration += record.duration
        }
      })
      return Object.values(stats)
    }
  },

  actions: {
    async loadCategories() {
      this.categories = await db.categories.toArray()
      // 如果没有分类，添加一些默认分类
      if (this.categories.length === 0) {
        await this.initDefaultCategories()
      }
    },

    async initDefaultCategories() {
      const defaultCategories = [
        { id: 1, name: '英语', color: '#3b82f6', parentId: null },
        { id: 2, name: '数学', color: '#10b981', parentId: null },
        { id: 3, name: '编程', color: '#f59e0b', parentId: null },
        { id: 4, name: '阅读', color: '#8b5cf6', parentId: null },
        { id: 5, name: '背单词', color: '#3b82f6', parentId: 1 },
        { id: 6, name: '听力', color: '#3b82f6', parentId: 1 },
        { id: 7, name: '做题', color: '#10b981', parentId: 2 },
        { id: 8, name: '复习', color: '#10b981', parentId: 2 },
        { id: 9, name: '写代码', color: '#f59e0b', parentId: 3 },
        { id: 10, name: '看教程', color: '#f59e0b', parentId: 3 }
      ]
      await db.categories.bulkAdd(defaultCategories)
      this.categories = await db.categories.toArray()
    },

    async addCategory(category) {
      const id = await db.categories.add(category)
      await this.loadCategories()
      return id
    },

    async deleteCategory(id) {
      await db.categories.delete(id)
      await this.loadCategories()
    },

    async loadRecords(dateRange = null) {
      if (dateRange) {
        const { start, end } = dateRange
        this.records = await db.records
          .where('date')
          .between(start, end)
          .toArray()
      } else {
        this.records = await db.records.orderBy('date').reverse().toArray()
      }
    },

    async addRecord(record) {
      const id = await db.records.add({
        categoryId: record.categoryId,
        subCategoryId: record.subCategoryId,
        description: record.description,
        duration: record.duration,
        date: record.date || new Date()
      })

      // 添加积分：每分钟学习获得1积分
      const userStore = useUserStore()
      await userStore.addPoints(record.duration)
      await userStore.updateStreak(new Date())

      await this.loadRecords()
      return id
    },

    async deleteRecord(id) {
      await db.records.delete(id)
      await this.loadRecords()
    },

    async getRecordsByCategory(categoryId) {
      return this.records.filter(r => r.categoryId === categoryId)
    },

    async getStatsByDateRange(start, end) {
      const records = await db.records
        .where('date')
        .between(start, end)
        .toArray()

      const stats = {}
      records.forEach(record => {
        const cat = this.categories.find(c => c.id === record.categoryId)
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
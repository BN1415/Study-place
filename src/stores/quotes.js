import { defineStore } from 'pinia'
import db from '../db'

export const useQuoteStore = defineStore('quotes', {
  state: () => ({
    quotes: [],
    currentQuote: null
  }),

  actions: {
    async loadQuotes() {
      this.quotes = await db.quotes.orderBy('createdAt').reverse().toArray()
    },

    async addQuote(quote) {
      const id = await db.quotes.add({
        content: quote.content,
        author: quote.author || '未知',
        createdAt: new Date()
      })
      await this.loadQuotes()
      return id
    },

    async updateQuote(id, quote) {
      await db.quotes.update(id, quote)
      await this.loadQuotes()
    },

    async deleteQuote(id) {
      await db.quotes.delete(id)
      await this.loadQuotes()
    },

    async getRandomQuote() {
      if (this.quotes.length === 0) {
        await this.loadQuotes()
      }
      if (this.quotes.length === 0) {
        this.currentQuote = { content: '开始你的学习之旅吧！', author: '系统' }
        return this.currentQuote
      }
      const randomIndex = Math.floor(Math.random() * this.quotes.length)
      this.currentQuote = this.quotes[randomIndex]
      return this.currentQuote
    }
  }
})
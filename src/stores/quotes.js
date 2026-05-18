import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const useQuoteStore = defineStore('quotes', {
  state: () => ({
    quotes: [],
    currentQuote: null
  }),

  actions: {
    async loadQuotes() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('quotes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      this.quotes = data || []
    },

    async addQuote(quote) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('quotes')
        .insert({
          content: quote.content,
          author: quote.author || '未知',
          user_id: user.id
        })
        .select()
        .single()
      await this.loadQuotes()
      return data?.id
    },

    async updateQuote(id, quote) {
      await supabase.from('quotes').update(quote).eq('id', id)
      await this.loadQuotes()
    },

    async deleteQuote(id) {
      await supabase.from('quotes').delete().eq('id', id)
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

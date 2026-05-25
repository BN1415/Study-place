<script setup>
import { ref } from 'vue'
import { useQuoteStore } from '../stores/quotes'

const quoteStore = useQuoteStore()

const showForm = ref(false)
const newQuote = ref({
  content: '',
  author: ''
})

async function addQuote() {
  if (!newQuote.value.content) {
    alert('请输入语录内容')
    return
  }
  await quoteStore.addQuote(newQuote.value)
  newQuote.value = { content: '', author: '' }
  showForm.value = false
}

async function deleteQuote(id) {
  if (confirm('确定删除这条语录吗？')) {
    await quoteStore.deleteQuote(id)
  }
}

async function refreshQuote() {
  await quoteStore.getRandomQuote()
}
</script>

<template>
  <div class="space-y-4">
    <!-- 当前语录展示 -->
    <div class="card-glow p-6 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -translate-y-8 translate-x-8"></div>
      <div class="flex items-center justify-between mb-4 relative">
        <h2 class="text-lg font-semibold text-gray-200">今日语录</h2>
        <button
          @click="refreshQuote"
          class="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors duration-150"
        >
          换一条
        </button>
      </div>
      <div class="rounded-lg p-4 relative" style="background: rgba(255,255,255,0.03);">
        <p class="text-gray-300 text-lg italic mb-2">"{{ quoteStore.currentQuote?.content || '加载中...' }}"</p>
        <p class="text-sm text-gray-500">—— {{ quoteStore.currentQuote?.author || '未知' }}</p>
      </div>
    </div>

    <!-- 语录管理 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-200">语录库</h2>
        <button
          @click="showForm = !showForm"
          class="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          {{ showForm ? '取消' : '+ 添加语录' }}
        </button>
      </div>

      <!-- 添加语录表单 -->
      <div v-if="showForm" class="rounded-lg p-3 mb-4 space-y-3 border border-white/5" style="background: rgba(255,255,255,0.03);">
        <textarea
          v-model="newQuote.content"
          class="input-field"
          rows="3"
          placeholder="输入励志语录..."
        ></textarea>
        <input
          v-model="newQuote.author"
          type="text"
          class="input-field"
          placeholder="来源/作者（可选）"
        />
        <button
          @click="addQuote"
          class="w-full bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30 border border-green-500/30"
        >
          保存语录
        </button>
      </div>

      <div v-if="quoteStore.quotes.length === 0" class="text-center text-gray-500 py-8">
        还没有语录，添加一些激励自己的话吧！
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="quote in quoteStore.quotes"
          :key="quote.id"
          class="rounded-lg p-3 border border-white/5"
          style="background: rgba(255,255,255,0.03);"
        >
          <p class="text-gray-300 mb-1">"{{ quote.content }}"</p>
          <div class="flex items-center justify-between">
            <p class="text-sm text-gray-500">—— {{ quote.author }}</p>
            <button
              @click="deleteQuote(quote.id)"
              class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐语录 -->
    <div class="card-glow p-4">
      <h3 class="font-semibold text-gray-200 mb-2">推荐语录</h3>
      <p class="text-sm text-gray-500 mb-3">点击可快速添加到语录库</p>
      <div class="space-y-2">
        <button
          v-for="quote in [
            { content: '书山有路勤为径，学海无涯苦作舟', author: '韩愈' },
            { content: '天才是百分之一的灵感加百分之九十九的汗水', author: '爱迪生' },
            { content: '业精于勤，荒于嬉', author: '韩愈' },
            { content: '学习如逆水行舟，不进则退', author: '古语' },
            { content: '千里之行，始于足下', author: '老子' },
            { content: '失败是成功之母', author: '古语' },
            { content: '锲而不舍，金石可镂', author: '荀子' },
            { content: '宝剑锋从磨砺出，梅花香自苦寒来', author: '古语' }
          ]"
          :key="quote.content"
          @click="quoteStore.addQuote(quote)"
          class="w-full text-left rounded-lg p-2 text-sm text-gray-400 hover:text-gray-200 transition-colors border border-white/5 hover:border-white/10"
          style="background: rgba(255,255,255,0.02);"
        >
          "{{ quote.content }}" —— {{ quote.author }}
        </button>
      </div>
    </div>
  </div>
</template>

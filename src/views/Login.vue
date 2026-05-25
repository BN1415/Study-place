<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isSignUp = ref(false)
const loading = ref(false)
const error = ref('')
const message = ref('')

onMounted(async () => {
  await authStore.init()
  if (authStore.isLoggedIn) {
    router.replace('/')
  }
})

async function handleSubmit() {
  if (!email.value || !password.value) {
    error.value = '请填写邮箱和密码'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少6位'
    return
  }

  loading.value = true
  error.value = ''
  message.value = ''

  try {
    if (isSignUp.value) {
      const { data, error: signUpError } = await authStore.signUp(email.value, password.value)
      if (signUpError) {
        error.value = signUpError.message
      } else if (data.user && !data.session) {
        message.value = '已发送确认邮件，请检查邮箱后登录'
        isSignUp.value = false
      } else {
        router.replace('/')
      }
    } else {
      const { error: signInError } = await authStore.signIn(email.value, password.value)
      if (signInError) {
        error.value = signInError.message === 'Invalid login credentials'
          ? '邮箱或密码错误'
          : signInError.message
      } else {
        router.replace('/')
      }
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4 relative overflow-hidden">
    <!-- 背景装饰 -->
    <div class="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl"></div>
    <div class="absolute bottom-1/4 right-1/4 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl"></div>

    <div class="card-glow w-full max-w-md p-8 relative">
      <div class="text-center mb-8">
        <div class="text-4xl mb-3">📚</div>
        <h1 class="text-2xl font-bold text-white">Study Place</h1>
        <p class="text-gray-400 mt-1 text-sm">{{ isSignUp ? '创建账号开始记录学习' : '登录以同步学习数据' }}</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1.5">邮箱</label>
          <input
            v-model="email"
            type="email"
            placeholder="name@example.com"
            class="input-field w-full"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1.5">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="至少6位"
            class="input-field w-full"
          />
        </div>

        <div v-if="error" class="text-red-400 text-sm p-3 rounded-lg border border-red-500/20" style="background: rgba(239,68,68,0.1);">
          {{ error }}
        </div>
        <div v-if="message" class="text-primary-400 text-sm p-3 rounded-lg border border-primary-500/20" style="background: rgba(59,130,246,0.1);">
          {{ message }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="btn-primary w-full py-3 text-base"
        >
          {{ loading ? '处理中...' : (isSignUp ? '注册' : '登录') }}
        </button>
      </form>

      <p class="text-center text-sm text-gray-400 mt-6">
        {{ isSignUp ? '已有账号？' : '没有账号？' }}
        <button
          @click="isSignUp = !isSignUp; error = ''; message = ''"
          class="text-primary-400 hover:text-primary-300 transition-colors"
        >
          {{ isSignUp ? '去登录' : '去注册' }}
        </button>
      </p>
    </div>
  </div>
</template>

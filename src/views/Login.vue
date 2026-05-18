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
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div class="card w-full max-w-md p-8">
      <div class="text-center mb-6">
        <h1 class="text-2xl font-bold text-gray-800">Study Place</h1>
        <p class="text-gray-500 mt-1">{{ isSignUp ? '创建账号开始记录学习' : '登录以同步学习数据' }}</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
          <input
            v-model="email"
            type="email"
            placeholder="name@example.com"
            class="input-field w-full"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="至少6位"
            class="input-field w-full"
          />
        </div>

        <div v-if="error" class="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
          {{ error }}
        </div>
        <div v-if="message" class="text-blue-500 text-sm bg-blue-50 p-3 rounded-lg">
          {{ message }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="btn-primary w-full"
        >
          {{ loading ? '处理中...' : (isSignUp ? '注册' : '登录') }}
        </button>
      </form>

      <p class="text-center text-sm text-gray-500 mt-4">
        {{ isSignUp ? '已有账号？' : '没有账号？' }}
        <button
          @click="isSignUp = !isSignUp; error = ''; message = ''"
          class="text-blue-500 hover:underline"
        >
          {{ isSignUp ? '去登录' : '去注册' }}
        </button>
      </p>
    </div>
  </div>
</template>

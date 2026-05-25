<script setup>
import { ref, computed } from 'vue'
import { useGoalStore } from '../stores/goals'
import { useRecordStore } from '../stores/records'

const goalStore = useGoalStore()
const recordStore = useRecordStore()

const showGoalForm = ref(false)
const showTodoForm = ref(false)
const newGoal = ref({
  title: '',
  type: 'daily',
  target: 1,
  unit: '次'
})
const newTodo = ref({
  title: '',
  categoryId: null,
  priority: 'medium',
  dueDate: null
})

const today = new Date()
today.setHours(0, 0, 0, 0)

const recentDates = computed(() => {
  const dates = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    dates.push(d)
  }
  return dates
})

function isCheckedIn(goalId, date) {
  const dateStr = date.toDateString()
  return goalStore.checkIns.some(
    c => c.goal_id === goalId && new Date(c.date).toDateString() === dateStr && c.completed
  )
}

function isTodayChecked(goalId) {
  return isCheckedIn(goalId, today)
}

async function toggleCheckIn(goalId) {
  if (isTodayChecked(goalId)) {
    await goalStore.uncheckIn(goalId)
  } else {
    await goalStore.checkIn(goalId)
  }
}

async function addGoal() {
  if (!newGoal.value.title) {
    alert('请输入目标名称')
    return
  }
  await goalStore.addGoal(newGoal.value)
  newGoal.value = { title: '', type: 'daily', target: 1, unit: '次' }
  showGoalForm.value = false
}

async function deleteGoal(id) {
  if (confirm('确定删除这个目标吗？')) {
    await goalStore.deleteGoal(id)
  }
}

async function addTodo() {
  if (!newTodo.value.title) {
    alert('请输入待办内容')
    return
  }
  await goalStore.addTodo(newTodo.value)
  newTodo.value = { title: '', categoryId: null, priority: 'medium', dueDate: null }
  showTodoForm.value = false
}

async function toggleTodo(id) {
  const todo = goalStore.todos.find(t => t.id === id)
  if (todo.completed) {
    await goalStore.uncompleteTodo(id)
  } else {
    await goalStore.completeTodo(id)
  }
}

async function deleteTodo(id) {
  if (confirm('确定删除这个待办吗？')) {
    await goalStore.deleteTodo(id)
  }
}

function formatDateCell(date) {
  return date.getDate()
}

function checkInRate(goalId) {
  const goal = goalStore.goals.find(g => g.id === goalId)
  if (!goal) return 0

  const days = goal.type === 'daily' ? 30 : 4
  let checked = 0
  for (let i = 0; i < days; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    if (isCheckedIn(goalId, d)) checked++
  }
  return Math.round((checked / days) * 100)
}
</script>

<template>
  <div class="space-y-4">
    <!-- 目标打卡区 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-200">目标打卡</h2>
        <button
          @click="showGoalForm = !showGoalForm"
          class="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          {{ showGoalForm ? '取消' : '+ 新目标' }}
        </button>
      </div>

      <!-- 添加目标表单 -->
      <div v-if="showGoalForm" class="rounded-lg p-3 mb-4 space-y-3 border border-white/5" style="background: rgba(255,255,255,0.03);">
        <input
          v-model="newGoal.title"
          type="text"
          class="input-field"
          placeholder="目标名称，如：每天背单词"
        />
        <div class="flex gap-2">
          <select v-model="newGoal.type" class="input-field flex-1">
            <option value="daily">每日目标</option>
            <option value="weekly">每周目标</option>
          </select>
          <input
            v-model.number="newGoal.target"
            type="number"
            min="1"
            class="input-field w-20"
            placeholder="次数"
          />
          <input
            v-model="newGoal.unit"
            type="text"
            class="input-field w-20"
            placeholder="单位"
          />
        </div>
        <button
          @click="addGoal"
          class="w-full bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30 border border-green-500/30"
        >
          保存目标
        </button>
      </div>

      <div v-if="goalStore.goals.length === 0" class="text-center text-gray-500 py-4">
        还没有目标，添加一个吧
      </div>

      <div v-else class="space-y-4">
        <!-- 每日目标 -->
        <div v-if="goalStore.dailyGoals.length > 0">
          <h3 class="text-sm text-gray-400 mb-2">每日目标</h3>
          <div class="space-y-3">
            <div
              v-for="goal in goalStore.dailyGoals"
              :key="goal.id"
              class="rounded-lg p-3 border border-white/5"
              style="background: rgba(255,255,255,0.03);"
            >
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                  <button
                    @click="toggleCheckIn(goal.id)"
                    :class="[
                      'w-6 h-6 rounded-full flex items-center justify-center text-sm transition-all',
                      isTodayChecked(goal.id)
                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/25'
                        : 'border border-white/20 text-gray-500 hover:border-green-500/50'
                    ]"
                  >
                    {{ isTodayChecked(goal.id) ? '✓' : '' }}
                  </button>
                  <span class="text-gray-200">{{ goal.title }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-500">{{ checkInRate(goal.id) }}%</span>
                  <button
                    @click="deleteGoal(goal.id)"
                    class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>

              <!-- 打卡日历 -->
              <div class="grid grid-cols-10 gap-1">
                <div
                  v-for="date in recentDates.slice(0, 10)"
                  :key="date.toISOString()"
                  :class="[
                    'h-6 rounded text-xs flex items-center justify-center',
                    isCheckedIn(goal.id, date)
                      ? 'bg-green-500/80 text-white'
                      : 'bg-white/5 text-gray-600'
                  ]"
                >
                  {{ formatDateCell(date) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 每周目标 -->
        <div v-if="goalStore.weeklyGoals.length > 0">
          <h3 class="text-sm text-gray-400 mb-2">每周目标</h3>
          <div class="space-y-2">
            <div
              v-for="goal in goalStore.weeklyGoals"
              :key="goal.id"
              class="flex items-center justify-between rounded-lg p-3 border border-white/5"
              style="background: rgba(255,255,255,0.03);"
            >
              <div class="flex items-center gap-2">
                <button
                  @click="toggleCheckIn(goal.id)"
                  :class="[
                    'w-6 h-6 rounded-full flex items-center justify-center text-sm transition-all',
                    isTodayChecked(goal.id)
                      ? 'bg-green-500 text-white shadow-lg shadow-green-500/25'
                      : 'border border-white/20 text-gray-500 hover:border-green-500/50'
                  ]"
                >
                  {{ isTodayChecked(goal.id) ? '✓' : '' }}
                </button>
                <span class="text-gray-200">{{ goal.title }}</span>
              </div>
              <button
                @click="deleteGoal(goal.id)"
                class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 待办事项区 -->
    <div class="card-glow p-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-gray-200">待办事项</h2>
        <button
          @click="showTodoForm = !showTodoForm"
          class="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          {{ showTodoForm ? '取消' : '+ 新待办' }}
        </button>
      </div>

      <!-- 添加待办表单 -->
      <div v-if="showTodoForm" class="rounded-lg p-3 mb-4 space-y-3 border border-white/5" style="background: rgba(255,255,255,0.03);">
        <input
          v-model="newTodo.title"
          type="text"
          class="input-field"
          placeholder="待办内容"
        />
        <div class="flex gap-2">
          <select v-model="newTodo.categoryId" class="input-field flex-1">
            <option :value="null">无分类</option>
            <option
              v-for="cat in recordStore.parentCategories"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.name }}
            </option>
          </select>
          <select v-model="newTodo.priority" class="input-field flex-1">
            <option value="high">高优先</option>
            <option value="medium">中优先</option>
            <option value="low">低优先</option>
          </select>
        </div>
        <button
          @click="addTodo"
          class="w-full bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30 border border-green-500/30"
        >
          保存待办
        </button>
      </div>

      <div v-if="goalStore.todos.length === 0" class="text-center text-gray-500 py-4">
        还没有待办事项
      </div>

      <div v-else>
        <!-- 待完成 -->
        <div v-if="goalStore.pendingTodos.length > 0" class="space-y-2 mb-4">
          <h3 class="text-sm text-gray-400">待完成</h3>
          <div
            v-for="todo in goalStore.pendingTodos"
            :key="todo.id"
            class="flex items-center justify-between rounded-lg p-2 border border-white/5"
            style="background: rgba(255,255,255,0.03);"
          >
            <div class="flex items-center gap-2">
              <button
                @click="toggleTodo(todo.id)"
                class="w-5 h-5 rounded border-2 border-white/20 hover:border-green-500/50 transition-colors"
              ></button>
              <span
                :class="[
                  'text-sm',
                  todo.priority === 'high' ? 'text-red-400 font-medium' : 'text-gray-300'
                ]"
              >
                {{ todo.title }}
              </span>
              <span
                v-if="todo.category_id"
                class="text-xs px-1.5 py-0.5 rounded bg-white/5 text-gray-400"
              >
                {{ recordStore.categories.find(c => c.id === todo.category_id)?.name }}
              </span>
            </div>
            <button
              @click="deleteTodo(todo.id)"
              class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
            >
              删除
            </button>
          </div>
        </div>

        <!-- 已完成 -->
        <div v-if="goalStore.completedTodos.length > 0">
          <h3 class="text-sm text-gray-400 mb-2">已完成</h3>
          <div
            v-for="todo in goalStore.completedTodos.slice(0, 5)"
            :key="todo.id"
            class="flex items-center justify-between rounded-lg p-2 mb-1 border border-green-500/10"
            style="background: rgba(16,185,129,0.05);"
          >
            <div class="flex items-center gap-2">
              <button
                @click="toggleTodo(todo.id)"
                class="w-5 h-5 rounded bg-green-500/20 text-green-400 text-xs flex items-center justify-center border border-green-500/30"
              >
                ✓
              </button>
              <span class="text-sm text-gray-400 line-through">{{ todo.title }}</span>
            </div>
            <button
              @click="deleteTodo(todo.id)"
              class="text-red-400/60 hover:text-red-400 text-sm transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRecordStore } from '../stores/records'

const recordStore = useRecordStore()

const showForm = ref(false)
const selectedDate = ref(new Date())
const newRecord = ref({
  categoryId: null,
  subCategoryId: null,
  description: '',
  duration: 30
})

const selectedParentCategory = computed(() => {
  return recordStore.categories.find(c => c.id === newRecord.value.categoryId)
})

const subCategories = computed(() => {
  if (!newRecord.value.categoryId) return []
  return recordStore.getSubCategories(newRecord.value.categoryId)
})

const filteredRecords = computed(() => {
  const dateStr = selectedDate.value.toDateString()
  return recordStore.records.filter(r => new Date(r.date).toDateString() === dateStr)
})

const totalDuration = computed(() => {
  return filteredRecords.value.reduce((sum, r) => sum + r.duration, 0)
})

function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}小时${m}分钟` : `${m}分钟`
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function changeDate(days) {
  const d = new Date(selectedDate.value)
  d.setDate(d.getDate() + days)
  selectedDate.value = d
}

function selectCategory(catId) {
  newRecord.value.categoryId = catId
  newRecord.value.subCategoryId = null
}

async function submitRecord() {
  if (!newRecord.value.categoryId || !newRecord.value.description) {
    alert('请填写完整信息')
    return
  }

  await recordStore.addRecord({
    categoryId: newRecord.value.categoryId,
    subCategoryId: newRecord.value.subCategoryId,
    description: newRecord.value.description,
    duration: newRecord.value.duration,
    date: selectedDate.value
  })

  // 重置表单
  newRecord.value = {
    categoryId: null,
    subCategoryId: null,
    description: '',
    duration: 30
  }
  showForm.value = false
}

async function deleteRecord(id) {
  if (confirm('确定删除这条记录吗？')) {
    await recordStore.deleteRecord(id)
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 日期选择 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div class="flex items-center justify-between">
        <button
          @click="changeDate(-1)"
          class="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          ← 前一天
        </button>
        <div class="text-center">
          <h2 class="text-lg font-semibold text-gray-700">
            {{ formatDate(selectedDate) }}
          </h2>
          <p class="text-sm text-gray-400">
            共 {{ filteredRecords.length }} 条记录，总时长 {{ formatDuration(totalDuration) }}
          </p>
        </div>
        <button
          @click="changeDate(1)"
          class="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          后一天 →
        </button>
      </div>
      <div class="flex justify-center mt-2">
        <button
          @click="selectedDate = new Date()"
          class="text-sm text-primary-500 hover:text-primary-600"
        >
          回到今天
        </button>
      </div>
    </div>

    <!-- 添加记录按钮 -->
    <button
      @click="showForm = !showForm"
      class="w-full bg-primary-500 text-white py-3 rounded-xl font-medium hover:bg-primary-600 transition-colors"
    >
      {{ showForm ? '取消' : '+ 添加学习记录' }}
    </button>

    <!-- 添加记录表单 -->
    <div v-if="showForm" class="bg-white rounded-xl shadow-md p-4 border border-gray-100 space-y-4">
      <h3 class="font-semibold text-gray-700">添加学习记录</h3>

      <!-- 分类选择 -->
      <div>
        <label class="block text-sm text-gray-500 mb-2">选择大类</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="cat in recordStore.parentCategories"
            :key="cat.id"
            @click="selectCategory(cat.id)"
            :class="[
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              newRecord.categoryId === cat.id
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            ]"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <!-- 小类选择 -->
      <div v-if="subCategories.length > 0">
        <label class="block text-sm text-gray-500 mb-2">选择小类（可选）</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="sub in subCategories"
            :key="sub.id"
            @click="newRecord.subCategoryId = sub.id"
            :class="[
              'px-3 py-1 rounded-lg text-sm transition-colors',
              newRecord.subCategoryId === sub.id
                ? 'bg-primary-100 text-primary-600 border border-primary-300'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            ]"
          >
            {{ sub.name }}
          </button>
        </div>
      </div>

      <!-- 内容描述 -->
      <div>
        <label class="block text-sm text-gray-500 mb-2">具体内容</label>
        <input
          v-model="newRecord.description"
          type="text"
          class="input-field"
          placeholder="例如：背诵50个单词"
        />
      </div>

      <!-- 时长 -->
      <div>
        <label class="block text-sm text-gray-500 mb-2">时长（分钟）</label>
        <div class="flex items-center gap-2">
          <input
            v-model.number="newRecord.duration"
            type="number"
            min="1"
            class="input-field w-32"
          />
          <div class="flex flex-wrap gap-1">
            <button
              v-for="d in [15, 30, 45, 60, 90]"
              :key="d"
              @click="newRecord.duration = d"
              :class="[
                'px-2 py-1 rounded text-xs',
                newRecord.duration === d
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              ]"
            >
              {{ d }}分钟
            </button>
          </div>
        </div>
      </div>

      <!-- 提交按钮 -->
      <button
        @click="submitRecord"
        class="w-full bg-green-500 text-white py-2 rounded-lg font-medium hover:bg-green-600"
      >
        保存记录
      </button>
    </div>

    <!-- 记录列表 -->
    <div class="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <h3 class="font-semibold text-gray-700 mb-3">学习记录</h3>

      <div v-if="filteredRecords.length === 0" class="text-center text-gray-400 py-8">
        这一天还没有学习记录
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="record in filteredRecords"
          :key="record.id"
          class="flex items-center justify-between bg-gray-50 rounded-lg p-3"
        >
          <div class="flex-1">
            <div class="flex items-center gap-2">
              <span
                class="px-2 py-0.5 rounded text-xs font-medium"
                :style="{ backgroundColor: recordStore.categories.find(c => c.id === record.categoryId)?.color + '20', color: recordStore.categories.find(c => c.id === record.categoryId)?.color }"
              >
                {{ recordStore.categories.find(c => c.id === record.category_id)?.name }}
              </span>
              <span class="text-gray-700">{{ record.description }}</span>
            </div>
            <div class="text-sm text-gray-400 mt-1">
              {{ formatDuration(record.duration) }}
              <span v-if="record.sub_category_id">
                · {{ recordStore.categories.find(c => c.id === record.sub_category_id)?.name }}
              </span>
            </div>
          </div>
          <button
            @click="deleteRecord(record.id)"
            class="text-red-400 hover:text-red-600 px-2"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
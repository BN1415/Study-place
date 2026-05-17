import Dexie from 'dexie'

// 创建数据库
const db = new Dexie('StudyTrackerDB')

// 定义数据库结构
db.version(1).stores({
  // 语录表
  quotes: '++id, content, author, createdAt',
  // 倒计时目标表
countdowns: '++id, title, targetDate, emoji, createdAt',

  // 学习分类表
  categories: '++id, name, color, parentId',

  // 学习记录表
  records: '++id, categoryId, subCategoryId, description, duration, date',

  // 目标表
  goals: '++id, title, type, target, unit, createdAt',

  // 打卡记录表
  checkIns: '++id, goalId, date, completed',

  // 待办表
  todos: '++id, title, categoryId, priority, completed, dueDate, createdAt',

  // 番茄钟记录表
  pomodoros: '++id, categoryId, task, duration, completedAt',

  // 成就表
  achievements: '++id, type, unlockedAt',

  // 用户状态表（单条记录）
  userState: 'id, totalPoints, level, streakDays, lastStudyDate'
})

// 初始化用户状态
export async function initUserState() {
  const state = await db.userState.get(1)
  if (!state) {
    await db.userState.add({
      id: 1,
      totalPoints: 0,
      level: 1,
      streakDays: 0,
      lastStudyDate: null
    })
  }
}

// 导出数据库实例
export default db
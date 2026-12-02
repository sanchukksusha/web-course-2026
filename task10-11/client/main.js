import * as api from './api.js'
import * as ui from './ui.js'

const state = {
  categories: [],
  transactions: [],
  editingId: null,
}

const elements = ui.getElements()

async function loadCategories() {
  try {
    state.categories = await api.getCategories()
    ui.renderCategories(state.categories)
  } catch (error) {
    ui.showMessage(error.message, 'error')
  }
}

async function loadTransactions() {
  try {
    const filters = ui.getFormData(elements.filtersForm)
    state.transactions = await api.getTransactions(filters)
    ui.renderTransactions(state.transactions, beginEdit, removeTransaction)
    ui.renderSummary(state.transactions)
  } catch (error) {
    ui.showMessage(error.message, 'error')
  }
}

function getTransactionData() {
  const formData = ui.getFormData(elements.transactionForm)
  return {
    amount: formData.amount,
    category_id: formData.category_id,
    date: formData.date,
    comment: formData.comment,
  }
}

function validateTransaction(data) {
  if (!data.amount || Number(data.amount) <= 0) return 'Введите сумму больше нуля'
  if (!data.category_id) return 'Выберите категорию'
  if (!data.date) return 'Выберите дату'
  return ''
}

async function saveTransaction(event) {
  event.preventDefault()
  const data = getTransactionData()
  const errorMessage = validateTransaction(data)
  const keepSelection = state.editingId === null

  if (errorMessage) {
    ui.showMessage(errorMessage, 'error')
    return
  }

  try {
    if (state.editingId) {
      await api.updateTransaction(state.editingId, data)
      ui.showMessage('Операция обновлена')
    } else {
      await api.createTransaction(data)
      ui.showMessage('Операция добавлена')
    }

    state.editingId = null
    ui.resetTransactionForm(state.categories, keepSelection)
    await loadTransactions()
  } catch (error) {
    ui.showMessage(error.message, 'error')
  }
}

function beginEdit(transaction) {
  state.editingId = transaction.id
  ui.startEditing(transaction, state.categories)
}

async function removeTransaction(id) {
  if (!window.confirm('Удалить эту операцию?')) return

  try {
    await api.deleteTransaction(id)
    if (state.editingId === id) {
      state.editingId = null
      ui.resetTransactionForm(state.categories)
    }
    ui.showMessage('Операция удалена')
    await loadTransactions()
  } catch (error) {
    ui.showMessage(error.message, 'error')
  }
}

async function saveCategory(event) {
  event.preventDefault()
  const data = ui.getFormData(elements.categoryForm)

  if (!data.name.trim()) {
    ui.showMessage('Введите название категории', 'error')
    return
  }

  try {
    await api.createCategory(data)
    elements.categoryForm.reset()
    await loadCategories()
    ui.showMessage('Категория создана')
  } catch (error) {
    ui.showMessage(error.message, 'error')
  }
}

async function applyFilters(event) {
  event.preventDefault()
  const filters = ui.getFormData(elements.filtersForm)
  localStorage.setItem('zen-money-filters', JSON.stringify(filters))
  await loadTransactions()
}

async function resetFilters() {
  elements.filtersForm.reset()
  localStorage.removeItem('zen-money-filters')
  await loadTransactions()
}

function restoreFilters() {
  try {
    const savedFilters = JSON.parse(localStorage.getItem('zen-money-filters'))
    if (savedFilters) ui.setFilters(savedFilters)
  } catch (error) {
    localStorage.removeItem('zen-money-filters')
  }
}

async function startApp() {
  elements.transactionForm.addEventListener('submit', saveTransaction)
  elements.categoryForm.addEventListener('submit', saveCategory)
  elements.filtersForm.addEventListener('submit', applyFilters)
  elements.resetFiltersButton.addEventListener('click', resetFilters)
  elements.transactionType.addEventListener('change', () => {
    ui.renderTransactionCategories(state.categories, elements.transactionType.value)
  })
  elements.cancelEditButton.addEventListener('click', () => {
    state.editingId = null
    ui.resetTransactionForm(state.categories)
  })

  await loadCategories()
  ui.resetTransactionForm(state.categories)
  restoreFilters()
  await loadTransactions()
}

startApp()

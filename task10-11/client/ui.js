const elements = {
  message: document.querySelector('#message'),
  income: document.querySelector('#total-income'),
  expense: document.querySelector('#total-expense'),
  balance: document.querySelector('#balance'),
  transactions: document.querySelector('#transactions'),
  transactionForm: document.querySelector('#transaction-form'),
  transactionFormTitle: document.querySelector('#transaction-form-title'),
  transactionType: document.querySelector('#transaction-type'),
  transactionCategory: document.querySelector('#transaction-category'),
  saveButton: document.querySelector('#save-button'),
  cancelEditButton: document.querySelector('#cancel-edit'),
  categoryForm: document.querySelector('#category-form'),
  filtersForm: document.querySelector('#filters-form'),
  filterCategory: document.querySelector('#filter-category'),
  resetFiltersButton: document.querySelector('#reset-filters'),
}

function formatMoney(value) {
  return `${Number(value).toFixed(2)} руб.`
}

function getToday() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getElements() {
  return elements
}

export function showMessage(text, type = 'success') {
  elements.message.textContent = text
  elements.message.className = `message ${type}`
}

export function renderTransactionCategories(categories, type, selectedId = '') {
  elements.transactionCategory.replaceChildren()

  categories.forEach((category) => {
    if (category.type !== type) return

    const option = new Option(category.name, category.id)
    elements.transactionCategory.add(option)
  })

  if (selectedId) {
    elements.transactionCategory.value = String(selectedId)
  }
}

export function renderCategories(categories) {
  const selectedFilter = elements.filterCategory.value
  const selectedTransactionCategory = elements.transactionCategory.value
  elements.filterCategory.querySelectorAll('option:not(:first-child)').forEach((option) => {
    option.remove()
  })

  categories.forEach((category) => {
    const typeLabel = category.type === 'income' ? 'доход' : 'расход'
    elements.filterCategory.add(new Option(`${category.name} (${typeLabel})`, category.id))
  })

  elements.filterCategory.value = selectedFilter
  renderTransactionCategories(
    categories,
    elements.transactionType.value,
    selectedTransactionCategory,
  )
}

export function renderTransactions(transactions, onEdit, onDelete) {
  elements.transactions.replaceChildren()

  if (transactions.length === 0) {
    const empty = document.createElement('p')
    empty.className = 'empty-message'
    empty.textContent = 'Операций пока нет.'
    elements.transactions.append(empty)
    return
  }

  transactions.forEach((transaction) => {
    const card = document.createElement('article')
    const info = document.createElement('div')
    const category = document.createElement('strong')
    const details = document.createElement('p')
    const amount = document.createElement('strong')
    const actions = document.createElement('div')
    const editButton = document.createElement('button')
    const deleteButton = document.createElement('button')

    card.className = `transaction ${transaction.type}`
    info.className = 'transaction-info'
    category.textContent = transaction.category_name
    details.textContent = `${transaction.date}${transaction.comment ? ` · ${transaction.comment}` : ''}`
    amount.className = 'transaction-amount'
    amount.textContent = `${transaction.type === 'income' ? '+' : '−'}${formatMoney(transaction.amount)}`
    actions.className = 'transaction-actions'
    editButton.textContent = 'Изменить'
    deleteButton.textContent = 'Удалить'
    editButton.type = 'button'
    deleteButton.type = 'button'
    editButton.addEventListener('click', () => onEdit(transaction))
    deleteButton.addEventListener('click', () => onDelete(transaction.id))

    info.append(category, details)
    actions.append(editButton, deleteButton)
    card.append(info, amount, actions)
    elements.transactions.append(card)
  })
}

export function renderSummary(transactions) {
  const totals = transactions.reduce((result, transaction) => {
    result[transaction.type] += transaction.amount
    return result
  }, { income: 0, expense: 0 })

  elements.income.textContent = formatMoney(totals.income)
  elements.expense.textContent = formatMoney(totals.expense)
  elements.balance.textContent = formatMoney(totals.income - totals.expense)
}

export function getFormData(form) {
  return Object.fromEntries(new FormData(form))
}

export function startEditing(transaction, categories) {
  elements.transactionForm.elements.amount.value = transaction.amount
  elements.transactionForm.elements.type.value = transaction.type
  renderTransactionCategories(categories, transaction.type, transaction.category_id)
  elements.transactionForm.elements.date.value = transaction.date
  elements.transactionForm.elements.comment.value = transaction.comment || ''
  elements.transactionFormTitle.textContent = 'Редактирование операции'
  elements.saveButton.textContent = 'Сохранить'
  elements.cancelEditButton.classList.remove('hidden')
  elements.transactionForm.scrollIntoView({ behavior: 'smooth' })
}

export function resetTransactionForm(categories, keepSelection = false) {
  const selectedType = elements.transactionType.value
  const selectedCategory = elements.transactionCategory.value

  elements.transactionForm.reset()

  if (keepSelection) {
    elements.transactionType.value = selectedType
  }

  elements.transactionForm.elements.date.value = getToday()
  renderTransactionCategories(
    categories,
    elements.transactionType.value,
    keepSelection ? selectedCategory : '',
  )
  elements.transactionFormTitle.textContent = 'Новая операция'
  elements.saveButton.textContent = 'Добавить'
  elements.cancelEditButton.classList.add('hidden')
}

export function setFilters(filters) {
  Object.entries(filters).forEach(([name, value]) => {
    if (elements.filtersForm.elements[name]) {
      elements.filtersForm.elements[name].value = value
    }
  })
}

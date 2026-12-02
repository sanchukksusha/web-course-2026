function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function validateCategory(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Передайте данные категории' }
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const type = body.type

  if (!name) return { error: 'Введите название категории' }
  if (name.length > 50) return { error: 'Название категории слишком длинное' }
  if (!['income', 'expense'].includes(type)) {
    return { error: 'Тип категории должен быть income или expense' }
  }

  return { value: { name, type } }
}

function validateTransaction(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Передайте данные операции' }
  }

  const amount = Number(body.amount)
  const categoryId = Number(body.category_id)
  const date = body.date
  const comment = typeof body.comment === 'string' ? body.comment.trim() : ''

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Сумма должна быть числом больше нуля' }
  }
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: 'Выберите существующую категорию' }
  }
  if (!isValidDate(date)) return { error: 'Укажите корректную дату' }
  if (comment.length > 200) return { error: 'Комментарий слишком длинный' }

  return { value: { amount, categoryId, date, comment } }
}

function validateFilters(query) {
  const filters = {}

  if (query.category_id !== undefined) {
    filters.categoryId = Number(query.category_id)
    if (!Number.isInteger(filters.categoryId) || filters.categoryId <= 0) {
      return { error: 'Некорректный идентификатор категории' }
    }
  }

  if (query.type !== undefined) {
    if (!['income', 'expense'].includes(query.type)) {
      return { error: 'Некорректный тип операции' }
    }
    filters.type = query.type
  }

  for (const field of ['from', 'to']) {
    if (query[field] !== undefined) {
      if (!isValidDate(query[field])) return { error: 'Некорректный диапазон дат' }
      filters[field] = query[field]
    }
  }

  if (filters.from && filters.to && filters.from > filters.to) {
    return { error: 'Начальная дата не может быть позже конечной' }
  }

  return { value: filters }
}

module.exports = { validateCategory, validateTransaction, validateFilters }

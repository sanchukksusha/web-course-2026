async function request(path, options = {}) {
  try {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const data = await response.json()

    if (!response.ok) throw new Error(data.error || 'Ошибка сервера')
    return data
  } catch (error) {
    if (error instanceof TypeError) throw new Error('Не удалось выполнить запрос')
    throw error
  }
}

export function getCategories() {
  return request('/api/categories')
}

export function createCategory(category) {
  return request('/api/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  })
}

export function getTransactions(filters = {}) {
  const query = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })

  const suffix = query.toString() ? `?${query}` : ''
  return request(`/api/transactions${suffix}`)
}

export function getTransaction(id) {
  return request(`/api/transactions/${id}`)
}

export function createTransaction(transaction) {
  return request('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  })
}

export function updateTransaction(id, transaction) {
  return request(`/api/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction),
  })
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${id}`, { method: 'DELETE' })
}

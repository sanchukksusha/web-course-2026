const API_URL = 'http://localhost:3001'

async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка сервера')
    }

    return data
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Не удалось подключиться к серверу')
    }
    throw error
  }
}

export function getCategories() {
  return request('/categories')
}

export function createCategory(category) {
  return request('/categories', {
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
  return request(`/transactions${suffix}`)
}

export function createTransaction(transaction) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  })
}

export function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction),
  })
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' })
}

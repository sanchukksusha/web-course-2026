import {
  categoryExists,
  createTransaction,
  getTransactions,
} from '@/lib/db'
import { validateFilters, validateTransaction } from '@/lib/validation'

export async function GET(request) {
  try {
    const validation = validateFilters(new URL(request.url).searchParams)

    if (validation.error) {
      return Response.json({ error: validation.error }, { status: 400 })
    }

    return Response.json(getTransactions(validation.value))
  } catch (error) {
    return Response.json({ error: 'Не удалось получить операции' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const validation = validateTransaction(body)

    if (validation.error) {
      return Response.json({ error: validation.error }, { status: 400 })
    }
    if (!categoryExists(validation.value.categoryId)) {
      return Response.json({ error: 'Категория не существует' }, { status: 400 })
    }

    return Response.json(createTransaction(validation.value), { status: 201 })
  } catch (error) {
    return Response.json({ error: 'Не удалось создать операцию' }, { status: 500 })
  }
}

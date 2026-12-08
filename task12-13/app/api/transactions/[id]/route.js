import {
  categoryExists,
  deleteTransaction,
  getTransactionById,
  updateTransaction,
} from '@/lib/db'
import { validateTransaction } from '@/lib/validation'

function parseId(value) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function GET(request, context) {
  try {
    const { id: value } = await context.params
    const id = parseId(value)

    if (!id) return Response.json({ error: 'Некорректный идентификатор' }, { status: 400 })

    const transaction = getTransactionById(id)
    if (!transaction) {
      return Response.json({ error: 'Операция не найдена' }, { status: 404 })
    }

    return Response.json(transaction)
  } catch (error) {
    return Response.json({ error: 'Не удалось получить операцию' }, { status: 500 })
  }
}

export async function PUT(request, context) {
  try {
    const { id: value } = await context.params
    const id = parseId(value)

    if (!id) return Response.json({ error: 'Некорректный идентификатор' }, { status: 400 })

    const body = await request.json()
    const validation = validateTransaction(body)

    if (validation.error) {
      return Response.json({ error: validation.error }, { status: 400 })
    }
    if (!categoryExists(validation.value.categoryId)) {
      return Response.json({ error: 'Категория не существует' }, { status: 400 })
    }

    const transaction = updateTransaction(id, validation.value)
    if (!transaction) {
      return Response.json({ error: 'Операция не найдена' }, { status: 404 })
    }

    return Response.json(transaction)
  } catch (error) {
    return Response.json({ error: 'Не удалось обновить операцию' }, { status: 500 })
  }
}

export async function DELETE(request, context) {
  try {
    const { id: value } = await context.params
    const id = parseId(value)

    if (!id) return Response.json({ error: 'Некорректный идентификатор' }, { status: 400 })
    if (!deleteTransaction(id)) {
      return Response.json({ error: 'Операция не найдена' }, { status: 404 })
    }

    return Response.json({ message: 'Операция удалена' })
  } catch (error) {
    return Response.json({ error: 'Не удалось удалить операцию' }, { status: 500 })
  }
}

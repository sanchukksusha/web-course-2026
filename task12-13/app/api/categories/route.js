import { createCategory, getCategories } from '@/lib/db'
import { validateCategory } from '@/lib/validation'

export async function GET() {
  try {
    return Response.json(getCategories())
  } catch (error) {
    return Response.json({ error: 'Не удалось получить категории' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const validation = validateCategory(body)

    if (validation.error) {
      return Response.json({ error: validation.error }, { status: 400 })
    }

    const category = createCategory(validation.value.name, validation.value.type)
    return Response.json(category, { status: 201 })
  } catch (error) {
    return Response.json({ error: 'Не удалось создать категорию' }, { status: 500 })
  }
}

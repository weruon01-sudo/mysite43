import { kv } from '@vercel/kv'

export async function GET() {
  const articles = await kv.lrange('articles', 0, -1)
  return Response.json(articles.map(a => JSON.parse(a)))
}

export async function POST(request) {
  const { content, author } = await request.json()
  const article = {
    id: Date.now(),
    title: `Статья от ${author}`,
    content,
    author,
    date: new Date().toLocaleString('ru-RU')
  }
  await kv.lpush('articles', JSON.stringify(article))
  await kv.ltrim('articles', 0, 99) // максимум 100 статей
  return Response.json({ success: true })
}

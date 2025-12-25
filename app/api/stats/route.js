import { kv } from '@vercel/kv'

export async function GET() {
  const users = await kv.keys('user:*')
  const stats = {}
  
  for (const userKey of users) {
    const username = userKey.name.replace('user:', '')
    const data = await kv.hgetall(`stats:${username}`)
    stats[username] = {
      solved: Number(data.solved) || 0,
      work: Number(data.work) || 0
    }
  }
  
  return Response.json(stats)
}

export async function POST(request) {
  const { username, solved, work } = await request.json()
  await kv.hset(`stats:${username}`, { solved, work })
  await kv.set(`user:${username}`, username)
  return Response.json({ success: true })
}

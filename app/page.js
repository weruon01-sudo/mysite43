'use client'
import { useState, useEffect } from 'react'

export default function Home() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [page, setPage] = useState('home')
  const [solvedTasks, setSolvedTasks] = useState(0)
  const [workTasks, setWorkTasks] = useState(0)
  const [newArticle, setNewArticle] = useState('')
  const [articles, setArticles] = useState([])
  const [allStats, setAllStats] = useState({})

  // Загрузка данных с сервера
  useEffect(() => {
    fetchStats()
    fetchArticles()
    checkLogin()
  }, [])

  const checkLogin = () => {
    const current = localStorage.getItem('currentUser')
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    if (current && users.find(u => u.username === current)) {
      setCurrentUser(current)
      setIsLoggedIn(true)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats')
      const stats = await res.json()
      setAllStats(stats)
      
      // Загрузить свои статы
      const current = localStorage.getItem('currentUser')
      if (current && stats[current]) {
        setSolvedTasks(stats[current].solved)
        setWorkTasks(stats[current].work)
      }
    } catch (error) {
      console.log('Сервер недоступен, использую localStorage')
    }
  }

  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/articles')
      const articlesData = await res.json()
      setArticles(articlesData)
    } catch (error) {
      console.log('Статьи недоступны')
    }
  }

  const registerLogin = (e) => {
    e.preventDefault()
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    let user = users.find(u => u.username === username)
    if (!user) {
      user = { username, password }
      users.push(user)
      localStorage.setItem('users', JSON.stringify(users))
    } else if (user.password !== password) {
      alert('Неверный пароль!')
      return
    }
    
    localStorage.setItem('currentUser', username)
    setCurrentUser(username)
    setIsLoggedIn(true)
    setPage('home')
    fetchStats() // Загрузить актуальные статы
  }

  const logout = () => {
    localStorage.removeItem('currentUser')
    setIsLoggedIn(false)
    setCurrentUser(null)
    setSolvedTasks(0)
    setWorkTasks(0)
    setPage('home')
  }

  const updateStats = async () => {
    if (!currentUser) return
    
    try {
      await fetch('/api/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser,
          solved: solvedTasks,
          work: workTasks
        })
      })
      alert('✅ Статистика сохранена для всех!')
      fetchStats() // Обновить лидеров
    } catch (error) {
      alert('Ошибка сохранения, проверь подключение')
    }
  }

  const publishArticle = async () => {
    if (!currentUser || !newArticle.trim()) {
      alert('Сначала войди или напиши статью!')
      return
    }
    
    try {
      await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newArticle,
          author: currentUser
        })
      })
      
      setNewArticle('')
      fetchArticles() // Обновить список статей
      alert('✅ Статья опубликована для всех!')
    } catch (error) {
      alert('Ошибка публикации')
    }
  }

  if (!isLoggedIn) {
    return (
      <div style={{ 
        background: 'linear-gradient(135deg, #1a3c34 0%, #0f0f0f 100%)', 
        minHeight: '100vh', color: 'white', padding: '2rem', fontFamily: 'system-ui'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <div style={{ 
            background: '#1a3c34', padding: '3rem', borderRadius: '2rem', 
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)', maxWidth: '400px', width: '100%'
          }}>
            <h1 style={{ fontSize: '3rem', color: '#f97316', textAlign: 'center', marginBottom: '2rem' }}>
              Алгоритм охотника
            </h1>
            <form onSubmit={registerLogin}>
              <input 
                value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="Игровой никнейм" 
                style={{ 
                  width: '100%', padding: '1rem', marginBottom: '1rem', 
                  background: '#0f0f0f', border: '2px solid #f97316', 
                  borderRadius: '1rem', color: 'white', fontSize: '1.1rem'
                }} 
                required 
              />
              <input 
                type="password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Пароль" 
                style={{ 
                  width: '100%', padding: '1rem', marginBottom: '2rem', 
                  background: '#0f0f0f', border: '2px solid #f97316', 
                  borderRadius: '1rem', color: 'white', fontSize: '1.1rem'
                }} 
                required 
              />
              <button type="submit" style={{ 
                width: '100%', background: '#f97316', color: 'black', 
                padding: '1rem', border: 'none', borderRadius: '1rem',
                fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer'
              }}>
                Войти / Зарегистрироваться
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: 'linear-gradient(135deg, #1a3c34 0%, #0f0f0f 100%)', minHeight: '100vh', color: 'white', fontFamily: 'system-ui' }}>
      <header style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1.5rem 2rem', background: '#1a3c34', borderRadius: '0 0 2rem 2rem'
      }}>
        <h1 style={{ fontSize: '2.5rem', color: '#f97316', margin: 0 }}>
          Алгоритм охотника
        </h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={() => { setPage('home'); fetchArticles(); }} style={{ 
            background: '#2d5a4a', color: 'white', padding: '0.75rem 1.5rem', 
            border: 'none', borderRadius: '1rem', fontWeight: 'bold', cursor: 'pointer'
          }}>
            🏠 Главная
          </button>
          <button onClick={() => { setPage('leaders'); fetchStats(); }} style={{ 
            background: '#f97316', color: 'black', padding: '0.75rem 1.5rem', 
            border: 'none', borderRadius: '1rem', fontWeight: 'bold', cursor: 'pointer'
          }}>
            🏆 Лидеры
          </button>
          <button onClick={() => setPage('stats')} style={{ 
            background: '#2d5a4a', color: 'white', padding: '0.75rem 1.5rem', 
            border: 'none', borderRadius: '1rem', fontWeight: 'bold', cursor: 'pointer'
          }}>
            📊 Статистика
          </button>
          <button onClick={() => setPage('report')} style={{ 
            background: '#f97316', color: 'black', padding: '0.75rem 1.5rem', 
            border: 'none', borderRadius: '1rem', fontWeight: 'bold', cursor: 'pointer'
          }}>
            📈 Отчет
          </button>
          <span style={{ fontWeight: 'bold', color: '#f97316' }}>{currentUser}</span>
          <button onClick={logout} style={{ 
            background: '#dc2626', color: 'white', padding: '0.5rem 1rem', 
            border: 'none', borderRadius: '1rem', fontWeight: 'bold', cursor: 'pointer'
          }}>
            ❌ Выход
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        {page === 'home' && (
          <>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#f97316' }}>📰 Статьи</h2>
            
            {currentUser === 'Exca11bur' && (
              <div style={{ background: '#2d5a4a', padding: '2rem', borderRadius: '1rem', marginBottom: '2rem' }}>
                <h3 style={{ color: '#f97316', marginBottom: '1rem', fontSize: '1.5rem' }}>
                  ✍️ Новая статья (Exca11bur)
                </h3>
                <textarea 
                  value={newArticle} 
                  onChange={(e) => setNewArticle(e.target.value)}
                  placeholder="Напиши крутую статью про алгоритмы..." 
                  style={{ 
                    width: '100%', height: '150px', padding: '1rem', 
                    background: '#0f0f0f', border: '2px solid #f97316', 
                    borderRadius: '1rem', color: 'white', resize: 'vertical', 
                    fontSize: '1.1rem', marginBottom: '1rem'
                  }}
                />
                <button onClick={publishArticle} style={{ 
                  background: '#f97316', color: 'black', padding: '1rem 2rem', 
                  border: 'none', borderRadius: '1rem', fontWeight: 'bold', 
                  cursor: 'pointer', fontSize: '1.1rem'
                }}>
                  🚀 Опубликовать статью
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {articles.length === 0 ? (
                <div style={{ 
                  background: '#1a3c34', padding: '3rem', borderRadius: '1rem', 
                  textAlign: 'center', color: '#f97316'
                }}>
                  <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>📭 Статьи появятся здесь</h3>
                  <p>Exca11bur, опубликуй первую статью!</p>
                </div>
              ) : (
                articles.map(article => (
                  <div key={article.id} style={{ 
                    background: '#2d5a4a', padding: '2rem', borderRadius: '1rem' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ color: '#f97316', margin: 0, fontSize: '1.5rem' }}>
                        {article.title}
                      </h3>
                      <small style={{ color: '#f97316' }}>{article.date}</small>
                    </div>
                    <p style={{ margin: 0, lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                      {article.content}
                    </p>
                    <small style={{ color: '#f97316', fontWeight: 'bold' }}>
                      Автор: {article.author}
                    </small>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {page === 'leaders' && (
          <div>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#f97316', textAlign: 'center' }}>
              🏆 Список лидеров
            </h2>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {Object.entries(allStats).length === 0 ? (
                <div style={{ textAlign: 'center', color: '#f97316' }}>
                  Загружаем лидеров...
                </div>
              ) : (
                Object.entries(allStats)
                  .map(([username, stats]) => ({
                    name: username,
                    solved: stats.solved || 0,
                    work: stats.work || 0
                  }))
                  .sort((a, b) => b.solved - a.solved)
                  .map((user, i) => (
                    <div key={user.name} style={{ 
                      background: '#2d5a4a', padding: '1.5rem', borderRadius: '1rem', 
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                      <span style={{ fontSize: '1.3rem' }}>
                        <strong style={{ color: '#f97316' }}># {i+1}</strong> {user.name}
                      </span>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: '#f97316', fontSize: '1.5rem', fontWeight: 'bold' }}>
                          {user.solved} задач
                        </div>
                        <div style={{ fontSize: '1rem', color: '#94a3b8' }}>
                          +{user.work} трудовых
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {page === 'stats' && (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#f97316' }}>
              📊 Моя статистика
            </h2>
            <div style={{ 
              background: '#2d5a4a', padding: '3rem', borderRadius: '2rem', 
              maxWidth: '500px', margin: '0 auto'
            }}>
              <h3 style={{ fontSize: '2rem', marginBottom: '2rem', color: '#f97316' }}>
                {currentUser}
              </h3>
              <div style={{ display: 'grid', gap: '1rem', fontSize: '1.5rem' }}>
                <div>✅ Решено задач: <strong style={{ color: '#f97316' }}>{solvedTasks}</strong></div>
                <div>⚡ Трудовых задач: <strong style={{ color: '#f97316' }}>{workTasks}</strong></div>
              </div>
            </div>
          </div>
        )}

        {page === 'report' && (
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#f97316', textAlign: 'center' }}>
              📈 Недельный отчет
            </h2>
            <div style={{ display: 'grid', gap: '2rem' }}>
              <div style={{ background: '#2d5a4a', padding: '2rem', borderRadius: '1rem' }}>
                <h3 style={{ color: '#f97316', marginBottom: '1rem' }}>Решено задач</h3>
                <input 
                  type="number" min="0"
                  value={solvedTasks} onChange={(e) => setSolvedTasks(Number(e.target.value))}
                  style={{ 
                    width: '100%', padding: '1.5rem', background: '#0f0f0f', 
                    border: '2px solid #f97316', borderRadius: '1rem', 
                    color: 'white', fontSize: '2rem', textAlign: 'center'
                  }}
                />
              </div>
              <div style={{ background: '#2d5a4a', padding: '2rem', borderRadius: '1rem' }}>
                <h3 style={{ color: '#f97316', marginBottom: '1rem' }}>Трудовых задач</h3>
                <input 
                  type="number" min="0"
                  value={workTasks} onChange={(e) => setWorkTasks(Number(e.target.value))}
                  style={{ 
                    width: '100%', padding: '1.5rem', background: '#0f0f0f', 
                    border: '2px solid #f97316', borderRadius: '1rem', 
                    color: 'white', fontSize: '2rem', textAlign: 'center'
                  }}
                />
              </div>
              <button onClick={updateStats} style={{ 
                background: '#f97316', color: 'black', padding: '1.5rem', 
                border: 'none', borderRadius: '1rem', fontSize: '1.5rem', 
                fontWeight: 'bold', cursor: 'pointer', width: '100%'
              }}>
                💾 СОХРАНИТЬ СТАТИСТИКУ (для всех!)
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

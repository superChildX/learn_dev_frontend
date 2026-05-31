import { type FormEvent, useEffect, useState } from 'react'
import './App.css'

type Item = {
  id: number
  name: string
}

type LoginResponse = {
  token: string
}

function App() {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('password')
  const [token, setToken] = useState<string | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setItems([])
      return
    }

    setIsLoading(true)
    fetch('http://localhost:8080/api/items', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }

        return response.json() as Promise<Item[]>
      })
      .then((data) => {
        setItems(data)
        setError(null)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load items')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [token])

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoggingIn(true)
    setError(null)

    fetch('http://localhost:8080/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Login failed: ${response.status}`)
        }

        return response.json() as Promise<LoginResponse>
      })
      .then((data) => {
        setToken(data.token)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to log in')
      })
      .finally(() => {
        setIsLoggingIn(false)
      })
  }

  function handleLogout() {
    setToken(null)
    setItems([])
    setError(null)
  }

  return (
    <main className="app-shell">
      <section className="items-panel">
        <header className="items-header">
          <div>
            <p className="eyebrow">Full-stack slice</p>
            <h1>Items</h1>
          </div>
          <span className="status">API: localhost:8080</span>
        </header>

        {!token && (
          <form className="login-form" onSubmit={handleLogin}>
            <label>
              Username
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>

            <button type="submit" disabled={isLoggingIn}>
              {isLoggingIn ? 'Logging in...' : 'Log in'}
            </button>
          </form>
        )}

        {token && (
          <div className="session-bar">
            <span>Logged in as {username}</span>
            <button type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}

        {error && <p className="message error">{error}</p>}

        {isLoading && <p className="message">Loading items...</p>}

        {token && !isLoading && !error && (
          <ul className="item-list">
            {items.map((item) => (
              <li key={item.id} className="item-row">
                <span className="item-id">#{item.id}</span>
                <span className="item-name">{item.name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App

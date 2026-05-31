import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import './App.css'

type Item = {
  id: number
  name: string
}

type LoginResponse = {
  token: string
}

function App() {
  const [token, setToken] = useState<string | null>(null)

  return (
    <BrowserRouter>
      <main className="app-shell">
        <section className="items-panel">
          <header className="items-header">
            <div>
              <p className="eyebrow">Full-stack slice</p>
              <h1>Items</h1>
            </div>
            <span className="status">API: localhost:8080</span>
          </header>

          <Routes>
            <Route path="/" element={<Navigate to="/items" replace />} />
            <Route
              path="/login"
              element={<LoginPage onLogin={setToken} token={token} />}
            />
            <Route
              path="/items"
              element={
                <Protected token={token}>
                  <ItemsPage token={token} onLogout={() => setToken(null)} />
                </Protected>
              }
            />
          </Routes>
        </section>
      </main>
    </BrowserRouter>
  )
}

type ProtectedProps = {
  children: ReactNode
  token: string | null
}

function Protected({ children, token }: ProtectedProps) {
  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

type LoginPageProps = {
  onLogin: (token: string) => void
  token: string | null
}

function LoginPage({ onLogin, token }: LoginPageProps) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('password')
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  if (token) {
    return <Navigate to="/items" replace />
  }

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
        onLogin(data.token)
        navigate('/items', { replace: true })
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to log in')
      })
      .finally(() => {
        setIsLoggingIn(false)
      })
  }

  return (
    <>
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

      {error && <p className="message error">{error}</p>}
    </>
  )
}

type ItemsPageProps = {
  onLogout: () => void
  token: string | null
}

function ItemsPage({ onLogout, token }: ItemsPageProps) {
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) {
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

  if (!token) {
    return <Navigate to="/login" replace />
  }

  function handleLogout() {
    onLogout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div className="session-bar">
        <span>Logged in</span>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>

      {error && <p className="message error">{error}</p>}

      {isLoading && <p className="message">Loading items...</p>}

      {!isLoading && !error && (
        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id} className="item-row">
              <span className="item-id">#{item.id}</span>
              <span className="item-name">{item.name}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default App

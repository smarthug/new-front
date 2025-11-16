import { useState } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Menu, X, Search, Moon, Sun, TrendingUp, User, LogOut, LogIn } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useThemeStore } from '@/stores/themeStore'
import { galleries } from '@/api/endpoints'
import { queryKeys } from '@/lib/queryKeys'
import Button from './ui/Button'
import LoginDialog from '@/features/auth/components/LoginDialog'
import RegisterDialog from '@/features/auth/components/RegisterDialog'
import { ToastContainer } from './ui/Toast'

export default function Layout() {
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [loginOpen, setLoginOpen] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)

  const { data: galleriesData } = useQuery({
    queryKey: queryKeys.galleries.list(),
    queryFn: () => galleries.list(),
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-cyber-50/10 dark:to-cyber-950/10">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Mobile Menu */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 hover:bg-accent rounded-lg transition-colors"
              >
                {sidebarOpen ? <X /> : <Menu />}
              </button>

              <Link to="/" className="flex items-center gap-2">
                <div className="text-2xl font-display font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink bg-clip-text text-transparent">
                  코인나방
                </div>
              </Link>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="검색..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:ring-2 focus:ring-cyber-500 focus:border-transparent transition-all"
                />
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <Link to="/hot">
                <Button variant="ghost" size="sm" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">핫피드</span>
                </Button>
              </Link>

              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link to="/profile">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <User className="h-4 w-4" />
                      <span className="hidden sm:inline">{user?.display_name || user?.username}</span>
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="neon"
                  size="sm"
                  onClick={() => setLoginOpen(true)}
                  className="gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>로그인</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside
            className={`
              fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64
              bg-card border-r border-border
              transform transition-transform duration-300 ease-in-out
              lg:transform-none overflow-y-auto
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}
          >
            <div className="p-4 space-y-2">
              <Link
                to="/"
                className="block px-4 py-2 rounded-lg hover:bg-accent transition-colors font-medium"
                onClick={() => setSidebarOpen(false)}
              >
                전체보기
              </Link>

              <div className="pt-2 border-t border-border">
                <h3 className="px-4 py-2 text-sm font-semibold text-muted-foreground">갤러리</h3>
                <div className="space-y-1">
                  {galleriesData?.data.results.map((gallery) => (
                    <Link
                      key={gallery.id}
                      to={`/g/${gallery.slug}`}
                      className="block px-4 py-2 rounded-lg hover:bg-accent transition-colors text-sm"
                      onClick={() => setSidebarOpen(false)}
                    >
                      {gallery.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile Overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-20 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Auth Dialogs */}
      <LoginDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToRegister={() => {
          setLoginOpen(false)
          setRegisterOpen(true)
        }}
      />
      <RegisterDialog
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onSwitchToLogin={() => {
          setRegisterOpen(false)
          setLoginOpen(true)
        }}
      />

      <ToastContainer />
    </div>
  )
}

import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import GalleryPage from './pages/GalleryPage'
import PostDetailPage from './pages/PostDetailPage'
import PostEditorPage from './pages/PostEditorPage'
import HotFeedPage from './pages/HotFeedPage'
import ProfilePage from './pages/ProfilePage'
import VerifyEmailPage from './pages/VerifyEmailPage'

function App() {
  const hydrateUser = useAuthStore((state) => state.hydrateUser)

  useEffect(() => {
    hydrateUser()
  }, [hydrateUser])

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="hot" element={<HotFeedPage />} />
        <Route path="g/:slug" element={<GalleryPage />} />
        <Route path="g/:slug/:postId" element={<PostDetailPage />} />
        <Route path="g/:slug/write" element={<PostEditorPage />} />
        <Route path="g/:slug/:postId/edit" element={<PostEditorPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="verify" element={<VerifyEmailPage />} />
      </Route>
    </Routes>
  )
}

export default App

import { useState, useEffect, lazy, Suspense } from 'react'
import { supabase } from './supabase'
import { anbariTemizle } from './lib/store'
import { useDil } from './i18n'
import './index.css'
import AddWordForm from './components/AddWordForm'
const WordList = lazy(() => import('./components/WordList'))
import ReviewDeck from './components/ReviewDeck'
const Dashboard = lazy(() => import('./components/Dashboard'))
const Statistics = lazy(() => import('./components/Statistics'))
const PracticeMode = lazy(() => import('./components/PracticeMode'))
import Login from './components/Login'
import Settings from './components/Settings'
import FloatingChat from './components/FloatingChat'
import NavBar from './components/NavBar'

function App() {
  const { t } = useDil()
  const [activeTab, setActiveTab] = useState('review')
  const [user, setUser] = useState(null)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
      // Mevcut oturumu oku, sonra degisiklikleri dinle
      supabase.auth.getSession().then(({ data }) => {
          setUser(data.session?.user ?? null)
          setLoadingAuth(false)
      })

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null)
          setLoadingAuth(false)
      })

      return () => subscription.unsubscribe()
  }, [])

  if (loadingAuth) {
      return (
          <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--accent-ink)' }}>
              <h2>{t('app.loading')}</h2>
          </div>
      )
  }

  if (!user) {
      return <Login />
  }

  const handleLogout = async () => {
      try {
          await supabase.auth.signOut()
          anbariTemizle()   // basqa hesab girse kohne veri qalmasin
      } catch (err) {
          console.error("Çıkış yapılırken hata", err)
      }
  }

  return (
    <div className="app-container">
      <NavBar activeTab={activeTab} onChange={setActiveTab} onLogout={handleLogout} />

      <main className="main-content">
        <Suspense fallback={<div className="tab-loading">{t('app.loading')}</div>}>
        {activeTab === 'add' && <AddWordForm />}

        {activeTab === 'review' && <ReviewDeck />}

        {activeTab === 'list' && <WordList />}

        {activeTab === 'dashboard' && <Dashboard onGoToReview={setActiveTab} />}

        {activeTab === 'statistics' && <Statistics />}

        {activeTab === 'practice' && <PracticeMode />}

        {activeTab === 'settings' && <Settings />}
        </Suspense>
      </main>

      <FloatingChat />
    </div>
  )
}

export default App

import { useEffect } from 'react';
import Toast from './components/common/Toast.jsx';
import Header from './components/layout/Header.jsx';
import { useRouter } from './hooks/useRouter.js';
import { useToast } from './hooks/useToast.js';
import DashboardPage from './pages/DashboardPage.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';

export default function App() {
  const { pathname, search, navigate } = useRouter();
  const { toast, showToast, hideToast } = useToast();

  const detailMatch = pathname.match(/^\/tasks\/([^/]+)$/);
  const isDashboard = pathname === '/';

  useEffect(() => {
    if (!isDashboard && !detailMatch) navigate('/', { replace: true });
  }, [isDashboard, detailMatch, navigate]);

  return (
    <>
      <Header navigate={navigate} />
      <main className="container">
        {isDashboard && <DashboardPage search={search} navigate={navigate} showToast={showToast} />}
        {detailMatch && (
          <TaskDetailPage key={detailMatch[1]} id={detailMatch[1]} navigate={navigate} showToast={showToast} />
        )}
      </main>
      <Toast toast={toast} onClose={hideToast} />
    </>
  );
}

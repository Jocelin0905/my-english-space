import { Routes, Route } from 'react-router-dom';
import { AppStoreProvider } from './store/AppStore';
import { ToastProvider } from './components/ui/Toast';
import { WordSheetProvider } from './components/vocabulary/WordSheetProvider';
import { AppShell } from './components/layout/AppShell';
import HomePage from './pages/Home';
import ScenariosPage from './pages/Scenarios';
import CategoryPage from './pages/Category';
import SceneDetailPage from './pages/SceneDetail';
import VocabularyPage from './pages/Vocabulary';
import SentencesPage from './pages/Sentences';
import AddSentencePage from './pages/AddSentence';
import SentenceDetailPage from './pages/SentenceDetail';
import FavoritesPage from './pages/Favorites';
import ReviewPage from './pages/Review';
import ProgressPage from './pages/Progress';
import SettingsPage from './pages/Settings';
import SearchPage from './pages/Search';
import SceneRedirectPage from './pages/SceneRedirect';
import NotFoundPage from './pages/NotFound';

export default function App() {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <WordSheetProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/scenarios" element={<ScenariosPage />} />
              <Route path="/scenarios/:categoryId" element={<CategoryPage />} />
              <Route path="/scenarios/:categoryId/:sceneId" element={<SceneDetailPage />} />
              <Route path="/scenes/:sceneId" element={<SceneRedirectPage />} />
              <Route path="/vocabulary" element={<VocabularyPage />} />
              <Route path="/sentences" element={<SentencesPage />} />
              <Route path="/sentences/add" element={<AddSentencePage />} />
              <Route path="/sentences/:sentenceId" element={<SentenceDetailPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </WordSheetProvider>
      </ToastProvider>
    </AppStoreProvider>
  );
}

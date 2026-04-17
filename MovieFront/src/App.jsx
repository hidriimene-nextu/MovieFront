// routes + providers auth / theme
import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import SkipLink from "./components/SkipLink";
import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import AdminRoute from "./components/routing/AdminRoute";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";
import PersonDetail from "./pages/PersonDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Stats from "./pages/Stats";
import Favorites from "./pages/Favorites";
import Watchlist from "./pages/Watchlist";
import History from "./pages/History";
import Collections from "./pages/Collections";
import CollectionDetail from "./pages/CollectionDetail";
import AdminDashboard from "./pages/AdminDashboard";
import AdminMovieForm from "./pages/AdminMovieForm";

export default function App() {
  const { t } = useTranslation("common");
  return (
    <AuthProvider>
      <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={null}>
        <SkipLink />
        <Navbar />
        <main
          id="main-content"
          tabIndex={-1}
          aria-label={t("a11y.mainContent")}
          className="main-landmark"
        >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies/:id" element={<MovieDetail />} />
          <Route path="/persons/:id" element={<PersonDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/stats" element={<ProtectedRoute><Stats /></ProtectedRoute>} />
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/watchlist" element={<ProtectedRoute><Watchlist /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />

          <Route path="/collections" element={<ProtectedRoute><Collections /></ProtectedRoute>} />

          <Route
            path="/collections/:id"
            element={
              <ProtectedRoute>
                <CollectionDetail />
              </ProtectedRoute>
            }
          />

          {/* routes admin */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/movies/new" element={<AdminRoute><AdminMovieForm /></AdminRoute>} />
          <Route path="/admin/movies/:movieId/edit" element={<AdminRoute><AdminMovieForm /></AdminRoute>} />
        </Routes>
        </main>
        </Suspense>
      </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './components/auth/RequireAuth.jsx';
import { Layout } from './components/layout/Layout.jsx';
import { SECTIONS } from './domain/sections.js';
import { HomePage } from './pages/home/HomePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { MoviePage } from './pages/movie/MoviePage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { OnboardingPage } from './pages/OnboardingPage.jsx';
import { PicksPage } from './pages/PicksPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { RatingsPage } from './pages/RatingsPage.jsx';
import { SearchPage } from './pages/search/SearchPage.jsx';
import { SectionPage } from './pages/SectionPage.jsx';
import { TonightPage } from './pages/tonight/TonightPage.jsx';
import { UpcomingPage } from './pages/upcoming/UpcomingPage.jsx';
import { WatchlistPage } from './pages/WatchlistPage.jsx';

/** Every page of the site and its address. Pages inside <RequireAuth> need sign-in. */
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        {/* The keys give each section its own page state (chosen genre, pages loaded). */}
        <Route path="tv" element={<SectionPage key="tv" section={SECTIONS.tv} />} />
        <Route path="anime" element={<SectionPage key="anime" section={SECTIONS.anime} />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="movie/:id" element={<MoviePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route path="start" element={<OnboardingPage key="movies" section={SECTIONS.movies} />} />
          <Route path="picks" element={<PicksPage key="movies" section={SECTIONS.movies} />} />
          <Route path="tv/start" element={<OnboardingPage key="tv" section={SECTIONS.tv} />} />
          <Route path="tv/picks" element={<PicksPage key="tv" section={SECTIONS.tv} />} />
          <Route path="anime/start" element={<OnboardingPage key="anime" section={SECTIONS.anime} />} />
          <Route path="anime/picks" element={<PicksPage key="anime" section={SECTIONS.anime} />} />
          <Route path="tonight" element={<TonightPage />} />
          <Route path="upcoming" element={<UpcomingPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="ratings" element={<RatingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="settings" element={<Navigate to="/profile" replace />} /> {/* old address */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { store } from './store/store';
import { ThemeProvider } from './components/Theme';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { Heading } from './components/UI';
import { Events, MyEvents, Overview } from './pages/Events';
import Auth from './pages/Auth';
import EventDetail from './pages/EventDetail';
import { Account, Assistant } from './pages/MemberPages';
import Admin from './pages/Admin';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Overview />} />
              <Route path="evenements" element={<Events />} />
              <Route path="evenements/:id" element={<EventDetail />} />
              <Route path="connexion" element={<Auth key="login" />} />
              <Route path="inscription" element={<Auth key="register" register />} />
              <Route element={<ProtectedRoute />}>
                <Route path="inscriptions" element={<MyEvents />} />
                <Route path="compte" element={<Account />} />
                <Route path="assistant" element={<Assistant />} />
              </Route>
              <Route element={<ProtectedRoute admin />}>
                <Route path="admin" element={<Admin />} />
              </Route>
              <Route path="*" element={<Heading title="Page introuvable"><Link className="button" to="/">Retour au club</Link></Heading>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
);

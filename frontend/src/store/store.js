import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';

const storageKey = 'orbite-session';

function savedSession() {
  try {
    const session = JSON.parse(localStorage.getItem(storageKey));
    if (typeof session?.token === 'string' && session.member?._id) return { auth: session };
  } catch {
    // Une session illisible est ignorée.
  }
}

export const store = configureStore({ reducer: { auth }, preloadedState: savedSession() });

store.subscribe(() => {
  const session = store.getState().auth;
  try {
    if (session.token) localStorage.setItem(storageKey, JSON.stringify(session));
    else localStorage.removeItem(storageKey);
  } catch {
    // La session reste disponible en mémoire si le stockage est bloqué.
  }
});

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Orbit } from 'lucide-react';
import { api, errorMessage } from '../api';
import { setSession } from '../store/authSlice';
import { Feedback, Field } from '../components/UI';

export default function Auth({ register = false }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((state) => state.auth.token);

  function input(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { name, email, password } = values;
      const { data } = await api.post(register ? '/auth/register' : '/auth/login',
        register ? { name, email, password } : { email, password });
      dispatch(setSession(data));
      navigate(location.state?.from || '/', { replace: true });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  if (token) return <Navigate to={location.state?.from || '/'} replace />;

  return <section className="panel auth-panel">
    <div className="brand-icon"><Orbit size={24} /></div>
    <h1>{register ? 'Rejoindre Club Orbite' : 'Connexion'}</h1>
    <p>{register ? 'Crée ton compte pour réserver une place aux événements.' : 'Retrouve tes inscriptions et ta carte de membre.'}</p>
    <form onSubmit={submit} className="form">
      {register && <Field label="Nom complet"><input name="name" value={values.name} onChange={input} autoComplete="name" required minLength={2} maxLength={80} /></Field>}
      <Field label="Adresse e-mail"><input name="email" type="email" value={values.email} onChange={input} autoComplete="email" required /></Field>
      <Field label="Mot de passe"><input name="password" type="password" value={values.password} onChange={input}
        autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : undefined} /></Field>
      <Feedback error={error} />
      <button className="button" disabled={busy}>{busy ? 'Patiente un instant…' : register ? 'Créer mon compte' : 'Se connecter'}</button>
    </form>
    <p className="auth-switch">{register ? 'Déjà membre ?' : 'Pas encore membre ?'}{' '}
      <Link className="text-link" state={location.state} to={register ? '/connexion' : '/inscription'}>
        {register ? 'Connecte-toi' : 'Crée ton compte'}
      </Link>
    </p>
  </section>;
}

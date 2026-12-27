import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Orbit, Sparkles } from 'lucide-react';
import { api, errorMessage } from '../api';
import { updateSessionMember } from '../store/authSlice';
import { Editor } from '../components/Editor';
import { dateLabel, Empty, Feedback, Field, Heading } from '../components/UI';
import { useResource } from '../hooks/useResource';

export function Account() {
  const member = useSelector((state) => state.auth.member);
  const dispatch = useDispatch();
  const card = useResource('/cards/mine');
  const [success, setSuccess] = useState('');

  async function update(values) {
    const { data } = await api.put('/members/me', values);
    dispatch(updateSessionMember(data));
    setSuccess('Ton profil a été mis à jour.');
    card.reload();
  }

  return <>
    <Heading title="Ma carte de membre" description="Consulte ton adhésion et modifie le nom affiché sur ton profil." />
    <div className="detail-grid equal">
      <div>
        <Feedback {...card} />
        {card.data ? <section className="membership-card">
          <div className="section-heading compact"><span className="member-brand"><Orbit size={24} /> Club Orbite</span>
            <span className="pill">{card.data.status === 'active' ? 'Active' : 'Suspendue'}</span></div>
          <h2>{card.data.member.name}</h2>
          <p className="membership-number">{card.data.number}</p>
          <p>Membre depuis le {dateLabel(card.data.joinedAt, { dateStyle: 'long' })}</p>
        </section> : !card.loading && !card.error && <Empty>Ta carte sera visible après sa création par l’administration.</Empty>}
      </div>
      <section className="panel">
        <h2>Mon profil</h2><p className="muted">{member.email}</p>
        <Feedback success={success} />
        <Editor initial={{ name: member.name }} fields={[{ name: 'name', label: 'Nom complet', minLength: 2, maxLength: 80 }]} submit={update} />
      </section>
    </div>
  </>;
}

export function Assistant() {
  const [topic, setTopic] = useState('');
  const [idea, setIdea] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function suggest(event) {
    event.preventDefault();
    setBusy(true);
    setIdea(null);
    setError('');
    try {
      const { data } = await api.post('/ai/suggest', { topic });
      setIdea(data);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Heading title="Assistant atelier" description="Propose un sujet pour obtenir une idée d’atelier du club avec Gemini." />
    <section className="panel">
      <form className="form" onSubmit={suggest}>
        <Field label="Sujet de l’atelier"><input value={topic} onChange={(event) => setTopic(event.target.value)} required minLength={3} maxLength={160} placeholder="Ex. Premiers pas avec React" /></Field>
        <Feedback error={error} loading={busy} />
        <button className="button" disabled={busy}><Sparkles size={18} /> Générer une idée</button>
      </form>
    </section>
    {idea && <section className="panel result"><h2>{idea.title}</h2><p>{idea.summary}</p><ol>{idea.steps.map((step, index) => <li key={index}>{step}</li>)}</ol></section>}
  </>;
}

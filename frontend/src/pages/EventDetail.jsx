import { ArrowLeft, CalendarDays, Clock, MapPin, Plus, Star, Ticket } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { Editor } from '../components/Editor';
import { dateLabel, Empty, Feedback, Heading } from '../components/UI';
import { useResource } from '../hooks/useResource';

const workshopFields = [
  { name: 'title', label: 'Titre', minLength: 2, maxLength: 90 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 600 },
  { name: 'duration', label: 'Durée en minutes', type: 'number', min: 10, max: 480 },
];

const reviewFields = [
  { name: 'rating', label: 'Note sur 5', type: 'number', min: 1, max: 5 },
  { name: 'comment', label: 'Commentaire', type: 'textarea', maxLength: 600 },
];

function Workshops({ path, admin }) {
  const resource = useResource(path);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(values) {
    const payload = { ...values, duration: Number(values.duration) };
    if (editor._id) await api.put(path + '/' + editor._id, payload);
    else await api.post(path, payload);
    resource.reload();
    setEditor(null);
  }

  async function remove(id) {
    if (!window.confirm('Supprimer cet atelier ?')) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(path + '/' + id);
      resource.reload();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel">
    <div className="section-heading compact"><h2>Ateliers</h2>
      {admin && !editor && <button className="button secondary button-small" onClick={() => setEditor({})}><Plus size={16} /> Ajouter</button>}</div>
    <Feedback error={error || resource.error} loading={resource.loading} />
    {editor && <Editor key={editor._id || 'new'} fields={workshopFields} initial={editor} submit={save} cancel={() => setEditor(null)} />}
    {resource.data?.length === 0 && <p className="muted">Aucun atelier pour cet événement.</p>}
    {resource.data?.map((item) => <div className="item" key={item._id}>
      <div><h3>{item.title}</h3><p>{item.description}</p><span className="meta"><Clock size={15} /> {item.duration} min</span></div>
      {admin && <div className="row-actions"><button className="button secondary button-small" onClick={() => setEditor(item)}>Modifier</button>
        <button className="button danger button-small" disabled={busy} onClick={() => remove(item._id)}>Supprimer</button></div>}
    </div>)}
  </section>;
}

function Reviews({ path, member, joined, started }) {
  const resource = useResource(path);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ownReview = resource.data?.find((review) => review.member?._id === member?._id);

  async function save(values) {
    const payload = { ...values, rating: Number(values.rating) };
    if (editor._id) await api.put(path + '/' + editor._id, payload);
    else await api.post(path, payload);
    setEditor(null);
    resource.reload();
  }

  async function remove(id) {
    if (!window.confirm('Retirer cet avis ?')) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(path + '/' + id);
      if (editor?._id === id) setEditor(null);
      resource.reload();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel">
    <div className="section-heading compact"><h2>Avis des membres</h2>
      {started && joined && resource.data && !ownReview && !editor && <button className="button secondary button-small" onClick={() => setEditor({ rating: 5 })}><Plus size={16} /> Donner un avis</button>}</div>
    <Feedback error={error || resource.error} loading={resource.loading} />
    {editor && <Editor key={editor._id || 'new'} fields={reviewFields} initial={editor} submit={save} cancel={() => setEditor(null)} />}
    {resource.data?.length === 0 && <p className="muted">{started ? 'Aucun avis pour le moment.' : 'Les inscrits pourront donner leur avis après le début de l’événement.'}</p>}
    {resource.data?.map((review) => {
      const own = review.member?._id === member?._id;
      return <div className="item" key={review._id}>
        <div><h3>{review.member?.name || 'Membre'} <span className="pill rose"><Star size={13} />{review.rating}/5</span></h3><p>{review.comment}</p></div>
        {member && (own || member.role === 'admin') && <div className="row-actions">
          {own && <button className="button secondary button-small" onClick={() => setEditor(review)}>Modifier</button>}
          <button className="button danger button-small" disabled={busy} onClick={() => remove(review._id)}>Retirer</button>
        </div>}
      </div>;
    })}
  </section>;
}

export default function EventDetail() {
  const { id } = useParams();
  return <EventView key={id} id={id} />;
}

function EventView({ id }) {
  const path = '/events/' + id;
  const event = useResource(path);
  const member = useSelector((state) => state.auth.member);
  const admin = member?.role === 'admin';
  const mine = useResource(member ? '/events/mine' : null);
  const participants = useResource(admin && event.data ? path + '/participants' : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const joined = mine.data?.some((item) => item._id === id);

  async function registration() {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      if (joined) await api.delete(path + '/registration');
      else await api.post(path + '/registration');
      setSuccess(joined ? 'Inscription annulée.' : 'Ta place est réservée !');
      event.reload();
      mine.reload();
      if (admin) participants.reload();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  const data = event.data;
  const started = data && new Date(data.startsAt) <= new Date();
  const full = data && data.count >= data.capacity;

  return <>
    <Link className="text-link back" to="/evenements"><ArrowLeft size={17} /> Tous les événements</Link>
    <Feedback {...event} />
    {data && <>
      <Heading title={data.title} />
      <div className="detail-grid">
        <div className="stack">
          <section className="panel">
            <span className="pill rose">{data.category}</span>
            <h2>À propos</h2><p className="preserve-lines">{data.description}</p>
            <div className="meta"><CalendarDays size={17} /> {dateLabel(data.startsAt)}</div>
            <div className="meta"><MapPin size={17} /> {data.location}</div>
          </section>
          <Workshops path={path + '/workshops'} admin={admin} />
          <Reviews path={path + '/reviews'} member={member} joined={joined} started={started} />
        </div>
        <div className="stack">
          <section className="panel booking">
            <div className="card-icon rose"><Ticket size={24} /></div><h2>Réservation</h2>
            <p>{data.count} / {data.capacity} places réservées</p>
            <progress aria-label="Places réservées" max={data.capacity} value={data.count} />
            <Feedback error={error || mine.error} success={success} loading={mine.loading} />
            {started ? <p className="muted">Les réservations sont closes.</p>
              : !member ? <Link className="button" to="/connexion" state={{ from: '/evenements/' + id }}>Se connecter pour s’inscrire</Link>
                : <button className={'button ' + (joined ? 'secondary' : '')} disabled={busy || !mine.data || (full && !joined)}
                  onClick={registration}>{busy ? 'Patiente un instant…' : joined ? 'Annuler mon inscription' : full ? 'Événement complet' : 'Réserver ma place'}</button>}
          </section>
          {admin && <section className="panel"><h2>Participants</h2><Feedback {...participants} />
            {participants.data?.length === 0 && <Empty>Aucun inscrit.</Empty>}
            {participants.data?.map((item) => <div className="item participant" key={item._id}><div><strong>{item.name}</strong><p>{item.email}</p></div></div>)}
          </section>}
        </div>
      </div>
    </>}
  </>;
}

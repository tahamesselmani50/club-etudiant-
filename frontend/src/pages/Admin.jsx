import { CalendarDays, CreditCard, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { Editor } from '../components/Editor';
import { categories, dateLabel, Empty, Feedback, Heading } from '../components/UI';
import { useResource } from '../hooks/useResource';

const eventFields = [
  { name: 'title', label: 'Titre', minLength: 3, maxLength: 90 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 1200 },
  { name: 'category', label: 'Catégorie', options: categories.map((value) => ({ value, label: value })) },
  { name: 'startsAt', label: 'Date et heure (heure locale)', type: 'datetime-local' },
  { name: 'location', label: 'Lieu', maxLength: 120 },
  { name: 'capacity', label: 'Nombre de places', type: 'number', min: 1, max: 200 },
];

function localDate(value) {
  const date = new Date(value);
  return new Date(date.valueOf() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function useAdminAction(reload) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action, confirmation) {
    if (confirmation && !window.confirm(confirmation)) return;
    setError('');
    setBusy(true);
    try {
      await action();
      reload();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return { error, busy, run };
}

function ManageEvents() {
  const resource = useResource('/events');
  const [editor, setEditor] = useState(null);
  const action = useAdminAction(resource.reload);

  async function save(values) {
    const data = { ...values, capacity: Number(values.capacity), startsAt: new Date(values.startsAt).toISOString() };
    if (editor._id) await api.put('/events/' + editor._id, data);
    else await api.post('/events', data);
    setEditor(null);
    resource.reload();
  }

  return <section className="panel">
    <div className="section-heading compact"><h2>Événements</h2>
      {!editor && <button className="button button-small" onClick={() => setEditor({ capacity: 25 })}><Plus size={17} /> Nouvel événement</button>}</div>
    <Feedback error={action.error || resource.error} loading={resource.loading} />
    {editor && <Editor key={editor._id || 'new'} fields={eventFields} initial={editor} submit={save} cancel={() => setEditor(null)} />}
    {resource.data?.length === 0 && !editor && <Empty>Crée ton premier événement.</Empty>}
    {resource.data?.map((event) => <div className="item" key={event._id}>
      <div><h3><Link to={'/evenements/' + event._id}>{event.title}</Link></h3>
        <p>{dateLabel(event.startsAt)} · {event.count}/{event.capacity} inscrits</p></div>
      <div className="row-actions">
        <Link className="button secondary button-small" to={'/evenements/' + event._id}>Ateliers et inscrits</Link>
        <button className="button secondary button-small" onClick={() => setEditor({ ...event, startsAt: localDate(event.startsAt) })}>Modifier</button>
        <button className="button danger button-small" disabled={action.busy} onClick={() => action.run(
          () => api.delete('/events/' + event._id), 'Retirer cet événement du programme ?',
        )}>Archiver</button>
      </div>
    </div>)}
  </section>;
}

const memberFields = [
  { name: 'name', label: 'Nom complet', minLength: 2, maxLength: 80 },
  { name: 'active', label: 'Statut', options: [{ value: 'true', label: 'Actif' }, { value: 'false', label: 'Désactivé' }] },
];

function ManageMembers() {
  const resource = useResource('/members');
  const [editor, setEditor] = useState(null);
  const action = useAdminAction(resource.reload);

  async function save(values) {
    await api.put('/members/' + editor._id, { name: values.name, active: values.active === 'true' });
    setEditor(null);
    resource.reload();
  }

  return <section className="panel">
    <h2>Membres du club</h2>
    <Feedback error={action.error || resource.error} loading={resource.loading} />
    {editor && <Editor key={editor._id} fields={memberFields} initial={{ ...editor, active: String(editor.active) }}
      submit={save} cancel={() => setEditor(null)} />}
    {resource.data?.map((member) => <div className="item" key={member._id}>
      <div><h3>{member.name} <span className={'pill ' + (member.active ? 'green' : 'rose')}>
        {member.role === 'admin' ? 'Admin' : member.active ? 'Actif' : 'Désactivé'}</span></h3><p>{member.email}</p></div>
      {member.role === 'member' && <div className="row-actions">
        <button className="button secondary button-small" onClick={() => setEditor(member)}>Modifier</button>
        {member.active && <button className="button danger button-small" disabled={action.busy} onClick={() => action.run(
          () => api.delete('/members/' + member._id), 'Désactiver ce compte ?',
        )}>Désactiver</button>}
      </div>}
    </div>)}
  </section>;
}

function ManageCards() {
  const cards = useResource('/cards');
  const members = useResource('/members');
  const [showForm, setShowForm] = useState(false);
  const action = useAdminAction(cards.reload);
  const eligible = members.data?.filter((member) =>
    member.active && cards.data && !cards.data.some((card) => card.member?._id === member._id)) || [];

  async function save(values) {
    await api.post('/cards', values);
    setShowForm(false);
    cards.reload();
  }

  return <section className="panel">
    <div className="section-heading compact"><h2>Cartes de membre</h2>
      {!showForm && eligible.length > 0 && <button className="button button-small" onClick={() => setShowForm(true)}><Plus size={17} /> Créer une carte</button>}</div>
    <Feedback error={action.error || cards.error || members.error} loading={cards.loading || members.loading} />
    {showForm && <Editor fields={[{ name: 'member', label: 'Membre', options: eligible.map((member) => ({
      value: member._id, label: member.name + ' (' + member.email + ')',
    })) }]} initial={{}} submit={save} cancel={() => setShowForm(false)} />}
    {cards.data?.length === 0 && !showForm && <Empty>Aucune carte créée.</Empty>}
    {cards.data?.map((card) => <div className="item" key={card._id}>
      <div><h3>{card.member?.name} <span className={'pill ' + (card.status === 'active' ? 'green' : 'rose')}>{card.status === 'active' ? 'Active' : 'Suspendue'}</span></h3>
        <p className="membership-number">{card.number}</p></div>
      <div className="row-actions">
        <button className="button secondary button-small" disabled={action.busy} onClick={() => action.run(() =>
          api.put('/cards/' + card._id, { status: card.status === 'active' ? 'suspended' : 'active' }),
        )}>{card.status === 'active' ? 'Suspendre' : 'Réactiver'}</button>
        <button className="button danger button-small" disabled={action.busy} onClick={() => action.run(
          () => api.delete('/cards/' + card._id), 'Supprimer cette carte ?',
        )}>Supprimer</button>
      </div>
    </div>)}
  </section>;
}

const sections = [
  ['events', 'Événements', CalendarDays, ManageEvents],
  ['members', 'Membres', Users, ManageMembers],
  ['cards', 'Cartes', CreditCard, ManageCards],
];

export default function Admin() {
  const [section, setSection] = useState('events');
  const [, , , CurrentSection] = sections.find(([key]) => key === section);

  return <>
    <Heading title="Administration" description="Organise le programme et gère les adhésions au club." />
    <div className="tab-list" aria-label="Sections d’administration">
      {sections.map(([key, title, Icon]) => <button type="button" key={key} aria-pressed={section === key}
        className={'button button-small ' + (section === key ? '' : 'secondary')} onClick={() => setSection(key)}><Icon size={16} /> {title}</button>)}
    </div>
    <CurrentSection />
  </>;
}

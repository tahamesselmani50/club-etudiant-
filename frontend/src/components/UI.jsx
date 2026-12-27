import { cloneElement, useId } from 'react';
import { ArrowUpRight, CalendarDays, Code2, GraduationCap, MapPin, Mic2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export const categories = ['Conférence', 'Hackathon', 'Rencontre', 'Formation'];

export function dateLabel(value, options = { dateStyle: 'long', timeStyle: 'short' }) {
  return new Intl.DateTimeFormat('fr-TN', options).format(new Date(value));
}

const categoryIcons = {
  'Conférence': [Mic2, 'rose'], Hackathon: [Code2, 'rose'],
  Rencontre: [Users, 'green'], Formation: [GraduationCap, 'violet'],
};

export function Heading({ title, children, description }) {
  return <header className="page-heading">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}
  </header>;
}

export function Feedback({ error, success, loading }) {
  if (error) return <p className="feedback error" role="alert">{error}</p>;
  if (success) return <p className="feedback success" role="status">{success}</p>;
  if (loading) return <p className="feedback" role="status">Chargement…</p>;
  return null;
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function Field({ label, children }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}

export function EventCard({ event }) {
  const [Icon, tone] = categoryIcons[event.category] || [CalendarDays, 'rose'];
  const remaining = event.capacity - event.count;
  const past = new Date(event.startsAt) <= new Date();
  return <article className="event-card">
    <div className="event-card-top"><div className={'card-icon ' + tone}><Icon size={23} /></div><span className={'pill ' + tone}>{event.category}</span></div>
    <h3><Link to={'/evenements/' + event._id}>{event.title}</Link></h3>
    <p className="event-description">{event.description}</p>
    <div className="meta"><CalendarDays size={15} /> {dateLabel(event.startsAt)}</div>
    <div className="meta"><MapPin size={15} /> {event.location}</div>
    <div className="event-card-footer"><span>{past ? 'Événement passé' : remaining ? remaining + ' place(s) libre(s)' : 'Complet'}</span>
      <Link className="arrow-link" to={'/evenements/' + event._id} aria-label={'Voir ' + event.title}><ArrowUpRight size={19} /></Link>
    </div>
  </article>;
}

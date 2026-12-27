import { ArrowDownRight, ArrowLeft, ArrowRight, CalendarDays, Search, Ticket, Users } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { categories, Empty, EventCard, Feedback, Heading } from '../components/UI';
import { useResource } from '../hooks/useResource';

function EventGrid({ events }) {
  return events.length ? <div className="event-grid">
    {events.map((event) => <EventCard key={event._id} event={event} />)}
  </div> : <Empty>Aucun événement à afficher.</Empty>;
}

export function Overview() {
  const member = useSelector((state) => state.auth.member);
  const events = useResource('/events');
  const mine = useResource(member ? '/events/mine' : null);
  const upcoming = events.data?.filter((event) => new Date(event.startsAt) > new Date()) || [];

  return <>
    <Heading title={member ? 'Bonjour, ' + member.name.split(' ')[0] : 'Bienvenue au club'} description="Le point de rendez-vous de la communauté étudiante Orbite." />
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-kicker"><span /> Club tech étudiant · Sousse</div>
        <h2>Les idées se<br />construisent ensemble.</h2>
        <p>Des ateliers, des rencontres et des projets pour apprendre entre étudiants.</p>
        <Link className="button hero-button" to="/evenements">Voir le programme <ArrowDownRight size={18} /></Link>
      </div>
      <img className="hero-image" src="/club.webp" alt="Étudiants réunis autour de leurs ordinateurs pendant un atelier" />
    </section>
    <div className="stats-grid">
      <div className="stat"><div className="card-icon rose"><CalendarDays size={21} /></div><div><span>Événements à venir</span><strong>{events.data ? upcoming.length : '—'}</strong></div></div>
      <div className="stat"><div className="card-icon violet"><Users size={21} /></div><div><span>Places disponibles</span><strong>{events.data ? upcoming.reduce((sum, event) => sum + event.capacity - event.count, 0) : '—'}</strong></div></div>
      <Link className="stat" to={member ? '/inscriptions' : '/connexion'}><div className="card-icon green"><Ticket size={21} /></div><div><span>Mes inscriptions</span><strong>{member ? mine.data?.length ?? '—' : 'Se connecter'}</strong></div><ArrowRight className="stat-arrow" size={17} /></Link>
    </div>
    <div className="section-heading"><h2>Prochains événements</h2><Link className="text-link" to="/evenements">Tout le programme <ArrowRight size={17} /></Link></div>
    <Feedback {...events} />
    {events.data && <EventGrid events={upcoming.slice(0, 3)} />}
  </>;
}

export function Events() {
  const resource = useResource('/events');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [period, setPeriod] = useState('upcoming');
  const results = resource.data?.filter((event) => {
    const upcoming = new Date(event.startsAt) > new Date();
    return (!category || event.category === category)
      && (event.title + ' ' + event.location).toLowerCase().includes(query.trim().toLowerCase())
      && (period === 'all' || (period === 'upcoming' ? upcoming : !upcoming));
  });

  return <>
    <Heading title="Événements" description="Retrouve les prochains rendez-vous et les événements passés du club." />
    <div className="filters">
      <label className="search"><Search size={18} /><input aria-label="Rechercher" placeholder="Rechercher par titre ou lieu…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <select aria-label="Catégorie" value={category} onChange={(event) => setCategory(event.target.value)}>
        <option value="">Toutes les catégories</option>{categories.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select aria-label="Période" value={period} onChange={(event) => setPeriod(event.target.value)}>
        <option value="upcoming">À venir</option><option value="past">Passés</option><option value="all">Toutes les dates</option>
      </select>
    </div>
    <Feedback {...resource} />
    {results && <EventGrid events={results} />}
  </>;
}

export function MyEvents() {
  const resource = useResource('/events/mine');
  return <>
    <Heading title="Mes inscriptions" description="Les événements auxquels tu as réservé une place." />
    <Feedback {...resource} />
    {resource.data?.length ? <EventGrid events={resource.data} /> : resource.data && <Empty>
      <p>Tu n’as pas encore d’inscription.</p><Link className="text-link" to="/evenements"><ArrowLeft size={16} /> Voir les événements</Link>
    </Empty>}
  </>;
}

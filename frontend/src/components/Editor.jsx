import { useState } from 'react';
import { errorMessage } from '../api';
import { Feedback, Field } from './UI';

export function Editor({ fields, initial, submit, cancel, label = 'Enregistrer' }) {
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await submit(values);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return <form className="form" onSubmit={save}>
    {fields.map(({ label: title, name, options, type, ...attrs }) => {
      const props = {
        ...attrs, required: true, value: values[name] ?? '',
        onChange: (event) => setValues({ ...values, [name]: event.target.value }),
      };
      return <Field label={title} key={name}>
        {type === 'textarea' ? <textarea {...props} rows={3} />
          : options ? <select {...props}><option value="" disabled>Choisir…</option>
            {options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
            : <input {...props} type={type || 'text'} />}
      </Field>;
    })}
    <Feedback error={error} />
    <div className="row-actions"><button className="button" disabled={busy}>{busy ? 'Enregistrement…' : label}</button>
      {cancel && <button className="button secondary" type="button" onClick={cancel} disabled={busy}>Annuler</button>}</div>
  </form>;
}

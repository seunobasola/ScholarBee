'use client';

import { useRef, useState } from 'react';
import { SCOPES, SECTORS, TYPES } from '../data/taxonomy.js';
import { DESCRIPTION_MAX, EMPTY_SUBMISSION, validateSubmission } from '../lib/submission.js';
import Dialog from './Dialog.jsx';
import Field from './Field.jsx';

const FIELD_ORDER = ['title', 'url', 'type', 'scope', 'sector', 'deadline', 'description'];

/**
 * Form for suggesting a new opportunity. Submissions are added to this browser tab only
 * (there is no server yet), so they can be tested in the directory straight away.
 */
export default function SubmitOpportunity({ open, onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_SUBMISSION);
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false);
  const formRef = useRef(null);

  const set = (key) => (event) => {
    const next = { ...values, [key]: event.target.value };
    setValues(next);
    if (tried) setErrors(validateSubmission(next));
  };

  const close = () => {
    setValues(EMPTY_SUBMISSION);
    setErrors({});
    setTried(false);
    onClose();
  };

  const submit = (event) => {
    event.preventDefault();
    const found = validateSubmission(values);
    setTried(true);
    setErrors(found);
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    onSubmit(values);
    setValues(EMPTY_SUBMISSION);
    setErrors({});
    setTried(false);
  };

  const count = Object.keys(errors).length;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Submit an opportunity"
      description="Know a scholarship or internship we have missed? Add it below. For now it appears only in this browser tab, so it is lost when you refresh."
    >
      <form ref={formRef} className="form" noValidate onSubmit={submit}>
        {tried && count > 0 && (
          <p className="form__summary" role="alert">
            Please fix {count === 1 ? '1 problem' : `${count} problems`} below.
          </p>
        )}

        <Field
          label="Title"
          error={errors.title}
          render={(p) => <input {...p} name="title" type="text" autoComplete="off" value={values.title} onChange={set('title')} />}
        />
        <Field
          label="Host organisation"
          optional
          render={(p) => (
            <input {...p} name="organization" type="text" autoComplete="organization" value={values.organization} onChange={set('organization')} />
          )}
        />
        <Field
          label="Official application link"
          hint="The organisation's own page, starting with https://"
          error={errors.url}
          render={(p) => (
            <input {...p} name="url" type="url" inputMode="url" placeholder="https://" value={values.url} onChange={set('url')} />
          )}
        />

        <div className="form__row">
          <Field
            label="Type"
            error={errors.type}
            render={(p) => (
              <select {...p} name="type" value={values.type} onChange={set('type')}>
                <option value="">Choose…</option>
                {TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            )}
          />
          <Field
            label="Scope"
            error={errors.scope}
            render={(p) => (
              <select {...p} name="scope" value={values.scope} onChange={set('scope')}>
                <option value="">Choose…</option>
                {SCOPES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.description})
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        <div className="form__row">
          <Field
            label="Sector"
            error={errors.sector}
            render={(p) => (
              <select {...p} name="sector" value={values.sector} onChange={set('sector')}>
                <option value="">Choose…</option>
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}
          />
          <Field
            label="Deadline"
            optional
            hint="Leave empty if it is rolling."
            error={errors.deadline}
            render={(p) => <input {...p} name="deadline" type="date" value={values.deadline} onChange={set('deadline')} />}
          />
        </div>

        <Field
          label="Description"
          hint={`Who can apply and what it offers. ${values.description.length}/${DESCRIPTION_MAX} characters.`}
          error={errors.description}
          render={(p) => (
            <textarea {...p} name="description" rows={4} value={values.description} onChange={set('description')} />
          )}
        />

        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            Add opportunity
          </button>
        </div>
      </form>
    </Dialog>
  );
}

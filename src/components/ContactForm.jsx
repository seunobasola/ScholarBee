'use client';

import { useRef, useState } from 'react';
import { FORMSPREE_ENDPOINT } from '../config/contact.js';
import { LEVELS } from '../data/taxonomy.js';
import { EMPTY_CONTACT, MESSAGE_MAX, TOPICS, toSubmission, validateContact } from '../lib/contact.js';
import Field from './Field.jsx';

const FIELD_ORDER = ['name', 'email', 'level', 'topic', 'message'];

/**
 * "Ask for guidance" form. Messages are sent to Formspree, which emails them on; the student's
 * address becomes the reply-to, so answering is a normal email reply.
 * status: idle → sending → sent, or error (with a retry).
 */
export default function ContactForm() {
  const [values, setValues] = useState(EMPTY_CONTACT);
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState('idle');
  const [sendError, setSendError] = useState('');
  const formRef = useRef(null);
  const doneRef = useRef(null);
  const connected = Boolean(FORMSPREE_ENDPOINT);

  const set = (key) => (event) => {
    const next = { ...values, [key]: event.target.value };
    setValues(next);
    if (tried) setErrors(validateContact(next));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validateContact(values);
    setTried(true);
    setErrors(found);
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }

    if (!connected) {
      setSendError('This form is not connected yet, so your message could not be sent. Please try again later.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    setSendError('');
    try {
      // Spam trap: people never see or fill this field, bots often do; Formspree drops those messages
      const gotcha = formRef.current?.querySelector('[name="_gotcha"]')?.value ?? '';
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...toSubmission(values), _gotcha: gotcha }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const detail = Array.isArray(data.errors) ? data.errors.map((e) => e.message).filter(Boolean).join(' ') : '';
        throw new Error(detail);
      }
      setStatus('sent');
      setValues(EMPTY_CONTACT);
      setTried(false);
      // Move focus to the confirmation so screen readers announce it
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (error) {
      setSendError(
        error.message
          ? `Your message was not sent: ${error.message}`
          : 'Your message was not sent. Check your internet connection and try again.',
      );
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="contact-done" ref={doneRef} tabIndex={-1} role="status">
        <h2 className="contact-done__title">Thank you, your question is on its way</h2>
        <p>
          We will reply to the email address you gave, usually within a few days. Check your spam folder if you do not
          see it.
        </p>
        <button type="button" className="btn btn--outline" onClick={() => setStatus('idle')}>
          Ask another question
        </button>
      </div>
    );
  }

  const count = Object.keys(errors).length;
  const sending = status === 'sending';

  return (
    <form ref={formRef} className="form contact-form" noValidate onSubmit={submit} aria-busy={sending}>
      {!connected && (
        <p className="notice notice--warning">
          The guidance form is being set up, so messages cannot be sent just yet.
        </p>
      )}

      {tried && count > 0 && (
        <p className="form__summary" role="alert">
          Please fix {count === 1 ? '1 problem' : `${count} problems`} below.
        </p>
      )}

      <div className="form__row">
        <Field
          label="Your name"
          error={errors.name}
          render={(p) => <input {...p} name="name" type="text" autoComplete="name" value={values.name} onChange={set('name')} />}
        />
        <Field
          label="Email address"
          error={errors.email}
          render={(p) => (
            <input
              {...p}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              value={values.email}
              onChange={set('email')}
            />
          )}
        />
      </div>

      <div className="form__row">
        <Field
          label="Where you are now"
          optional
          error={errors.level}
          render={(p) => (
            <select {...p} name="level" value={values.level} onChange={set('level')}>
              <option value="">Choose…</option>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          )}
        />
        <Field
          label="What do you need help with?"
          error={errors.topic}
          render={(p) => (
            <select {...p} name="topic" value={values.topic} onChange={set('topic')}>
              <option value="">Choose…</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      <Field
        label="Your question"
        hint={`Mention your course, the opportunities you are looking at and any deadlines. ${values.message.length}/${MESSAGE_MAX} characters.`}
        error={errors.message}
        render={(p) => <textarea {...p} name="message" rows={6} value={values.message} onChange={set('message')} />}
      />

      {/* Spam trap, hidden from people and screen readers */}
      <div className="visually-hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <p className="contact-form__privacy">
        We use your details only to answer your question. Messages are delivered by Formspree. Please do not send
        passwords, bank details or copies of ID documents.
      </p>

      {status === 'error' && (
        <p className="form__summary" role="alert">
          {sendError}
        </p>
      )}

      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={sending}>
          {sending ? 'Sending…' : 'Send question'}
        </button>
      </div>
    </form>
  );
}

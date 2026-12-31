'use client';

import { useCallback, useRef, useState } from 'react';
import { SUBSCRIBE_ENDPOINT } from '../config/contact.js';
import { EMPTY_SUBSCRIBER, NAME_MAX, firstName, toSubscription, validateSubscriber } from '../lib/subscribe.js';
import Field from './Field.jsx';
import Icon from './Icon.jsx';
import Toast from './Toast.jsx';

const FIELD_ORDER = ['name', 'email'];

// With no Formspree form set, `npm run dev` runs in test mode: checks the details, shows the toast, sends nothing
const TEST_MODE = !SUBSCRIBE_ENDPOINT && process.env.NODE_ENV === 'development';

/**
 * "New scholarship alerts" sign-up at the bottom of the home page: name, email and a Subscribe button.
 * Each field is checked when the student leaves it and again on submit; once they have tried to submit,
 * errors update as they type. A correct sign-up is confirmed with a toast notification.
 */
export default function SubscribeForm() {
  const [values, setValues] = useState(EMPTY_SUBSCRIBER);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);
  const formRef = useRef(null);

  const notify = (tone, title, message) => setToast({ id: Date.now(), tone, title, message });
  const dismiss = useCallback(() => setToast(null), []);

  // Show a field's error only once the student has left it (or tried to submit)
  const visible = (key) => (touched[key] ? errors[key] : undefined);

  const set = (key) => (event) => {
    const next = { ...values, [key]: event.target.value };
    setValues(next);
    if (touched[key]) setErrors(validateSubscriber(next));
  };

  const leave = (key) => () => {
    if (!values[key] && !touched[key]) return; // tabbing through an empty field is not a mistake yet
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validateSubscriber(values));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;

    const found = validateSubscriber(values);
    setErrors(found);
    setTouched({ name: true, email: true });
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }

    const subscription = toSubscription(values);
    const done = () => {
      notify(
        'success',
        `You're subscribed, ${firstName(subscription.name)}!`,
        TEST_MODE
          ? `Test mode: nothing was sent. Once the form is connected, alerts go to ${subscription.email}.`
          : `We'll email ${subscription.email} when new scholarships are added.`,
      );
      setValues(EMPTY_SUBSCRIBER);
      setErrors({});
      setTouched({});
    };

    if (TEST_MODE) {
      done();
      return;
    }
    if (!SUBSCRIBE_ENDPOINT) {
      notify('error', 'Sign-ups are not open yet', 'Please check back soon.');
      return;
    }

    setSending(true);
    try {
      // Spam trap: people never see or fill this field, bots often do; Formspree drops those sign-ups
      const gotcha = formRef.current?.querySelector('[name="_gotcha"]')?.value ?? '';
      const response = await fetch(SUBSCRIBE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...subscription, _gotcha: gotcha }),
      });
      if (!response.ok) throw new Error(String(response.status));
      done();
    } catch {
      notify('error', 'You are not subscribed yet', 'Something went wrong. Check your internet connection and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="subscribe" aria-labelledby="subscribe-heading">
      <div className="container">
        <div className="subscribe__card">
          <div className="subscribe__intro">
            <span className="subscribe__badge">
              <Icon name="bell" size={22} />
            </span>
            <div>
              <h2 id="subscribe-heading" className="subscribe__title">
                Get alerts for new scholarships
              </h2>
              <p className="subscribe__text">
                Be the first to know. We&apos;ll email you when new scholarships and internships are added to
                ScholarBee. No spam, and you can unsubscribe at any time.
              </p>
            </div>
          </div>

          <form ref={formRef} className="subscribe__form" noValidate onSubmit={submit} aria-busy={sending}>
            <Field
              label="Your name"
              error={visible('name')}
              render={(p) => (
                <input
                  {...p}
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={NAME_MAX + 20}
                  placeholder="e.g. Ada Obi"
                  value={values.name}
                  onChange={set('name')}
                  onBlur={leave('name')}
                />
              )}
            />
            <Field
              label="Email address"
              error={visible('email')}
              render={(p) => (
                <input
                  {...p}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="name@example.com"
                  value={values.email}
                  onChange={set('email')}
                  onBlur={leave('email')}
                />
              )}
            />

            {/* Spam trap, hidden from people and screen readers */}
            <div className="visually-hidden" aria-hidden="true">
              <label>
                Leave this empty
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>

            <button type="submit" className="btn btn--primary subscribe__submit" disabled={sending}>
              <Icon name="bell" size={18} />
              {sending ? 'Subscribing…' : 'Subscribe'}
            </button>
          </form>

          <p className="subscribe__privacy">
            We only use your name and email to send scholarship alerts, and never share them.
          </p>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismiss} />
    </section>
  );
}

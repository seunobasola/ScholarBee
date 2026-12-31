/**
 * Where the "Ask for guidance" form sends messages.
 *
 * ScholarBee is a static site, so messages go through Formspree (formspree.io), which
 * emails them to the inbox set in your Formspree account.
 *
 * To connect it: create a form at formspree.io, copy its ID (the part after /f/ in
 * https://formspree.io/f/xxxxxxxx) and paste it below. The ID is not a secret: it is
 * visible in the page anyway. While it is empty, the form shows a "not connected yet" note.
 */
export const FORMSPREE_FORM_ID = '';

export const FORMSPREE_ENDPOINT = FORMSPREE_FORM_ID ? `https://formspree.io/f/${FORMSPREE_FORM_ID}` : '';

/**
 * Where the "new scholarship alerts" subscription form sends sign-ups.
 *
 * Best: create a second Formspree form just for subscribers and paste its ID here, so
 * Formspree keeps them as one list you can export (CSV) when you send alerts.
 * Left empty, sign-ups go to the guidance form above instead, marked "New scholarship alerts".
 *
 * While neither ID is set, the form works in test mode on your own computer (`npm run dev`):
 * it checks the details and shows the confirmation, but sends nothing. On the live site it
 * tells students that sign-ups are not open yet.
 */
export const SUBSCRIBE_FORM_ID = '';

const subscribeId = SUBSCRIBE_FORM_ID || FORMSPREE_FORM_ID;
export const SUBSCRIBE_ENDPOINT = subscribeId ? `https://formspree.io/f/${subscribeId}` : '';

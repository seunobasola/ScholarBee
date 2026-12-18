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

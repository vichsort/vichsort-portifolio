import { computed, reactive, ref } from 'vue';
import { trackEvent } from '@/core/analytics';
import { FORM_ENDPOINT } from '@/core/config/profile';
import {
  checkEmailOffline,
  checkMailDomain,
  emailDomain,
  normalizeEmail,
} from '../core/email.ts';

export const NAME_MAX = 100;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

const EMAIL_ERRORS = {
  format: 'contact_page.error_email_format',
  disposable: 'contact_page.error_email_disposable',
  'no-mail': 'contact_page.error_email_no_mail',
};

// One lookup per domain per visit: blur and submit ask the same thing
const mailChecks = new Map();
const lookupMailDomain = (domain) => {
  if (!mailChecks.has(domain)) mailChecks.set(domain, checkMailDomain(domain));
  return mailChecks.get(domain);
};

/**
 * Contact form (n7): fields, checks and sending through Formspree.
 * Errors are dictionary keys; the view translates them.
 *
 * `status`: idle → checking (e-mail lookup) → sending → sent | failed.
 *
 * @param {{ subject: () => string }} options subject line of the e-mail Vitor gets
 */
export function useContactForm({ subject }) {
  const fields = reactive({ name: '', email: '', message: '', trap: '' });
  const errors = reactive({ name: '', email: '', message: '' });
  const status = ref('idle');

  const busy = computed(
    () => status.value === 'checking' || status.value === 'sending',
  );

  /** Nothing typed yet: the view may close the form again */
  const isBlank = computed(
    () => !fields.name.trim() && !fields.email.trim() && !fields.message.trim(),
  );

  const checkName = () => {
    errors.name = fields.name.trim() ? '' : 'contact_page.error_name_required';
    return !errors.name;
  };

  const checkMessage = () => {
    const length = fields.message.trim().length;
    if (!length) errors.message = 'contact_page.error_message_required';
    else if (length < MESSAGE_MIN)
      errors.message = 'contact_page.error_message_short';
    else errors.message = '';
    return !errors.message;
  };

  /** Format and disposable domain, then the MX lookup. */
  const checkEmail = async () => {
    const email = fields.email.trim();
    if (!email) {
      errors.email = 'contact_page.error_email_required';
      return false;
    }

    const offline = checkEmailOffline(email);
    if (offline) {
      errors.email = EMAIL_ERRORS[offline];
      return false;
    }

    const mail = await lookupMailDomain(emailDomain(email));
    // The field may have changed during the lookup: the newer check wins
    if (fields.email.trim() !== email) return !errors.email;
    errors.email = mail === 'no-mail' ? EMAIL_ERRORS['no-mail'] : '';
    return !errors.email;
  };

  /** Typing clears the field's error; blur checks it again. */
  const clearError = (field) => {
    errors[field] = '';
    if (status.value === 'failed') status.value = 'idle';
  };

  const checkField = (field) => {
    if (field === 'name' && fields.name) return checkName();
    if (field === 'message' && fields.message) return checkMessage();
    if (field === 'email' && fields.email) return checkEmail();
  };

  /**
   * Checks everything and sends. Returns the first field with an error (for
   * the view to focus), or null.
   */
  const submit = async () => {
    if (busy.value) return null;

    const nameOk = checkName();
    const messageOk = checkMessage();
    status.value = 'checking';
    const emailOk = await checkEmail();

    if (!nameOk || !emailOk || !messageOk) {
      status.value = 'idle';
      return ['email', 'name', 'message'].find((field) => errors[field]);
    }

    status.value = 'sending';
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: normalizeEmail(fields.email),
          message: fields.message.trim(),
          _subject: subject(),
          // Honeypot: people never see it, bots fill it, Formspree drops those
          _gotcha: fields.trap,
        }),
      });

      if (response.ok) {
        status.value = 'sent';
        trackEvent('contact_sent'); // That it was sent, and nothing of what it says
        Object.assign(fields, { name: '', email: '', message: '', trap: '' });
        return null;
      }

      // Formspree refuses an address it does not like with a 422 on `email`
      const body = await response.json().catch(() => ({}));
      if (body.errors?.some((error) => error.field === 'email')) {
        errors.email = EMAIL_ERRORS.format;
        status.value = 'idle';
        return 'email';
      }
      status.value = 'failed';
    } catch {
      status.value = 'failed';
    }
    return null;
  };

  const reset = () => {
    status.value = 'idle';
  };

  return {
    fields,
    errors,
    status,
    busy,
    isBlank,
    clearError,
    checkField,
    submit,
    reset,
  };
}

<script setup>
import { vFitTitle } from '@/shared/directives/fitTitle';
import { nextTick, ref, useId } from 'vue';
import { useI18n } from 'vue-i18n';
import { onClickOutside } from '@vueuse/core';
import { ArrowUpRight, Check, Copy } from 'lucide-vue-next';
import { EMAIL, SOCIALS } from '@/core/config/profile';
import AuraSurface from '@/shared/components/ui/AuraSurface.vue';
import { useSettings } from '@/shared/composables/useSettings';
import {
  MESSAGE_MAX,
  NAME_MAX,
  useContactForm,
} from '../composables/useContactForm';

const { t } = useI18n();
const { isMotionAllowed } = useSettings();

const email = EMAIL;
// On mobile the address breaks before the @ (n19)
const [emailUser, emailDomain] = email.split('@');

const copied = ref(false);
const copyToClipboard = () => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(email);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  }
};

// The e-mail is 01; the networks follow
const pad = (n) => String(n).padStart(2, '0');
const channels = SOCIALS.map((social, i) => ({
  id: social.id,
  num: pad(i + 2),
  labelKey: `contact_page.${social.id}_label`,
  handle: social.handle,
  url: social.url,
}));

// Form (n7): checked here, sent through Formspree
const {
  fields,
  errors,
  status,
  busy,
  isBlank,
  clearError,
  checkField,
  submit,
  reset,
} = useContactForm({
  subject: () => t('contact_page.mail_subject', { name: fields.name.trim() }),
});

const uid = useId();
const ids = {
  title: `${uid}-title`,
  name: `${uid}-name`,
  email: `${uid}-email`,
  message: `${uid}-message`,
  trap: `${uid}-trap`,
};
const errorId = (field) => `${ids[field]}-error`;

const formRef = ref(null);
const buttonRef = ref(null);
const sentRef = ref(null);
const inputs = { name: ref(null), email: ref(null), message: ref(null) };

/*
 * Only the e-mail at first: focusing it opens the rest of the form, and the
 * button moves from beside the e-mail to the end. It closes again only when
 * every field is empty and the focus leaves the form, so nothing typed is lost.
 */
const expanded = ref(false);

// The button changes place in the grid: it glides from where it was (FLIP)
const setExpanded = async (value) => {
  if (expanded.value === value) return;
  const button = buttonRef.value;
  const first = button?.getBoundingClientRect();
  expanded.value = value;
  await nextTick();
  if (!button || !first || !isMotionAllowed.value) return;
  const last = button.getBoundingClientRect();
  button.animate(
    [
      {
        transform: `translate(${first.left - last.left}px, ${first.top - last.top}px)`,
      },
      { transform: 'none' },
    ],
    { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  );
};

const onEmailInput = () => {
  clearError('email');
  setExpanded(true);
};

// Tab out with everything empty closes. Without a relatedTarget (a click on
// something that takes no focus) it decides nothing: the click handler does
const onFocusOut = (event) => {
  const next = event.relatedTarget;
  if (next && !formRef.value?.contains(next) && isBlank.value)
    setExpanded(false);
};
onClickOutside(formRef, () => {
  if (isBlank.value) setExpanded(false);
});

// An error shakes the form; the class comes off when the shake ends
const shaking = ref(false);
const shake = async () => {
  shaking.value = false;
  await nextTick();
  shaking.value = true;
};

const onSubmit = async () => {
  const invalid = await submit();
  if (invalid) {
    await setExpanded(true);
    shake();
    inputs[invalid].value?.focus();
    return;
  }
  if (status.value === 'sent') {
    expanded.value = false;
    await nextTick();
    sentRef.value?.focus();
  } else if (status.value === 'failed') {
    shake();
  }
};

const writeAnother = async () => {
  reset();
  await nextTick();
  inputs.email.value?.focus();
};
</script>

<template>
  <main class="contact-page">
    <div class="page-container">
      <header class="page-header">
        <h1 v-fit-title class="page-title">{{ t('contact_page.title') }}</h1>
        <p class="page-subtitle">{{ t('contact_page.subtitle') }}</p>
      </header>

      <div class="contact-layout">
        <!-- Channels as a typographic index: numbered lines, no boxes -->
        <ul class="channel-index" :aria-label="t('contact_page.channels')">
          <li class="index-row">
            <span class="index-num" aria-hidden="true">01</span>
            <span class="index-body">
              <span class="index-name">{{
                t('contact_page.email_label')
              }}</span>
              <a :href="`mailto:${email}`" class="index-handle email-address"
                >{{ emailUser }}<wbr />@{{ emailDomain }}</a
              >
            </span>
            <button type="button" class="index-action" @click="copyToClipboard">
              <component :is="copied ? Check : Copy" :size="15" />
              <span>{{
                copied ? t('contact_page.copied') : t('contact_page.copy_email')
              }}</span>
            </button>
          </li>

          <li v-for="channel in channels" :key="channel.id">
            <a
              :href="channel.url"
              target="_blank"
              rel="noopener noreferrer"
              class="index-row index-link"
            >
              <span class="index-num" aria-hidden="true">{{
                channel.num
              }}</span>
              <span class="index-body">
                <span class="index-name">{{ t(channel.labelKey) }}</span>
                <span class="index-handle">{{ channel.handle }}</span>
              </span>
              <ArrowUpRight :size="22" class="index-arrow" aria-hidden="true" />
            </a>
          </li>
        </ul>

        <!-- Aura island (docs/design.md, 4.E): the rings start at the greeting and
             fade away from the letter -->
        <section class="letter" :aria-labelledby="ids.title">
          <AuraSurface />

          <div class="letter-head" data-aura-core data-aura-safe>
            <h2 :id="ids.title" class="letter-eyebrow">
              {{ t('contact_page.form_title') }}
            </h2>
            <p class="letter-hello">{{ t('contact_page.letter_hello') }}</p>
            <p class="letter-lead">{{ t('contact_page.form_lead') }}</p>
          </div>

          <div class="letter-body" data-aura-safe>
            <!-- On success the button grows over the form ("swallows" it) -->
            <Transition name="swallow" mode="out-in">
              <div v-if="status === 'sent'" key="sent" class="letter-sent">
                <p ref="sentRef" class="sent-block" tabindex="-1">
                  <Check :size="18" aria-hidden="true" />
                  <span
                    >{{ t('contact_page.sent_title') }}.
                    {{ t('contact_page.sent_text') }}</span
                  >
                </p>
                <button type="button" class="btn-line" @click="writeAnother">
                  {{ t('contact_page.send_another') }}
                </button>
              </div>

              <form
                v-else
                key="form"
                ref="formRef"
                class="contact-form"
                :class="{ 'is-open': expanded, 'is-shaking': shaking }"
                novalidate
                @submit.prevent="onSubmit"
                @focusout="onFocusOut"
                @animationend.self="shaking = false"
              >
                <div class="field field-email">
                  <label
                    :for="ids.email"
                    class="field-label"
                    :class="{ 'sr-only': !expanded }"
                    >{{ t('contact_page.field_email') }}</label
                  >
                  <input
                    :id="ids.email"
                    :ref="inputs.email"
                    v-model="fields.email"
                    type="email"
                    name="email"
                    autocomplete="email"
                    inputmode="email"
                    spellcheck="false"
                    autocapitalize="off"
                    maxlength="254"
                    required
                    class="field-input"
                    :placeholder="t('contact_page.placeholder_email')"
                    :aria-invalid="errors.email ? 'true' : undefined"
                    :aria-describedby="
                      errors.email ? errorId('email') : undefined
                    "
                    @focus="setExpanded(true)"
                    @input="onEmailInput"
                    @blur="checkField('email')"
                  />
                  <p
                    v-if="errors.email"
                    :id="errorId('email')"
                    class="field-error"
                  >
                    {{ t(errors.email) }}
                  </p>
                </div>

                <!-- The rest: closed, out of the tab order and of the
                     accessibility tree (inert) -->
                <div class="form-extra" :inert="!expanded">
                  <div class="form-extra-inner">
                    <div class="field" style="--i: 0">
                      <label :for="ids.name" class="field-label">{{
                        t('contact_page.field_name')
                      }}</label>
                      <input
                        :id="ids.name"
                        :ref="inputs.name"
                        v-model="fields.name"
                        type="text"
                        name="name"
                        autocomplete="name"
                        :maxlength="NAME_MAX"
                        required
                        class="field-input"
                        :placeholder="t('contact_page.placeholder_name')"
                        :aria-invalid="errors.name ? 'true' : undefined"
                        :aria-describedby="
                          errors.name ? errorId('name') : undefined
                        "
                        @input="clearError('name')"
                        @blur="checkField('name')"
                      />
                      <p
                        v-if="errors.name"
                        :id="errorId('name')"
                        class="field-error"
                      >
                        {{ t(errors.name) }}
                      </p>
                    </div>

                    <div class="field" style="--i: 1">
                      <label :for="ids.message" class="field-label">{{
                        t('contact_page.field_message')
                      }}</label>
                      <textarea
                        :id="ids.message"
                        :ref="inputs.message"
                        v-model="fields.message"
                        name="message"
                        rows="4"
                        :maxlength="MESSAGE_MAX"
                        required
                        class="field-input field-textarea"
                        :placeholder="t('contact_page.placeholder_message')"
                        :aria-invalid="errors.message ? 'true' : undefined"
                        :aria-describedby="
                          errors.message ? errorId('message') : undefined
                        "
                        @input="clearError('message')"
                        @blur="checkField('message')"
                      ></textarea>
                      <p
                        v-if="errors.message"
                        :id="errorId('message')"
                        class="field-error"
                      >
                        {{ t(errors.message) }}
                      </p>
                    </div>

                    <!-- Honeypot: off screen and out of the tab order; bots fill it -->
                    <div class="form-trap" aria-hidden="true">
                      <label :for="ids.trap">{{
                        t('contact_page.trap')
                      }}</label>
                      <input
                        :id="ids.trap"
                        v-model="fields.trap"
                        type="text"
                        name="_gotcha"
                        tabindex="-1"
                        autocomplete="off"
                      />
                    </div>
                  </div>
                </div>

                <button
                  ref="buttonRef"
                  type="submit"
                  class="btn-send"
                  :disabled="busy"
                >
                  <template v-if="busy">
                    <span class="dots" aria-hidden="true">
                      <span style="--d: 0"></span>
                      <span style="--d: 1"></span>
                      <span style="--d: 2"></span>
                    </span>
                    <span class="sr-only">{{
                      status === 'checking'
                        ? t('contact_page.checking')
                        : t('contact_page.sending')
                    }}</span>
                  </template>
                  <template v-else>
                    <span>{{ t('contact_page.submit') }}</span>
                    <ArrowUpRight :size="18" aria-hidden="true" />
                  </template>
                </button>
              </form>
            </Transition>

            <p class="form-status" role="status">
              <template v-if="status === 'failed'">{{
                t('contact_page.send_failed', { email })
              }}</template>
            </p>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
.contact-page {
  min-height: 100vh;
  padding: var(--page-top) var(--spacing-xl) var(--spacing-2xl)
    var(--spacing-xl);
}

.page-container {
  max-width: var(--page-width);
  margin: 0 auto;
}

.page-header {
  margin-bottom: var(--spacing-xl);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-page-title-fit);
  line-height: 1;
  color: var(--text-primary);
  margin-bottom: var(--spacing-xs);
}

.page-subtitle {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

/* Open layout: the index on the left, the letter on the right */
.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: var(--spacing-xl);
  align-items: start;
}

/* --- Channel index --- */

.channel-index {
  list-style: none;
  border-top: 1px solid var(--border-medium);
}

.index-row {
  position: relative;
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-lg) 0;
  border-bottom: 1px solid var(--border-medium);
  text-decoration: none;
  transition: padding var(--transition-base);
}

/* Hover: the brand gradient runs along the line under the row */
.index-row::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(
    to right,
    var(--primary),
    var(--neon-magenta),
    var(--neon-cyan)
  );
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--transition-smooth);
}

.index-row:hover::after,
.index-row:focus-within::after,
.index-link:focus-visible::after {
  transform: scaleX(1);
}

.index-num {
  align-self: start;
  padding-top: 0.4rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--primary-text);
}

.index-body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.index-name {
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 2.4vw, 1.75rem);
  line-height: 1.1;
  color: var(--text-primary);
  transition: transform var(--transition-base);
}

.index-row:hover .index-name,
.index-link:focus-visible .index-name {
  transform: translateX(0.5rem);
}

.index-handle {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  /* Break before the @ (<wbr>); a handle that is too long breaks anywhere
     instead of overflowing (n19) */
  overflow-wrap: anywhere;
}

.email-address {
  text-decoration: underline;
  text-decoration-color: var(--border-medium);
  text-underline-offset: 3px;
}

.email-address:hover {
  color: var(--primary-text);
  text-decoration-color: currentColor;
}

.index-arrow {
  color: var(--text-muted);
  transition:
    color var(--transition-fast),
    transform var(--transition-base);
}

.index-link:hover .index-arrow,
.index-link:focus-visible .index-arrow {
  color: var(--primary-text);
  transform: translate(3px, -3px);
}

.index-action {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2rem;
  padding: 0.25rem 0;
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-secondary);
  transition: color var(--transition-fast);
}

.index-action:hover {
  color: var(--primary-text);
}

/* --- The letter, on an aura island --- */

.letter {
  /* The greeting fits one line of the island (container units) */
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  padding: var(--spacing-xl) var(--spacing-xl) var(--spacing-lg);
  border: 1px solid var(--aura-border);
  border-radius: var(--radius-lg);
  background-color: var(--aura-bg);
}

.letter-eyebrow {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--aura-text-muted);
  margin-bottom: var(--spacing-sm);
}

/* RGB split on the greeting, like the edges of the rings */
.letter-hello {
  font-family: var(--font-heading);
  font-size: min(3.25rem, 100cqi / 12);
  line-height: 1;
  color: var(--aura-text);
  text-shadow: var(--aura-title-shadow);
}

.letter-lead {
  margin-top: var(--spacing-sm);
  max-width: 30rem;
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--aura-text-secondary);
}

/*
 * Closed: e-mail and button side by side. Open: the e-mail takes the row, the
 * rest opens below it (the row grows from 0fr) and the button goes to the end
 */
.contact-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    'email send'
    'extra extra';
  column-gap: var(--spacing-sm);
  align-items: start;
}

.contact-form.is-open {
  grid-template-areas:
    'email email'
    'extra extra'
    '. send';
}

.field-email {
  grid-area: email;
}

.form-extra {
  grid-area: extra;
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.8s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.5s ease;
}

.is-open .form-extra {
  grid-template-rows: 1fr;
  opacity: 1;
}

/* Padding and negative margin: room for the focus ring, which overflow would cut */
.form-extra-inner {
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: calc(var(--spacing-md) + 4px) 4px 4px;
  margin: 0 -4px;
}

/* The fields come in one after the other */
.form-extra .field {
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.is-open .form-extra .field {
  opacity: 1;
  transform: none;
  transition-delay: calc(0.15s + var(--i) * 0.1s);
}

.btn-send {
  grid-area: send;
}

.is-open .btn-send {
  margin-top: var(--spacing-md);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.field-label {
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--aura-text-muted);
}

/* A sunken box on the dark island. 16px on purpose: below that iOS zooms in */
.field-input {
  width: 100%;
  min-height: 3.25rem;
  padding: 0.8rem 1.1rem;
  border: 1px solid var(--aura-line);
  border-radius: var(--radius-md);
  background-color: color-mix(in srgb, var(--aura-text) 5%, transparent);
  box-shadow: inset 0 2px 6px
    color-mix(in srgb, var(--aura-bg) 70%, transparent);
  color: var(--aura-text);
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: 1.5;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.field-input::placeholder {
  color: var(--aura-text-muted);
}

.field-input:hover {
  border-color: color-mix(in srgb, var(--aura-text) 25%, transparent);
}

.field-input:focus-visible {
  outline: none;
  border-color: var(--aura-highlight);
  box-shadow:
    inset 0 2px 6px color-mix(in srgb, var(--aura-bg) 70%, transparent),
    0 0 0 3px color-mix(in srgb, var(--aura-highlight) 30%, transparent);
}

.field-input[aria-invalid='true'] {
  border-color: var(--aura-danger);
}

.field-textarea {
  min-height: 8rem;
  resize: vertical;
}

.field-error {
  font-size: var(--text-xs);
  line-height: 1.5;
  color: var(--aura-danger);
}

.form-trap {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.btn-send {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-width: 9rem;
  min-height: 3.25rem;
  padding: 0 1.75rem;
  border-radius: var(--radius-md);
  background-color: var(--primary);
  color: var(--text-on-primary);
  font-size: var(--text-sm);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: var(--shadow-glow);
  transition: background-color var(--transition-fast);
}

.btn-send:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.btn-send:disabled {
  cursor: progress;
}

/* Sending: three dots bouncing */
.dots {
  display: inline-flex;
  gap: 0.35rem;
}

.dots span {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: var(--radius-full);
  background-color: currentColor;
  animation: dot 0.6s ease-in-out infinite;
  animation-delay: calc(var(--d) * 0.15s);
}

@keyframes dot {
  0%,
  100% {
    transform: none;
  }

  50% {
    transform: translateY(-5px);
  }
}

.is-shaking {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%,
  100% {
    transform: none;
  }

  15%,
  45% {
    transform: translateX(-10px);
  }

  30%,
  60% {
    transform: translateX(10px);
  }

  75% {
    transform: translateX(-5px);
  }

  90% {
    transform: translateX(5px);
  }
}

.form-status:empty {
  display: none;
}

.form-status {
  margin-top: var(--spacing-md);
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--aura-danger);
  overflow-wrap: anywhere;
}

.letter-sent {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.sent-block {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-radius: var(--radius-md);
  background-color: var(--primary);
  box-shadow: var(--shadow-glow);
  color: var(--text-on-primary);
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: 1.5;
}

.sent-block:focus {
  outline: none;
}

.btn-line {
  padding: 0.25rem 0;
  border-bottom: 1px solid var(--aura-line);
  color: var(--aura-text);
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: border-color var(--transition-fast);
}

.btn-line:hover {
  border-bottom-color: var(--aura-highlight);
}

.swallow-enter-active,
.swallow-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.swallow-enter-from,
.swallow-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* Narrow island: one column, the button under the e-mail */
@container (max-width: 26rem) {
  .contact-form,
  .contact-form.is-open {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'email'
      'extra'
      'send';
  }

  .btn-send {
    margin-top: var(--spacing-sm);
  }
}

@media (max-width: 900px) {
  .contact-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-lg);
  }
}

@media (max-width: 768px) {
  .contact-page {
    padding: var(--page-top-compact) var(--spacing-md) var(--spacing-xl)
      var(--spacing-md);
  }

  .index-row {
    grid-template-columns: 2rem minmax(0, 1fr) auto;
    padding: var(--spacing-md) 0;
  }

  .letter {
    padding: var(--spacing-lg) var(--spacing-md);
  }
}
</style>

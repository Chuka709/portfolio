'use client'

import React, { useActionState, useEffect, useRef } from 'react'

import buttonStyles from '@/components/ui/Button.module.css'
import { CheckField, Field, HoneypotField } from '@/components/ui/Field'
import { INTENT_VALUES, LIMITS } from '@/lib/inquiryLimits'

import { type ContactState, submitInquiry } from './contactActions'
import styles from './contact.module.css'

/**
 * Маягт: JS-гүй ч ажиллана (server action, progressive enhancement). Зорилгын анхдагч сонголтгүй;
 * ?intent=project гэх мэтээр ирвэл тэрийг сонгоно. «Төсөв» нь зөвхөн «Төсөл захиалах» үед (CSS :has).
 */
export type ContactFormText = {
  locale: 'mn' | 'en'
  name: string
  email: string
  budget: string
  budgetHint: string
  message: string
  consent: string
  sending: string
  submit: string
  note: string
  sentTitle: string
  sentText: string
  optional: string
  honeypot: string
  privacy: string
}

export function ContactForm({
  intents,
  privacyHref,
  text: x,
}: {
  /** Зорилгын радио товчнууд (серверт render хийсэн, клиент багцад орохгүй). */
  intents: React.ReactNode
  privacyHref?: string
  /** Хэлний бичвэрүүд серверээс (толь клиент багцад орохгүй). */
  text: ContactFormText
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitInquiry, {
    status: 'idle',
  })
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const errors = state.status === 'error' ? (state.errors ?? {}) : {}
  const values = state.status === 'error' ? state.values : undefined

  // Холбоосоор ирсэн зорилгыг сонгоно (DOM; static хуудас тул серверт query алга).
  useEffect(() => {
    const intent = new URLSearchParams(window.location.search).get('intent')
    if (!intent || !(INTENT_VALUES as readonly string[]).includes(intent)) return
    const input = formRef.current?.querySelector<HTMLInputElement>(
      `input[name="intent"][value="${intent}"]`,
    )
    if (input && !formRef.current?.querySelector('input[name="intent"]:checked'))
      input.checked = true
  }, [])

  // Илгээсний дараа фокусыг төлөв рүү (дэлгэц уншигч, гар).
  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  if (state.status === 'sent') {
    return (
      <div className={styles.sent}>
        <p ref={statusRef} tabIndex={-1} role="status" className={styles.sentTitle}>
          {x.sentTitle}
        </p>
        <p>{x.sentText}</p>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      action={action}
      className={styles.form}
      key={values ? JSON.stringify(values) : 'new'}
    >
      <input type="hidden" name="locale" value={x.locale} />
      <div aria-describedby={errors.intent ? 'intent-error' : undefined}>
        {intents}
        {errors.intent && (
          <p id="intent-error" className={styles.error} role="alert">
            {errors.intent}
          </p>
        )}
      </div>

      <div className={styles.row}>
        <Field
          label={x.name}
          name="name"
          maxLength={LIMITS.name}
          autoComplete="name"
          defaultValue={values?.name}
          error={errors.name}
        />
        <Field
          label={x.email}
          name="email"
          type="email"
          maxLength={LIMITS.email}
          autoComplete="email"
          inputMode="email"
          defaultValue={values?.email}
          error={errors.email}
        />
      </div>
      <Field
        className={styles.budget}
        label={x.budget}
        name="budget"
        optional
        optionalLabel={x.optional}
        maxLength={LIMITS.budget}
        hint={x.budgetHint}
        defaultValue={values?.budget}
        error={errors.budget}
      />
      <Field
        as="textarea"
        label={x.message}
        name="message"
        minLength={LIMITS.messageMin}
        maxLength={LIMITS.message}
        rows={6}
        defaultValue={values?.message}
        error={errors.message}
      />
      <CheckField name="consent" required label={x.consent} />
      {errors.consent && (
        <p className={styles.error} role="alert">
          {errors.consent}
        </p>
      )}
      <HoneypotField label={x.honeypot} />

      {state.status === 'error' && (
        <p ref={statusRef} tabIndex={-1} role="alert" className={styles.formError}>
          {state.message}
        </p>
      )}
      <div className={styles.submit}>
        {/* Button-ийн ижил загвар; бүрэлдэхүүнийг импортлохгүй (клиент багц бага). */}
        <button
          type="submit"
          className={`${buttonStyles.button} ${buttonStyles.primary} ${buttonStyles.lg}`}
          disabled={pending}
        >
          {pending ? x.sending : x.submit}
        </button>
        <p className={styles.note}>
          {x.note}
          {privacyHref && (
            <>
              {' '}
              <a href={privacyHref}>{x.privacy}</a>
            </>
          )}
        </p>
      </div>
    </form>
  )
}

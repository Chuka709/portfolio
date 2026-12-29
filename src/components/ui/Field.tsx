import React from 'react'

import { cx } from '@/lib/cx'

import styles from './Field.module.css'

type Base = {
  label: string
  name: string
  id?: string
  hint?: string
  /** Серверийн шалгалтын алдааны мессеж. */
  error?: string
  optional?: boolean
  /** «(заавал биш)» тэмдэглэгээний текст (хэлээр). */
  optionalLabel?: string
  className?: string
}

type InputProps = Base & { as?: 'input' } & Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'name' | 'id' | 'className'
  >
type TextareaProps = Base & { as: 'textarea' } & Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    'name' | 'id' | 'className'
  >
type SelectProps = Base & {
  as: 'select'
  options: { value: string; label: string }[]
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'id' | 'className'>

/**
 * Маягтын талбар: label + талбар + тайлбар/алдаа (aria-describedby, aria-invalid).
 * maxLength-ийг заавал өгөх (серверийн zod шалгалттай ижил хязгаар).
 */
export function Field(props: InputProps | TextareaProps | SelectProps) {
  const { label, name, id: idProp, hint, error, optional, optionalLabel, className } = props
  const id = idProp ?? `field-${name}`
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    name,
    className: styles.control,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    required: !optional,
  }

  let control: React.ReactNode
  if (props.as === 'textarea') {
    const {
      as: _a,
      label: _l,
      name: _n,
      id: _i,
      hint: _h,
      error: _e,
      optional: _o,
      optionalLabel: _ol,
      className: _c,
      ...rest
    } = props
    control = <textarea rows={5} {...rest} {...common} />
  } else if (props.as === 'select') {
    const {
      as: _a,
      label: _l,
      name: _n,
      id: _i,
      hint: _h,
      error: _e,
      optional: _o,
      optionalLabel: _ol,
      className: _c,
      options,
      ...rest
    } = props
    control = (
      <select {...rest} {...common}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    )
  } else {
    const {
      as: _a,
      label: _l,
      name: _n,
      id: _i,
      hint: _h,
      error: _e,
      optional: _o,
      optionalLabel: _ol,
      className: _c,
      type = 'text',
      ...rest
    } = props
    control = <input type={type} {...rest} {...common} />
  }

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {optional && <span className={styles.optional}>{optionalLabel ?? '(заавал биш)'}</span>}
      </label>
      {control}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** Зөвшөөрлийн checkbox (жишээ: хувийн мэдээлэл ашиглахыг зөвшөөрөх). */
export function CheckField({
  label,
  name,
  required,
  defaultChecked,
}: {
  label: React.ReactNode
  name: string
  required?: boolean
  defaultChecked?: boolean
}) {
  return (
    <label className={styles.check}>
      <input type="checkbox" name={name} required={required} defaultChecked={defaultChecked} />
      <span>{label}</span>
    </label>
  )
}

/** Bot барих хоосон талбар. Сервер талд утгатай ирвэл хүсэлтийг чимээгүй хаяна. */
export function HoneypotField({
  name = 'website',
  label = 'Энэ талбарыг хоосон үлдээнэ үү',
}: {
  name?: string
  label?: string
}) {
  return (
    <div className={styles.honeypot} aria-hidden="true">
      <label htmlFor={`hp-${name}`}>{label}</label>
      <input id={`hp-${name}`} type="text" name={name} tabIndex={-1} autoComplete="off" />
    </div>
  )
}

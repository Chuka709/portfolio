import Link from 'next/link'
import React from 'react'

import { cx, isExternal, safeHref } from '@/lib/ui'

import styles from './Button.module.css'
import { Icon } from './Icon'

type Variant = 'primary' | 'secondary' | 'inverse' | 'ghostInverse'

type Common = {
  variant?: Variant
  size?: 'md' | 'lg'
  block?: boolean
  /** Баруун талд сум (гадагш холбоос бол ↗). */
  arrow?: boolean
  className?: string
  children: React.ReactNode
}

type LinkProps = Common & {
  href: string
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'>

type ButtonProps = Common & {
  href?: undefined
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

/**
 * Товч. href өгвөл холбоос (дотоод бол next/link, гадаад бол rel=noopener noreferrer),
 * үгүй бол <button type="button">. Аюултай href (javascript: г.м.) идэвхгүй болно.
 */
export function Button(props: LinkProps | ButtonProps) {
  const { variant = 'primary', size = 'md', block, arrow, className, children } = props
  const cls = cx(
    styles.button,
    styles[variant],
    size === 'lg' && styles.lg,
    block && styles.block,
    className,
  )

  if (props.href !== undefined) {
    const {
      href,
      variant: _v,
      size: _s,
      block: _b,
      arrow: _a,
      className: _c,
      children: _ch,
      ...rest
    } = props
    const safe = safeHref(href)
    const external = safe ? isExternal(safe) : false
    const content = (
      <>
        {children}
        {arrow && (
          <Icon name={external ? 'arrow-up-right' : 'arrow-right'} className={styles.arrow} />
        )}
      </>
    )
    if (!safe) {
      return (
        <span className={cls} aria-disabled="true">
          {content}
        </span>
      )
    }
    if (external) {
      return (
        <a {...rest} href={safe} className={cls} rel="noopener noreferrer">
          {content}
        </a>
      )
    }
    return (
      <Link {...rest} href={safe} className={cls}>
        {content}
      </Link>
    )
  }

  const {
    variant: _v,
    size: _s,
    block: _b,
    arrow: _a,
    className: _c,
    children: _ch,
    type = 'button',
    ...rest
  } = props
  return (
    <button {...rest} type={type} className={cls}>
      {children}
      {arrow && <Icon name="arrow-right" className={styles.arrow} />}
    </button>
  )
}

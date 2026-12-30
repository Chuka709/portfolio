import { readFileSync } from 'node:fs'
import path from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AdminIcon, AdminLogo } from '@/components/admin/BrandGraphics'
import { MARK_RIDGE } from '@/lib/logoMark'

const root = path.resolve(__dirname, '../..')
const read = (p: string) => readFileSync(path.join(root, p), 'utf8')

describe('админы лого «Нурууны м»', () => {
  it('лого ба тэмдэг сайтын дүрстэй, өнгө нь токены классаар (hex-гүй)', () => {
    const logo = renderToStaticMarkup(createElement(AdminLogo))
    const icon = renderToStaticMarkup(createElement(AdminIcon))
    for (const html of [logo, icon]) {
      expect(html).toContain(`d="${MARK_RIDGE}"`)
      expect(html).toContain('pf-mark__sun')
      expect(html).not.toMatch(/#[0-9a-f]{3,6}/i)
    }
    expect(logo).toContain('pf-logo')
    expect(icon).toContain('graphic-icon')
  })

  it('favicon сайтын тэмдэгтэй ижил дүрстэй', () => {
    expect(read('src/app/icon.svg')).toContain(`d="${MARK_RIDGE}"`)
  })

  it('Payload-ийн тохиргоо ба importMap лого, тэмдэг, энгийн avatar-ыг заана', () => {
    const config = read('src/payload.config.ts')
    const importMap = read('src/app/(payload)/admin/importMap.js')
    expect(config).toContain("avatar: 'default'")
    for (const key of [
      '/components/admin/BrandGraphics#AdminIcon',
      '/components/admin/BrandGraphics#AdminLogo',
    ]) {
      expect(config).toContain(`'${key}'`)
      expect(importMap).toContain(`"${key}":`)
    }
  })
})

import React from 'react'

import styles from './Blocks.module.css'

/**
 * Нийтэлсэн төсөл байхгүй үед hero-гийн баруун талыг дүүргэх чимэглэл: «Нурууны м» тэмдгийн
 * нуруу, нар, цаасны зураас. Статик SVG, JS-гүй, өнгө нь токеноос; зөвхөн desktop-д харагдана.
 */
export function HeroArt() {
  return (
    <svg className={styles.heroArt} viewBox="0 0 560 420" aria-hidden="true" focusable="false">
      <g className={styles.artPaper}>
        <path d="M24 352h512M24 376h512M24 400h512" />
      </g>
      <circle className={styles.artSun} cx="436" cy="96" r="26" />
      <path className={styles.artFar} d="M24 300l78-62 54 34 82-88 70 58 64-40 96 74 68-36" />
      <path className={styles.artMid} d="M24 330l92-78 60 40 92-104 78 74 74-48 116 116" />
      <path className={styles.artNear} d="M150 336v-92l64-88 56 74 56-74 64 88v92" />
    </svg>
  )
}

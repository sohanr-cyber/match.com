import React from 'react'

export default function Logo2 ({ className }) {
  return <svg className={className} viewBox='0 0 48 48' fill='none' aria-hidden='true' focusable='false'>
    <rect x='1' y='1' width='46' height='46' rx='15' fill='var(--brand-ink-deep)' />
    <path d='M24 35s-13-7.5-13-16a7 7 0 0 1 13-3.6A7 7 0 0 1 37 19c0 8.5-13 16-13 16Z' stroke='var(--brand-gold)' strokeWidth='2' strokeLinejoin='round' />
    <path d='M25 12a8 8 0 0 0 0 16 8 8 0 0 0 5.4-2.1A8.5 8.5 0 0 1 25 12Z' fill='var(--brand-gold)' />
    <circle cx='32' cy='13' r='1.5' fill='var(--btn-foreground)' />
  </svg>
}
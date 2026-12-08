import React from 'react'
import { getProfessionCategory, professionCategories } from '@/utility/professions'
import styles from '@/styles/Profile/Update/Basic.module.css'

export default function ProfessionFields ({ value, onChange, ln, id }) {
  const category = getProfessionCategory(value)
  const bn = ln === 'bn'
  return <>
    <div className={styles.field}>
      <label htmlFor={`${id}-category`}>{bn ? 'কাজের ধরন (আবশ্যক)' : 'Type of work (required)'}</label>
      <select id={`${id}-category`} value={category} required onChange={event => {
        const nextCategory = event.target.value
        onChange({ ...value, professionCategory: nextCategory })
      }}>
        <option value=''>{bn ? 'কাজের ধরন বেছে নিন' : 'Choose a type of work'}</option>
        {professionCategories.map(item => <option key={item.value} value={item.value}>{bn ? item.bn : item.en}</option>)}
      </select>
    </div>
    <div className={styles.field}>
      <label htmlFor={`${id}-title`}>{bn ? 'পেশা / পদবী / কাজের বিবরণ' : 'Profession / job title / work details'}</label>
      <input id={`${id}-title`} type='text' maxLength={150}
        value={value.profession || ''}
        onChange={event => onChange({ ...value, professionCategory: category, profession: event.target.value })}
        placeholder={bn ? 'যেমন সহকারী শিক্ষক, সফটওয়্যার ইঞ্জিনিয়ার' : 'e.g. Assistant teacher, Software engineer'} />
    </div>
  </>
}

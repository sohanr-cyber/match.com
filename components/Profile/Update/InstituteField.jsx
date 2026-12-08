import { useRef, useState } from 'react'
import { getText } from '@/Translation/profile'
import styles from '@/styles/Profile/Update/Basic.module.css'
import { instituteOptions } from '@/utility/profile-education'

const OTHER = '__other_institute__'

export default function InstituteField ({ id, ln, value, onChange }) {
  const [query, setQuery] = useState('')
  const [editingOther, setEditingOther] = useState(false)
  const selectRef = useRef(null)
  const bn = ln === 'bn' || ln === 'fr'
  const search = query.trim().normalize().toLowerCase()
  const name = !value || value === 'Not Selected' ? '' : value
  const selected = instituteOptions.find(option => option.name === name)
  const isOther = editingOther || Boolean(name && !selected)
  const matches = instituteOptions
    .filter(option => option.searchText.includes(search))
    .sort((first, second) => Number(second.shortName === search) - Number(first.shortName === search))

  function selectInstitute (event) {
    const choice = event.target.value
    setEditingOther(choice === OTHER)
    onChange(choice === OTHER ? '' : choice)
    setQuery('')
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{getText('uni', ln)} ({getText('optional', ln)})</label>
      <input
        type="search"
        value={query}
        aria-label={bn ? 'কলেজ বা বিশ্ববিদ্যালয় খুঁজুন' : 'Search colleges or universities'}
        aria-controls={id}
        placeholder={bn ? 'নাম বা সংক্ষিপ্ত নাম লিখুন' : 'Search by name or abbreviation'}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter') {
            event.preventDefault()
            selectRef.current?.focus()
          }
        }}
      />
      <select ref={selectRef} id={id} value={isOther ? OTHER : selected?.name || ''} onChange={selectInstitute}>
        <option value="">{bn ? 'প্রতিষ্ঠান নির্বাচন করুন' : 'Select an institution'}</option>
        {selected && !matches.includes(selected) && (
          <option value={selected.name}>{selected.label}</option>
        )}
        {matches.map(option => (
          <option key={option.name} value={option.name}>{option.label}</option>
        ))}
        {matches.length === 0 && (
          <option disabled>{bn ? 'কোনো প্রতিষ্ঠান পাওয়া যায়নি' : 'No matching institutions'}</option>
        )}
        <option value={OTHER}>{getText('others', ln)}</option>
      </select>
      {isOther && (
        <>
          <label htmlFor={`${id}-other`}>{bn ? 'প্রতিষ্ঠানের নাম' : 'Institution name'}</label>
          <input
            id={`${id}-other`}
            type="text"
            value={name}
            onChange={event => {
              setEditingOther(true)
              onChange(event.target.value)
            }}
          />
        </>
      )}
    </div>
  )
}

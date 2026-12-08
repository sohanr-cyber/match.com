import React, { useRef } from 'react';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  educationTypeOptions, educationTypeLabel, getEducationLevels, getEducationLevel,
  educationFocusLabels, educationGroups, educationGroupLabels, emptyEducationEntry,
} from '@/utility/education';
import { instituteOptions } from '@/utility/institutes';
import styles from '@/styles/Profile/Update/Basic.module.css';

const selectableEducationTypes = educationTypeOptions.filter(([value]) => value !== 'English Medium');

export default function EducationEntries({ entries, onChange, ln }) {
  const bn = ln === 'bn';
  const nextId = useRef(entries.length);
  const keys = useRef(entries.map((_, index) => index));
  const controls = useRef(new Map());
  const updateEntry = (index, changes) => {
    onChange(entries.map((entry, position) => position === index ? { ...entry, ...changes } : entry));
  };
  const add = () => {
    const key = nextId.current++;
    keys.current.push(key);
    onChange([...entries, emptyEducationEntry()]);
    requestAnimationFrame(() => controls.current.get(key)?.focus());
  };
  const remove = index => {
    const focusKey = keys.current[index + 1] ?? keys.current[index - 1];
    keys.current.splice(index, 1);
    onChange(entries.filter((_, position) => position !== index));
    requestAnimationFrame(() => controls.current.get(focusKey)?.focus());
  };
  return <div className={styles.educationEntries}>
    {entries.map((entry, index) => {
      const key = keys.current[index];
      const prefix = `qualification-${key}`;
      const config = getEducationLevel(entry);
      const levels = getEducationLevels(entry.educationType);
      const focusLabel = config[3] === 'group'
        ? ['বিভাগ বা সেকশন', 'Group / Section']
        : config[3] === 'department'
          ? ['বিভাগ / ডিপার্টমেন্ট', 'Department']
          : educationFocusLabels[config[3]];
      const title = index === 0
        ? (bn ? 'শিক্ষা' : 'Education')
        : (bn ? `অতিরিক্ত যোগ্যতা ${index}` : `Additional qualification ${index}`);
      return <fieldset className={styles.educationEntry} key={key}>
        <legend className={styles.educationLegend}><span className={styles.educationLegendRow}><span>{title}</span>
        {entries.length > 1 && <span className={styles.educationActions}>
          {index > 0 && <button type="button" onClick={() => {
            const reordered = [...entries];
            const [selected] = reordered.splice(index, 1);
            reordered.unshift(selected);
            const [selectedKey] = keys.current.splice(index, 1);
            keys.current.unshift(selectedKey);
            onChange(reordered);
          }}>{bn ? 'সাম্প্রতিক শিক্ষা হিসেবে রাখুন' : 'Set as most recent'}</button>}
          <button type="button" aria-label={bn ? `${title} সরান` : `Remove ${title}`} onClick={() => remove(index)}>
            <DeleteOutlineIcon fontSize="small" aria-hidden="true" />
          </button>
        </span>}</span></legend>
        <div className={styles.educationGrid}>
          <div className={styles.field}>
            <label htmlFor={`${prefix}-type`}>{bn ? 'শিক্ষার ধরন' : 'Education type'} *</label>
            <select id={`${prefix}-type`} required value={entry.educationType}
              ref={control => { if (control) controls.current.set(key, control); else controls.current.delete(key); }}
              onChange={event => updateEntry(index, {
                educationType: event.target.value, level: "", subject: "", session: "", passingYear: "",
              })}>
              <option value="">{bn ? 'বেছে নিন' : 'Choose one'}</option>
              {entry.educationType && !selectableEducationTypes.some(item => item[0] === entry.educationType) &&
                <option value={entry.educationType}>{educationTypeLabel(entry.educationType, ln)}</option>}
              {selectableEducationTypes.map(([value]) => <option key={value} value={value}>
                {bn && value === 'Alia' ? 'আলিয়া' : bn && value === 'Koumi' ? 'কওমি' : educationTypeLabel(value, ln)}
              </option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor={`${prefix}-level`}>{bn ? 'শিক্ষার স্তর' : 'Education level'} *</label>
            <select id={`${prefix}-level`} required disabled={!entry.educationType} value={entry.level}
              onChange={event => updateEntry(index, {
                level: event.target.value, subject: '', session: '', passingYear: '',
              })}>
              <option value="">{bn ? 'বেছে নিন' : 'Choose one'}</option>
              {entry.level && !levels.some(item => item[0] === entry.level) &&
                <option value={entry.level}>{entry.level}</option>}
              {levels.map(item => <option key={item[0]} value={item[0]}>{item[bn ? 1 : 2]}</option>)}
            </select>
          </div>
          {entry.level && <>
            <div className={styles.field}>
              <label htmlFor={`${prefix}-status`}>{bn ? 'পড়াশোনার অবস্থা' : 'Study status'} *</label>
              <select id={`${prefix}-status`} required value={entry.studyStatus}
                onChange={event => updateEntry(index, { studyStatus: event.target.value, passingYear: '' })}>
                <option value="">{bn ? 'বেছে নিন' : 'Choose one'}</option>
                <option value="in_progress">{bn ? 'চলমান' : 'In progress'}</option>
                <option value="completed">{bn ? 'সম্পন্ন' : 'Completed'}</option>
              </select>
            </div>
            {focusLabel && <div className={styles.field}>
              <label htmlFor={`${prefix}-subject`}>{focusLabel[bn ? 0 : 1]}</label>
              {config[3] === 'group' ? <select id={`${prefix}-subject`} value={entry.subject || ''}
                onChange={event => updateEntry(index, { subject: event.target.value })}>
                <option value="">{bn ? 'বেছে নিন (ঐচ্ছিক)' : 'Choose one (optional)'}</option>
                {entry.subject && !educationGroups.includes(entry.subject) && <option value={entry.subject}>{entry.subject}</option>}
                {educationGroups.map((group, position) => <option key={group} value={group}>{bn ? educationGroupLabels[position] : group}</option>)}
              </select> : <input id={`${prefix}-subject`} maxLength={150} value={entry.subject || ''}
                onChange={event => updateEntry(index, { subject: event.target.value })} />}
            </div>}
            <div className={styles.field}>
              <label htmlFor={`${prefix}-institute`}>{bn ? 'প্রতিষ্ঠান' : 'Institution'}</label>
              <input id={`${prefix}-institute`} list="education-institute-options" maxLength={150}
                value={entry.institute || ''} placeholder={bn ? 'নাম লিখুন বা বেছে নিন' : 'Type or choose an institution'}
                onChange={event => updateEntry(index, { institute: event.target.value })} />
            </div>
            {config[4] === 'session' && <div className={styles.field}>
              <label htmlFor={`${prefix}-session`}>{bn ? 'শুরুর সেশন' : 'Starting session'}</label>
              <input id={`${prefix}-session`} maxLength={20} value={entry.session || ''}
                placeholder={bn ? 'যেমন ২০২১–২২' : 'e.g. 2021–22'}
                onChange={event => updateEntry(index, { session: event.target.value })} />
            </div>}
            {entry.studyStatus === 'completed' && <div className={styles.field}>
              <label htmlFor={`${prefix}-year`}>{bn ? 'পাসের বছর' : 'Passing year'}</label>
              <input id={`${prefix}-year`} inputMode="numeric" pattern="[0-9০-৯]{4}" maxLength={4}
                value={entry.passingYear || ''} placeholder={bn ? 'যেমন ২০২৪' : 'e.g. 2024'}
                onChange={event => updateEntry(index, { passingYear: event.target.value })} />
            </div>}
          </>}
        </div>
      </fieldset>;
    })}
    <datalist id="education-institute-options">
      {instituteOptions.map(({ name, label }) => <option key={name} value={label} />)}
    </datalist>
    <button type="button" className={styles.addEducation} onClick={add}>
      {bn ? '+ আরও যোগ্যতা যোগ করুন' : '+ Add another qualification'}
    </button>
    <p className={styles.professionHelp}>{bn ? '* চিহ্নিত ঘরগুলো আবশ্যক।' : 'Fields marked * are required.'}</p>
  </div>;
}

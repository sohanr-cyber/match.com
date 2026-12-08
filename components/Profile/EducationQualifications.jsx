import FieldIcon from './FieldIcon'
import React from 'react';
import {
  getEducationEntries, educationLevelLabel, educationTypeLabel, getEducationLevel,
  educationFocusLabels, educationGroups, educationGroupLabels,
} from '@/utility/education';
import { formatInstituteName } from '@/utility/institutes';
import styles from '@/styles/Profile/Personal.module.css';

export default function EducationQualifications({ education, profile, ln }) {
  const bn = ln === 'bn';
  const entries = getEducationEntries(education, profile);
  return <div className={styles.qualifications}>
    {entries.filter(entry => entry.level || entry.educationType).map((entry, index) => {
      const config = getEducationLevel(entry);
      const groupIndex = educationGroups.indexOf(entry.subject);
      const subject = config[3] === 'group' && bn && groupIndex >= 0
        ? educationGroupLabels[groupIndex] : entry.subject;
      const fields = [
        [bn ? 'শিক্ষার ধরন' : 'Education type', educationTypeLabel(entry.educationType, ln)],
        [bn ? 'পড়াশোনার অবস্থা' : 'Study status', entry.studyStatus && (entry.studyStatus === 'in_progress'
          ? (bn ? 'চলমান' : 'In progress') : (bn ? 'সম্পন্ন' : 'Completed'))],
        [educationFocusLabels[config[3]]?.[bn ? 0 : 1] || (bn ? 'বিষয়' : 'Subject'), subject],
        [bn ? 'প্রতিষ্ঠান' : 'Institution', formatInstituteName(entry.institute || '')],
        [bn ? 'শুরুর সেশন' : 'Starting session', entry.session],
        [bn ? 'পাসের বছর' : 'Passing year', entry.passingYear],
      ];
      return <section key={index} className={styles.qualification}>
        <h3>{educationLevelLabel(entry, ln) || (bn ? 'শিক্ষা' : 'Education')}</h3>
        {fields.filter(([, value]) => value).map(([label, value]) => <div className={styles.flex} key={label}>
          <div className={styles.key}><FieldIcon field={label} />{label}</div><div className={styles.value}>{value}</div>
        </div>)}
      </section>;
    })}
  </div>;
}

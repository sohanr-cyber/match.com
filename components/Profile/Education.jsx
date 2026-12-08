import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/SchoolRounded'
import { professionCategoryLabel } from "@/utility/professions";
import EducationQualifications from "./EducationQualifications";
import React, { useState } from "react";
import styles from "../../styles/Profile/Personal.module.css";
import { getText } from "@/Translation/profile";
import Ln from "../utils/Ln";
import { isEducationValid } from "@/utility/validator";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { useRouter } from "next/router";

const Ecucation = ({ education, ln, profile, myProfile }) => {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.heading}
        style={!isEducationValid(education) ? { background: "red" } : {}}
      >
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize="small" /></span><span>{getText("ec", ln)}</span></div>
        <div className={styles.flex}>
          {myProfile && (
            <div
              className={styles.updateIcon}
              onClick={() =>
                router.push(
                  `/profile/update/${router.query.id}?update=education`,
                )
              }
            >
              <EditNoteIcon />
            </div>
          )}
          <button type="button"
            className={styles.toggle}
            onClick={() => setOpen((prev) => !prev)} aria-expanded={open} aria-label={ln === "bn" ? (open ? "সেকশন বন্ধ করুন" : "সেকশন খুলুন") : (open ? "Close section" : "Open section")}>
            {open ? "−" : "+"}
          </button>
        </div>
      </div>
      {open && (
        <div className={styles.details}>
          <EducationQualifications education={education || {}} profile={profile} ln={ln} />
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="ocupation" />{getText("ocupation", ln)} </div>
            <div className={styles.value}>
              {professionCategoryLabel(profile?.professionCategory, ln)}
              {profile?.professionCategory && profile?.profession ? " · " : ""}
              <Ln
                item={
                  profile?.professionCategory
                    ? profile.profession || ""
                    : profile?.profession || education?.profession || "_____"
                }
              />{" "}
            </div>
          </div>
          {(education?.additionalCareers || []).map((career, index) => (
            <div className={styles.flex} key={career._id || index}>
              <div className={styles.key}><FieldIcon field='career' />{ln === 'bn' ? 'অতিরিক্ত কর্মজীবন' : 'Additional career'}</div>
              <div className={styles.value}>
                {professionCategoryLabel(career.professionCategory, ln)}
                {career.professionCategory && career.profession ? ' · ' : ''}
                {career.profession && <Ln item={career.profession} />}
              </div>
            </div>
          ))}
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="income" />{getText("income", ln)}</div>
            <div className={styles.value}> {education?.income ?? "_____"} </div>
          </div>

          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="skills" />{getText("skills", ln)} </div>
            <div className={styles.value}> {education?.skills || "_____"} </div>
          </div>
          {education?.ssc && <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="ssc" />{getText("ssc", ln)}</div>
            <div className={styles.value}>{education.ssc}</div>
          </div>}
          {education?.hsc && <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="hsc" />{getText("hsc", ln)}</div>
            <div className={styles.value}>{education.hsc}</div>
          </div>}

          {education?.hons && (
            <div className={styles.flex}>
              <div className={styles.key}><FieldIcon field="hons" />{getText("hons", ln)}: </div>
              <div className={styles.value}>{education?.hons || "_____"}</div>
            </div>
          )}

          {education?.masters && (
            <div className={styles.flex}>
              <div className={styles.key}><FieldIcon field="master" />{getText("master", ln)} </div>
              <div className={styles.value}>
                {education?.masters || "_____"}
              </div>
            </div>
          )}

          {profile.gender == "Female" && (
            <>
              {" "}
              <div className={styles.flex}>
                <div className={styles.key}><FieldIcon field="jobAfter" />{getText("jobAfter", ln)} </div>
                <div className={styles.value}>
                  {education?.jobAfter || "_____"}
                </div>
              </div>
              <div className={styles.flex}>
                <div className={styles.key}><FieldIcon field="studyAfter" />{getText("studyAfter", ln)} </div>
                <div className={styles.value}>
                  {education?.studyAfter || "_____"}
                </div>
              </div>
            </>
          )}

          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="moreEC" />{getText("moreEC", ln)} </div>
            <div className={styles.value}>{education?.more || "_____"}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ecucation;

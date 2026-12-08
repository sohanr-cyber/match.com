import { professionCategoryLabel } from "@/utility/professions";
import { formatInstituteName } from "@/utility/institutes";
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
        <div className={styles.title}>{getText("ec", ln)}</div>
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
          <div
            className={styles.toggle}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? "-" : "+"}
          </div>
        </div>
      </div>
      {open && (
        <div className={styles.details}>
          <div className={styles.flex}>
            <div className={styles.key}>{getText("education", ln)} </div>
            <div className={styles.value}>
              <Ln
                item={profile?.education || education?.education || "_____"}
              />
            </div>
          </div>
          {education?.studyStatus && (
            <div className={styles.flex}>
              <div className={styles.key}>
                {ln === "bn" ? "পড়াশোনার অবস্থা" : "Study status"}
              </div>
              <div className={styles.value}>
                {education.studyStatus === "in_progress"
                  ? ln === "bn"
                    ? "চলমান"
                    : "In progress"
                  : ln === "bn"
                    ? "সম্পন্ন"
                    : "Completed"}
              </div>
            </div>
          )}
          {education?.subject && (
            <div className={styles.flex}>
              <div className={styles.key}>
                {ln === "bn" ? "বিষয় / বিভাগ" : "Subject / department"}
              </div>
              <div className={styles.value}>{education.subject}</div>
            </div>
          )}
          <div className={styles.flex}>
            <div className={styles.key}>{getText("ocupation", ln)} </div>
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
          <div className={styles.flex}>
            <div className={styles.key}>{getText("income", ln)}</div>
            <div className={styles.value}> {education?.income || "_____"} </div>
          </div>

          <div className={styles.flex}>
            <div className={styles.key}>{getText("skills", ln)} </div>
            <div className={styles.value}> {education?.skills || "_____"} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}>{getText("uni", ln)} </div>
            <div className={styles.value}>
              {formatInstituteName(
                profile?.institute || education?.institute || "_____",
              )}{" "}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}>{getText("session", ln)} </div>
            <div className={styles.value}>
              {profile?.session || education?.session || "_____"}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}>{getText("ssc", ln)} </div>
            <div className={styles.value}>{education?.ssc || "_____"}</div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}>{getText("hsc", ln)}</div>
            <div className={styles.value}>{education?.hsc || "_____"}</div>
          </div>

          {education?.hons && (
            <div className={styles.flex}>
              <div className={styles.key}>{getText("hons", ln)}: </div>
              <div className={styles.value}>{education?.hons || "_____"}</div>
            </div>
          )}

          {education?.masters && (
            <div className={styles.flex}>
              <div className={styles.key}>{getText("master", ln)} </div>
              <div className={styles.value}>
                {education?.masters || "_____"}
              </div>
            </div>
          )}

          {profile.gender == "Female" && (
            <>
              {" "}
              <div className={styles.flex}>
                <div className={styles.key}>{getText("jobAfter", ln)} </div>
                <div className={styles.value}>
                  {education?.jobAfter || "_____"}
                </div>
              </div>
              <div className={styles.flex}>
                <div className={styles.key}>{getText("studyAfter", ln)} </div>
                <div className={styles.value}>
                  {education?.studyAfter || "_____"}
                </div>
              </div>
            </>
          )}

          <div className={styles.flex}>
            <div className={styles.key}>{getText("moreEC", ln)} </div>
            <div className={styles.value}>{education?.more || "_____"}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ecucation;

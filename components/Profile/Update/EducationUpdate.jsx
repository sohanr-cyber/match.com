import ProfessionFields from "./ProfessionFields";
import { getProfessionCategory } from "@/utility/professions";
import { formatInstituteName, instituteOptions } from "@/utility/institutes";
import React, { useRef, useState } from "react";
import { useProfileSection } from "@/utility/use-profile-section";
import { showMissingRequiredFields } from "@/utility/profile-required-fields";
import styles from "@/styles/Profile/Update/Basic.module.css";
import {
  skinColors,
  bodyTypes,
  educationTypes,
  educationalStatus,
} from "@/pages/api/auth/data";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { finishLoading, startLoading } from "@/redux/stateSlice";
import axios from "axios";
import Moment from "react-moment/dist";
import { getText } from "@/Translation/profile";
import Ln from "@/components/utils/Ln";
import { englishToBangla } from "@/utils";
import { showSnackBar } from "@/redux/notistackSlice";
import { isEducationValid } from "@/utility/validator";
import { routes } from "@/utility/data";

const Education = ({ education: data, profile, setProfile, ln, onChange }) => {
  const [education, setEducation] = useProfileSection(
    {
      ...data,
      education: profile.education || data.education || "",
      educationType: profile.educationType || data.educationType || "",
      institute: profile.institute || data.institute || "",
      session: profile.session || data.session || "",
      profession: profile.professionCategory
        ? profile.profession || ""
        : profile.profession || data.profession || "",
      professionCategory: getProfessionCategory(profile),
    },
    onChange,
  );
  const dispatch = useDispatch();
  const router = useRouter();
  const userInfo = useSelector((state) => state.user.userInfo);
  const [error, setError] = useState("");
  const formRef = useRef(null);
  const update = async () => {
    if (
      showMissingRequiredFields(
        formRef.current,
        [
          {
            label: getText("educationType", ln),
            value: education.educationType,
          },
          {
            label: ln === "bn" ? "কাজের ধরন" : "Type of work",
            value: getProfessionCategory(education),
          },
          { label: getText("education", ln), value: education.education },
          {
            label: ln === "bn" ? "পড়াশোনার অবস্থা" : "Study status",
            value: education.studyStatus,
          },
        ],
        ln,
      )
    )
      return;

    if (!isEducationValid(education)) {
      dispatch(
        showSnackBar({
          message: "Fill All The Required Field!",
          option: {
            variant: "error",
          },
        }),
      );
      return;
    }
    try {
      dispatch(startLoading());
      const { data } = await axios.put(
        `/api/education/${router.query.id}`,
        {
          ...education,
          professionCategory: getProfessionCategory(education),
        },
        {
          headers: {
            Authorization: "Bearer " + userInfo.token,
          },
        },
      );
      console.log(data);
      setEducation(data);
      setProfile((previous) => ({
        ...previous,
        profession: data.profession,
        professionCategory: data.professionCategory,
        education: data.education,
        educationType: data.educationType,
        institute: data.institute,
        session: data.session,
      }));

      dispatch(finishLoading());

      dispatch(
        showSnackBar({
          message: "Updated Succesfully ",
          option: {
            variant: "success",
          },
        }),
      );

      const index = routes.findIndex((i) => i.query == router.query.update);
      index + 1 >= routes.length
        ? router.push(`/profile/${router.query.id}`)
        : router.push(
            `/profile/update/${router.query.id}?update=${
              routes[index + 1]?.query
            }`,
          );
    } catch (error) {
      dispatch(finishLoading());
      dispatch(
        showSnackBar({
          message: "Something Went Wrong !",
          option: {
            variant: "error",
          },
        }),
      );
      console.log(error);
    }
  };
  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.left}>
          <span>3</span>
          <div className={styles.title}>{getText("ec", ln)}</div>
        </div>
        {education.updatedAt && (
          <div className={styles.right}>
            Updated <Moment fromNow>{education.updatedAt}</Moment>
          </div>
        )}
      </div>
      <form
        ref={formRef}
        className={styles.formContainer}
        onSubmit={(e) => {
          e.preventDefault();
          update();
        }}
      >
        <div className={styles.field}>
          <label>
            {getText("educationType", ln)}({getText("required", ln)})
          </label>
          <div className={styles.options}>
            {educationTypes.map((item, index) => (
              <span
                onClick={() =>
                  setEducation({
                    ...education,
                    educationType: education.educationType === item ? "" : item,
                  })
                }
                data-selected={Boolean(item == education.educationType)}
                key={index}
              >
                <Ln item={item} />{" "}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="education-qualification">
            {getText("education", ln)} ({getText("required", ln)})
          </label>
          <select
            id="education-qualification"
            value={education.education || ""}
            onChange={(event) =>
              setEducation({ ...education, education: event.target.value })
            }
          >
            <option value="">
              {ln === "bn" ? "যোগ্যতা বেছে নিন" : "Choose a qualification"}
            </option>
            {education.education &&
              !educationalStatus.includes(education.education) && (
                <option value={education.education}>
                  {education.education}
                </option>
              )}
            {educationalStatus.map((item) => (
              <option key={item} value={item}>
                <Ln item={item} />
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="education-status">
            {ln === "bn"
              ? "পড়াশোনার অবস্থা (আবশ্যক)"
              : "Study status (required)"}
          </label>
          <select
            id="education-status"
            value={education.studyStatus || ""}
            onChange={(event) =>
              setEducation({ ...education, studyStatus: event.target.value })
            }
          >
            <option value="">{ln === "bn" ? "বেছে নিন" : "Choose one"}</option>
            <option value="in_progress">
              {ln === "bn" ? "চলমান" : "In progress"}
            </option>
            <option value="completed">
              {ln === "bn" ? "সম্পন্ন" : "Completed"}
            </option>
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="education-subject">
            {ln === "bn" ? "বিষয় / বিভাগ" : "Subject / department"}
          </label>
          <input
            id="education-subject"
            value={education.subject || ""}
            maxLength={150}
            onChange={(event) =>
              setEducation({ ...education, subject: event.target.value })
            }
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="education-institute">{getText("uni", ln)}</label>
          <input
            id="education-institute"
            type="text"
            list="education-institute-options"
            value={formatInstituteName(education.institute || "")}
            maxLength={150}
            placeholder={
              ln === "bn"
                ? "প্রতিষ্ঠানের নাম লিখুন বা বেছে নিন"
                : "Type or choose an institution"
            }
            onChange={(event) =>
              setEducation({ ...education, institute: event.target.value })
            }
          />
          <datalist id="education-institute-options">
            {instituteOptions.map(({ name, label }) => (
              <option key={name} value={label} />
            ))}
          </datalist>
        </div>
        <div className={styles.field}>
          <label htmlFor="education-session">{getText("session", ln)}</label>
          <input
            id="education-session"
            type="text"
            value={education.session || ""}
            maxLength={20}
            placeholder={ln === "bn" ? "যেমন ২০১৯-২০" : "e.g. 2019-20"}
            onChange={(event) =>
              setEducation({ ...education, session: event.target.value })
            }
          />
        </div>
        <ProfessionFields
          value={education}
          onChange={setEducation}
          ln={ln}
          id="education-profession"
        />
        <div className={styles.field}>
          <label>{getText("skills", ln)}</label>
          <textarea
            type="text"
            value={education.skills}
            onChange={(e) =>
              setEducation({ ...education, skills: e.target.value })
            }
          ></textarea>
        </div>
        <div className={styles.field}>
          <label>{getText("income", ln)}</label>
          <input
            type="number"
            value={education.income}
            onChange={(e) =>
              setEducation({ ...education, income: e.target.value })
            }
          />
        </div>

        {profile.gender == "Female" && (
          <>
            {" "}
            <div className={styles.field}>
              <label>{getText("jobAfter", ln)}</label>
              <input
                type="text"
                value={education.jobAfter}
                onChange={(e) =>
                  setEducation({ ...education, jobAfter: e.target.value })
                }
              />
            </div>
            <div className={styles.field}>
              <label>{getText("studyAfter", ln)}</label>
              <input
                type="text"
                value={education.studyAfter}
                onChange={(e) =>
                  setEducation({ ...education, studyAfter: e.target.value })
                }
              />
            </div>
          </>
        )}
        <div className={styles.field}>
          <label>{getText("moreEC", ln)}</label>
          <textarea
            type="text"
            value={education.more}
            onChange={(e) =>
              setEducation({ ...education, more: e.target.value })
            }
          ></textarea>
        </div>
      </form>
      {error && <p style={{ color: "red", fontSize: "90%" }}>{error}</p>}
      <button type="button" className={styles.save} onClick={() => update()}>
        {getText("save", ln)}
      </button>
    </div>
  );
};

export default Education;

import ProfessionFields from "./ProfessionFields";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getProfessionCategory } from "@/utility/professions";
import { formatInstituteName } from "@/utility/institutes";
import EducationEntries from "./EducationEntries";
import { getEducationEntries, educationSummary, validateEducationEntries } from "@/utility/education";
import React, { useRef, useState } from "react";
import { useProfileSection } from "@/utility/use-profile-section";
import { showMissingRequiredFields } from "@/utility/profile-required-fields";
import styles from "@/styles/Profile/Update/Basic.module.css";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { finishLoading, startLoading } from "@/redux/stateSlice";
import axios from "axios";
import Moment from "react-moment/dist";
import { getText } from "@/Translation/profile";
import { showSnackBar } from "@/redux/notistackSlice";
import { routes } from "@/utility/data";

const Education = ({ education: data, profile, setProfile, ln, onChange }) => {
  const [education, setEducation] = useProfileSection(
    {
      ...data,
      entries: getEducationEntries(data, profile).map(entry => ({
        ...entry, institute: formatInstituteName(entry.institute || ""),
      })),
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
  const formRef = useRef(null);
  const [additionalCareers, setAdditionalCareers] = useState(() => (data.additionalCareers || []).map(career => ({ ...career, id: career._id || crypto.randomUUID() })));
  const update = async () => {
    if (!formRef.current.reportValidity()) return;
    if (showMissingRequiredFields(formRef.current, [{
      label: ln === "bn" ? "কাজের ধরন" : "Type of work",
      value: getProfessionCategory(education),
    }], ln)) return;
    try {
      dispatch(startLoading());
      const { data } = await axios.put(
        `/api/education/${router.query.id}`,
        {
          ...education,
          entries: validateEducationEntries(education.entries),
          additionalCareers: additionalCareers.map(({ professionCategory, profession }) => ({ professionCategory, profession })),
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
        studyStatus: data.studyStatus,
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
        className={styles.careerForm}
        onSubmit={(e) => {
          e.preventDefault();
          update();
        }}
      >
        <EducationEntries
          entries={education.entries}
          onChange={entries => setEducation({ ...education, ...educationSummary(entries), entries })}
          ln={ln}
        />
        <div className={styles.educationEntries}>
          <fieldset className={styles.educationEntry}>
            <legend>{ln === 'bn' ? 'কর্মজীবন' : 'Career'}</legend>
            <div className={styles.educationGrid}>
              <ProfessionFields value={education} onChange={setEducation} ln={ln} id="education-profession" />
            </div>
          </fieldset>
          {additionalCareers.map((career, index) => <fieldset className={styles.educationEntry} key={career.id}>
            <legend className={styles.educationLegend}><span className={styles.educationLegendRow}>
              <span>{ln === 'bn' ? `অতিরিক্ত কর্মজীবন ${index + 1}` : `Additional career ${index + 1}`}</span>
              <span className={styles.educationActions}><button type="button" aria-label={ln === 'bn' ? `অতিরিক্ত কর্মজীবন ${index + 1} সরান` : `Remove additional career ${index + 1}`} onClick={() => setAdditionalCareers(items => items.filter(item => item.id !== career.id))}>
                <DeleteOutlineIcon fontSize="small" aria-hidden="true" />
              </button></span>
            </span></legend>
            <div className={styles.educationGrid}>
              <ProfessionFields value={career} ln={ln} id={`additional-career-${career.id}`}
                onChange={updated => setAdditionalCareers(items => items.map(item => item.id === career.id ? updated : item))} />
            </div>
          </fieldset>)}
          <button type="button" className={styles.addEducation}
            onClick={() => setAdditionalCareers(items => [...items, { id: crypto.randomUUID(), professionCategory: '', profession: '' }])}>
            {ln === 'bn' ? '+ আরও কর্মজীবন যোগ করুন' : '+ Add another career'}
          </button>
        </div>
        <div className={styles.field}>
          <label>{getText("skills", ln)}</label>
          <textarea
            type="text"
            value={education.skills ?? ""}
            onChange={(e) =>
              setEducation({ ...education, skills: e.target.value })
            }
          ></textarea>
        </div>
        <div className={styles.field}>
          <label>{getText("income", ln)}</label>
          <input
            type="number"
            value={education.income ?? ""}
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
                value={education.jobAfter ?? ""}
                onChange={(e) =>
                  setEducation({ ...education, jobAfter: e.target.value })
                }
              />
            </div>
            <div className={styles.field}>
              <label>{getText("studyAfter", ln)}</label>
              <input
                type="text"
                value={education.studyAfter ?? ""}
                onChange={(e) =>
                  setEducation({ ...education, studyAfter: e.target.value })
                }
              />
            </div>
          </>
        )}
        <div className={`${styles.field} ${styles.careerFullWidth}`}>
          <label>{getText("moreEC", ln)}</label>
          <textarea
            type="text"
            value={education.more ?? ""}
            onChange={(e) =>
              setEducation({ ...education, more: e.target.value })
            }
          ></textarea>
        </div>
      </form>
      <button type="button" className={styles.save} onClick={() => update()}>
        {getText("save", ln)}
      </button>
    </div>
  );
};

export default Education;

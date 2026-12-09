import Drawer from "@mui/material/Drawer";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { professionCategories } from "@/utility/professions";
import { getInstituteOptionLabel } from "@/utility/institutes";
import React, { useEffect, useState } from "react";
import styles from "../styles/Search.module.css";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import {
  maritalStatuses,
  institutes,
  educationTypes,
  educationalStatus,
  categoryFront,
  categoriesBackFront,
  skinColors,
} from "@/pages/api/auth/data";
import { ageToDateOfBirth, calculateAge } from "@/utils";

import { useRouter } from "next/router";
import { ImportExport } from "@mui/icons-material";
import axios from "axios";
import Ln from "./utils/Ln";
import { getText } from "@/Translation/search";
const Search = ({ setOpenFilter, locationData }) => {
  const router = useRouter();
  const [error, setError] = useState("");
  const [filters, setFilters] = useState([
    "location",
    "gender",
    "age",
    "height",
    "meritalStatus",
  ]);
  const [age, setAge] = useState({
    min:
      router.query.minAge ||
      (router.query.bornAtTo && calculateAge(router.query.bornAtTo, "en-US")) ||
      15,
    max:
      router.query.maxAge ||
      (router.query.bornAtFrom &&
        calculateAge(router.query.bornAtFrom, "en-US")) ||
      50,
  });

  const [locations, setLocations] = useState({
    cities: [{ division: "All" }, ...locationData],
    districts: [{ district: "All" }],
    upazillas: ["All"],
  });

  const [location, setLocation] = useState({
    city: router.query.city || "All",
    district: router.query.district || "All",
    upazilla: router.query.upazilla || "All",
  });

  useEffect(() => {
    const controller = new AbortController();
    const city = location.city || "All";
    if (city === "All") {
      setLocations((previous) => ({
        ...previous,
        districts: [{ district: "All" }],
        upazillas: ["All"],
      }));
      return () => controller.abort();
    }
    setLocations((previous) => ({
      ...previous,
      districts: [{ district: "All" }],
      upazillas: ["All"],
    }));
    axios
      .get(`/api/location/division/${encodeURIComponent(city.toLowerCase())}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted)
          setLocations((previous) => ({
            ...previous,
            districts: [{ district: "All" }, ...(data.data || [])],
          }));
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setError(
            router.locale === "bn"
              ? "জেলার তালিকা লোড হয়নি। আবার বিভাগ নির্বাচন করুন।"
              : "Districts could not load. Select the division again.",
          );
      });
    return () => controller.abort();
  }, [location.city, router.locale]);

  useEffect(() => {
    const upazillas =
      locations.districts.find((item) => item.district === location.district)
        ?.upazilla || [];
    setLocations((previous) => ({
      ...previous,
      upazillas: ["All", ...upazillas],
    }));
  }, [location.district, locations.districts]);

  const [height, setHeight] = useState({
    feetFrom: router.query.feetFrom || 4,
    feetTo: router.query.feetTo || 6,
    inchesFrom: router.query.inchesFrom ?? 0,
    inchesTo: router.query.inchesTo ?? 11,
  });

  const updateRoute = (data) => {
    if (
      data.bornAtFrom &&
      (!Number.isFinite(Number(age.min)) ||
        !Number.isFinite(Number(age.max)) ||
        Number(age.min) < 0 ||
        Number(age.min) > Number(age.max))
    ) {
      setError(
        router.locale === "bn"
          ? "বয়সের সর্বনিম্ন ও সর্বোচ্চ সীমা ঠিক করুন।"
          : "Check the minimum and maximum ages.",
      );
      return;
    }
    if (data.feetFrom !== undefined) {
      const values = Object.values(height).map(Number);
      if (
        Object.values(height).some((value) => String(value).trim() === "") ||
        values.some((value) => !Number.isInteger(value) || value < 0) ||
        Number(height.inchesFrom) > 11 ||
        Number(height.inchesTo) > 11 ||
        Number(height.feetFrom) * 12 + Number(height.inchesFrom) >
          Number(height.feetTo) * 12 + Number(height.inchesTo)
      ) {
        setError(
          router.locale === "bn"
            ? "উচ্চতার সীমা ঠিক করুন। ইঞ্চি ০–১১ হতে হবে।"
            : "Check the height range. Inches must be 0–11.",
        );
        return;
      }
    }
    setError("");
    const queryParams = { ...router.query, ...data, page: 1 };
    Object.keys(queryParams).forEach((key) => {
      if (queryParams[key] === "" || queryParams[key] === undefined)
        delete queryParams[key];
    });
    router.push({
      pathname: "/profile",
      query: queryParams,
    });
  };
  const ln = router.locale;
  return (
    <Drawer
      open
      onClose={() => setOpenFilter(false)}
      PaperProps={{
        className: styles.wrapper,
        role: "dialog",
        "aria-modal": true,
        "aria-label": getText("filter", ln),
      }}
    >
      <div className={styles.top}>
        <div className={styles.topTitle}><span className={styles.topIcon}><TuneRoundedIcon aria-hidden='true' /></span><div><span>{getText("filter", ln)}</span><p>{ln === 'bn' ? 'আপনার পছন্দ অনুযায়ী খুঁজুন' : 'Find profiles that fit your preferences'}</p></div></div>
        <button
          type="button"
          aria-label={ln === "bn" ? "ফিল্টার বন্ধ করুন" : "Close filters"}
          className={styles.close}
          onClick={() => setOpenFilter(false)}
        >
          ×
        </button>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className={styles.reset}
        onClick={() => {
          setLocation({ city: "All", district: "All", upazilla: "All" });
          setAge({ min: 15, max: 50 });
          setHeight({ feetFrom: 4, inchesFrom: 0, feetTo: 6, inchesTo: 11 });
          setError("");
          router.push("/profile");
        }}
      >
        {ln === "bn" ? "সব ফিল্টার মুছুন" : "Clear all filters"}
      </button>
      {/* Allow Chose Location */}
      <div className={styles.heading}>
        <div className={styles.title}>{getText("location", ln)}</div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "location")
              ? setFilters(filters.filter((i) => i != "location"))
              : setFilters([...filters, "location"])
          }
        >
          {filters.find((i) => i == "location") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "location") && (
        <div className={`${styles.options} ${styles.location}`}>
          <div className={styles.flex}>
            <div className={styles.icon}>
              <Ln item={"City"} />
            </div>
            <select
              className={styles.value}
              value={location.city}
              onChange={(e) =>
                setLocation({
                  city: e.target.value,
                  district: "All",
                  upazilla: "All",
                })
              }
            >
              {[...locations.cities.map((item) => item.division)].map(
                (item, index) => (
                  <option key={index} value={item}>
                    <Ln item={item} />
                  </option>
                ),
              )}
            </select>
          </div>
          <div className={styles.flex}>
            <div className={styles.icon}>
              <Ln item={"District"} />
            </div>
            <select
              className={styles.value}
              value={location.district}
              onChange={(e) =>
                setLocation({
                  ...location,
                  district: e.target.value,
                  upazilla: "All",
                })
              }
            >
              {locations.districts.map((item, index) => (
                <option key={index} value={item.district}>
                  <Ln item={item.district} />
                </option>
              ))}
            </select>
          </div>
          <div className={styles.flex}>
            <div className={styles.icon}>
              <Ln item={"Upazilla"} />
            </div>
            <select
              className={styles.value}
              value={location.upazilla}
              onChange={(e) =>
                setLocation({
                  ...location,
                  upazilla: e.target.value,
                })
              }
            >
              {locations.upazillas.map((item, index) => (
                <option key={index} value={item}>
                  <Ln item={item} />
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className={styles.apply}
            onClick={() =>
              updateRoute({
                ...location,
              })
            }
          >
            <Ln item={"Apply"} />
          </button>
        </div>
      )}
      {/* Allow Chose Gender */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Gender"} />
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "gender")
              ? setFilters(filters.filter((i) => i != "gender"))
              : setFilters([...filters, "gender"])
          }
        >
          {filters.find((i) => i == "gender") ? "-" : "+"}
        </button>
      </div>
      {filters.includes("gender") && (
        <div className={styles.options}>
          {["All", "Male", "Female"].map((value) => (
            <label className={styles.flex} key={value}>
              <input
                type="radio"
                name="filter-gender"
                checked={(router.query.gender || "All") === value}
                onChange={() => updateRoute({ gender: value })}
              />
              <Ln item={value} />
            </label>
          ))}
        </div>
      )}
      {/* Allow Chose Age */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Age"} />
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "age")
              ? setFilters(filters.filter((i) => i != "age"))
              : setFilters([...filters, "age"])
          }
        >
          {filters.find((i) => i == "age") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "age") && (
        <div className={styles.options}>
          <div
            className={styles.flex}
            style={{
              justifyContent: "space-between",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <label>
              {" "}
              <Ln item={"Minimum"} />
            </label>{" "}
            <input
              type="number"
              value={age.min}
              onChange={(e) => setAge({ ...age, min: e.target.value })}
            />{" "}
            <Ln item={"year"} />
          </div>
          <div
            className={styles.flex}
            style={{
              justifyContent: "space-between",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <label>
              {" "}
              <Ln item={"Maximum"} />
            </label>
            <input
              type="number"
              value={age.max}
              onChange={(e) => setAge({ ...age, max: e.target.value })}
            />{" "}
            <Ln item={"year"} />
          </div>
          <button
            type="button"
            className={styles.apply}
            onClick={() =>
              updateRoute({
                bornAtTo: ageToDateOfBirth(age.min),
                bornAtFrom: ageToDateOfBirth(age.max),
                minAge: age.min,
                maxAge: age.max,
              })
            }
          >
            <Ln item={"Apply"} />
          </button>
        </div>
      )}
      {/* Allow chose Height */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Height"} />
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "height")
              ? setFilters(filters.filter((i) => i != "height"))
              : setFilters([...filters, "height"])
          }
        >
          {filters.find((i) => i == "height") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "height") && (
        <div className={styles.options}>
          <label>
            <Ln item={"From"} />{" "}
          </label>{" "}
          <div
            className={styles.flex}
            style={{
              justifyContent: "space-between",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <input
              type="number"
              style={{ width: "60px" }}
              value={height.feetFrom}
              onChange={(e) =>
                setHeight({ ...height, feetFrom: e.target.value })
              }
            />{" "}
            <Ln item={"feet"} />{" "}
            <input
              type="number"
              style={{ width: "60px" }}
              value={height.inchesFrom}
              onChange={(e) =>
                setHeight({ ...height, inchesFrom: e.target.value })
              }
            />
            <Ln item={"inches"} />{" "}
          </div>
          <label>
            {" "}
            <Ln item={"To"} />{" "}
          </label>{" "}
          <div
            className={styles.flex}
            style={{
              justifyContent: "space-between",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <input
              type="number"
              style={{ width: "60px" }}
              value={height.feetTo}
              onChange={(e) => setHeight({ ...height, feetTo: e.target.value })}
            />
            <Ln item={"feet"} />{" "}
            <input
              type="number"
              style={{ width: "60px" }}
              value={height.inchesTo}
              onChange={(e) =>
                setHeight({ ...height, inchesTo: e.target.value })
              }
            />
            <Ln item={"inches"} />{" "}
          </div>
          <button
            type="button"
            className={styles.apply}
            onClick={() => updateRoute(height)}
          >
            <Ln item={"Apply"} />{" "}
          </button>
        </div>
      )}
      {/* Allow chose SK=kin Color */}
      <div className={styles.heading}>
        <div className={styles.title}>
          <Ln item={"Skin Color"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "skinColor")
              ? setFilters(filters.filter((i) => i != "skinColor"))
              : setFilters([...filters, "skinColor"])
          }
        >
          {filters.find((i) => i == "skinColor") ? "-" : "+"}
        </button>{" "}
      </div>
      {filters.find((i) => i == "skinColor") && (
        <div className={styles.options}>
          {skinColors?.map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.skinColors
                  ?.split(",")
                  .find((each) => each == item) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        skinColors: router.query.skinColors
                          ?.split(",")
                          .filter((i) => i != item)
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        skinColors: router.query.skinColors
                          ? [...router.query.skinColors.split(","), item].join(
                              ",",
                            )
                          : [item].join(","),
                      })
                    }
                  />
                )}{" "}
              </div>
              <div className={styles.value}>
                <Ln item={item} />
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Allow chose Merital Status */}
      <div className={styles.heading}>
        <div className={styles.title}>
          <Ln item={"Marital Status"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "maritalStatus")
              ? setFilters(filters.filter((i) => i != "maritalStatus"))
              : setFilters([...filters, "maritalStatus"])
          }
        >
          {filters.find((i) => i == "maritalStatus") ? "-" : "+"}
        </button>{" "}
      </div>
      {filters.find((i) => i == "maritalStatus") && (
        <div className={styles.options}>
          {maritalStatuses?.map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.maritalStatuses
                  ?.split(",")
                  .find((each) => each == item) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        maritalStatuses: router.query.maritalStatuses
                          ?.split(",")
                          .filter((i) => i != item)
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        maritalStatuses: router.query.maritalStatuses
                          ? [
                              ...router.query.maritalStatuses.split(","),
                              item,
                            ].join(",")
                          : [item].join(","),
                      })
                    }
                  />
                )}{" "}
              </div>
              <div className={styles.value}>
                <Ln item={item} />
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Allow Chose Professional Status */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Profession"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "profession")
              ? setFilters(filters.filter((i) => i != "profession"))
              : setFilters([...filters, "profession"])
          }
        >
          {filters.find((i) => i == "profession") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "profession") && (
        <div
          className={styles.options}
          style={{ maxHeight: "30vh", overflow: "scroll" }}
        >
          {professionCategories.map((item) => {
            const selected = (router.query.professionCategories || "")
              .split(",")
              .includes(item.value);
            return (
              <label className={styles.flex} key={item.value}>
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => {
                    const current = (router.query.professionCategories || "")
                      .split(",")
                      .filter(Boolean);
                    updateRoute({
                      professionCategories: (selected
                        ? current.filter((value) => value !== item.value)
                        : [...current, item.value]
                      ).join(","),
                      professions: "",
                    });
                  }}
                />
                <span className={styles.value}>
                  {router.locale === "bn" ? item.bn : item.en}
                </span>
              </label>
            );
          })}
        </div>
      )}
      {/* Allow Chose Educational Type */}
      <div className={styles.heading}>
        <div className={styles.title}>
          <Ln item={"Education Type"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "educationType")
              ? setFilters(filters.filter((i) => i != "educationType"))
              : setFilters([...filters, "educationType"])
          }
        >
          {filters.find((i) => i == "educationType") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "educationType") && (
        <div
          className={styles.options}
          style={{ maxHeight: "30vh", overflow: "scroll" }}
        >
          {educationTypes.map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.educationTypes
                  ?.split(",")
                  .find((each) => each == item) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        educationTypes: router.query.educationTypes
                          ?.split(",")
                          .filter((i) => i != item)
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        educationTypes: router.query.educationTypes
                          ? [
                              ...router.query.educationTypes.split(","),
                              item,
                            ].join(",")
                          : [item].join(","),
                      })
                    }
                  />
                )}
              </div>
              <div className={styles.value}>
                <Ln item={item} />{" "}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Allow Chose Educational Status */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Education"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "education")
              ? setFilters(filters.filter((i) => i != "education"))
              : setFilters([...filters, "education"])
          }
        >
          {filters.find((i) => i == "education") ? "-" : "+"}
        </button>
      </div>
      {filters.find((i) => i == "education") && (
        <div
          className={styles.options}
          style={{ maxHeight: "30vh", overflow: "scroll" }}
        >
          {educationalStatus.map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.educationalStatuses
                  ?.split(",")
                  .find((each) => each == item) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        educationalStatuses: router.query.educationalStatuses
                          ?.split(",")
                          .filter((i) => i != item)
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        educationalStatuses: router.query.educationalStatuses
                          ? [
                              ...router.query.educationalStatuses.split(","),
                              item,
                            ].join(",")
                          : [item].join(","),
                      })
                    }
                  />
                )}
              </div>
              <div className={styles.value}>
                <Ln item={item} />{" "}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Allow Chose University Status */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"College/Universtiy"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "uni")
              ? setFilters(filters.filter((i) => i != "uni"))
              : setFilters([...filters, "uni"])
          }
        >
          {filters.find((i) => i == "uni") ? "-" : "+"}
        </button>{" "}
      </div>
      {filters.find((i) => i == "uni") && (
        <div
          className={styles.options}
          style={{ maxHeight: "30vh", overflow: "scroll" }}
        >
          {institutes.map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.universityNames
                  ?.split(",")
                  .find((each) => each == item) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        universityNames: router.query.universityNames
                          ?.split(",")
                          .filter((i) => i != item)
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        universityNames: router.query.universityNames
                          ? [
                              ...router.query.universityNames.split(","),
                              item,
                            ].join(",")
                          : [item].join(","),
                      })
                    }
                  />
                )}
              </div>
              <div className={styles.value}>{getInstituteOptionLabel(item)}</div>
            </div>
          ))}
        </div>
      )}
      {/* Allow Chose Category */}
      <div className={styles.heading}>
        <div className={styles.title}>
          {" "}
          <Ln item={"Category"} />{" "}
        </div>
        <button
          type="button"
          className={styles.togle}
          onClick={() =>
            filters.find((i) => i == "category")
              ? setFilters(filters.filter((i) => i != "category"))
              : setFilters([...filters, "category"])
          }
        >
          {filters.find((i) => i == "category") ? "-" : "+"}
        </button>{" "}
      </div>
      {filters.find((i) => i == "category") && (
        <div
          className={styles.options}
          style={{ maxHeight: "30vh", overflow: "scroll" }}
        >
          {categoriesBackFront().map((item, index) => (
            <div className={styles.flex} key={index}>
              <div className={styles.icon}>
                {router.query.categories
                  ?.split(",")
                  .find((each) => each == Object.keys(item)[0]) ? (
                  <CheckBoxIcon
                    onClick={() =>
                      updateRoute({
                        categories: router.query.categories
                          ?.split(",")
                          .filter((i) => i != Object.keys(item)[0])
                          .join(","),
                      })
                    }
                  />
                ) : (
                  <CheckBoxOutlineBlankIcon
                    onClick={() =>
                      updateRoute({
                        categories: router.query.categories
                          ? [
                              ...router.query.categories.split(","),
                              Object.keys(item)[0],
                            ].join(",")
                          : [Object.keys(item)[0]].join(","),
                      })
                    }
                  />
                )}
              </div>
              <div className={styles.value}>
                <Ln item={item[Object.keys(item)[0]]} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
};

export default Search;

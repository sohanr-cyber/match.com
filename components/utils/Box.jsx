import React, { useEffect, useState } from "react";
import styles from "../../styles/Header.module.css";
import axios from "axios";
import { useRouter } from "next/router";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import WcRoundedIcon from "@mui/icons-material/WcRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import Ln from "./Ln";

const Box = ({ data }) => {
  const [city, setCity] = useState("All");
  const [districts, setDistricts] = useState([]);
  const [currentDistrict, setCurrentDistrict] = useState("All");
  const [upazillas, setUpazillas] = useState([]);
  const [currentUpazilla, setCurrentUpazilla] = useState("All");
  const [gender, setGender] = useState("All");
  const [maritalStatus, setMaritalStatus] = useState("All");
  const [profileId, setProfileId] = useState("");
  const router = useRouter();

  const [locationError, setLocationError] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setDistricts([]);
    setCurrentDistrict("All");
    setUpazillas([]);
    setCurrentUpazilla("All");
    setLocationError(false);
    setLoadingDistricts(false);
    if (city === "All") return () => controller.abort();
    setLoadingDistricts(true);
    axios
      .get(`/api/location/division/${encodeURIComponent(city.toLowerCase())}`, {
        signal: controller.signal,
      })
      .then((response) => {
        if (!controller.signal.aborted) setDistricts(response.data.data || []);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLocationError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDistricts(false);
      });
    return () => controller.abort();
  }, [city]);

  const search = () => {
    router.push({
      pathname: "/profile",
      query: {
        gender,
        maritalStatuses: maritalStatus,
        city,
        district: currentDistrict,
        upazilla: currentUpazilla,
        page: 1,
      },
    });
  };

  const searchById = () => {
    if (profileId.trim())
      router.push(`/profile/${encodeURIComponent(profileId.trim())}`);
  };

  const fields = [
    {
      id: "gender",
      label: "I am Looking for",
      icon: <WcRoundedIcon />,
      value: gender,
      onChange: setGender,
      options: ["All", "Male", "Female"],
    },
    {
      id: "marital-status",
      label: "Marital Status",
      icon: <FavoriteRoundedIcon />,
      value: maritalStatus,
      onChange: setMaritalStatus,
      options: ["All", "Never Married", "Married", "Divorced", "Widowed"],
    },
  ];

  return (
    <div className={styles.box}>
      <form
        id="home-partner-search"
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
      >
        {fields.map((field) => (
          <div className={styles.field} key={field.label}>
            <label htmlFor={`home-${field.id}`}>
              {field.icon}
              <Ln item={field.label} />
            </label>
            <select
              id={`home-${field.id}`}
              value={field.value}
              onChange={(event) => field.onChange(event.target.value)}
            >
              {field.options.map((option) => (
                <option key={option} value={option}>
                  <Ln item={option} />
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className={styles.field}>
          <label htmlFor="home-division">
            <LocationOnRoundedIcon />
            <Ln item="City" />
          </label>
          <select
            id="home-division"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          >
            <option value="All">
              <Ln item="All" />
            </option>
            {(data?.data || []).map((item) => (
              <option key={item._id} value={item.division}>
                <Ln item={item.division} />
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="home-district">
            <PublicRoundedIcon />
            <Ln item="District" />
          </label>
          <select
            id="home-district"
            disabled={loadingDistricts || districts.length === 0}
            value={currentDistrict}
            onChange={(event) => {
              const nextDistrict = event.target.value;
              setCurrentDistrict(nextDistrict);
              const match = districts.find(
                (item) => item.district === nextDistrict,
              );
              setUpazillas(match?.upazilla || []);
              setCurrentUpazilla("All");
            }}
          >
            <option value="All">
              <Ln item="All" />
            </option>
            {districts.map((item) => (
              <option key={item.district} value={item.district}>
                <Ln item={item.district} />
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="home-upazilla">
            <LocationOnRoundedIcon />
            <Ln item="Upazilla" />
          </label>
          <select
            id="home-upazilla"
            disabled={upazillas.length === 0}
            value={currentUpazilla}
            onChange={(event) => setCurrentUpazilla(event.target.value)}
          >
            <option value="All">
              <Ln item="All" />
            </option>
            {upazillas.map((item) => (
              <option key={item} value={item}>
                <Ln item={item} />
              </option>
            ))}
          </select>
        </div>
      </form>
      <div className={styles.flex}>
        {locationError && (
          <p role="status">
            {router.locale === "bn"
              ? "জেলার তালিকা লোড হয়নি। বিভাগ দিয়ে খুঁজতে পারবেন।"
              : "Districts could not load. You can still search by division."}
          </p>
        )}
        <button
          className={styles.search}
          type="submit"
          form="home-partner-search"
        >
          <SearchRoundedIcon />
          <Ln item="Search" />
        </button>
        <div className={styles.searchbyId}>
          <input
            type="text"
            placeholder={
              router.locale === "bn"
                ? "আইডি দিয়ে প্রোফাইল খুঁজুন"
                : "Search by profile ID"
            }
            value={profileId}
            onChange={(event) => setProfileId(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") searchById();
            }}
            aria-label={router.locale === "bn" ? "প্রোফাইল আইডি" : "Profile ID"}
          />
          <button
            className={styles.icon}
            type="button"
            onClick={searchById}
            aria-label={
              router.locale === "bn" ? "আইডি দিয়ে খুঁজুন" : "Search profile ID"
            }
          >
            <SearchRoundedIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Box;

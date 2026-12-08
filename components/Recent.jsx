import React from "react";
import styles from "@/styles/Recent.module.css";
import Card from "@/components/Profile/Card";
import { useRouter } from "next/router";
import Link from "next/link";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

const Recent = ({ recent = [] }) => {
  const router = useRouter();
  const isBangla = router.locale === "bn";

  return (
    <section className={styles.wrapper}>
      <div className={styles.inner}>
        <div className={styles.headingRow}>
          <div>
            <h2>{isBangla ? "নতুন পরিচয়" : "Recent introductions"}</h2>
          </div>
          <Link className={styles.browse} href="/profile">
            <SearchRoundedIcon />{" "}
            {isBangla ? "প্রোফাইল দেখুন" : "Browse profiles"}
          </Link>
        </div>
        {recent.length ? (
          <div className={styles.grid}>
            {recent.map((item, index) => (
              <Card key={item._id || index} index={index} user={item} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <div>
              <h3>
                {isBangla
                  ? "নতুন প্রোফাইল শীঘ্রই আসছে"
                  : "New introductions are on the way"}
              </h3>
              <p>
                {isBangla
                  ? "প্রোফাইলগুলো দেখতে ব্রাউজ করুন অথবা পরে আবার আসুন।"
                  : "Browse member profiles or check back soon for recent additions."}
              </p>
            </div>
            <Link href="/profile">
              {isBangla ? "সব প্রোফাইল দেখুন" : "Explore profiles"}{" "}
              <SearchRoundedIcon />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default Recent;

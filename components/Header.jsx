import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Box from "./utils/Box";
import styles from "@/styles/Header.module.css";

export default function Header({ data }) {
  const { locale } = useRouter();
  const bn = locale === "bn";
  return (
    <section className={styles.wrapper} aria-labelledby="home-title">
      <div className={styles.heroContent}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            {bn
              ? "মুসলিম বিবাহের পরিচয়মাধ্যম"
              : "Muslim matrimonial introductions"}
          </p>
          <h1 id="home-title">
            {bn ? (
              <>
                একসঙ্গে জীবনের
                <br />
                শুরুটা হোক
                <br />
                <em>বোঝাপড়া থেকে।</em>
              </>
            ) : (
              <>
                A shared life
                <br />
                begins with
                <br />
                <em>understanding.</em>
              </>
            )}
          </h1>
          <p className={styles.heroDescription}>
            {bn
              ? "দ্বীনচর্চা, পরিবার ও ভবিষ্যৎ পরিকল্পনা সম্পর্কে জানুন। আপনার সঙ্গে মানানসই মানুষকে বিয়ের প্রস্তাব পাঠান।"
              : "Get to know someone’s faith, family and plans for the future. Find a compatible partner and send a marriage proposal."}
          </p>
          <Link className={styles.joinLink} href="/register">
            {bn ? "নিজের প্রোফাইল তৈরি করুন" : "Create your profile"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className={styles.searchWrap} id="home-search">
          <h2>{bn ? "কেমন সঙ্গী খুঁজছেন?" : "Who are you looking for?"}</h2>
          <Box data={data} />
        </div>
      </div>
    </section>
  );
}

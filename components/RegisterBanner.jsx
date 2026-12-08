import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "@/styles/RegisterBanner.module.css";

export default function RegisterBanner() {
  const bn = useRouter().locale === "bn";
  return (
    <section className={styles.section}>
      <div className={styles.wrapper}>
        <div>
          <h2>
            {bn ? "আপনাকেও জানার সুযোগ দিন।" : "Let someone get to know you."}
          </h2>
          <p>
            {bn
              ? "আপনার পরিচয়, মূল্যবোধ ও প্রত্যাশা তুলে ধরুন নিজের প্রোফাইলে।"
              : "Share your background, values and expectations in your own profile."}
          </p>
        </div>
        <Link href="/register">
          {bn ? "প্রোফাইল তৈরি করুন" : "Create your profile"}{" "}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

import React from "react";
import { useRouter } from "next/router";
import styles from "@/styles/Steps.module.css";

export default function Steps() {
  const bn = useRouter().locale === "bn";
  const steps = bn
    ? [
        [
          "নিজের পরিচয় দিন",
          "পড়াশোনা, কাজ, পরিবার ও জীবনসঙ্গীর প্রত্যাশা নিয়ে আপনার প্রোফাইলটি পূরণ করুন।",
        ],
        [
          "সময় নিয়ে জানুন",
          "পছন্দের প্রোফাইলগুলো পড়ুন। গুরুত্বপূর্ণ বিষয়ে মিল আছে কি না দেখুন।",
        ],
        [
          "প্রস্তাব পাঠান",
          "উপযুক্ত মনে হলে বিয়ের প্রস্তাব পাঠিয়ে পরিচয়ের পরের ধাপে এগিয়ে যান।",
        ],
      ]
    : [
        [
          "Introduce yourself",
          "Share your education, work, family and expectations in your profile.",
        ],
        [
          "Take time to learn",
          "Read profiles and consider whether your values and plans align.",
        ],
        [
          "Send a proposal",
          "When someone seems compatible, send a marriage proposal to take the next step.",
        ],
      ];
  return (
    <section className={styles.wrapper} aria-labelledby="how-it-works">
      <div className={styles.inner}>
        <h2 id="how-it-works">
          {bn ? "পরিচয় থেকে প্রস্তাব" : "From introduction to proposal"}
        </h2>
        <div className={styles.grid}>
          {steps.map(([title, description]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

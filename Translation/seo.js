const dict = {
  title: {
    en: 'Muslim Match Maker | Muslim Matrimony in Bangladesh',
    bn: 'Muslim Match Maker | মুসলিম বিয়ের বায়োডাটা ও জীবনসঙ্গী'
  },
  desc: {
    en: 'Create a marriage biodata, explore Muslim profiles in Bangladesh and connect with someone who shares your values on Muslim Match Maker.',
    bn: 'বিয়ের বায়োডাটা তৈরি করুন, পাত্র-পাত্রীর প্রোফাইল দেখুন এবং আপনার মূল্যবোধের সঙ্গে মানানসই জীবনসঙ্গী খুঁজুন Muslim Match Maker-এ।'
  },
  loginTitle: {
    en: 'Login - Muslim Match Maker',
    bn: 'লগইন - Muslim Match Maker'
  },
  loginDesc: {
    en: 'Log in to your Muslim Match Maker account to manage your biodata and explore profiles.',
    bn: 'আপনার বায়োডাটা পরিচালনা করতে ও প্রোফাইল দেখতে Muslim Match Maker-এ লগইন করুন।'
  },
  registerTitle: {
    en: 'Register - Muslim Match Maker',
    bn: 'রেজিস্টার - Muslim Match Maker'
  },
  registerDesc: {
    en: 'Create your Muslim Match Maker account and marriage biodata to explore profiles and connect with potential life partners.',
    bn: 'Muslim Match Maker-এ অ্যাকাউন্ট খুলে বিয়ের বায়োডাটা তৈরি করুন এবং পছন্দের পাত্র-পাত্রীর প্রোফাইল দেখুন।'
  }
}
const getText = (key, ln) => {
  if (ln == 'en-US') {
    ln = 'en'
  }
  if (ln !== 'bn' && ln !== 'en') {
    ln = 'bn'
  }
  return dict[key] ? dict[key][ln] : key
}

export { getText }

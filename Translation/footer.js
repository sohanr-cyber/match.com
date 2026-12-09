const dict = {
  c: {
    en: 'At MuslimMatchMaker.Life, we believe in fostering meaningful connections grounded in faith, culture, and shared values. Our platform is dedicated to helping individuals within the Muslim community find their ideal life partners while upholding the principles of Islam',
    bn: 'MuslimMatchMaker.Life বিশ্বাস ও পারস্পরিক মূল্যবোধকে গুরুত্ব দিয়ে জীবনসঙ্গী খুঁজতে সাহায্য করে।'
  },
  h1: {
    en: 'Our Site',
    bn: 'আমাদের সাইট'
  },
  h2: {
    en: 'Contact Us',
    bn: 'যোগাযোগ করুন'
  },
  home: {
    en: 'Home',
    bn: 'হোম'
  },
  search: {
    en: 'Search',
    bn: 'খুঁজুন'
  },
  downloadApp: {
    en: 'Download Android app',
    bn: 'অ্যান্ড্রয়েড অ্যাপ ডাউনলোড'
  },
  plans: {
    en: 'Plans',
    bn: 'প্ল্যান'
  },
  software: {
    en: 'Our Software',
    bn: 'আমাদের সফটওয়্যার'
  },
  privacy: {
    en: 'Privacy Policy',
    bn: 'গোপনীয়তা নীতি'
  },
  terms: {
    en: 'Terms & Condition',
    bn: 'শর্তাবলী'
  },
  mail: {
    en: 'Mail Us',
    bn: 'আমাদের মেইল ​​করুন'
  },
  call: {
    en: 'Call Us',
    bn: 'আমাদের কল করুন'
  },
  profile: { en: 'Profile', bn: 'প্রোফাইল' }
}
const getText = (key, ln) => {
  if (ln == 'en-US') {
    ln = 'en'
  }
  if (ln == 'fr') {
    ln = 'bn'
  }

  return dict[key][ln]
}

export { getText }

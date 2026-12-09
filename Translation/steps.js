const dict = {
  h1: {
    en: 'How Muslim Match Maker Works',
    bn: 'যেভাবে শুরু করবেন'
  },
  p: {
    en: 'Simple Steps to Start Connecting',
    bn: '৩টি সহজ ধাপে শুরু করুন'
  },
  c1h: {
    en: 'Create Your Profile',
    bn: 'আপনার প্রোফাইল তৈরি করুন'
  },
  c1p: {
    en: 'Create your profile with required data',
    bn: 'প্রয়োজনীয় তথ্য দিয়ে আপনার প্রোফাইল তৈরি করুন'
  },
  c2h: {
    en: 'Search Your Partner',
    bn: 'আপনার জীবনসঙ্গী খুঁজুন'
  },
  c2p: {
    en: 'Browse to search your partne',
    bn: 'আপনার পছন্দ অনুযায়ী প্রোফাইল খুঁজুন'
  },
  c3h: {
    en: 'Start Communication',
    bn: 'যোগাযোগ করুন'
  },
  c3p: {
    en: 'Start communicating by sending proposal',
    bn: 'প্রস্তাব পাঠিয়ে যোগাযোগ শুরু করুন'
  }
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

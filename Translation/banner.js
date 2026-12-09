const dict = {
  t: {
    en: 'Why are you waiting for you dream Partner ?',
    bn: 'আপনার জীবনসঙ্গী খোঁজা শুরু করুন'
  },
  btn: {
    en: 'Register Here',
    bn: 'বায়োডাটা তৈরি করুন'
  },
  searchBy: {
    en: 'Search By Profile Id',
    bn: 'প্রোফাইল আইডি দিয়ে খুঁজুন'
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

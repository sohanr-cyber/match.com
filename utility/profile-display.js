function calculateAge (dateOfBirth, ln) {
  // Parse the date of birth
  const dob = new Date(dateOfBirth)

  // Get the current date
  const currentDate = new Date()

  // Calculate the difference in years
  let age = currentDate.getFullYear() - dob.getFullYear()

  // Check if the birthday has occurred this year or not
  const currentMonth = currentDate.getMonth()
  const birthMonth = dob.getMonth()
  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDate.getDate() < dob.getDate())
  ) {
    age--
  }

  if (ln && ln == 'bn') {
    return englishToBangla(age)
  } else return age
}

function englishToBangla (number, ln) {
  if (!number) {
    return
  }
  if (ln == 'en-US') {
    return number
  }
  const banglaNumbers = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
  const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

  let banglaNumber = ''
  const numberString = number.toString()

  for (let i = 0; i < numberString.length; i++) {
    const index = englishNumbers.indexOf(numberString[i])
    if (index !== -1) {
      banglaNumber += banglaNumbers[index]
    } else {
      banglaNumber += numberString[i]
    }
  }

  return banglaNumber
}
//{Math.floor(profile.height / 12)}&quot;{profile.height % 12}

function heightToFeet (height, ln) {
  if (ln == 'en-US') {
    return `${Math.floor(height / 12)}"${height % 12}'`
  } else {
    return `${englishToBangla(Math.floor(height / 12))}"${englishToBangla(
      height % 12
    )}'`
  }
}


export { calculateAge, englishToBangla, heightToFeet }

const banglaMessages = {
  'Invalid credentials.': 'ফোন নম্বর বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।',
  'Enter a valid phone number or legacy email and password.': 'সঠিক ফোন নম্বর বা ইমেইল এবং পাসওয়ার্ড লিখুন।',
  'Enter your verification code.': 'আপনার যাচাই কোড লিখুন।',
  'User not found.': 'অ্যাকাউন্টটি পাওয়া যায়নি। আবার লগইন করুন।',
  'Account already verified.': 'অ্যাকাউন্টটি আগেই যাচাই করা হয়েছে।',
  'Too many attempts. Request a new code.': 'অনেকবার চেষ্টা করা হয়েছে। নতুন কোড নিন।',
  'Invalid verification code.': 'যাচাই কোডটি সঠিক নয়। আবার চেষ্টা করুন।',
  'Verification code has expired.': 'যাচাই কোডের মেয়াদ শেষ হয়েছে। নতুন কোড নিন।',
  'Enter a valid phone number.': 'সঠিক ফোন নম্বর লিখুন।',
  'Please wait a minute before requesting another code.': 'নতুন কোডের জন্য এক মিনিট অপেক্ষা করুন।',
  'Could not send SMS. Please try again.': 'এসএমএস পাঠানো যায়নি। আবার চেষ্টা করুন।',
  'Code sent to your phone.': 'আপনার ফোনে কোড পাঠানো হয়েছে।'
}

export const authMessage = (message, bn) => bn ? (banglaMessages[message] || 'কাজটি সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।') : message

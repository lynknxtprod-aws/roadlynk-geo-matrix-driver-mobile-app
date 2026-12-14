export type AppLanguage = "ta" | "en";
type TranslationParams = Record<string, string | number>;

const en = {
  "language.switchToTamil": "Switch to Tamil",
  "language.switchToEnglish": "Switch to English",
  "language.tamil": "தமிழ்",
  "language.english": "English",
  "common.confirm": "Confirm",
  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.show": "Show",
  "common.hide": "Hide",
  "common.showPassword": "Show password",
  "common.hidePassword": "Hide password",
  "common.dismiss": "Dismiss",
  "common.yes": "Yes",
  "common.no": "No",
  "common.driver": "Driver",
  "tabs.home": "Home",
  "tabs.profile": "Profile",
  "login.welcome": "Welcome back",
  "login.title": "Sign in",
  "login.subtitle": "Use your registered mobile number.",
  "login.mobile": "Mobile number",
  "login.mobilePlaceholder": "Mobile number",
  "login.password": "Password",
  "login.passwordPlaceholder": "Password",
  "login.forgotPassword": "Forgot password?",
  "login.forgotPasswordHelp":
    "Please contact your fleet manager to reset your password.",
  "login.mobileRequired": "Mobile number is required.",
  "login.mobileInvalid": "Enter a valid 10-digit mobile number.",
  "login.passwordRequired": "Password is required.",
  "login.invalidCredentials": "Invalid mobile number or password.",
  "login.accountInactive":
    "Your account is inactive. Contact your fleet manager.",
  "login.failed": "Could not sign in. Please try again.",
  "home.welcome": "Welcome, {name}",
  "home.connectionConnecting": "Connecting to live trip updates…",
  "home.connectionReconnecting": "Reconnecting to live trip updates…",
  "home.refresh": "Refresh",
  "home.noActiveTrip": "No active trip",
  "home.noActiveTripMessage": "You don't have a trip assigned right now.",
  "profile.eyebrow": "Account",
  "profile.title": "Profile",
  "profile.language": "Language",
  "profile.driverWithPhone": "Driver · {number}",
  "profile.signOut": "Sign out",
  "profile.signOutTitle": "Sign out?",
  "profile.signOutMessage": "You will need to sign in again to see your trips.",
  "profile.unloadingCompleted": "Unloading completed",
  "profile.unloadingConfirmTitle": "Confirm unloading completed?",
  "profile.unloadingConfirmMessage":
    "Confirm that unloading for this trip is complete.",
  "profile.unloadingSuccessTitle": "Unloading completed",
  "profile.unloadingSuccessMessage": "The trip has been updated.",
  "profile.unloadingError":
    "Could not update unloading status. Please try again.",
  "unload.open": "Update Unloading",
  "unload.title": "Update Unloading",
  "unload.question": "How many bags did you unload?",
  "unload.numberLabel": "Bags unloaded",
  "unload.invalidCount": "Enter how many bags you unloaded (1 or more).",
  "unload.takePhoto": "Upload photo",
  "unload.retake": "Retake photo",
  "unload.photoLabel": "Photo of the unloaded bags",
  "unload.photoRequired": "Take a photo of the unloaded bags.",
  "unload.cameraDenied": "Allow camera access to take the photo.",
  "unload.cameraBlocked": "Camera access is off. Turn it on in the phone settings.",
  "unload.openSettings": "Open settings",
  "unload.cameraError": "Could not open the camera. Please try again.",
  "unload.locationMissing": "The truck's location is not available yet. Please try again.",
  "unload.uploadUnavailable": "Photo upload is not set up yet.",
  "unload.submit": "Submit",
  "unload.sentTitle": "Unloading sent",
  "unload.sentMessage": "The unloaded bags were submitted.",
  "unload.submitError": "Could not send the unloading entry. Please try again.",
  "unload.noTrip": "You have no active trip to unload.",
  "unload.dealerNotEntered": "You can record unloading after the truck reaches the dealer.",
  "unload.exceedsRemaining": "That is more than the bags left in the truck.",
  "bag.truck": "Truck {number}",
  "trip.currentLocation": "Current location",
  "trip.notAvailable": "Not available",
  "trip.speed": "Speed",
  "trip.heading": "Heading",
  "trip.recorded": "Recorded {time}",
  "trip.received": "Received {time}",
  "trip.journey": "Trip journey",
  "trip.start": "Start",
  "trip.destination": "Destination",
  "trip.route": "Route",
  "trip.travelled": "Travelled",
  "trip.showDetails": "Show trip details",
  "trip.hideDetails": "Hide trip details",
  "trip.swipeHint": "Swipe up to show factory and destination, swipe down to hide.",
  "trip.lastDeviation": "Last route deviation",
  "trip.dcNumber": "DC No.",
  "trip.onRoute": "On route",
  "trip.offRoute": "Off route",
  "trip.atDealer": "At dealer location",
  "trip.factory": "Factory",
  "trip.youAreHere": "You are here",
  "map.tilesOffline": "Map tiles can't load — check the internet connection.",
  "map.notConfigured": "Map is not set up in this build.",
  "map.recenter": "Follow my truck",
  "map.locate": "Show my truck",
  "alarm.title": "Alarm",
  "alarm.defaultMessage": "Please check your trip.",
  "alarm.stop": "Stop alarm",
  "push.distanceTitle": "Distance warning",
  "push.distanceMessage": "{truck} is close to its permitted distance.",
  "push.alertError": "Could not check the distance warning.",
  "errorBoundary.title": "Something went wrong",
  "errorBoundary.message": "We hit an unexpected error. Please try again.",
  "errorBoundary.retry": "Try again",
  "error.generic": "Something went wrong. Please try again.",
  "error.timeout": "The server took too long to respond.",
  "error.network": "Cannot reach the server. Check your connection.",
  "error.server": "Server problem. Please try again.",
  "error.validation": "Check the information and try again.",
  "error.tripNotFound": "This trip is no longer active.",
  "error.bagNotOpen": "The bag count is not open for this trip yet.",
  "error.bagAlreadySubmitted":
    "The bag count for this trip was already submitted.",
  "error.sessionUnavailable":
    "Your driver session is unavailable. Please sign in again.",
  "error.companyUnavailable":
    "Your company information is unavailable; live tracking cannot connect.",
  "error.snapshotTimeout":
    "The live trip snapshot was not received. Check your connection.",
  "error.liveDisconnected": "Live connection lost. Reconnecting…",
  "error.sessionExpired": "Your session expired. Please sign in again.",
  "error.liveConnect": "Could not connect to live trip updates.",
  "error.liveSubscription": "The live trip subscription failed.",
  "error.liveStart": "Could not start live trip updates.",
  "error.tripLoad": "Could not load your trip.",
} as const;

export type TranslationKey = keyof typeof en;

const ta: { [K in keyof typeof en]: string } = {
  "language.switchToTamil": "தமிழுக்கு மாற்று",
  "language.switchToEnglish": "ஆங்கிலத்திற்கு மாற்று",
  "language.tamil": "தமிழ்",
  "language.english": "English",
  "common.confirm": "உறுதிப்படுத்து",
  "common.cancel": "ரத்து செய்",
  "common.close": "மூடு",
  "common.show": "காட்டு",
  "common.hide": "மறை",
  "common.showPassword": "கடவுச்சொல்லைக் காட்டு",
  "common.hidePassword": "கடவுச்சொல்லை மறை",
  "common.dismiss": "நீக்கு",
  "common.yes": "ஆம்",
  "common.no": "இல்லை",
  "common.driver": "ஓட்டுநர்",
  "tabs.home": "முகப்பு",
  "tabs.profile": "சுயவிவரம்",
  "login.welcome": "மீண்டும் வந்ததில் மகிழ்ச்சி!",
  "login.title": "உள்நுழைக",
  "login.subtitle": "பதிவு செய்த மொபைல் எண்ணைப் பயன்படுத்தவும்.",
  "login.mobile": "மொபைல் எண்",
  "login.mobilePlaceholder": "மொபைல் எண்",
  "login.password": "கடவுச்சொல்",
  "login.passwordPlaceholder": "கடவுச்சொல்",
  "login.forgotPassword": "கடவுச்சொல் மறந்துவிட்டதா?",
  "login.forgotPasswordHelp":
    "கடவுச்சொல்லை மீட்டமைக்க உங்கள் நிர்வாகியைத் தொடர்புகொள்ளவும்.",
  "login.mobileRequired": "மொபைல் எண்ணை உள்ளிடவும்.",
  "login.mobileInvalid": "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
  "login.passwordRequired": "கடவுச்சொல்லை உள்ளிடவும்.",
  "login.invalidCredentials": "மொபைல் எண் அல்லது கடவுச்சொல் தவறாக உள்ளது.",
  "login.accountInactive":
    "உங்கள் கணக்கு செயல்பாட்டில் இல்லை. உங்கள் நிர்வாகியைத் தொடர்புகொள்ளவும்.",
  "login.failed": "உள்நுழைய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "home.welcome": "வணக்கம், {name}",
  "home.connectionConnecting": "பயணத் தகவலுடன் இணைக்கப்படுகிறது…",
  "home.connectionReconnecting": "பயணத் தகவலுடன் மீண்டும் இணைக்கப்படுகிறது…",
  "home.refresh": "புதுப்பி",
  "home.noActiveTrip": "செயலில் உள்ள பயணம் இல்லை",
  "home.noActiveTripMessage":
    "தற்போது உங்களுக்கு எந்தப் பயணமும் ஒதுக்கப்படவில்லை.",
  "profile.eyebrow": "கணக்கு",
  "profile.title": "சுயவிவரம்",
  "profile.language": "மொழி",
  "profile.driverWithPhone": "ஓட்டுநர் · {number}",
  "profile.signOut": "வெளியேறு",
  "profile.signOutTitle": "வெளியேறவா?",
  "profile.signOutMessage":
    "உங்கள் பயணங்களைப் பார்க்க மீண்டும் உள்நுழைய வேண்டும்.",
  "profile.unloadingCompleted": "இறக்குதல் முடிந்தது",
  "profile.unloadingConfirmTitle": "இறக்குதல் முடிந்ததா?",
  "profile.unloadingConfirmMessage":
    "இந்தப் பயணத்திற்கான இறக்குதல் முடிந்ததை உறுதிப்படுத்தவும்.",
  "profile.unloadingSuccessTitle": "இறக்குதல் முடிந்தது",
  "profile.unloadingSuccessMessage": "பயணத் தகவல் புதுப்பிக்கப்பட்டது.",
  "profile.unloadingError":
    "இறக்குதல் நிலையைப் புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "unload.open": "மூட்டை இறக்கு",
  "unload.title": "மூட்டை இறக்கு",
  "unload.question": "எத்தனை மூட்டைகளை இறக்கினீர்கள்?",
  "unload.numberLabel": "இறக்கிய மூட்டைகள்",
  "unload.invalidCount": "இறக்கிய மூட்டைகளின் எண்ணிக்கையை உள்ளிடவும் (1 அல்லது அதற்கு மேல்).",
  "unload.takePhoto": "புகைப்படம் பதிவேற்று",
  "unload.retake": "மீண்டும் படம் எடு",
  "unload.photoLabel": "இறக்கிய மூட்டைகளின் புகைப்படம்",
  "unload.photoRequired": "இறக்கிய மூட்டைகளைப் புகைப்படம் எடுக்கவும்.",
  "unload.cameraDenied": "புகைப்படம் எடுக்க கேமரா அனுமதி வழங்கவும்.",
  "unload.cameraBlocked": "கேமரா அனுமதி முடக்கப்பட்டுள்ளது. தொலைபேசி அமைப்புகளில் இயக்கவும்.",
  "unload.openSettings": "அமைப்புகளைத் திற",
  "unload.cameraError": "கேமராவைத் திறக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "unload.locationMissing": "லாரியின் இருப்பிடம் இன்னும் கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "unload.uploadUnavailable": "புகைப்படப் பதிவேற்றம் இன்னும் அமைக்கப்படவில்லை.",
  "unload.submit": "சமர்ப்பி",
  "unload.sentTitle": "இறக்கிய விவரம் அனுப்பப்பட்டது",
  "unload.sentMessage": "இறக்கிய மூட்டைகளின் விவரம் சமர்ப்பிக்கப்பட்டது.",
  "unload.submitError": "இறக்கிய விவரத்தை அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "unload.noTrip": "இறக்குவதற்குச் செயலில் உள்ள பயணம் இல்லை.",
  "unload.dealerNotEntered": "லாரி டீலர் இடத்தை அடைந்த பிறகே இறக்கியதைப் பதிவு செய்ய முடியும்.",
  "unload.exceedsRemaining": "லாரியில் மீதமுள்ள மூட்டைகளை விட இது அதிகம்.",
  "bag.truck": "லாரி {number}",
  "trip.currentLocation": "தற்போதைய இடம்",
  "trip.notAvailable": "கிடைக்கவில்லை",
  "trip.speed": "வேகம்",
  "trip.heading": "திசை",
  "trip.recorded": "பதிவானது {time}",
  "trip.received": "பெறப்பட்டது {time}",
  "trip.journey": "பயண விவரம்",
  "trip.start": "தொடக்கம்",
  "trip.destination": "சேருமிடம்",
  "trip.route": "வழித்தடம்",
  "trip.travelled": "பயணித்த தூரம்",
  "trip.showDetails": "பயண விவரங்களைக் காட்டு",
  "trip.hideDetails": "பயண விவரங்களை மறை",
  "trip.swipeHint": "தொழிற்சாலை மற்றும் சேருமிடத்தைக் காண மேலே ஸ்வைப் செய்யவும், மறைக்க கீழே ஸ்வைப் செய்யவும்.",
  "trip.lastDeviation": "கடைசி வழித்தட விலகல்",
  "trip.dcNumber": "DC எண்",
  "trip.onRoute": "வழித்தடத்தில்",
  "trip.offRoute": "வழித்தடம் மாறியது",
  "trip.atDealer": "விநியோக இடத்தை அடைந்தது",
  "trip.factory": "தொழிற்சாலை",
  "trip.youAreHere": "உங்கள் இருப்பிடம்",
  "map.notConfigured": "இந்த பதிப்பில் வரைபடம் அமைக்கப்படவில்லை.",
  "map.recenter": "என் லாரியைப் பின்தொடர்",
  "map.locate": "என் லாரியைக் காட்டு",
  "map.tilesOffline":
    "வரைபடத் தகவலை ஏற்ற முடியவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.",
  "alarm.title": "அலாரம்",
  "alarm.defaultMessage": "உங்கள் பயணத்தைச் சரிபார்க்கவும்.",
  "alarm.stop": "அலாரத்தை நிறுத்து",
  "push.distanceTitle": "தூர எச்சரிக்கை",
  "push.distanceMessage": "{truck} அனுமதிக்கப்பட்ட தூரத்தை நெருங்குகிறது.",
  "push.alertError": "தூர எச்சரிக்கையைச் சரிபார்க்க முடியவில்லை.",
  "errorBoundary.title": "சிக்கல் ஏற்பட்டது",
  "errorBoundary.message":
    "எதிர்பாராத சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
  "errorBoundary.retry": "மீண்டும் முயற்சி",
  "error.generic": "ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
  "error.timeout": "சேவையகத்திலிருந்து பதில் வர அதிக நேரமாகிறது.",
  "error.network":
    "சேவையகத்தை அணுக முடியவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.",
  "error.server": "சேவையகத்தில் சிக்கல். மீண்டும் முயற்சிக்கவும்.",
  "error.validation": "தகவலைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
  "error.tripNotFound": "இந்தப் பயணம் இனி செயலில் இல்லை.",
  "error.bagNotOpen":
    "இந்தப் பயணத்திற்கான மூட்டை எண்ணிக்கை இன்னும் திறக்கப்படவில்லை.",
  "error.bagAlreadySubmitted":
    "இந்தப் பயணத்திற்கான மூட்டை எண்ணிக்கை ஏற்கனவே சமர்ப்பிக்கப்பட்டது.",
  "error.sessionUnavailable":
    "ஓட்டுநர் அமர்வு கிடைக்கவில்லை. மீண்டும் உள்நுழையவும்.",
  "error.companyUnavailable":
    "நிறுவனத் தகவல் கிடைக்கவில்லை; நேரலை கண்காணிப்பை இணைக்க முடியவில்லை.",
  "error.snapshotTimeout":
    "நேரலை பயணத் தகவல் கிடைக்கவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.",
  "error.liveDisconnected":
    "நேரலை இணைப்பு துண்டிக்கப்பட்டது. மீண்டும் இணைக்கப்படுகிறது…",
  "error.sessionExpired": "உங்கள் அமர்வு காலாவதியானது. மீண்டும் உள்நுழையவும்.",
  "error.liveConnect": "நேரலை பயணத் தகவலுடன் இணைக்க முடியவில்லை.",
  "error.liveSubscription": "நேரலை பயணப் பதிவைத் தொடங்க முடியவில்லை.",
  "error.liveStart": "நேரலை பயணத் தகவலைத் தொடங்க முடியவில்லை.",
  "error.tripLoad": "உங்கள் பயணத் தகவலைப் பெற முடியவில்லை.",
};

const dictionaries: Record<AppLanguage, Record<TranslationKey, string>> = {
  en,
  ta,
};
const translationKeysByText = new Map<string, TranslationKey>();
const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

Object.entries(en).forEach(([key, text]) => {
  translationKeysByText.set(text, key as TranslationKey);
});
Object.entries(ta).forEach(([key, text]) => {
  translationKeysByText.set(text, key as TranslationKey);
});
const dynamicTemplates = Object.entries(en)
  .map(([key, template]) => {
    const names = Array.from(
      template.matchAll(/\{(\w+)\}/g),
      (match) => match[1],
    );
    if (names.length === 0) return null;
    const source = template
      .split(/\{\w+\}/g)
      .map(escapeRegExp)
      .join("(.+?)");
    return {
      key: key as TranslationKey,
      names,
      pattern: new RegExp(`^${source}$`),
    };
  })
  .filter(
    (template): template is NonNullable<typeof template> => template !== null,
  );

export const translate = (
  language: AppLanguage,
  key: TranslationKey,
  params: TranslationParams = {},
): string =>
  dictionaries[language][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name)
      ? String(params[name])
      : match,
  );

export const localizeKnownText = (
  text: string,
  language: AppLanguage,
): string => {
  const key = translationKeysByText.get(text);
  if (key) return translate(language, key);

  for (const template of dynamicTemplates) {
    const match = template.pattern.exec(text);
    if (!match) continue;
    const params = Object.fromEntries(
      template.names.map((name, index) => [name, match[index + 1]]),
    );
    return translate(language, template.key, params);
  }
  return text;
};

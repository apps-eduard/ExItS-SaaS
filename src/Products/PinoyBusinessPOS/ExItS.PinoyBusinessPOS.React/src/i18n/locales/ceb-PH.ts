import { en } from "./en";



export const cebPH: Record<keyof typeof en, string> = {
  ...en,
  "accessDenied.antiforgery": "Dili ma-verify kining aksyon. I-reload ang page ug sulayi pag-usab.",

  "accessDenied.antiforgeryTitle": "Napakyas ang security check",

  "accessDenied.branchNotAccessible": "Dili accessible nga Active branch kana para niining account.",

  "accessDenied.openShiftBlocksBranchSwitch":

    "Sirad-a o kanselahon una ang imong bukas nga cashier shift sa dili pa mobalhin sa lain nga branch.",
  "accessDenied.openShiftTitle": "Open cashier shift",
  "accessDenied.openShiftGoToShifts": "Go to shifts",

  "accessDenied.branchTitle": "Unavailable ang branch",

  "accessDenied.detail": "Wala kay access sa Pinoy Business POS para niining business.",

  "accessDenied.generic": "Dili maabli kini nga workspace. Sulayi pag-usab o pag-sign in pag-usab.",

  "accessDenied.profileRequired": "Kinahanglan og Organization account profile ang organization workspace.",

  "accessDenied.serviceTitle": "Temporaryo nga unavailable",

  "accessDenied.serviceUnavailable": "Dili mahuman sa Pinoy Business POS ang pag-abli niining workspace. Sulayi pag-usab sa diotayng panahon.",

  "accessDenied.sessionExpired": "Nag-expire na ang imong session. Palihog pag-sign in pag-usab.",

  "accessDenied.sessionTitle": "Nag-expire ang session",

  "accessDenied.staffOrgLock": "Kini nga staff account naka-lock sa iyang home organization. Pag-sign in og laing account aron mogamit og laing organization.",

  "accessDenied.title": "Gidili ang access sa product",

  "account.menu": "Account menu",
  "account.personalAccount": "Personal account",
  "account.myProfile": "My profile",
  "account.settings": "Account settings",

  "account.role.admin": "Admin",

  "account.role.cashier": "Cashier",

  "account.role.manager": "Manager",

  "account.role.owner": "Owner",

  "account.signedIn": "Naka-sign in",

  "account.switchToPersonal": "Balhin ngadto sa Personal",

  "account.switchingPersonal": "Gibalhin?",

  "accountClass.deniedDetail": "Pag-sign in gamit ang hustong Personal o Organization staff account. Ang person-link dili magpaambit og session o permiso.",

  "accountClass.deniedLede": "Kini nga screen para sa laing klase sa account.",

  "accountClass.deniedTitle": "Dili tugotan ang klase sa account",

  "accountClass.switchingLabel": "Switching account?",

  "app.name": "Pinoy Business POS",

  "app.skipToContent": "Laktaw ngadto sa sulod",

  "auth.backToSignIn": "Back to Sign In",

  "auth.activateTitle": "Activate your account",

  "auth.createPassword": "Create a password to finish activating your Personal account.",

  "auth.passwordRequirements": "Use at least 12 characters with upper and lower case letters, a number, and a symbol.",

  "auth.passwordRequirementsLocalValidation":

    "Local Validation: any non-empty password works (one character is enough). Ignore the browser if it asks for 12 characters.",

  "auth.newPassword": "New password",

  "auth.confirmPassword": "Confirm password",

  "auth.passwordsMustMatch": "Passwords must match.",

  "auth.fieldRequired": "This field is required.",

  "auth.activateAccount": "Activate Account",

  "auth.activating": "Activating?",

  "auth.activationFailed": "Could not activate this account. Try again or request a new link.",

  "auth.activationLinkInvalid": "This activation link is missing or incomplete. Open the link from your email, or register again.",

  "auth.resetTitle": "Choose a new password",

  "auth.resetLede": "Enter a new password for your ExItS account.",

  "auth.resetPassword": "Reset Password",

  "auth.resetting": "Saving?",

  "auth.resetFailed": "Could not reset your password. Try again or request a new link.",

  "auth.resetLinkInvalid": "This reset link is missing or incomplete. Open the link from your email, or request a new reset.",

  "auth.tokenExpired": "This link has expired. Request a new one from Sign In.",

  "auth.tokenInvalid": "This link is no longer valid. Request a new one from Sign In.",

  "auth.noticeActivated": "Your account is active. Sign in with your email and password.",

  "auth.noticeReset": "Your password was updated. Sign in with your new password.",

  "auth.brandLine": "Expert IT Solutions",

  "auth.continueWithFacebook": "Continue with Facebook",

  "auth.continueWithGoogle": "Continue with Google",

  "auth.googleSignInFailed": "Wala nahuman ang Google sign-in. Sulayi pag-usab.",

  "auth.continueWithPin": "Use Offline PIN",

  "auth.facebook": "Facebook",

  "auth.forgotPassword": "Forgot Password",

  "auth.forgotPasswordAck": "If an account matches that login, reset instructions have been sent. Check your email.",

  "auth.forgotPasswordLede": "Enter your email or staff login. If an account exists, we will send reset instructions.",

  "auth.forgotPasswordOffline": "Internet connection is required to reset your password.",

  "auth.forgotPasswordSubmit": "Send reset link",

  "auth.forgotPasswordSubmitting": "Sending?",

  "auth.forgotPasswordTitle": "Reset your password",

  "auth.google": "Google",

  "auth.hidePassword": "Hide password",

  "auth.mailpitHint": "Local Validation: open Mailpit to read the message.",

  "auth.mailpitOpen": "Open Mailpit",

  "auth.offlineBannerDetail": "Online sign-in is unavailable until you reconnect.",

  "auth.offlineBannerTitle": "You are offline",

  "auth.offlineGrantExpired": "Offline authorization expired. Connect to the internet and sign in again.",

  "auth.offlinePasswordBlocked": "Connect to the internet to sign in with your password.",

  "auth.offlinePinUnavailable": "Offline login isn't available on this device yet. Connect to the internet and sign in first.",

  "auth.offlineSignUpBlocked": "Connect to the internet to create a Personal account.",

  "auth.orDivider": "or",

  "auth.pinLogin": "PIN",

  "auth.productLine": "Pinoy Business POS",

  "auth.providerOffline": "Connect to the internet to use online sign-in providers.",

  "auth.providerUnavailable": "That sign-in provider is not configured on this server.",

  "auth.rememberMe": "Remember Me",

  "auth.showPassword": "Show password",

  "auth.signUpAck": "Registration started. Check your email to activate your Personal account, then sign in.",

  "auth.signUpEmailLabel": "Email",

  "auth.signUpLede": "Create a Personal account only. This does not create an organization or POS access.",

  "auth.signUpNameLabel": "Display name",

  "auth.signUpSubmit": "Create Personal account",

  "auth.signUpSubmitting": "Creating account?",

  "auth.socialHelperOffline": "Online sign-in providers are unavailable while offline.",

  "auth.socialHelperOnline": "Use Facebook, Google, or your offline PIN when this device is prepared.",

  "auth.tabSignIn": "Sign In",

  "auth.tabSignUp": "Sign Up",

  "auth.tabsLabel": "Authentication tabs",

  "auth.usernameHintHide": "Itago ang tabang sa sign-in username",

  "auth.usernameHintShow": "Ipakita ang tabang sa sign-in username",

  "branches.additionalPerKm": "Dugang bayad kada km",

  "branches.addressLine1": "Address line 1",

  "branches.addressLine2": "Address line 2",

  "branches.addressTitle": "Address",

  "branches.backList": "Back to Branches & Warehouses",

  "branches.backOrg": "Balik sa organisasyon",

  "branches.baseFee": "Base nga bayad sa delivery",

  "branches.cancel": "Kanselahon",

  "branches.channel.delivery": "Delivery",
  "branches.confirm.enablePickupTitle": "Turn on Pickup?",
  "branches.confirm.enablePickupDetail":
    "This branch will accept pickup for purchase orders and customer orders that use pickup.",
  "branches.confirm.enablePickupConfirm": "Turn on",
  "branches.confirm.disablePickupTitle": "Turn off Pickup?",
  "branches.confirm.disablePickupDetail":
    "Pickup will no longer be available for this branch until you turn it back on.",
  "branches.confirm.disablePickupConfirm": "Turn off",
  "branches.confirm.enableDeliveryTitle": "Turn on Delivery?",
  "branches.confirm.enableDeliveryDetail":
    "This branch will accept delivery for purchase orders and customer orders that use delivery.",
  "branches.confirm.enableDeliveryConfirm": "Turn on",
  "branches.confirm.disableDeliveryTitle": "Turn off Delivery?",
  "branches.confirm.disableDeliveryDetail":
    "Delivery will no longer be available for this branch until you turn it back on.",
  "branches.confirm.disableDeliveryConfirm": "Turn off",
  "branches.confirm.enableOrderingTitle": "Turn on Online orders?",
  "branches.confirm.enableOrderingDetail":
    "Customers will be able to place online orders at this branch.",
  "branches.confirm.enableOrderingConfirm": "Turn on",
  "branches.confirm.pauseOrderingTitle": "Pause Online orders?",
  "branches.confirm.pauseOrderingDetail":
    "New online orders will be paused. Pickup and Delivery settings stay configured.",
  "branches.confirm.pauseOrderingConfirm": "Pause",
  "branches.confirm.resumeOrderingTitle": "Resume Online orders?",
  "branches.confirm.resumeOrderingDetail":
    "Online orders will be available again for this branch.",
  "branches.confirm.resumeOrderingConfirm": "Resume",

  "branches.channel.ordering": "Online orders",

  "branches.channel.pickup": "Pickup",

  "branches.city": "Dakbayan",

  "branches.configure": "I-configure",

  "branches.contactPhone": "Contact phone",

  "branches.coordsPairRequired": "Isulod ang latitude ug longitude, o limpyohan ang duha.",

  "branches.countryCode": "Country code",

  "branches.day.friday": "Biyernes",

  "branches.day.monday": "Lunes",

  "branches.day.saturday": "Sabado",

  "branches.day.sunday": "Domingo",

  "branches.day.thursday": "Huwebes",

  "branches.day.tuesday": "Martes",

  "branches.day.wednesday": "Miyerkules",

  "branches.deliveryAreas.add": "Pagdugang og area",

  "branches.deliveryAreas.addFailed": "Dili madugang ang delivery area.",

  "branches.deliveryAreas.added": "Gidugang ang delivery area.",

  "branches.deliveryAreas.city": "Dakbayan / munisipyo",

  "branches.deliveryAreas.cityRequired": "Gikinahanglan ang dakbayan o munisipyo.",

  "branches.deliveryAreas.region": "Rehiyon",

  "branches.deliveryAreas.regionSelect": "Rehiyon",

  "branches.deliveryAreas.regionPlaceholder": "Pilia ang rehiyon",

  "branches.deliveryAreas.regionSearchPlaceholder": "Pangita og rehiyonâ€¦",

  "branches.deliveryAreas.regionSelected": "Napiling rehiyon",

  "branches.deliveryAreas.changeRegion": "Usba",

  "branches.deliveryAreas.noRegionMatch": "Walay tumugmang rehiyon",

  "branches.deliveryAreas.regionsLoading": "Nag-load sa mga rehiyonâ€¦",

  "branches.deliveryAreas.regionsFailed": "Dili ma-load ang mga rehiyon.",

  "branches.deliveryAreas.pickRegionFirst": "Pilia una ang rehiyon aron makapili og mga dakbayan.",

  "branches.deliveryAreas.citiesInRegion": "Mga dakbayan ug munisipyo",

  "branches.deliveryAreas.citySelect": "Dakbayan / munisipyo",

  "branches.deliveryAreas.cityPlaceholder": "Pilia ang dakbayan o munisipyo",

  "branches.deliveryAreas.citiesLoading": "Nag-load sa mga dakbayanâ€¦",

  "branches.deliveryAreas.citiesFailed": "Dili ma-load ang mga dakbayan.",

  "branches.deliveryAreas.noCitiesInRegion": "Walay dakbayan niining rehiyon.",

  "branches.deliveryAreas.remove": "Kuhaa ang delivery area",

  "branches.deliveryAreas.removeFailed": "Dili makuha ang delivery area.",

  "branches.deliveryAreas.removed": "Gikuha ang delivery area.",

  "branches.deliveryAreasEmpty": "Wala pay delivery areas.",

  "branches.deliveryAreasLede": "Pagpili og rehiyon, dayon pilia ang mga dakbayan o munisipyo diin mag-deliver ang branch.",

  "branches.deliveryAreasTitle": "Mga delivery area",

  "branches.deliveryAreas.country": "Nasud",

  "branches.deliveryAreas.philippines": "Pilipinas (PH)",

  "branches.deliveryAreas.search": "Pangita og dakbayan o munisipyo",

  "branches.deliveryAreas.searchPlaceholder": "Pangita???",

  "branches.deliveryAreas.typeToSearch": "I-type ang dakbayan o munisipyo",

  "branches.deliveryAreas.searching": "Nangita???",

  "branches.deliveryAreas.noMatch": "Walay tumugmang dakbayan o munisipyo",

  "branches.deliveryAreas.searchFailed": "Dili makapangita og localities.",

  "branches.deliveryAreas.cityType": "Dakbayan",

  "branches.deliveryAreas.municipality": "Munisipyo",

  "branches.deliveryAreas.alreadyAdded": "Naidugang na",

  "branches.deliveryAreas.selectedTitle": "Mga gipili nga delivery area",

  "branches.deliveryAreas.needsVerification": "Kinahanglan i-verify",

  "branches.deliveryAreas.verified": "Verified",

  "branches.deliveryAreas.replace": "Ilisan",

  "branches.deliveryAreas.replaceHint": "Pilia ang rehiyon, dayon pilia ang opisyal nga dakbayan o munisipyo aron ilisan ang wala pa ma-verify nga area.",

  "branches.deliveryDisabled": "Delivery: Naka-disable",

  "branches.deliveryEnabled": "Delivery: Naka-enable",

  "branches.deliveryNotReady": "Delivery: Dili pa andam",

  "branches.deliveryPolicyTitle": "Palisiya sa delivery",

  "branches.denied": "Organization owners ug administrators lang ang makadumala sa branch fulfillment.",

  "branches.detailsTitle": "Detalye sa branch",

  "branches.disableDelivery": "I-disable ang delivery",

  "branches.editLede": "Fulfillment nga lokasyon, oras sa operasyon, ug kahimtang sa pickup/delivery.",

  "branches.editTitle": "Branch settings",

  "branches.emptyDetail": "Paghimo una og branch sa Platform sa dili pa i-configure ang fulfillment dinhi.",

  "branches.emptyTitle": "Walay branch",

  "branches.enableDelivery": "I-enable ang delivery",

  "branches.enableOrdering": "I-enable ang online orders",

  "branches.enablePickup": "I-enable ang pickup",


  "branches.freeThreshold": "Threshold para sa libreng delivery",

  "branches.fulfillmentFailed": "Dili ma-update ang fulfillment settings.",

  "branches.fulfillmentTitle": "Pickup ug delivery",

  "branches.gps.denied": "Gibalibaran ang permiso sa lokasyon.",

  "branches.gps.timeout": "Nag-timeout ang request sa lokasyon.",

  "branches.gps.unavailable": "Dili makuha ang kasamtangang lokasyon.",

  "branches.gps.unsupported": "Kini nga browser wala mosuporta sa lokasyon.",

  "branches.gpsAssist": "Gamita ang kasamtangang lokasyon",

  "branches.gpsWorking": "Nagkuha sa lokasyon?",

  "branches.hours24": "Abierto 24 ka oras",

  "branches.hoursClosed": "Sirado",

  "branches.hoursConfigured": "Naka-configure na ang oras.",

  "branches.hoursEnd": "Mosira",

  "branches.hoursNotConfigured": "Wala pa naka-configure ang oras.",

  "branches.hoursOpen": "Abierto",

  "branches.hoursStart": "Moabli",

  "branches.hoursSameAllDaysTitle": "Same hours for every day",

  "branches.hoursSameAllDaysLede":
    "Set opens and closes once, then apply to all days â€” or mark every day open 24 hours.",

  "branches.hoursApplyAll": "Apply to all days",

  "branches.hoursApplyFromDay": "Apply to all days",

  "branches.hoursAllDayEveryDay": "Open 24 hours every day",

  "branches.hoursClosedEveryDay": "Closed every day",

  "branches.mapUnavailable": "Dili available ang mapa karon. Gamita ang kasamtangang lokasyon o isulod ang coordinates manually.",

  "branches.mapChooseOnMap": "Pilia sa mapa",

  "branches.mapChangeOnMap": "Usiso sa mapa",

  "branches.mapSelectedLocation": "Gipiling lokasyon",

  "branches.mapNoSelection": "Walay gipili nga lokasyon.",

  "branches.mapAdvancedCoordinates": "Advanced nga coordinates",

  "branches.mapPickerTitle": "Pilia ang lokasyon sa branch",

  "branches.mapPickerHint": "I-tap ang mapa o i-drag ang pin aron itakda ang lokasyon sa branch.",

  "branches.mapUseThisLocation": "Gamita kini nga lokasyon",

  "branches.saveDetails": "I-save ang detalye",

  "branches.saveHours": "I-save ang oras",

  "branches.saveLocation": "I-save ang lokasyon",

  "branches.savePolicy": "I-save ang polisiya",

  "branches.savedDetails": "Na-save ang detalye sa branch.",

  "branches.savedHours": "Na-save ang operating hours.",

  "branches.savedLocation": "Na-save ang lokasyon.",

  "branches.savedPolicy": "Na-save ang delivery policy.",

  "branches.hoursTitle": "Oras sa operasyon",

  "branches.includedKm": "Apil nga distansya (km)",

  "branches.invalidLatitude": "Ang latitude kinahanglan tali sa -90 ug 90 (WGS84).",

  "branches.invalidLongitude": "Ang longitude kinahanglan tali sa -180 ug 180 (WGS84).",

  "branches.latitude": "Latitude",

  "branches.listLede": "I-set ang address, map coordinates, oras, ug pickup o delivery para sa matag branch.",

  "branches.listTitle": "Branch fulfillment",
  "branches.offerDeliveryTitle": "Organization Delivery",
  "branches.offerDeliveryLede": "Offer Delivery to buyers organization-wide. Branch delivery setup is preserved when this is off.",
  "branches.offerDelivery": "Offer Delivery",
  "branches.offerDeliveryOnHint": "Allow connected business customers to choose Delivery from delivery-ready branches.",
  "branches.offerDeliveryOffHint": "Delivery is paused for connected buyers. Branch delivery setup is preserved.",
  "branches.offerDeliveryFailed": "Could not update Offer Delivery.",

  "branches.loadError": "Dili ma-load ang mga branch.",

  "branches.longitude": "Longitude",

  "branches.mapFallback": "Dili available ang mapa karon. Gamita ang kasamtangang lokasyon o isulod ang coordinates manually.",

  "branches.mapHint": "Itakda ang eksaktong lokasyon diin magsugod ang delivery.",

  "branches.mapProviderReady": "Naka-configure ang map provider niini nga build.",

  "branches.mapTitle": "Lokasyon sa delivery",

  "branches.maximumKm": "Maximum nga distansya sa delivery (km)",

  "branches.minimumOrder": "Minimum nga order",

  "branches.missing.branchActive": "Aktibong branch",

  "branches.missing.branchAddress": "Kompletong address sa branch",

  "branches.missing.deliveryArea": "Delivery service area",

  "branches.missing.deliveryEntitlement": "Entitlement sa delivery",

  "branches.missing.deliveryPolicy": "Palisiya sa delivery",

  "branches.missing.mapLocation": "Coordinates sa mapa",

  "branches.missing.orderingEntitlement": "Entitlement sa customer ordering",

  "branches.missing.storeContact": "Contact phone sa tindahan",

  "branches.missing.storeHours": "Oras sa tindahan",

  "branches.missing.timezone": "Time zone",

  "branches.missing.unknown": "Dugang requirement",

  "branches.missingNone": "Kompleto na ang setup requirements.",

  "branches.configuredButMethodsOff":
    "Configuration complete. Enable Pickup or Delivery to activate PO fulfillment.",

  "branches.missingTitle": "Kulanga nga configuration",

  "branches.name": "Ngalan",

  "branches.type": "Klase sa branch",

  "branches.type.retail": "Retail (baligya)",

  "branches.type.warehouse": "Bodega",

  "branches.type.retailHelp": "Lugar sa pagbaligya ug imbentaryo.",

  "branches.type.warehouseHelp": "Imbentaryo, pagpalit, ug transfer lang - walay retail sales.",

  "branches.type.warehouseLocked": "Warehouse branches require Pro or Pro+. Upgrade your plan to enable this option.",

  "branches.nameRequired": "Kinahanglan ang ngalan sa branch.",

  "branches.notFound": "Wala nakit-an ang branch niini nga organisasyon.",

  "branches.openGoogleMaps": "Ablihi sa Google Maps",

  "branches.openOsm": "Ablihi sa OpenStreetMap",

  "branches.orderingDisabled": "Online orders: Naka-disable",

  "branches.orderingEnabled": "Online orders: Naka-enable",

  "branches.orderingNotReady": "Online orders: Dili pa andam",

  "branches.orderingPaused": "Online orders: Naka-pause",

  "branches.pauseOrders": "I-pause ang online orders",

  "branches.pickupDisabled": "Pickup: Naka-disable",

  "branches.pickupEnabled": "Pickup: Naka-enable",

  "branches.pickupNotReady": "Pickup: Dili pa andam",

  "branches.postalCode": "Postal code",

  "branches.progress.of": "{complete} sa {total} kompleto",

  "branches.readinessTitle": "Kahimtang sa fulfillment",
  "branches.poFulfillment.title": "Purchase Order Fulfillment",

  "branches.poFulfillment.status.ready": "Ready",

  "branches.poFulfillment.status.setupRequired": "Setup required",

  "branches.poFulfillment.lede.setupRequired": "Complete the required fulfillment setup before this branch can fulfill connected purchase orders.",

  "branches.poFulfillment.lede.configuredButOff":
    "Configuration complete. Enable Pickup or Delivery to activate PO fulfillment.",

  "branches.poFulfillment.lede.ready": "This branch can fulfill connected purchase orders.",

  "branches.poFulfillment.readyNote": "This branch can fulfill connected purchase orders.",

  "branches.poFulfillment.whyRequiredTitle": "Why is this required?",

  "branches.poFulfillment.whyRequiredBody":
    "Connected purchase orders need at least one active fulfillment method. Enable Pickup or Delivery so buyers can choose how the order will be fulfilled.",

  "branches.poFulfillment.helper.pickup":
    "Enable if customers will collect connected purchase orders from this branch.",

  "branches.poFulfillment.helper.delivery":
    "Enable if this branch will deliver connected purchase orders.",
  "branches.poFulfillment.helper.deliveryOrgOfferOff":
    "This branch Delivery switch is ON (setup kept). Buyers still will not see Delivery until you turn Offer Delivery on under Branches.",

  "branches.poFulfillment.checklist.enableMethod": "Enable at least one fulfillment method",

  "branches.poFulfillment.checklist.branchInfo": "Complete required branch information",

  "branches.poFulfillment.checklist.branchInfoComplete": "Required branch information complete",

  "branches.poFulfillment.checklist.pickupReady": "Pickup ready",

  "branches.poFulfillment.checklist.pickupIncomplete": "Finish Pickup setup",

  "branches.poFulfillment.checklist.deliveryReady": "Delivery ready",

  "branches.poFulfillment.checklist.deliveryIncomplete": "Finish Delivery setup",

  "branches.poFulfillment.methodOff": "Off",

  "branches.poFulfillment.methodReady": "Ready",

  "branches.poFulfillment.methodSetup": "Setup required",

  "branches.poFulfillment.configure": "Configure fulfillment",

  "branches.poFulfillment.openDetails": "Branch details",

  "branches.poFulfillment.summaryTitle": "Supplier readiness",

  "branches.poFulfillment.summary.fulfillment": "Fulfillment",

  "branches.poFulfillment.summary.catalog": "Catalog",

  "branches.poFulfillment.summary.payments": "Payments",

  "branches.poFulfillment.summary.contact": "Contact",

  "branches.poFulfillment.viewSupplierReadiness": "View supplier readiness",


  "branches.reason.branchAddressIncomplete": "Dili kompleto ang address sa branch",

  "branches.reason.branchInactive": "Dili aktibo ang branch",

  "branches.reason.customerOrderingDisabled": "Naka-disable ang customer ordering",

  "branches.reason.deliveryAreaMissing": "Walay delivery service area",

  "branches.reason.deliveryDisabled": "Naka-disable ang delivery",

  "branches.reason.deliveryEntitlementMissing": "Walay delivery entitlement",

  "branches.reason.deliveryPolicyIncomplete": "Dili kompleto ang palisiya sa delivery",

  "branches.reason.deliveryPolicyMissing": "Walay palisiya sa delivery",

  "branches.reason.mapLocationMissing": "Walay lokasyon sa mapa",

  "branches.reason.onlineOrdersPaused": "Naka-pause ang online orders",

  "branches.reason.orderingEntitlementMissing": "Walay ordering entitlement",

  "branches.reason.pickupDisabled": "Naka-disable ang pickup",

  "branches.reason.storeClosed": "Sirado ang tindahan karon",

  "branches.reason.storeContactMissing": "Walay contact sa tindahan",

  "branches.reason.storeHoursInvalid": "Dili valid ang oras sa tindahan",

  "branches.reason.storeHoursMissing": "Walay oras sa tindahan",

  "branches.reason.timezoneMissing": "Walay time zone",

  "branches.reason.unknown": "Dugang rason sa kahimtang",

  "branches.region": "Rehiyon",

  "branches.resumeOrders": "Ipadayon ang online orders",

  "branches.save": "I-save",

  "branches.saveActions": "Mga aksyon sa pag-save",

  "branches.saveFailed": "Dili ma-save ang branch settings.",

  "branches.saved": "Na-save ang branch fulfillment settings.",

  "branches.saving": "Nag-save?",

  "branches.setupGapsLede": "Punoa kini sa ubos, dayon i-save sa dili pa i-enable ang pickup o delivery.",

  "branches.setupGapsTitle": "Aron makompleto ang setup",

  "branches.setupTabsLabel": "Mga seksyon sa branch setup",

  "branches.status.disabled": "Naka-disable",

  "branches.status.enabled": "Naka-enable",

  "branches.status.notReady": "Dili pa ready",

  "branches.status.paused": "Naka-pause",

  "branches.tab.areas": "Delivery areas",

  "branches.setup.title": "Setup sa branch",

  "branches.setup.description": "Susihon ang matag bahin sa dili pa mahimong live kini nga branch.",

  "branches.setup.backToBranch": "Balik sa branch",

  "branches.setup.overall": "Kinatibuk-ang kahandaan",

  "branches.setup.overallStatus.NotStarted": "Wala pa nagsugod",

  "branches.setup.overallStatus.NeedsAttention": "Kinahanglan og pagtagad",

  "branches.setup.overallStatus.Ready": "Andam na",

  "branches.setup.section.Details": "Detalye sa branch",

  "branches.setup.section.Staff": "Access sa staff",

  "branches.setup.section.Products": "Mga produkto",

  "branches.setup.section.Pricing": "Presyo",

  "branches.setup.section.Inventory": "Sinugdanang inventory",

  "branches.setup.section.Parties": "Mga customer ug supplier",

  "branches.setup.section.Fulfillment": "Fulfillment",

  "branches.setup.section.Device": "Mga device",

  "branches.setup.sectionStatus.Complete": "Kompleto",

  "branches.setup.sectionStatus.NeedsAttention": "Kinahanglan og pagtagad",

  "branches.setup.sectionStatus.Optional": "Opsyonal",

  "branches.setup.sectionStatus.NotApplicable": "Dili applicable",

  "branches.setup.openSection": "Ablihi",

  "branches.setup.markVisited": "Markahi nga nabistahan",

  "branches.setup.loadError": "Dili ma-load ang kahandaan sa branch setup.",

  "branches.setup.workspaceBranchHint": "Ilisi ang workspace branch aron motugma niini nga setup page alang sa operational actions.",

  "branches.tab.details": "Detalye sa branch",

  "branches.tab.hours": "Oras sa operasyon",

  "branches.tab.location": "Lokasyon sa delivery",

  "branches.tab.overview": "Overview",

  "branches.tab.policy": "Palisiya sa delivery",

  "branches.timeZone": "Time zone",

  "branches.toggle.completeSetupFirst": "Kompletuhon una ang setup",

  "branches.toggle.deliveryNotInPlan": "Wala ang delivery sa imong plan",

  "cashHandling.add": "Idugang",

  "cashHandling.addDenomination": "Pagdugang og denomination",

  "cashHandling.addDenominationPlaceholder": "Amount",

  "cashHandling.closingTitle": "Closing shift",

  "cashHandling.denied": "Wala kay permiso nga usbon ang cash handling settings.",

  "cashHandling.denominationsHelp": "Magamit sa cashiers kini nga values isip counting helper. Dili sila makahimo og laing denominations.",

  "cashHandling.denominationsTitle": "Cash denominations nga gipakita sa cashiers",

  "cashHandling.emptyDenoms": "Walay naka-configure nga cash denominations",

  "cashHandling.emptyDenomsDetail": "Makabutang gihapon ka og total cash amount manually kung mag-abli o magsirado og shift.",

  "cashHandling.invalidDenomination": "Butangi og valid nga amount nga labaw sa zero.",

  "cashHandling.lede": "Pagpili kanus-a kinahanglan magbilang og cash ang cashiers, ug unsang denominations ang mogawas isip helpers.",

  "cashHandling.loadError": "Dili ma-load ang cash handling settings.",

  "cashHandling.openingTitle": "Opening shift",

  "cashHandling.policyTitle": "Shift cash count",

  "cashHandling.remove": "Kuhaa ang {amount} denomination",

  "cashHandling.requireClosing": "Require ang cash count kung magsirado og shift",

  "cashHandling.requireClosingHelp": "Kinahanglan magbutang og closing cash ang cashiers sa wala pa masirado ang shift.",

  "cashHandling.requireOpening": "Require ang cash count kung mag-abli og shift",

  "cashHandling.requireOpeningHelp": "Kinahanglan magbutang og opening cash ang cashiers sa wala pa magsugod ang shift.",

  "cashHandling.resetDefaults": "I-reset sa default",

  "cashHandling.resetSaved": "Na-reset ang cash denominations sa default.",

  "cashHandling.save": "I-save ang changes",

  "cashHandling.saveError": "Dili ma-save ang cash handling settings.",

  "cashHandling.saved": "Na-save ang cash handling settings.",

  "cashHandling.snapshotHint": "Mo-apply ang changes sa sunod nga shift. Ang naka-abli na nga shift magpabilin sa policy niadtong nagsugod.",

  "cashHandling.title": "Cash handling",

  "catalog.addBrand": "Pagdugang og brand",

  "catalog.addCategory": "Pagdugang og category",

  "catalog.addPurchaseUnit": "Pagdugang og purchase package",

  "catalog.addSellUnit": "Pagdugang og sell package",

  "catalog.addingBrand": "Nagdugang?",

  "catalog.addingCategory": "Nagdugang?",

  "catalog.allBrands": "Tanang brands",

  "catalog.allCategories": "Tanang categories",

  "catalog.allowsCustomQuantity": "Tugoti ang measured quantity",

  "catalog.allowsCustomQuantityHint":

    "Para sa pagbaligya pinaagi sa gisukod nga kantidad sama sa 0.5 kg o 250 g.",

  "catalog.back": "Balik sa products",

  "catalog.barcode": "Barcode / kodigo",

  "catalog.baseSellingPrice": "Sukaranan nga baligya nga presyo",

  "catalog.baseSellingPriceHint":

    "Default nga presyo para sa base unit. Ma-override kini sa package-specific prices kung gibutang.",

  "catalog.baseUnit": "Sukaranan nga unit of measure",

  "catalog.brand": "Tatak / brand",

  "catalog.brandAlreadyExists": "Anaa na ang brand.",

  "catalog.categoryAlreadyExists": "Anaa na ang category.",

  "catalog.brandOptional": "Opsyonal ang tatak.",

  "catalog.brandStatusFilter": "Status sa brand",

  "catalog.brandsLede": "Organisaha ang products sumala sa brand.",

  "catalog.brandsTitle": "Brands",

  "catalog.businessTemplate": "Template sa negosyo",

  "catalog.byWeightRequiresKg": "Ang by weight kinahanglan og base unit nga Kilogram.",

  "catalog.canBeSold": "Mabaligya",

  "catalog.businessUsage.question": "Unsaon paggamit sa tindahan kini nga produkto?",
  "catalog.capability.question": "Paggamit / kapabilidad sa produkto",
  "catalog.capability.canBeSold": "Mahimong ibaligya",
  "catalog.capability.canBeSoldHint": "Makita sa Sell floor kung offered sa branch.",
  "catalog.capability.canBeIngredient": "Mahimong gamiton isip production ingredient",
  "catalog.capability.canBeIngredientHint": "Eligible isip materyal sa Production setups.",
  "catalog.capability.isProduced": "Produced / manufactured product",
  "catalog.capability.isProducedHint": "Gihimo o giandam sa business (production output).",
  "production.setups.ingredients": "Mga ingredient / materyal",
  "production.setups.outputTabProduced": "Mga produced item",
  "production.setups.outputTabAll": "Tanang eligible",

  "catalog.businessUsage.resale": "Para ibaligya",

  "catalog.businessUsage.resaleHint": "Gipalit ug gibaligya ang parehong produkto sa kostumer.",

  "catalog.businessUsage.ingredient": "Materyal / sangkap",

  "catalog.businessUsage.ingredientHint": "Gigamit sa paghimo o pag-andam og laing produkto.",

  "catalog.businessUsage.internalUse": "Alang sa tindahan ra",

  "catalog.businessUsage.internalUseHint": "Gigamit sa tindahan, dili ibaligya sa kostumer.",

  "catalog.businessUsage.producedItem": "Nahimong produkto",

  "catalog.businessUsage.producedItemHint": "Gihimo o giandam sa inyong negosyo.",

  "catalog.businessUsage.label": "Paggamit sa tindahan",

  "catalog.businessUsage.leaveSellFloor": "Dili na makita kini nga produkto sa Sell screen.",

  "catalog.businessUsage.chooseRequired": "Pilia kung unsaon paggamit sa tindahan kini nga produkto.",

  "catalog.businessUsage.filterAll": "Tanan",

  "catalog.businessUsage.filterResale": "Para ibaligya",

  "catalog.businessUsage.filterIngredient": "Mga sangkap",

  "catalog.businessUsage.filterInternal": "Alang sa tindahan ra",

  "catalog.businessUsage.filterProduced": "Nahimo",

  "catalog.cancelRename": "Kanselahon",

  "catalog.categoriesLede": "Organisaha ang products ngadto sa categories.",

  "catalog.categoriesTitle": "Mga kategoriya sa produkto",

  "catalog.category": "Kategoriya",

  "catalog.categoryStatusFilter": "Status sa kategorya",

  "catalog.configurePackages": "Gamita ang lain-laing purchase o selling packages",

  "catalog.conflict": "Giilisan ang product sa laing dapit. I-reload ug sulayi pag-usab.",

  "catalog.deactivate": "I-deactivate / hunonga",

  "catalog.description": "Deskripsyon",

  "catalog.duplicate.title": "Anaa na ang product",

  "catalog.duplicate.useExisting": "Gamita ang existing product",

  "catalog.duplicate.hiddenForeign":

    "Aduna nay product nga may sama nga ngalan sa inyong organization. Dili mahimo ang duplicate. Pangutan-a ang organization administrator aron susihon kini.",

  "catalog.duplicate.inactive": "Anaa na ang product apan inactive.",

  "catalog.duplicate.notOffered":

    "Anaa na kini nga product sa inyong organization apan wala pa ginatanyag niining branch.",

  "catalog.duplicate.organizationProduct": "Organization product",

  "catalog.duplicate.branchProduct": "Branch product",

  "catalog.editProduct": "Usba ang product",

  "catalog.emptyBrands": "Walay nakit-an nga brands",

  "catalog.emptyBrandsDetail": "Pagdugang og brand, dayon i-assign kini sa products.",

  "catalog.emptyCategories": "Wala pay categories",

  "catalog.emptyCategoriesDetail": "Pagdugang og category, dayon i-assign kini sa products.",

  "catalog.emptyProducts": "Wala pay products",

  "catalog.emptyProductsDetail": "Paghimo og product aron magsugod og baligya gikan sa catalog.",

  "catalog.expirationWarningDays": "Near-expiry warning (adlaw)",

  "catalog.expirationBehaviorHint":

    "Ang near-expiry stock magpabilin nga mabaligya. Dili mabaligya ang expired stock. Ang earliest-expiring stock ang unang gamiton (FEFO).",

  "catalog.expirationManagedInSettings":

    "I-manage ang expiration tracking ug near-expiry warning gikan sa Inventory expiration settings.",

  "catalog.expirationReceivingHint":

    "Ang expiry dates ibutang kung madawat ang stock. Mahimong magkalain ang expiry date sa matag stock lot.",

  "catalog.globalCatalog": "Kalibutanong katalogo",

  "catalog.image": "Hulagway sa produkto",

  "catalog.invalidPrice": "Butangi og valid nga non-negative price.",

  "catalog.governance.scopeFilter": "Scope",

  "catalog.governance.scopeAll": "All",

  "catalog.governance.scopeOrganization": "Organization products",

  "catalog.governance.scopeBranch": "Branch products",

  "catalog.governance.organizationProduct": "Organization product",

  "catalog.governance.branchProduct": "Branch product",

  "catalog.governance.branchProductThisBranch": "Branch product ?? this branch",

  "catalog.governance.branchProductOrigin": "Branch product ?? {branch}",

  "catalog.governance.offeredHere": "Offered here",

  "catalog.governance.notOfferedAtBranch": "Not offered at this branch",

  "catalog.governance.productType": "Product type",

  "catalog.governance.productTypeOrganizationHint": "Shared across the organization. Branch offering can be controlled separately.",

  "catalog.governance.productTypeBranchHint": "Local to the selected branch until promoted to an organization product.",

  "catalog.governance.productTypeBranchFixedHint": "Branch products stay local to {branch} until an organization owner promotes them.",

  "catalog.governance.managedByOrganization": "Managed by organization",

  "catalog.governance.managedByOrganizationLede": "Organization products can only be edited by an organization owner or admin.",

  "catalog.governance.organizationPrice": "Organization price",

  "catalog.governance.currentBranchProductPrice": "Branch product price",

  "catalog.governance.originBranch": "Origin branch",

  "catalog.governance.originallyCreatedAt": "Originally created at {branch}",

  "catalog.governance.promote": "Promote to organization product",

  "catalog.governance.promoteTitle": "Promote to organization product?",

  "catalog.governance.promoteBody": "This branch product becomes an organization product. The same product ID is kept. Offering at other branches can be managed after promotion.",

  "catalog.governance.promoteConfirm": "Promote",

  "catalog.governance.promoteCancel": "Cancel",

  "catalog.governance.promoteSuccess": "Product promoted to organization catalog.",

  "catalog.governance.branchAvailability": "Branch availability",

  "catalog.governance.branchAvailabilityHint": "Turn offering on or off per active branch. Stock is not deleted when a branch stops offering.",

  "catalog.governance.offered": "Offered",

  "catalog.governance.notOffered": "Not offered",

  "catalog.governance.stopOfferingTitle": "Stop offering at this branch?",

  "catalog.governance.stopOfferingBody": "The product will no longer be sellable at {branch}. Inventory is kept.",

  "catalog.governance.stopOfferingConfirm": "Stop offering",

  "catalog.governance.availableAtOriginOnly": "Available at origin branch only",

  "catalog.governance.availableAtThisBranch": "Available at this branch",

  "catalog.governance.notOfferedAtThisBranch": "Not offered at this branch",

  "catalog.governance.branchRequiredForBranchProduct": "Select a branch workspace before creating a branch product.",

  "catalog.governance.importRequiresOrgGovernance": "Importing into the organization catalog requires organization owner or admin access.",

  "catalog.sellingPrice.title": "Selling price",
  "catalog.sellingPrice.hint": "Manage the organization default and this branch's selling price.",
  "catalog.branchPricing.title": "{branch} price",

  "catalog.branchPricing.hint": "Use the organization default price or set a custom selling price for {branch}.",

  "catalog.branchPricing.basePrice": "Base unit price",

  "catalog.branchPricing.unitPrice": "Unit: {name}",

  "catalog.branchPricing.organizationDefault": "Organization default",

  "catalog.branchPricing.inheritedByBranches": "Used by branches without their own custom price.",

  "catalog.branchPricing.branchSellingPrice": "{branch} selling price",

  "catalog.branchPricing.priceSource": "Price source",
  "catalog.branchPricing.useOrganizationDefaultMode": "Organization default",

  "catalog.branchPricing.customBranchPriceMode": "Custom price",

  "catalog.branchPricing.inheritMode": "Uses organization default",

  "catalog.branchPricing.useOrganizationDefault": "Use organization default",

  "catalog.branchPricing.customPriceInput": "Custom selling price",

  "catalog.branchPricing.branchOverride": "Branch override",

  "catalog.branchPricing.effectivePrice": "Effective price",

  "catalog.branchPricing.saveCustom": "Save branch price",

  "catalog.branchPricing.save": "Save override",

  "catalog.branchPricing.saving": "Saving???",

  "catalog.branchPricing.remove": "Remove override",

  "catalog.branchPricing.removing": "Removing???",

  "catalog.branchPricing.saved": "Branch price saved.",

  "catalog.branchPricing.removed": "Branch price override removed.",

  "catalog.branchPricing.branchRequired": "Select a branch workspace to manage branch pricing.",

  "catalog.branchPricing.hasOverride": "Override active",

  "catalog.productListPrice.branchPrice": "Branch price",

  "catalog.productListPrice.orgDefault": "Org default",

  "catalog.stockInStock": "{qty} in stock",

  "catalog.stockOut": "Out of stock",

  "catalog.stockLow": "Only {qty} left",

  "catalog.stockNotTracked": "Stock not tracked",

  "catalog.organizationPricing.title": "Organization default price",

  "catalog.organizationPricing.defaultPrice": "Default selling price",

  "catalog.organizationPricing.hint": "Used by branches without their own custom price.",

  "catalog.organizationPricing.changeWarning": "Organization default. Branches without a custom price will use this price.",

  "catalog.organizationPricing.confirmBody": "Change the organization default price? Branches without a custom price will inherit this new price.",

  "prices.managedByOrganization": "Managed by organization",

  "prices.organizationPrice": "Organization default",

  "prices.branchPrice": "Branch price",

  "prices.branchEffectivePrice": "Effective branch price",

  "prices.branchScopeHint": "Changes here apply to this branch only. Other branches are not affected.",

  "prices.organizationScopeHint": "Changes here update the organization default for all branches without a custom price.",

  "catalog.multiplierToBase": "Multiplier ngadto sa base",

  "catalog.name": "Ngalan",

  "catalog.col.price": "Presyo",

  "catalog.col.stock": "Stock",

  "catalog.col.scope": "Saklaw",
  "catalog.col.actions": "Mga lihok",

  "catalog.newBrandPlaceholder": "Ngalan sa brand",

  "catalog.newCategoryPlaceholder": "Bag-ong ngalan sa category",

  "catalog.newProduct": "Bag-ong product",

  "catalog.nextPage": "Sunod",

  "catalog.noBrand": "Walay brand",

  "catalog.noCategory": "Walay category",

  "catalog.openCatalog": "Katalogo",

  "catalog.packagesLede":

    "Pananglitan: Paliton pinaagi sa case of 24, ibaligya pinaagi sa piece. Usa ra ka inventory ang tanang packages.",

  "catalog.pageLabel": "Panid {page} sa {totalPages}",

  "catalog.prevPage": "Miagi",

  "catalog.productFormLede": "Ang SKU ug barcode kinahanglan unique sa organization kung gibutang.",

  "catalog.productsLede": "Dumalaha ang catalog products para niining organization.",

  "catalog.productsTitle": "Products",

  "catalog.reactivate": "I-reactivate / buhion pag-usab",

  "catalog.removeUnit": "Kuhaa",

  "catalog.rename": "Ilisan ang ngalan",

  "catalog.renameBrandPrompt": "Ngalan sa brand",

  "catalog.renamePrompt": "Ngalan sa category",

  "catalog.save": "I-save / tipigi",

  "catalog.saveRename": "I-save ang bag-ong ngalan",
  "catalog.resetRename": "I-reset",

  "catalog.saved": "Natipig na",

  "catalog.saving": "Gina-save?",

  "catalog.searchBrands": "Pangitaa ang brands",

  "catalog.searchCategories": "Pangitaa ang categories",

  "catalog.searchProducts": "Pangita og products",

  "catalog.sectionBasics": "Mga batakan",

  "catalog.sectionBrand": "Tatak",

  "catalog.sectionBrandQuickAdd": "Dali nga pagdugang og brand",

  "catalog.sectionCategoryQuickAdd": "Dali nga pagdugang og kategorya",

  "catalog.sectionExpiration": "Expiration / pagka-expire",

  "catalog.sectionInventory": "Imbentaryo",

  "catalog.trackStockQuantity": "I-track ang gidaghanon sa stock",
  "catalog.trackStockQuantityRequiredForIngredient": "Track inventory (required for ingredients)",
  "catalog.ingredientRequiresTrackedInventory": "Ingredients must use tracked inventory.",
  "catalog.connectedShare.cantShareTitle": "Product can't be shared",
  "catalog.connectedShare.cantShareMessage":
    "Only inventory-tracked products can be shared with connected businesses. Enable inventory tracking first.",
  "catalog.connectedShare.sharedBlocksDisableTitle": "Product is currently shared",
  "catalog.connectedShare.sharedBlocksDisableMessage":
    "Stop sharing this product before disabling inventory tracking.",
  "catalog.connectedShare.section": "Connected buyers",
  "catalog.connectedShare.shareProduct": "Allow sharing with connected businesses",
  "catalog.connectedShare.trackedHelp":
    "Allowed products can be shared with connected buyers. Sharing is managed per buyer.",

  "catalog.sectionImage": "Hulagway",

  "catalog.sectionPackages": "Mga pakete",

  "catalog.sectionPricing": "Presyo ug pagbaligya",

  "catalog.selectBrand": "Pilia ang brand",

  "catalog.sellingMode": "Paagi sa pagbaligya",

  "catalog.sellingModeByWeight": "Pinaagi sa weight (kada kilogram)",

  "catalog.sellingModePerItem": "Kada item / package",

  "catalog.sku": "SKU / kodigo",

  "catalog.statusActive": "Aktibo",

  "catalog.statusAll": "Tanan nga status",

  "catalog.statusFilter": "Status",

  "catalog.filters": "Filters",

  "catalog.filtersTitle": "Filter products",

  "catalog.filtersDone": "Done",

  "catalog.clearFilters": "Clear filters",

  "catalog.activeFilters": "Active filters",

  "catalog.filtersTaxonomy": "Category & brand",

  "catalog.filters.scope": "Scope",

  "catalog.filters.search": "Search",

  "catalog.filters.status": "Status",

  "catalog.filters.use": "Use",

  "catalog.filters.scopeOrganization": "Organization",

  "catalog.filters.scopeBranch": "Branch",

  "catalog.statusInactive": "Dili aktibo",

  "catalog.tracksExpiration": "I-track ang petsa sa expiration",

  "catalog.tracksExpirationHint":

    "I-on aron i-track ang expiry kada stock lot. Ayaw ibutang ang expiry date sa product mismo.",

  "catalog.unitDisplayName": "Ngalan sa package",

  "catalog.unitSellingPrice": "Presyo sa sell unit",

  "catalog.unitShortLabel": "Mubo nga label",

  "catalog.unitValidationBlankRow":

    "Kompletoha o kuhaa ang blank package rows sa dili pa mag-save.",

  "catalog.unitValidationMultiplier": "Ang multiplier ngadto sa base kinahanglan mas dako sa zero.",

  "catalog.unitValidationNameLabel":

    "Kinahanglan ang matag package og package name ug short label.",

  "catalog.unitValidationSellPrice":

    "Kinahanglan ang matag sell package og selling price nga mas dako sa zero.",

  "catalogGlobal.allCategories": "Tanang kategorya",

  "catalogGlobal.category": "Kategorya",

  "catalogGlobal.categoryFilter": "Filter sa kategorya",

  "catalogGlobal.empty": "Walay nakitang products",

  "catalogGlobal.emptyDetail": "Sulayi ang laing search o kategorya.",

  "catalogGlobal.importSelected": "Importa ang gipili",

  "catalogGlobal.lede": "Pangitaa ang gipublikar nga global products ug importa ang bag-o sa lokal nga catalog.",

  "catalogGlobal.nothingToImport": "Pagpili og labing menos usa ka product nga wala pa madugang.",

  "catalogGlobal.search": "Pangitaa ang global products",

  "catalogGlobal.select": "Pilia",

  "catalogGlobal.selectedCount": "{count} ang gipili",

  "catalogGlobal.title": "Kalibutanong katalogo",

  "catalogImport.alreadyAdded": "Nadugang na",

  "catalogImport.back": "Balik",

  "catalogImport.backToProducts": "Balik sa products",

  "catalogImport.confirmCheckbox": "Nasabtan nako nga i-import kini isip lokal nga catalog items.",

  "catalogImport.confirmDuplicates": "Gilaktawan ang products nga anaa na sa imong catalog.",

  "catalogImport.confirmOpeningStock": "Human sa import, gamita ang Inventory para sa opening stock.",

  "catalogImport.confirmPricesEditable": "Ang selling prices mahimong editable nga lokal nga starting values.",

  "catalogImport.confirmStockZero": "Initial stock kay 0. Gamita ang inventory flow para sa opening stock.",

  "catalogImport.confirmTitle": "Sa dili pa mag-import",

  "catalogImport.continueConfirm": "Padayon",

  "catalogImport.emptyPreview": "Walay produkto niining batch",

  "catalogImport.emptyPreviewDetail": "Sulayi ang laing pagpangita o pagpili og laing template.",

  "catalogImport.emptyTemplates": "Walay nakitang templates",

  "catalogImport.emptyTemplatesDetail": "Sulayi ang laing search o i-refresh.",

  "catalogImport.failed": "Napakyas",

  "catalogImport.firstBatchCount": "Unang batch",

  "catalogImport.goToProducts": "Adto sa Products",

  "catalogImport.imported": "Na-import",

  "catalogImport.lede": "Pagpili og gipublikar nga template, previewa ang produkto, dayon importa isip lokal nga POS products.",

  "catalogImport.localOwnership": "Ang na-import nga products mahimong editable nga lokal nga POS products niining organization.",

  "catalogImport.previewBatchCount": "{count} ka produkto niining batch",

  "catalogImport.processed": "Naproseso",

  "catalogImport.progressBackground": "Mahimong magpadayon ang job sa background. I-refresh aron bag-ohon ang ihap.",

  "catalogImport.progressDone": "Nahuman ang import.",

  "catalogImport.progressLede": "Sunda ang import job gikan sa server.",

  "catalogImport.progressTitle": "Progreso sa import",

  "catalogImport.refresh": "I-refresh",

  "catalogImport.reviewLocal": "Susiha ang lokal nga products",

  "catalogImport.searchPreview": "Pangitaa ang preview products",

  "catalogImport.searchTemplates": "Pangitaa ang templates",

  "catalogImport.select": "Pilia",

  "catalogImport.skipped": "Gilaktawan",

  "catalogImport.startImport": "Sugdi ang import",

  "catalogImport.starting": "Nagsugod...",

  "catalogImport.statusComplete": "Na-import na",

  "catalogImport.statusFirstDone": "Human na ang unang batch",

  "catalogImport.statusNextBatch": "Andam ang sunod nga batch (~{count})",

  "catalogImport.statusPartial": "Bahin ra ang na-import",

  "catalogImport.statusReadyFirst": "Andam sa unang batch",

  "catalogImport.statusUnknown": "Gisusi ang status sa import...",

  "catalogImport.step.choose": "Pagpili",

  "catalogImport.step.confirm": "Kumpirmaha",

  "catalogImport.step.preview": "Previewa",

  "catalogImport.stepsAria": "Mga lakang sa import",

  "catalogImport.suggestedPrice": "Gisugyot nga presyo",

  "catalogImport.title": "Importa ang template sa negosyo",

  "catalogImport.unnamedProduct": "Walay ngalang produkto",

  "checkout.addCustomer": "Pagdugang og customer",

  "checkout.addLinkCustomer": "Dugang/link customer",

  "checkout.amountToPay": "Amount to Pay",

  "checkout.backToCart": "Balik sa cart",

  "checkout.blockedDevice": "Kini nga browser wala ma-register o wala ma-authorize para sa gipili nga branch. I-register ang device sa wala pa mag-post og sale.",

  "checkout.blockedGeneric": "Dili pa andam ang checkout. Ayoha una ang kahanda sa shift ug device.",

  "checkout.errorSecureId":

    "Dili makahimo ang browser og secure transaction ID. I-reload ang app o gamita ang supported browser sa dili pa mag-checkout.",

  "checkout.blockedLede": "Gibabagan ang checkout hangtod matuman ang requirements sa shift ug device.",

  "checkout.blockedShift": "Kinahanglan og abierto nga cashier shift uban ang register sa wala pa ang checkout.",

  "checkout.cashExact": "Exact",

  "checkout.cashLede": "Pagpili og Cash, GCash, o Utang ug kumpirmaha ang sale.",

  "checkout.cashReceived": "Nadawat nga cash",

  "checkout.change": "Sukli",

  "checkout.changeAdvisory": "Advisory ang sukli hangtod i-record sa server ang sale.",

  "checkout.confirmCash": "Kumpirmaha ang cash sale",

  "checkout.confirmGCash": "Kumpirmaha ang GCash sale",

  "checkout.confirmSale": "Kumpirmaha ang sale",

  "checkout.confirmUtang": "Kumpirmaha ang Utang sale",

  "checkout.confirming": "Gina-record ang sale?",

  "checkout.creditPolicy.afterSale": "After sale",

  "checkout.creditPolicy.available": "Available",

  "checkout.creditPolicy.due": "Due",
  "checkout.creditPolicy.dueWithDate": "Due {date}",

  "checkout.creditPolicy.limit": "Limit",

  "checkout.creditPolicy.loadError": "Dili ma-load ang credit policy. Sulayi pag-usab.",

  "checkout.creditPolicy.loading": "Gina-load ang credit policy...",

  "checkout.creditPolicy.notApproved":
    "Giblock ang Utang hangtod Approved ang credit policy niining customer.",
  "checkout.creditPolicy.pendingApproval": "Customer credit is pending approval. Utang cannot be used yet.",
  "checkout.creditPolicy.notConfigured": "Credit is not enabled for this customer.",
  "checkout.creditPolicy.disabled": "Customer credit is currently paused.",

  "checkout.creditPolicy.outstanding": "Outstanding",

  "checkout.creditPolicy.overLimit":
    "Credit limit exceeded. Available credit is {amount}.",

  "checkout.creditPolicy.thisSale": "Kini nga sale",

  "checkout.creditPolicy.title": "Customer credit",

  "checkout.customerAlreadyInContacts": "Na-add na si {name} sa imong contacts.",

  "checkout.customerClear": "Kuhaa ang customer",

  "checkout.customerEmpty": "Walay nahaum nga active customers.",

  "checkout.customerEmptyBusinesses": "Walay nahaum nga business. Sulayi ang ngalan o ORG######.",

  "checkout.customerIdleEmpty": "Pangita pinaagi sa ngalan o numero para sa walk-in, o i-scan ang ExItS ID.",

  "checkout.customerIdleEmptyBusinesses":
    "Wala pay business. Ang Active B2B connections ug ORG-linked business customers makita dinhi.",

  "checkout.customerLoading": "Nagkarga og customers?",
  "checkout.customerLoadError": "Could not load customers. Try again.",
  "checkout.customerRetry": "Retry",

  "checkout.customerNotLinked": "Wala naka-link ang customer niining negosyo",

  "checkout.customerNotLinkedCancel": "Isira",

  "checkout.customerNotLinkedDenied": "Wala naka-link kini nga customer. Pangayo sa manager nga magdugang o mag-link og customer.",

  "checkout.customerSearchHint": "Pangita pinaagi sa ngalan o numero. I-scan ang ExItS ID para sa naka-link nga customer.",

  "checkout.customerSearchHintBusinesses":
    "Pangita pinaagi sa ngalan sa business o ORG######. Ang Active B2B connections para sa Direct Organization sales.",

  "checkout.customerSearchHintPeople": "Pangita pinaagi sa ngalan o numero. I-scan ang ExItS ID para sa naka-link nga customer.",

  "checkout.customerSection": "Customer",

  "checkout.customerSelected": "Gipili nga customer",

  "checkout.deniedDetail": "Kinahanglan ang CreateSale para sa checkout.",

  "checkout.discount": "Diskwento",

  "checkout.discountAdd": "Pagdugang og diskwento",

  "checkout.discountAppliedCount": "{count} ka diskwento ang na-apply",

  "checkout.discountApply": "I-apply ang diskwento",

  "checkout.discountCancel": "Kansela",

  "checkout.discountEmpty": "Walay nadugang nga diskwento.",

  "checkout.discountLede": "Ang diskwento magpabilin ang catalog price. Ang amounts gikan sa server quote.",

  "checkout.discountLine": "Line",

  "checkout.discountMethod": "Paagi",

  "checkout.discountMethodFixed": "Fixed amount",

  "checkout.discountMethodPercent": "Percentage",

  "checkout.discountReason": "Rason",

  "checkout.discountReasonRequired": "Kinahanglan og rason sa wala pa mag-apply og diskwento.",

  "checkout.discountRemove": "Kuhaa",

  "checkout.discountScope": "Scope",

  "checkout.discountScopeLine": "Usa ka line",

  "checkout.discountScopeSale": "Tibuok sale",

  "checkout.discountSection": "Commercial diskwento",

  "checkout.discountValue": "Value",

  "checkout.discountValueInvalid": "Butangi og valid nga discount value nga labaw sa zero.",

  "checkout.errorAlreadyVoided": "Na-void na kini nga sale.",

  "checkout.errorCreditDenied": "Dili ka makahimo og Utang credit niining role.",

  "checkout.errorDeviceRevoked": "Gi-revoke kini nga POS device. I-register pag-usab sa wala pa ang checkout.",

  "checkout.errorDeviceUnregistered": "Kini nga browser wala ma-register para sa money posting. I-register, dayon sulayi pag-usab.",

  "checkout.errorDeviceWrongBranch": "Kini nga device naka-register sa laing branch. Ilisan ang branch o i-register pag-usab.",

  "checkout.errorDiscountDenied": "Dili ka maka-apply og commercial diskwento niining role. Pangayo sa owner o manager.",

  "checkout.errorGCashReference": "Nawala o dili valid ang GCash reference.",

  "checkout.errorGeneric": "Dili ma-record ang sale. Sulayi pag-usab.",

  "checkout.errorInsufficientStock": "Kulanga ang stock para sa usa o daghang items.",

  "checkout.errorInsufficientTender": "Ang nadawat nga cash kinahanglan dili moubos sa total sa sale.",

  "checkout.errorInvalidTender": "Dili valid ang nadawat nga cash.",

  "checkout.errorNoShift": "Walay abierto nga cashier shift. Ablihi ang shift, dayon sulayi pag-usab.",

  "checkout.errorOverrideAboveLimit": "Labaw sa imong gitugot nga limit ang maong presyo. Pangayo sa owner, o pilia ang presyo sulod sa 100% sa kasamtangang presyo.",

  "checkout.errorOverrideDenied": "Dili nimo mausab ang selling price niining role. Pangayo sa owner o manager.",

  "checkout.errorOverrideInvalid": "Gamita ang diskwento kung gusto nimo himoon nga libre kini nga item. Kon dili, butangi og positibong selling price.",

  "checkout.errorOverrideReasonRequired": "Kinahanglan og rason sa wala pa usba ang presyo.",

  "checkout.errorOverrideStaleBaseline": "Nagbag-o ang catalog price sukad giandam kini nga pagbag-o sa presyo. Hawani ug itakda pag-usab ang presyo.",

  "checkout.errorProductAccess": "Gidili ang product access niining sale.",

  "checkout.errorProductUnavailable": "Adunay product sa cart nga unavailable.",

  "checkout.errorSession": "Nag-expire ang imong session. Pag-sign in pag-usab, dayon sulayi ang checkout.",

  "checkout.errorUtangCustomer": "Kinahanglan og customer ang Utang.",

  "checkout.errorUtangZero": "Ang total sa Utang kinahanglan labaw sa zero.",

  "checkout.errorVoidDenied": "Dili ka maka-void og sales niining role. Pangayo sa owner o manager.",

  "checkout.errorVoidReason": "Kinahanglan og rason sa void.",

  "checkout.fieldRequired": "Gikinahanglan",

  "checkout.gcashReference": "GCash reference",

  "checkout.gcashReferenceHint": "Operator-confirmed transfer reference. Dili gateway verification.",

  "checkout.gcashReferenceRequired": "Butangi ang GCash reference (max 64 characters).",

  "checkout.noPaymentRequired": "Walay kinahanglan nga bayad",

  "checkout.optionalCustomerHint": "Opsyonal ? i-attach ang customer niining Cash o GCash sale.",

  "checkout.optionalCustomerSearch": "Pangita og customers (opsyonal)",
  "checkout.customerKindFilter": "Customer type",
  "checkout.customerKindAll": "All",
  "checkout.customerKindPeople": "People",
  "checkout.customerKindBusinesses": "Businesses",
  "checkout.badge.b2b": "B2B",
  "checkout.b2bUtangBlocked":
    "Business credit is approved, but Business Utang checkout is not available yet.",

  "checkout.orderPreview": "Preview sa sale",

  "checkout.paymentCash": "Cash",

  "checkout.paymentGCash": "GCash",

  "checkout.paymentGCashHint": "Isulat ang reference human mubayad",

  "checkout.paymentGCashManual": "GCash / Manual",

  "checkout.paymentMethod": "Paagi sa bayad",

  "checkout.paymentMethodChoose": "Pilia ang paagi sa bayad",

  "checkout.paymentUtang": "Utang",
  "checkout.paymentBankTransfer": "Bank transfer",
  "checkout.paymentCheck": "Check",
  "checkout.paymentManualMaya": "Maya / Manual",
  "checkout.paymentReference": "Payment reference",
  "checkout.paymentReferenceHint": "Optional or required based on store payment settings. Not verified with a provider.",
  "checkout.fieldOptional": "Optional",

  "checkout.personalCustomerHint": "Pangitaa ang existing customer nga naka-link sa Personal ExItS identity.",

  "checkout.personalCustomerShowHint": "Tago hangtod kinahanglan. Ablihi para pangita pinaagi sa QR o ExItS ID.",

  "checkout.personalCustomerTitle": "I-scan ang ExItS QR o isulat ang ExItS ID",

  "checkout.personalResolveFailed": "Dili ma-resolve ang ExItS ID nga kana.",

  "checkout.priceOverrideNote": "Ang pagbag-o sa presyo niining sale lahi sa commercial diskwento ug Today's Prices.",

  "checkout.quoteError": "Dili ma-refresh ang quote. Susiha ang diskwento ug sulayi pag-usab.",

  "checkout.quoteLoading": "Gina-update ang amounts?",

  "checkout.registerDevice": "I-register kini nga browser",

  "checkout.shiftHint": "Ref#-{shift} Register {register}",

  "checkout.tenderInvalid": "Butangi og nadawat nga cash nga dili moubos sa total (hangtod 2 decimal places).",

  "checkout.title": "Checkout",

  "checkout.totalAmount": "Kinatibuk-ang Amount",

  "checkout.utangCustomer": "Customer",

  "checkout.utangCustomerDenied": "Ang pagpangita og customers kinahanglan og permiso sa Manager o Owner. Pangayo sa manager aron kompletohon ang Utang, o gamita ang Cash / GCash.",

  "checkout.utangCustomerRequired": "Pagpili og customer para sa Utang.",

  "checkout.utangCustomerSearch": "Pangita og customers",

  "checkout.utangDebtHint": "Ang natala nga utang pareho sa Amount to Pay.",

  "checkout.utangDueDate": "Due date (opsyonal)",

  "checkout.utangCustomerIdleEmpty":
    "No checkout customers yet. People and businesses share this directory ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Utang requires an Approved person with available credit.",
  "checkout.directoryCredit.approvedAvailable": "Approved ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚Â¢ Available {amount}",
  "checkout.directoryCredit.pending": "Pending approval",
  "checkout.directoryCredit.notConfigured": "Credit not enabled",
  "checkout.directoryCredit.disabled": "Paused",
  "checkout.directoryCredit.b2bBlocked": "Utang not available for B2B",
  "checkout.utangSelect.pendingApproval": "Customer credit is pending approval. Utang cannot be used yet.",
  "checkout.utangSelect.notConfigured": "Credit is not enabled for this customer.",
  "checkout.utangSelect.disabled": "Customer credit is currently paused.",
  "checkout.utangSelect.overLimit": "Credit limit exceeded. Available credit is {amount}.",
  "checkout.utangSelect.b2bNotAvailable": "Business credit is approved, but Business Utang checkout is not available yet.",
  "checkout.utangSelect.businessInactive":
    "Business relationship is not active. Utang cannot be used.",
  "checkout.utangSelect.connectionPending": "Credit is unavailable while this relationship is pending. The customer must accept the connection before Utang can be used.",
  "checkout.utangPendingUnavailableHint": "Unavailable",
  "checkout.paymentUtangUnavailable": "Utang â€” unavailable",
  "checkout.utangPendingRelationshipHelper": "Utang becomes available after the customer accepts the relationship and credit requirements are met.",
  "checkout.directoryCredit.colCustomer": "Customer",
  "checkout.directoryCredit.colExItsId": "ExItS ID#",
  "checkout.directoryCredit.colType": "Type",
  "checkout.directoryConnection.colConnection": "Connection",
  "checkout.directoryConnection.status.Pending": "Pending",
  "checkout.directoryConnection.status.Connected": "Connected",
  "checkout.directoryConnection.status.Declined": "Declined",
  "checkout.directoryConnection.status.Disconnected": "Disconnected",
  "checkout.directoryCredit.colStatus": "Credit status",
  "checkout.directoryCredit.colAvailable": "Available",
  "checkout.directoryCredit.typePerson": "Person",
  "checkout.directoryCredit.typeB2b": "B2B",
  "checkout.directoryCredit.status.Approved": "Approved",
  "checkout.directoryCredit.status.PendingApproval": "Pending approval",
  "checkout.directoryCredit.status.NotConfigured": "Credit not enabled",
  "checkout.directoryCredit.status.Disabled": "Paused",
  "checkout.directoryCredit.availableEmDash": "ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€",


  "checkout.utangDueDateOverride": "Due date override (opsyonal)",

  "checkout.utangDueFromPolicy": "Due gikan sa credit policy",

  "checkout.utangZeroBlocked": "Ang Utang kinahanglan og Amount to Pay nga labaw sa zero.",

  "checkout.walkInCustomer": "Walk-in",

  "commercial.accessUnavailable": "Dili namo ma-verify ang imong subscription access. Sulayi pag-usab.",

  "commercial.notIncludedInPlan": "Wala kini sa imong karon nga plan.",

  "commercial.productUnavailable": "Dili available kining produkto alang sa imong organization.",

  "commercial.subscriptionSuspended": "Suspended ang imong subscription karon.",

  "connected.accept": "Dawata",

  "connected.acceptAndStartSharing": "Accept & start sharing",

  "connected.acceptSetupCancel": "Cancel",

  "connected.acceptSetupHelp": "{name} wants to connect with your business.",

  "connected.acceptSetupInventoryNote": "Catalog sharing controls which products this customer can order. Inventory quantities are never shared.",

  "connected.acceptSetupTitle": "Accept connection",

  "connected.allEligibleProducts": "Share all eligible products",

  "connected.allEligibleProductsHelp": "Current and future eligible products will be available to this customer.",

  "connected.catalogAndPricing": "Catalog & pricing",

  "connected.catalogSharing": "Catalog sharing",

  "connected.customerDiscount": "Customer discount %",

  "connected.customerDiscountHelp": "Applied to selling price unless a product has a custom price.",

  "connected.customerDiscountInvalid": "Enter a discount between 0 and 100.",

  "connected.customerPrice": "Customer price",

  "connected.excluded": "Excluded",
  "connected.manageSharedIntent":
    "Choose which eligible seller products this customer can order. All eligible products are shared by default unless explicitly excluded.",
  "connected.inventoryNeverShared": "Inventory quantities are never shared.",
  "connected.ineligible": "Ineligible",
  "connected.needsPrice": "Needs price",
  "connected.enableTrackingBeforeShare": "Enable inventory tracking before sharing this product.",
  "connected.setPriceBeforeShare": "Set a selling or Default PO price before sharing.",
  "connected.buyerContext.b2bConnected": "B2B · Connected",
  "connected.buyerContext.organizationId": "Organization ID",
  "connected.buyerContext.sellingBranch": "Selling branch",
  "connected.buyerContext.catalogSharing": "Catalog sharing",
  "connected.buyerContext.customerPricing": "Customer pricing",
  "connected.buyerContext.branchUnset": "Not set",
  "connected.buyerContext.viewCustomer": "View business customer",
  "connected.filterIneligible": "Ineligible",
  "connected.colSharing": "Sharing",

  "connected.filterExcluded": "Excluded",

  "connected.filterOverrides": "Overrides",

  "connected.noCustomPrices": "No custom prices.",

  "connected.noExcludedProducts": "No excluded products.",

  "connected.overrides": "Overrides",

  "connected.priceNotConfigured": "Price not configured",

  "connected.selectedProductsOnly": "Share selected products only",

  "connected.yourPrice": "Your price",

  "connected.applyBuyerPrice": "I-apply ang buyer price",

  "connected.backToBuyer": "Balik sa buyer",

  "connected.backToBuyers": "Balik sa mga buyer",

  "connected.backToSupplier": "Balik sa supplier",

  "connected.backToSuppliers": "Balik sa mga supplier",

  "connected.browseProducts": "Tan-awa ang shared nga produkto",

  "connected.bulkAffected": "Na-update ang {count} ka produkto.",

  "connected.bulkShare": "Ipaambit ang gipili",

  "connected.bulkUnshare": "Hunonga ang pagpaambit",
  "connected.bulkSelectedCount": "{count} selected",
  "connected.selectAllPage": "Select all ({count})",
  "connected.deselectAllPage": "Deselect all",
  "connected.bulkSelectHint": "Select products to connect several at once. You can still connect one product with its own buttons.",
  "connected.bulkConfirmMatches": "Confirm matches ({count})",
  "connected.bulkAddAsNew": "Add selected as new ({count})",
  "connected.bulkConfirmResult": "Confirmed {ok} match(es). {failed} failed.",
  "connected.bulkAddAsNewResult": "Added {ok} as new. {failed} failed.",

  "connected.businessQrHint": "ORG###### o teksto sa Business QR",

  "connected.businessQrOrOrgId": "Business QR o organization ID",

  "connected.buyerDetailTitle": "Konektadong buyer",

  "connected.buyerNotFound": "Wala makita ang koneksyon sa buyer",

  "connected.buyerNotFoundHelp": "Basin nadiskonekta na kini.",

  "connected.buyerPrice": "Presyo para sa buyer",
  "connected.buyerPriceSellingRef": "Selling {price}",
  "connected.discountPercent": "Discount %",
  "connected.discountPercentHelp": "Same % off each selected productÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â„¢s Default PO (B2B discount). Fixed buyer price is only available for one product.",
  "connected.applyDiscountPercent": "Apply discount",
  "connected.discountPercentInvalid": "Enter a discount between 0 and 100.",
  "connected.increasePercent": "Increase %",
  "connected.increasePercentHelp": "Same % up each selected productÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â„¢s Default PO (B2B markup). Fixed buyer price is only available for one product.",
  "connected.applyIncreasePercent": "Apply increase",
  "connected.increasePercentInvalid": "Enter an increase between 0 and 1000.",
  "connected.percentModeLabel": "Percent change type",
  "connected.percentModeDiscount": "Discount",
  "connected.percentModeIncrease": "Increase",
  "connected.buyerPriceInvalid": "Isulod ang hustong buyer price.",

  "connected.buyersEmpty": "Wala pay konektadong buyer",

  "connected.buyersEmptyHelp": "Dawata ang hangyo aron magsugod sa pagpaambit.",

  "connected.buyersHelp": "Mga negosyo nga konektado aron mopalit nimo.",

  "connected.buyersNoMatch": "Walay nag-match nga mamumalit",

  "connected.buyersNoMatchHelp": "Suwayi ang laing pagpangita.",

  "connected.buyersTitle": "Mga konektadong buyer",

  "connected.cancel": "Kansela",

  "connected.catalogDenied": "Wala kay permiso sa pagtan-aw niining katalogo.",

  "connected.catalogEmpty": "Wala pay shared nga produkto",

  "connected.catalogEmptyHelp": "Wala pa magpaambit ang supplier og produkto nimo.",

  "connected.catalogNoMatch": "Walay tumugmang produkto",

  "connected.catalogNoMatchHelp": "Sulayi ang laing pangita.",

  "connected.catalogPermissionRequired": "Kinahanglan og purchasing permission aron mag-link.",

  "connected.catalogSearch": "Pangita sa shared nga produkto",

  "connected.catalogTitle": "Shared nga katalogo",

  "connected.chooseProduct": "Pilia usa sa imong produkto",

  "connected.connectedSince": "Naka-konektar {when}",

  "connected.createAndLink": "Idugang sa akong produkto",

  "connected.createAndLinkFailed": "Dili mahimo ug ma-link ang produkto.",

  "connected.createAndLinkSucceeded": "Nahimo ug na-link ang produkto.",

  "connected.decline": "Balibara",

  "connected.enterDetailsInstead": "Isulod ang local details",

  "connected.exposableNotSharedNote": "Catalog sharing controls which products this customer can order. Inventory quantities are never shared.",

  "connected.filterAll": "Tanan",

  "connected.filterAllCount": "Tanan ({count})",

  "connected.catalogHelp": "Linked = supplier product is already connected to your catalog; safe exact matches may be linked automatically. New product = no credible matching product was found in your catalog ??? add it as a new product. Check match = one likely product was found and needs confirmation. Needs attention = conflicting or ambiguous matches need manual resolution.",

  "connected.newProductHelp": "No credible matching product was found in your catalog. Add it as a new product.",

  "connected.filterNewProducts": "New products ({count})",

  "connected.filterCheckMatch": "Check match ({count})",

  "connected.filterLinked": "Linked ({count})",

  "connected.statusLinked": "Linked",

  "connected.statusNewProduct": "New product",

  "connected.statusCheckMatch": "Check match",

  "connected.statusAttention": "Needs attention",

  "connected.statusPending": "Checking match...",

  "connected.candidateLabel": "Possible match in your products",

  "connected.candidateUnknown": "Candidate product",

  "connected.evidenceName": "Name",

  "connected.evidenceSku": "SKU",

  "connected.evidenceBarcode": "Barcode",

  "connected.evidenceUom": "UOM",

  "connected.conflictHelp": "Conflicting products were found. Select one to link.",

  "connected.conflictNoCandidates": "No candidate products were returned for this conflict.",

  "connected.confirmMatch": "Confirm match",

  "connected.addAsNew": "Add as new",

  "connected.findExisting": "Find existing",

  "connected.linkSelected": "Link selected product",

  "connected.autoLinkedBanner": "Automatically linked {count} exact match(es).",

  "connected.filterAttention": "Hatagi og pagtagad ({count})",

  "connected.filterNew": "Bag-o ({count})",

  "connected.filterNotShared": "Dili shared",

  "connected.filterReady": "Andam ({count})",

  "connected.filterReview": "Susiha ({count})",

  "connected.filterShared": "Shared",

  "connected.guidRejected": "Isulod ang Business QR o organization ID (ORG######). Dili dawaton ang bare ID lang.",

  "connected.incomingCompact": "Umaabot nga hangyo ({count})",

  "connected.incomingHelp": "Tan-awa ang mga negosyo nga gusto mopalit gikan nimo.",

  "connected.incomingMessage": "Gusto ni {name} nga makonektar isip inyong supplier.",

  "connected.incomingLocation": "Lokasyon: {name}",

  "connected.incomingNoMatch": "No matching requests",

  "connected.incomingNoMatchHelp": "Try another search.",

  "connected.incomingRequests": "Umaabot nga hangyo",

  "connected.incomingTitle": "Umaabot nga hangyo sa koneksyon",

  "connected.linkExisting": "I-link ang anaa na",

  "connected.linkFailed": "Dili ma-link ang produkto.",

  "connected.linkSucceeded": "Na-link ang produkto.",

  "connected.linkedEmpty": "Wala pay linked nga produkto",

  "connected.linkedEmptyHelp": "Tan-awa ang katalogo aron mag-link.",

  "connected.linkedHelp": "Mga produktong na-link na nimo. Ang pag-unlink dili mag-usab sa stock.",

  "connected.linkedNoMatch": "Walay tumugmang linked",

  "connected.linkedNoMatchHelp": "Sulayi ang laing pangita.",

  "connected.linkedTitle": "Linked nga produkto",
  "connected.createPurchaseOrder": "Create new purchase order",

  "connected.loadFailed": "Dili ma-load ang datos sa connected supplier.",

  "connected.manageSharedHelp": "Ipaambit o hunonga ang pagpaambit, ug itakda ang buyer price. Dili kini mag-usab sa stock.",

  "connected.manageSharedProducts": "Dumalaha ang shared nga produkto",

  "connected.manageSharedTitle": "Shared nga produkto",

  "connected.noIncoming": "Walay umaabot nga hangyo",

  "connected.noIncomingHelp": "Kung adunay mohangyo og koneksyon, makita dinhi.",

  "connected.noProductsForFilter": "Walay produkto niining filter",

  "connected.noProductsForFilterHelp": "Sulayi ang laing filter o pangita.",

  "connected.noSku": "Walay SKU",

  "connected.notCustomerNote": "Ang konektadong buyer dili pareho sa walk-in nga kustomer.",

  "connected.notNow": "Dili karon",

  "connected.notShared": "Dili shared",

  "connected.openLinkedProducts": "Ablihi ang linked nga produkto",

  "connected.poPrice": "PO price",

  "connected.priceApplied": "Na-apply ang buyer price sa {count} ka produkto.",

  "connected.productsSharedCount": "{count} ka produkto ang shared",

  "connected.qrRequired": "Isulod ang Business QR o ORG######.",

  "connected.readinessFilters": "Status sa setup",

  "connected.relationshipMissing": "Dili available ang koneksyon",

  "connected.relationshipMissingHelp": "Dili kini aktibong connected nga negosyo.",

  "connected.requestConnection": "I-konek ang negosyo",

  "connected.requestFailed": "Dili mapadala ang hangyo sa koneksyon.",

  "connected.requestHelp": "I-scan ang Business QR sa supplier, i-upload ang QR photo, o i-type ang organization ID (ORG######).",

  "connected.requestSent": "Napadala ang hangyo. Hulat nga modawat ang supplier.",

  "connected.requestTitle": "Hangyo og koneksyon",

  "connected.requestedAt": "Requested {when}",

  "connected.requestingBusiness": "Usa ka negosyo",

  "connected.respondFailed": "Dili matubag ang hangyo.",

  "connected.saveSharingFailed": "Dili ma-update ang pagpaambit.",

  "connected.scanOrSearchHelp": "Gamita ang camera, i-upload ang QR image, o pangitaa ang ORG######.",

  "connected.scanOrSearchTitle": "I-scan o pangita pinaagi sa ID",

  "connected.searchBuyers": "Pangita-a ang naka-konektar nga mamumalit",

  "connected.searchIncoming": "Search incoming requests",

  "connected.searchLinked": "Pangita sa linked",

  "connected.searchProducts": "Pangita og produkto",

  "connected.selectedId": "Andam nang ipadala: {id}",

  "connected.sendRequest": "Ipadala ang hangyo",

  "connected.addSupplier": "Add supplier",

  "connected.whichLocationSupplies": "Which location supplies you?",

  "connected.supplierLocationLabel": "Supplier location: {name}",

  "connected.noActiveLocations": "This supplier has no active locations to connect.",

  "connected.branchUnavailable": "That supplier location is not available.",

  "connected.connectedBusiness": "Connected business",

  "connected.supplierLocation": "Supplier location",

  "connected.changeSupplierLocation": "Change supplier location",

  "connected.locationChangeFailed": "Could not change the supplier location.",

  "purchasing.receivingBranchHelp": "Inventory will post only to this buyer receiving branch - not the supplier location.",

  "connected.sending": "Nagpadala?",

  "connected.shareFilter": "Filter sa pagpaambit",

  "connected.shareProductsNow": "Manage shared products",

  "connected.sharePromptHelp": "Ang pagdawat dili awtomatikong magpaambit. Pilia unsay ma-order ni {name}.",

  "connected.sharePromptTitle": "Manage this customer's catalog",

  "connected.shareSummary": "{shared} shared sa {eligible} eligible",

  "connected.shareSummaryAllEligible": "{shared} available of {eligible} eligible (all eligible shared by default)",

  "connected.shareSummaryBuyerVisibilityHelp":
    "Only inventory-tracked eligible products are visible to the buyer. A Shared status alone does not mean the buyer can see it.",
  "connected.shareSummary.dismiss": "Dismiss share summary",

  "connected.customerDiscountBanner": "Customer pricing: {percent}% off selling price",

  "connected.sellingPriceBaselineBanner": "Customer price uses each product's selling price (no extra discount).",

  "connected.listPrice": "Selling price",

  "connected.noListPrice": "No selling price",
  "connected.colProduct": "Product",
  "connected.colSku": "SKU",
  "connected.colStatus": "Status",
  "connected.colTracking": "Pagsubaybay",
  "connected.trackProduct": "I-track",
  "connected.untrackProduct": "I-untrack",
  "connected.trackProductFailed": "Dili ma-enable ang inventory tracking.",
  "connected.untrackProductFailed": "Dili ma-disable ang inventory tracking.",

  "connected.shared": "Shared",

  "connected.unknownBusiness": "Wala mailhing negosyo",

  "connected.unlink": "I-unlink",

  "connected.unlinkFailed": "Dili ma-unlink ang produkto.",

  "connected.unlinkSucceeded": "Na-unlink ang produkto.",

  "connected.usesDefaultPo": "Default nga PO price",

  "connected.waitingForApproval": "Hulat nga modawat ang supplier.",

  "connected.requestPending": "Connection request pending",

  "connected.cancelRequest": "Cancel request",

  "connected.cancelRequestConfirm": "Cancel this pending connection request?",

  "connected.cancelRequestFailed": "Could not cancel the connection request.",

  "connection.detail.org.awaiting": "Connection request sent. Waiting for the customer to accept.",

  "connection.detail.org.connected": "This customer has connected their ExItS account.",

  "connection.detail.org.declined": "The customer declined the connection request.",

  "connection.detail.org.disconnected": "The account is no longer connected.",

  "connection.detail.org.expired": "The previous connection request expired.",

  "connection.detail.org.notConnected": "Send a connection request to link this customer's ExItS account.",

  "connection.detail.org.unavailable": "Connection requests are unavailable for this customer.",

  "connection.detail.personal.blocked": "Connection requests from this store are blocked.",

  "connection.detail.personal.connected": "Your account is connected to this store.",

  "connection.detail.personal.declined": "No store access to Personal-linked history is granted for this request.",

  "connection.detail.personal.disconnected": "Your ExItS account is no longer connected to this store.",

  "connection.detail.personal.expired": "The previous connection request expired.",

  "connection.detail.personal.notConnected": "Connect your account to this store to view purchases linked to you.",

  "connection.detail.personal.pending": "This store wants to connect your ExItS account to their customer record.",

  "connection.detail.personal.unavailable": "Connection status could not be loaded.",

  "connection.sectionTitle": "ExItS account connection",

  "connection.status.blocked": "Blocked",

  "connection.status.connected": "Connected",

  "connection.status.declined": "Request declined",

  "connection.status.disconnected": "Disconnected",

  "connection.status.expired": "Request expired",

  "connection.status.notConnected": "Not connected",

  "connection.status.org.awaiting": "Request sent",

  "connection.status.org.connected": "Linked",

  "connection.status.org.declined": "Declined",

  "connection.status.org.disconnected": "Revoked",

  "connection.status.org.expired": "Expired",

  "connection.status.org.notConnected": "Local customer",

  "connection.status.org.unavailable": "Unavailable",

  "connection.status.request": "Connection request",

  "connection.status.unavailable": "Unavailable",

  "connectivity.offlineDetail": "Pagkonekta pag-usab aron mopadayon.",

  "connectivity.offlineTitle": "Offline ka karon",

  "connectivity.online": "Online",

  "connectivity.reconnecting": "Nagkonekta pag-usab?",

  "connectivity.staleDataDetail": "Mahimong dili updated ang gipakita nga data hangtod makakonekta ka usab.",

  "connectivity.backOnline": "Online na usab",

  "connectivity.orgWebRequiresInternet": "Kinahanglan og internet connection ang ExItS Web aron luwas nga ma-access ang imong business ug kasamtangang data.",

  "connectivity.pageNeedsInternet": "Pagkonekta pag-usab aron i-load ang kasamtangang data.",

  "connectivity.actionRequiresInternet": "Kinahanglan og internet connection aron mopadayon.",

  "checkout.confirmingTransaction": "Gina-confirm ang transaksyon?",

  "checkout.transactionStatusUnknown": "Dili makumpirma ang status sa transaksyon. Ayaw isumite pag-usab hangtod ma-verify ang status.",

  "customers.add": "Pagdugang og customer",

  "customers.address": "Address",

  "customers.linkElig.checking": "Checking if this person can be linked?",

  "customers.linkElig.failed": "We could not verify this ExItS account. Try again.",

  "customers.linkElig.ownerSelf": "Organization owner",

  "customers.linkElig.organizationStaff": "Also works for this business",

  "customers.linkElig.alreadyLinked": "This person is already in your customers.",

  "customers.linkElig.pendingInvitation": "An invitation has already been sent to this person.",

  "customers.linkElig.unavailable": "This ExItS account isn't available for linking.",

  "customers.alreadyInContacts":

    "Na-add na si {name} sa imong contacts. Ablihi kana nga customer, ayaw pagpadala og bag-ong link.",

  "customers.delivery.title": "Delivery",

  "customers.delivery.normalLede": "Normal nga delivery coverage ang magamit niini nga customer.",

  "customers.delivery.exceptionOnLede": "Kini nga customer makadawat og delivery bisan labaw sa normal nga limitasyon sa distansya.",

  "customers.delivery.allowBeyond": "Tugoti ang delivery labaw sa normal nga distansya",

  "customers.delivery.normalHint": "Naggamit sa branch service areas ug limitasyon sa distansya sa branch.",

  "customers.delivery.exceptionHint": "Magamit gihapon ang delivery area, availability sa tindahan, minimum order, ug normal nga delivery fees.",

  "customers.delivery.distanceExceptionBadge": "Distance exception",

  "customers.delivery.updateFailed": "Dili ma-update ang delivery exception.",

  "customers.delivery.extendedApproved": "Gi-aprubahan ang extended delivery",

  "customers.amountOwed": "Amount owed",

  "customers.back": "Balik sa customers",

  "customers.backDetail": "Balik sa customer",

  "customers.createKindChange": "Ilisan ang klase",

  "customers.createKindExits": "May ExItS ID",

  "customers.createKindExitsHint": "I-scan o i-type ang Personal ExItS ID aron magpadala og link request.",

  "customers.createKindLede": "Pilia ang walk-in (walay ExItS ID) o i-link ang Personal ExItS identity.",

  "customers.createKindTitle": "Klase sa customer",

  "customers.createKindWalkIn": "Walay ExItS ID",

  "customers.createKindWalkInHint": "Ngalan ug opsyonal nga contact lang. Walay Personal account link.",

  "customers.creditPolicy.approve": "I-approve",

  "customers.creditPolicy.approvedBy": "Gi-approve ni",

  "customers.creditPolicy.available": "Available credit",
  "customers.creditPolicy.usedOfLimit": "Used {percent}% of {limit}",
  "customers.creditPolicy.utilizationProgress": "Credit utilization",

  "customers.creditPolicy.cancel": "Cancel",

  "customers.creditPolicy.concurrencyReload": "I-reload ang credit policy ug sulayi pag-usab.",

  "customers.creditPolicy.configure": "I-configure",

  "customers.creditPolicy.disable": "I-disable",

  "customers.creditPolicy.edit": "I-edit",

  "customers.creditPolicy.hideHistory": "Tagoa ang history",

  "customers.creditPolicy.history": "History",

  "customers.creditPolicy.historyAction": "Action",

  "customers.creditPolicy.historyEmpty": "Wala pay kausaban sa policy.",

  "customers.creditPolicy.historyStatus": "Status",
  "customers.creditPolicy.loadMoreHistory": "Load 10 more",
  "customers.creditPolicy.historyShowing": "Showing {shown} of {total}",
  "customers.creditPolicy.historyEnd": "End of history",

  "customers.creditPolicy.invalidLimit": "Isulod ang valid nga credit limit (max 2 decimal places).",

  "customers.creditPolicy.invalidTerm": "Ang term days kinahanglan 1 hangtod 365.",

  "customers.creditPolicy.checkoutNote": "Utang checkout uses this approved credit policy and available credit.",
  "customers.creditPolicy.limit": "Credit limit",

  "customers.creditPolicy.limitHelper":
    "Maximum nga wala pay bayad nga credit nga mahimong aduna ang customer sa usa ka higayon.",

  "customers.creditPolicy.nextPage": "Sunod",

  "customers.creditPolicy.offline": "Kinahanglan og online connection para sa credit policy.",
  "customers.creditPolicy.loadFailed": "Credit policy could not be loaded.",
  "customers.creditPolicy.retry": "Retry",
  "customers.creditPolicy.notApprovedHint": "Utang is not approved for this customer.",
  "customers.creditPolicy.pendingHint":
    "Utang is not yet allowed. Credit terms are pending approval.",
  "customers.creditPolicy.disabledHint":
    "New Utang is paused. Existing balances can still be paid.",

  "customers.creditPolicy.outstanding": "Outstanding",
  "customers.creditPolicy.overdue": "Overdue",
  "customers.creditPolicy.reservedActivePos": "Reserved by active POs",

  "customers.creditPolicy.outstandingOverLimitWarning":
    "Mas dako ang outstanding kay sa bag-ong limit. Zero ang available credit hangtod mohinay ang balance.",

  "customers.creditPolicy.prevPage": "Previous",

  "customers.creditPolicy.reasonForChange": "Rason sa pagbag-o",

  "customers.creditPolicy.reasonForChangeHelper":
    "Required. Ma-record sa credit audit history.",

  "customers.creditPolicy.reasonRequired": "Isulod ang reason.",

  "customers.creditPolicy.reapprovalWarning":
    "Changing these terms will require approval again.\nNew Utang will be paused until approved.",

  "customers.creditPolicy.save": "I-save",

  "customers.creditPolicy.saveForApproval": "I-save para sa pag-apruba",

  "customers.creditPolicy.setCreditTerms": "I-set ang credit terms",

  "customers.creditPolicy.setNewCreditTerms": "I-set ang bag-ong credit terms",

  "customers.creditPolicy.editCreditTerms": "I-edit ang credit terms",

  "customers.creditPolicy.editProposedTerms": "I-edit ang proposed terms",

  "customers.creditPolicy.approveCredit": "I-apruba ang credit",

  "customers.creditPolicy.pauseCredit": "I-pause ang credit",

  "customers.creditPolicy.updateProposedTerms": "I-update ang proposed terms",

  "customers.creditPolicy.allowCredit": "Allow credit (Utang)",
  "customers.creditPolicy.allowCreditOffHint":
    "Credit is currently disabled for this business.",
  "customers.creditPolicy.allowCreditNeedsSetupHint":
    "Complete credit terms before this business can use Utang.",
  "customers.creditPolicy.confirmEnableTitle": "Turn on Allow credit?",
  "customers.creditPolicy.confirmEnableDetail":
    "Utang will be allowed once credit terms are active. Existing limit and payment term are reused when available.",
  "customers.creditPolicy.confirmEnableConfirm": "Turn on",
  "customers.creditPolicy.confirmDisableTitle": "Turn off Allow credit?",
  "customers.creditPolicy.confirmDisableDetail":
    "New Utang will be blocked. Credit limit, payment term, balances, and history are kept.",
  "customers.creditPolicy.confirmDisableConfirm": "Turn off",
  "customers.creditPolicy.utangAllowed": "Gitugotan ang Utang",

  "customers.creditPolicy.utangAllowedYes": "Oo",
  "customers.creditPolicy.utangAllowedNo": "Dili",

  "customers.creditPolicy.customTerm": "Custom nga term",

  "customers.creditPolicy.status.Approved": "Active",

  "customers.creditPolicy.status.Disabled": "Off",

  "customers.creditPolicy.status.NotConfigured": "Wala pa na-configure",
  "customers.creditPolicy.status.Unavailable": "Credit unavailable",
  "customers.creditPolicy.status.NeedsSetup": "Needs setup",
  "customers.creditPolicy.status.Active": "Active",
  "customers.creditPolicy.status.Paused": "Paused",
  "customers.creditPolicy.buyerStatus.Unavailable": "Credit unavailable",
  "customers.creditPolicy.buyerStatus.Available": "Credit available",
  "customers.creditPolicy.buyerStatus.Paused": "Credit paused",
  "customers.creditPolicy.confirmPauseTitle": "Pause credit?",
  "customers.creditPolicy.confirmPauseDetail": "New Utang sales and new Utang PO exposure will be blocked.\nExisting balances, payments, statements, reservations, and history remain.",
  "customers.creditPolicy.confirmPauseConfirm": "Pause credit",
  "customers.creditPolicy.confirmResumeTitle": "Resume credit?",
  "customers.creditPolicy.confirmResumeDetail": "If prior terms are still valid, credit returns to Active. Otherwise you will finish setup before credit is usable.",
  "customers.creditPolicy.confirmResumeConfirm": "Resume credit",

  "customers.creditPolicy.status.PendingApproval": "Activating",

  "customers.creditPolicy.term": "Default payment term (in days)",

  "customers.creditPolicy.termAbout3Months": "mga 3 ka bulan",

  "customers.creditPolicy.termCustom": "Custom",

  "customers.creditPolicy.termDays": "{days} ka adlaw",

  "customers.creditPolicy.termDaysUnit": "ka adlaw",

  "customers.creditPolicy.termExampleHelper":
    "Pananglitan: ang 90 ka adlaw kay mga 3 ka bulan.",

  "customers.onlineOrdering.title": "Online ordering",
  "customers.onlineOrdering.useStoreDefault": "Use store default",
  "customers.onlineOrdering.allowed": "Allowed",
  "customers.onlineOrdering.blocked": "Blocked",
  "customers.onlineOrdering.effectiveAllowed": "Online ordering allowed",
  "customers.onlineOrdering.effectiveBlocked": "Online ordering blocked",
  "personal.merchantStatement.creditSection": "Credit",
  "personal.merchantStatement.onlineShoppingAllowed": "Online shopping: Allowed",
  "personal.merchantStatement.onlineShoppingLabel": "Online shopping",
  "personal.merchantStatement.onlineShoppingStatusAllowed": "Allowed",
  "personal.merchantStatement.onlineShoppingStatusBlocked": "Blocked",
  "personal.merchantStatement.onlineShoppingBlocked": "Online shopping: Blocked",
  "personal.merchantStatement.creditLimit": "Credit limit",
  "personal.merchantStatement.pendingOnlineUtang": "Pending online Utang orders",
  "personal.merchantStatement.availableCredit": "Available credit",
  "orders.utangInsufficient": "Not enough available Utang credit for this order.",
  "orders.utangCreditLimit": "Credit limit",
  "orders.utangOutstanding": "Outstanding",
  "orders.utangPending": "Pending orders",
  "orders.utangAvailable": "Available credit",
  "customers.creditPolicy.title": "Credit & payment terms",

  "customers.creditsEmpty": "Wala pay charges",

  "customers.creditsEmptyDetail": "Makita dinhi ang Utang sales niining customer.",

  "customers.creditsTitle": "Utang charges",
  "customers.branchAccess.title": "Manage branch access",
  "customers.branchAccess.help":
    "Customer stays organization-owned. Areas only help select branches - access is saved as an explicit branch list.",
  "customers.branchAccess.homeBranch": "Home branch",
  "customers.branchAccess.homeUnknown": "Not set",
  "customers.branchAccess.homeBadge": "Home",
  "customers.branchAccess.visibility": "Visibility",
  "customers.branchAccess.modeThisBranch": "This branch only",
  "customers.branchAccess.modeSelected": "Selected branches",
  "customers.branchAccess.modeAll": "All branches",
  "customers.branchAccess.selectedBranches": "Selected branches",
  "customers.branchAccess.unassigned": "Unassigned branches",
  "customers.branchAccess.branches": "Branches",
  "customers.branchAccess.save": "Save branch access",
  "customers.branchAccess.saving": "Saving...",
  "customers.branchAccess.saveError": "Could not save branch access.",
  "customers.branchAccess.loadError": "Could not load branches.",
  "customers.branchAccess.offline": "Branch access can be managed when you are online.",

  "customers.deactivate": "I-deactivate",

  "customers.detailLede": "Business Utang balance, charges, ug payments.",

  "customers.displayName": "Customer name",

  "customers.displayNameRequired": "Gikinahanglan ang display name.",

  "customers.edit": "Usba",

  "customers.editTitle": "Usba ang customer",

  "customers.email": "Email",

  "customers.empty": "Walay nakitang customers",

  "customers.emptyDetail": "Pagdugang og customer o usba ang search.",

  "customers.kindFilter": "Customer kind",

  "customers.kindAll": "All",

  "customers.kindPeople": "People",

  "customers.kindBusinesses": "Businesses",
  "customers.addChooserLede": "Choose whether this customer is a person or a business.",
  "customers.addStepsAria": "Add customer steps",
  "customers.addStepChoose": "Choose",
  "customers.addStepComplete": "Details",
  "customers.addStepBusiness": "Business",
  "customers.addStepConnect": "Connect",
  "customers.addPerson": "Person",
  "customers.addPersonDetail": "Individual customer",
  "customers.addBusiness": "Business",
  "customers.addBusinessDetail": "Company, store, organization, or other business",
  "customers.addBusinessChooserLede": "Create a local business customer or connect an ExItS Organization.",
  "customers.addBusinessLocal": "Business not on ExItS",
  "customers.backBusinessChooser": "Back to business options",
  "customers.backCustomerChooser": "Back to customer options",
  "customers.saveBusiness": "Save business",
  "customers.addBusinessLocalDetail": "Create a local business customer",
  "customers.addBusinessLocalLede": "Save business details without an ExItS Organization identity.",
  "customers.addBusinessOrganization": "ExItS Organization",
  "customers.addBusinessOrganizationDetail": "Find or connect an existing ExItS Organization",
  "customers.addBusinessOrganizationLede": "Reuse the Organization identity. Do not create a duplicate customer.",
  "customers.addBusinessChooserHint": "Customer and supplier roles are independent. The same organization can be both.",
  "customers.businessName": "Business name",
  "customers.businessNameRequired": "Business name is required.",
  "customers.contactPerson": "Contact person",
  "customers.orgIdRequired": "Enter or scan a valid ExItS Organization ID / QR.",
  "customers.orgSelfRejected": "You cannot add your own organization as a customer.",
  "customers.orgConnectAsCustomer": "Add as business customer",

  "customers.orgNeedsBuyerConnection":
    "Kinahanglan ang Active supplier connection para sa Direct B2B checkout. Sultii kini nga organization nga mag-connect kanimo sa Suppliers, dayon dawata ang request. Human niini, makita sila sa Customers ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â€ Ãƒâ€šÃ‚â€™ Businesses ug sa Sell checkout.",

  "customers.orgNeedsConnectionAction": "Unsaon pag-connect",
  "customers.orgOpenExistingConnection": "Open existing connection",
  "customers.orgOpenExistingCustomer": "Open existing customer",
  "customers.badge.local": "Local",
  "customers.badge.connected": "Connected",
  "customers.badge.exitsOrganization": "ExItS Organization",
  "customers.badge.personal": "Personal",
  "customers.badge.b2b": "B2B",
  "customers.badge.alsoSupplier": "Also a supplier",

  "customers.peopleEmptyCompact": "No people customers yet.",

  "customers.business.badgeShort": "Business",

  "customers.business.search": "Search businesses",

  "customers.business.discountShort": "{percent}% off",

  "customers.business.sharedCountShort": "{count} shared",

  "customers.business.badge": "Business customer",

  "customers.business.detailTitle": "Business customer",

  "customers.business.back": "Business customers",

  "customers.business.connectedOrg": "Connected organization",

  "customers.business.organizationLabel": "Organization",

  "customers.business.connectedSince": "Connected since {when}",

  "customers.business.connectionRequestPending": "Connection request pending",

  "customers.business.waitingForAcceptDetail":
    "Waiting for {name} to accept the business connection request.",

  "customers.business.requestSentLabel": "Request sent",

  "customers.business.revokeRequest": "Revoke request",

  "customers.business.requestRevoked": "Connection request revoked.",

  "customers.business.requestRevokeFailed": "Could not revoke this connection request.",

  "customers.business.connectionDeclined": "Connection declined",

  "customers.business.connectionInactive": "Connection inactive",

  "customers.business.branchAccessHelp":
    "Default visibility is this home branch only. Main Branch does not auto-share business customers.",

  "customers.business.catalogPricing": "Catalog & pricing",

  "customers.business.catalogMode": "Catalog",

  "customers.business.modeAllEligible": "All eligible products",

  "customers.business.modeSelectedOnly": "Selected products only",

  "customers.business.shared": "Shared",

  "customers.business.excluded": "Excluded",

  "customers.business.overrides": "Price overrides",

  "customers.business.customerPricing": "Customer pricing",

  "customers.business.discountOff": "{percent}% off selling price",

  "customers.business.noDiscount": "Standard pricing",

  "customers.business.sharedCount": "{count} products shared",

  "customers.business.manageCatalog": "Manage catalog & pricing",
  "customers.business.creditPolicy.title": "Credit & payment terms",
    "purchasing.supplierNotReadyTitle": "Supplier not ready for purchase orders",

  "purchasing.supplierNotReadyBody": "This supplier is not currently ready to accept purchase orders from your organization. Please contact your supplier.",

  "purchasing.supplierNotReady.dismiss": "Dismiss",

  "purchasing.supplierNotReady.issuePrefix": "Issue:",

  "purchasing.supplierNotReady.issuesPrefix": "Issues:",

  "purchasing.supplierNotReady.issue.fulfillment": "Fulfillment setup",

  "purchasing.supplierNotReady.issue.noUsableMethod": "Pickup or Delivery",

  "purchasing.supplierNotReady.issue.payment": "Payment",

  "purchasing.supplierNotReady.issue.catalog": "Catalog",

  "purchasing.supplierNotReady.issue.contact": "Contact",

  "purchasing.supplierNotReady.issue.credit": "Credit",

  "purchasing.supplierNotReady.phrase.fulfillment": "fulfillment",

  "purchasing.supplierNotReady.phrase.noUsableMethod": "fulfillment methods",

  "purchasing.supplierNotReady.phrase.payment": "payment",

  "purchasing.supplierNotReady.phrase.catalog": "catalog",

  "purchasing.supplierNotReady.phrase.contact": "contact",

  "purchasing.supplierNotReady.phrase.credit": "credit",

  "purchasing.supplierNotReady.reason.fulfillment": "Purchase orders are currently unavailable because this supplier has not completed its fulfillment setup. Please contact the supplier and ask them to review their purchase-order fulfillment settings.",

  "purchasing.supplierNotReady.reason.noUsableMethod": "This supplier currently has no Pickup or Delivery method available for purchase orders. Please contact the supplier.",

  "purchasing.supplierNotReady.reason.payment": "This supplier has not configured an accepted payment method for purchase orders.",

  "purchasing.supplierNotReady.reason.catalog": "This supplier currently has no products available for purchase ordering.",

  "purchasing.supplierNotReady.reason.contact": "The supplier must complete its business contact setup before accepting purchase orders.",

  "purchasing.supplierNotReady.reason.credit": "Credit purchasing is currently unavailable for this business relationship.",

  "purchasing.supplierNotReady.reason.multiple": "Purchase orders are currently unavailable due to {reasons} setup. Please contact your supplier.",

"customers.business.commerceReadinessTitle": "Supplier Readiness",
  "customers.business.commerceReadinessReady": "Ready",
  "customers.business.commerceReadinessSetupRequired": "Setup required",
  "customers.business.commerceReadinessNotReady":
    "Complete the items below before this connection can accept purchase orders.",
  "customers.business.commerceReadinessCompleteSetup": "Complete setup",
  "customers.business.commerceReadinessFixItems": "Fix {n} items",
  "customers.business.commerceReadinessReviewSetup": "Review setup",
  "customers.business.commerceReadinessFilterLabel": "Readiness filter",
  "customers.business.commerceReadinessFilter.needsSetup": "Needs setup ({n})",
  "customers.business.commerceReadinessFilter.complete": "Complete ({n})",
  "customers.business.commerceReadinessFilter.all": "All ({n})",
  "customers.business.commerceReadinessEmptyFilter": "No items in this filter.",
  "customers.business.commerceReadinessOpenItem": "Open {title}",
  "customers.business.commerceReadinessStatus.Complete": "Complete",
  "customers.business.commerceReadinessStatus.Missing": "Needs setup",
  "customers.business.commerceReadinessStatus.NotApplicable": "Not required",
  "customers.business.deliveryAllowanceTitle": "Delivery",
  "customers.business.deliveryAllowance": "Allow delivery",
  "customers.business.deliveryAllowanceInherited": "Allowed by organization default",
  "customers.business.deliveryAllowanceBlocked": "Delivery is disabled for this customer.",
  "customers.business.deliveryAllowanceOrgOff":
    "Effective: Disabled globally. Offer Delivery is off for your organization.",
  "customers.business.deliveryAllowanceOrgOffHelp":
    "Branch Delivery setup can stay configured. Buyers will not be offered Delivery until you turn Offer Delivery on.",
  "customers.business.deliveryAllowanceOpenOfferDelivery": "Open Offer Delivery settings",
  "customers.business.deliveryAllowanceFailed": "Could not update delivery allowance.",
  "customers.business.connectedCommerce.paymentTimingTitle": "Payment timing",
  "customers.business.connectedCommerce.paymentTimingHelp":
    "Use organization defaults, or restrict timings for this customer. Customers cannot enable a timing disabled globally.",
  "customers.business.connectedCommerce.openOrgSettings": "Org Connected Commerce",
  "customers.business.connectedCommerce.useOrgDefaults": "Use organization payment timing defaults",
  "customers.business.connectedCommerce.useOrgDefaultsOn":
    "This customer inherits organization allowed timings and default.",
  "customers.business.connectedCommerce.useOrgDefaultsOff":
    "This customer may further restrict allowed timings and choose a customer default.",
  "customers.business.connectedCommerce.overrideNoAlert":
    "Customer overrides are intentional and do not create Needs Attention alerts.",
  "customers.business.connectedCommerce.timingDisabledGlobally": "Disabled by organization settings.",
  "customers.business.connectedCommerce.effective": "Effective",
  "customers.business.connectedCommerce.notEffective": "Off",
  "customers.business.connectedCommerce.effectiveDefault": "Effective default: {timing}",
  "customers.business.connectedCommerce.pricingTitle": "B2B pricing overrides",
  "customers.business.connectedCommerce.pricingHelp":
    "Nullable fields inherit organization pricing. Precedence: customer category → customer default → org category → org default → base price. No stacking.",
  "customers.business.connectedCommerce.orgDefaultDiscount": "Organization default discount: {n}%",
  "customers.business.connectedCommerce.customerDefaultDiscount": "Customer default discount (%)",
  "customers.business.connectedCommerce.inheritPlaceholder": "Inherit organization default",
  "customers.business.connectedCommerce.categoryOverrides": "Category discount overrides",
  "customers.business.connectedCommerce.noCategoryOverrides": "No customer category overrides.",
  "customers.business.connectedCommerce.addCategory": "Category",
  "customers.business.connectedCommerce.selectCategory": "Select category…",
  "customers.business.connectedCommerce.addRule": "Add rule",
  "customers.business.connectedCommerce.saved": "Customer Connected Commerce settings saved.",
  "customers.business.connectedCommerce.saveFailed": "Could not save customer Connected Commerce settings.",
  "customers.business.connectedCommerce.loadFailed": "Could not load customer Connected Commerce settings.",
  "customers.business.connectedCommerce.invalidDiscount": "Discount must be between 0 and 100.",
  "connectedCommerce.addCategoryRule": "Add category rule",
  "connectedCommerce.selectCategory": "Select category…",
  "customers.business.creditPolicy.notApprovedHint": "Utang is not approved for this business.",
  "customers.business.creditPolicy.pendingHint": "Utang is not yet allowed. Credit terms are pending approval.",
  "customers.business.creditPolicy.disabledHint": "New Utang is paused. Existing balances can still be paid.",
  "customers.business.creditPolicy.allowCreditOffHint":
    "Credit is currently disabled for this business.",
  "customers.business.creditPolicy.allowCreditNeedsSetupHint":
    "Complete credit terms before this business can use Utang.",
  "customers.business.creditPolicy.checkoutNote": "Business Utang checkout will use this approved policy when B2B credit sales are enabled.",

  "customers.business.creditsEmptyDetail": "Utang sales for this business appear here.",
  "customers.business.paymentsEmptyDetail": "Record a payment when the business pays toward Amount owed.",
  "customers.business.repayLede": "Record a payment toward this business customer's Utang balance.",
  "customers.business.repayUnavailableDetail": "Business customer payment recording is not available yet. Charges will appear under Utang charges after Business Utang sales.",
  "customers.business.statementLede": "Review Utang charges and payments for this business customer.",
  "customers.business.statementUnavailableDetail": "Business customer statements are not available yet. Charges will appear under Utang charges after Business Utang sales.",

  "customers.business.identityNote": "This is the buyer's Organization identity. You manage relationship settings only ? not their business name or logo.",

  "customers.business.incomingRequests": "Incoming connection requests",

  "customers.business.empty": "No business customers yet",

  "customers.business.emptyHelp": "Add a local business or connect an ExItS Organization. Buyer connections also appear here.",

  "customers.business.loadFailed": "Could not load business customers.",

  "customers.business.loadFailedHelp": "Check your connection and try again.",

  "customers.business.retry": "Retry",

  "customers.business.notFound": "Business customer was not found.",

  "customers.business.notFoundHelp": "The connection may have been removed.",

  "customers.business.unknown": "Unknown business",

  "customers.exItsIdLabel": "Personal ExItS ID",

  "customers.exItsIdNone": "None",

  "customers.formLede": "Gikinahanglan ang display name. Opsyonal ang mobile, address, ug notes.",

  "customers.formLedeExits": "Ibutang ang detalye sa customer ug ang ilang ExItS Personal ID. Kinahanglan i-Accept sa Personal user ang link request.",

  "customers.formLedeWalkIn": "Walk-in customer ? gikinahanglan ang ngalan. Walay ExItS Personal link. Opsyonal ang mobile, address, ug notes.",

  "customers.lede": "People for walk-in and Utang, plus connected business customers.",

  "customers.linkCancelInvitation": "Bawi-on ang request",

  "customers.linkConnectionUnavailableDetail": "Customer connection requests are unavailable for this customer.",

  "customers.linkHistoryTitle": "Kasaysayan sa koneksyon",

  "customers.linkInvitationSent": "Invitation sent: {date}",

  "customers.linkInvitationSentLabel": "Naipadala ang imbitasyon",

  "customers.linkAfterCreateSuccess": "Naipadala ang imbitasyon",

  "customers.linkPendingDismissSuccess": "Sige",

  "customers.linkPendingNextStepsTitle": "Unsay sunod",

  "customers.linkPendingStep1":

    "Hangyoa si {name} nga mag-sign in sa ExItS Personal sa phone o browser.",

  "customers.linkPendingStep2":

    "Ablihan ang More ? Customer link requests, o tan-awa ang Notifications alang sa ngalan sa tindahan.",

  "customers.linkPendingStep3":

    "I-tap ang Accept aron i-link ang Personal account sa customer record sa tindahan.",

  "customers.linkPendingExItsHint":

    "Siguroha nga kining Personal ExItS ID kay sa customer sa dili pa sila modawat.",

  "customers.linkInviteAgain": "Invite again",

  "customers.linkLastReminder": "Last reminder: {date}",

  "customers.linkPendingAfterCreate": "Customer added. Personal link request sent ? waiting for acceptance.",

  "customers.linkPendingBanner": "Waiting for the Personal user to accept this customer link request.",

  "customers.linkPendingTitle": "Personal link pending",

  "customers.linkRemind": "Padala og pahinumdom",

  "customers.linkRemindCooldown": "You can remind again later.",

  "customers.linkRemindersCount": "Reminders: {count}",

  "customers.linkSendNewInvite": "Send new invite",

  "customers.linkStatus.declined": "Declined",

  "customers.linkStatus.expired": "Expired",

  "customers.linkStatus.linked": "Linked",

  "customers.linkStatus.notLinked": "Local customer",

  "customers.linkStatus.pending": "Request sent",

  "customers.linkStatus.revoked": "Revoked",

  "customers.linkStatus.unavailable": "Link status unavailable",

  "customers.linkStatus.unavailableOffline": "Link status unavailable offline",

  "customers.linkStatusLabel": "Customer link",

  "customers.linkedPersonal": "Naka-link sa ExItS Personal",

  "customers.listBadge.connected": "Connected",

  "customers.listBadge.exItsId": "ExItS ID",

  "customers.listBadge.noExItsId": "Walay ExItS ID",

  "customers.listBadge.pending": "Pending",

  "customers.listExItsIdHint": "ExItS ID",

  "customers.mobile": "Mobile",

  "customers.newTitle": "Bag-ong customer",

  "customers.notFound": "Wala makita ang customer.",

  "customers.notLinked": "Wala ma-link sa ExItS Personal",

  "customers.notes": "Notes",

  "customers.storeDetails.title": "Store customer details",
  "customers.storeDetails.edit": "Edit customer details",
  "customers.storeDetails.editTitle": "Edit customer details",
  "customers.storeDetails.preferredName": "Preferred name",
  "customers.storeDetails.contactPhone": "Contact phone",
  "customers.storeDetails.deliveryAddress": "Delivery address",
  "customers.storeDetails.deliveryInstructions": "Delivery instructions",
  "customers.storeDetails.internalNotes": "Internal notes",
  "customers.storeDetails.linkedProfile": "Linked profile",
  "customers.storeDetails.readOnlyIdentity": "Identity managed by customer.",
  "customers.storeDetails.cancel": "Cancel",
  "customers.storeDetails.save": "Save changes",
  "customers.storeDetails.saving": "Savingâ€¦",
  "customers.storeDetails.saved": "Customer details saved.",
  "customers.storeDetails.saveFailed": "Could not save customer details.",
  "customers.storeDetails.nameRequired": "Preferred name is required.",
  "customers.personalProfile.title": "Personal profile",
  "customers.personalProfile.readOnly": "Read-only",
  "customers.personalProfile.managedBy":
    "Managed by the customer through their ExItS account.",
  "customers.personalProfile.name": "Name",
  "customers.personalProfile.phone": "Profile phone",
  "customers.personalProfile.email": "Profile email",
  "customers.personalProfile.unavailable": "Profile details unavailable offline.",
  "customers.business.orgInformation.title": "Organization information",
  "customers.business.orgInformation.readOnly": "Read-only",
  "customers.business.orgInformation.managedBy":
    "Organization information is managed by {name}.",
  "customers.business.orgInformation.organizationId": "Organization ExItS ID",
  "customers.business.orgInformation.businessName": "Business name",
  "customers.business.orgInformation.officialEmail": "Official email",
  "customers.business.orgInformation.officialPhone": "Official phone",
  "customers.business.orgInformation.businessAddress": "Business address",
  "customers.business.relationshipContact.title": "Relationship contact",
  "customers.business.relationshipContact.edit": "Edit relationship contact",
  "customers.business.relationshipContact.add": "Add relationship contact",
  "customers.business.relationshipContact.emptyTitle": "No relationship contact yet",
  "customers.business.relationshipContact.emptyDetail":
    "Add a contact person for this buyer relationship.",
  "customers.business.relationshipContact.editTitle": "Edit relationship contact",
  "customers.business.relationshipContact.organization": "Organization",
  "customers.business.relationshipContact.orgIdentityManaged": "Organization identity is managed by {name}.",
  "customers.business.relationshipContact.contactSource": "Contact source",
  "customers.business.relationshipContact.sourceOrganization": "Customer's staff",
  "customers.business.relationshipContact.sourceCustom": "Custom contact",
  "customers.business.relationshipContact.pendingCustomOnly":
    "Connection is still pending. Use a custom contact until the buyer accepts.",
  "customers.business.relationshipContact.organizationContact": "Contact at {name}",
  "customers.business.relationshipContact.directoryHelp": "Lists owner and staff from {name} - not your own organization.",
  "customers.business.relationshipContact.searchContacts": "Search staffâ€¦",
  "customers.business.relationshipContact.loadingContacts": "Loading contactsâ€¦",
  "customers.business.relationshipContact.noContacts": "No matching people at {name}.",
  "customers.business.relationshipContact.noContactsAvailable": "{name} has no owner or staff to choose yet. Invite staff on their side, or use a custom contact.",
  "customers.business.relationshipContact.contactsLoadFailed": "Could not load organization contacts.",
  "customers.business.relationshipContact.retry": "Retry",
  "customers.business.relationshipContact.selectStaffPlaceholder": "Select owner or staffâ€¦",
  "customers.business.relationshipContact.changeContact": "Change contact",
  "customers.business.relationshipContact.ownerBadge": "Owner",
  "customers.business.relationshipContact.useCustomContact": "+ Use custom contact",
  "customers.business.relationshipContact.organizationManagedReadonly":
    "Organization-managed contact information Â· Read-only",
  "customers.business.relationshipContact.contactUnavailable": "Contact no longer available",
  "customers.business.relationshipContact.chooseAnother": "Choose another contact",
  "customers.business.relationshipContact.directoryCount": "{count} people at {name}",
  "customers.business.relationshipContact.contactPerson": "Contact person",
  "customers.business.relationshipContact.department": "Department",
  "customers.business.relationshipContact.role": "Role",
  "customers.business.relationshipContact.phone": "Phone",
  "customers.business.relationshipContact.email": "Email",
  "customers.business.relationshipContact.preferredMethod": "Preferred contact method",
  "customers.business.relationshipContact.preferredMethodHint": "Phone, Email, or Either",
  "customers.business.relationshipContact.deliveryInstructions": "Delivery instructions",
  "customers.business.relationshipContact.billingNotes": "Billing / contact notes",
  "customers.business.relationshipContact.internalNotes": "Internal notes",
  "customers.business.relationshipContact.cancel": "Cancel",
  "customers.business.relationshipContact.save": "Save changes",
  "customers.business.relationshipContact.saving": "Savingâ€¦",
  "customers.business.relationshipContact.saved": "Relationship contact saved.",
  "customers.business.relationshipContact.saveFailed": "Could not save relationship contact.",

  "customers.open": "Customers",

  "customers.openExisting": "Ablihi ang customer",

  "customers.payment": "Bayad",

  "customers.paymentExceeds": "Dili mahimong labaw sa Amount owed ang payment.",
  "customers.paymentExceedsOutstanding":
    "Payment exceeds outstanding balance. Maximum is {max}.",

  "customers.paymentInvalid": "Butangi og valid nga payment nga labaw sa zero.",

  "customers.paymentNotes": "Notes (opsyonal)",

  "customers.paymentsEmpty": "Wala pay payments",

  "customers.paymentsEmptyDetail": "I-record ang payment kung mobayad ang customer sa Amount owed.",

  "customers.paymentsTitle": "Payments",

  "customers.periodCharges": "Charges sa panahon",

  "customers.periodEnd": "Hangtod",

  "customers.periodPayments": "Payments sa panahon",

  "customers.periodStart": "Gikan",

  "customers.personalLink.confirm": "Confirm and send link request",



  "customers.personalLink.foundTitle": "ExItS account found",

  "customers.personalLink.selectedTitle": "ExItS account selected",

  "customers.personalLink.useAccount": "Use this account",

  "customers.personalLink.changeAccount": "Change account",

  "customers.personalLink.selectRequired": "I-resolve ug pilia ang ExItS Personal ID sa wala pa mag-save.",

  "customers.saveAndSendLink": "I-save ug mag-invite",

  "customers.saveAsLocalInstead": "Save as local customer instead",

  "customers.personalLink.confirmHint": "This account will not be linked until {name} accepts your request.",

  "customers.personalLink.createFailed": "Could not create the customer link request.",

  "customers.personalLink.lede": "Gikinahanglan ang ExItS Personal ID niining klase. Kinahanglan i-Accept sa customer sa wala pa ma-connect ang ilang ExItS account.",

  "customers.personalLink.nameRequired": "Enter a customer display name before confirming the link.",

  "customers.personalLink.requiresOnline": "Linking an ExItS Personal user requires an online connection.",

  "customers.personalLink.resolveFailed": "Could not resolve that ExItS ID.",

  "customers.personalLink.sending": "Sending?",

  "customers.personalLink.sent": "Link request sent. The Personal user must Accept.",

  "customers.personalLink.title": "Link ExItS Personal user",

  "customers.reactivate": "I-reactivate",

  "customers.recordPayment": "I-record ang payment",

  "customers.remainingBalance": "Nahabilin nga balance",

  "customers.repayLede": "Bayad para kang {name}. Mo-update ang remaining balance human i-save.",

  "customers.repayTitle": "I-record ang payment",

  "customers.save": "I-save",

  "customers.saving": "Gina-save?",

  "customers.search": "Pangita og customers",

  "customers.searchPeople": "Pangita og tawo",

  "customers.sectionBasics": "Panguna",

  "customers.sectionDetails": "Mga detalye",

  "customers.sectionInfo": "Impormasyon sa customer",

  "customers.statementEmpty": "Walay lines niining panahon",

  "customers.statementEmptyDetail": "Sulayi ang mas lapad nga date range.",
  "customers.statementEntryFilter": "Klase sa entry",
  "customers.statementFilterAll": "Tanan",
  "customers.statementFilterCredit": "Credit",
  "customers.statementFilterRepayment": "Repayment",

  "customers.statementLede": "Statement para kang {name}.",

    "customers.accountName": "Account name (optional)",
  "customers.bankName": "Bank name",
  "customers.bounceCheckConfirmDetail": "This check will stay in history and will not reduce the outstanding balance.",
  "customers.bounceCheckConfirmTitle": "Mark check bounced?",
  "customers.cancelCheck": "Cancel check",
  "customers.cancelCheckConfirmDetail": "This check will stay in history and will not reduce the outstanding balance.",
  "customers.cancelCheckConfirmTitle": "Cancel check?",
  "customers.checkClearedToast": "Check cleared. {amount} was applied to the customer's balance.",
  "customers.checkDate": "Check date",
  "customers.checkFieldsRequired": "Check number, bank name, and check date are required.",
  "customers.checkNumber": "Check number",
  "customers.checkStatus.bounced": "Bounced",
  "customers.checkStatus.cancelled": "Cancelled",
  "customers.checkStatus.cleared": "Cleared",
  "customers.checkStatus.none": "Recorded",
  "customers.checkStatus.pending": "Pending clearing",
  "customers.checkStatusUpdateFailed": "Could not update check status.",
  "customers.checkStatusUpdated": "Check status updated.",
  "customers.clearCheckConfirmDetail": "Confirm that this check has cleared and apply the amount to the customer's outstanding balance?",
  "customers.clearCheckConfirmTitle": "Clear check?",
  "customers.markCheckBounced": "Mark bounced",
  "customers.markCheckCleared": "Mark cleared",
  "customers.paymentMethod": "Payment method",
  "customers.paymentMethod.cash": "Cash",
  "customers.paymentMethod.check": "Check",
  "customers.paymentMethod.manualGcash": "GCash (manual)",
  "customers.pendingChecks": "Pending checks",
  "customers.receivables.pageTitle": "Mga bukas nga receivable",
  "customers.receivables.openTitle": "Mga bukas nga receivable",
  "customers.receivables.openCount": "{count} bukas",
  "customers.receivables.allocateManually": "I-allocate og manual",
  "customers.receivables.allocateAutomatically": "I-allocate og awtomatiko",
  "customers.receivables.allocationPreview": "Preview sa allocation",
  "customers.receivables.allocationAuto": "Awtomatiko (pinakadaan nga due una)",
  "customers.receivables.allocationManual": "Manual nga allocation",
  "customers.receivables.allocationPreviewReady": "Mohaum ang manual allocation sa payment.",
  "customers.receivables.allocationSumMismatch": "Kinahanglan mohaum ang total allocation sa payment.",
  "customers.receivables.allocationExceeds": "Dili mahimong mag-allocate og sobra sa outstanding sa receivable.",
  "customers.receivables.allocationInvalidLine": "Butangi og positibong amount para sa matag napiling receivable.",
  "customers.receivables.source.po": "PO",
  "customers.receivables.source.direct": "Direct purchase",
  "customers.receivables.source.sale": "Sale",
  "customers.receivables.source.other": "Lain",
  "customers.receivables.columnSource": "Source",
  "customers.receivables.columnReference": "Reference",
  "customers.receivables.dueDate": "Due",
  "customers.receivables.outstanding": "Outstanding",
  "customers.receivables.amountApplied": "Gi-apply",
  "customers.receivables.remaining": "Nahabilin",
  "customers.receivables.loading": "Nag-load sa receivablesâ€¦",
  "customers.receivables.loadFailed": "Dili ma-load ang receivables.",
  "customers.receivables.empty": "Walay bukas nga receivable",
  "customers.receivables.emptyDetail": "Nabayaran na ang tanang credit line niining business customer.",
  "customers.receivables.offline": "Dili available ang receivables offline",
  "customers.receivables.offlineDetail": "Pagkonekta pag-usab aron makita ang bukas nga receivables.",
  "customers.receivables.backToCustomer": "Balik sa business customer",
  "customers.receivables.sectionTitle": "Receivables",
  "b2bObligations.receivablesTitle": "Receivables",
  "b2bObligations.payablesTitle": "Payables",
  "b2bObligations.filterAria": "Filter obligations",
  "b2bObligations.filter.open": "Open",
  "b2bObligations.filter.overdue": "Overdue",
  "b2bObligations.filter.paid": "Paid",
  "b2bObligations.filter.all": "All",
  "b2bObligations.status.open": "Open",
  "b2bObligations.status.partiallyPaid": "Partially paid",
  "b2bObligations.status.paid": "Paid",
  "b2bObligations.status.voided": "Voided",
  "b2bObligations.status.reversed": "Reversed",
  "b2bObligations.source.sale": "Product sale",
  "b2bObligations.source.goodsReceipt": "PO receipt",
  "b2bObligations.source.directPurchase": "Direct purchase",
  "b2bObligations.source.other": "Other",
  "b2bObligations.originalAmount": "Original amount",
  "b2bObligations.paidAtSource": "Paid at sale",
  "b2bObligations.paidAtReceipt": "Paid at receipt",
  "b2bObligations.laterPayments": "Later payments",
  "b2bObligations.balance": "Balance",
  "b2bObligations.dueDate": "Due date",
  "b2bObligations.overdueBadge": "Overdue",
  "b2bObligations.recordPayment": "Record payment",
  "b2bObligations.payNow": "Pay now",
  "b2bObligations.payNowNotReady": "Online supplier payments are not ready yet.",
  "b2bObligations.viewDetails": "View details",
  "b2bObligations.viewDetailsUnavailable": "Source document is not available here.",
  "b2bObligations.loadMore": "Load 10 more",
  "b2bObligations.loadFailed": "Could not load obligations.",
  "b2bObligations.empty": "No obligations in this filter.",
  "b2bObligations.emptyOpen": "No open obligations.",
  "b2bObligations.col.status": "Status",
  "b2bObligations.col.source": "Source",
  "b2bObligations.col.actions": "Actions",
  "customers.receivables.pageTitleAll": "Receivables",
  "customers.recordedPaymentCashToast": "Payment of {amount} recorded.",
  "customers.recordedPaymentCheckToast": "Check payment of {amount} recorded and is pending clearing.",
  "customers.reference": "Reference (optional)",
  "customers.statementTitle": "Customer statement",

  "customers.statusActive": "Active",

  "customers.statusAll": "Tanan",

  "customers.statusFilter": "Status sa customer",

  "customers.statusLabel": "Status",

  "customers.statusInactive": "Inactive",

  "customers.title": "Customers",

  "customers.viewStatement": "Tan-awa ang statement",

  "dashboard.activeRegisters": "Active registers",

  "dashboard.businessDate": "Business date",

  "dashboard.cashSales": "Cash",

  "dashboard.completedSales": "Completed sales",

  "dashboard.expenses": "Expenses",

  "dashboard.expiredLots": "Expired lots",

  "dashboard.gcashSales": "GCash",

  "dashboard.lede": "Today and organization metrics include all branches. Period sales follow the branch filter below.",

  "dashboard.lowStock": "Low stock products",

  "dashboard.nearExpiryLots": "Near-expiry lots",

  "dashboard.open": "Dashboard",

  "dashboard.openShifts": "Open shifts",

  "dashboard.openUtang": "Open utang",

  "dashboard.overdueUtang": "Overdue utang",

  "dashboard.scope.branch": "Branch",

  "dashboard.scope.organization": "Organization",

  "dashboard.scope.allBranches": "All branches",

  "dashboard.scope.branchNamed": "{name}",

  "dashboard.section.branchPerformance": "Branch performance",

  "dashboard.section.organizationOverview": "Organization overview",

  "dashboard.section.salesPerformance": "Sales",

  "dashboard.avgSale": "Average sale",

  "dashboard.salesTrend": "Sales trend",

  "dashboard.paymentMix": "Payment mix",

  "dashboard.utangHealth": "Utang health",

  "dashboard.overdueShare": "overdue",

  "dashboard.of": "of",

  "dashboard.inventoryHealth": "Inventory",

  "dashboard.topProducts": "Top products",

  "dashboard.topProductsEmpty": "No product sales in this period.",

  "dashboard.rankBySales": "Sales",

  "dashboard.rankByQuantity": "Quantity",

  "dashboard.grossMargin": "Gross margin",

  "dashboard.grossProfit": "Gross profit",

  "dashboard.grossProfitCostIncomplete": "Cost data incomplete",

  "dashboard.grossProfitCostUnavailable": "Cost data unavailable",

  "dashboard.grossProfitCostUnavailableDetail": "No complete cost data is available for this period.",

  "dashboard.grossProfitAppearsWhenComplete": "Gross profit and margin will appear when all sale costs are complete.",

  "dashboard.costCoverage": "Cost coverage",

  "dashboard.salesCosted": "Sales costed",

  "dashboard.salesCostedCount": "{complete} of {total}",

  "dashboard.incompleteCostSales": "Missing/incomplete cost",

  "dashboard.viewProfitability": "View profitability",


  "dashboard.branchRanking": "Branch comparison",

  "dashboard.branchRankingEmpty": "No branch sales in this period.",

  "dashboard.branchRankingHint": "Switch scope to All branches to compare performance.",

  "dashboard.repayments": "Repayments",

  "dashboard.section.operations": "Operations",

  "dashboard.salesTrendEmpty": "No sales activity yet",

  "dashboard.salesTrendEmptyDetail": "Sales will appear here as transactions are completed.",

  "dashboard.noSalesYet": "No sales yet in this period",

  "dashboard.paymentMixEmpty": "No payment activity for this period.",

  "dashboard.utangClear": "No outstanding Utang",

  "dashboard.utangClearDetail": "Customer balances are clear for this organization.",

  "dashboard.inventoryClear": "Inventory looks good",

  "dashboard.inventoryClearDetail": "No low-stock or expiry issues right now.",

  "dashboard.compareBranches": "Compare branches",

  "dashboard.vsPriorShort": "vs previous period",

  "dashboard.totalSales": "Total sales",

  "dashboard.scope.filterNote":

    "Branch filter applies to Branch performance metrics only. Organization overview metrics always include all branches.",

  "dashboard.scope.periodOrgNote":

    "These metrics include all branches and are not affected by the branch filter.",

  "dashboard.paymentBreakdown": "Payment breakdown",

  "dashboard.paymentsReceived": "Payments received",

  "dashboard.pctUnavailable": "change % n/a",

  "dashboard.periodTitle": "Selected period",

  "dashboard.refresh": "Refresh",

  "dashboard.salesByDay": "Sales by day",

  "dashboard.salesByDayEmpty": "No daily sales in this period.",

  "dashboard.title": "Dashboard",

  "dashboard.todayCash": "Today's cash",

  "dashboard.todayOverview": "Today (business date)",

  "dashboard.todaySales": "Today's sales",

  "dashboard.todayUtang": "Today's utang",

  "dashboard.transactions": "txns",

  "dashboard.utangOutstanding": "Utang outstanding",

  "dashboard.utangSales": "Utang",

  "dashboard.voidedSales": "Voided sales",

  "dashboard.vsPriorPeriod": "vs {from} ? {to}",

  "density.balance": "Balanse",

  "density.comfort": "Komportable",
  "appearance.primary.label": "Primary color",
  "appearance.primary.green": "Green",
  "appearance.primary.teal": "Teal",
  "appearance.primary.cyan": "Cyan",
  "appearance.primary.blue": "Blue",
  "appearance.primary.indigo": "Indigo",
  "appearance.primary.violet": "Violet",
  "appearance.primary.fuchsia": "Fuchsia",
  "appearance.primary.rose": "Rose",
  "appearance.primary.orange": "Orange",
  "appearance.canvas.label": "Theme and background",
  "appearance.themeColor.label": "Theme",
  "appearance.background.menu": "Background",
  "appearance.background.label": "Background color",
  "appearance.background.theme": "Theme",
  "appearance.background.blue": "Blue",
  "appearance.background.violet": "Violet",
  "appearance.background.teal": "Teal",
  "appearance.background.rose": "Rose",
  "appearance.background.sand": "Sand",
  "appearance.background.slate": "Slate",
  "appearance.primary.amber": "Amber",
  "appearance.controlShape.label": "Control shape",
  "appearance.controlShape.standard": "Standard",
  "appearance.controlShape.soft": "Soft",
  "appearance.controlShape.pill": "Pill",
  "appearance.tabStyle.label": "Tabs",
  "appearance.tabStyle.underline": "Underline",
  "appearance.tabStyle.tabs": "Tabs",
  "appearance.motion.label": "Animations",
  "appearance.motion.system": "System",
  "appearance.motion.reduced": "Reduced",
  "appearance.motion.hint": "Controls interface transitions and decorative motion.",
  "navigationMode.label": "Sidebar",
  "navigationMode.standard": "Standard",
  "navigationMode.compact": "Compact",
  "navigationMode.hidden": "Hidden",
  "navigationMode.reveal": "Reveal",
  "navigationMode.helper": "Standard shows icons and labels. Compact is a permanent icon rail. Hidden removes the desktop sidebar. Reveal expands on hover or focus.",
  "navigationMode.helperStandard": "Icons and labels.",
  "navigationMode.helperCompact": "Permanent icon rail.",
  "navigationMode.helperHidden": "Desktop sidebar fully hidden.",
  "navigationMode.helperReveal": "Icon rail that expands on hover or focus.",
  "navigationMode.cycleToCompact": "Show sidebar icons only",
  "navigationMode.cycleToHidden": "Hide sidebar",
  "navigationMode.cycleToStandard": "Show full sidebar",
  "shell.collapseSidebar": "I-collapse ang sidebar",
  "shell.expandSidebar": "I-expand ang sidebar",
  "shell.collapseAllNavGroups": "I-collapse tanan",
  "shell.expandAllNavGroups": "I-expand tanan",

  "density.compact": "Compact / hugot",

  "density.label": "Densidad",

  "devices.actionError": "Adunay sayop sa device action.",

  "devices.appVersion": "Bersyon sa app",

  "devices.backDevices": "Back to authorized devices",

  "devices.backOrg": "Balik sa organization",

  "devices.branchFallback": "Gipili nga sanga",

  "devices.branchLabel": "Branch",

  "devices.branchLocked": "Branch: {branch}",

  "devices.branchPlaceholder": "Pagpili og branch?",

  "devices.branchRequired": "Choose a branch for this device.",

  "devices.cancel": "Kanselahon",

  "devices.capacity.activeOfAllowed": "{used} sa {allowed} ang aktibo",

  "devices.capacity.available": "{available} ang nabatonan",

  "devices.capacity.limitReached": "Naabot na ang utlanan sa device",

  "devices.capacity.limitReachedDetail": "Walay nabatonang slot sa device. I-revoke ang wala magamit nga device o usba ang plano/settings.",

  "devices.capacityLoadError": "Dili ma-load ang kapasidad sa device.",

  "devices.closeSheet": "Sirad-i",

  "devices.codePlaceholder": "I-paste ang code dinhi",

  "devices.copied": "Nakopya na",

  "devices.copyFailed": "Dili makopya ang installation id.",

  "devices.copyInstallationId": "Kopyaha ang id",

  "devices.creatingCode": "Gihimo ang code?",

  "devices.currentDevice.activeDetail": "This browser is registered for {branch}.",

  "devices.currentDevice.activeTitle": "This browser is registered",

  "devices.currentDevice.registerAgain": "Register this browser",

  "devices.currentDevice.revokedDetail": "This browser registration was revoked. You can still sell on the web while device checks are paused, or register again when ready.",

  "devices.currentDevice.revokedTitle": "This browser was revoked",

  "devices.currentDevice.unregisteredDetailOptional": "Dili magparehistro niini nga browser ang website. Puydi gihapon magbaligya dinhi.",

  "devices.currentDevice.unregisteredTitle": "This browser is not registered",

  "devices.defaultBrowserName": "Browser POS",

  "devices.deniedDetail": "Only organization owners and administrators can manage authorized devices.",

  "devices.deviceNameLabel": "Ngalan sa device",

  "devices.empty": "Wala pay naka-register nga device. Dili magparehistro og device ang website.",

  "devices.emptyOptionalDetail": "Ang mga phone ug tablet magparehistro gikan sa Android ug iOS app.",

  "devices.enforcementPausedHint": "Naka-off ang rehistrasyon sa device sa website. Moabli ra kini sa Android ug iOS app.",

  "devices.identityUnavailable": "Dili makatipig kini nga browser og durable installation id. I-enable ang storage ug sulayi pag-usab.",

  "devices.installationIdDetails": "Teknikal nga installation id",

  "devices.installationIdLabel": "Installation ID",

  "devices.lastUsed": "Katapusang gigamit",

  "devices.listLede": "Optional list of phones, tablets, or browsers marked for this organization. Separate from cash registers used for shifts.",

  "devices.listTitle": "Authorized devices",

  "devices.loadError": "Could not load authorized devices.",

  "devices.manageDevices": "Dumala ang mga device",

  "devices.modelLabel": "Modelo",

  "devices.noOrganization": "I-bind una ang organization workspace.",

  "devices.platformLabel": "Plataporma",

  "devices.registerBrowser": "Register this browser",

  "devices.registerError": "Could not register this browser.",

  "devices.registerHint": "Signing in does not use a device slot. Explicit registration does ? and it stays on this browser across tabs and reloads.",

  "devices.registerLede": "Optional. Register this browser for device capacity and testing. The web POS can sell without registration while device checks are paused.",

  "devices.registerThisDevice": "Register this browser",

  "devices.registerTitle": "Register this browser",

  "devices.registeredOn": "Narehistro",

  "devices.registering": "Gina-register?",

  "devices.remove.warning": "Dili na tugotan kini nga device nga mobaligya sa POS ug dili na kini mogamit og usa sa imong active device slots.",

  "devices.remove.warningCurrentDevice": "Kini ang device nga imong gigamit karon. Kung kuhaon, dili ka makabaligya dinhi hangtod irehistro nimo pag-usab.",

  "devices.remove.warningCurrentDeviceOptional": "This is the browser you are currently using. Removing it frees a device slot. On the web version you can keep selling without registering again while device checks are paused.",

  "devices.removeConfirm": "Kuhaa ang device",

  "devices.removeDevice": "Kuhaa ang device",

  "devices.removeTitle": "Kuhaa kini nga device?",

  "devices.removing": "Ginakuha?",

  "devices.revoke": "I-revoke",

  "devices.revoke.consumed": "Nagamit na kana nga kumpirmasyon. Isulod pag-usab ang imong password.",

  "devices.revoke.credentialCheckFailed": "Dili masusi ang imong account sa dili pa mobawi. Sulayi pag-usab karon dayon.",

  "devices.revoke.expired": "Nag-expire ang kumpirmasyon. Isulod pag-usab ang imong password.",

  "devices.revoke.hidePassword": "Itago ang password",

  "devices.revoke.invalidScope": "Wala mohaum sa device kini nga kumpirmasyon. Sulayi pag-usab.",

  "devices.revoke.noPassword": "Wala pay password ang imong account, mao nga dili makumpirma dinhi kini nga aksyon. Pahumana sa platform administrator ang setup sa imong account.",

  "devices.revoke.notAllowed": "Wala ka gitugotan sa pagbawi niini nga device.",

  "devices.revoke.passwordHint": "Kumpirmaha nga ikaw gyud kini. Ang imong password wala gitipigan niini nga device.",

  "devices.revoke.passwordLabel": "Imong kasamtangang password",

  "devices.revoke.passwordRequired": "Isulod ang imong kasamtangang password aron makapadayon.",

  "devices.revoke.reasonHint": "Labing menos 8 ka karakter. Marekord kini sa audit trail.",

  "devices.revoke.reasonTooShort": "Pagbutang ug labing menos 8 ka karakter nga rason sa pagbawi.",

  "devices.revoke.showPassword": "Ipakita ang password",

  "devices.revoke.successCurrentDevice": "Gibawi kini nga browser. Irehistro pag-usab kon andam ka na nga mobaligya dinhi.",

  "devices.revoke.unavailable": "Dili makumpirma ang imong password karon. Sulayi pag-usab karon dayon.",

  "devices.revoke.warning": "Kon mabawi, dili na makabaligya kini nga device. Kinahanglan kining irehistro pag-usab sa staff.",

  "devices.revoke.warningCurrentDevice": "Kini ang browser nga imong gigamit karon. Kon mabawi, dihadiha ma-block ang pagbaligya dinhi ug kinahanglan nimo kining irehistro pag-usab.",

  "devices.revoke.wrongPassword": "Wala mohaum ang password. Sulayi pag-usab.",

  "devices.revokeConfirm": "Kumpirmaha ang revoke",

  "devices.revokeError": "Dili ma-revoke ang device. Basin kinahanglan og dugang verification.",

  "devices.revokeReasonLabel": "Rason",

  "devices.revokeReasonRequired": "Butangi og rason aron i-revoke kini nga device.",

  "devices.revokeTitle": "I-revoke ang POS device",

  "devices.revokedOn": "Gibawi",

  "devices.revoking": "Gina-revoke?",

  "devices.status.active": "Aktibo",

  "devices.status.revoked": "Gibawi",

  "devices.statusLabel": "Status",

  "devices.technicalDetails": "Teknikal nga detalye",

  "devices.thisBrowserTitle": "This browser",

  "devices.thisDevice": "Kini nga device",

  "diagnostics.copied": "Nakopya na",

  "diagnostics.copy": "Kopyaha ang detalye sa sayop",

  "diagnostics.copyFailed": "Napakyas ang pagkopya ??? pilia ang text sa ubos",

  "diagnostics.copyFallbackHint": "Pilia tanan ug kopyaha mano-mano",

  "diagnostics.copyableReport": "Report sa error nga makopya",

  "diagnostics.dismiss": "Isira",

  "diagnostics.globalHint": "Kopyaha ang report sa ubos ug i-paste sa support o troubleshooting chat.",

  "diagnostics.globalTitle": "Adunay nahitabo nga sayop",

  "diagnostics.loadFailedTitle": "Adunay nahitabo nga sayop samtang gina-load ang imong workspace.",

  "diagnostics.reload": "I-reload",

  "diagnostics.technicalDetails": "Teknikal nga detalye",

  "empty.detail": "Moabot ang product screens sa sunod nga awtorisadong package.",

  "empty.title": "Wala pa diri",

  "error.body": "Adunay sayop. Sulayi pag-usab.",

  "error.detail": "I-reload ang page. Walay business data nga gitipigan niining foundation.",

  "exitsTable.exportCsv": "Export CSV",
  "exitsTable.exportExcel": "Export Excel",
  "exitsTable.exportPdf": "Export PDF",
  "exitsTable.exportPrintMenu": "Export & Print",
  "exitsTable.outputFailed": "Could not generate table output.",
  "exitsTable.print": "Print",
  "exitsTable.selectedLinesTotal": "Selected lines total",
  "uiStandards.buttonShapesTitle": "Button shapes",
  "uiStandards.buttonShapesLede": "Same action in standard, soft, and pill shapes for side-by-side comparison. Round is reserved for icon-only circles.",
  "uiStandards.buttonStatesHint": "Elevated samples lift on hover and settle when pressed. Loading is a disabled demo only.",
  "uiStandards.buttonStatesTitle": "Button states",
  "uiStandards.buttonIconOnlyTitle": "Icon only",
  "uiStandards.buttonIconOnlyLede": "Square and round icon controls with aria-label. Shape matrix for visual approval.",
  "uiStandards.buttonMotionTitle": "Button motion",
  "uiStandards.buttonMotionLede": "Subtle press, elevated lift, and contextual icon motion. Prefer feeling the interaction over noticing the animation. Reduced-motion friendly.",
  "uiStandards.cancelIconPilotNote": "Locked Cancel icons: CircleX ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Cancel / dismiss. CornerUpLeft ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Cancel and return / abandon edit. X ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Close-only (also shown as minimal Cancel candidate for comparison). ArrowLeft ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Back/navigation.",
  "uiStandards.collapseAll": "Collapse all",
  "uiStandards.expandAll": "Expand all",
  "uiStandards.resetLayout": "Reset layout",
  "uiStandards.tableDemoLede": "Approved ExitsTable reference with search, filter, sort, multi-select, output icons, pagination, Actions, and field-menu inline editing.",
  "uiStandards.tableSimpleTitle": "Simple table",
  "uiStandards.tableSimpleLede": "No search — sticky header, body scroll, pagination, and a sort preview where you choose which columns are sortable. Filter, multi-select, output, Actions, and inline edit stay OFF.",
  "uiStandards.buttonTreatmentsTitle": "Button treatments",
  "uiStandards.buttonTreatmentsLede": "Flat, elevated, and same-family gradient on PRIMARY (and DANGER STRONG separately). Gradient is not for every intent.",
  "uiStandards.buttonCheatTitle": "Cursor shorthand",
  "uiStandards.buttonPilotBadge": "BUTTON STANDARD — APPROVED / LOCKED",
  "uiStandards.buttonPilotLede": "Diamond Full sample is the locked ExItS Button standard. All 8 severities locked (Primary · Secondary · Success · Info · Warn · Help · Danger · Contrast). Shared Button; Help/Contrast are first-class intents. See Docs/UI/exits-button-standard.md.",
  "uiStandards.buttonPilotTitle": "Button samples",
  "uiStandards.messagePilotBadge": "MESSAGE STANDARD — APPROVED / LOCKED",
  "uiStandards.messagePilotLede": "Diamond Full sample is the locked ExItS Message standard (includes Secondary · Contrast in the severity row). Product uses Notice + useExitsToast. See Docs/UI/exits-message-standard.md.",
  "uiStandards.messagePilotTitle": "Message samples",
  "uiStandards.description": "Visual reference for shared Pinoy Business POS interface patterns and Cursor shorthand.",
  "uiStandards.prefsHint": "Use Settings to test theme and density.",
  "uiStandards.copyCommandsHint": "Visual standards are paired with copyable Cursor commands. Choose the approved sample, copy its command, and paste it into Cursor.",
  "uiStandards.sections": "UI standards sections",
  "uiStandards.tabButtons": "Buttons",
  "uiStandards.tabChips": "Chips",
  "uiStandards.tabTabs": "Tabs",
  "uiStandards.tabModuleSubnav": "Module Subnav",
  "uiStandards.tabActionChips": "Mga Action Chip",
  "uiStandards.tabCards": "Cards",
  "uiStandards.tabsPilotBadge": "TABS STANDARD ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ APPROVED / LOCKED",
  "uiStandards.tabsPilotLede": "Canonical ExItS Tabs (ExitsTabs). Seven variants, CountBadge counts, keyboard/ARIA, theme and density from Preferences. APPROVED / LOCKED ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Docs/UI/exits-tabs-standard.md.",
  "uiStandards.tabsVariantsTitle": "Tab variants",
  "uiStandards.tabsCountsTitle": "Tabs with counts",
  "uiStandards.tabsIconsTitle": "Icons",
  "uiStandards.tabsIconOptionsTitle": "Tab icon options",
  "uiStandards.tabsPillBarTitle": "Pill bar",
  "uiStandards.tabsStatesTitle": "States",
  "uiStandards.tabsMobileTitle": "Mobile / overflow",
  "uiStandards.tabsRealWorldTitle": "Real-world examples",
  "uiStandards.tabsCheatTitle": "Cursor shorthand",
  "uiStandards.tabsCheatLede": "Locked vocabulary for Cursor tasks. APPROVED / LOCKED.",
  "uiStandards.moduleSubnavPilotBadge": "MODULE SUBNAV ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ PILOT / CANDIDATE",
  "uiStandards.moduleSubnavPilotLede": "Canonical ExItS Module Subnav (route destinations inside one module ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ not Tabs). Variants, icons, counts, Pill Bar treatments. Theme and density from Preferences. PILOT / CANDIDATE ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Docs/UI/exits-module-subnav-standard.md.",
  "uiStandards.moduleSubnavComparisonTitle": "Variant comparison",
  "uiStandards.moduleSubnavIconsTitle": "Icons",
  "uiStandards.moduleSubnavCountsTitle": "Counts",
  "uiStandards.moduleSubnavPillBarTitle": "Pill bar",
  "uiStandards.moduleSubnavRealWorldTitle": "Real-world examples",
  "uiStandards.moduleSubnavCheatTitle": "Cursor shorthand",
  "uiStandards.moduleSubnavCheatLede": "Pilot vocabulary for Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.actionChipsPilotBadge": "ACTION CHIP ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ PILOT / CANDIDATE (Cebuano)",
  "uiStandards.actionChipsPilotLede": "ExItS Action Chip pilot (ExitsChipBar variant=actions + ActionChipBar). Light actions ug navigation shortcuts ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ dili Tabs, Filters, Module Subnav, o Buttons. Theme ug density gikan sa Preferences. PILOT / CANDIDATE ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Docs/UI/exits-action-chip-standard.md.",
  "uiStandards.actionChipsOverviewTitle": "Semantic overview (Ceb)",
  "uiStandards.actionChipsOverviewLede": "Action vs navigation action vs filter vs button ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ parehas og label, lain og trabaho.",
  "uiStandards.actionChipsVariantsTitle": "Visual variants (Ceb)",
  "uiStandards.actionChipsVariantsLede": "Soft, outline, ghost, primary treatments, elevated, ug special-use gradient. Parehas og label para comparison.",
  "uiStandards.actionChipsShapesTitle": "Mga porma",
  "uiStandards.actionChipsShapesLede": "Pill, soft, ug square ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ reuse sa locked Chip shape language nga may action touch targets.",
  "uiStandards.actionChipsContentTitle": "Content ug states",
  "uiStandards.actionChipsContentLede": "Text, icons, counts, primary emphasis, disabled, ug loading.",
  "uiStandards.actionChipsGroupsTitle": "Action Chip groups (Ceb)",
  "uiStandards.actionChipsGroupsLede": "Inline, wrap, scroll, responsive auto, grid, primary-first, sectioned, overflow, ug mixed button compositions. Tanang pattern naay mobile.",
  "uiStandards.actionChipsRealWorldTitle": "Real-world examples (Ceb)",
  "uiStandards.actionChipsRealWorldLede": "Static Inventory, Purchasing, Stock Count, Returns, ug Staff shortcuts para visual comparison. Walay APIs.",
  "uiStandards.actionChipsCheatTitle": "Cursor shorthand (Ceb)",
  "uiStandards.actionChipsCheatLede": "Pilot vocabulary para sa Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.cardsPilotBadge": "CARD STANDARD ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ APPROVED / LOCKED",
  "uiStandards.cardsPilotLede": "Canonical ExItS Card foundation. Treatments, KPI/entity/product patterns, selectable ug status accents, motion. Theme ug density gikan sa Preferences. APPROVED / LOCKED ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Docs/UI/exits-card-standard.md.",
  "uiStandards.cardsTreatmentsTitle": "Card treatments",
  "uiStandards.cardsBasicTitle": "Basic / content cards",
  "uiStandards.cardsKpiTitle": "KPI / Stat",
  "uiStandards.cardsActionTitle": "Action cards",
  "uiStandards.cardsEntityTitle": "Entity cards",
  "uiStandards.cardsProductTitle": "Product / media cards",
  "uiStandards.cardsSelectableTitle": "Selectable cards",
  "uiStandards.cardsStatusTitle": "Status / accent cards",
  "uiStandards.cardsCompactTitle": "Compact cards",
  "uiStandards.cardsStatesTitle": "States",
  "uiStandards.cardsMotionTitle": "Card motion",
  "uiStandards.cardsFeaturedEffectsTitle": "Featured card effects",
  "uiStandards.cardsRealWorldTitle": "Real-world examples",
  "uiStandards.cardsCheatTitle": "Cursor shorthand",
  "uiStandards.cardsCheatLede": "Locked vocabulary para sa Cursor tasks. APPROVED / LOCKED ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ Docs/UI/exits-card-standard.md.",
  "uiStandards.chipPilotBadge": "CHIP STANDARD ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ APPROVED / LOCKED",
  "uiStandards.chipPilotLede": "Approved ExItS chip language. Soft semantic surfaces, density from Preferences, primary via --exits-primary. See Docs/UI/exits-chip-standard.md.",
  "uiStandards.chipStatusTitle": "Status chips",
  "uiStandards.chipShapesTitle": "Chip shapes",
  "uiStandards.chipCompactTagsTitle": "Compact tags",
  "uiStandards.chipStatusIconsTitle": "Status icon options",
  "uiStandards.chipFilterTitle": "Filter chips",
  "uiStandards.chipFilterModesTitle": "Single vs multi",
  "uiStandards.chipTagsTitle": "Tag chips",
  "uiStandards.chipRemovableTitle": "Removable chips",
  "uiStandards.chipCountTitle": "Count chips",
  "uiStandards.chipCountBadgeTitle": "Count badges",
  "uiStandards.chipRealWorldTitle": "Real-world examples",
  "uiStandards.chipCheatTitle": "Cursor shorthand",
  "uiStandards.chipCheatLede": "Locked vocabulary for Cursor tasks. APPROVED / LOCKED.",
  "uiStandards.tabTables": "Tables",
  "uiStandards.viewClassic": "Classic",
  "uiStandards.viewSimple": "Simple",
  "uiStandards.viewSimpleV2": "Simple V2",
  "uiStandards.viewSwitcherAria": "UI Standards view",
  "uiStandards.simpleLede": "Choose a visual pattern, then copy its Cursor command.",
  "uiStandards.simpleV2Lede": "Copy the Cursor command, then use the visual row below it.",
  "uiStandards.simpleLedeSecondary": "Detailed rules remain available in Classic.",
  "uiStandards.simpleSectionsAria": "Simple catalog sections",
  "uiStandards.tabBadges": "Badges",
  "uiStandards.tabFilters": "Filters",
  "uiStandards.simpleModuleSubnavNote": "Related route/page navigation.",
  "uiStandards.simpleFiltersNote": "Changes the current dataset/view; does not navigate to another page.",
  "uiStandards.tableCheatLede": "Use these terms in Cursor tasks. Explicit ON/OFF overrides FULL TABLE defaults. ACTIONS and INLINE EDIT are optional.",
  "uiStandards.tablesExtensionPilotBadge": "TABLE STANDARD ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ APPROVED / LOCKED",
  "uiStandards.tablesAlignmentTitle": "Table alignment",
  "uiStandards.tablesActionsTitle": "Table actions",
  "uiStandards.tablesInlineRowEditTitle": "Inline row edit",
  "uiStandards.tablesInlineCellEditTitle": "Inline cell edit",
  "uiStandards.tablesValidationTitle": "Validation / saving",
  "uiStandards.tablesStickyActionsTitle": "Sticky actions",
  "uiStandards.tablesMobileEditTitle": "Mobile edit",
  "uiStandards.tableCheatTitle": "Cursor shorthand",
  "uiStandards.title": "ExItS UI Standards",
  "uiStandards.topbar": "UI Standards",
  "uiStandards.designStudio": "Design Studio",
  "exitsTable.clearSelection": "Clear selection",
  "exitsTable.filter": "Filter",
  "exitsTable.filterAll": "All items",
  "exitsTable.filterHasSku": "Has SKU",
  "exitsTable.filterNoSku": "No SKU",
  "exitsTable.next": "Next",
  "exitsTable.previous": "Previous",
  "exitsTable.range": "{from}ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€œ{to} of {total}",
  "exitsTable.rowsPerPage": "Rows per page",
  "exitsTable.searchProducts": "Search products",
  "exitsTable.selectAll": "Select all visible rows",
  "exitsTable.selectRow": "Select row",
  "exitsTable.selectedCount": "{count} selected",
  "error.title": "Adunay nahitabo nga sayop",

  "experience.chooserLabel": "Owner experience",

  "experience.current": "Karon",

  "experience.deniedDetail": "Walay authority ang imong account niining screen. Wala mausab ang security role.",

  "experience.deniedTitle": "Dili available ang experience",

  "experience.manageBusiness": "Manage business",

  "experience.operations": "Operations",

  "workspace.locations": "Locations",

  "workspace.locationsWithCount": "Locations ({count})",

  "workspace.locationCountOne": "1 location",

  "workspace.locationCountMany": "{count} locations",

  "workspace.locationTypeBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "experience.warehouseOperations": "Warehouse operations",

  "experience.securityRole": "Security role",

  "experience.startSelling": "Sugdi ang pagbaligya",

  "foundation.lede": "Pundasyon sa React client",

  "foundation.next": "Online-first ang static PWA shell. Dili pa available ang pagbaligya og offline.",

  "foundation.scope": "Kini ang candidate sa umaabot nga Mobile Client. Walay authentication, workspace, pagbaligya, o offline finance niining package.",

  "foundation.title": "Pinoy Business POS",

  "home.badge": "Andam",

  "home.body": "Active ang browser session ug workspace binding. Available ang catalog, session cart, ug online cash checkout.",

  "home.emptyDetail": "Mga POS operations moabli gikan niining workspace shell.",

  "home.emptyTitle": "Padayon dinhi",

  "home.lede": "Magpadayon ang foundation human sa browser session ug workspace binding.",

  "home.scope": "Ang online checkout mosuporta og Cash, GCash, ug Utang; available ang void sa managers.",

  "home.title": "Andam na ang workspace",

  "inventory.adjustIn": "Dugangi (In)",

  "inventory.adjustOut": "Pakunhuri (Out)",

  "inventory.adjustQuantity": "Quantity",

  "inventory.applyAdjustment": "I-apply ang adjustment",

  "inventory.applyDecrease": "I-apply ang decrease",

  "inventory.applyIncrease": "I-apply ang increase",

  "inventory.backList": "Balik sa inventory",

  "inventory.backOps": "Balik sa operations",

  "inventory.customFrom": "Gikan",

  "inventory.customRangeInvalid": "Pilia ang sakto nga From ug To date.",

  "inventory.customTo": "Hangtud",

  "inventory.detailLede": "I-enable ang tracking, ablihi ang stock, i-adjust, ug tan-awa ang movements.",

  "inventory.direction": "Direksyon sa adjustment",

  "inventory.disable": "I-disable ang tracking (kinahanglan zero on hand)",

  "inventory.empty": "Walay products",

  "inventory.emptyDetail": "Pagdugang una ug products, dayon i-track ang stock dinhi.",

  "inventory.emptyAddProduct": "Pagdugang sa unang product",

  "inventory.enable": "I-enable ang tracking",

  "inventory.expirationDate": "Expiration date",

  "inventory.expirationDateRequired": "Gikinahanglan ang expiration date niining stock change.",

  "inventory.expirationEmpty": "Walay lots niining window",

  "inventory.expirationEmptyDetail": "Sulayi ang laing window o search, o susiha ang product inventory detail.",

  "inventory.expirationLede":

    "Tan-awa ang expired ug near-expiry lots. I-write off ang expired stock ngadto sa Waste / Loss kung naconfirm ang physical quantity.",

  "inventory.viewProduct": "Tan-awa",

  "inventory.writeOffExpired": "I-write off",

  "inventory.expirationTitle": "Mo-expire nga stock",

  "inventory.expiredQty": "Nag-expire",

  "inventory.expiryCountExpired": "Expired lots: {count}",

  "inventory.expiryCountNear": "Near expiry lots: {count}",

  "inventory.expiryCounts": "Expired lots: {expired} ÃƒÆ’Ã‚â€šÃƒâ€šÃ‚Â· Near expiry lots: {near}",

  "inventory.expiryWindow": "Ipakita ang window",

  "inventory.filterAll": "Tanan",

  "inventory.filterTracked": "Tracked",

  "inventory.filterUntracked": "Not tracked",

  "inventory.lede": "Naka-off by default ang tracking. Ang untracked dili pasabot nga out of stock.",

  "inventory.manageScopeHint": "Inventory management includes stock use, waste / write-off, production, stock counts, transfers, and adjustments.",

  "inventory.viewOnlyHint": "View only. Recording stock use, waste, production, counts, transfers, and adjustments needs inventory management.",

  "inventory.loadMore": "Karga pa",

  "inventory.loadingMore": "Nagkarga pa?",

  "inventory.lotNumberOptional": "Lot number (opsyonal)",

  "inventory.lotRequired": "Pagpili og lot para niining pagkunhod.",

  "inventory.lots": "Lots",

  "inventory.lotsEmpty": "Wala pay lots nga naay stock.",

  "inventory.lowStock": "Low stock",
  "lowStockSettings.title": "Low stock settings",
  "lowStockSettings.branchLabel": "Branch: {branch}",
  "lowStockSettings.branchDefault": "Branch default",
  "lowStockSettings.editDefault": "Edit default",
  "lowStockSettings.defaultSaved": "Branch default saved.",
  "lowStockSettings.rowSaved": "Low stock setting saved.",
  "lowStockSettings.bulkDone": "Updated {ok}, skipped {skip}, failed {fail}.",
  "lowStockSettings.search": "Search product / SKU / barcode",
  "lowStockSettings.searchLabel": "Search",
  "lowStockSettings.category": "Category",
  "lowStockSettings.allCategories": "All categories",
  "lowStockSettings.stockStatus": "Stock status",
  "lowStockSettings.monitoring": "Monitoring",
  "lowStockSettings.filterAll": "All",
  "lowStockSettings.inStock": "In stock",
  "lowStockSettings.lowStock": "Low stock",
  "lowStockSettings.outOfStock": "Out of stock",
  "lowStockSettings.monitoringBranchDefault": "Branch default",
  "lowStockSettings.monitoringCustom": "Custom",
  "lowStockSettings.monitoringNotMonitored": "Not monitored",
  "lowStockSettings.selectedCount": "{count} products selected",
  "lowStockSettings.setLowStockLevel": "Set low-stock level",
  "lowStockSettings.useBranchDefault": "Use branch default",
  "lowStockSettings.dontMonitor": "Don't monitor",
  "lowStockSettings.pageSelected": "{count} products on this page selected.",
  "lowStockSettings.selectAllFiltered": "Select all {count} products matching these filters",
  "lowStockSettings.allFilteredSelected": "All {count} products matching these filters selected.",
  "lowStockSettings.selectPage": "Select page",
  "lowStockSettings.product": "Product",
  "lowStockSettings.skuBarcode": "SKU / Barcode",
  "lowStockSettings.onHand": "On hand",
  "lowStockSettings.lowStockAt": "Low stock at",
  "lowStockSettings.reorderQty": "Reorder qty",
  "lowStockSettings.reorderQtyOptional": "Optional reorder quantity",
  "lowStockSettings.lowStockWhen": "Low stock when quantity reaches",
  "lowStockSettings.status": "Status",
  "lowStockSettings.actions": "Actions",
  "lowStockSettings.empty": "No tracked products",
  "lowStockSettings.emptyDetail": "Try a different search or filter.",
  "lowStockSettings.applyToCount": "Apply to {count} products",
  "lowStockSettings.customThreshold": "Custom threshold",
  "lowStockSettings.open": "Low stock settings",
  "lowStockSettings.cancel": "Cancel",
  "lowStockSettings.save": "Save",
  "lowStockSettings.edit": "Edit",
  "lowStockSettings.previous": "Previous",
  "lowStockSettings.next": "Next",

  "inventory.movements": "Kasaysayan sa movement",

  "inventory.movementCol.when": "Kanus-a/Kinsa",

  "inventory.movementCol.qty": "Qty",

  "inventory.movementCol.type": "Klase",

  "inventory.movementCol.batch": "Expiry / Lot",

  "inventory.nearExpiryQty": "Hapit mo-expire",

  "inventory.notFound": "Wala makita ang inventory account.",

  "inventory.notTracked": "Wala i-track",

  "inventory.onHand": "Naay stock",

  "inventory.reserved": "Reserved",
  "inventory.committed": "Committed",

  "inventory.available": "Available",

  "inventory.availableQty": "{qty} {uom} available",

  "inventory.reservedBadge": "{qty} reserved",
  "inventory.expiredBadge": "{qty} expired",
  "inventory.saleBlockedBadge": "{qty} expiry blocked",
  "inventory.physicalOnHand": "Physical on hand",
  "inventory.saleBlocked": "Expiry blocked",
  "inventory.returnsPendingBadge": "{qty} returns pending",
  "inventory.availableLabel": "available",
  "inventory.expirySalePolicy.title": "Expiry sale policy",
  "inventory.expirySalePolicy.lede":
    "Stop selling expiry-tracked stock a set number of days before the expiration date. Physical stock remains on hand until written off.",
  "inventory.expirySalePolicy.orgDefaultDays": "Organization default (days before expiry)",
  "inventory.expirySalePolicy.orgHelp":
    "0 means sell until the expiry date itself. Higher values block sale earlier. This is inventory sale eligibility, not purchase-order return policy.",
  "inventory.expirySalePolicy.save": "Save expiry sale policy",
  "inventory.expirySalePolicy.saved": "Expiry sale policy saved.",
  "inventory.expirySalePolicy.branchTitle": "Branch expiry sale policy",
  "inventory.expirySalePolicy.branchLede":
    "Override the organization stop-selling rule for this workspace branch only.",
  "inventory.expirySalePolicy.branchHelp":
    "Use organization policy unless this branch needs a stricter or looser stop-selling window.",
  "inventory.expirySalePolicy.branchOverride": "Branch override",
  "inventory.expirySalePolicy.modeUseOrganization": "Use organization policy",
  "inventory.expirySalePolicy.modeCustomBranch": "Custom days for this branch",
  "inventory.expirySalePolicy.branchDays": "Branch stop-selling days",
  "inventory.expirySalePolicy.effectiveDays": "Effective days",
  "inventory.expirySalePolicy.effectiveSource": "Effective source",
  "inventory.expirySalePolicy.orgCategoryDays": "Organization category days",
  "inventory.expirySalePolicy.branchDefaultDays": "Branch default days",
  "inventory.expirySalePolicy.sourceOrganizationDefault": "Organization default",
  "inventory.expirySalePolicy.sourceOrganizationCategory": "Organization category",
  "inventory.expirySalePolicy.sourceBranch": "Branch default",
  "inventory.expirySalePolicy.sourceBranchCategory": "Branch category",
  "inventory.expirySaleOverride.title": "Category overrides",
  "inventory.expirySaleOverride.hierarchyHelp":
    "Category rules override the default for products in that category. Use default removes the override.",
  "inventory.expirySaleOverride.search": "Search categories…",
  "inventory.expirySaleOverride.add": "Add override",
  "inventory.expirySaleOverride.addTitle": "Add category expiry sale override",
  "inventory.expirySaleOverride.editTitle": "Edit category expiry sale override",
  "inventory.expirySaleOverride.edit": "Edit",
  "inventory.expirySaleOverride.remove": "Remove override",
  "inventory.expirySaleOverride.emptyTitle": "No category overrides",
  "inventory.expirySaleOverride.emptyDetail":
    "Products use the default stop-selling days until you add a category override.",
  "inventory.expirySaleOverride.noMatch": "No overrides match your search.",
  "inventory.expirySaleOverride.colCategory": "Category",
  "inventory.expirySaleOverride.colDays": "Stop-selling days",
  "inventory.expirySaleOverride.colPolicy": "Policy",
  "inventory.expirySaleOverride.colActions": "Actions",
  "inventory.expirySaleOverride.modeUseDefault": "Use default",
  "inventory.expirySaleOverride.modeCustom": "Custom days",
  "inventory.expirySaleOverride.daysLabel": "Days before expiry",
  "inventory.expirySaleOverride.days": "{n} days",
  "inventory.expirySaleOverride.cancel": "Cancel",
  "inventory.expirySaleOverride.save": "Save",
  "inventory.expirySaleOverride.removeTitle": "Remove category override?",
  "inventory.expirySaleOverride.removeDetail":
    "Remove the stop-selling override for {category}? Products will use the default again.",
  "inventory.expirySaleOverride.removeConfirm": "Remove override",

  "inventory.viewReservations": "Tan-awa ang reservations",
  "inventory.viewStockDetails": "View stock details",
  "inventory.branchMetricOnHand": "on hand",
  "inventory.branchMetricAvailable": "available",
  "inspectionQueue.title": "Returns to inspect",
  "inspectionQueue.description": "Returned damage and exception items waiting for inspection at this branch.",
  "inspectionQueue.loading": "Loading inspection queue...",
  "inspectionQueue.loadFailed": "Could not load inspection queue.",
  "inspectionQueue.loadFailedDetail": "Check your connection and try again.",
  "inspectionQueue.emptyTitle": "Nothing to inspect",
  "inspectionQueue.emptyDescription": "When returned damage or exception stock arrives here, it will show up for inspection.",
  "inspectionQueue.offlineTitle": "Offline",
  "inspectionQueue.offlineDescription": "Connect to the network to load returns awaiting inspection.",
  "inspectionQueue.col.product": "Product",
  "inspectionQueue.col.kind": "Type",
  "inspectionQueue.col.qty": "Qty",
  "inspectionQueue.col.transfer": "Transfer",
  "inspectionQueue.col.sellable": "Recovered sellable",
  "inspectionQueue.col.damaged": "Confirmed damaged",
  "inspectionQueue.col.nonSellable": "Confirmed non-sellable",
  "inspectionQueue.col.status": "Status",
  "inspectionQueue.col.updated": "Updated",
  "inspectionQueue.col.action": "Action",
  "inspectionQueue.confirm": "Confirm inspection",
  "inspectionQueue.cancel": "Cancel",
  "inspectionQueue.inspect": "Inspect",
  "inspectionQueue.helpAllocate": "Choose how to allocate the returned quantity ({qty}). Sellable + damaged must equal the returned qty.",
  "inspectionQueue.allSellable": "All sellable",
  "inspectionQueue.allDamaged": "All damaged",
  "inspectionQueue.allNonSellable": "All non-sellable",
  "inspectionQueue.mustEqualQty": "Sellable + damaged must equal {qty}.",
  "inspectionQueue.inspectInvalidQty": "Choose All sellable, All damaged, or enter quantities that add up to the returned qty.",
  "inspectionQueue.inspectSuccess": "Inspection saved",
  "inspectionQueue.inspectFailed": "Could not save inspection.",
  "inspectionQueue.kind.damage": "Damage",
  "inspectionQueue.kind.exception": "Exception",
  "inspectionQueue.expected": "Expected: {name}",
  "transfer.damageInspect": "Inspect",
  "transfer.damageInspectTitle": "Inspect returned damage",
  "transfer.damageInspectHelp": "Choose how to allocate the returned quantity ({qty}). Sellable + damaged must equal the returned qty.",
  "transfer.damageAllSellable": "All sellable",
  "transfer.damageAllDamaged": "All damaged",
  "transfer.damageMustEqualQty": "Sellable + damaged must equal {qty}.",
  "transfer.damageRecoveredSellable": "Recovered sellable",
  "transfer.damageConfirmedDamaged": "Confirmed damaged",
  "transfer.damageInspectConfirm": "Confirm inspection",
  "transfer.damageInspectInvalidQty": "Choose All sellable, All damaged, or enter quantities that add up to the returned qty.",
  "transfer.damageInspected": "Damage custody inspected",
  "stockStatus.title": "Stock status",
  "stockStatus.lede": "Current on-hand quantities across authorized branches. Snapshot only - not historical as-of.",
  "stockStatus.currentOnly": "Current only (no historical as-of date)",
  "stockStatus.search": "Search products",
  "stockStatus.searchPlaceholder": "Name or SKU",
  "stockStatus.branchFilter": "Branch",
  "stockStatus.categoryFilter": "Category",
  "stockStatus.allCategories": "All categories",
  "stockStatus.scopeCurrentBranch": "Current branch",
  "stockStatus.scopeAllBranches": "All authorized branches",
  "stockStatus.stockStateFilter": "Stock state",
  "stockStatus.stateAll": "All",
  "stockStatus.stateAvailable": "Available",
  "stockStatus.stateLowStock": "Low stock",
  "stockStatus.stateOutOfStock": "Out of stock",
  "stockStatus.stateReserved": "Reserved",
  "stockStatus.stateDamaged": "Damaged",
  "stockStatus.stateInspectionHold": "Inspection hold",
  "stockStatus.statePendingReturn": "Pending return",
  "stockStatus.stateExpired": "Expired",
  "stockStatus.stateSaleBlocked": "Expiry blocked",
  "stockStatus.colProduct": "Product",
  "stockStatus.colCategory": "Category",
  "stockStatus.colBranch": "Branch",
  "stockStatus.colOnHand": "On hand",
  "stockStatus.colSellable": "Sellable",
  "stockStatus.colReserved": "Reserved",
  "stockStatus.colCommittedToBranchRequests": "Committed",
  "stockStatus.colCommittedToBranchRequestsTitle": "Committed to branch requests",
  "stockStatus.colAvailable": "Available",
  "stockStatus.colDamaged": "Damaged",
  "stockStatus.colHold": "Review",
  "stockStatus.colPendingReturn": "Pending return",
  "stockStatus.colExpired": "Expired",
  "stockStatus.colSaleBlocked": "Expiry blocked",
  "stockStatus.colIncoming": "Incoming",
  "stockStatus.colInTransitOut": "Transit out",
  "stockStatus.colProductHint": "Product for this stock row.",
  "stockStatus.colCategoryHint": "Catalog category of the product.",
  "stockStatus.colBranchHint": "Branch where this stock is held.",
  "stockStatus.colOnHandHint": "Physical quantity currently at this branch.",
  "stockStatus.colSellableHint": "Quantity eligible to sell after expiry and policy rules.",
  "stockStatus.colReservedHint": "Held for sales and customer orders � not free to sell again.",
  "stockStatus.colCommittedHint": "Committed to approved branch stock requests still remaining to dispatch.",
  "stockStatus.colAvailableHint": "Free to sell or allocate after reserved, committed, and non-sellable quantities.",
  "stockStatus.colDamagedHint": "Damaged quantity set aside from sellable stock.",
  "stockStatus.colHoldHint": "Quantity awaiting return inspection or review at this branch.",
  "stockStatus.colPendingReturnHint": "Return quantity in progress back to the source branch.",
  "stockStatus.colExpiredHint": "Past expiry and no longer sellable.",
  "stockStatus.colSaleBlockedHint": "Near expiry and blocked from sale by the branch expiry policy.",
  "stockStatus.colIncomingHint": "Inbound quantity in transit to this branch.",
  "stockStatus.colInTransitOutHint": "Outbound quantity in transit from this branch.",
  "stockStatus.mobileMetrics": "{onHand} on hand · {committed} committed · {available} available {uom}",
  "stockStatus.openProduct": "Open",
  "stockStatus.viewMovements": "View movements",
  "stockStatus.loadFailed": "Could not load stock status.",
  "stockStatus.empty": "No stock rows",
  "stockStatus.emptyDetail": "Try another filter, search, or branch scope.",
  "stockStatus.productFilterActive": "Showing: {productName}",
  "stockStatus.productFilterActivePending": "Showing one product...",
  "stockStatus.clearProductFilter": "Clear",
  "stockStatus.pageSummary": "Showing {count} of {total}",

  "inventory.reservationsTitle": "Stock reservations",
  "inventory.commitmentsTitle": "Inventory commitments",
  "inventory.viewTransfer": "View transfer",
  "inventory.viewFullTransfer": "View full transfer",
  "inventory.transactionDetailsTitle": "Transaction details",
  "inventory.transactionDetailsClose": "Close",
  "inventory.transactionThisMovement": "This movement",
  "inventory.quantity": "Quantity",
  "inventory.transactionTransfer": "Transfer",
  "inventory.transactionThisTransfer": "This transfer",
  "inventory.transactionOverallFulfillment": "Overall fulfillment",
  "inventory.transactionReceivingDecision": "Receiving decision",
  "inventory.transactionFamily": "Replacement family",
  "inventory.transactionPhysical": "Physical",
  "inventory.transactionSellable": "Sellable",
  "inventory.transactionDamaged": "Damaged",
  "inventory.transactionHold": "Inspection hold",
  "inventory.transactionFrom": "From",
  "inventory.transactionTo": "To",
  "inventory.transactionDamageDisposition": "Damage disposition",
  "inventory.transactionInventoryEffect": "Inventory effect",
  "inventory.damageDisposition.returnedToSource": "Returned to source",
  "inventory.damageDisposition.heldAtDestination": "Keep at destination",
  "inventory.bucketPhysical": "Physical",
  "inventory.bucketSellable": "Sellable",
  "inventory.bucketDamaged": "Damaged",
  "inventory.bucketInspectionHold": "Inspection hold",
  "inventory.sellableBefore": "Sellable before",
  "inventory.sellableAfter": "Sellable after",
  "inventory.transactionRecordedAt": "Recorded at",

  "inventory.reservationsClose": "Close",

  "inventory.reservationsLoading": "Loading reservations…",

  "inventory.reservationsEmpty": "Walay active reservations",

  "inventory.reservationsEmptyDetail": "Reserved stock mo-appear dinhi kung ang purchase orders mag-hold og inventory.",
  "inventory.commitmentsLoading": "Loading commitments…",
  "inventory.commitmentsEmpty": "No active commitments",
  "inventory.commitmentsEmptyDetail": "Reservations and in-transit transfers will appear here.",
  "inventory.commitmentsGroupReservations": "Reservations",
  "inventory.commitmentsGroupInTransit": "In transit",
  "inventory.inTransitOutbound": "In transit out",
  "inventory.inTransitInbound": "In transit in",
  "inventory.transferRoute": "{from} → {to}",
  "inventory.reservationTypeTemporary": "Temporary proposal",
  "inventory.reservationTypeTransferOutbound": "Transfer out",
  "inventory.reservationTypeTransferInbound": "Transfer in",
  "inventory.reservationStatusInTransit": "In transit",

  "inventory.reservationTypeConfirmed": "Confirmed order",

  "inventory.reservationStatusTemporary": "Temporary",

  "inventory.reservationStatusConfirmed": "Confirmed",

  "inventory.reservationExpires": "Expires {when}",

  "inventory.reservationCreated": "Created {when}",

  "inventory.viewPurchaseOrder": "Tan-awa ang purchase order",

  "inventory.onHandAtBranch": "Stock sa {branch}: {qty} {uom}",

  "inventory.organizationInventory": "Organization inventory",

  "inventory.organizationOnHand": "Organization on hand: {qty} {uom}",

  "inventory.organizationReserved": "Reserved: {qty}",

  "inventory.organizationAvailable": "Available: {qty}",

  "inventory.accessibleInventory": "Ma-access nga imbentaryo",

  "inventory.accessibleOnHand": "Ma-access nga anaa: {qty} {uom}",

  "inventory.accessibleReserved": "Gireserba: {qty}",

  "inventory.accessibleAvailable": "Magamit: {qty}",

  "inventory.accessibleScopeNote": "Naglakip lang kini sa mga sanga nga imong ma-access, dili sa tibuok organisasyon.",

  "inventory.areaBreakdown": "By area",

  "inventory.branchBreakdown": "By branch",

  "inventory.branchBreakdownMetrics": "{onHand} on hand ?? {reserved} reserved ?? {available} available",

  "inventory.branchNameUnknown": "Wala mailhing branch",

  "inventory.thisBranch": "kining branch",

  "inventory.branchBreakdownRow": "{branch}: {onHand} on hand / {reserved} reserved / {available} available",

  "inventory.branchScope": "Branch: {name}",

  "inventory.open": "Inventory",

  "inventory.openExpiring": "Mo-expire nga stock",

  "inventory.openStockUse": "Paggamit sa Stock",

  "inventory.openWasteLoss": "Waste / Loss",

  "inventory.openStockCount": "Stock Count",

  "inventory.openTransfers": "Transfers",

  "inventory.openProduction": "Produksiyon",

  "inventory.recordStockUse": "Irekord ang paggamit sa stock",

  "inventory.recordWasteLoss": "Irekord ang waste / loss",

  "inventory.openingExpiryHint": "Gikinahanglan kung ang opening quantity labaw sa zero para sa expiry-tracked products.",

  "inventory.openingHint": "Ibili og 0 aron ma-enable sa zero nga walay opening movement.",

  "inventory.openingQuantity": "Opening quantity (base units)",

  "inventory.openingQuantityOptional": "Opening quantity (optional)",

  "inventory.enableTracking": "Enable inventory tracking",

  "inventory.addOpeningStock": "Add opening stock",

  "inventory.addOpeningStockTitle": "Opening stock sa {location}",

  "inventory.openingVsPurchaseHint": "Gamita ang opening stock para sa inventory nga anaa na. Para sa bag-ong palit, gamita ang Receive stock.",

  "inventory.addOpeningStockHint":

    "I-record ang stock nga anaa na niining location kung gi-set up.",

  "inventory.unitPurchaseCost": "Presyo sa pagpalit kada unit",

  "inventory.stockValue": "Bilihon sa stock",

  "inventory.currentSellingPrice": "Karon nga selling price",

  "inventory.sellingPriceBranch": "Presyo sa branch",

  "inventory.sellingPriceOrganization": "Presyo sa organisasyon",

  "inventory.purchaseCostZeroMargin": "Walay gross margin sa karon nga selling price.",

  "inventory.purchaseCostHigherThanSelling":

    "Mas taas ang purchase cost kay sa karon nga selling price.",

  "inventory.purchaseCostHigherBy": "Mas taas og {amount} ang purchase cost kay sa karon nga selling price.",

  "inventory.reviewSellingPrice": "Tan-awa ang selling price",

  "inventory.reason": "Rason",

  "inventory.reasonRequired": "Kinahanglan og rason para sa stock adjustments.",

  "inventory.search": "Pangita sa inventory",

  "inventory.searchExpiring": "Pangita og mo-expire nga lots",

  "inventory.selectLot": "Lot nga pakunhuron",

  "inventory.selectLotPlaceholder": "Pagpili og lot",

  "inventory.sellable": "Mabaligya",

  "inventory.statusExpired": "Nag-expire",

  "inventory.statusExpiresInDays": "Mo-expire sa {days} ka adlaw",

  "inventory.statusExpiresToday": "Mo-expire karong adlawa",

  "inventory.statusOk": "OK",

  "inventory.statusGood": "Good",

  "inventory.enableExpirationTracking": "I-enable ang expiration tracking",

  "inventory.disableExpirationTracking": "I-disable ang tracking",

  "inventory.expirationTrackingOn": "Expiration tracking ON",

  "inventory.expirationTrackingOff": "Expiration tracking OFF",

  "inventory.expirationTrackingOnWithWarning": "Expiration tracking ON ÃƒÆ’Ã‚â€šÃƒâ€šÃ‚Â· {days}-day warning",

  "inventory.expirationTrackingEnabled": "Na-enable ang expiration tracking.",

  "inventory.expirationTrackingDisabled": "Na-disable ang expiration tracking.",

  "inventory.manageExpirationSettings": "I-manage ang expiration settings",

  "inventory.expirationSettingsTitle": "Expiration settings",
  "inventory.expirationSettingsTitleWithBranch": "Expiration tracking · {branchName}",
  "inventory.expirationSettingsEnableHint":
    "I-on ang expiration tracking aron i-record ang expiry dates sa stock lots ug near-expiry warnings.",

  "inventory.expirationSetupRequired": "Missing expiry",

  "inventory.expirationSetupRequiredDetail":

    "Naka-track ang expiration niini nga product ug adunay stock on hand, apan wala pay assigned nga stock lots. Mag-assign og expiry dates aron mohaum sa kasamtangang on-hand quantity.",

  "inventory.expirationPendingSummary":

    "{qty} {uom} on hand nanginahanglan og expiry dates sa wala pa makita ang Good / Near expiry / Expired.",

  "inventory.assignExpirationDates": "Assign expiry",

  "inventory.expirationLotsAssigned": "Na-assign ang expiration dates.",

  "inventory.viewStockLots": "Tan-awa ang stock lots",

  "inventory.saveNearExpiryWarning": "I-save ang near-expiry warning",

  "inventory.expirationWarningSaved": "Na-save ang near-expiry warning.",

  "inventory.expirationWarningDaysInvalid": "Isulod ang near-expiry warning nga dili moubos sa 1 ka adlaw.",

  "inventory.enableExpirationCopy":

    "Kini nga product aduna nay {qty} {uom} on hand. I-assign una ang expiry dates sa existing stock sa dili pa i-enable ang tracking.",

  "inventory.enableExpirationCurrentStock": "Kasamtangang stock",

  "inventory.enableExpirationQuantity": "Quantity",

  "inventory.enableExpirationExpiry": "Expiry date",

  "inventory.enableExpirationLotOptional": "Batch / Lot number (optional)",

  "inventory.enableExpirationAddRow": "Pagdagdag og laing expiry/batch",

  "inventory.enableExpirationAllocated": "Allocated {allocated} / {onHand}",

  "inventory.enableExpirationRemaining": "Nahabilin: {remaining}",

  "inventory.enableExpirationOverAllocated":

    "Ang allocated nga {allocated} milapas sa on-hand ({onHand}). Kuhaa ang lot quantities.",

  "inventory.enableExpirationQuantityMax": "Max {max} niining row",

  "inventory.enableExpirationSubmitHint":

    "Isulod ang expiry dates ug i-allocate ang eksaktong {onHand} {uom} aron ma-save.",

  "inventory.enableExpirationExpiryRequiredHint":

    "Kompleto na ang quantity. Isulod ang expiry date sa matag lot aron ma-save.",

  "inventory.enableExpirationAddDisabledHint":

    "Na-allocate na ang tanang on-hand stock. Pakunhuri una ang quantity sa usa ka lot aron makadugang og laing expiry/batch.",

  "inventory.enableExpirationSubmit": "Mag-assign og expiration dates",

  "inventory.enableExpirationCancel": "Cancel",

  "inventory.enableExpirationPastWarning": "Kaniadto na kini nga expiry date.",

  "inventory.enableExpirationRemoveRow": "Kuhaa",

  "inventory.disableExpirationBlocked":

    "Mahimo lang i-off ang expiration tracking kung wala nay stock ang product.",

  "inventory.nearExpiryWarningLabel": "Near-expiry warning",

  "inventory.daysUnit": "adlaw",

  "inventory.stockAdjustment": "Stock adjustment",

  "inventory.adjustingAtBranch": "Adjusting stock at: {name}",

  "inventory.stockDetails": "Stock details",

  "inventory.expirationDateRequiredLabel": "Expiry date",

  "inventory.batchLotNumber": "Batch / Lot number",

  "inventory.stockInExpiryHint":

    "Gi-record ang expiry kada stock lot kay lahi-lahi ang expiry date sa kada delivery.",

  "inventory.deductFrom": "Deduct from",

  "inventory.deductAutoFefo": "Awtomatikong gamiton ang earliest-expiring stock",

  "inventory.deductChooseLot": "Pilia ang specific stock lot",

  "inventory.deductAutoHint":

    "Gamiton ang stock nga mauuna mo-expire gawas kon mopili ka og lot. Earliest expiry first (FEFO).",

  "inventory.adjustQuantityRequired": "Quantity",

  "inventory.quantityRequired": "Butangi og quantity nga mas dako sa zero.",

  "inventory.lotQuantityExceeded":

    "Dili molapas ang quantity sa available amount sa gipili nga lot.",

  "inventory.addStock": "Dugangi og stock",

  "inventory.addStockHint":

    "Stock correction ??? not a purchase. Use Direct Buy or PO receive to record purchase cost.",

  "inventory.expirationInventory": "Expiration inventory",

  "inventory.onHandSummary": "on hand",

  "inventory.stockLots": "Stock lots",

  "inventory.lotsEmptyHint": "Makita ang expiry details kon madawat na ang stock.",

  "inventory.lotColumnExpiry": "Expiry",

  "inventory.lotColumnBatch": "Batch",

  "inventory.lotColumnAvailable": "Available",

  "inventory.lotColumnStatus": "Status",

  "inventory.lotCardBatch": "Lot",

  "inventory.movementExpiry": "Expiry",

  "inventory.movementLot": "Lot",

  "inventory.movementUnitCost": "Unit cost",

  "inventory.movementStockValue": "Stock value",

  "orders.deliveryArea": "Delivery area",

  "orders.deliveryAreaEmpty": "Walay naka-configure nga delivery areas ang branch.",

  "orders.deliveryAreaRequired": "Pagpili og delivery area para sa branch.",

  "stockUse.title": "Paggamit sa Stock",

  "stockUse.lede": "I-record ang stock nga gigamit sa negosyo nga walay sale.",

  "stockUse.history": "Kasaysayan sa Stock Use",

  "stockUse.recordUse": "Irekord ang paggamit",

  "stockUse.recordTitle": "Irekord ang paggamit sa stock",

  "stockUse.detailLede": "Stock nga gigamit sa negosyo.",

  "stockUse.backList": "Balik sa Paggamit sa Stock",

  "stockUse.reason": "Rason",

  "stockUse.reason.internalOperations": "Operasyon sa negosyo",

  "stockUse.reason.staffUse": "Gamit sa staff",

  "stockUse.reason.sampleOrTesting": "Sampol / pagsulay",

  "stockUse.reason.other": "Uban pa",

  "stockUse.notes": "Mga nota",

  "stockUse.notesOptional": "Opsiyonal",

  "stockUse.quantityUsed": "Kadaghanon nga gigamit",

  "stockUse.available": "Anaa",
  "stockUse.remaining": "Nahabilin",

  "stockUse.addProduct": "Pagdugang og product",

  "stockUse.removeLine": "Tangtang",

  "stockUse.usedByBusiness": "Ginamit sa negosyo",

  "stockUse.notASale": "Dili kini maghimo og sale.",

  "stockUse.insufficientStock": "Kulang ang stock",

  "stockUse.onlyAvailable": "{quantity} ra ang available.",

  "stockUse.recordedSuccessfully": "Malampuson nga nai-record",

  "stockUse.reference": "Reperensya",

  "stockUse.usedStock": "Ginamit nga stock",

  "stockUse.filterInternalUse": "Internal nga gamit",

  "stockUse.filterAllStock": "Tanan nga stock",

  "stockUse.searchProducts": "Pangita og products",

  "stockUse.empty": "Wala pay stock use",

  "stockUse.emptyDetail": "I-record dinhi ang stock nga gigamit sa negosyo.",

  "stockUse.draftEmpty": "Pagdugang og usa ka product.",

  "stockUse.noProducts": "Walay nakitang product",

  "stockUse.noProductsDetail": "Sulayi ang laing search o All stock.",

  "stockUse.loading": "Nag-load ang stock use?",

  "stockUse.errorTitle": "Paggamit sa Stock",

  "stockUse.loadFailed": "Dili ma-load ang stock use.",

  "stockUse.notFound": "Dili makita ang stock use.",

  "stockUse.manageDenied": "Wala kay permiso para mag-record og stock use.",

  "stockUse.offline": "Kinahanglan og online connection ang stock use.",

  "stockUse.invalidQuantity": "Butangi og quantity nga labaw sa zero.",

  "stockUse.saveFailed": "Dili ma-record ang stock use.",

  "stockUse.recording": "Nag-record?",

  "stockUse.void": "I-kansela",

  "stockUse.voiding": "Nag-void???",

  "stockUse.voidConfirm": "I-void kini nga stock use ug ibalik ang inventory?",

  "stockUse.voidFailed": "Dili ma-void ang stock use.",

  "stockUse.status.posted": "Na-post",

  "stockUse.status.voided": "Gi-void",

  "stockUse.linesCount": "{count} ka butang",

  "stockUse.estimatedCost": "Banabana nga stock cost",

  "stockUse.prevPage": "Miaging panid",

  "stockUse.nextPage": "Sunod nga panid",

  "stockUse.pageOf": "Panid {page} sa {pages}",

  "wasteLoss.title": "Waste / Loss",

  "wasteLoss.lede": "Irekord ang spoiled, expired, damaged, o nawala nga stock nga walay sale.",

  "wasteLoss.history": "Kasaysayan sa Waste / Loss",

  "wasteLoss.recordWasteLoss": "Irekord ang waste / loss",

  "wasteLoss.recordTitle": "Irekord ang Waste / Loss",

  "wasteLoss.recordExpiredTitle": "Irekord ang expired stock",

  "wasteLoss.detailLede": "Stock nga na-write off isip waste o loss.",

  "wasteLoss.backList": "Balik sa Waste / Loss",

  "wasteLoss.backToExpiration": "Balik sa Expiration",

  "wasteLoss.lotLabel": "Lot",

  "wasteLoss.expiredOn": "Expired",

  "wasteLoss.availableInLot": "Available niining lot",

  "wasteLoss.confirmPhysicalQuantity":

    "I-confirm ang physical quantity sa dili pa irekord. Marekord ang gipili nga quantity isip expired waste.",

  "wasteLoss.noStockRemainsInLot": "Wala nay stock niining lot.",

  "wasteLoss.lotNoLongerAvailable": "Dili na available kini nga lot.",

  "wasteLoss.lotNoLongerExpired":

    "Dili na marked as expired kini nga lot. Susihon ang reason ug quantity sa dili pa irekord.",

  "wasteLoss.expiredWriteOffHint":

    "Naka-set sa Expired ang reason niining lot. Puwede nimo usbon kung mas angay ang laing waste reason.",

  "wasteLoss.reason": "Rason",

  "wasteLoss.reason.spoiled": "Spoiled",

  "wasteLoss.reason.expired": "Expired",

  "wasteLoss.reason.damaged": "Damaged",

  "wasteLoss.reason.broken": "Broken",

  "wasteLoss.reason.spillage": "Spillage",

  "wasteLoss.reason.missingOrShrinkage": "Missing / shrinkage",

  "wasteLoss.reason.other": "Uban pa",

  "wasteLoss.notes": "Mga nota",

  "wasteLoss.notesOptional": "Opsyonal",

  "wasteLoss.notesRequired": "Gikinahanglan ang nota kung Other ang rason.",

  "wasteLoss.notesRequiredPlaceholder": "Gikinahanglan para sa Other",

  "wasteLoss.quantityWasted": "Gidaghanon",

  "wasteLoss.available": "Available",
  "wasteLoss.remaining": "Nahabilin",

  "wasteLoss.addProduct": "Dugangi og produkto",

  "wasteLoss.removeLine": "Tangtangon",

  "wasteLoss.wastedStock": "Wasted stock",

  "wasteLoss.lines": "Mga linya",

  "wasteLoss.notASale": "Dili kini maghimo og sale.",

  "wasteLoss.insufficientStock": "Kulang ang stock",

  "wasteLoss.onlyAvailable": "{quantity} lang ang available.",

  "wasteLoss.recordedSuccessfully": "Malampusong narekord",

  "wasteLoss.reference": "Reference",

  "wasteLoss.searchProducts": "Pangitaa ang mga produkto",

  "wasteLoss.empty": "Wala pay waste / loss",

  "wasteLoss.emptyDetail": "Irekord dinhi ang spoiled, expired, o damaged stock.",

  "wasteLoss.draftEmpty": "Dugangi og usa ka produkto.",

  "wasteLoss.noProducts": "Walay nakit-an nga produkto",

  "wasteLoss.noProductsDetail": "Sulayi ang laing pagpangita.",

  "wasteLoss.loading": "Nag-load sa waste / loss???",

  "wasteLoss.errorTitle": "Waste / Loss",

  "wasteLoss.loadFailed": "Dili ma-load ang waste / loss.",

  "wasteLoss.notFound": "Wala makit-an ang waste / loss.",

  "wasteLoss.manageDenied": "Wala kay permiso sa pagrekord og waste / loss.",

  "wasteLoss.offline": "Kinahanglan og online connection ang waste / loss.",

  "wasteLoss.invalidQuantity": "Pagsulod og quantity nga labaw sa zero.",

  "wasteLoss.saveFailed": "Dili marekord ang waste / loss.",

  "wasteLoss.recording": "Nagrekord???",

  "wasteLoss.void": "I-void",

  "wasteLoss.voiding": "Nag-void???",

  "wasteLoss.voidConfirm": "I-void kini nga waste / loss ug ibalik ang inventory?",

  "wasteLoss.voidFailed": "Dili ma-void ang waste / loss.",

  "wasteLoss.status.posted": "Posted",

  "wasteLoss.status.voided": "Voided",

  "wasteLoss.linesCount": "{count} ka items",

  "wasteLoss.estimatedCost": "Gibanabana nga cost",

  "wasteLoss.costStatus": "Cost status",

  "wasteLoss.costComplete": "Complete",

  "wasteLoss.costPartial": "Partial",

  "wasteLoss.costUnavailable": "Unavailable",

  "wasteLoss.costPartialDetail": "Adunay pipila ka line cost nga unavailable.",

  "wasteLoss.costUnavailableDetail": "Unavailable ang cost para niini nga rekord.",

  "wasteLoss.lineCostUnavailable": "Cost unavailable",

  "wasteLoss.selectLot": "Pilia ang lot",

  "wasteLoss.lotRequired": "Pilia og lot para sa expiry-tracked products.",

  "wasteLoss.lotQuantityExceeded": "{quantity} lang ang available sa napili nga lot.",

  "wasteLoss.expiredLotsFirst": "Una ang expired lots. Pilia ang lot nga i-write off.",

  "wasteLoss.prevPage": "Miaging panid",

  "wasteLoss.nextPage": "Sunod nga panid",

  "wasteLoss.pageOf": "Panid {page} sa {pages}",

      "transfer.actionFailed": "Could not update transfer.",

  "transfer.addProduct": "Add",

  "transfer.addProducts": "Add products",
  "transfer.editShipment": "Edit shipment",
  "transfer.editTransfer": "Edit transfer",
  "transfer.editShipmentTitle": "Edit shipment",
  "transfer.editShipmentLede":
    "Adjust how much of the approved stock request ships now. Products stay fixed to the request.",
  "transfer.notInThisShipment": "Not in this shipment",
  "transfer.shipmentRequiresPositiveLine":
    "Keep at least one product with quantity greater than zero in this shipment.",
  "transfer.shipmentItemsEmpty": "No products in this shipment",
  "transfer.shipmentItemsEmptyDetail":
    "This shipment has no products. Cancel the draft or prepare the stock request again.",

  "transfer.backList": "Back to Transfers",

  "transfer.backToTransfer": "Back to transfer",

  "transfer.baseUomHint": "Quantities use each product base unit of measure.",

  "transfer.cancel": "Cancel transfer",

  "transfer.cancelConfirmTitle": "Cancel transfer?",

  "transfer.cancelCreate": "Cancel",

  "transfer.cancelDraftConfirmDetail":

    "The draft will be kept in history as Cancelled and inventory will not change.",

  "transfer.cancelInTransitConfirmDetail":

    "The quantities already dispatched will be restored to the source branch.",

  "transfer.dialogCancel": "Cancel",

  "transfer.dispatchConfirmDetail":

    "This will remove the listed quantities from {source} and mark the transfer as in transit to {destination}.\n\nItems: {count}",

  "transfer.dispatchConfirmTitle": "Dispatch inventory transfer?",

  "transfer.itemsEmpty": "No items added yet",
  "transfer.itemsEmptyDetail": "Search or browse products at the source branch to add transfer lines.",
  "transfer.findProducts": "Find products",
  "transfer.closeFindProducts": "Close",
  "transfer.detailsTitle": "Transfer details",

  "transfer.listSection": "Transfers",

  "transfer.receiveConfirmTitle": "Receive transfer?",

  "transfer.receiveFinalConfirmDetail":

    "Receiving this transfer is final. Verify the quantities before confirming.",

  "transfer.receiveWaveConfirmDetail":
    "Confirm the receive-now quantities for this receipt. You can receive the rest later or close remaining with a reason.",

  "transfer.resetCreate": "Reset",

  "transfer.summaryTitle": "Transfer summary",

  "transfer.cancelledAt": "Cancelled at",

  "transfer.cancelledRestoredSuccess": "Transfer cancelled. Dispatched inventory was restored to {source}.",

  "transfer.cancelledSuccess": "Transfer cancelled",

  "transfer.createdSuccess": "Transfer draft created",

  "transfer.currentBranch": "Current branch",

  "transfer.destinationBranch": "Destination branch",

  "transfer.destinationRequired": "Choose a destination branch.",

  "transfer.difference": "Difference",

  "transfer.discrepancy": "Discrepancy",

  "transfer.discrepancy.damaged": "Damaged",

  "transfer.discrepancy.lostInTransit": "Lost in transit",

  "transfer.discrepancy.other": "Other",

  "transfer.discrepancy.shortShipment": "Short shipment",

  "transfer.discrepancy.wrongItem": "Wrong item",

  "transfer.discrepancyNote": "Discrepancy note",

  "transfer.discrepancyReason": "Discrepancy reason",

  "transfer.dispatch": "Dispatch transfer",

  "transfer.dispatching": "Dispatching...",

  "transfer.dispatchFailedTitle": "Cannot dispatch transfer",

  "transfer.cancelFailedTitle": "Cannot cancel transfer",

  "transfer.cancelling": "Cancelling...",

  "transfer.receiveFailedTitle": "Cannot receive transfer",

  "transfer.dispatched": "Dispatched",

  "transfer.dispatchedSuccess": "Transfer dispatched. Inventory is now in transit to {destination}.",

  "transfer.draftEmpty": "Add at least one product.",

  "transfer.draftNoEdit":
    "Only the source branch can edit this draft transfer.",

  "transfer.draftNumber": "Draft",

  "transfer.editTitle": "Edit Inventory Transfer",

  "transfer.editLede": "Add, remove, or change items on this draft. Source and destination stay the same.",

  "transfer.saveChanges": "Save changes",

  "transfer.duplicateLine": "That product lot is already on this transfer.",

  "transfer.empty": "No inventory transfers yet",

  "transfer.emptyDetail": "Move stock between your branches when needed.",

  "transfer.errorTitle": "Inventory Transfers",

  "transfer.expiry": "Expiry",

  "transfer.filter.all": "All",

  "transfer.filter.direction": "Direction",

  "transfer.filter.incoming": "Sulod",

  "transfer.filter.outgoing": "Gawas",

  "transfer.filter.status": "Status",

  "transfer.fromBranch": "From",

  "transfer.invalidQuantity": "Enter a quantity greater than zero.",

  "transfer.invalidReceivedQuantity": "Received quantity must be between zero and the sent quantity.",

  "transfer.receivedExceedsSent": "Received quantity cannot exceed sent quantity ({sent}).",
  "transfer.receiveExceedsOutstanding":
    "Receive now cannot exceed outstanding quantity ({outstanding}).",
  "transfer.invalidReceiveNowQuantity":
    "Receive now must be between zero and the outstanding quantity.",
  "transfer.receiveRequiresPositiveQty": "Enter a receive-now quantity greater than zero on at least one line.",

  "transfer.discrepancyReasonRequired": "Select a discrepancy reason when received quantity is less than sent.",
  "transfer.needsClassification": "Needs reason",
  "transfer.classifyDiscrepancyTitle": "Classify discrepancy",
  "transfer.classifyDiscrepancyHint": "Received {received} of {sent}. Choose why the remainder was not accepted.",
  "transfer.classifyDiscrepancySplitHint":
    "Split the shortfall between damaged and missing / not delivered. Add remarks for this receipt.",
  "transfer.classifyDiscrepancyConfirm": "Save classification",
  "transfer.classifyBeforeReview": "Classify all receipt discrepancies before reviewing.",
  "transfer.discrepancyClassificationRequired": "Classify damaged and missing quantities for each short line.",
  "transfer.discrepancyNoteRequired": "Remarks are required when good received is below outstanding.",
  "transfer.goodReceivedNow": "Good received now",
  "transfer.damaged": "Damaged",
  "transfer.notDelivered": "Not delivered",
  "transfer.allDamaged": "All damaged",
  "transfer.allNotDelivered": "All not delivered",
  "transfer.allOther": "Other",
  "transfer.remarks": "Remarks",
  "transfer.expectedLater": "Expected later",
  "transfer.closeMissing": "Close missing",
  "transfer.reviewBeforeConfirm": "Review before confirm",
  "transfer.backToEditReceive": "Back to edit",
  "transfer.remainingDecisionTitle": "Missing quantity decision",
  "transfer.remainingDecisionSummary": "{products} products · {units} units need a decision",
  "transfer.remainingDecisionSummaryOne": "1 product · {units} units need a decision",
  "transfer.remainingDecisionRequired": "Choose expected later or close missing for all missing quantities.",
  "transfer.remainingDecisionCol": "Decision",
  "transfer.remainingCol": "Missing qty",
  "transfer.remainingIssueCol": "Issue",
  "transfer.remainingApplyToAll": "Apply to all",
  "transfer.receiveNow": "Receive now",
  "transfer.editReceiveQty": "Edit receive quantity",
  "transfer.saveReceiveQty": "Save receive quantity",
  "transfer.resetReceiveQty": "Reset receive quantity",
  "transfer.items": "Items",
  "transfer.units": "Units",

  "transfer.lede": "Ibalhin ang stock tali sa mga branch sa inyong organisasyon.",

  "transfer.linesCount": "{count} items",

  "transfer.loadFailed": "Could not load transfers.",

  "transfer.loading": "Loading transfers...",

  "transfer.lot": "Lot",

  "transfer.lotRequired": "Select a source lot for expiration-tracked products.",

  "transfer.manageDenied": "You do not have permission to manage inventory transfers.",

  "transfer.new": "Bag-ong transfer",

  "transfer.newLede": "Create a draft transfer from your current branch, then dispatch when ready.",

  "transfer.newTitle": "New Inventory Transfer",

  "transfer.nextPage": "Next",

  "transfer.noProducts": "No matching tracked products",

  "transfer.noProductsDetail": "Only active tracked products can be transferred.",

  "transfer.notes": "Notes",

  "transfer.notesOptional": "Optional",

  "transfer.notFound": "Transfer was not found.",

  "transfer.offline": "Kinahanglan og online connection ang inventory transfers.",

  "transfer.pageOf": "Page {page} of {pages}",

  "transfer.partiallyReceivedSuccess": "Transfer recorded as partially received. Review the recorded differences.",

  "transfer.prevPage": "Previous",

  "transfer.product": "Product",

  "transfer.quantity": "Quantity",

  "transfer.receive": "Receive transfer",

  "transfer.received": "Received",

  "transfer.receivedAt": "Received at",

  "transfer.receivedSuccess": "Transfer received. Inventory was added to {destination}.",

  "transfer.receiveFinalHint": "Receiving this transfer is final. Verify the quantities before confirming.",
  "transfer.receiveWaveHint":
    "Enter how much you are receiving in this receipt. Outstanding quantities can be received later or closed with a discrepancy reason.",
  "transfer.receiveWaveSuccess": "Receipt recorded. Review updated quantities on the transfer.",
  "transfer.receiveRemainingTitle": "Receive remaining",
  "transfer.receiveRemaining": "Receive remaining",
  "transfer.previouslyReceived": "Previously received",
  "transfer.outstanding": "Outstanding",
  "transfer.good": "Good",
  "transfer.inTransit": "In transit",
  "transfer.fulfillment": "Fulfillment",
  "transfer.thisShipment": "This shipment",
  "transfer.receivingDecision": "Receiving decision",
  "transfer.goodReceived": "Good received",
  "transfer.missing": "Missing",
  "transfer.other": "Other",
  "transfer.otherDiscrepancy": "Other discrepancy",
  "transfer.targetRequested": "Target / requested",
  "transfer.stillInTransit": "Still in transit",
  "transfer.needsFulfillment": "Needs fulfillment",
  "transfer.acceptedWaived": "Accepted / waived",
  "transfer.viewStockRequest": "View stock request",
  "transfer.fulfillRemainingHint":
    "Needs fulfillment: {qty}. Prepare the replacement transfer from this page or the stock request.",
  "transfer.fulfillAtSourceHint":
    "Needs fulfillment: {qty}. Switch to the source branch workspace to fulfill remaining, or open the stock request.",
  "transfer.fulfillRemainingBanner": "{qty} still needs fulfillment",
  "transfer.decision.replacementRequested": "Replacement requested",
  "transfer.decision.acceptedNoReplacement": "Accepted — no replacement",
  "transfer.decision.acceptedShortage": "Accepted shortage",
  "transfer.custody.keepAtDestination": "Keep at destination",
  "transfer.custody.returnToSource": "Return to source",
  "transfer.custody.returnToBranch": "Return to {branch}",
  "transfer.custody.heldAtDestination": "Held at destination",
  "transfer.custody.awaitingReturn": "Waiting to return",
  "transfer.custody.returnInTransit": "Return in transit",
  "transfer.custody.returningToBranch": "Returning to {branch}",
  "transfer.custody.receivedAtSource": "Returned to source",
  "transfer.custody.returnedFromBranch": "Return from {branch}",
  "transfer.custody.returnedToBranch": "Returned to {branch}",
  "transfer.custody.awaitingInspection": "Awaiting inspection",
  "transfer.custodyLabel": "Custody",
  "transfer.inventoryState": "Inventory state",
  "transfer.inventoryNonSellable": "Non-sellable",
  "transfer.inventoryNonSellableAt": "Non-sellable at {branch}",
  "transfer.currentLocation": "Current location",
  "transfer.returnStatus": "Return status",
  "transfer.actualItem": "Actual item",
  "transfer.expectedItem": "Expected item",
  "transfer.exceptionCustodyLabel": "Exception custody",
  "transfer.exceptionActualProductRequired": "Select the actual product received for wrong-item discrepancies.",
  "transfer.exceptionCustodyRequired": "Choose exception custody for other discrepancies.",
  "transfer.exceptionActualProductHint": "Search and select the product that was actually received. It cannot be the expected transfer product.",
  "transfer.exceptionForceReturnHint": "This reason requires return to source.",
  "transfer.exceptionConfirmTitle": "Confirm wrong-item receive?",
  "transfer.exceptionConfirmIntro": "Review stock effects before saving this receive wave.",
  "transfer.exceptionConfirmLine":
    "{expected} → actual {actual} ({qty}) · {custody} · {followUp}",
  "transfer.exceptionConfirmStockHint":
    "Source will restore expected stock and deduct actual; destination will hold the exception qty until return or inspection.",
  "transfer.exceptionDispatchReturn": "Send back to source",
  "transfer.exceptionDispatchReturnWithProduct": "Send back {qty} {product}",
  "transfer.exceptionReturnSent": "Sent",
  "transfer.exceptionReturnSentWithProduct": "Sent {qty} {product}",
  "transfer.exceptionReceiveReturn": "Receive return",
  "transfer.exceptionReceiveReturnWithProduct": "Receive {qty} {product}",
  "transfer.exceptionReturnInTransitStatus": "Return in transit",
  "transfer.exceptionReturnInTransitLine": "{qty} {product} → {branch}",
  "transfer.exceptionWaitingForReturn": "Waiting for return",
  "transfer.exceptionIncomingReturn": "Incoming return",
  "transfer.exceptionIncomingReturnLine": "{qty} {product} ← {branch}",
  "transfer.exceptionReturnedToSource": "Returned to source",
  "transfer.exceptionReceivedFromBranch": "{qty} {product} received from {branch}",
  "transfer.exceptionSendBackDestinationOnly":
    "Switch to the destination branch workspace to send this return.",
  "transfer.exceptionSendBackOffline": "Go online to send this return.",
  "transfer.exceptionSendBackNoPermission":
    "You need inventory manage permission to send this return.",
  "transfer.exceptionInspect": "Inspect exception",
  "transfer.exceptionInspectTitle": "Inspect exception custody",
  "transfer.exceptionInspectHelp": "Choose how to allocate the returned quantity ({qty}). Sellable + non-sellable must equal the returned qty.",
  "transfer.exceptionAllSellable": "All sellable",
  "transfer.exceptionAllNonSellable": "All non-sellable",
  "transfer.exceptionMustEqualQty": "Sellable + non-sellable must equal {qty}.",
  "transfer.exceptionRecoveredSellable": "Recovered sellable",
  "transfer.exceptionConfirmedNonSellable": "Confirmed non-sellable",
  "transfer.exceptionInspectConfirm": "Confirm inspection",
  "transfer.exceptionInspectInvalidQty": "Choose All sellable, All non-sellable, or enter quantities that add up to the returned qty.",
  "transfer.exceptionReturnDispatched": "Return sent to source",
  "transfer.exceptionReturnReceived": "Received",
  "transfer.exceptionReturnReceivedWithProduct": "Received {qty} {product}",
  "transfer.exceptionReturnReceiveSuccess": "Return received",
  "transfer.exceptionInspected": "Exception custody inspected",
  "transfer.replacement": "Replacement",
  "transfer.replacementRequestedShort": "Requested",
  "transfer.noReplacement": "No replacement",
  "transfer.reason": "Reason",
  "transfer.note": "Note",
  "transfer.family.original": "Original",
  "transfer.family.replacementN": "Replacement R{n}",
  "transfer.family.originalDraft": "Original (draft)",
  "transfer.family.replacementDraft": "Replacement R{n} (draft)",
  "transfer.viewDetails": "View details",
  "transfer.followUp.replaceQty": "Replace {qty}",
  "transfer.followUp.none": "—",
  "transfer.closedShort": "Closing short",
  "transfer.closeRemainder": "Close remaining",
  "transfer.closeRemainderTitle": "Close remaining quantity?",
  "transfer.closeRemainderBody":
    "Record why the outstanding quantity will not be received. This closes the transfer with a discrepancy.",
  "transfer.closeRemainderConfirm": "Close remaining",
  "transfer.closingRemainder": "Closing…",
  "transfer.closeRemainderSuccess": "Transfer closed with discrepancy. Outstanding quantity was recorded.",
  "transfer.closeRemainderFailedTitle": "Cannot close remaining quantity",

  "transfer.receiveTitle": "Receive transfer",

  "transfer.receiving": "Receiving...",

  "transfer.remove": "Remove",

  "transfer.requiresTwoBranches": "Inventory transfers require at least two branches.",

  "transfer.sameBranch": "Source and destination must be different branches.",

  "transfer.saveDraft": "Save transfer",

  "transfer.saveFailed": "Could not save transfer.",

  "transfer.saving": "Saving...",

  "transfer.searchProducts": "Search by name, SKU, or barcode",

  "transfer.selectDestination": "Select destination branch",

  "transfer.noCoveredDestinationsTitle": "No assigned branches",

  "transfer.noCoveredDestinationsDetail":
    "This warehouse can only transfer to branches assigned in supply coverage. Assign branches first, then try again.",

  "transfer.coverageLoadFailed": "Could not load warehouse branch coverage.",

  "transfer.destinationNotCovered":
    "This warehouse can only transfer to branches assigned in supply coverage.",

  "transfer.selectDiscrepancy": "Select reason",

  "transfer.selectLot": "Select lot",

  "transfer.selectStockLots": "Select stock lots",

  "transfer.lotCount": "{count} lots",

  "transfer.expiryAllocation": "Expiry allocation",

  "transfer.fefoAutomaticallySelected": "FEFO automatically selected",

  "transfer.manualLotAllocation": "Custom lot allocation",

  "transfer.changeLots": "Change lots",

  "transfer.useFefo": "Use FEFO",

  "transfer.applyLots": "Apply",

  "transfer.transferQuantity": "Transfer quantity",

  "transfer.batchLot": "Batch / Lot",

  "transfer.transferQtyCol": "Transfer",

  "transfer.allocated": "Allocated",

  "transfer.remaining": "Remaining",

  "transfer.overAllocatedBy": "Over allocated by: {qty} {uom}",

  "transfer.lotExceedsAvailable": "Only {qty} {uom} available.",

  "transfer.lotExceedsTransferNeed": "Only {qty} {uom} needed for this transfer.",

  "transfer.useMax": "Use max",

  "transfer.overAllocatedHint": "Use FEFO to reset, or Use max on each lot.",

  "transfer.lotTotalBecomesQuantity": "Transfer quantity will be {qty} {uom}",

  "transfer.lotTotalHint": "Apply updates the line quantity to this total.",

  "transfer.lotTotalExceedsAvailable": "Total exceeds available ({qty} {uom}).",

  "transfer.allocationMismatch": "Lot allocation must equal the transfer quantity.",

  "transfer.lotStockChanged":
    "Stock for this expiry lot changed. Review the lot allocation and try again.",
  "transfer.expired": "Expired",

  "transfer.expiredQtyHint": "{qty} {uom} expired",

  "transfer.lotExpiredCannotTransfer":
    "This lot is expired and cannot be transferred.",

  "transfer.dispatchLotsExpired":
    "Selected stock has expired. Review the lot allocation before dispatching.",
  "transfer.sent": "Sent",

  "transfer.prepared": "Prepared",

  "transfer.qty": "Qty",

  "transfer.singleBranchDetail": "Add another branch to start transferring stock.",

  "transfer.sourceBranch": "Source branch",

  "transfer.sourceFixedHint": "Source is always your current branch. Switch branch to transfer from elsewhere.",

  "transfer.status.cancelled": "Cancelled",

  "transfer.status.draft": "Draft",

  "transfer.status.inTransit": "Nagbiyahe",

  "transfer.status.partiallyReceived": "Partially received",

  "transfer.status.received": "Received",
  "transfer.status.closedWithDiscrepancy": "Discrepancy",
  "transfer.byPartiallyReceived": "Partially received by {name}",
  "transfer.byClosedWithDiscrepancy": "Closed by {name}",

  "transfer.title": "Mga Inventory Transfer",

  "transfer.toBranch": "To",

  "transfer.tracksExpiry": "Tracks expiry",

  "transfer.available": "Available: {qty} {uom}",
  "transfer.colAvailable": "Available",

  "transfer.colExpiryLot": "Expiry/Lot",
  "transfer.colNumber": "Transfer #",
  "transfer.colRoute": "Route",
  "transfer.colLines": "Lines",
  "transfer.colUpdated": "Updated",
  "transfer.timelineTitle": "Transfer timeline",
  "transfer.activity.empty": "No timeline events yet.",
  "transfer.activity.created": "Transfer created",
  "transfer.activity.createdDetail": "A draft branch transfer was created.",
  "transfer.activity.dispatched": "Dispatched",
  "transfer.activity.dispatchedDetail": "Stock left the source branch and is in transit.",
  "transfer.activity.received": "Received",
  "transfer.activity.receivedDetail": "Destination branch confirmed receipt of the transfer.",
  "transfer.activity.receipt": "Receipt recorded",
  "transfer.activity.receiptDetail": "Destination branch recorded receipt #{sequence}.",
  "transfer.activity.receiptGood": "Good {qty}",
  "transfer.activity.receiptDamaged": "Damaged {qty}",
  "transfer.activity.receiptMissing": "Missing {qty}",
  "transfer.activity.closedRemainder": "Remaining closed",
  "transfer.activity.closedRemainderDetail":
    "Outstanding quantity was closed with a discrepancy reason.",
  "transfer.activity.cancelled": "Cancelled",
  "transfer.activity.cancelledDetail": "This transfer was cancelled.",

  "transfer.outOfStock": "Out of stock",

  "transfer.unavailable": "Unavailable",

  "transfer.onlyAvailableAtSource": "Only {qty} {uom} available at {branch}.",

  "transfer.notTracked": "Inventory is not tracked for this product.",

  "transfer.decreaseQuantity": "Decrease quantity",

  "transfer.increaseQuantity": "Increase quantity",

  "transfer.byCreated": "Created by {name}",

  "transfer.byDispatched": "Dispatched by {name}",

  "transfer.byReceived": "Received by {name}",

  "transfer.byCancelled": "Cancelled by {name}",

  "stockCount.title": "Pag-ihap sa Stock",

  "stockCount.lede": "Ihulagway ang pisikal nga stock ug i-reconcile ang kalainan sa inventory sa organisasyon.",

  "stockCount.orgScopeNote": "Stock count para sa {name}. Kung matapos, ma-adjust ang branch; ang org total mag-usab lang base sa variance.",

  "stockCount.branchRequired": "Pili og workspace branch una sa dili magsugod og stock count.",

  "stockCount.new": "Bag-ong stock count",

  "stockCount.newTitle": "Bag-ong Stock Count",

  "stockCount.newLede": "Choose products, save a draft, then start counting.",

  "stockCount.createFirst": "Create your first stock count",

  "stockCount.backList": "Back to Stock Counts",

  "stockCount.backToCount": "Back to count",

  "stockCount.countPeriod": "Panahon sa count",

  "stockCount.period.weekly": "Semanal",

  "stockCount.period.monthly": "Binulan",

  "stockCount.period.quarterly": "Kwartal",

  "stockCount.period.annual": "Tinuig",

  "stockCount.period.custom": "Gipili",

  "stockCount.fieldTitle": "Ngalan sa count",

  "stockCount.titleSuggestedHint": "Gisugyot nga ngalan ??? mahimo nimo usbon.",

  "stockCount.titleRequired": "Isulod ang title niining stock count.",

  "stockCount.countDate": "Petsa sa count",

  "stockCount.countNumber": "Count number",

  "stockCount.draftNumber": "Burador",

  "stockCount.notes": "Mga nota",

  "stockCount.notesOptional": "Opsyonal",

  "stockCount.productsToCount": "Mga produktong ihap",

  "stockCount.products": "mga produkto",

  "stockCount.addProducts": "Pagdugang og produkto",

  "stockCount.addProduct": "Idugang",

  "stockCount.alreadyAdded": "Naidugang na",

  "stockCount.removeProduct": "Kuhaa",

  "stockCount.countAll": "Ihap ang tanan nga tracked products",

  "stockCount.countAllCapped": "Ang unang {max} tracked products ra ang naidugang (limit sa server).",

  "stockCount.loadingAll": "Nag-load sa produkto?",

  "stockCount.noTrackedProducts": "Walay nakitang tracked inventory products.",

  "stockCount.maxLines": "Ang stock count makaapil hangtod {max} ka produkto.",

  "stockCount.searchProducts": "Pangita pinaagi sa ngalan, SKU, o barcode",

  "stockCount.searchCountNumber": "Pangita og count number",

  "stockCount.searchWithinCount": "Pangita og produkto niining count",

  "stockCount.saveDraft": "I-save ang burador",

  "stockCount.saving": "Nag-save?",

  "stockCount.saveFailed": "Dili ma-save ang stock count.",

  "stockCount.draftEmpty": "Pagdugang og labing menos usa ka tracked product.",

  "stockCount.empty": "Wala pay stock counts",

  "stockCount.emptyDetail": "Paghimo og stock count aron i-reconcile ang physical inventory.",

  "stockCount.loading": "Nag-load sa stock counts?",

  "stockCount.errorTitle": "Pag-ihap sa Stock",

  "stockCount.loadFailed": "Dili ma-load ang stock counts.",

  "stockCount.notFound": "Wala makita ang stock count.",

  "stockCount.manageDenied": "Ang stock counts nanginahanglan og inventory management permission.",

  "stockCount.offline": "Ang stock count nanginahanglan og online connection.",

  "stockCount.actionFailed": "Dili ma-update ang stock count.",

  "stockCount.invalidQuantity": "Isulod ang quantity nga zero o labaw pa.",

  "stockCount.allMustBeCounted": "Isulod ang physical count sa matag produkto sa dili pa kompletohon.",

  "stockCount.noProducts": "Walay matching inventory products",

  "stockCount.noProductsDetail": "Tracked products ra ang mahimo ihapon. Sulayi ang laing search.",

  "stockCount.noMatchingLines": "Walay matching lines",

  "stockCount.noMatchingLinesDetail": "Sulayi ang laing search o filter.",

  "stockCount.status.draft": "Burador",

  "stockCount.status.inProgress": "Nagpadayon",

  "stockCount.status.completed": "Nahuman",

  "stockCount.status.cancelled": "Gikansela",

  "stockCount.filter.all": "Tanan",

  "stockCount.filter.status": "Kahimtang",

  "stockCount.filter.lines": "Mga filter sa line",

  "stockCount.filter.notCounted": "Wala pa naihap",

  "stockCount.filter.hasDifference": "Adunay kalainan",

  "stockCount.filter.matched": "Nagtugma",

  "stockCount.linesCount": "{count} ka produkto",

  "stockCount.productsWithDifferences": "{count} adunay kalainan",

  "stockCount.started": "Nagsugod",

  "stockCount.completed": "Nahuman",

  "stockCount.cancelled": "Gikansela",

  "stockCount.prevPage": "Previous",

  "stockCount.nextPage": "Next",

  "stockCount.pageOf": "Page {page} of {pages}",

  "stockCount.edit": "Usba",

  "stockCount.editProductsHint": "Aron usbon kung unsang produkto ang naa niining burador, kuhaa ang produkto sa ubos o paghimo og bag-ong count.",

  "stockCount.start": "Sugdi ang stock count",

  "stockCount.startConfirm": "Sugdi ang stock count?\n\nAng kasamtangang system quantities makuha isip reference quantities niining count.\nMahimo nimo dayon isulod ang physically counted quantities.",

  "stockCount.cancel": "Kanselahon ang stock count",

  "stockCount.cancelConfirm": "Kanselahon ang stock count?\n\nAng count magpabilin sa history isip Cancelled ug dili ma-adjust ang inventory.",

  "stockCount.saveProgress": "I-save ang pag-uswag",

  "stockCount.reviewComplete": "Review ug kompletoha",

  "stockCount.reviewTitle": "Stock Count Review",

  "stockCount.reviewLede": "Kumpirmaha ang kalainan sa dili pa ma-adjust ang inventory.",

  "stockCount.complete": "Kompletoha ang stock count",

  "stockCount.completing": "Nagkompleto?",

  "stockCount.completeConfirm": "Kompletoha ang stock count?\n\nAng inventory i-adjust base sa variance (counted ??? system).",

  "stockCount.systemStock": "Stock sa sistema",

  "stockCount.systemQuantity": "Quantity sa sistema",

  "stockCount.product": "Produkto",
  "stockCount.unit": "Unit",
  "stockCount.physicalCount": "Pisikal nga ihap",

  "stockCount.countedQuantity": "Counted quantity",

  "stockCount.difference": "Kalainan",

  "stockCount.matched": "Matched",

  "stockCount.lowerThanSystem": "Lower than system",

  "stockCount.higherThanSystem": "Higher than system",

  "stockCount.productsCounted": "{count} products counted",

  "stockCount.productsRemaining": "{count} remaining",

  "stockCount.allProductsCounted": "All products counted",

  "stockCount.progressCounted": "{counted} of {total} counted",

  "stockCount.inventoryWillAdjust": "Inventory will be adjusted when this count is completed.",

  "stockCount.noAdjustment": "No adjustment",

  "stockCount.inventoryReconciled": "Inventory reconciled",

  "stockCount.createdSuccess": "Stock count draft created",

  "stockCount.startedSuccess": "Stock count started",

  "stockCount.progressSaved": "Progress saved",

  "stockCount.draftSaved": "Draft saved",

  "stockCount.completedSuccess": "Stock count completed. Inventory has been reconciled.",

  "stockCount.cancelledSuccess": "Stock count cancelled",

  "production.title": "Produksiyon",

  "production.lede": "Himua ang produkto gikan sa mga materyal ug tan-awa ang kasaysayan.",

  "production.homeProduce": "Himua",

  "production.homeSetups": "Recipes",

  "production.homeHistory": "Kasaysayan",

  "production.offline": "Kinahanglan og online nga koneksyon ang produksiyon.",

  "production.onlineOnly": "Online ra ang produksiyon.",

  "production.errorTitle": "Produksiyon",

  "production.manageDenied": "Wala kay permiso sa pagdumala sa produksiyon.",

  "production.loading": "Nagkarga sa produksiyon???",

  "production.backHome": "Balik sa Produksiyon",

  "production.backSetups": "Back to Recipes",

  "production.backRuns": "Balik sa Kasaysayan",

  "production.setups.title": "Mga setup sa produksiyon",

  "production.setups.lede": "Ipasabot kung unsang mga materyal ang maghimo og produkto.",

  "production.setups.detailLede": "Resipe / definition sa produksiyon.",

  "production.setups.formLede": "Pilia ang output nga produkto ug ang mga materyal.",

  "production.setups.empty": "Wala pay setup sa produksiyon",

  "production.setups.emptyDetail": "Paghimo og setup una sa dili pa magprodyus.",

  "production.setups.new": "Bag-ong setup",

  "production.setups.edit": "Usba ang setup",

  "production.setups.name": "Ngalan sa setup",

  "production.setups.outputProduct": "Output nga produkto",

  "production.setups.outputQuantity": "Kadaghan sa output",

  "production.setups.materials": "Mga materyal",

  "production.setups.addMaterial": "Idugang ang materyal",

  "production.setups.addIngredient": "+ Idugang ang sangkap",
  "production.setups.closeIngredientPicker": "Sirado",
  "production.setups.tableIngredient": "Sangkap",
  "production.setups.tableQty": "Kadaghan",
  "production.setups.tableUnit": "Unit",
  "production.setups.tableAvailable": "Available",
  "production.setups.tableActions": "Mga aksyon",
  "production.setups.availableShort": "Available {qty} {uom}",

  "production.setups.removeMaterial": "Kuhaa",

  "production.setups.materialQuantity": "Kadaghan sa materyal",

  "production.setups.search": "Pangita og setup",

  "production.setups.searchOutput": "Pangita og output nga produkto",

  "production.setups.searchMaterial": "Pangita og materyal",

  "production.setups.componentsCount": "{count} ka materyal",

  "production.setups.revision": "Rev {revision}",

  "production.setups.revisionLabel": "Rebisyon",

  "production.setups.setActive": "I-aktibo",

  "production.setups.setInactive": "I-deactivate",

  "production.setups.save": "Tipigi ang setup",

  "production.setups.saving": "Nagtipig???",

  "production.setups.saveFailed": "Dili matipig ang setup sa produksiyon.",

  "production.setups.loadFailed": "Dili makarga ang mga setup sa produksiyon.",

  "production.setups.notFound": "Wala makita ang setup sa produksiyon.",

  "production.setups.invalidQuantity": "Isulod ang kadaghan nga labaw sa zero.",

  "production.setups.needName": "Isulod ang ngalan sa setup.",

  "production.setups.needOutput": "Pilia ang output nga produkto.",

  "production.setups.needMaterials": "Idugang labing menos usa ka materyal.",

  "production.setups.status.active": "Aktibo",

  "production.setups.status.inactive": "Dili aktibo",

  "production.setups.noProducts": "Walay nakitang produkto",

  "production.setups.noProductsDetail": "Sulayi ang laing pagpangita.",

  "production.setups.selectProduct": "Pilia",

  "production.setups.changeProduct": "Usba ang produkto",

  "production.setups.draftEmpty": "Idugang ang mga materyal alang sa output.",
  "production.setups.searchMaterialPlaceholder": "Pangita og materyal, SKU o barcode...",
  "production.setups.selectedMaterials": "Mga gipili nga materyal",
  "production.setups.selectedCount": "{count} ka materyal ang gipili",
  "production.setups.materialSelected": "Gipili",
  "production.setups.editMaterial": "Usba",
  "production.setups.requiredQuantity": "Gikinahanglan nga kadaghan",
  "production.setups.duplicateMaterial": "Napili na kana nga materyal.",
  "production.setups.materialAsOutputForbidden": "Dili mahimong gamiton ang output product isip materyal.",
  "production.setups.noEligibleMaterials": "Walay eligible nga materyal",
  "production.setups.noEligibleMaterialsDetail": "Markahi ang produkto isip ingredient (Can be used as ingredient) sa catalog.",
  "production.setups.noProductionIngredientsYet": "Wala pay production ingredients.",
  "production.setups.noProductionIngredientsDetail": "Markahi una ang produkto isip \"Can be used as production ingredient\" sa Products. Kinahanglan ang inventory tracking para sa ingredients.",
  "production.setups.manageProducts": "Manage products",
  "production.setups.materialNotEligible": "Tracked production ingredients ra ang pwede idugang. I-configure una ang produkto sa Products.",
  "production.setups.loadMoreMaterials": "Mag-load pa og materyal",
  "production.recipes.formLedeFirstTime": "Name the recipe, set standard yield, add ingredients ? then save to create the finished product.",
  "production.recipes.standardYield": "Standard yield",
  "production.recipes.outputCreatedOnSaveHint": "The finished product is created or linked when you save this recipe.",
  "production.recipes.saveAsRecipe": "Save as production recipe",
  "production.recipes.createOutputTitle": "Create output product",
  "production.recipes.outputMode": "Output product",
  "production.recipes.createNewOutput": "Create new output product",
  "production.recipes.useExistingOutput": "Use existing product",
  "production.recipes.outputProductName": "Product name",
  "production.recipes.standardProducedQty": "Standard produced quantity",
  "production.recipes.baseUnit": "Base unit",
  "production.recipes.canBeSold": "Can be sold?",
  "production.recipes.canBeIngredient": "Can be used as ingredient?",
  "production.recipes.sellingPrice": "Selling price",
  "production.recipes.category": "Category",
  "production.recipes.categoryNone": "No category",
  "production.recipes.estimatedMaterialCost": "Estimated material cost",
  "production.recipes.estimatedBatchCost": "Estimated batch material cost",
  "production.recipes.estimatedUnitCost": "{cost} / {uom}",
  "production.recipes.estimatedMargin": "Estimated margin: {amount} / pc ({percent}%)",
  "production.recipes.estimatedCostPartial": "Some ingredient costs are unknown ? estimate is partial.",
  "production.recipes.estimatedCostUnavailable": "Estimated material cost unavailable until ingredient acquisition costs are known.",
  "production.recipes.createProductAndSave": "Create product & save recipe",
  "production.recipes.createOutputFailed": "Could not create the output product.",
  "production.recipes.enableTrackingFailed": "Product was created, but inventory tracking could not be enabled. Open Inventory for this product and enable tracking, then Produce.",
  "production.recipes.needOutputName": "Enter a product name.",
  "production.recipes.invalidSellingPrice": "Enter a valid selling price.",
  "production.recipes.yes": "Yes",
  "production.recipes.no": "No",
  "production.recipes.standardYieldLabel": "Standard yield: {qty}",
  "production.recipes.produceAction": "Produce",
  "production.recipes.browseCatalogToEnable": "Browse catalog products",
  "production.recipes.showTaggedIngredientsOnly": "Show tagged ingredients only",
  "production.recipes.browseCatalogHint": "Pick a product ? it will be marked as an ingredient when you add it.",
  "production.recipes.willEnableIngredient": "Enable as ingredient",
  "production.recipes.enableIngredientFailed": "Could not mark this product as an ingredient.",
  "production.recipes.stockZeroUntilProduce": "Sell stock stays 0 until you Produce. Saving the recipe only creates the product and price.",

  "production.produce.title": "Himua",

  "production.produce.lede": "Gamita ang setup aron himoon nga stock ang mga materyal.",

  "production.produce.selectSetup": "Setup sa produksiyon",

  "production.produce.chooseSetup": "Pilia ang setup",

  "production.produce.noActiveSetups": "I-aktibo o paghimo og setup una.",

  "production.produce.outputQuantity": "Kadaghan sa output",

  "production.produce.scaleHint": "Mosunod ang kadaghan sa materyal sa output. Usba ang aktwal kung kinahanglan.",

  "production.produce.materials": "Mga materyal nga gigamit",

  "production.produce.expected": "Gilauman",

  "production.produce.actual": "Aktwal",

  "production.produce.available": "Anaa",

  "production.produce.availabilityOk": "Igo ang stock para sa gilauman nga paggamit.",
  "production.produce.required": "Gikinahanglan",
  "production.produce.shortBy": "Kulang og {quantity}",
  "production.produce.cannotProduce": "Dili makaproduce og {qty}.",
  "production.produce.cannotProduceShortage": "Dili makaproduce ? kulang ang stock sa usa o daghang ingredient.",
  "production.produce.addIngredient": "+ Pagdugang og ingredient",
  "production.produce.extraBadge": "Extra (niining run ra)",
  "production.produce.extraExceedsAvailable": "Molapas sa available stock ang {name} ({available}).",
  "production.produce.standardOutput": "Standard output",
  "production.produce.ingredientsCountLabel": "ka ingredient",
  "production.produce.maxProducible": "Maximum nga maproduce sa current stock: {qty}",
  "production.produce.successToast": "Napproduce: {qty} {name}.",
  "production.produce.submitWithQty": "Produce {qty}",

  "production.produce.availabilityShort": "Anaa ra ang {quantity}.",

  "production.produce.notes": "Mga nota",

  "production.produce.reference": "Reperensiya",

  "production.produce.expiration": "Petsa sa pagka-expire sa output",

  "production.produce.expirationRequired": "Gikinahanglan ang petsa sa expire niining nahimong produkto.",

  "production.produce.lotNumber": "Numero sa lot / batch",

  "production.produce.optional": "Opsiyonal",

  "production.produce.submit": "Irekord ang produksiyon",

  "production.produce.submitting": "Nagrekord???",

  "production.produce.saveFailed": "Dili marekord ang produksiyon.",

  "production.produce.invalidQuantity": "Isulod ang kadaghan nga labaw sa zero.",

  "production.runs.title": "Kasaysayan sa produksiyon",

  "production.runs.lede": "Mga na-post nga pagdagan sa produksiyon.",

  "production.runs.empty": "Wala pay pagdagan sa produksiyon",

  "production.runs.emptyDetail": "Magprodyus gikan sa setup aron makita ang kasaysayan.",

  "production.runs.loadFailed": "Dili makarga ang kasaysayan sa produksiyon.",

  "production.runs.notFound": "Wala makita ang pagdagan sa produksiyon.",

  "production.runs.detailLede": "Mga materyal ug na-post nga output.",

  "production.runs.materials": "Mga materyal",

  "production.runs.output": "Output",

  "production.runs.totalMaterialCost": "Kinatibuk-ang gasto sa materyal",

  "production.runs.outputUnitCost": "Unit cost sa output",

  "production.runs.costStatus": "Kahimtang sa gasto",

  "production.runs.costComplete": "Kompleto",

  "production.runs.costPartial": "Bahin",

  "production.runs.costUnavailable": "Wala",

  "production.runs.void": "I-void",

  "production.runs.voiding": "Nag-void???",

  "production.runs.voidConfirm": "I-void ba kini nga pagdagan ug ibalik ang inventory?",

  "production.runs.voidFailed": "Dili ma-void ang pagdagan sa produksiyon.",

  "production.runs.status.posted": "Na-post",

  "production.runs.status.voided": "Gi-void",

  "production.runs.prevPage": "Miaging panid",

  "production.runs.nextPage": "Sunod nga panid",

  "production.runs.pageOf": "Panid {page} sa {pages}",

  "openingStock.title": "Opening stock",

  "openingStock.optional": "Optional",

  "openingStock.addNow": "Add opening stock now",

  "openingStock.helper": "You can start with zero stock and receive inventory later.",

  "openingStock.quantity": "Opening quantity",

  "openingStock.unitCost": "Unit purchase cost",

  "openingStock.unitCostHelper": "What you paid per base inventory unit ??? not the selling price.",

  "openingStock.value": "Stock value",

  "openingStock.expiry": "Expiry date",

  "openingStock.batch": "Batch / Lot number",

  "openingStock.baseUnitHelper": "Opening stock is entered in {unit}.",

  "openingStock.expiryHelper": "Expiry is recorded for this opening stock lot.",

  "openingStock.editHint": "Use Inventory to adjust stock after the product is created.",

  "openingStock.quantityRequired": "Opening quantity is required.",

  "openingStock.quantityInvalid": "Opening quantity must be greater than zero.",

  "openingStock.unitCostRequired": "Unit cost is required for opening stock.",

  "openingStock.unitCostInvalid": "Unit cost must be greater than zero.",

  "openingStock.expiryRequired": "Expiry date is required for opening stock on expiration-tracked products.",

  "inventory.reasonStockCountPlaceholder": "Stock count correction",

  "incomingOrders.accept": "Dawata ang order",

  "incomingOrders.actionFailed": "Dili ma-update kini nga order.",

  "incomingOrders.backList": "Balik sa incoming orders",

  "incomingOrders.buyer": "Buyer",

  "incomingOrders.buyerUnknown": "Connected buyer",

  "incomingOrders.compact": "Incoming orders ({count})",

  "incomingOrders.decline": "Balibaran",

  "incomingOrders.declineNote": "Nota (opsyonal)",

  "incomingOrders.declineReason": "Rason sa pagbalibad",

  "incomingOrders.declineReason.cannotFulfillQuantity": "Dili matuman ang gidaghanon",

  "incomingOrders.declineReason.other": "Uban pa",

  "incomingOrders.declineReason.outOfStock": "Walay stock",

  "incomingOrders.declineReason.priceOrOrderIssue": "Problema sa presyo o order",

  "incomingOrders.declineReason.unableToFulfill": "Dili matuman",

  "incomingOrders.declineReasonOptional": "Opsyonal",

  "incomingOrders.deliverTo": "Ihatud / tumanon gikan sa",

  "incomingOrders.detailLede": "Susiha ang order snapshot gikan sa buyer. Ang pagdawat dili mag-usab sa inventory.",
  "incomingOrders.shortageWarning": "Requested quantity exceeds available stock.",
  "incomingOrders.shortageExample": "Requested {requested} / Available stock {atp} — confirm {confirm} or propose changes.",
  "incomingOrders.acceptBlockedShortage": "Exact accept is blocked while any line exceeds available stock. Propose changes instead.",
  "incomingOrders.proposeChanges": "Propose changes",
  "incomingOrders.proposeNoMaterialChanges": "Adjust at least one confirmed quantity before proposing changes.",
  "incomingOrders.stockAdjustmentRequired": "Stock adjustment required",
  "incomingOrders.stockAdjustmentDetail": "{shortageCount} of {totalCount} items does not have enough available stock.",
  "incomingOrders.stockAdjustmentHint": "Review the highlighted quantities and adjust the confirmed quantity before proposing changes.",
  "incomingOrders.stockAvailable": "Stock available",
  "incomingOrders.stockAvailableDetail": "All requested quantities are currently available.",
  "incomingOrders.stockAvailableHint": "Accepting the order will reserve these quantities.",
  "incomingOrders.colRequestedQty": "Requested qty",
  "incomingOrders.colOnHand": "On hand",
  "incomingOrders.colReserved": "Reserved",
  "incomingOrders.colAvailableStock": "Available stock",
  "incomingOrders.colConfirmQty": "Confirm qty",
  "incomingOrders.colProposedQty": "Proposed qty",
  "incomingOrders.colProposedLineTotal": "Proposed line total",
  "incomingOrders.changesProposedTitle": "Changes proposed",
  "incomingOrders.awaitingBuyerReview": "Awaiting buyer review",
  "incomingOrders.supplierProposedChanges": "Supplier proposed changes",
  "incomingOrders.buyerMustReviewProposal": "Buyer must review and accept these changes before the order is confirmed.",
  "incomingOrders.originalOrderTotal": "Original order total",
  "incomingOrders.proposedOrderTotal": "Proposed order total",
  "incomingOrders.proposalDifference": "Difference",
  "incomingOrders.withdrawProposal": "Withdraw proposal",
  "incomingOrders.unavailable": "Unavailable",
  "incomingOrders.detailTitle": "Incoming order",

  "incomingOrders.empty": "Wala pay incoming orders",

  "incomingOrders.emptyHelp": "Ang mga purchase order gikan sa connected buyers motunga dinhi.",

  "incomingOrders.filterAccepted": "Gidawat",

  "incomingOrders.filterAll": "Tanan",

  "incomingOrders.filterCompleted": "Nahuman",

  "incomingOrders.filterDeclined": "Gibalibaran",

  "incomingOrders.filterPending": "Naghulat",

  "incomingOrders.filterPreparing": "Giandam",

  "incomingOrders.lede": "Mga purchase order gikan sa connected buyers. Lain sa connection requests.",

  "incomingOrders.loadFailed": "Dili ma-load ang incoming orders.",

  "incomingOrders.markReady": "Markahi nga andam",
  "incomingOrders.markReadyRemaining": "Markahi ang nahabilin nga andam",
  "incomingOrders.prepareRemaining": "Andamon ang nahabilin",
  "incomingOrders.prepareRemainingItems": "Prepare remaining items",
  "incomingOrders.closeRemaining": "Close remaining",
  "incomingOrders.closeRemainingTitle": "Close remaining quantity?",
  "incomingOrders.closeRemainingBody":
    "The remaining items will be cancelled and this purchase order will be completed based on goods actually received.",
  "incomingOrders.closeRemainingReason": "Reason",
  "incomingOrders.closeRemainingConfirm": "Close remaining",
  "incomingOrders.goodReceivedValue": "Good received value",
  "incomingOrders.remainingCancelledValue": "Remaining qty/value being cancelled",
  "incomingOrders.paymentReceived": "Payment received",
  "incomingOrders.refundDue": "Refund due",
  "incomingOrders.statusCompletedRemainingCancelled": "Completed · Remaining quantity cancelled",
  "incomingOrders.shortClosed": "Short closed",
  "incomingOrders.finalAcceptedValue": "Final accepted value",
  "incomingOrders.balanceDue": "Balance due",
  "incomingOrders.ordered": "Ordered",
  "incomingOrders.cancelledRemaining": "Cancelled remaining",
  "incomingOrders.totalRemaining": "Total remaining",
  "incomingOrders.fulfillmentProgress": "Fulfillment progress",
  "incomingOrders.latestReceipt": "Latest goods receipt",
  "incomingOrders.receiptHistory": "Receipt history",
  "incomingOrders.viewReceiptDetails": "View receipt details",
  "incomingOrders.receiptDetailTitle": "Goods receipt",
  "incomingOrders.receiptNotFound": "Goods receipt was not found.",
  "incomingOrders.noBuyerReceipts": "No buyer goods receipts yet.",
  "incomingOrders.loadMoreReceipts": "Load more",
  "incomingOrders.receiptPosted": "Posted",
  "incomingOrders.receiptVoided": "Voided",
  "incomingOrders.colOrdered": "Ordered",
  "incomingOrders.colGoodReceived": "Good received",
  "incomingOrders.colDamaged": "Damaged",
  "incomingOrders.colMissing": "Missing / not delivered",
  "incomingOrders.colRemainingValue": "Remaining value",

  "incomingOrders.noMatch": "Walay nahiuyon nga order",

  "incomingOrders.noMatchHelp": "Sulayi ang laing ngalan sa buyer o PO number.",

  "incomingOrders.notFound": "Wala makita ang incoming order.",

  "incomingOrders.orderDate": "Petsa sa order",
  "incomingOrders.orderInfoTitle": "Impormasyon sa order",
  "incomingOrders.orderTotal": "Order total",

  "incomingOrders.review": "Susiha ang order",

  "incomingOrders.search": "Pangita pinaagi sa buyer o PO number",

  "incomingOrders.startPreparing": "Sugdi ang pag-andam",

  "incomingOrders.payBeforeConfirmTitle": "Confirm buyer payment",
  "incomingOrders.payBeforeConfirmBody":
    "Confirm you received the buyer's payment before starting fulfillment.",
  "incomingOrders.confirmPayBeforePayment": "Confirm payment received",
  "incomingOrders.buyerPaymentSubmitted": "Buyer submitted payment",
  "incomingOrders.waitingForBuyerPayment": "Waiting for buyer payment",
  "incomingOrders.waitingForBuyerPaymentHelp":
    "Ask the buyer to open this purchase order and submit payment proof.",

  "incomingOrders.statusAccepted": "Gidawat",

  "incomingOrders.statusAwaitingReceipt": "Naghulat sa receipt sa buyer",

  "incomingOrders.statusChangesProposed": "May gisugyot nga kausaban",

  "incomingOrders.statusCompleted": "Nahuman",

  "incomingOrders.statusDeclined": "Gibalibaran",

  "incomingOrders.statusFilter": "Status sa incoming order",

  "incomingOrders.statusPartiallyReceived": "Bahin nga nadawat",

  "incomingOrders.statusPending": "Naghulat",

  "incomingOrders.statusPreparing": "Giandam",

  "incomingOrders.statusReady": "Andam para sa pickup",

  "incomingOrders.statusReceivedWithIssues": "Nadawat nga may isyu",

  "incomingOrders.statusWithdrawn": "Gibawi",

  "incomingOrders.summary": "{products} produkto ?? {units} yunit",

  "incomingOrders.title": "Incoming orders",

  "incomingOrders.total": "Kinatibuk-an",

  "incomingOrders.unnamedPo": "Purchase order",

  "incomingOrders.viewOnly": "Makita nimo ang order, apan purchasing managers ra ang makatubag.",

  "inventory.title": "Inventory",

  "inventory.totalOnHand": "Kinatibuk-ang naay stock",

  "inventory.tracked": "Gi-track",
  "inventory.enablingTracking": "Enable tracking",
  "inventory.enableStock": "Enable stock",
  "inventory.enableCancel": "Cancel",
  "inventory.viewInventoryDetails": "View inventory details",
  "inventory.productSummary.title": "Product summary",
  "inventory.productSummary.open": "Product summary",
  "inventory.productSummary.close": "Close",
  "inventory.productSummary.sectionStock": "Stock",
  "inventory.productSummary.sectionConfig": "Configuration",
  "inventory.productSummary.expirationTracking": "Expiration tracking",
  "inventory.productSummary.expirationOn": "On",
  "inventory.productSummary.expirationOff": "Off",
  "inventory.productSummary.stopSellingDays": "Stop selling (days before expiry)",
  "inventory.productSummary.pendingReturn": "Pending return",
  "inventory.productSummary.daysValue": "{days} days",
  "inventory.productSummary.notSet": "—",
  "inventory.productSummary.loadingPolicy": "Loading sale policy…",
  "inventory.col.product": "Product",
  "inventory.col.unit": "Unit",
  "inventory.col.tracking": "Tracking",
  "inventory.col.openingQty": "Opening Qty",
  "inventory.col.purchaseCost": "Purchase Cost",
  "inventory.col.sellingPrice": "Selling Price",
  "inventory.col.available": "Available",
  "inventory.col.action": "Action",

  "inventory.trackingFilter": "Tracking status",
  "inventory.categoryFilter": "Categories",
  "inventory.brandFilter": "Brands",

  "inventory.tracksExpirationShort": "Tracks expiry",
  "inventory.missingExpirationShort": "Missing expiry",
  "inventory.expirationIncompleteShort": "Expiry information incomplete",

  "inventory.untrackedHint": "Ang not tracked pasabot nga naka-off ang inventory enforcement ??? dili zero stock.",

  "inventory.windowCustom": "Custom",

  "inventory.windowDays14": "14 ka adlaw",

  "inventory.windowDays30": "30 ka adlaw",

  "inventory.windowDays7": "7 ka adlaw",

  "inventory.windowExpired": "Expired",

  "inventory.writeOffHint": "Gamita ang rason nga Expired aron i-write off ang expired stock gikan sa gipili nga lot.",

  "invitations.accept": "Accept",

  "invitations.connectionRequestBody": "wants to connect with you",

  "invitations.connectionRequests": "Connection requests",

  "invitations.decline": "Decline",

  "invitations.openUtangInvites": "Open Utang invitations",

  "invitations.duplicateCount": "{count} pending from this person",

  "invitations.duplicateCountSent": "{count} pending to this person",

  "invitations.lede":

    "[CEB] Review who wants to connect with you and track requests you have sent. Connection is separate from Utang.",

  "invitations.receivedCount": "[CEB] {count} received",

  "invitations.sentCount": "[CEB] {count} sent",

  "invitations.requestedAt": "[CEB] Requested",

  "invitations.expiresAt": "[CEB] Expires",

  "invitations.utangCardTitle": "[CEB] Utang invitations",

  "invitations.utangCardHelp":

    "[CEB] Money-lending invites use a separate inbox from connection requests.",

  "invitations.sentEmptyTitle": "[CEB] No outgoing requests",

  "invitations.emptyHubTitle": "[CEB] No pending connection requests",

  "invitations.emptyHubBody":

    "[CEB] Add someone in People first, then request a connection from their profile when you are ready.",

  "invitations.openPeople": "[CEB] Open People",

  "invitations.emptyBody": "When someone sends you a connection request, it appears here.",

  "invitations.emptyTitle": "No pending connection requests",

  "invitations.personalUtangRequest": "Personal Utang request",

  "invitations.received": "Received",

  "invitations.respondHelp": "Accept and Decline need the invitation token from the invitation link. Listing alone does not expose the token.",

  "invitations.respondTitle": "Respond with invitation link",

  "invitations.sent": "Sent",

  "invitations.sentEmpty": "No outgoing pending invitations.",

  "invitations.someone": "Someone",

  "invitations.title": "Connection requests",

  "invitations.tokenLabel": "Invitation token",

  "invitations.tokenRequired": "Invitation token is required.",

  "invitations.utangSeparateHint": "Utang invitations are separate from connection requests.",

  "invitations.waitingResponse": "Waiting for response",

  "loading.label": "Nagkarga",

  "common.recordedBy": "Natala ni",

  "common.processedBy": "Giproseso ni",

  "common.createdBy": "Gibuhat ni",

  "common.orderedBy": "Gi-order ni",

  "common.receivedBy": "Nadawat ni",

  "common.by": "ni",

  "common.openedBy": "Gibuksan ni",

  "common.closedBy": "Gisirado ni",

  "common.cancelledBy": "Gikansela ni",

  "common.voidedBy": "Gibawi ni",

  "common.soldBy": "Gibaligya ni",

  "common.reversedBy": "Gibalik ni",

  "common.dispatchedBy": "Gipadala ni",

  "common.system": "System",

  "common.formerStaff": "Kanhi staff",

  "common.notAvailable": "Dili available",

  "common.voidedAt": "Oras sa pagbawi",

  "common.reason": "Rason",

  "orders.activity": "Aktibidad",

  "orders.activityReceived": "Nadawat ang order",

  "orders.activityAccepted": "Gidawat",

  "orders.activityRejected": "Gisalikway",

  "orders.activityCancelled": "Gikansela",

  "orders.activityReady": "Andam na",

  "orders.activityOutForDelivery": "Padulong na",

  "orders.activityDelivered": "Nahatod",

  "orders.activityCollected": "Nakolekta",

  "orders.activityCompleted": "Nahuman",

  "purchasing.receiptHistory": "Mga goods receipt",

  "purchasing.receiptHistoryEmpty": "Wala pay goods receipt.",

  "purchasing.receiptStatus.posted": "Na-post",

  "purchasing.receiptStatus.voided": "Na-reverse",

  "purchasing.reverseReceipt": "I-reverse ang receipt",

  "purchasing.reverseTitle": "I-reverse niining receipt?",

  "purchasing.reverseLede":

    "I-reverse ang na-post nga receipt ug kuhaon ang nadawat nga stock. Magpabilin ang orihinal nga receipt sa history.",

  "purchasing.reverseReason": "Rason",

  "purchasing.reverseReasonRequired": "Pagsulat og rason aron i-reverse ang receipt.",

  "purchasing.reverseConfirm": "I-reverse ang receipt",

  "purchasing.reverseCancel": "Kanselahon",

  "purchasing.reversing": "Gina-reverse???",

  "purchasing.reverseFailed": "Dili ma-reverse ang receipt.",

  "purchasing.reversedBy": "Gi-reverse ni",

  "purchasing.unitPurchaseCost": "Presyo sa pagpalit kada unit",

  "purchasing.lineTotal": "Kinatibuk-ang linya",

  "purchasing.orderTotal": "Kinatibuk-ang order",

  "purchasing.confirmedTotal": "Nakumpirma nga total",

  "purchasing.proposedTotal": "Gisugyot nga total",

  "purchasing.orderedValue": "Bili sa order",

  "purchasing.receiptValue": "Bili sa receipt",

  "purchasing.receivedGood": "Maayo nga nadawat",

  "purchasing.rejected": "Gisalikway",

  "purchasing.shortClosed": "Gikansela ang nahibilin",

  "purchasing.discrepancy": "Dili magkauyon",

  "purchasing.discrepancyNote": "Nota",

  "purchasing.purchaseInformation": "Impormasyon sa pagpalit",

  "purchasing.totalPurchaseCost": "Kinatibuk-ang gasto sa pagpalit",

  "purchasing.items": "Mga item",
  "purchasing.searchDirectLines": "Pangitaa ang items niining receipt",
  "purchasing.directLineFilter": "Direct purchase line filter",
  "purchasing.directFilterAll": "Tanang lines",
  "purchasing.directFilterWithExpiry": "Adunay expiry",
  "purchasing.directFilterWithoutExpiry": "Walay expiry",
  "purchasing.directLinesNoMatch": "Walay matching items",
  "purchasing.directLinesNoMatchDetail": "Sulayi ang laing search o ipakita ang tanang lines.",
  "purchasing.directLinesEmpty": "Walay items niining receipt",
  "purchasing.directLinesEmptyDetail": "Walay line items ning direct purchase.",
  "purchasing.directLinesTotal": "Total sa items",

  "inventory.movementType.openingStock": "Opening stock / unang stock",

  "inventory.movementType.directBuy": "Direct buy / direkta nga palit",

  "inventory.movementType.poReceipt": "PO receipt / resibo sa PO",

  "inventory.movementType.manualIncrease": "Stock adjustment — dugang",
  "inventory.movementType.manualDecrease": "Stock adjustment — bawas",
  "inventory.movementType.sale": "Baligya",

  "inventory.movementType.saleVoid": "Pagbalik gikan sa voided sale",

  "inventory.movementType.customerReturn": "Pagbalik sa kustomer",

  "inventory.movementType.transferOut": "Pagbalhin gawas",

  "inventory.movementType.transferIn": "Pagbalhin sulod",

  "inventory.movementType.transferCancel": "Pagbalik gikan sa kanselado nga transfer",
  "inventory.movementType.transferDamageHold": "Damaged transfer received",
  "inventory.movementType.transferDamageRecovery": "Returned damage recovered",
  "inventory.movementType.transferDamageReturnOut": "Damaged returned to source",
  "inventory.movementType.transferDamageReturnIn": "Damaged return received",
  "inventory.movementType.transferDamageWriteOff": "Confirmed damaged",
  "inventory.movementType.transferExceptionHold": "Wrong item received",
  "inventory.movementType.transferExceptionHoldWrongItem": "Wrong item received",
  "inventory.movementType.transferExceptionHoldWrongVariant": "Wrong variant received",
  "inventory.movementType.transferExceptionExpectedRestore": "Expected item restored",
  "inventory.movementType.transferExceptionActualOut": "Wrong item sent",
  "inventory.movementType.transferExceptionActualOutWrongItem": "Wrong item sent",
  "inventory.movementType.transferExceptionActualOutWrongVariant": "Wrong variant sent",
  "inventory.movementType.transferExceptionReturnOut": "Wrong item returned to source",
  "inventory.movementType.transferExceptionReturnOutWrongItem": "Wrong item returned to source",
  "inventory.movementType.transferExceptionReturnOutWrongVariant": "Wrong variant returned to source",
  "inventory.movementType.transferExceptionReturnIn": "Wrong item return received",
  "inventory.movementType.transferExceptionReturnRestock": "Wrong item return received",
  "inventory.movementType.transferExceptionReturnRestockWrongVariant": "Wrong variant return received",
  "inventory.movementType.transferExceptionRecovery": "Returned exception recovered",
  "inventory.movementType.transferExceptionWriteOff": "Confirmed non-sellable exception",
  "inventory.exceptionExpectedRestoreWhy":
    "{qty} {product} were recorded as sent but were not physically sent.",
  "inventory.exceptionReturnedFrom": "Returned from",
  "inventory.exceptionReceivedBy": "Received by",
  "inventory.exceptionWhy": "Why",

  "inventory.movementType.stockCountIncrease": "Stock count — dugang",
  "inventory.movementType.stockCountDecrease": "Stock count — bawas",
  "inventory.movementType.stockUse": "Paggamit sa stock",

  "inventory.movementType.stockUseVoid": "Pagbalik gikan sa voided stock use",

  "inventory.movementType.wasteLoss": "Basura / kawala",

  "inventory.movementType.wasteLossVoid": "Pagbalik gikan sa voided waste/loss",

  "inventory.movementType.productionMaterial": "Materyal sa produksiyon",

  "inventory.movementType.productionMaterialVoid": "Gibalik ang materyal sa produksiyon",

  "inventory.movementType.productionOutput": "Output sa produksiyon",

  "inventory.movementType.productionOutputVoid": "Gibalik ang output sa produksiyon",

  "inventory.movementType.other": "Lain nga lihok sa stock",

  "loading.preparingWorkspace": "[CEB] Preparing your workspace?",

  "loading.switchingWorkspace": "[CEB] Switching workspace?",

  "loading.updating": "[CEB] Updating?",

  "loading.working": "[CEB] Working?",

  "locale.cebPH": "Bisaya (Cebuano)",

  "locale.en": "English",

  "locale.filPH": "Filipino",

  "locale.hilPH": "Ilonggo (Hiligaynon)",

  "locale.iloPH": "Ilocano",

  "locale.label": "Pinulongan",

  "nav.backToManagerHome": "Balik sa Manager home",

  "nav.invitations": "Invitations",

  "nav.notifications": "Alerts",

  "nav.people": "People",

  "noLocation.detail": "Pangayo sa organization owner nga i-activate ang branch o i-assign ka sa accessible nga location.",

  "noLocation.lede": "Walay active nga branch para sa POS ang imong memberships.",

  "noLocation.title": "Walay accessible nga branch",

  "notFound.detail": "Dili bahin sa kini nga foundation ang route.",

  "notFound.home": "Balik sa home",

  "notFound.title": "Wala makita ang page",

  "notifications.archiveEmptyBody": "Notifications older than 30 days will appear here.",

  "notifications.archiveEmptyTitle": "No archived notifications yet.",

  "notifications.archiveLede": "Older activity is kept here for reference.",

  "notifications.archiveLoadMoreError": "Couldn?t load more notifications.",

  "notifications.archiveStatus.connected": "Connected",

  "notifications.archiveStatus.declined": "Declined",

  "notifications.archiveStatus.expired": "Expired",

  "notifications.archiveStatus.read": "Read",

  "notifications.archiveStatus.resolved": "Resolved",

  "notifications.archiveStatus.revoked": "Revoked",

  "notifications.archiveStatus.unread": "Unread",

  "notifications.archiveTitle": "Archived notifications",

  "notifications.connectionAcceptedPreview": "{name} accepted your connection request.",

  "notifications.connectionRequestPreview": "{name} wants to connect with you.",

  "notifications.connectionTitle": "Connection",

  "notifications.emptyBody": "Alerts about connection requests and Personal activity appear here.",

  "notifications.emptyTitle": "No notifications",

  "notifications.group.earlier": "Earlier",

  "notifications.group.today": "Today",

  "notifications.group.yesterday": "Yesterday",

  "notifications.lede": "Connection requests, Utang invitations, and Personal alerts.",

  "notifications.loadMore": "Load more",

  "notifications.markRead": "Mark read",

  "notifications.tabAll": "All",

  "notifications.tabUnread": "Unread",

  "notifications.title": "Notifications",

  "notifications.unread": "Unread",

  "notifications.unreadEmptyBody": "You're all caught up for the last 30 days.",

  "notifications.unreadEmptyTitle": "No unread notifications",

  "notifications.utangInviteAcceptedPreview": "{name} accepted your Utang invitation.",

  "notifications.utangInviteDeclinedPreview": "{name} declined your Utang invitation.",

  "notifications.utangInvitePreview": "{name} invited you to share an Utang record.",

  "notifications.utangInviteTitle": "Utang invitation",

  "notifications.viewArchived": "View archived notifications",



  "offline.blockedDiscount": "Kuhaa ang diskwento aron mahuman kini nga baligya offline.",

  "offline.blockedPriceOverride": "Gamita ang regular nga presyo aron mahuman kini nga baligya offline.",

  "offline.cachedBalanceNotice": "Gitipigan nga balanse. Mag-refresh kon makakonektar na.",

  "offline.cachedCatalogNotice": "Gitipigan nga produkto ang gipakita. Mag-refresh ang presyo kon makakonektar na.",

  "offline.cachedCustomersNotice": "Gitipigan nga customer ang gipakita. Mag-refresh ang balanse kon makakonektar na.",

  "offline.cashOnlyDetail": "Makahuman ka og Cash nga baligya bisan offline. Gitipigan sa device ug maga-sync kon makakonektar na.",

  "offline.cashOnlyTitle": "Offline ? Cash lang",

  "offline.coldStartLocked": "Konekta sa internet aron ma-verify kini nga device una gamiton ang offline POS data sa browser.",

  "offline.coldStartLockedTitle": "Naka-lock ang offline data",

  "offline.coldStartReconnect": "Sign in online usab aron andam ang offline access, unya mahimo nang mag-restart offline niining device.",

  "offline.customerEnqueueFailed": "Wala matipigan ang customer sa device. Sulayi pag-usab.",

  "offline.customerNotCached": "Wala kini natipigan nga customer sa device.",

  "offline.customerQueuedDetail": "Wala pa kini narekord sa server.",

  "offline.customerQueuedTitle": "Natipigan ang customer sa device",

  "offline.customerWillQueue": "Offline ka. Ang pag-save magpabilin sa device hangtod makakonektar ka pag-usab.",

  "offline.enqueueFailed": "Wala matipigan kini nga baligya sa device. Sulayi pag-usab.",

  "offline.internetRequiredDetail": "Kinahanglan og internet connection ang aksyon.",

  "offline.internetRequiredTitle": "Kinahanglan ang internet",

  "offline.notReady": "Kinahanglan og device ug abli nga shift nga nakonpirmar samtang online una makabaligya offline.",

  "offline.paymentEnqueueFailed": "Wala matipigan ang bayad sa device. Sulayi pag-usab.",

  "offline.paymentQueuedDetail": "Kompirmahon kini sa server batok sa tinuod nga balanse kon makakonektar na.",

  "offline.paymentQueuedTitle": "Natipigan ang bayad sa device",

  "offline.paymentWillQueue": "Offline ka. Ang bayad magpabilin sa device hangtod kompirmahon kini sa server.",

  "offline.personalCachedNotice": "Gitipigan nga utang ang gipakita. Mag-refresh kon makakonektar na.",

  "offline.personalContactWillQueue": "Offline ka. Magpabilin kini nga tawo sa device hangtod makakonektar ka.",

  "offline.personalEnqueueFailed": "Wala kini natipigan sa device. Sulayi pag-usab.",

  "offline.personalEntryWillQueue": "Offline ka. Magpabilin kini nga entry sa device hangtod makakonektar ka.",

  "offline.personalOwnerUnknown": "Ablihi ang Utang usa ka higayon samtang online, dayon mahimo na offline.",

  "offline.personalUtangWillQueue": "Offline ka. Magpabilin kini nga utang sa device hangtod makakonektar ka.",

  "offline.personalWaitingBadge": "Naghulat sa sync",

  "offline.pin.confirmLabel": "Kumpirma ang PIN",

  "offline.pin.confirmMismatch": "Dili magkatugma ang mga PIN.",

  "offline.pin.enrollAction": "I-save ang offline PIN",

  "offline.pin.enrollMessage": "Pili og 6-digit nga PIN aron ma-unlock ang offline data niini nga device human sa sign-out o restart.",

  "offline.pin.enrollTitle": "I-set ang offline PIN",

  "offline.pin.grantMissing": "Wala pa andam ang offline access niini nga device.",

  "offline.pin.insecureDevWarning": "Development mode: Offline PIN protection is insecure on this HTTP connection.",

  "offline.pin.invalidFormat": "Pagsulod og labing menos 6 ka digit.",

  "offline.pin.label": "Offline PIN",

  "offline.pin.locked": "Daghan kaayong sayop. Hulat ug sulayi pag-usab.",

  "offline.pin.notSignedIn": "Sign in online una sa dili pa mag-set og offline PIN.",

  "offline.pin.openEmulatorDevUrl": "Open http://127.0.0.1:5177",

  "offline.pin.selectIdentityHint": "Choose your profile, then enter your offline PIN.",

  "offline.pin.selectIdentityTitle": "Kinsa ang naggamit niining POS?",

  "offline.pin.unlockAction": "I-unlock",

  "offline.pin.unlockSubtitle": "Ibutang ang offline PIN aron maabli ang naka-save nga POS data niini nga device.",

  "offline.pin.unlockTitle": "I-unlock ang offline",

  "offline.pin.webCryptoUnavailable": "Offline PIN encryption requires a secure browser context. npm run dev sets up adb reverse automatically ? open http://127.0.0.1:5177 in the emulator browser (not http://10.0.2.2).",

  "offline.pin.wrong": "Sayop nga PIN. Sulayi pag-usab.",

  "offline.priceRefreshRequired": "Kumonektar una aron ma-refresh ang mga presyo sa dili pa mobaligya.",

  "offline.priceRefreshRequiredTitle": "Kinahanglan i-refresh ang mga presyo",

  "offline.queuedDetail": "Wala pa kini narekord sa server.",

  "offline.queuedNewSale": "Bag-ong baligya",

  "offline.queuedPending": "Awtomatiko nga maga-sync kini nga Cash nga baligya kon mobalik ang internet.",

  "offline.queuedReference": "Reperensiya sa device: {reference}",

  "offline.queuedTitle": "Natipigan ang baligya sa device",

  "offline.requiredCatalogImport": "Kinahanglan internet aron mag-import gikan sa business template o global catalog.",

  "online_required.catalog_product_create":

    "Kinahanglan internet ang paghimo og product aron masusi ang mga duplicate sa tibuok organization.",

  "online_required.catalog_product_identity_mutation":

    "Kinahanglan internet ang pag-usab sa ngalan, SKU, o barcode aron masusi ang mga duplicate sa tibuok organization.",

  "offline.requiredContextSwitch": "Kinahanglan internet aron mobalhin sa negosyo.",

  "offline.requiredCreditExtend": "Kinahanglan internet sa pagdugang utang.",

  "offline.requiredCreditReverse": "Kinahanglan internet sa pagbawi sa entry.",

  "offline.requiredCustomerLink": "Kinahanglan internet sa pag-link sa ExItS account.",

  "offline.requiredCustomerStatement": "Kinahanglan internet ang statement.",

  "offline.requiredCustomerStatus": "Kinahanglan internet sa pag-usab sa status sa customer.",

  "offline.requiredDeviceRegister": "Kinahanglan og internet ang pagparehistro niini nga device.",

  "offline.requiredDiscount": "Kinahanglan og internet ang diskwento.",

  "offline.requiredGCash": "Kinahanglan og internet ang GCash.",

  "offline.requiredHistory": "Kinahanglan internet ang purchase history.",

  "offline.requiredOpenShift": "Kinahanglan og internet ang pag-abli sa shift.",

  "offline.requiredPersonalContactLink": "Kinahanglan internet sa pag-link sa ExItS account niini nga tawo.",

  "offline.requiredPersonalTodoShare": "Kinahanglan internet sa pag-share sa to-do.",

  "offline.requiredPersonalUtangAdjustment": "Kinahanglan internet sa pag-tul-id sa balanse.",

  "offline.requiredPersonalUtangSettle": "Kinahanglan internet aron i-settle ning utang.",

  "offline.requiredPersonalOwnershipTransfer":

    "Kinahanglan internet aron dawaton o isalikway ang ownership.",

  "offline.requiredOrgOwnershipTransfer":

    "Kinahanglan internet aron magsugod o kanselahon ang pagbalhin sa ownership.",

  "offline.requiredPersonalUtangInvite": "Kinahanglan internet sa pag-share niini nga utang.",

  "offline.requiredPersonalUtangReminder": "Kinahanglan internet sa pagpadala og pahinumdom.",

  "offline.requiredPriceOverride": "Kinahanglan og internet ang pag-usab sa presyo.",

  "offline.requiredUtang": "Kinahanglan og internet ang utang.",

  "offline.shiftContinued": "Offline ? nagpadayon ang shift {shift}",

  "offline.todoCachedNotice": "Gitipigan nga to-do ang gipakita. Mag-refresh kon makakonektar na.",

  "offline.todoEnqueueFailed": "Wala natipigan ang to-do sa device. Sulayi pag-usab.",

  "offline.todoNoReminders": "Ang ExItS ang magpadala sa pahinumdom, busa moabot kini kon makakonektar na.",

  "offline.todoNotCached": "Wala kini nga to-do natipigan sa device.",

    "offline.requiredPersonalTodo": "To-dos need internet on this Web app.",

  "offline.requiredPersonalUtangRecord": "Recording utang needs internet on this Web app.",

  "offline.requiredPersonalPeople": "People changes need internet on this Web app.",

  "offline.todoWillQueue": "Offline ka. Magpabilin kini nga to-do sa device hangtod makakonektar ka.",

  "offline.tryAgain": "Sulayi pag-usab",

  "offline.unsupportedGrantSchema": "Daan na ang offline grant niini nga device. Sign in online usab aron i-refresh ang offline access.",

  "onboarding.business.applyFailed": "We couldn't apply this setup. Try again or skip for now.",

  "onboarding.business.lede": "Pick defaults that match how your store sells. This is not the product catalog step.",

  "onboarding.business.notProducts": "Starter products are offered next and stay optional.",

  "onboarding.business.preset.bullet.fastSell": "Fast cashier selling",

  "onboarding.business.preset.bullet.inventory": "Inventory-ready",

  "onboarding.business.preset.bullet.retailUnits": "Common retail units",

  "onboarding.business.preset.bullet.utangIfPlan": "Customer Utang available if your plan allows it",

  "onboarding.business.preset.general.blurb": "A balanced setup for everyday retail selling.",

  "onboarding.business.preset.general.title": "General Retail",

  "onboarding.business.preset.grocery.blurb": "Good for small grocery and convenience-style shops.",

  "onboarding.business.preset.grocery.title": "Mini Grocery",

  "onboarding.business.preset.hardware.blurb": "Good for hardware and construction supply shops.",

  "onboarding.business.preset.hardware.title": "Hardware",

  "onboarding.business.preset.pharmacy.blurb": "Good for drugstore-style retail with careful stock tracking.",

  "onboarding.business.preset.pharmacy.title": "Pharmacy",

  "onboarding.business.preset.restaurant.blurb": "Good for food service and quick counter selling.",

  "onboarding.business.preset.restaurant.title": "Restaurant",

  "onboarding.business.preset.sariSari.blurb": "Good for neighborhood stores selling daily essentials.",

  "onboarding.business.preset.sariSari.title": "Sari-sari Store",

  "onboarding.business.title": "Choose a business setup",

  "onboarding.business.useSetup": "Use this setup",

  "onboarding.lede": "A few optional steps help your store start selling faster. You can skip any step.",

  "onboarding.loadErrorDetail": "Check your connection and try again. Your business and subscription are already saved.",

  "onboarding.loadErrorTitle": "Could not load setup",

  "onboarding.loading": "Loading setup?",

  "onboarding.missingOrgDetail": "Sign in to your organization account to continue setup.",

  "onboarding.missingOrgTitle": "Business context required",

  "onboarding.notRequiredDetail": "This business does not have an open setup checklist. You can start selling anytime.",

  "onboarding.notRequiredTitle": "Setup not required",

  "onboarding.org.address": "Address",

  "onboarding.org.city": "City",

  "onboarding.org.contactEmail": "Contact email",

  "onboarding.org.contactPhone": "Contact number",

  "onboarding.org.country": "Country",

  "onboarding.org.displayName": "Store display name",

  "onboarding.org.lede": "Add a few details now so your store is ready for customers. You can change these later in Settings.",

  "onboarding.org.postalCode": "Postal code",

  "onboarding.org.region": "Region / province",

  "onboarding.org.saveContinue": "Save & continue",

  "onboarding.org.saveFailed": "We couldn't save these settings. Try again or skip for now.",

  "onboarding.org.skipHint": "Skipping does not cancel your business, subscription, or POS access.",

  "onboarding.org.title": "Set up your business",

  "onboarding.products.addStarter": "Add starter products",

  "onboarding.products.empty": "No starter product templates are available for this business type yet. You can start with an empty catalog.",

  "onboarding.products.importFailed": "Starter products couldn't be added. Retry or start with an empty catalog.",

  "onboarding.products.lede": "Import a starter catalog so you are not creating every common item by hand.",

  "onboarding.products.previewTitle": "Sample products",

  "onboarding.products.productCount": "{count} products",

  "onboarding.products.selectRequired": "Choose a starter template first, or start empty.",

  "onboarding.products.startEmpty": "Start empty",

  "onboarding.products.title": "Add starter products",

  "onboarding.progressLabel": "Setup progress",

  "onboarding.ready.actionFailed": "Something went wrong. Try again, or use Finish later.",

  "onboarding.ready.addProducts": "Add products",

  "onboarding.ready.nextStepsTitle": "Sa dili pa ang unang baligya",

  "onboarding.ready.nextStepsDetail": "I-register ang device kung gikinahanglan, ablihi ang cashier shift, dugangi ang opening stock, dayon baligya.",

  "onboarding.ready.openShift": "Ablihi ang cashier shift",

  "onboarding.ready.openingStock": "Pagdugang ug opening stock",

  "onboarding.ready.addStaff": "Imbitaha ang staff",

  "onboarding.ready.businessApplied": "Business setup applied",

  "onboarding.ready.businessCreated": "Business created",

  "onboarding.ready.businessFallback": "Your business",

  "onboarding.ready.businessSkipped": "Business setup skipped",

  "onboarding.ready.finishLater": "Finish later",

  "onboarding.ready.orgSaved": "Business details saved",

  "onboarding.ready.orgSkipped": "Business details skipped",

  "onboarding.ready.productsAdded": "Starter products added",

  "onboarding.ready.productsEmpty": "Started with an empty catalog",

  "onboarding.ready.setUpBranch": "Set up a store branch",

  "onboarding.ready.startSelling": "Start selling",

  "onboarding.ready.title": "Your business is ready",

  "onboarding.retry": "Try again",

  "onboarding.skipForNow": "Skip for now",

  "onboarding.startSetup": "Start setup",

  "onboarding.step.business": "Business",

  "onboarding.step.organization": "Organization",

  "onboarding.step.products": "Products",

  "onboarding.step.ready": "Ready",

  "onboarding.title": "Set up your business",

  "orders.accept": "Accept",

  "orders.addressLine1": "Address",

  "orders.addressLine2": "Address line 2",

  "orders.availabilityIn": "In stock",

  "orders.availabilityLow": "Low stock",

  "orders.availabilityOut": "Out of stock",

  "orders.availabilityUntracked": "Available",

  "orders.backToQueue": "Back to orders",

  "orders.backToShop": "Back to shop",

  "orders.branch": "Branch",

  "orders.branchUnavailableTitle": "Dili available ang branch",

  "orders.branchUnavailableDetail": "Kini nga storefront link nagtudlo sa branch nga dili available para sa pag-order.",

  "orders.cancel": "Cancel",

  "orders.cartEmptyDetail": "Add products from the shop before checking out.",

  "orders.cartEmptyTitle": "Cart is empty",

  "orders.checkoutTitle": "Checkout",

  "orders.city": "City",

  "orders.complete": "Complete",

  "orders.delivery": "Delivery",

  "orders.deliveryAddress": "Delivery address",

  "orders.deliveryFee": "Delivery fee",

  "orders.deliveryFieldsRequired": "Enter recipient, address, and valid coordinates for delivery.",

  "orders.deliveryNotes": "Delivery notes",

  "orders.deliveryUnavailable": "Delivery is not available for this location.",

  "orders.emptyBuyerDetail": "Makita dinhi ang imong mga order sa naka-konektang tindahan.",

  "orders.emptySellerDetail": "Makita dinhi ang bag-ong customer orders.",

  "orders.emptyTitle": "Walay order",

  "orders.error": "Error sa mga order",

  "orders.feeServerAuthoritative": "Delivery fee is calculated by the server. The client does not invent fees.",

  "orders.filterAll": "Tanan",

  "orders.filterIssues": "Isyu",

  "orders.filterLabel": "Mga filter sa order",

  "orders.filterNew": "Bag-o",

  "orders.filterPreparing": "Ginaandam",

  "orders.filterReady": "Andam",

  "orders.fulfillmentType": "Fulfillment",

  "orders.items": "items",

  "orders.latitude": "Latitude",

  "orders.longitude": "Longitude",

  "orders.markCollected": "Mark collected",

  "orders.markDelivered": "Mark delivered",

  "orders.markReady": "Mark ready",

  "orders.missingBuyerIdentity": "Signed-in user id is required to place an order.",

  "orders.missingLinkedCustomer": "Your account is not linked to this store yet. Open Stores and finish linking, then try again.",

  "orders.noLiveTracking": "Order status updates when you refresh. Continuous live tracking is not provided.",

  "orders.noProductsDetail": "No storefront products match this branch or search.",

  "orders.noProductsTitle": "No products",

  "orders.notFound": "Order not found",

  "orders.notFoundHelp": "The order may have been removed or you may not have access.",

  "orders.open": "Open",

  "orders.openQueue": "Mga order sa customer",

  "orders.outForDelivery": "Out for delivery",

  "orders.paused": "Paused",

  "orders.paymentCash": "Cash",

  "orders.paymentGCash": "GCash (manual)",

  "orders.paymentMethod": "Payment method",

  "orders.paymentStatus": "Payment status",

  "orders.paymentUtang": "Utang",
  "orders.paymentSection": "Payment",
  "orders.amountDue": "Amount due",
  "orders.cashReceived": "Cash received",
  "orders.change": "Change",
  "orders.confirmCashReceived": "Confirm Cash Received",
  "orders.confirmGCashReceived": "Confirm GCash Received",
  "orders.paymentNotReceived": "Payment Not Received",
  "orders.paymentAwaitingVerification": "Awaiting verification",
  "orders.gcashManuallyConfirmed": "GCash payment manually confirmed by seller",
  "orders.paymentPaid": "Paid",
  "orders.paymentConfirmed": "Payment confirmed",
  "orders.paymentUnpaid": "Unpaid",
  "orders.paymentGCashShort": "GCash",
  "orders.utangSettledOnComplete": "Utang is recorded as business credit when the order is completed.",
  "orders.cashReceivedRequired": "Enter the cash received. It must cover the full amount due.",

  "orders.pickup": "Pickup",

  "orders.placeOrder": "Place order",

  "orders.placing": "Placing?",

  "orders.quotingFee": "Calculating delivery fee?",

  "orders.readyForPickup": "Ready for pickup",

  "orders.recipientName": "Recipient name",

  "orders.recipientPhone": "Phone",

  "orders.refreshStorefront": "Refresh storefront",

  "orders.reject": "Reject",

  "orders.rejectDeliveryUnavailable": "Delivery unavailable",

  "orders.rejectNotes": "Notes",

  "orders.rejectOther": "Other",

  "orders.rejectOutOfStock": "Out of stock",

  "orders.rejectReason": "Reject reason",

  "orders.rejectStoreTooBusy": "Store too busy",

  "orders.rejectUnableToFulfill": "Unable to fulfill",

  "orders.retry": "Sulayi pag-usab",

  "orders.reviewOrder": "Review order",

  "orders.searchProducts": "Search products",

  "orders.sellerLede": "Dawata ug i-fulfill ang online pickup ug delivery orders.",

  "orders.sellerTitle": "Mga order sa customer",

  "orders.startPreparing": "Start preparing",

  "orders.statusAccepted": "Accepted",

  "orders.statusCancelled": "Cancelled",

  "orders.statusCollected": "Collected",

  "orders.statusCompleted": "Completed",

  "orders.statusDelivered": "Delivered",

  "orders.statusNew": "New",

  "orders.statusOutForDelivery": "Out for delivery",

  "orders.statusPreparing": "Preparing",

  "orders.statusReady": "Ready",

  "orders.statusReadyPickup": "Ready for pickup",

  "orders.statusRejected": "Rejected",

  "orders.stockConflict": "Some items are no longer available. Refresh the storefront and update your cart.",

  "orders.stockConflictTitle": "Stock changed",

  "orders.subtotal": "Subtotal",

  "orders.total": "Total",

  "orders.viewDetails": "View details",

  "operations.nav.aria": "Operations navigation",

  "operations.nav.group.control": "Control",

  "operations.nav.group.customers": "Customers",

  "operations.nav.group.daily": "Daily",

  "operations.nav.group.insights": "Insights",

  "operations.nav.group.operations": "Operations",

  "operations.nav.group.stock": "Stock",

  "operations.nav.group.utility": "Settings",

  "operations.shell.operations": "Operations",

  "operations.shell.productName": "Pinoy Business POS",

  "org.action.branchesDetail": "Address, oras, ug pickup o delivery",

  "org.action.businessQrDetail": "Show the public Business QR for this organization",

  "org.action.catalogDetail": "Mga produkto, presyo, ug kategoriya",

  "org.action.devicesDetail": "Optional browser registration and authorized device management",

  "org.action.inviteDetail": "Imbitaha ang staff sa organisasyon gamit ang recovery email",

  "org.action.startSellingDetail": "Ablihi ang sell floor kung andam na ang device ug shift",

  "org.action.workspaceDetail": "Pagpili og laing organisasyon o sanga",

  "org.badge": "Admin",

  "org.body": "Ang Organization Web / admin experience bulag sa POS Manager operations. Ang Invite staff kinahanglan og Owner membership authority.",

  "org.branchesLink": "Branches",

  "org.businessQr.back": "Back to organization",

  "org.businessQr.connectHint": "Use this to identify or connect with this business.",

  "org.businessQr.copyBusinessId": "Kopyaha ang Business ID",

  "store.landing.lede": "You're visiting this business on ExItS.",

  "store.landing.branchLede": "Ginaabli nimo ang usa ka piho nga branch storefront sa ExItS.",

  "store.landing.signIn": "Pag-sign in",

  "store.landing.signInExisting": "Already have an account? Sign in",

  "store.landing.createAccount": "Paghimo og account",

  "store.landing.newVisitorInvite":

    "{storeName} shared this QR to invite you. Create a free Personal account to connect as their customer ? you'll confirm before anything is linked.",

  "store.landing.continueStore": "Padayon sa tindahan",

  "store.landing.continueFailed": "Dili mabuksan ang tindahan karon. Sulayi pag-usab kung online.",

  "store.landing.linkConsentHint":

    "Ang pagbukas sa tindahan dili hilom nga muhimo kanimo staff o tag-iya. Kinahanglan gihapon ang customer-link consent.",

  "store.landing.unavailableTitle": "Dili available ang tindahan",

  "store.landing.unavailableDetail": "Dili makita o dili available kini nga tindahan.",

  "store.landing.invalidId": "Dili balido ang link sa tindahan.",

  "store.landing.invalidBranch": "Dili balido ang link sa branch storefront.",

  "store.landing.loadErrorDetail": "Dili ma-load ang tindahan. Sulayi pag-usab kung online.",

  "store.landing.offlineTitle": "Offline ka",

  "store.landing.offlineDetail": "Konektaha ang internet aron mabuksan kini nga tindahan.",

  "store.landing.orderingUnavailable": "Karon dili available ang pag-order niini nga tindahan.",

  "store.landing.staffTitle": "Gamita ang Personal account",

  "store.landing.staffDetail":

    "Dili mabuksan sa Organization staff session ang Personal customer stores. Pag-sign in gamit ang Personal ExItS account.",

  "store.landing.signInPersonal": "Pag-sign in isip Personal",

  "store.install.title": "I-install ang ExItS",

  "store.install.detail": "Idugang ang ExItS sa home screen para mas paspas. Opsiyonal ? mahimo kang magpadayon sa browser.",

  "store.install.accept": "I-install ang ExItS",

  "store.install.dismiss": "Dili karon",

  "store.install.continueBrowser": "Padayon sa browser",

  "org.businessQr.copyStoreLink": "Kopyaha ang store link",

  "org.businessQr.imageAlt": "Business ExItS QR code",

  "org.businessQr.lede": "Your organization's public ExItS identity.",

  "org.businessQr.loadErrorDetail": "Try again when you are online.",

  "org.businessQr.loadErrorTitle": "Could not load Business QR",

  "org.businessQr.noOrg": "No organization is selected.",

  "org.businessQr.shareText": "Business ExItS ID:",

  "org.businessQr.title": "Business QR",

  "org.cashHandlingLink": "Cash handling",

  "org.cashHandlingLinkDetail": "Mga lagda sa opening ug closing cash count ug denominations",

  "org.emptyDetail": "I-assign ang Owner, Manager, o Cashier POS roles para sa pagbaligya. Ang bug-at nga administration magpabilin niining surface.",

  "org.emptyTitle": "Admin experience",

  "org.group.administration": "Administrasyon",

  "org.group.insights": "Insights",

  "org.group.operations": "Mga operasyon",

  "org.group.today": "Karon sa usa ka tan-aw",

  "org.group.plan": "Plan",

  "org.plan.usageTitle": "Usage",

  "org.group.workspace": "Lugar sa trabaho",

  "org.lede": "Home sa Owner ug administrator ? tan-awa ang adlaw karon, insights, ug organization tools.",

  "org.more.back": "Balik sa More",

  "org.more.customers": "Mga customer",

  "org.more.dashboard": "Dashboard",

  "org.more.devices": "Gitugotan nga devices",

  "org.more.finishSetup": "Finish setup",

  "org.more.group.insights": "Mga insight sa tindahan",

  "org.more.group.operations": "Operasyon",

  "org.more.group.organization": "Negosyo",

  "org.more.group.settings": "Mga setting sa app",

  "org.more.inventory": "Imbentaryo",

  "org.more.lede": "Ubang POS tool ug setting para niining organisasyon.",

  "org.more.organization": "Organisasyon",

  "org.more.preferences": "Mga preference",

  "org.more.purchasing": "Pagpalit",

  "org.more.reports": "Mga report",

  "org.more.returns": "Mga return",

  "org.more.shifts": "Mga shift",

  "org.more.staff": "Dumala sa staff",

  "org.more.suppliers": "Mga supplier",

  "org.more.expenses": "Mga Gasto sa Negosyo",

  "org.more.receiveStock": "Dawata ang stock",

  "org.more.transfers": "Mga transfer",
  "org.more.awaitingInspection": "Return inspection",
  "org.more.branchRequests": "Branch requests",

  "org.more.expiringLots": "Mga lot / expiry",

  "org.more.stockMovements": "Mga lihok sa stock",

  "warehouse.title": "Bodega",

  "warehouse.lede": "Operasyon para sa {branch}",

  "warehouse.ledeFallback": "Operasyon sa bodega",

  "warehouse.quickActions": "Daling aksyon",

  "warehouse.action.receiveStock": "Dawata ang stock",

  "warehouse.action.transferStock": "I-transfer ang stock",

  "warehouse.action.inventory": "Imbentaryo",

  "warehouse.action.purchaseOrders": "Mga purchase order",

  "warehouse.action.suppliers": "Mga supplier",

  "warehouse.incoming": "Umaabot",

  "warehouse.incomingEmpty": "Walay naghulat",

  "warehouse.incomingEmptyDetail": "Ang umaabot nga transfer ug purchase order nga kinahanglan aksyon makita dinhi.",

  "warehouse.fromBranch": "Tinubdan nga branch",

  "warehouse.stockAlerts": "Mga alerto sa stock",

  "warehouse.lowStock": "Gamay nga stock",

  "warehouse.expiredLots": "Mga lot nga expired",

  "warehouse.nearExpiryLots": "Hapit ma-expire",

  "warehouse.pendingTransfers": "{count} pending nga transfer",

  "warehouse.loading": "Nag-load sa bodega...",

  "warehouse.loadError": "Dili ma-load ang overview sa bodega.",

  "expense.title": "Mga Gasto sa Negosyo",

  "expense.orgScopeNote": "Mga gasto sa negosyo para niini nga organisasyon.",

  "expense.scope.label": "Sakop",

  "expense.scope.allBranches": "Tanang assigned nga branch",

  "expense.scope.organization": "Mga gasto sa organisasyon",

  "expense.scope.allExpenses": "Tanang gasto",

  "expense.scope.createLabel": "Irekord batok sa",

  "expense.offline": "Kinahanglan og koneksyon sa internet ang mga gasto.",

  "expense.recordExpense": "Irekord ang gasto",

  "expense.recordLede": "Irekord ang gasto sa negosyo. Dili na kini ma-edit human ma-rekord.",

  "expense.categories": "Mga kategoriya sa gasto",

  "expense.categoriesLede": "Iorganisa ang mga gasto. Ang inactive kategoriya magpabilin sa history apan dili magamit sa bag-ong gasto.",

  "expense.backList": "Balik sa mga gasto",

  "expense.loading": "Nagkarga sa mga gasto???",

  "expense.loadingCategories": "Nagkarga sa mga kategoriya???",

  "expense.errorTitle": "Mga Gasto",

  "expense.loadFailed": "Dili makarga ang mga gasto.",

  "expense.categoriesLoadFailed": "Dili makarga ang mga kategoriya sa gasto.",

  "expense.empty": "Wala pay narekord nga gasto.",

  "expense.emptyDetail": "Irekord dinhi ang abang, utilities, ug uban pang gasto.",

  "expense.emptyReadonly": "Wala pay gasto para niini nga organisasyon.",

  "expense.emptyFiltered": "Walay gasto nga mohaum niini nga mga filter.",

  "expense.emptyFilteredDetail": "Sulayi ang laing status, paagi sa bayad, petsa, o numero sa gasto.",

  "expense.prevPage": "Miagi",

  "expense.nextPage": "Sunod",

  "expense.pageOf": "Panid {page} sa {pages}",

  "expense.filter.status": "Kahimtang",

  "expense.filter.payment": "Paagi sa bayad",

  "expense.filter.expenseNumber": "Pangitaa ang numero sa gasto",

  "expense.filter.expenseNumberPlaceholder": "EXP-???",

  "expense.filter.fromDate": "Gikan sa petsa",

  "expense.filter.toDate": "Hangtod sa petsa",

  "expense.filter.all": "Tanan",

  "expense.status.recorded": "Narekord",

  "expense.status.voided": "Na-void",

  "expense.status.unknown": "Wala mailhi",

  "expense.payment.cash": "Cash",

  "expense.payment.manualGCash": "Manwal nga GCash",

  "expense.payment.unknown": "Wala mailhi",

  "expense.category": "Kategoriya",

  "expense.category.unknown": "Kategoriya",

  "expense.category.active": "Aktibo",

  "expense.category.inactive": "Dili aktibo",

  "expense.categoryPlaceholder": "Pilia ang kategoriya",

  "expense.category.creating": "Nagmugna???",

  "expense.category.deactivateConfirm": "I-deactivate ba kini nga kategoriya? Magpabilin kini sa history apan dili mapili para sa bag-ong gasto.",

  "expense.amount": "Kantidad",

  "expense.paymentMethod": "Paagi sa bayad",

  "expense.expenseDate": "Petsa sa gasto",

  "expense.description": "Deskripsyon",

  "expense.payee": "Nakadawat",

  "expense.optional": "opsyonal",

  "expense.gCashReference": "Reperensya sa GCash",

  "expense.recording": "Nagrekord???",

  "expense.recordedTitle": "Narekord ang gasto",

  "expense.recordedLede": "Ang numero sa gasto gihatag sa server.",

  "expense.viewExpense": "Tan-awa ang gasto",

  "expense.recordAnother": "Irekord ang lain",

  "expense.immutableHint": "Dili na ma-edit ang gasto human ma-rekord. I-void ug irekord ang puli kung kinahanglan og koreksyon.",

  "expense.noActiveCategories": "Kinahanglan og kategoriya sa gasto una nimo irekord ang gasto.",

  "expense.noActiveCategoriesDetail": "Paghimo una og aktibong kategoriya sama sa Abang o Kuryente.",

  "expense.createCategory": "Paghimo og kategoriya",

  "expense.editCategory": "Usba ang kategoriya",

  "expense.deactivate": "I-deactivate",

  "expense.reactivate": "I-reactivate",

  "expense.save": "Tipigi",

  "expense.cancel": "Kanselahon",

  "expense.manageDenied": "Wala kay permiso sa pagdumala sa mga gasto.",

  "expense.networkError": "Sayop sa network. Susihon ang koneksyon ug sulayi pag-usab.",

  "expense.recordFailed": "Dili marekord ang gasto.",

  "expense.categoryCreateFailed": "Dili mamugna ang kategoriya.",

  "expense.categoryUpdateFailed": "Dili ma-update ang kategoriya. I-refresh ug sulayi pag-usab kung nausab kini.",

  "expense.categoryDeactivateFailed": "Dili ma-deactivate ang kategoriya.",

  "expense.categoryReactivateFailed": "Dili ma-reactivate ang kategoriya.",

  "expense.categoriesEmpty": "Wala pay kategoriya sa gasto.",

  "expense.categoriesEmptyDetail": "Paghimo og kategoriya una nimo irekord ang gasto.",

  "expense.categoriesEmptyReadonly": "Walay available nga kategoriya.",

  "expense.detailLede": "Rekord sa gasto sa organisasyon.",

  "expense.noEdit": "Dili ma-edit ang narekord nga gasto.",

  "expense.notFound": "Wala makita ang gasto.",

  "expense.voidExpense": "I-void ang gasto",

  "expense.voidTitle": "I-void ang gasto?",

  "expense.voidLede": "Ang pag-void magpabilin niini sa history apan kuhaon kini sa aktibo/net nga total sa gasto.",

  "expense.voidReason": "Rason sa void",

  "expense.voidConfirm": "I-void ang gasto",

  "expense.voiding": "Nag-void???",

  "expense.voidFailed": "Dili ma-void ang gasto.",

  "expense.voidedSection": "Na-void",

  "expense.recordReplacement": "Irekord ang puli",

  "expense.summary.net": "Netong gasto",

  "expense.summary.gross": "Narekord nga gasto",

  "expense.summary.voided": "Na-void nga gasto",

  "expense.summary.recordedCount": "{count} narekord",

  "expense.summary.voidedCount": "{count} na-void",

  "expense.summary.byCategory": "Sumala sa kategoriya",

  "expense.summary.byPayment": "Sumala sa paagi sa bayad",
  "expense.summary.shareOfTotal": "{percent}% of recorded",

  "expense.validation.categoryRequired": "Pilia ang kategoriya.",

  "expense.validation.amountInvalid": "Isulod ang kantidad nga labaw sa zero.",

  "expense.validation.descriptionRequired": "Gikinahanglan ang deskripsyon.",

  "expense.validation.descriptionTooLong": "Taas ra kaayo ang deskripsyon.",

  "expense.validation.payeeTooLong": "Taas ra kaayo ang nakadawat.",

  "expense.validation.gCashRefTooLong": "Taas ra kaayo ang reperensya sa GCash.",

  "expense.validation.dateRequired": "Gikinahanglan ang petsa sa gasto.",

  "expense.validation.scopeRequired": "Pilia asa irekord ang gasto.",
  "expense.validation.voidReasonRequired": "Gikinahanglan ang rason sa void.",

  "expense.validation.categoryNameRequired": "Gikinahanglan ang ngalan sa kategoriya.",

  "org.more.title": "Dugang pa",

  "org.nav.aria": "Nabigasyon sa organisasyon",

  "org.nav.catalog": "Catalog",

  "org.nav.home": "Home",

  "org.nav.more": "Dugang",

  "org.nav.inventory": "Imbentaryo",
  "org.nav.stockStatus": "Stock status",
  "org.nav.awaitingInspection": "Return inspection",

  "org.nav.warehouse": "Warehouse",

  "org.nav.transfers": "Mga transfer",
  "org.nav.branchRequests": "Branch requests",

  "org.nav.purchasing": "Pagpalit",

  "admin.shell.productName": "Pinoy Business POS",

  "admin.shell.manageBusiness": "Manage Business",

  "admin.shell.railMark": "MB",

  "admin.nav.aria": "Manage Business navigation",

  "admin.nav.group.overview": "Overview",

  "admin.nav.group.organization": "Organization",

  "admin.nav.group.business": "Business",

  "admin.nav.group.review": "Review",

  "admin.nav.group.security": "Security",

  "admin.nav.group.settings": "Settings",

  "admin.nav.overview": "Overview",
  "admin.nav.profile": "Organization profile",
  "admin.nav.documentsPrinting": "Documents & Printing",
    "orgSubscription.planCurrent": "Current plan",

  "orgSubscription.selectPlan": "Select",

  "orgSubscription.selectedPlan": "Selected",

  "orgSubscription.previewGainedFeatures": "Features you would gain",

  "orgSubscription.reviewTitle": "Review plan change",

  "orgSubscription.reviewCurrentPlan": "Current plan",

  "orgSubscription.reviewNewPlan": "New plan",

  "orgSubscription.reviewBillingCycle": "Billing cycle",

  "orgSubscription.reviewCurrentPrice": "Current price",

  "orgSubscription.reviewNewPrice": "New price",

  "orgSubscription.reviewEffective": "Effective",

  "orgSubscription.reviewEffectiveImmediate": "Human makumpirma ang bayad",

  "orgSubscription.reviewEffectiveRenewal": "At next renewal ({date})",

  "orgSubscription.reviewLimitsTitle": "Capacity changes",

  "orgSubscription.reviewLimitRow": "{label}: {current} â†’ {target}",

  "orgSubscription.continueToPayment": "Padayon sa bayad",

  "orgSubscription.scheduleDowngrade": "Schedule downgrade",

  "orgSubscription.backToPlans": "Back to plans",

  "orgSubscription.simulatedPaymentTitle": "Simulated payment",

  "orgSubscription.simulatedPaymentDetail": "BillingMode is Simulated. This is not a real payment gateway.",

  "orgSubscription.simulatedAmountDue": "Amount due",

  "orgSubscription.simulatedMethod": "Demo payment method",

  "orgSubscription.simulatedMethodValue": "ExItS Local Validation card",

  "orgSubscription.simulateSuccess": "Simulate successful payment",

  "orgSubscription.simulateFailure": "Simulate failed payment",

  "orgSubscription.submitting": "Workingâ€¦",

  "orgSubscription.upgradeSuccess": "Plan upgraded successfully.",

  "orgSubscription.downgradeSuccess": "Downgrade scheduled successfully.",

  "orgSubscription.paymentFailedTitle": "Wala masugdi ang bayad",

  "orgSubscription.paymentFailedDetail": "Your plan and entitlements were not changed. You can try again or choose another plan.",

  "orgSubscription.changeError": "Could not change the plan right now.",

  "orgSubscription.billingModeLabel": "Billing mode",

  "orgSubscription.billingModeSimulated": "Secure checkout",

  "orgSubscription.invoicesTitle": "Kasaysayan sa billing",

  "orgSubscription.invoiceSimulated": "Subscription",

  "orgSubscription.historyTitle": "Recent plan-change payments",

"orgProfile.title": "Organization profile",
  "orgProfile.lede": "Business name, contact details, and public organization ID.",
  "orgProfile.editShort": "Edit",
  "orgProfile.copyId": "Copy ID",
  "orgProfile.copyFailed": "Could not copy organization ID.",
  "orgProfile.contactTitle": "Contact details",
  "orgProfile.incompleteTitle": "Add missing business details",
  "orgProfile.incompleteBody":
    "A phone number and full address help receipts, documents, and supplier connections.",
  "orgProfile.incompleteAction": "Complete profile",
  "orgProfile.addressCountryOnly": "Country only ({country}) â€” add street and city.",
  "orgProfile.section.basics": "Basics",
  "orgProfile.section.contact": "Contact",
  "orgProfile.section.address": "Address",
  "orgProfile.edit": "Edit organization profile",
  "orgProfile.editTitle": "Edit organization profile",
  "orgProfile.save": "Save",
  "orgProfile.cancel": "Cancel",
  "orgProfile.saved": "Organization profile saved.",
  "orgProfile.saveFailed": "Could not save organization profile.",
  "orgProfile.nameRequired": "Business name is required.",
  "orgProfile.orgRequired": "Organization required",
  "orgProfile.orgRequiredDetail": "Open Manage Business for an organization first.",
  "orgProfile.loadFailed": "Could not load organization profile",
  "orgProfile.loadFailedDetail": "Refresh and try again.",
  "orgProfile.publicIdPending": "Public ID pending",
  "orgProfile.fields.logoUrl": "Logo URL",
  "orgProfile.fields.businessName": "Business name",
  "orgProfile.fields.businessPhone": "Business phone",
  "orgProfile.fields.businessEmail": "Business email",
  "orgProfile.fields.address": "Business address",
  "orgProfile.fields.addressLine1": "Address line 1",
  "orgProfile.fields.addressLine2": "Address line 2",
  "orgProfile.fields.city": "City",
  "orgProfile.fields.region": "Region",
  "orgProfile.fields.postalCode": "Postal code",
  "orgProfile.fields.countryCode": "Country code",
  "documentsPrinting.resetDone": "Document settings reset.",
  "documentsPrinting.reset": "Reset to defaults",
  "documentsPrinting.saved": "Document settings saved.",
  "documentsPrinting.save": "Save settings",
  "documentsPrinting.showPoReference": "Show PO reference",
  "documentsPrinting.showDamagedQuantity": "Show damaged quantity",
  "documentsPrinting.showExpectedDelivery": "Show expected delivery",
  "documentsPrinting.showNotes": "Show notes",
  "documentsPrinting.showDiscount": "Show discount",
  "documentsPrinting.showSku": "Show SKU",
  "documentsPrinting.showPaymentMethod": "Show payment method",
  "documentsPrinting.showCashier": "Show cashier",
  "documentsPrinting.showCustomerAddress": "Show customer address",
  "documentsPrinting.showCustomerName": "Show customer name",
  "documentsPrinting.documentTitle": "Document title",
  "documentsPrinting.showSalesDisclaimer": "Show sales BIR-safe disclaimer",
  "documentsPrinting.showPageNumber": "Show page number",
  "documentsPrinting.showBusinessContact": "Show business contact in footer",
  "documentsPrinting.customFooterText": "Custom footer text",
  "documentsPrinting.showCustomFooter": "Show custom footer",
  "documentsPrinting.showBranchAddress": "Show branch address",
  "documentsPrinting.showBranchName": "Show branch name",
  "documentsPrinting.showWebsite": "Show website",
  "documentsPrinting.showBusinessEmail": "Show business email",
  "documentsPrinting.showBusinessPhone": "Show business phone",
  "documentsPrinting.showBusinessAddress": "Show business address",
  "documentsPrinting.showBusinessName": "Show business name",
  "documentsPrinting.showLogo": "Show logo",
  "documentsPrinting.grnSection": "Goods Receipt",
  "documentsPrinting.poSection": "Purchase Order",
  "documentsPrinting.salesSection": "Sales / Customer Purchase Summary",
  "documentsPrinting.footerSection": "Footer",
  "documentsPrinting.headerSection": "Header",
  "documentsPrinting.readOnly": "You can view document settings. Owner or Admin can edit.",
  "documentsPrinting.orgRequiredDetail": "Open Manage Business for an organization first.",
  "documentsPrinting.orgRequired": "Organization required",
  "documentsPrinting.lede": "Organization defaults for printable business documents. Display settings never change transaction data.",
  "documentsPrinting.title": "Documents & Printing",
  "staffBusinessProfile.title": "Staff member",
  "staffBusinessProfile.section": "Business profile",
  "staffBusinessProfile.edit": "Edit business profile",
  "staffBusinessProfile.editTitle": "Edit business profile",
  "staffBusinessProfile.save": "Save changes",
  "staffBusinessProfile.cancel": "Cancel",
  "staffBusinessProfile.saved": "Business profile saved.",
  "staffBusinessProfile.saveFailed": "Could not save business profile.",
  "staffBusinessProfile.department": "Department",
  "staffBusinessProfile.jobTitle": "Position / Job title",
  "staffBusinessProfile.departmentPlaceholder": "Select or add department",
  "staffBusinessProfile.jobTitlePlaceholder": "Select or add position",
  "staffBusinessProfile.catalogSearch": "Searchâ€¦",
  "staffBusinessProfile.catalogEmpty": "No matches",
  "staffBusinessProfile.createDepartment": "Add â€œ{value}â€",
  "staffBusinessProfile.createJobTitle": "Add â€œ{value}â€",
  "staffBusinessProfile.unsavedTitle": "Discard unsaved changes?",
  "staffBusinessProfile.unsavedDetail": "You have unsaved changes. Close anyway?",
  "staffBusinessProfile.unsavedConfirm": "Discard",
  "staffBusinessProfile.unsavedCancel": "Keep editing",
  "staffBusinessProfile.workPhone": "Work phone",
  "staffBusinessProfile.workEmail": "Work email",
  "staffBusinessProfile.availableAsContact": "Use organization contact",
  "staffBusinessProfile.yes": "Yes",
  "staffBusinessProfile.no": "No",
  "staffBusinessProfile.manageAccess": "Manage POS access",
  "staffBusinessProfile.viewProfile": "Staff profile",
  "staffBusinessProfile.missing": "Staff member not found",
  "staffBusinessProfile.missingDetail": "Choose a staff member from the list.",
  "staffBusinessProfile.loadFailed": "Could not load business profile",
  "staffBusinessProfile.loadFailedDetail": "Refresh and try again.",

  "admin.nav.areas": "Areas",

  "admin.nav.branchesWarehouses": "Branches & Warehouses",

  "admin.nav.staff": "Staff",

  "admin.nav.roles": "Roles & Permissions",

  "admin.nav.devices": "Devices",

  "admin.nav.cashHandling": "Cash Handling",
  "admin.nav.connectedCommerce": "Connected Commerce",

  "admin.nav.businessQr": "Business QR",

  "admin.nav.dashboard": "Dashboard",

  "admin.nav.reports": "Reports",

  "admin.nav.ownership": "Ownership Transfer",

  "admin.nav.subscription": "Subscription & Billing",
  "admin.nav.taxCompliance": "Tax compliance",
  "admin.nav.audit": "Governance audit",
  "admin.nav.salesDocuments": "Sales documents",
  "orgTax.salesDocumentsLink": "Sales documents",
  "orgSales.title": "About your sales records",
  "orgSales.subtitle": "Education only. Acknowledgment is not a compliance approval.",
  "orgSales.actionNeeded": "Review needed",
  "orgSales.acknowledged": "Acknowledged",
  "orgSales.ownerRequired": "The business owner needs to review how ExItS currently handles sales documents.",
  "orgSales.currentDocument": "Current document: Transaction Summary",
  "orgSales.disclaimer": "NOT A BIR INVOICE — FOR TRANSACTION REFERENCE ONLY",
  "orgSales.invoicingNotEnabled": "Tax-document invoicing is not enabled for this business.",
  "orgSales.body1": "ExItS currently creates a Transaction Summary for business and customer record purposes.",
  "orgSales.body2": "The Transaction Summary is for transaction reference. It is not an official tax invoice.",
  "orgSales.body3": "Tax settings used for calculations do not enable tax-document issuance.",
  "orgSales.body4": "Your acknowledgment records that you reviewed this information. It does not enable tax-document issuance.",
  "orgSales.checkbox": "I understand how ExItS currently handles sales documents.",
  "orgSales.continue": "Continue",
  "orgSales.version": "Education version",
  "orgSales.complianceTitle": "Compliance review",
  "orgSales.complianceReview": "Compliance review",
  "orgSales.issuance": "Tax-document issuance",
  "orgSales.issuanceEnabledUnavailable": "Capability enabled. Tax-document issuance is not currently available in this runtime.",
  "orgSales.issuanceDisabled": "Disabled. Tax-document issuance is not currently available.",
  "orgSales.implementation": "Tax-document runtime",
  "orgSales.implementationUnavailable": "Not currently available",
  "orgSales.implementationAvailable": "The server reports the runtime flag as available.",
  "orgSales.taxConfiguration": "Tax configuration",
  "orgSales.taxConfigurationOn": "Enabled",
  "orgSales.taxConfigurationOff": "Not enabled",
  "orgSales.requestReview": "Request review",
  "orgSales.requestRecorded": "A review request is already recorded for this business.",
  "orgSales.requestHint": "Requesting review does not approve compliance or enable tax-document issuance.",
  "orgSales.taxLink": "Tax compliance",
  "orgSales.loadError": "Could not load sales-document education",
  "orgSales.loadErrorDetail": "Check your connection and try again.",
  "orgSales.retry": "Retry",
  "orgSales.noOrganization": "No organization is selected.",
  "orgSales.loading": "Loading sales-document education",
  "orgSales.requested": "Review requested",
  "orgTax.title": "Tax compliance",
  "orgTax.subtitle": "Registration details and readiness for review. This is configuration, not a certification.",
  "orgTax.readinessTitle": "Overall readiness",
  "orgTax.progress": "{done} of {total} checklist items complete",
  "orgTax.blockingTitle": "Blocking reasons",
  "orgTax.businessRegistration": "Business registration",
  "orgTax.registeredName": "Registered taxpayer name",
  "orgTax.maskedTin": "TIN",
  "orgTax.setupStatus": "Setup status",
  "orgTax.tinInput": "TIN",
  "orgTax.tinPlaceholder": "Enter TIN to save. It is not shown again.",
  "orgTax.tinPrivacy": "After you save, only a masked TIN is shown.",
  "orgTax.branches": "Branch compliance",
  "orgTax.branchesEmpty": "No active branches yet.",
  "orgTax.branchName": "Branch",
  "orgTax.birBranchCode": "BIR branch code",
  "orgTax.branchNotes": "Notes",
  "orgTax.edit": "Edit",
  "orgTax.registrations": "Registration records",
  "orgTax.registrationsEmpty": "No registration records yet.",
  "orgTax.registrationType": "Registration type",
  "orgTax.referenceNumber": "Reference number",
  "orgTax.status": "Status",
  "orgTax.recordedAt": "Recorded",
  "orgTax.addRegistration": "Add registration",
  "orgTax.exitsStatus": "ExItS compliance readiness",
  "orgTax.taxConfigurationOn": "Tax configuration is enabled for review.",
  "orgTax.taxConfigurationOff": "Tax configuration is not enabled.",
  "orgTax.issuanceUnavailable": "Tax document issuance is not available in this runtime. Completing the checklist records readiness for review.",
  "orgTax.readyYes": "Ready for activation review",
  "orgTax.readyNo": "Not ready for activation review",
  "orgTax.done": "Done",
  "orgTax.pending": "Pending",
  "orgTax.submitReadiness": "Submit readiness for review",
  "orgTax.saved": "Saved",
  "orgTax.submitted": "Submitted for review",
  "orgTax.documentsLink": "Documents and printing",
  "orgTax.loading": "Loading tax compliance",
  "orgTax.loadError": "Could not load tax compliance",
  "orgTax.loadErrorDetail": "Check your connection and try again.",
  "orgTax.retry": "Retry",
  "orgTax.noOrganization": "No organization is selected.",
  "orgTax.save": "Save",
  "orgTax.cancel": "Cancel",
  "orgTax.reg.PosPermitToUse": "POS permit to use",
  "orgTax.reg.CasRegistration": "CAS registration",
  "orgTax.reg.EisCertification": "EIS certification record",
  "orgTax.reg.EisPermitToTransmit": "EIS permit to transmit",
  "orgTax.reg.Other": "Other",
  "orgAudit.title": "Governance audit",
  "orgAudit.subtitle": "Append-only organization governance history. This is not POS sales history.",
  "orgAudit.from": "From",
  "orgAudit.to": "To",
  "orgAudit.actor": "Actor",
  "orgAudit.actorPlaceholder": "Actor",
  "orgAudit.action": "Action",
  "orgAudit.actionPlaceholder": "Action",
  "orgAudit.outcome": "Outcome",
  "orgAudit.outcomeAll": "All outcomes",
  "orgAudit.branch": "Branch",
  "orgAudit.branchAll": "All branches",
  "orgAudit.targetType": "Target type",
  "orgAudit.apply": "Apply filters",
  "orgAudit.clear": "Clear filters",
  "orgAudit.when": "When",
  "orgAudit.columnActor": "Actor",
  "orgAudit.columnAction": "Action",
  "orgAudit.columnTarget": "Target",
  "orgAudit.columnOutcome": "Outcome",
  "orgAudit.columnSummary": "Summary",
  "orgAudit.emptyTitle": "No audit records",
  "orgAudit.emptyDetail": "Nothing matches these filters.",
  "orgAudit.loadError": "Could not load the audit trail",
  "orgAudit.loadErrorDetail": "Check your connection and try again.",
  "orgAudit.retry": "Retry",
  "orgAudit.noOrganization": "No organization is selected.",
  "orgAudit.previous": "Previous",
  "orgAudit.next": "Next",
  "orgAudit.page": "Page {page} of {pages}",

  "orgSubscription.title": "Subscription & Billing",

  "orgSubscription.lede": "Ang imong ExItS plan, paggamit batok sa plan limits, ug billing status.",
  "orgSubscription.openFromOverview": "Ablihi ang Subscription & Billing",
  "orgSubscription.tabsAria": "Subscription and billing sections",

  "orgSubscription.tab.overview": "Overview",

  "orgSubscription.tab.plan": "Plan & Usage",

  "orgSubscription.tab.billing": "Billing",

  "orgSubscription.tab.invoices": "Invoices",

  "orgSubscription.deniedTitle": "Owner access required",

  "orgSubscription.deniedDetail":
    "Ang organization Owner lamang makakita sa subscription ug billing details.",

  "orgSubscription.loading": "Ginakarga ang imong subscriptionâ€¦",

  "orgSubscription.loadError": "Wala makarga ang imong subscription",

  "orgSubscription.loadErrorDetail": "Susiha ang koneksyon ug sulayi pag-usab human sa pila ka gutlo.",

  "orgSubscription.noSubscription": "Wala pay subscription",

  "orgSubscription.noSubscriptionDetail":
    "Kini nga organization wala pay ExItS subscription para sa Pinoy Business POS.",

  "orgSubscription.plan": "Plan",

  "orgSubscription.status": "Status",

  "orgSubscription.billingCycle": "Billing cycle",

  "orgSubscription.nextPayment": "Sunod nga bayad",

  "orgSubscription.amount": "Kasabutang presyo",

  "orgSubscription.notAvailable": "Wala",

  "orgSubscription.action.changePlan": "Usba ang plan",

  "orgSubscription.action.manageBilling": "Manage billing",

  "orgSubscription.usageTitle": "Paggamit sa plan",

  "orgSubscription.pendingChange": "Naka-schedule nga pag-usab sa plan",

  "orgSubscription.pendingChangeDetail": "Magsugod ang {plan} sa {date}.",

  "orgSubscription.pendingChangeDetailNoDate": "Naka-schedule na nga magsugod ang {plan}.",

  "orgSubscription.featuresTitle": "Unsa ang naapil sa imong plan",

  "orgSubscription.feature.customerCredit": "Customer credit (Utang)",

  "orgSubscription.feature.advancedReports": "Advanced reports",

  "orgSubscription.feature.export": "Data export",

  "orgSubscription.featureIncluded": "Naapil",

  "orgSubscription.featureUnavailable": "Wala niini nga plan",

  "orgSubscription.limitsTitle": "Paggamit batok sa plan limits",

  "orgSubscription.nearLimitTitle": "Hapit na maabot ang plan limit",

  "orgSubscription.nearLimitDetail":
    "Hapit na nimo maabot ang plan limit. Susiha ang plan sa dili pa magdugang.",

  "orgSubscription.atLimitTitle": "Naabot na ang plan limit",

  "orgSubscription.atLimitDetail":
    "Nagamit na ang tanan nga gitugot niini nga plan. Itandi ang mga plan sa ubos sa dili pa magdugang.",

  "orgSubscription.plansTitle": "Mga available nga plan",

  "orgSubscription.plansEmpty": "Wala pay laing plan nga naka-publish karon.",

  "orgSubscription.planUpgrade": "Mas taas nga plan",

  "orgSubscription.planDowngrade": "Mas ubos nga plan",

  "orgSubscription.planLimits":
    "Branches {branches} Â· Staff {staff} Â· Devices {devices} Â· Areas {areas}",

  "orgSubscription.compare": "Susiha ang epekto",

  "orgSubscription.comparing": "Ginasusi ang epektoâ€¦",

  "orgSubscription.previewError": "Wala masusi ang epekto niini nga plan karon.",

  "orgSubscription.previewBlockedTitle": "Dili pa mapadapat kini nga plan",

  "orgSubscription.previewBlockedDetail":
    "Ang imong paggamit karon labaw sa gitugot sa {plan}. Walay giusab. Pagkunhod usa sa paggamit, o pabilin sa imong karon nga plan.",

  "orgSubscription.previewOkTitle": "Walay nagbabag nga conflict",

  "orgSubscription.previewOkDetail": "Ang imong paggamit karon mohaum sa {plan}.",

  "orgSubscription.previewLostFeatures": "Mga feature nga mawala",

  "orgSubscription.billingManagedTitle": "Secure nga subscription checkout",

  "orgSubscription.billingManagedDetail":
    "Pilia ang plan, susiha ang kantidad, unya padayon sa secure nga payment provider. Walay tinuod nga bayad sa test mode. Dili subscription payment ang baligya sa tindahan.",

  "orgSubscription.invoicesEmptyTitle": "Walay invoice nga ikapakita",

  "orgSubscription.invoicesEmptyDetail":
    "Dinhi makita ang nakumpirma nga subscription payment. Dili invoice sa subscription ang baligya sa tindahan ug utang sa supplier.",

  "admin.nav.preferences": "Preferences",

  "admin.nav.lockedPro": "Available on Pro",

  "admin.mobile.aria": "Manage Business mobile navigation",

  "admin.mobile.home": "Home",

  "admin.mobile.manage": "Manage",

  "admin.mobile.review": "Review",

  "admin.mobile.more": "More",

  "admin.manageHub.title": "Manage",

  "admin.manageHub.lede": "Organization structure and access.",

  "admin.moreHub.title": "More",

  "admin.moreHub.lede": "Business configuration, security, and settings.",

  "admin.context.aria": "Usage context",

  "admin.context.usageTitle": "Plan usage",

  "admin.context.branches": "Branches",

  "admin.context.areas": "Areas",

  "admin.context.devices": "Devices",

  "org.nav.orders": "Mga order",

  "org.nav.sell": "Pagbaligya",

  "org.noPayChrome": "Dili gipakita dinhi ang Bayad ug sell-floor checkout.",

  "org.notifications.close": "Isira ang mga pahibalo",

  "org.notifications.emptyDetail": "Motungha dinhi ang bag-ong mga alerto sa negosyo.",

  "org.notifications.emptyTitle": "Walay pahibalo",

  "org.notifications.lede": "Mga alerto sa negosyo para niini nga organisasyon ? suppliers, orders, ug customer links.",

  "org.notifications.loadErrorDetail": "Sulayi pag-usab kung naka-online ka.",

  "org.notifications.loadErrorTitle": "Dili ma-load ang mga pahibalo",

  "org.notifications.markRead": "Markahi nga nabasa",

  "org.notifications.open": "Ablihi",

  "org.notifications.tabAll": "Tanan",

  "org.notifications.tabUnread": "Wala pa mabasa",

  "org.notifications.title": "Mga pahibalo",

  "org.notifications.unread": "Wala pa mabasa",

  "org.notifications.unreadEmptyDetail": "Naabot ka na. Balhina ngadto sa Tanan aron tan-awon ang naunang mga pahibalo.",

  "org.notifications.unreadEmptyTitle": "Walay wala pa mabasang pahibalo",

  "org.overviewOffline": "Konektaha aron i-refresh ang overview karon.",

  "org.overviewOpenDashboard": "Ablihi ang bug-os nga dashboard",

  "org.today.noSales": "No sales yet today",

  "org.attention.title": "Needs attention",

  "org.attention.clear": "No management issues need attention",

  "org.attention.branchCapacity": "Branch capacity full",

  "org.attention.deviceCapacity": "Device capacity full",

  "org.attention.areaCapacity": "Area capacity full",

  "org.glance.title": "Organization at a glance",

  "org.glance.locations": "Locations",

  "org.glance.locationsBreakdown": "{retail} Retail ?? {warehouse} Warehouse",

  "org.glance.areas": "Areas",

  "org.glance.staff": "Staff",

  "org.glance.devices": "Devices",

  "org.actions.title": "Quick actions",

  "org.ownershipTransfer.back": "Balik",

  "org.ownershipTransfer.cancel": "Kanselahon ang transfer",

  "org.ownershipTransfer.cancelConfirm": "Kanselahon ang tanyag",

  "org.ownershipTransfer.cancelDetail":

    "Kuhaon ang tanyag. Ikaw gihapon ang tag-iya.",

  "org.ownershipTransfer.cancelFailed": "Dili makansela kini nga ownership transfer.",

  "org.ownershipTransfer.cancelTitle": "Kanselahon ang transfer ngadto kang {name}?",

  "org.ownershipTransfer.changeTarget": "Usilsa",

  "org.ownershipTransfer.confirmBulletDataStays":

    "Magpabilin sa organisasyon ang profile, staff, inventory, baligya, ug suppliers.",

  "org.ownershipTransfer.confirmBulletExpires":

    "Mao-expire ang tanyag sa petsa nga gitakda sa server kung dili dawaton.",

  "org.ownershipTransfer.confirmBulletLeave":

    "Mohawa ka sa organisasyon human makompleto ang transfer.",

  "org.ownershipTransfer.confirmBulletNotTransferred":

    "Dili mabalhin ang Personal data, Personal Utang, paagi sa bayad, POS-local roles, ug device registrations.",

  "org.ownershipTransfer.confirmBulletOwner":

    "Human dawaton, ang nakadawat mahimong Organization Owner.",

  "org.ownershipTransfer.confirmBulletRecipientAccept":

    "Kinahanglan dawaton sa nakadawat ang tanyag sa ilang Personal account.",

  "org.ownershipTransfer.createdAt": "Gi-request niadtong {date}",

  "org.ownershipTransfer.errorDetail":

    "Dili ma-load ang status sa ownership transfer. Susiha ang koneksyon ug sulayi pag-usab.",

  "org.ownershipTransfer.errorTitle": "Dili ma-load ang ownership transfer",

  "org.ownershipTransfer.expiresAt": "Mo-expire sa {date}",

  "org.ownershipTransfer.initiateHint":

    "Ibutang ang Personal ExItS ID sa nakadawat o i-paste ang Personal QR payload, dayon i-resolve sa dili pa mangayo.",

  "org.ownershipTransfer.keepPending": "Ipadayon nga pending",

  "org.ownershipTransfer.lede":

    "Itanyag ang ownership niini nga organisasyon ngadto sa laing Personal ExItS account. Kinahanglan dawaton sa nakadawat.",

  "org.ownershipTransfer.noOrg": "Walay gipili nga organisasyon.",

  "org.ownershipTransfer.pendingHint":

    "Nagpaabot nga dawaton sa nakadawat. Mahimo nimo kini kanselahon samtang pending pa.",

  "org.ownershipTransfer.request": "Mangayo og transfer",

  "org.ownershipTransfer.requestConfirm": "Ipadala ang ownership offer",

  "org.ownershipTransfer.requestFailed": "Dili mangayo niini nga ownership transfer.",

  "org.ownershipTransfer.requestTitle": "Ibalhin ang ownership ngadto kang {name}?",

  "org.ownershipTransfer.resolve": "I-resolve",

  "org.ownershipTransfer.resolveFailed": "Dili ma-resolve kana nga Personal identity.",

  "org.ownershipTransfer.resolvedTitle": "Target sa transfer",

  "org.ownershipTransfer.retry": "Sulayi pag-usab",

  "org.ownershipTransfer.staleConflict":

    "Nausab ang transfer. Na-refresh ang page ? susiha pag-usab.",

  "org.ownershipTransfer.statusPending": "Pending",

  "org.ownershipTransfer.targetHint":

    "Personal account ra ang makadawat og ownership. Dili valid dinhi ang organization staff login.",

  "org.ownershipTransfer.targetLabel": "Personal ExItS ID o QR",

  "org.ownershipTransfer.targetPlaceholder": "EX-____-____ o exits://qr/?",

  "org.ownershipTransfer.targetRequired": "Ibutang ang Personal ExItS ID o QR payload.",

  "org.ownershipTransfer.tile": "Ibalhin ang ownership",

  "org.ownershipTransfer.title": "Ibalhin ang ownership",

  "org.title": "Manage business",

  "pageHeader.infoChip": "Info",

  "pageHeader.infoToggle": "Page information",

  "people.add": "[CEB] Add",

  "people.add.cancel": "[CEB] Cancel",

  "people.add.cannotAddSelf": "[CEB] You cannot add yourself.",

  "people.add.alreadyAdded": "{name} is already in your People list.",

  "people.add.alreadyAddedTitle": "Already added",

  "people.add.openExisting": "Open person",

  "people.add.confirm": "[CEB] Add person",

  "people.add.exitsId": "[CEB] ExItS ID",

  "people.add.exitsIdPlaceholder": "[CEB] EX-____-____",

  "people.add.find": "[CEB] Find person",

  "people.add.identityFound": "[CEB] Identity found",

  "people.add.lede": "[CEB] Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.add.notFound": "[CEB] No matching ExItS identity was found.",

  "people.add.requiredId": "[CEB] Enter an exact ExItS ID.",

  "people.add.scanHint": "[CEB] Paste the QR payload into ExItS ID, then find the person.",

  "people.connectionInbox": "Connection requests",

  "people.connectionInboxBadge": "{count} pending",

  "people.connectionInboxHelp": "Review incoming and outgoing connection requests.",

  "people.add.scanQr": "[CEB] Scan QR",

  "people.addPerson": "[CEB] Add person",

  "people.newTitle": "[CEB] Add person",

  "people.backToList": "[CEB] Back to People",

  "people.createKindTitle": "[CEB] Person type",

  "people.createKindLede":

    "[CEB] Choose without ExItS ID or link a Personal ExItS identity. Requesting a connection is a separate step.",

  "people.createKindWalkIn": "[CEB] Without ExItS ID",

  "people.createKindWalkInHint": "[CEB] Name and optional contact only. No ExItS account link.",

  "people.createKindExits": "[CEB] With ExItS Personal ID",

  "people.createKindExitsHint":

    "[CEB] Scan or enter their Personal ExItS ID to add them to your list.",

  "people.createKindChange": "[CEB] Change type",

  "people.formLedeWalkIn":

    "[CEB] Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.formLedeExits":

    "[CEB] Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.sectionBasics": "[CEB] Basics",

  "people.sectionDetails": "[CEB] Contact details",

  "people.displayName": "[CEB] Name",

  "people.save": "[CEB] Add person",

  "people.saving": "[CEB] Adding?",

  "people.add.toggle": "[CEB] Add person",

  "people.add.close": "[CEB] Close add person",

  "people.identityPanel.title": "[CEB] ExItS identity",

  "people.identityPanel.lede":

    "[CEB] Scan or enter their Personal ExItS ID to confirm who you are adding.",

  "people.identityPanel.confirmHint":

    "[CEB] Review the identity above, then add them to your People list.",

  "people.listTitle": "[CEB] Your friends",
  "people.backToFriends": "[CEB] Back to friends",

  "people.filter.label": "[CEB] Filter people",

  "people.filter.all": "[CEB] All",

  "people.filter.connected": "[CEB] Connected",

  "people.filter.pending": "[CEB] Pending",

  "people.filter.local": "[CEB] Local",

  "people.filter.notConnected": "[CEB] Not connected",

  "people.noResultsTitle": "[CEB] No matches",

  "people.noResultsBody": "[CEB] Try a different name, ExItS ID, or filter.",

  "people.detail.amount": "[CEB] Amount",

  "people.detail.amountInvalid": "[CEB] Enter a valid amount.",

  "people.detail.block": "[CEB] Block friend",
  "people.detail.connectionAndSafety": "[CEB] Connection & safety",

  "people.detail.blockConfirmBody": "[CEB] This person cannot send you new connection requests until you unblock them.",

  "people.detail.blockedHelp": "[CEB] This person cannot send you new connection requests.",

  "people.detail.cancelRequest": "[CEB] Cancel request",

  "people.detail.confirmUtang": "[CEB] Continue",
  "people.detail.saveILent": "[CEB] Save I lent",
  "people.detail.saveIBorrowed": "[CEB] Save I borrowed",

  "people.detail.connectedSince": "[CEB] Connected since {date}",

  "people.detail.connection": "[CEB] Connection",

  "people.detail.connectionHelp": "[CEB] Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.iBorrowed": "[CEB] I borrowed money",

  "people.detail.iLent": "[CEB] I lent money",

  "people.detail.notConnectedHelp": "[CEB] Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.notFoundBody": "[CEB] This person is not in your People list.",

  "people.detail.notFoundTitle": "[CEB] Person not found",

  "people.detail.relationship": "[CEB] Relationship",

  "people.detail.requestConnection": "[CEB] Request connection",

  "people.detail.safety": "[CEB] Safety",

  "people.detail.sendAgain": "[CEB] Send again",

  "people.detail.sentOn": "[CEB] Sent {date}",

  "people.detail.unblock": "[CEB] Unblock",

  "people.detail.unlink": "[CEB] Unlink",

  "people.detail.unlinkConfirmAction": "[CEB] Unlink",

  "people.detail.unlinkConfirmBody": "[CEB] You will no longer be connected. Existing financial records will not be deleted.",

  "people.detail.unlinkConfirmTitle": "[CEB] Unlink {name}?",

  "people.detail.utang": "[CEB] Utang",

  "people.detail.waitingBody": "[CEB] Waiting for {name} to respond.",

  "people.detail.waitingTitle": "[CEB] Request pending",

  "people.emptyBody": "[CEB] Add someone you lend to, borrow from, or want to keep track of.",

  "people.emptyTitle": "[CEB] No people yet",

  "people.howToAdd.lede": "[CEB] Choose without ExItS ID or link a Personal ExItS identity.",

  "people.howToAdd.title": "[CEB] How to add",

  "people.howToAdd.withId": "[CEB] With ExItS Personal ID",

  "people.howToAdd.withIdHelp": "[CEB] Scan or enter their Personal ExItS ID to add them to your list. Requesting a connection is a separate step.",

  "people.howToAdd.withoutId": "[CEB] Without ExItS ID",

  "people.howToAdd.withoutIdHelp": "[CEB] Name and optional contact only. No ExItS account link.",

  "people.info.body1": "[CEB] People can be local contacts or identified ExItS users.",

  "people.info.body2": "[CEB] Connecting is optional and requires approval from the other person.",

  "people.info.body3": "[CEB] Connection consent and Utang records are separate.",

  "people.info.close": "[CEB] Got it",

  "people.info.open": "[CEB] About People",

  "people.info.title": "[CEB] About People",

  "people.loadError": "[CEB] Unable to load people.",

  "people.localAdd.confirm": "[CEB] Add person",

  "people.localAdd.email": "[CEB] Email (optional)",

  "people.localAdd.name": "[CEB] Name",

  "people.localAdd.nameRequired": "[CEB] Name is required.",

  "people.localAdd.phone": "[CEB] Phone (optional)",

  "people.localAdd.subtitle": "[CEB] Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.localAdd.title": "[CEB] Add local contact",

  "people.localContact": "[CEB] Local contact",

  "people.search": "[CEB] Search people",

  "people.searchPlaceholder": "[CEB] Search people...",
  "people.sort.label": "[CEB] Sort",
  "people.sort.name": "[CEB] Name",
  "people.sort.amount": "[CEB] Amount",
  "people.summaryBar.count": "[CEB] {count} People",
  "people.summaryBar.meta": "[CEB] {connected} Connected · {local} Local",
  "people.summaryBar.download": "[CEB] Download",

  "people.status.blocked": "[CEB] Blocked",

  "people.status.connected": "[CEB] Connected",

  "people.status.local": "[CEB] Local contact",

  "people.status.notConnected": "[CEB] Not connected",

  "people.status.requestPending": "[CEB] Request pending",

  "people.status.requestSent": "Request sent",

  "people.status.requestReceived": "Request received",

  "people.summary": "[CEB] {identified} with ExItS ID ? {local} local only",

  "people.title": "[CEB] People",

  "personal.backToMerchants": "Balik sa mga tindahan",

  "personal.badge": "Personal",

  "personal.blockedBusinesses.blockedAt": "Blocked {date}",

  "personal.blockedBusinesses.empty": "No blocked businesses.",

  "personal.blockedBusinesses.lede": "Businesses that cannot send you customer connection requests or reminders.",

  "personal.blockedBusinesses.title": "Blocked businesses",

  "personal.blockedBusinesses.unblock": "Unblock",

  "personal.blockedBusinesses.unblockFailed": "Could not unblock this business.",

  "personal.consentAction.waitCooldown": "Please wait a moment before trying again.",

  "personal.body": "Start a Business and organization features continue on authorized surfaces.",

  "personal.customerLinks.accept": "Dawata",

  "personal.customerLinks.acceptFailed": "Dili madawat ang hangyo sa link.",

  "personal.customerLinks.acceptHint": "Kung dawaton, mailhan ka sa tindahan para sa mga order ug resibo. Dili kini mohatag og staff access.",

  "personal.customerLinks.blockBusiness": "Block this business",

  "personal.customerLinks.blockConfirm": "Blocking prevents this business from sending you future customer connection requests or reminders. It does not erase transactions held by the business.",

  "personal.customerLinks.blockFailed": "Could not block this business.",

  "personal.customerLinks.cardPrompt": "Gusto niining tindahan nga i-link ang imong ExItS account isip ilang customer.",

  "personal.customerLinks.decline": "Balibara",

  "personal.customerLinks.declineFailed": "Dili mabalibad ang hangyo sa link.",

  "personal.customerLinks.duplicateCount": "{count} pending from this store",

  "personal.customerLinks.emptyDetail": "Kung magpadala ang tindahan og customer link request, makita kini dinhi.",

  "personal.customerLinks.emptyTitle": "Walay naghulat nga hangyo sa link",

  "personal.customerLinks.errorDetail": "Dili ma-load ang customer link requests. Sulayi pag-usab.",

  "personal.customerLinks.errorTitle": "Dili ma-load ang mga hangyo sa link",

  "personal.customerLinks.expiresAt": "Mo-expire",

  "personal.customerLinks.lede": "Dawata ang tindahan aron i-link ang imong Personal account isip ilang customer. Balibara kung dili nimo kini nailhan.",

  "personal.customerLinks.listTitle": "Naghulat",

  "personal.customerLinks.requestedAt": "Gi-request",

  "personal.customerLinks.statusAccepted": "Gi-dawat",

  "personal.customerLinks.statusDeclined": "Gibalibaran",



  "personal.customerLinks.historyTitle": "History",

  "personal.customerLinks.historyEmptyTitle": "No resolved link requests",

  "personal.customerLinks.historyEmptyDetail": "Accepted, declined, expired, and revoked requests appear here.",

  "personal.customerLinks.statusExpired": "Expired",

  "personal.customerLinks.statusRevoked": "Revoked",

  "personal.customerLinks.statusPending": "Naghulat",

  "personal.customerLinks.title": "Mga hangyo sa link sa tindahan",

  "personal.emptyDetail": "Pagdugang og tawo ug i-record ang kwarta nga gihatag o utang.",

  "personal.emptyTitle": "Walay Utang pa",

  "personal.explore.billingMonth": "bulan",

  "personal.explore.billingYear": "tuig",

  "personal.explore.billingMonthly": "Monthly",

  "personal.explore.billingAnnual": "Annual",
  "personal.explore.billingQuarterly": "3 Months",
  "personal.explore.billingSixMonths": "6 Months",
  "personal.explore.billingEveryMonth": "every month",
  "personal.explore.billingEvery3Months": "every 3 months",
  "personal.explore.billingEvery6Months": "every 6 months",
  "personal.explore.billingEveryYear": "every year",
  "personal.explore.billingPopular": "Popular",
  "personal.explore.billingBestValue": "Best value",
  "personal.explore.billingBestValueSave": "Best value Ã¢â‚¬â€ Save {percent}%",
  "personal.explore.billingSavePercent": "Save {percent}%",
  "personal.explore.cycleSavings": "Save {percent}%",
  "personal.explore.cycleSavingsDetail": "Save {amount} Ã‚Â· {percent}%",
  "personal.explore.equivalentMonthly": "{amount}/month equivalent",
  "personal.startBusiness.baseAmount": "Base",
  "personal.startBusiness.discount": "Discount ({percent}%)",
  "personal.startBusiness.totalDueNow": "Total due now",
  "personal.startBusiness.paymentMethodsHint": "Susiha una ang total, unya padayon sa secure nga payment provider.",

  "personal.explore.billingToggleAria": "Billing period",

  "personal.explore.annualSavings": "Save {percent}% vs monthly",

  "personal.explore.capacityLine": "{branches} branch Ã‚Â· {staff} staff Ã‚Â· {devices} POS",
  "personal.explore.viewAllFeatures": "View all features",
  "personal.explore.simulatedPaymentsNotice":
    "Payments are currently simulated. No real charge will be made.",
  "personal.explore.checkoutFailedTitle": "Could not start checkout",
  "personal.explore.checkoutApiMissing": "Subscription checkout API was not found. Rebuild and restart Platform API, then try again.",
  "personal.explore.badge.mostPopular": "MOST POPULAR",

  "personal.explore.badge.complete": "COMPLETE",

  "personal.explore.tagline.starter": "For one small store",

  "personal.explore.tagline.growth": "For growing businesses",

  "personal.explore.tagline.pro": "For multi-branch operations",

  "personal.explore.tagline.proPlus": "For larger operations",

  "personal.explore.tagline.fallback": "POS plan",

  "personal.explore.includesEverythingIn": "Everything in {plan}, plus...",

  "personal.explore.featureAreas": "Up to {count} areas",

  "personal.explore.featureWarehouse": "Warehouse branches",

  "personal.explore.highlight.sellCatalog": "Sell, catalog, inventory",

  "personal.explore.highlight.utang": "Utang / customer credit",

  "personal.explore.highlight.purchasing": "Purchasing, returns, expenses",

  "personal.explore.highlight.shiftsReports": "Shifts, registers, basic reports",

  "personal.explore.highlight.multiBranch": "Multi-branch operations",

  "personal.explore.highlight.ordering": "Customer ordering & delivery",

  "personal.explore.highlight.connectedSuppliers": "Connected supplier commerce",

  "personal.explore.highlight.areas": "Area management",

  "personal.explore.highlight.warehouse": "Warehouse branches",

  "personal.explore.highlight.advancedReports": "Advanced reports & export",

  "personal.explore.highlight.highestCapacities": "Highest capacities",

  "personal.explore.highlight.completeSet": "Complete implemented feature set",
  "personal.explore.payments.title": "Payments",
  "personal.explore.payments.cash": "Cash",
  "personal.explore.payments.gcash": "GCash",
  "personal.explore.payments.utang": "Utang",
  "personal.explore.payments.management": "Payment management",
  "personal.explore.payments.bankTransfer": "Bank transfer",
  "personal.explore.payments.check": "Check",
  "personal.explore.payments.manualMethods": "Manual payment methods",
  "personal.explore.payments.online": "Online payments",
  "personal.explore.payments.onlineIntegrations": "Online payment integrations",
  "personal.explore.payments.onlineNote": "Provider availability depends on integration.",
  "personal.explore.payments.onlineGCash": "GCash Online",
  "personal.explore.payments.onlineMaya": "Maya Online",
  "personal.explore.payments.qrPh": "QR PH",
  "personal.explore.payments.cards": "Cards",
  "personal.explore.payments.onlineBanking": "Online Banking",
  "personal.explore.payments.comingSoon": "Coming soon",
  "admin.nav.paymentMethods": "Payment methods",
  "connectedCommerce.title": "Connected Commerce",
  "connectedCommerce.lede":
    "Organization defaults for B2B fulfillment, payments, pricing, and orders. Branch and customer details stay in their canonical pages.",
  "connectedCommerce.tabsLabel": "Connected Commerce sections",
  "connectedCommerce.tab.overview": "Overview",
  "connectedCommerce.tab.fulfillment": "Fulfillment",
  "connectedCommerce.tab.payments": "Payments",
  "connectedCommerce.tab.catalog": "Catalog & Pricing",
  "connectedCommerce.tab.orders": "Return Policy",
  "connectedCommerce.tab.returnPolicy": "Return Policy",
  "connectedCommerce.tab.expirySalePolicy": "Expiry sale policy",
  "connectedCommerce.tab.documents": "Documents & Compliance",
  "connectedCommerce.orgRequired": "Organization required",
  "connectedCommerce.orgRequiredDetail": "Bind an organization workspace to manage Connected Commerce settings.",
  "connectedCommerce.summary.fulfillment": "Fulfillment",
  "connectedCommerce.summary.payments": "Payments",
  "connectedCommerce.summary.catalog": "Catalog / Pricing",
  "connectedCommerce.summary.customers": "Connected customers",
  "connectedCommerce.summary.onlinePayments": "Platform online payments",
  "connectedCommerce.summary.documents": "Documents / BIR",
  "connectedCommerce.optionalReady": "Default {n}% (optional)",
  "connectedCommerce.offerDeliveryOn": "Offer Delivery ON",
  "connectedCommerce.offerDeliveryOff": "Offer Delivery OFF",
  "connectedCommerce.linkBranches": "Review branch fulfillment setup",
  "connectedCommerce.linkPaymentMethods": "Review accepted payment methods",
  "connectedCommerce.branchReadinessHelp":
    "Pickup and Delivery readiness remain on each branch fulfillment page. Use Manage fulfillment to open Branches.",
  "connectedCommerce.platformUnknown": "Unknown",
  "connectedCommerce.incompleteTitle": "Actionable items",
  "connectedCommerce.informational": "informational",
  "connectedCommerce.open": "Open",
  "connectedCommerce.offerDelivery": "Offer Delivery",
  "connectedCommerce.offerDeliveryHelp":
    "When OFF, Delivery is N/A globally and buyers cannot select Delivery. Branch delivery config is preserved.",
  "connectedCommerce.customerDeliveryNote":
    "Individual connected customers may be restricted from Delivery on their Business Customer page.",
  "connectedCommerce.branchReadiness": "Branch readiness",
  "connectedCommerce.noBranches": "No branches available.",
  "connectedCommerce.pickup": "Pickup",
  "connectedCommerce.delivery": "Delivery",
  "connectedCommerce.manageFulfillment": "Manage fulfillment",
  "connectedCommerce.paymentTiming": "Payment timing",
  "connectedCommerce.paymentTimingHelp":
    "Choose which timings connected purchase orders may use. Default must be one of the enabled timings.",
  "connectedCommerce.timing.payBefore": "Pay in advance",
  "connectedCommerce.timing.payOnDelivery": "Pay on delivery",
  "connectedCommerce.timing.supplierCredit": "Supplier Utang",
  "connectedCommerce.defaultTiming": "Default timing",
  "connectedCommerce.acceptedMethods": "Accepted payment methods",
  "connectedCommerce.managePaymentMethods": "Manage payment methods",
  "connectedCommerce.onlinePayments": "Online supplier payments",
  "connectedCommerce.onlinePaymentsReadonly": "Managed by ExItS Platform Admin. Organizations cannot override this gate.",
  "connectedCommerce.catalogHelp":
    "These prices are used as defaults for connected business customers. Customer-specific pricing can override these rules.",
  "connectedCommerce.defaultDiscount": "Default B2B discount (%)",
  "connectedCommerce.categoryRules": "Category pricing",
  "connectedCommerce.categoryRulesCount": "{n} categories with overrides",
  "connectedCommerce.noCategoryRules": "No category rules yet. Add rules after selecting seller categories.",
  "connectedCommerce.removeRule": "Remove",
  "connectedCommerce.proposalHoldHours": "Proposal stock reservation duration (hours)",
  "connectedCommerce.ordersRules":
    "Reservations reduce Available stock, not On hand. Proposals expire and release stock. Confirmed reservations remain until fulfilled or cancelled.",
  "connectedCommerce.birStatus": "BIR / official documents",
  "connectedCommerce.birReadonly": "Platform-controlled. Organization cannot self-approve.",
  "connectedCommerce.documentPrefs": "Document & printing preferences",
  "connectedCommerce.documentPrefsDevice": "Current print preferences are device-local (This device), not organization-wide.",
  "connectedCommerce.openDocuments": "Open Documents & Printing",
  "connectedCommerce.save": "Save",
  "connectedCommerce.saved": "Connected Commerce settings saved.",
  "connectedCommerce.saveFailed": "Could not save Connected Commerce settings.",
  "paymentMethods.title": "Payment methods",
  "paymentMethods.lede": "Choose how your stores accept payment. Online providers stay Coming soon until integrated.",
  "paymentMethods.builtIn": "Built-in",
  "paymentMethods.manual": "Payment Management",
  "paymentMethods.online": "Online payments",
  "paymentMethods.active": "Active",
  "paymentMethods.enabled": "Enabled",
  "paymentMethods.disabled": "Disabled",
  "paymentMethods.comingSoon": "Coming soon",
  "paymentMethods.notConnected": "Not connected",
  "paymentMethods.proBadge": "Pro",
  "paymentMethods.proPlusBadge": "Pro Plus",
  "paymentMethods.upgradeForManagement": "Upgrade to Pro to manage Bank Transfer, Check, and other manual methods.",
  "paymentMethods.upgradeForOnline": "Upgrade to Pro Plus to unlock online payment integrations.",
  "paymentMethods.save": "Save",
  "paymentMethods.requireReference": "Require reference number",
  "paymentMethods.accountHint": "Account hint (bank + ending digits)",
  "paymentMethods.instructions": "Instructions",
  "paymentMethods.displayName": "Display name",
  "paymentMethods.availability": "Availability",
  "paymentMethods.allBranches": "All branches",
  "paymentMethods.selectedBranches": "Selected branches",
  "paymentMethods.noBranches": "No active branches to select yet.",
  "paymentMethods.orgRequired": "Open Payment methods from Manage Business for an organization.",
  "paymentMethods.loading": "Loading payment methodsÃ¢â‚¬Â¦",
  "paymentMethods.errorTitle": "Could not load payment methods",
  "paymentMethods.saved": "Payment method saved",


  "personal.explore.cta.current": "Current plan",

  "personal.explore.cta.upgrade": "Upgrade to {plan}",

  "personal.explore.cta.change": "Change to {plan}",

  "personal.explore.cta.choose": "Choose {plan}",

  "personal.explore.compare.show": "Compare all features",

  "personal.explore.compare.hide": "Hide comparison",

  "personal.explore.compare.feature": "Feature",

  "personal.explore.compare.branches": "Branches",

  "personal.explore.compare.staff": "Staff",

  "personal.explore.compare.devices": "POS devices",

  "personal.explore.compare.businessTypes": "Business types",

  "personal.explore.compare.areas": "Areas",

  "personal.explore.compare.warehouse": "Warehouse",

  "personal.explore.compare.utang": "Utang / customer credit",

  "personal.explore.compare.ordering": "Customer ordering",

  "personal.explore.compare.reports": "Advanced reports",

  "personal.explore.compare.export": "Export",

  "personal.explore.compare.yes": "Included",

  "personal.explore.compare.no": "Not included",

  "personal.explore.emptyDetail": "Wala pay active nga POS plans.",

  "personal.explore.emptyTitle": "Walay available nga plans",

  "personal.explore.errorDetail": "Dili ma-load ang commercial plans. Sulayi pag-usab.",

  "personal.explore.errorTitle": "Dili ma-load ang plans",

  "personal.explore.featureBranches": "Hangtod {count} ka branches",

  "personal.explore.featureBusinessTypes": "Hangtod {count} ka business types",

  "personal.explore.featureCredit": "Utang sa kostumer",

  "personal.explore.featureDevices": "Hangtod {count} ka POS devices",

  "personal.explore.featureExport": "Mga export",

  "personal.explore.featureReports": "Advanced nga reports",

  "personal.explore.featureStaff": "Hangtod {count} ka active staff",

  "personal.explore.lede": "Pilia ang plan, dayon himoa ang imong business organization.",

  "personal.explore.loading": "Nagkarga og plans?",

  "personal.explore.localValidationNote": "Test mode: Ang Subscribe mopadayon sa secure nga payment provider. Walay tinuod nga bayad.",
  "subscriptionCheckout.title": "Subscription checkout",
  "subscriptionCheckout.lede": "Susiha ang total sa plan, unya padayon sa secure nga bayad.",
  "subscriptionCheckout.loading": "Loading payment?",
  "subscriptionCheckout.retry": "Retry",
  "subscriptionCheckout.errorTitle": "Could not load payment",
  "subscriptionCheckout.errorDetail": "This subscription payment could not be loaded. Try again.",
  "subscriptionCheckout.missingOrganization": "Select your business organization to continue checkout.",
  "subscriptionCheckout.alreadyPaid": "This payment is already marked paid.",
  "subscriptionCheckout.viewReceipt": "View receipt",
  "subscriptionCheckout.testBannerTitle": "TEST PAYMENT",
  "subscriptionCheckout.testBannerBody": "Walay tinuod nga bayad. Test mode sa payment provider kini nga checkout.",
  "subscriptionCheckout.summaryTitle": "Order summary",
  "subscriptionCheckout.plan": "Plan",
  "subscriptionCheckout.billing": "Billing",
  "subscriptionCheckout.reference": "Reference",
  "subscriptionCheckout.base": "Subtotal",
  "subscriptionCheckout.discount": "Discount",
  "subscriptionCheckout.total": "Total due",
  "subscriptionCheckout.methodTitle": "Payment method",
  "subscriptionCheckout.continueSecure": "Padayon sa secure nga bayad",
  "subscriptionCheckout.secureProviderHint": "Mopadayon ka sa among secure nga payment provider aron mahuman ang bayad.",
  "subscriptionCheckout.redirecting": "Gibuksan ang secure nga bayad...",
  "subscriptionCheckout.hostedFailed": "Dili masugdan ang bayad. Sulayi pag-usab.",
  "billingPayment.verifyingTitle": "Nadawat ang bayad",
  "billingPayment.verifyingBody": "Gina-verify ang imong bayad...",
  "billingPayment.paidTitle": "Aktibo na ang subscription",
  "billingPayment.paidBody": "Aktibo na ang imong subscription.",
  "billingPayment.pendingTitle": "Pending ang bayad",
  "billingPayment.pendingBody": "Wala pa kumpirmaha sa payment provider kini nga bayad.",
  "billingPayment.failedTitle": "Napakyas ang bayad",
  "billingPayment.failedBody": "Walay kausaban sa subscription. Mahimo kang mosulay pag-usab.",
  "billingPayment.cancelledTitle": "Gikansela ang bayad",
  "billingPayment.cancelledBody": "Walay kausaban sa subscription. Mahimo kang mobalik sa mga plan ug mosulay pag-usab.",
  "billingPayment.delayedTitle": "Gina-kumpirma pa",
  "billingPayment.delayedBody": "Gina-kumpirma pa ang imong bayad. Mahimo kang molakaw ug tan-awon pag-usab ang Billing unya.",
  "billingPayment.tryAgain": "Sulayi pag-usab",
  "billingPayment.backToBilling": "Balik sa billing",
  "orgSubscription.continueSecure": "Padayon sa secure nga bayad",
  "orgSubscription.currency": "Kwarta",
  "orgSubscription.secureProviderHint": "Mopadayon ka sa among secure nga payment provider aron mahuman ang bayad.",
  "subscriptionCheckout.methodHint": "Choose GCash, Maya, or Card (simulator only).",
  "subscriptionCheckout.method.gcash": "GCash",
  "subscriptionCheckout.method.maya": "Maya",
  "subscriptionCheckout.method.card": "Card",
  "subscriptionCheckout.skipForNow": "Continue to onboarding without paying now",
  "subscriptionCheckout.simulatorTitle": "{channel} payment (simulator)",
  "subscriptionCheckout.simulatorLede": "Confirm a simulated payment. Card and wallet details are not charged.",
  "subscriptionCheckout.backToMethods": "Payment methods",
  "subscriptionCheckout.payingAmount": "Amount due: {amount}",
  "subscriptionCheckout.payNow": "Pay now (simulated)",
  "subscriptionCheckout.confirmSimulatedPay": "Confirm simulated payment",
  "subscriptionCheckout.processing": "ProcessingÃ¢â‚¬Â¦",
  "subscriptionCheckout.processFailed": "Payment could not be processed.",
  "subscriptionCheckout.invalidChannel": "Choose GCash, Maya, or Card.",
  "subscriptionCheckout.ewalletHint": "Simulate a {channel} wallet authorization. No real wallet is contacted.",
  "subscriptionCheckout.simulationOutcome": "Simulation outcome",
  "subscriptionCheckout.outcome.succeed": "Succeed (Paid)",
  "subscriptionCheckout.outcome.fail": "Fail (declined)",
  "subscriptionCheckout.outcome.processing": "Leave as Processing",
  "subscriptionCheckout.card.name": "Name on card",
  "subscriptionCheckout.card.number": "Card number",
  "subscriptionCheckout.card.expiry": "Expiry",
  "subscriptionCheckout.card.cvv": "CVV",
  "subscriptionCheckout.card.requiredFields": "Enter card name, number, expiry, and CVV.",
  "subscriptionCheckout.card.invalidNumber": "Enter a test card number.",
  "subscriptionCheckout.card.testScenarios": "Test card autofill",
  "subscriptionCheckout.card.scenarioSuccess": "4242Ã¢â‚¬Â¦ success",
  "subscriptionCheckout.card.scenarioDecline": "4000Ã¢â‚¬Â¦0002 fail",
  "subscriptionCheckout.card.scenarioProcessing": "4000Ã¢â‚¬Â¦9995 processing",
  "subscriptionCheckout.card.ruleSuccess": "4242 4242 4242 4242 Ã¢â€ â€™ Paid",
  "subscriptionCheckout.card.ruleDecline": "4000 0000 0000 0002 Ã¢â€ â€™ Failed",
  "subscriptionCheckout.card.ruleProcessing": "4000 0000 0000 9995 Ã¢â€ â€™ Processing",
  "subscriptionCheckout.resultTitle": "Payment result",
  "subscriptionCheckout.receiptTitle": "Receipt",
  "subscriptionCheckout.paymentDetailsTitle": "Payment details",
  "subscriptionCheckout.preOrgBadge": "Subscription checkout",
  "subscriptionCheckout.backToPlans": "Back to plans",
  "subscriptionCheckout.chooseAnotherMethod": "Choose another payment method",
  "subscriptionCheckout.continueWithChannel": "Continue with {channel}",
  "subscriptionCheckout.startNewPayment": "Start new payment",
  "subscriptionCheckout.retryFailed": "Could not start a new payment attempt.",
  "subscriptionCheckout.state.chooseMethodTitle": "Choose payment method",
  "subscriptionCheckout.state.completeTitle": "Complete payment",
  "subscriptionCheckout.state.processingTitle": "Processing payment",
  "subscriptionCheckout.state.failedTitle": "Payment failed",
  "subscriptionCheckout.state.cancelledTitle": "Payment cancelled",
  "subscriptionCheckout.state.cancelledBody": "No subscription was activated.",
  "subscriptionCheckout.state.expiredTitle": "Payment expired",
  "subscriptionCheckout.state.expiredBody": "This payment attempt is no longer active.",
  "subscriptionCheckout.state.paidTitle": "Payment successful",
  "subscriptionCheckout.activityTitle": "Activity",
  "subscriptionCheckout.status": "Status",
  "subscriptionCheckout.channel": "Channel",
  "subscriptionCheckout.providerRef": "Provider reference",
  "subscriptionCheckout.cardMasked": "Card",
  "subscriptionCheckout.result.paidTitle": "Payment successful",
  "subscriptionCheckout.result.paidBody": "Your subscription payment was recorded. Continue to business setup.",
  "subscriptionCheckout.result.failedTitle": "Payment failed",
  "subscriptionCheckout.result.failedBody": "The simulated payment was declined.",
  "subscriptionCheckout.result.processingTitle": "Payment processing",
  "subscriptionCheckout.result.processingBody":
    "The simulator left this payment in Processing. Refresh to check again.",
  "subscriptionCheckout.continueOnboarding": "Continue",
  "subscriptionCheckout.tryAgain": "Try again",
  "subscriptionCheckout.refreshStatus": "Check status",

  "personal.explore.noTrial": "Walay trial",

  "personal.explore.paymentNote": "Wala pa ang production payment providers. Ang trial activation dili mag-charge og card.",

  "personal.explore.paymentUnavailable": "Dili available ang bayad nga subscribe kung walay configured payment provider.",

  "personal.explore.retry": "Sulayi pag-usab",

  "personal.explore.selectHint": "Sugdi ang trial kung available. Ang bayad nga plan mopadayon sa secure checkout. Walay tinuod nga bayad sa test mode.",

  "personal.explore.startTrial": "Sugdi ang trial",

  "personal.explore.subscribe": "Magsuskribir",
  "personal.subscriptions.title": "Mga suskripsiyon",
  "personal.subscriptions.lede": "Usa ray ka organisasyon matag produkto. Ang dugang tindahan kay branch sa maong organisasyon.",
  "personal.subscriptions.noOrganization": "Walay organisasyon",
  "personal.subscriptions.getStarted": "Sugdi",
  "personal.subscriptions.openProduct": "Ablihi",
  "personal.subscriptions.manage": "Dumalaa ang suskripsiyon",
  "personal.subscriptions.choosePlan": "Pilia ang plano",
  "personal.subscriptions.reactivate": "I-aktiba pag-usab",
  "personal.subscriptions.upgrade": "I-usbaw",
  "personal.subscriptions.managedByOrganization": "Ang suskripsiyon gidumala sa organisasyon",
  "personal.subscriptions.noActiveSubscription": "Walay aktibong suskripsiyon",
  "personal.subscriptions.alreadyHave": "Naa na kay organisasyon sa {product}.",
  "personal.subscriptions.trialEnds": "Mohuman ang trial sa {date}",
  "personal.subscriptions.loadError": "Dili ma-load ang mga suskripsiyon.",
  "personal.subscriptions.role": "Katungdanan",
  "personal.businesses.title": "Your businesses",
  "personal.businesses.lede": "Use ExItS products for your business.",
  "personal.businesses.start": "Start your own business",
  "personal.businesses.startAnother": "Start another product",
  "personal.businesses.open": "Open Business",
  "personal.businesses.noBusinessYet": "No business yet",
  "personal.businesses.comingSoon": "Coming soon",
  "personal.businesses.alreadyUsing": "Already using",
  "personal.businesses.unavailable": "Business information is temporarily unavailable.",
  "personal.businesses.switch": "Switch",
  "personal.home.yourBusinesses": "Your businesses",
  "personal.home.startBusinessCard": "Start a business",
  "personal.home.startBusinessLede": "Use ExItS products for your business.",
  "account.switchBusiness": "Switch Business",

  "personal.explore.title": "Susiha ang POS plans",

  "personal.explore.trialDays": "{days}-adlaw nga trial",

  "personal.guide.accessDeterminedOnOpen": "Ang imong tinuod nga access makita kung imong ablihan ang feature.",

  "personal.guide.availableWhenApplicable": "Available kung angay.",

  "personal.guide.availableWhenSupported": "Available kung mosuporta ang browser sa pag-install.",

  "personal.guide.category.account": "Account",

  "personal.guide.category.activity": "Aktibidad",

  "personal.guide.category.business": "Negosyo",

  "personal.guide.category.money": "Kwarta ug Utang",

  "personal.guide.category.people": "Mga tawo",

  "personal.guide.category.productivity": "Produktibidad",

  "personal.guide.category.shopping": "Pagpamalit",

  "personal.guide.collapse": "Tagoa ang detalye",

  "personal.guide.emptyFilter": "Walay feature niining filter.",

  "personal.guide.expand": "Ipakita ang detalye",

  "personal.guide.feature.account-security.bullet1": "Pilia ang imong pinulongan.",

  "personal.guide.feature.account-security.bullet2": "I-set ang light, dark, o system nga tema.",

  "personal.guide.feature.account-security.bullet3": "Usba ang density aron komportable ang screen.",

  "personal.guide.feature.account-security.description": "Pinulongan, tema, ug hitsura sa app sa imong device.",

  "personal.guide.feature.account-security.title": "Mga batakang setting",

  "personal.guide.feature.business-qr.bullet1": "I-scan ang business QR gamit ang camera sa telepono.",

  "personal.guide.feature.business-qr.bullet2": "Ablihi ang public store, dayon pag-sign in o register kung gikinahanglan.",

  "personal.guide.feature.business-qr.bullet3": "Ang business QR mag-abli og tindahan. Dili ni magbalhin og ownership.",

  "personal.guide.feature.business-qr.description": "Ablihi ang participating store gikan sa iyang business QR.",

  "personal.guide.feature.business-qr.title": "I-scan ang business QR",

  "personal.guide.feature.business-switching.bullet1": "Ablihi ang More aron mobalhin kung naa kay negosyo.",

  "personal.guide.feature.business-switching.bullet2": "Kinahanglan og internet aron mobalhin.",

  "personal.guide.feature.business-switching.bullet3": "Ang staff account magpabilin sa iyang organisasyon.",

  "personal.guide.feature.business-switching.description": "Balhin tali sa Personal ug sa negosyo nga imong gipanag-iya.",

  "personal.guide.feature.business-switching.title": "Balhin ngadto sa negosyo",

  "personal.guide.feature.checkout.bullet1": "Ang checkout motan-aw sa current price, stock, ug fulfillment.",

  "personal.guide.feature.checkout.bullet2": "Pickup o delivery depende sa gitanyag sa merchant.",

  "personal.guide.feature.checkout.bullet3": "Cash, GCash, o Utang mogawas lang kung suportado sa tindahan.",

  "personal.guide.feature.checkout.description": "Pag-order gamit ang kasamtangang presyo ug options sa tindahan.",

  "personal.guide.feature.checkout.title": "Checkout",

  "personal.guide.feature.customer-links.bullet1": "Mahimong mohangyo ang tindahan nga i-konek ang imong Personal account.",

  "personal.guide.feature.customer-links.bullet2": "Dawata lang ang mga tindahan nga imong kaila.",

  "personal.guide.feature.customer-links.bullet3": "Kini customer link, dili staff access.",

  "personal.guide.feature.customer-links.description": "Dawata ang hangyo sa tindahan nga i-link ka isip kustomer.",

  "personal.guide.feature.customer-links.title": "Relasyon isip kustomer",

  "personal.guide.feature.install-pwa.bullet1": "Opsyonal ang install ? mahimo kang magpadayon sa browser.",

  "personal.guide.feature.install-pwa.bullet2": "Kung gitanyag, idugang ang ExItS sama sa app sa telepono.",

  "personal.guide.feature.install-pwa.bullet3": "Padayon sa browser kung walay install.",

  "personal.guide.feature.install-pwa.description": "Idugang ang ExItS sa home screen kung tugot sa browser.",

  "personal.guide.feature.install-pwa.title": "I-install ang ExItS",

  "personal.guide.feature.invitations.bullet1": "Dawata o balibara ang gusto mokonekta.",

  "personal.guide.feature.invitations.bullet2": "Tan-awa ang request nga imong gipadala ug nadawat.",

  "personal.guide.feature.invitations.bullet3": "Ang pagkonekta dili maghatag og access sa imong negosyo.",

  "personal.guide.feature.invitations.description": "Ribyuha ang connection requests gikan sa ubang Personal account.",

  "personal.guide.feature.invitations.title": "Mga imbitasyon ug hangyo",

  "personal.guide.feature.my-orders.bullet1": "Tan-awa ang recent nga order ug ilang status.",

  "personal.guide.feature.my-orders.bullet2": "Ablihi ang order para sa pickup, delivery, ug bayad.",

  "personal.guide.feature.my-orders.bullet3": "May status updates usab sa Notifications kung gipadala.",

  "personal.guide.feature.my-orders.description": "Sunda ang order nga imong gibutang sa connected nga tindahan.",

  "personal.guide.feature.my-orders.title": "Akong mga order",

  "personal.guide.feature.notifications.bullet1": "Basaha ang order status gikan sa tindahan.",

  "personal.guide.feature.notifications.bullet2": "Tan-awa ang imbitasyon ug customer-link nga hangyo.",

  "personal.guide.feature.notifications.bullet3": "Ablihi ang notipikasyon aron moadto sa related nga screen.",

  "personal.guide.feature.notifications.description": "Tan-awa ang order updates, imbitasyon, ug hangyo sa usa ka inbox.",

  "personal.guide.feature.notifications.title": "Mga notipikasyon",

  "personal.guide.feature.ownership-transfer.bullet1": "Mahimong ihatag kanimo sa kasamtangang owner ang ownership.",

  "personal.guide.feature.ownership-transfer.bullet2": "Ribyuha ang hangyo, dayon dawata o balibara.",

  "personal.guide.feature.ownership-transfer.bullet3": "Ang pag-scan sa business QR dili magbalhin og ownership.",

  "personal.guide.feature.ownership-transfer.description": "Ribyuha ang hangyo nga ibalhin ang negosyo sa imong Personal account.",

  "personal.guide.feature.ownership-transfer.title": "Pagbalhin sa ownership",

  "personal.guide.feature.people.bullet1": "Pagdagdag og tawo with o without ExItS account.",

  "personal.guide.feature.people.bullet2": "Ablihi ang usa ka tawo aron makita ang inyong relasyon.",

  "personal.guide.feature.people.bullet3": "Ang People mao ang lista luyo sa Utang ug invite.",

  "personal.guide.feature.people.description": "Lista sa tawo nga imong gisubay para sa Utang ug koneksyon.",

  "personal.guide.feature.people.title": "Mga tawo",

  "personal.guide.feature.personal-qr.bullet1": "Ipakita ang Personal QR sa higala o tindahan.",

  "personal.guide.feature.personal-qr.bullet2": "Pasagdi silang idugang ka nga walay pagtype sa ID.",

  "personal.guide.feature.personal-qr.bullet3": "Kini Personal identity, dili business QR.",

  "personal.guide.feature.personal-qr.description": "Ipaambit ang imong Personal ExItS ID aron makita ka.",

  "personal.guide.feature.personal-qr.title": "Personal QR",

  "personal.guide.feature.profile.bullet1": "Tan-awa ang ngalan sa imong Personal account.",

  "personal.guide.feature.profile.bullet2": "Usba kung unsa ka makita sa tawo ug tindahan.",

  "personal.guide.feature.profile.bullet3": "Hupti nga sakto ang imong contact details.",

  "personal.guide.feature.profile.description": "Tan-awa ug usba ang imong ngalan ug contact details.",

  "personal.guide.feature.profile.title": "Personal nga profile",

  "personal.guide.feature.shopping-cart.bullet1": "Usa ka merchant ra ang naa sa imong cart sa usa ka higayon.",

  "personal.guide.feature.shopping-cart.bullet2": "Magpabilin ang cart kung mag-refresh o mobiya kag balik.",

  "personal.guide.feature.shopping-cart.bullet3": "Mahinlo ang cart kung successful ang order.",

  "personal.guide.feature.shopping-cart.description": "Pagdugang og items gikan sa usa ka tindahan, dayon checkout.",

  "personal.guide.feature.shopping-cart.title": "Cart",

  "personal.guide.feature.start-business.bullet1": "Pilia ang plan, dayon buhata ang negosyo.",

  "personal.guide.feature.start-business.bullet2": "Mahimo kang tag-iya sa negosyo nga dili mahimong staff.",

  "personal.guide.feature.start-business.bullet3": "Ang availability nagsalig sa imong account ug plan options.",

  "personal.guide.feature.start-business.description": "Paghimo og organisasyon ug ablihi ang owner workspace.",

  "personal.guide.feature.start-business.title": "Pagsugod og Negosyo",

  "personal.guide.feature.stores.bullet1": "Tan-awa ang tindahan nga nag-link kanimo isip kustomer.",

  "personal.guide.feature.stores.bullet2": "Ablihi ang tindahan aron mopalit kung available ang order.",

  "personal.guide.feature.stores.bullet3": "Ang options nagsalig sa negosyo.",

  "personal.guide.feature.stores.description": "Tan-awa ang mga negosyo nga konektado sa imong Personal account.",

  "personal.guide.feature.stores.title": "Mga tindahan",

  "personal.guide.feature.todo-reminders.bullet1": "Pagbutang og due date kung maghimo o mag-edit.",

  "personal.guide.feature.todo-reminders.bullet2": "Tan-awa ang Today, Upcoming, ug Overdue sa Home ug To-do.",

  "personal.guide.feature.todo-reminders.bullet3": "Pahinumdom ra kini ? dili ni maglihok og kwarta.",

  "personal.guide.feature.todo-reminders.description": "Gamita ang due dates aron makita ang upcoming ug overdue.",

  "personal.guide.feature.todo-reminders.title": "Mga pahinumdom sa buhaton",

  "personal.guide.feature.todo.bullet1": "Pagdugang og buhaton para karon o unya.",

  "personal.guide.feature.todo.bullet2": "Kompletoha, i-reopen, o kanselahon kung nausab ang plano.",

  "personal.guide.feature.todo.bullet3": "I-link ang buhaton sa tawo o Utang account kung gikinahanglan.",

  "personal.guide.feature.todo.description": "Ilista ang personal nga buhaton ug due dates.",

  "personal.guide.feature.todo.title": "Mga buhaton",

  "personal.guide.feature.utang-settlement.bullet1": "I-settle kung wala nay bayran.",

  "personal.guide.feature.utang-settlement.bullet2": "Pagbaton og tin-aw nga record nga nahuman ang account.",

  "personal.guide.feature.utang-settlement.bullet3": "Ablihi ang Utang account aron mag-settle didto.",

  "personal.guide.feature.utang-settlement.description": "Sirad-i ang balance kung nahuman na mo sa pikas tawo.",

  "personal.guide.feature.utang-settlement.title": "Settlement",

  "personal.guide.feature.utang.bullet1": "I-record ang kwarta nga imong gihatag ug giutang.",

  "personal.guide.feature.utang.bullet2": "Tan-awa ang balances ug pagdugang og bayad.",

  "personal.guide.feature.utang.bullet3": "Ablihi ang account para sa tibuok history.",

  "personal.guide.feature.utang.description": "Subaya ang imong utang o utang kanimo.",

  "personal.guide.feature.utang.title": "Utang",

  "personal.guide.filterAll": "Tanan",

  "personal.guide.filterAria": "Filter sa progreso sa giya",

  "personal.guide.filterCompleted": "Nahuman",

  "personal.guide.filterNotExplored": "Wala pa masusi",

  "personal.guide.lede": "Hibaloi unsay mahimo nimo sa imong Personal account.",

  "personal.guide.markLearned": "Markahi nga nakat-onan",

  "personal.guide.percent": "{percent}%",

  "personal.guide.progress": "{explored} sa {total} ka features ang nasusi",

  "personal.guide.showHomeCard": "Ipakita ang guide card sa Home",

  "personal.guide.stateInProgress": "Gibuksan",

  "personal.guide.stateLearned": "Nahuman",

  "personal.guide.stateNotExplored": "Wala pa masusi",

  "personal.guide.title": "Susihon ang ExItS",

  "personal.guide.tryIt": "Sulayi",

  "personal.guide.whatYouCanDo": "Unsay mahimo nimo:",

  "personal.home.actionLent": "Kwarta nga akong gihatag",

  "personal.home.actionOwe": "Kwarta nga akong utang",

  "personal.home.actionPeople": "Add person",
  "personal.home.actionPerson": "Person",

  "personal.home.actionStartBusiness": "Start a Business",
  "personal.home.actionBusiness": "Business",

  "personal.home.actionStores": "Stores",

  "personal.home.actionTodo": "Add to-do",

  "personal.home.active": "Aktibo",

  "personal.home.activeMine": "Akong aktibo",

  "personal.home.activeShared": "Gi-share nga info",

  "personal.home.attentionDueSoon": "{count} payments due soon",

  "personal.home.attentionDueSoonOne": "{name} ? due soon",

  "personal.home.attentionOverdue": "{count} payments overdue",

  "personal.home.attentionOverdueOne": "{name} ? payment overdue",

  "personal.home.attentionPending": "{count} entries need confirmation",

  "personal.home.guideCardContinue": "Padayon sa giya",

  "personal.home.guideCardDismiss": "Tagoa ang guide card",
  "personal.home.guideCardHideNextLogin": "Ayaw ipakita sa sunod nga pag-sign in",

  "personal.home.guideCardLede": "Hibaloi ang features nga available sa imong Personal account.",

  "personal.home.guideCardTitle": "Susihon ang ExItS",

  "personal.home.iOwe": "Akong utang",
  "personal.home.myOwedRecord": "I Owed",
  "personal.home.myIOweRecord": "I owed",
  "personal.home.sharedOwedRecord": "I lent",
  "personal.home.sharedIOweRecord": "I lent",
  "personal.home.trackerOwedTitle": "My Ledger",
  "personal.home.trackerOweTitle": "Shared Ledger",

  "personal.home.loadErrorDetail": "Check your connection and try again.",

  "personal.home.loadErrorTitle": "Could not load summary",

  "personal.home.loading": "Loading personal summary",

  "personal.home.needsAttention": "Needs attention",

  "personal.home.owedToMe": "Utang nako",

  "personal.home.people": "Mga tawo",

  "personal.home.personalTracker": "Personal Tracker",
  "personal.home.welcome": "Welcome,",

  "personal.home.quickActions": "Daling lihok",

  "personal.home.retry": "Sulayi pag-usab",

  "personal.home.stores": "Stores",

  "personal.home.storesEmptyClear": "No store balances to pay right now.",

  "personal.home.storesEmptyNone": "No connected stores yet. Link a store from More.",

  "personal.home.storesLoading": "Loading store balances?",

  "personal.home.storesToPay": "Stores to Pay",

  "personal.home.storesUnavailable": "Store balances are unavailable right now.",

  "personal.home.todoEmpty": "Wala pay abli nga buhaton. Pagdugang gikan sa Buhaton.",

  "personal.home.todoSoon": "Makita diri ang personal nga buhaton sa sunod nga update.",

  "personal.home.todoSummary": "Buhaton",
  "personal.home.viewAllTodo": "View all",

  "personal.home.todoUnavailable": "Dili makita karon ang ihap sa buhaton.",

  "personal.home.todoCachedSummary": "Showing saved to-dos from this device.",

  "personal.home.utangSnapshot": "Personal Tracker",

  "personal.home.utangSummary": "Kabilugan sa Utang",

  "personal.home.viewAllUtang": "View all Utang",

  "personal.lede": "Sunda ang personal nga Utang, to-do, ug mga store.",

  "personal.merchantReceipt.backToStatement": "Balik sa aktibidad",
  "personal.merchantReceipt.title": "Purchase summary",

  "personal.merchantReceipt.errorTitle": "Dili ma-load ang resibo",

  "personal.merchantReceipt.lede": "Mga sale line gikan sa merchant ledger (read-only).",

  "personal.merchantReceipt.linesSection": "Mga linya",

  "personal.merchantReceipt.loadFailed": "Dili ma-load ang receipt. Sulayi pag-usab.",

  "personal.merchantReceipt.missing": "Wala makit-an kini nga receipt.",

  "personal.merchantReceipt.missingTitle": "Wala makit-an ang resibo",

  "personal.merchantReceipt.store": "Tindahan",

  "personal.merchantStatement.backToStores": "Balik sa mga tindahan",

  "personal.merchantStatement.denied": "Wala ka authorization sa activity niining store.",

  "personal.merchantStatement.deniedHint": "Ang naka-link nga Personal account lang ang makatan-aw niini nga purchase history.",

  "personal.merchantStatement.deniedTitle": "Walay access",

  "personal.merchantStatement.errorTitle": "Dili ma-load ang aktibidad",

  "personal.merchantStatement.historyLoadError": "Your store connection is still active. Try again.",

  "personal.merchantStatement.historyLoadErrorHint": "This is a temporary data problem, not a broken store connection.",

  "personal.merchantStatement.historyLoadErrorTitle": "Purchase history couldn't be loaded",

  "personal.merchantStatement.historyLocked": "Kinahanglan ang Personal extended-history entitlement alang sa mas daan nga settled records.",

  "personal.merchantStatement.historyLockedTitle": "Naka-lock ang extended history",

  "personal.merchantStatement.historyNotReady": "Your store connection is active, but purchase history is still being prepared.",

  "personal.merchantStatement.historyNotReadyHint": "Try again shortly. Past seller-owned records stay with the store.",

  "personal.merchantStatement.historyNotReadyTitle": "Purchase history is not ready yet",

  "personal.merchantStatement.historyUnlock": "Ablihi ang rewards",

  "personal.merchantStatement.lede": "Outstanding balance ug recent purchases gikan sa linked store (read-only).",

  "personal.merchantStatement.loadFailed": "Dili ma-load ang merchant activity. Sulayi pag-usab.",

  "personal.merchantStatement.loadMore": "Load more",

  "personal.merchantStatement.missing": "Dili pa ma-load ang mga palit alang sa store link niini.",

  "personal.merchantStatement.missingHint": "Tingali gipahuman pa sa tindahan ang imong customer link, o wala pay na-record nga baligya sa imong profile. Sulayi pag-usab unya.",

  "personal.merchantStatement.missingTitle": "Dili available ang purchase history",

  "personal.merchantStatement.noActivityDetail": "Ang mga baligya, resibo, ug Utang activity gikan niini nga tindahan makita dinhi kung na-record na.",

  "personal.merchantStatement.noActivityHint": "Mamalit niini nga tindahan o balik pagkahuman sa sunod nimong in-store purchase.",

  "personal.merchantStatement.noActivityTitle": "Wala pay palit",

  "personal.merchantStatement.olderEmptyDetail": "Walay mas daan nga settled activity nga gibalik para niining store.",

  "personal.merchantStatement.olderEmptyTitle": "Walay mas daan nga settled rows",

  "personal.merchantStatement.olderLoad": "I-load ang mas daan nga history",

  "personal.merchantStatement.olderSection": "Mas daan nga settled history",

  "personal.merchantStatement.openDebtEmptyDetail": "Naay outstanding balance, pero walay open-debt activity rows nga gibalik.",

  "personal.merchantStatement.openDebtEmptyTitle": "Walay open-debt rows",

  "personal.merchantStatement.openDebtSection": "Bukas nga utang",

  "personal.merchantStatement.openPurchases": "Mga palit ug aktibidad",

  "personal.merchantStatement.openReceipt": "Tan-awa ang purchase summary",

  "personal.merchantStatement.outstandingLabel": "Karon nga balanse",

  "personal.merchantStatement.recentEmptyDetail": "Makita dinhi ang recent purchases ug Utang activity kung available.",

  "personal.merchantStatement.recentEmptyTitle": "Walay bag-o nga aktibidad",

  "personal.merchantStatement.recentSection": "Bagbag-o nga aktibidad",

  "personal.merchantStatement.title": "Aktibidad sa tindahan",

  "personal.merchants.listTitle": "[CEB] Your stores",

  "personal.merchants.listLede": "[CEB] Shop, review purchases, and manage store connections.",

  "personal.merchants.search": "[CEB] Search stores",

  "personal.merchants.searchPlaceholder": "[CEB] Store name",

  "personal.merchants.filter.label": "[CEB] Filter stores",

  "personal.merchants.filter.all": "[CEB] All",

  "personal.merchants.filter.canOrder": "[CEB] Can order",

  "personal.merchants.filter.unavailable": "[CEB] Unavailable",

  "personal.merchants.noResultsTitle": "[CEB] No matches",

  "personal.merchants.noResultsBody": "[CEB] Try a different store name or filter.",

  "personal.merchants.linkedAs": "[CEB] Linked as {name}",

  "personal.merchants.linkedSince": "[CEB] Linked",

  "personal.merchants.manageConnection": "[CEB] Manage connection",

  "personal.merchants.more": "More",
  "personal.merchants.moreActions": "More actions",
  "personal.merchants.storeOptions": "Store options",
  "personal.merchants.purchasesDescription": "Review orders and account activity for this store.",
  "personal.merchants.disconnectDescription": "Remove this store from your list. You can reconnect later.",
  "personal.merchants.disconnectBlockDescription": "Disconnect and block future invitations from this store.",

  "personal.merchants.disconnect": "Disconnect",

  "personal.merchants.disconnectAndBlock": "Disconnect and block",

  "personal.merchants.disconnectBlockConfirm": "Disconnect and block this business? They cannot invite you again until you unblock them. Transactions held by the business are not erased.",

  "personal.merchants.disconnectConfirm": "Disconnect this store? Your store history stays with the business. You will not see this store until you accept a new invitation.",

  "personal.merchants.disconnectFailed": "Could not disconnect this store.",

  "personal.merchantsEmptyDetail": "Kung i-link sa business ang imong Personal account isip customer, makita kini dinhi para makapang-order.",

  "personal.merchantsEmptyTitle": "Walay naka-konektang tindahan",

  "personal.merchantsLede": "Pagpalit sa mga tindahan nga naka-link ka. Wala sa package kini ang public storefront URL.",

  "personal.merchantsLink": "Mga tindahan",

  "personal.merchantsTitle": "Mga tindahan",

  "personal.more.back": "Back to More",

  "personal.more.exploreExits": "Susihon ang ExItS",

  "personal.ownershipTransfers.moreTile": "Pagbalhin sa ownership",

  "personal.workplaces.title": "Mga workplace",

  "personal.workplaces.lede":

    "Mga negosyo diin ka staff. Ang Personal account nimo lahi sa work login sa matag workplace.",

  "personal.workplaces.moreTile": "Mga workplace",

  "personal.workplaces.pendingSection": "Pending nga invitations",

  "personal.workplaces.mineSection": "Akong mga workplace",

  "personal.workplaces.pendingEmpty": "Walay pending nga staff invitation.",

  "personal.workplaces.openInvitations": "Ablihi ang staff invitations",

  "personal.workplaces.emptyTitle": "Wala ka pa sa bisan unsang workplace.",

  "personal.workplaces.emptyDetail":

    "Inig-accept nimo og staff invitation, magpabilin ang workplace dinhi uban sa imong work login.",

  "personal.workplaces.loadError": "Dili ma-load ang mga workplace.",

  "personal.workplaces.statusActive": "Active nga staff",

  "personal.workplaces.statusSuspended": "Nasuspinde",

  "personal.workplaces.role": "Role",

  "personal.workplaces.branch": "Branch",

  "personal.workplaces.roleUnknown": "Wala pa ma-assign",

  "personal.workplaces.branchUnknown": "Wala pa ma-assign",

  "personal.workplaces.branchPending": "I-assign human sa sync",

  "personal.workplaces.workLogin": "Work login",

  "personal.workplaces.personalAccount": "Personal account",

  "personal.workplaces.open": "Ablihi ang workplace",

  "personal.workplaces.openNamed": "Ablihi ang {org}",

  "personal.workplaces.copyLogin": "Kopyaha ang login",

  "personal.workplaces.copied": "Nakopya",

  "personal.workplaces.copyFailed": "Dili makopya ang work login.",

  "personal.workplaces.acceptedTitle": "Naa ka na sa team",

  "personal.workplaces.acceptedLede": "Staff ka na sa {org}.",

  "personal.workplaces.viewMine": "Tan-awa ang akong mga workplace",
  "personal.workplaces.passwordLabel": "Workplace password",
  "personal.workplaces.signIn": "Sign in",
  "personal.workplaces.forgotPassword": "Forgot password",
  "personal.workplaces.resetRequested": "Waiting for the organization to approve a password reset.",
  "personal.workplaces.resetApproved": "Approved. Choose a new workplace password.",
  "personal.workplaces.newPassword": "New password",
  "personal.workplaces.confirmPassword": "Confirm password",
  "personal.workplaces.savePassword": "Save password",
  "personal.workplaces.passwordMismatch": "Passwords do not match.",
  "personal.workplaces.resetSaved": "Password saved. Sign in with the new password.",
  "personal.workplaces.resetRequestSent": "Password reset requested. An organization owner or admin must approve it.",
  "staffManage.passwordResetsTitle": "Password reset requests",
  "staffManage.passwordResetsEmpty": "No password resets are waiting for approval.",
  "staffManage.passwordResetApprove": "Approve",
  "staffManage.passwordResetDeny": "Deny",

  "personal.ownershipTransfers.moreTileCount": "Pagbalhin sa ownership ({count})",

  "personal.ownershipTransfers.title": "Pagbalhin sa ownership",

  "personal.ownershipTransfers.lede":

    "Kung adunay nagtanyag nimo og ownership sa negosyo, tan-awa ug dawata o isalikway dinhi.",

  "personal.ownershipTransfers.emptyTitle": "Walay naghulat nga pagbalhin sa ownership",

  "personal.ownershipTransfers.emptyDetail":

    "Makita dinhi ang mga tanyag nga ibalhin nimo ang ownership sa negosyo.",

  "personal.ownershipTransfers.errorTitle": "Dili ma-load ang mga transfer",

  "personal.ownershipTransfers.errorDetail":

    "Dili ma-load ang ownership transfers. Susiha ang koneksyon ug sulayi pag-usab.",

  "personal.ownershipTransfers.retry": "Sulayi pag-usab",

  "personal.ownershipTransfers.cardHint":

    "Kung dawaton, ikaw ang Organization Owner. Magpabilin sa organisasyon ang datos sa negosyo.",

  "personal.ownershipTransfers.expiresAt": "Matapos sa {date}",

  "personal.ownershipTransfers.statusPending": "Naghulat",

  "personal.ownershipTransfers.statusExpired": "Natapos na",

  "personal.ownershipTransfers.expiredDetail":

    "Natapos na kini nga tanyag. Pangayo og bag-o sa kasamtangang tag-iya kung kinahanglan pa.",

  "personal.ownershipTransfers.accept": "Dawata",

  "personal.ownershipTransfers.decline": "Isalikway",

  "personal.ownershipTransfers.cancel": "Kanselahon",

  "personal.ownershipTransfers.acceptTitle": "Mahimong tag-iya sa {name}?",

  "personal.ownershipTransfers.acceptBulletOwner":

    "Ikaw mahimong Organization Owner niini nga negosyo.",

  "personal.ownershipTransfers.acceptBulletLeave":

    "Mohawa ang kasamtangang tag-iya gikan sa organisasyon.",

  "personal.ownershipTransfers.acceptBulletDataStays":

    "Magpabilin sa organisasyon ang profile, staff, inventory, baligya, ug suppliers.",

  "personal.ownershipTransfers.acceptBulletNotTransferred":

    "Dili kini magbalhin og Personal data, Personal Utang, paagi sa bayad, POS-local roles, o device registrations.",

  "personal.ownershipTransfers.acceptConfirm": "Dawata ang ownership",

  "personal.ownershipTransfers.declineTitle": "Isalikway ang ownership sa {name}?",

  "personal.ownershipTransfers.declineConfirm": "Isalikway ang tanyag",

  "personal.ownershipTransfers.acceptFailed": "Dili madawat kini nga ownership transfer.",

  "personal.ownershipTransfers.declineFailed": "Dili masalikway kini nga ownership transfer.",

  "personal.ownershipTransfers.staleConflict":

    "Nausab ang transfer. Na-refresh ang lista ? tan-awa pag-usab.",

  "personal.ownershipTransfers.successTitle": "Ikaw na ang tag-iya sa {name}",

  "personal.ownershipTransfers.successDetail":

    "Mahimo nimong ablihan ang business workspace karon, o magpabilin sa Personal.",

  "personal.ownershipTransfers.goToBusiness": "Adto sa negosyo",

  "personal.ownershipTransfers.stayPersonal": "Magpabilin sa Personal",

  "personal.more.group.account": "Account",

  "personal.more.group.business": "Settings ug negosyo",

  "personal.more.group.commerce": "Tindahan ug orders",

  "personal.more.group.social": "Katawhan ug alerts",

  "personal.more.lede": "Stores, preferences, and Start a Business.",

  "personal.more.startBusiness": "Start a Business",

  "personal.more.stores": "Mga tindahan",

  "personal.more.switchToBusiness": "Balhin sa negosyo",

  "personal.more.switchingBusiness": "Nagbalhin?",

  "personal.more.title": "Uban pa",
  "personal.install.title": "Ibutang ang ExItS sa imong telepono",
  "personal.install.detail": "Ablihi ang ExItS gikan sa Home Screen sa sunod.",
  "personal.install.accept": "Ibutang ang ExItS",
  "personal.install.later": "Unya lang",
  "personal.install.iosTitle": "Ibutang ang ExItS sa Home Screen",
  "personal.install.iosStep1": "Pindota ang Share",
  "personal.install.iosStep2": "Pilia ang \"Add to Home Screen\"",
  "personal.install.iosStep3": "Pindota ang \"Add\"",
  "personal.install.gotIt": "Sige na",
  "personal.install.more": "Ibutang ang ExItS",
  "personal.install.unsupported": "Ibutang ang ExItS inig makasuporta na ang browser og Home Screen icon.",
  "personal.install.accepted": "Kumpirmaha ang prompt sa browser aron mahuman ang pagbutang sa ExItS.",

  "personal.myOrdersLede": "Mga pickup ug delivery order nga imong gibutang sa naka-konektang tindahan.",

  "personal.myOrdersLink": "Akong mga order",

  "personal.myOrdersTitle": "Akong mga order",

  "personal.nav.aria": "Personal navigation",

  "personal.nav.home": "Balay",

  "personal.nav.more": "Uban pa",

  "personal.nav.orders": "Mga order",

  "personal.nav.todo": "Buhaton",

  "personal.nav.utang": "Utang",

  "personal.orderingAvailable": "Mahimong mang-order",

  "personal.orderingUnavailable": "Dili mahimong mang-order",

  "personal.orderingUnavailableDetail": "Dili dawaton niining store ang online customer orders karon.",

  "personal.orderingUnavailableHint": "Balik lang unya, o tan-awa ang imong purchase history niini nga tindahan.",

  "personal.profile.accountClass": "Account class",

  "personal.profile.cancel": "Cancel",

  "personal.profile.edit": "I-edit ang profile",

  "personal.profile.email": "Email",

  "personal.profile.lede": "Detalye sa imong Personal account.",

  "personal.profile.loadFailed": "Dili available ang profile",

  "personal.profile.loadFailedDetail": "Dili ma-load ang profile. Sulayi pag-usab.",

  "personal.profile.loading": "Nag-load ang profile?",

  "personal.profile.name": "Ngalan",

  "personal.profile.save": "I-save",

  "personal.profile.saveFailed": "Dili ma-save ang profile.",

  "personal.profile.saving": "Nag-save?",

  "personal.profile.title": "Profile",

  "personal.profile.updated": "Na-update ang profile.",

  "personal.profile.username": "Username",

  "personal.rewards.comingSoon": "Moabut sa sunod nga update ang reward balance ug redemption. Dinhi usab ang extended history unlock.",

  "personal.rewards.lede": "Personal reward points ug feature unlocks.",

  "personal.rewards.title": "Rewards",

  "personal.shopLede": "Tan-awa ang available nga produkto para sa pickup o delivery.",

  "personal.shopLink": "Pagpalit",

  "personal.social.accept": "Dawaton",

  "personal.social.acceptFailed": "Could not accept this invitation.",

  "personal.social.acceptLede": "Accept only if you recognize the person who invited you.",

  "personal.social.acceptSuccess": "Invitation accepted. Shared Utang is now linked.",

  "personal.social.acceptTitle": "Utang invitation",

  "personal.social.addReminder": "Pagdugang og pahinumdom",

  "personal.social.cancelReminder": "Cancel",

  "personal.social.customerLinkAcceptedHint": "Active na ang store link sa imong account.",

  "personal.social.customerLinkDeclinedHint": "Dili na pending kining link request.",

  "personal.social.decline": "Dili dawaton",

  "personal.social.declineFailed": "Could not decline this invitation.",

  "personal.social.declineSuccess": "Invitation declined.",

  "personal.social.invitationsEmptyDetail": "Create an invitation from a relationship detail.",

  "personal.social.invitationsEmptyTitle": "No invitations",

  "personal.social.invitationsLede": "Invite people to share a Personal Utang record.",

  "personal.social.invitationsTitle": "Mga imbitasyon",

  "personal.social.inviteAndRemind": "Invite and reminders",

  "personal.social.inviteFailed": "Could not create invitation.",

  "personal.social.inviteNoEmail": "No email on file",

  "personal.social.inviteToExits": "Imbitaha sa ExItS",

  "personal.social.loadErrorDetail": "Check your connection and try again.",

  "personal.social.loadErrorTitle": "Could not load",

  "personal.social.markRead": "Markahi nga nabasa",

  "personal.social.missingTokenDetail": "Open the invitation link again.",

  "personal.social.missingTokenTitle": "Missing invitation",

  "personal.social.notif.customerLinkPreview": "Gidugang ka ni {name} isip customer ug gusto niyang i-link ang imong ExItS account.",

  "personal.social.notif.customerLinkPreviewGeneric": "May tindahan nga nidugang kanimo isip customer ug gusto niyang i-link ang imong ExItS account.",

  "personal.social.notif.customerLinkTitle": "Hangyo sa link sa tindahan",

  "personal.social.notif.todoReminderTitle": "Paalala sa buhaton",

  "personal.social.notif.utangReminderTitle": "Paalala sa utang",

  "personal.social.notif.ownershipTransferTitle": "Ownership transfer",

  "personal.social.notif.ownershipTransferPreview":

    "Gusto ni {name} i-transfer ang ownership nimo.",

  "personal.social.notif.ownershipTransferPreviewGeneric":

    "May negosyo nga gusto i-transfer ang ownership nimo.",

  "personal.social.notif.orderUpdateTitle": "Update sa order",

  "personal.social.notif.orderAcceptedTitle": "Gi-accept ang order",

  "personal.social.notif.orderRejectedTitle": "Gi-decline ang order",

  "personal.social.notif.orderCancelledTitle": "Gi-cancel ang order",

  "personal.social.notif.orderReadyTitle": "Ready na para pickup",

  "personal.social.notif.orderOutForDeliveryTitle": "Na-out for delivery",

  "personal.social.notif.orderDeliveredTitle": "Na-deliver",

  "personal.social.notif.orderCollectedTitle": "Na-collect",

  "personal.social.notif.orderCompletedTitle": "Nahuman ang order",

  "personal.social.notificationsClose": "Isara ang mga pahibalo",

  "personal.social.notificationsEmptyDetail": "New alerts will appear here.",

  "personal.social.notificationsEmptyTitle": "No notifications",

  "personal.social.notificationsLede": "In-app alerts for Personal Utang and reminders.",

  "personal.social.notificationsTitle": "Mga notipikasyon",

  "personal.social.openCustomerLink": "Accept or decline",

  "personal.social.openCustomerLinkHint": "Opens the next screen where you can accept or decline this store.",

  "personal.social.openLinkedStores": "Tan-awa ang linked stores",

  "personal.social.openTodo": "Ablihi ang buhaton",

  "personal.social.openUtang": "Ablihi ang utang",

  "personal.social.qrConnectHint": "Use this to connect with me on ExItS.",

  "personal.social.qrImageAlt": "Personal ExItS QR code",

  "personal.social.qrLede": "Share this ID so others can invite you. Scanning alone does not create debt.",

  "personal.social.qrSafety": "No passwords or secrets are in this ID.",

  "personal.social.qrShareText": "Konektaha ko sa ExItS",
  "personal.connect.with": "Konektaha si",
  "personal.connect.action": "Konekta",
  "personal.connect.cancel": "Kanselaha",
  "personal.connect.continue": "Padayon",
  "personal.connect.sent": "Napadala na ang hangyo",
  "personal.connect.alreadyConnected": "Konektado na kamo",
  "personal.connect.requestSent": "Napadala na ang hangyo sa koneksyon",
  "personal.connect.requestReceived": "Gipadala na nimo niini og hangyo sa koneksyon.",
  "personal.connect.viewInvitations": "Tan-awa ang mga imbitasyon",
  "personal.connect.self": "Kini imong kaugalingong ExItS QR.",
  "personal.connect.unavailable": "Dili magamit kini nga ExItS ID.",
  "personal.connect.blocked": "Dili magamit ang koneksyon.",
  "personal.connect.invalid": "Dili balido kini nga link.",

  "personal.social.qrTitle": "Akong QR",

  "personal.social.reminderDateRequired": "Choose a reminder time.",

  "personal.social.reminderFailed": "Could not create reminder.",

  "personal.social.reminderInOneHour": "Sulod sa 1 oras",

  "personal.social.reminderServerHint": "Ipadala sa ExItS kini nga pahinumdom isip in-app notification sa gitakdang oras.",

  "personal.social.reminderTomorrow": "Ugma sa buntag",

  "personal.social.reminderWhen": "Remind me at",

  "personal.social.resend": "Ipadala pag-usab",

  "personal.social.revoke": "Bawi-on",

  "personal.social.tabAll": "Tanan",

  "personal.social.tabUnread": "Wala pa mabasa",

  "personal.social.unread": "Unread",

  "personal.social.unreadEmptyDetail": "Nakaabot ka na. Adto sa Tanan aron makita ang daan nga pahibalo.",

  "personal.social.unreadEmptyTitle": "Walay wala pa mabasang pahibalo",

  "personal.startBusiness.addressLine1": "Address",

  "personal.startBusiness.billingCycle": "Siklo sa bayad",

  "personal.startBusiness.businessTypesLoadFailed": "Dili ma-load ang business types.",

  "personal.startBusiness.changePlan": "Usba ang plan",

  "personal.startBusiness.city": "Dakbayan",

  "personal.startBusiness.confirmHint": "Kompirma aron himoon ang organization, i-activate ang POS access, ug ablihi ang workspace.",

  "personal.startBusiness.confirmSubmit": "Himoa ang negosyo",

  "personal.startBusiness.contactEmail": "Contact email",

  "personal.startBusiness.contactHelper": "Opsyonal. Kopyahon kausa ngadto sa organization profile ? dili i-sync unya.",

  "personal.startBusiness.contactPhone": "Contact phone",

  "personal.startBusiness.contactTitle": "Contact sa organization",

  "personal.startBusiness.country": "Nasud",

  "personal.startBusiness.displayName": "Ngalan sa negosyo",

  "personal.startBusiness.displayNamePlaceholder": "pananglitan Ana's Sari-Sari",

  "personal.startBusiness.failed": "Napakyas ang Start a Business. Sulayi pag-usab.",

  "personal.startBusiness.formTitle": "Detalye sa negosyo",

  "personal.startBusiness.lede": "Himoa ang imong organization ug ablihi ang owner workspace.",
  "personal.startBusiness.staffNote": "Working as staff somewhere else does not stop you from creating your own organization.",

  "personal.startBusiness.loading": "Nagkarga sa Start a Business?",

  "personal.startBusiness.modeSubscribe": "Subscribe",

  "personal.startBusiness.modeTrial": "Trial",

  "personal.startBusiness.planLoadFailed": "Dili ma-load ang plan",

  "personal.startBusiness.planLoadFailedDetail": "Balik sa Explore POS ug pilia pag-usab ang plan.",

  "personal.startBusiness.planRequired": "Pilia una ang plan",

  "personal.startBusiness.planRequiredDetail": "Ablihi ang Explore POS plans, pilia ang trial o Local Validation subscribe, dayon padayon.",

  "personal.startBusiness.postalCode": "Postal code",

  "personal.startBusiness.primaryTypeHint": "Pilia ang klase nga pinakahaum sa imong tindahan.",

  "personal.startBusiness.primaryTypeRequired": "Pilia ang panguna nga klase sa negosyo.",

  "personal.startBusiness.primaryTypeTitle": "Panguna nga klase sa negosyo",

  "personal.startBusiness.region": "Rehiyon",

  "personal.startBusiness.selectedPlan": "Gipili nga plan",

  "personal.startBusiness.sessionSwitchFailed":

    "Nahimo na ang negosyo, pero wala nabalhin ang session. Sign in pag-usab aron ablihan kini.",

  "personal.startBusiness.slug": "Organization slug",

  "personal.startBusiness.slugHint": "Auto-filled from your business name. You cannot edit this.",

  "personal.startBusiness.slugPlaceholder": "Generated from your business name",

  "personal.startBusiness.submitting": "Gihimo?",

  "personal.startBusiness.title": "Sugdi ang Negosyo",

  "personal.startBusiness.trialDays": "{days}-adlaw nga trial, dayon ang plan price.",

  "personal.startBusiness.useMyContactDetails": "Gamita ang akong Personal contact details",

  "personal.startBusiness.validationRequired": "Isulat ang ngalan sa negosyo.",

  "personal.title": "Personal home",

  "personal.info.open": "[CEB] About Personal home",

  "personal.info.title": "[CEB] About Personal home",

  "personal.todo.add": "Pagdugang og buhaton",

  "personal.todo.back": "Balik sa buhaton",

  "personal.todo.cancel": "Kanselahon",

  "personal.todo.complete": "Markahi nga nahuman",

  "personal.todo.completedToast": "Task completed",

  "personal.todo.concurrencyConflict": "Nausab ang buhaton. I-refresh ug sulayi pag-usab.",

  "personal.todo.concurrencyConflictDetail":

    "This to-do was updated on another device. Reload the latest version, then try your change again.",

  "personal.todo.reloadAndRetry": "Reload and retry",

  "personal.todo.searchLabel": "Search to-dos",

  "personal.todo.searchPlaceholder": "Search title or notes",
  "personal.todo.expandRow": "Expand to-do",
  "personal.todo.collapseRow": "Collapse to-do",

  "personal.todo.moreOptions": "More options",

  "personal.todo.hideMoreOptions": "Hide options",

  "personal.todo.quickDueLabel": "Quick due",

  "personal.todo.quickDueToday": "Today",

  "personal.todo.quickDueTomorrow": "Tomorrow",

  "personal.todo.quickDueNextWeek": "Next week",

  "personal.todo.quickDueNone": "No due",

  "personal.todo.relatedPick": "Link to",

  "personal.todo.relatedPickPlaceholder": "Choose a record",

  "personal.todo.relatedPickerOfflineHint": "Connect to pick from your People or Utang lists.",

  "personal.todo.relatedLinkLabel": "Linked to",

  "personal.todo.emptyTodayTitle": "Nothing due today",

  "personal.todo.emptyTodayDetail": "You are clear for today. Check Upcoming for what's next.",

  "personal.todo.emptyUpcomingTitle": "No upcoming to-dos",

  "personal.todo.emptyUpcomingDetail": "Add a to-do with a future due date to plan ahead.",

  "personal.todo.emptyOverdueTitle": "You're caught up on overdue",

  "personal.todo.emptyOverdueDetail": "No open to-dos are past due.",

  "personal.todo.emptyOpenTitle": "No open to-dos",

  "personal.todo.emptyOpenDetail": "Create a to-do above to get started.",

  "personal.todo.emptyCompletedTitle": "No completed to-dos yet",

  "personal.todo.emptyCompletedDetail": "Completed tasks stay here for your records.",

  "personal.todo.emptyCancelledTitle": "No cancelled to-dos",

  "personal.todo.emptyCancelledDetail": "Cancelled tasks appear here if you need to reactivate one.",

  "personal.todo.emptySearchTitle": "No matching to-dos",

  "personal.todo.emptySearchDetail": "Try a different search or clear the filter.",

  "personal.todo.countOpen": "Abli",

  "personal.todo.countOverdue": "Nalapas",

  "personal.todo.countToday": "Karon",

  "personal.todo.countUpcoming": "Umaabot",

  "personal.todo.createTitle": "Bag-ong buhaton",

  "personal.todo.editTitle": "Edit to-do",

  "personal.todo.createSuccess": "To-do added",

  "personal.todo.createSuccessBody": "Your to-do was created.",

  "personal.todo.detailTitle": "Detalye sa buhaton",

  "personal.todo.dueAt": "Petsa/oras sa deadline (opsyonal)",

  "personal.todo.dueLabel": "Deadline",

  "personal.todo.edit": "Usba",

  "personal.todo.emptyDetail": "Paghimo og buhaton sa ibabaw o usba ang filter.",

  "personal.todo.emptyTitle": "Walay buhaton dinhi",

  "personal.todo.filterCancelled": "Gikansela",

  "personal.todo.filterCompleted": "Nahuman",

  "personal.todo.filterOpen": "Abli",

  "personal.todo.filterOverdue": "Nalapas na",

  "personal.todo.filterToday": "Karon",

  "personal.todo.filterUpcoming": "Umaabot",

  "personal.todo.filters": "Mga filter sa buhaton",
  "personal.todo.filterAll": "Tanang buhaton",
  "personal.todo.cardTitle": "Mga buhaton",
  "personal.todo.newTask": "Bag-ong to-do",
  "personal.todo.railSection": "Buhaton",
  "personal.todo.groupHeader": "{count} Tasks {label}",
  "personal.todo.closeDetail": "Sirado",
  "personal.todo.openFullDetail": "Ablihi ang tibuok detalye",
  "personal.todo.emptyAllTitle": "Wala pay buhaton",
  "personal.todo.emptyAllDetail": "Paghimo og buhaton aron magsugod.",

  "personal.todo.genericError": "Adunay sayop. Sulayi pag-usab.",

  "personal.todo.lede": "Pribado nga buhaton nga magpabilin sa imong Personal account.",

  "personal.todo.loadErrorDetail": "Susiha ang koneksyon ug sulayi pag-usab.",

  "personal.todo.loadErrorTitle": "Dili makarga ang buhaton",

  "personal.todo.loading": "Nagkarga sa buhaton",

  "personal.todo.noDue": "Walay deadline",

  "personal.todo.notes": "Mga nota (opsyonal)",

  "personal.todo.priority": "Prayoridad",

  "personal.todo.priorityHigh": "Taas",

  "personal.todo.priorityLow": "Ubos",

  "personal.todo.priorityNone": "Wala",

  "personal.todo.priorityNormal": "Kasagaran",

  "personal.todo.reactivate": "I-activate pag-usab",
  "personal.todo.delete": "Tangtangon",
  "personal.todo.deleteConfirmTitle": "Tangtangon kini nga to-do?",
  "personal.todo.deleteConfirmDetail":
    "Permanenteng kuhaon ang cancelled to-do. Dili na kini mauli.",
  "personal.todo.deleteConfirm": "Permanenteng tangtangon",

  "personal.todo.relatedContact": "Tawo",

  "personal.todo.relatedId": "Related ID (opsyonal)",

  "personal.todo.relatedNone": "Wala",

  "personal.todo.relatedOrder": "Order sa kostumer",

  "personal.todo.relatedOrg": "Organisasyon",

  "personal.todo.relatedType": "May kalabotan (opsyonal)",

  "personal.todo.relatedUtang": "Relasyon sa Utang",

  "personal.todo.reminderAt": "Pahinumdom (opsyonal)",

  "personal.todo.reminderDelivered": "Napadala na ang pahinumdom",

  "personal.todo.reminderPending": "Naka-iskedyul ang pahinumdom",

  "personal.todo.reminderServerHint": "Magpadala ang ExItS og in-app notification niining orasa samtang naka-sign in ka.",

  "personal.todo.reopen": "Abliha pag-usab",

  "personal.todo.reopenedToast": "Task reopened",

  "personal.todo.save": "I-save ang mga kausaban",

  "personal.todo.saveSuccess": "Changes saved",

  "personal.todo.saveSuccessBody": "Your to-do was updated.",

  "personal.todo.status": "Kahimtang",

  "personal.todo.statusCancelled": "Gikansela",

  "personal.todo.statusCompleted": "Nahuman",

  "personal.todo.statusOpen": "Abli",

  "personal.todo.statusUpdateFailed": "Could not update task status",

  "personal.todo.title": "Buhaton",

  "personal.todo.titleField": "Titulo",

  "personal.todo.undo": "Undo",

  "personal.todo.titleRequired": "Gikinahanglan ang titulo.",

  "personal.utang.accountsFilterEmptyDetail": "Try another filter or search.",

  "personal.utang.accountsFilterEmptyTitle": "No matching accounts",

  "personal.utang.accountsLoading": "Loading accounts?",

  "personal.utang.accountsUnavailable": "Accounts could not be loaded. Summary totals above are still available.",

  "personal.utang.activeAccounts": "Active accounts",

  "personal.utang.activity": "Mga kalihokan",

  "personal.utang.addAmount": "Pagdugang og kantidad",

  "personal.utang.addByExitsConfirmHint": "Kumpirmaha kini nga tawo una sa pagdugang sa lista.",

  "personal.utang.addByExitsHint": "Use a personal ExItS ID (EX-?), not an organization ID (ORG?). Resolve the person, confirm identity, then create a contact.",

  "personal.utang.addByExitsRequiresOnline": "Kinahanglan og internet aron magdugang gamit ang ExItS ID.",

  "personal.utang.addByExitsTitle": "Pagdugang gamit ang ExItS ID / QR",

  "personal.utang.addPerson": "Pagdugang og tawo",

  "personal.utang.addPersonExits": "Pagdugang og tawo gamit ang ExItS ID",

  "personal.utang.addPersonFirst": "Pagdugang una og tawo",

  "personal.utang.addPersonKindChange": "Usba ang tipo",

  "personal.utang.addPersonKindExits": "Adunay ExItS Personal ID",

  "personal.utang.addPersonKindExitsHint": "I-scan o i-type ang Personal ExItS ID aron idugang sila sa lista.",

  "personal.utang.addPersonKindLede": "Pilia ang walay ExItS ID o i-link ang Personal ExItS identity.",

  "personal.utang.addPersonKindTitle": "Unsaon pagdugang",

  "personal.utang.addPersonKindWalkIn": "Walay ExItS ID",

  "personal.utang.addPersonKindWalkInHint": "Ngalan ug optional contact lang. Walay ExItS account link.",

  "personal.utang.addPersonManualTitle": "Pagdugang nga walay ExItS ID",

  "personal.utang.adjustBalance": "Ayoha ang balanse",

  "personal.utang.adjustmentDelta": "Pag-usab (+/-)",

  "personal.utang.amount": "Kantidad",

  "personal.utang.amountRequired": "Butang og kantidad nga sobra sa zero.",

  "personal.utang.back": "Balik sa Utang",

  "personal.utang.balanceAfter": "Balanse human",

  "personal.utang.cancelEdit": "Kanselahon",

  "personal.utang.cancelPending": "Kanselahon",

  "personal.utang.choosePerson": "Pagpili og tawo",

  "personal.utang.coming": "Moabot sa sunod nga Personal update ang bug-os nga lista ug bayad sa Utang.",

  "personal.utang.concurrencyConflict": "Nausab ang rekord. I-refresh ug sulayi pag-usab.",

  "personal.utang.settle": "I-settle",

  "personal.utang.settleTitle": "I-settle ning utang?",

  "personal.utang.settleConfirm": "Kumpirma ang settle",

  "personal.utang.settlePrivateHint": "Kini magmarka sa balanse isip settled sa imong pribadong rekord.",

  "personal.utang.settleSharedHint": "Kinahanglan kumpirmahon sa laing tawo sa dili pa ma-settle ang shared utang.",

  "personal.utang.settleAmount": "Kantidad sa settlement",

  "personal.utang.settleAfter": "Balanse human mag-settle",

  "personal.utang.settleAwaiting": "Naghuwat sa kumpirmasyon sa laing tawo sa settlement.",

  "personal.utang.markSettled": "Markahi isip settled",

  "personal.utang.markSettledHint": "Zero na ang balanse (?0). Markahi isip settled.",

  "personal.utang.statusSettled": "Settled",

  "personal.utang.statusActive": "Aktibo",

  "personal.utang.statusClosed": "Sirado",

  "personal.utang.settlementEntry": "Settlement",

  "personal.utang.settleStaleConflict": "Nausab ang balanse. I-refresh ug sulayi pag-usab mag-settle.",

  "personal.utang.settlePendingBlocked": "Kumpirma o i-dispute ang pending entries sa dili pa mag-settle.",

  "personal.utang.settleRequiresOnline": "Kinahanglan internet aron i-settle ning utang.",

  "personal.utang.confirm": "Kumpirmaha",

  "personal.utang.confirmReceived": "Kumpirmaha ang nadawat",

  "personal.utang.dispute": "I-dispute",

  "personal.utang.disputeKeep": "Ipabilin nga pending",

  "personal.utang.disputeReason": "Rason (opsyonal)",

  "personal.utang.disputeReasonAmount": "Sayop ang kantidad",

  "personal.utang.disputeReasonNotReceived": "Wala nadawat",

  "personal.utang.disputeReasonOther": "Uban pa",

  "personal.utang.disputeSubmit": "Isumite ang dispute",

  "personal.utang.dueDate": "Petsa sa bayad (opsyonal)",

  "personal.utang.dueOverdue": "Nalapas na",

  "personal.utang.dueSoon": "Hapit na ang petsa",

  "personal.utang.dueUpcoming": "Petsa",

  "personal.utang.editPerson": "Usba ang tawo",

  "personal.utang.editRequiresOnline": "Kinahanglan og internet aron ma-edit ang tawo.",

  "personal.utang.email": "Email (opsyonal)",

  "personal.utang.emailLinkedReadonly": "Email gikan sa naka-link nga ExItS account (read-only)",

  "personal.utang.entryType": "Klase",

  "personal.utang.entryTypeAdjustment": "Pag-tul-id sa balanse",

  "personal.utang.entryTypeLoan": "Gidugang nga kantidad",

  "personal.utang.entryTypePayment": "Bayad",

  "personal.utang.filterAll": "All",

  "personal.utang.filterIOwe": "I owe",

  "personal.utang.filterLabel": "Account filter",

  "personal.utang.filterOwedToMe": "Owed to me",

  "personal.utang.genericError": "Adunay sayop. Sulayi pag-usab.",

  "personal.utang.historyEmptyDetail": "Ang bayad ug pag-usab makita dinhi.",

  "personal.utang.historyEmptyTitle": "Wala pay kalihokan",

  "personal.utang.lede": "Kwarta nga imong gihatag ug kwarta nga imong utang.",

  "personal.utang.lent": "Kwarta nga gihatag ko",

  "personal.utang.lentLede": "Kwarta nga utang sa imo sa uban.",

  "personal.utang.linkExitsId": "Link ExItS ID",

  "personal.utang.linked": "Naka-link",

  "personal.utang.linkedBadge": "Linked",

  "personal.utang.listEmptyDetail": "Paghimo sa una nga rekord sa ibabaw.",

  "personal.utang.listEmptyDetailLent": "Open Record money lent above to add your first entry.",

  "personal.utang.listEmptyDetailOwe": "Open Record money I owe above to add your first entry.",

  "personal.utang.listEmptyTitle": "Wala pay rekord",

  "personal.utang.loadErrorDetail": "Susiha ang koneksyon ug sulayi pag-usab.",

  "personal.utang.loadErrorTitle": "Dili makarga ang Utang",

  "personal.utang.name": "Ngalan",

  "personal.utang.nameRequired": "Gikinahanglan ang ngalan.",

  "personal.utang.needsConfirmation": "Needs confirmation",

  "personal.utang.noBalanceChange": "Wala pa'y pagbag-o sa balanse",

  "personal.utang.notLinkedToExits": "Wala pa naka-link sa ExItS",

  "personal.utang.note": "Nota (opsyonal)",

  "personal.utang.adjustmentReason": "Reason / Note",

  "personal.utang.adjustmentReasonHelp": "Explain why this balance adjustment is needed.",

  "personal.utang.adjustmentReasonRequired": "Add a reason / note for this adjustment.",

  "personal.utang.noteOptional": "Note (optional)",

  "personal.utang.privateSaveHint": "This will be saved to your private Utang record.",

  "personal.utang.activityYouLent": "You lent {name}",

  "personal.utang.activityYouBorrowed": "You borrowed from {name}",

  "personal.utang.activityTheyLentYou": "{name} lent you",

  "personal.utang.activityTheyBorrowed": "{name} borrowed from you",

  "personal.utang.purpose": "Purpose / Note",

  "personal.utang.purposeHelp": "Add why this money was lent or borrowed so you can remember it later.",

  "personal.utang.purposeRequired": "Add a purpose / note before saving.",

  "personal.utang.recordUtang": "Record Utang",

  "personal.utang.reviewBorrowed": "You owe {name} \u20B1{amount}",

  "personal.utang.reviewLent": "You lent {name} \u20B1{amount}",

  "personal.utang.saveUtang": "Save Utang",

  "personal.utang.whatHappenedBorrowed": "What happened? I borrowed money ? I owe someone.",

  "personal.utang.whatHappenedLent": "What happened? I lent money ? someone owes me.",

  "personal.utang.owe": "Kwarta nga utang ko",

  "personal.utang.oweLede": "Kwarta nga imong utang sa uban.",

  "personal.utang.owesYou": "Adunay utang kanimo",

  "personal.utang.pendingConfirmations": "Nagpaabot kanimo ({count})",

  "personal.utang.pendingConfirmationsLede": "Ablihi ang shared utang aron kumpirmahon o i-dispute ang gi-rekord sa pikas.",

  "personal.utang.people": "Mga tawo",

  "personal.utang.peopleEmptyDetail": "Pagdugang bisan wala pa sila sa ExItS.",

  "personal.utang.peopleEmptyTitle": "Wala pay mga tawo",

  "personal.utang.peopleLede": "Mga tawo nga imong gisubay alang sa personal nga Utang.",

  "personal.utang.peopleLinkedLabel": "naka-link sa ExItS ID",

  "personal.utang.peopleUnlinkedLabel": "walay ExItS ID",

  "personal.utang.person": "Tawo",

  "personal.utang.personRequired": "Pagpili og tawo.",

  "personal.utang.perspectiveCreditor": "Adunay utang sila kanimo",

  "personal.utang.perspectiveDebtor": "Aduna kay utang kanila",

  "personal.utang.phone": "Telepono (opsyonal)",

  "personal.utang.phoneLinkedReadonly": "Telepono gikan sa naka-link nga ExItS account (read-only)",

  "personal.utang.privateRecord": "Pribado nga rekord",

  "personal.utang.recordLent": "Irekord ang gihatag",

  "personal.utang.recordOwe": "Irekord ang akong utang",

  "personal.utang.recordPayment": "Irekord ang bayad",

  "personal.utang.resolveSelf": "Kana ang imong kaugalingong ExItS ID.",

  "personal.utang.reviewAccounts": "Review accounts",

  "personal.utang.saveEntry": "I-save",

  "personal.utang.savePerson": "I-save ang mga kausaban",

  "personal.utang.searchLabel": "Search people",

  "personal.utang.searchPlaceholder": "Search by name",

  "personal.utang.sectionComing": "Sunod pa kini nga bahin sa Utang. Gamita ang Balay para sa summary.",

  "personal.utang.sendForConfirmation": "Ipadala para kumpirmahon",

  "personal.utang.sendForConfirmationHint": "This will be sent to {name} for confirmation.",

  "personal.utang.pendingLimitReached":

    "You already have 3 entries waiting for {name}'s review. Wait for one to be confirmed or disputed before adding another.",

  "personal.utang.dailyLimitReached":

    "You've reached today's limit for new Utang entries with {name}. Try again later.",

  "personal.utang.duplicateSubmission": "This Utang entry was already submitted.",

  "personal.utang.pendingWaitingCount": "{count} entries are waiting for {name}'s review.",

  "personal.utang.viewPending": "View pending entries",

  "personal.utang.sharedLedger": "Shared ledger",
  "personal.utang.sharedBy": "Shared by {name}",
  "personal.utang.ownerManagesRecord": "{name} manages this record. You can view updates.",
  "personal.utang.ownershipMine": "My record",
  "personal.utang.ownershipSharedWithMe": "Shared info",
  "personal.utang.managedByMe": "Managed by me",
  "personal.utang.managedByOther": "Managed by {name}",
  "personal.utang.readOnly": "Read only",
  "personal.utang.counterpartyAlreadyShared":
    "{name} already shared an Utang record with you.",
  "personal.utang.viewSharedRecord": "View record",
  "personal.utang.createOwnRecordHint": "You can still create your own record.",

  "personal.utang.statusCancelled": "Gikansela",
  "personal.utang.statusPrivate": "Private",
  "personal.utang.statusAutoSynced": "Shared · Auto-synced",
  "personal.utang.statusSharedReportedBy": "Shared · Reported by {name} · Pending",
  "personal.utang.savePrivately": "Save privately",
  "personal.utang.shareWithPerson": "Share with {name}",
  "personal.utang.shareOffHint": "Saved only on your ledger. They will not see this.",
  "personal.utang.shareOnHint":
    "Shared online with {name}. They will see updates right away.",
  "personal.utang.shareRequiresOnline": "Sharing with another person requires an internet connection.",
  "personal.utang.sharedEntryHint":
    "This updates the shared record {name} can view. Only you can change the balance.",
  "personal.utang.savedPrivatelyNotReceiving":
    "Saved privately. This person is not receiving shared Utang entries.",
  "personal.utang.prefsTitle": "Shared Utang from {name}",
  "personal.utang.prefsReceive": "Show shared Utang",
  "personal.utang.prefsNotifications": "Notifications",
  "personal.utang.prefsRequiresOnline": "Shared Utang preferences require an internet connection.",

  "personal.utang.statusConfirmed": "Nakumpirma",

  "personal.utang.statusDisputed": "Gi-dispute",

  "personal.utang.statusPending": "Pending",

  "personal.utang.title": "Utang",

  "personal.utang.unlinkedContact": "Wala pa na-link sa ExItS account",

  "personal.utang.waitingForName": "Nagpaabot kang {name}",

  "personal.utang.waitingForYou": "Nagpaabot kanimo",

  "personal.utang.recordedForReview": "{name} recorded an Utang entry",

  "personal.utang.workspaceEmptyDetail": "Track money you lend or owe without using paper notes.",

  "personal.utang.workspaceEmptyTitle": "No Utang yet",

  "personal.utang.workspaceLede": "Balances, people, and confirmations for money you lend or owe.",

  "personal.utang.workspaceMeta": "{active} active ? {people} people",

  "personal.utang.youOwe": "Aduna kay utang",

  "preferences.appearance": "Hitsura",

  "preferences.close": "Isira ang preferences",
  "preferences.menuLabel": "Mga seksyon sa Preferences",
  "preferences.section.appearance": "Panagway",
  "preferences.section.languageRegion": "Pinulongan ug Rehiyon",
  "preferences.section.navigation": "Nabigasyon",
  "preferences.section.accessibility": "Accessibility",
  "preferences.navigationEmpty": "Wala pay dugang navigation preferences. Ang personal nga navigation options mutungha dinhi kung available na.",
  "preferences.accessibilityEmpty": "Wala pay dugang accessibility preferences. Ang Motion preferences anaa sa Appearance.",

  "preferences.lede": "I-personalize kung giunsa pagtan-aw ug paglihok ang ExItS para nimo.",

  "preferences.title": "Mga setting",

  "prices.current": "Karon",

  "prices.dirty": "Giilisan",

  "prices.emptyDetail": "Walay active nga products nga i-price.",

  "prices.invalidPrice": "Pagsulod og balido nga price hangtod 2 decimal places.",

  "prices.itemFailed": "Dili ma-update kini nga price.",

  "prices.lede": "I-update ang selling price matag produkto. Matag kausaban i-save nga mag-inusara.",

  "prices.newPrice": "Bag-ong price",

  "prices.noChanges": "Walay wala pa na-save nga kausaban",

  "prices.nothingToSave": "Walay price changes nga i-save.",

  "prices.partialFailure": "{failed} napakyas, {succeeded} milampos. Ayoha ang conflicts ug sulayi pag-usab.",

  "prices.pendingCount": "{count} wala pa na-save nga kausaban",

  "prices.resultTitle": "Resulta sa pag-save",

  "prices.save": "I-save ang {count} ka price(s)",

  "prices.saveOne": "I-save",

  "prices.saveOneAria": "I-save ang price para sa {product}",
  "prices.resetOneAria": "I-reset ang price para sa {product}",
  "prices.savingOne": "Nag-save???",

  "prices.staleConflict": "Giilisan ang price sa laing lugar. Tan-awa ang pinakabag-o nga price ug sulayi pag-usab.",

  "prices.success": "Na-save. {changed} ka price(s) ang giilisan.",

  "prices.title": "Mga Presyo Karon",

  "prices.updatedToast": "Na-update ang price sa {product} ngadto sa {price}.",

  "purchasing.acceptChanges": "Accept changes",

  "purchasing.actionFailed": "Could not complete that action.",

  "purchasing.addLine": "Add line",

  "purchasing.addProducts": "Add products",

  "purchasing.addStockToBranch": "Add stock to {name}",

  "purchasing.orderProducts": "Mga produkto nga i-order",

  "purchasing.connectedOrderingHelp": "Mga naka-link nga shared product ra ang pwede i-order dinhi.",

  "purchasing.noReadyProducts": "Walay produkto nga andam i-order.",

  "purchasing.noReadyProductsHelp": "I-link una ang shared catalog products, unya balik dinhi aron mag-order.",

  "purchasing.openSharedCatalog": "Ablihi ang shared catalog",

  "purchasing.supplierSku": "SKU sa supplier",
  "purchasing.colProduct": "Product",
  "purchasing.colSku": "SKU",
  "purchasing.colUnit": "Unit",
  "purchasing.colPrice": "Price",
  "purchasing.colStock": "Stock",
  "purchasing.colQty": "Qty",
  "purchasing.colAction": "Action",

  "purchasing.supplierOutOfStock": "Out of stock",

  "purchasing.supplierStockInStock": "Available",

  "purchasing.supplierStockAvailable": "{n} available",

  "purchasing.supplierAvailableNow": "Available now: {qty} {unit}",

  "purchasing.supplierOverOrderWarning":
    "Requested quantity exceeds current available stock. Supplier confirmation may be required.",

  "purchasing.stockNotTracked": "Stock not tracked",

  "purchasing.stockBlocksCreate": "Remove or reduce lines that exceed supplier stock.",

  "purchasing.stockChanged": "Supplier stock changed. Refresh quantities and try again.",

  "purchasing.addProduct": "Add",

  "purchasing.categoryAll": "Tanan",

  "purchasing.categoryOther": "Uban pa",

  "purchasing.categoryFilter": "Mga kategoriya sa produkto",

  "purchasing.setupTabHelp": "I-link o ayoha una kini nga mga produkto sa Shared catalog sa dili pa mag-order.",

  "purchasing.connectInSharedCatalog": "I-connect sa shared catalog",

  "purchasing.noSetupProducts": "Walay produkto niining setup status.",

  "purchasing.noSetupProductsHelp": "Balhin sa Linked aron mag-order, o ablihi ang Shared catalog.",

  "purchasing.increaseQty": "Dugangi ang gidaghanon",

  "purchasing.decreaseQty": "Kubsi ang gidaghanon",

  "purchasing.draftSummary": "{products} produkto ?? {units} yunit",

  "purchasing.subtotal": "Kinatibuk-an",

  "purchasing.backDetail": "Back to purchase order",

  "purchasing.backDirect": "Back to direct purchases",

  "purchasing.backHub": "Back to purchasing",

  "purchasing.backOrders": "Back to purchase orders",

  "purchasing.backToReceipt": "Back to edit",

  "purchasing.boughtFrom": "Bought from",

  "purchasing.branch": "Branch",

  "purchasing.cancel": "Cancel",

  "purchasing.cancelled": "Purchase order cancelled.",

  "purchasing.changesAccepted": "Supplier changes accepted.",

  "purchasing.changesNeedApproval": "Supplier proposed changes. Accept them before receiving.",
  "purchasing.reservedUntil": "Reserved until {datetime}",

  "purchasing.choiceOrder": "Create a purchase order when you will receive later ? ordering alone does not add stock.",

  "purchasing.choiceReceive": "Receive stock when goods are already here ? inventory increases immediately.",

  "purchasing.closeAsShort": "Close remaining as short",

  "purchasing.closeRemainingHelp": "Marks leftover outstanding quantity as cancelled remaining.",

  "purchasing.confirmDirect": "Confirm direct purchase",

  "purchasing.confirmReceipt": "Confirm goods receipt",

  "purchasing.connectedReceiveBlocked": "This connected order is not ready to receive yet.",

  "purchasing.createLede": "Choose supplier, branch, and products. Stock does not change yet.",

  "purchasing.createOrder": "Create purchase order",

  "purchasing.createTitle": "New purchase order",
  "purchasing.editTitle": "Edit purchase order",
  "purchasing.editOrder": "Edit order",
  "purchasing.saveOrder": "Save order",

  "purchasing.damaged": "Damaged",

  "purchasing.deliveryReference": "Delivery reference",

  "purchasing.detailTitle": "Purchase order",

  "purchasing.directDate30": "30 days",

  "purchasing.directDate7": "7 days",

  "purchasing.directDate90": "90 days",

  "purchasing.directDateAll": "All dates",

  "purchasing.directDateFilter": "Purchase date",

  "purchasing.directDetailLede": "Direct purchase that increased inventory.",

  "purchasing.directEmpty": "No direct purchases yet",

  "purchasing.directEmptyDetail": "ExItS B2B sales to your organization appear here automatically. Record a local direct purchase when you buy outside ExItS.",

  "purchasing.directNoMatch": "No matching receipts",

  "purchasing.directNoMatchDetail": "Try another search or date filter.",

  "purchasing.directNotFound": "Direct purchase receipt was not found.",

  "purchasing.directPurchases": "Direct purchases",

  "purchasing.directPurchasesLede": "Past direct purchase receipts that increased stock.",
  "purchasing.recordDirectPurchase": "Record direct purchase",
  "purchasing.directSourceFilter": "Source",
  "purchasing.directSourceAll": "All",
  "purchasing.directSourceB2b": "B2B",
  "purchasing.directSourceLocal": "Local",
  "purchasing.directStatusFilter": "Status",
  "purchasing.directStatusAll": "All",
  "purchasing.directStatusCompleted": "Completed",
  "purchasing.directStatusVoided": "Voided",
  "purchasing.directBadgeB2b": "B2B",
  "purchasing.directBadgeLocal": "Local",
  "purchasing.directColDate": "Date",
  "purchasing.directColSeller": "Seller / Source",
  "purchasing.directColType": "Type",
  "purchasing.directColReference": "Reference",
  "purchasing.directColItems": "Items",
  "purchasing.directColTotal": "Total",
  "purchasing.directColStatus": "Status",
  "purchasing.b2bDetailTitle": "Transaction Summary",
  "purchasing.b2bDetailMissing": "This B2B purchase was not found for your organization.",
  "purchasing.b2bPurchasedFrom": "Purchased from",
  "purchasing.b2bSellerOrgId": "Organization ID",
  "purchasing.b2bSellerStore": "Seller store",
  "purchasing.b2bDiscount": "Discount",

  "purchasing.directSaveFailed": "Could not save the direct purchase.",

  "purchasing.draft": "Draft lines",

  "purchasing.draftEmpty": "No products added yet",
  "purchasing.draftEmptyDetail": "Search or browse products to add items to this receipt.",

  "purchasing.errorTitle": "Purchasing error",

  "purchasing.expiryDate": "Expiry date",

  "purchasing.lotNumberOptional": "Optional",

  "purchasing.expiryRequired": "Expiry date is required when receiving expiration-tracked stock.",

  "purchasing.clearExpiryDate": "Clear date",

  "purchasing.expiryEnableTrackingHint":
    "Expiry tracking will be enabled when this receipt is saved.",

  "purchasing.expirySetupTitle": "Set up expiry tracking",

  "purchasing.expirySetupDescription":
    "{product} already has {qty} {uom} in stock without expiration information. Assign expiration dates to the existing stock before receiving new expiry-tracked stock.",

  "purchasing.expirySetupAddGroup": "Add expiry group",

  "purchasing.expirySetupStockChanged":
    "Stock quantity changed while you were setting up expiry tracking. Refresh the allocation and try again.",

  "purchasing.expirySetupOffline": "Setting up expiry tracking needs an internet connection.",

  "purchasing.expirySetupLoadFailed": "Could not load current stock for expiry setup.",

  "purchasing.expirySetupUnauthorized": "You do not have permission to set up expiry tracking.",

  "purchasing.receiveExpiryHelper": "Expiry is recorded for this received stock.",

  "purchasing.fieldOrderDate": "Order date",

  "purchasing.fieldStatus": "Status",

  "purchasing.fieldSupplier": "Supplier",

  "purchasing.receivingAt": "Receiving at",

  "purchasing.goodReceived": "Good received",

  "purchasing.receivedBefore": "Received before",

  "purchasing.receiveNow": "Receive now",

  "purchasing.editReceiveNow": "Edit receive quantity",

  "purchasing.deliverLater": "Replace later",

  "purchasing.replaceLater": "Replace later",

  "purchasing.cancelRemaining": "Cancel remaining",

  "purchasing.remainingQuestion": "What should happen to the remaining {qty}?",

  "purchasing.remainingDecisionTitle": "Remaining quantity",
  "purchasing.remainingDecisionSummary": "{products} products · {units} units need a decision",
  "purchasing.remainingDecisionSummaryOne": "1 product · {units} units need a decision",
  "purchasing.remainingApplyToAll": "Apply to all",
  "purchasing.remainingDecisionRequired": "Choose what should happen to all remaining quantities.",
  "purchasing.remainingDecisionCol": "Decision",
  "purchasing.remainingIssueCol": "Issue",
  "purchasing.remainingCol": "Remaining",
  "purchasing.discrepancyClassifyTitle": "Classify discrepancy",
  "purchasing.discrepancyClassifyHint": "Classify the remaining quantity.",
  "purchasing.notAcceptedQty": "{qty} was not accepted",
  "purchasing.allDamaged": "All damaged",
  "purchasing.allNotDelivered": "All not delivered",
  "purchasing.allOther": "Other",
  "purchasing.notDelivered": "Not delivered",
  "purchasing.remainingToClassify": "Remaining to classify: {qty}",
  "purchasing.discrepancyNoteRequired": "Add a note for each discrepancy before continuing.",
  "purchasing.discrepancyClassificationRequired": "Classify damaged and not delivered quantities before continuing.",
  "purchasing.saveClassification": "Save classification",
  "purchasing.classifyBeforeReview": "Classify all receipt discrepancies before reviewing the receipt.",
  "purchasing.needsClassification": "Needs classification",
  "purchasing.remainingActionDeliverLater": "Deliver / replace later",
  "purchasing.remainingActionCancel": "Cancel remaining",

  "purchasing.activity.created": "Purchase order created",

  "purchasing.activity.submitted": "Submitted to supplier",

  "purchasing.activity.supplierAccepted": "Supplier accepted",

  "purchasing.activity.supplierPreparing": "Supplier preparing",

  "purchasing.activity.supplierReady": "Supplier marked ready / shipped",

  "purchasing.activity.supplierDeclined": "Supplier declined",

  "purchasing.activity.changesProposed": "Supplier proposed changes",
  "purchasing.activity.stockReserved": "Stock reserved",
  "purchasing.activity.proposalReservation": "Proposal stock hold",
  "purchasing.activity.reservationConfirmed": "Reservation confirmed",
  "purchasing.activity.reservationReleased": "Reservation released",
  "purchasing.activity.reservationExpired": "Reservation expired",

  "purchasing.activity.withdrawn": "Withdrawn",

  "purchasing.activity.cancelled": "Cancelled",

  "purchasing.activity.receipt": "Goods receipt {grn}",

  "purchasing.activity.receiptReversed": "Receipt {grn} reversed",

  "purchasing.activity.completed": "Fully received",
  "purchasing.activity.remainingClosed": "Remaining quantity cancelled",
  "purchasing.activity.awaitingPayment": "Awaiting payment",
  "purchasing.activity.paymentConfirmed": "Payment confirmed",
  "purchasing.activity.noPaymentDue": "No payment due",

  "purchasing.activity.empty": "No activity yet.",

  "purchasing.activity.partialReceipt": "Partial receipt",

  "purchasing.activity.fullyReceived": "Fully received",

  "purchasing.activity.receivedLabel": "Received",

  "purchasing.activity.showReceiptDetail": "Show receipt detail",

  "purchasing.activity.hideReceiptDetail": "Hide receipt detail",
  "purchasing.timeline": "Timeline",
  "purchasing.timelineTitle": "Purchase order timeline",
  "purchasing.timelineClose": "Close timeline",
  "purchasing.hubLede": "Manage business buying and selling activity.",
  "purchasing.buyingTitle": "Buying",
  "purchasing.buyingLede": "Buy stock from suppliers and manage purchasing activity.",
  "purchasing.buyingPrimary": "Primary actions",
  "purchasing.buyingManage": "Manage",
  "purchasing.sellingTitle": "Selling",
  "purchasing.sellingLede": "Review and manage orders other businesses place with you.",
  "purchasing.sellingPrimary": "Primary actions",
  "purchasing.sellingStatus": "By status",

  "purchasing.invalidLine": "Enter a valid quantity and unit cost.",

  "purchasing.invalidReceiveQty": "Enter valid non-negative quantities.",

  "purchasing.inventoryManageDenied": "You don't have permission to receive stock.",

  "purchasing.inventoryNotCurrentlyTracked": "Inventory is not currently tracked.",

  "purchasing.inventoryTrackingEnabled": "Inventory tracking enabled",

  "purchasing.enableInventoryTracking": "Enable inventory tracking",

  "purchasing.lines": "Lines",
  "purchasing.orderItems": "Purchase order items",
  "purchasing.addItems": "Add items",
  "purchasing.orderItemsEmpty": "No products added yet",
  "purchasing.orderItemsEmptyHelp": "Add products to build this purchase order.",
  "purchasing.seller": "Seller",
  "purchasing.export": "Export",
  "purchasing.colActions": "Actions",

  "purchasing.linesCount": "{count} lines",

  "purchasing.linesEmpty": "No lines yet.",

  "purchasing.linesRequired": "Add at least one line.",

  "purchasing.loadFailed": "Could not load purchasing data.",

  "purchasing.loading": "Loading purchasing?",

  "purchasing.lotNumber": "Batch / Lot number",

  "purchasing.manageDenied": "You don't have permission to manage purchase orders.",

  "purchasing.newOrder": "New purchase order",

  "purchasing.nextPage": "Next",

  "purchasing.noProducts": "No matching products",

  "purchasing.noProductsDetail": "Try another name, barcode, or SKU.",

  "purchasing.notFound": "Purchase order was not found.",

  "purchasing.notes": "Notes",
  "purchasing.notesOptional": "Notes (optional)",
  "purchasing.purchaseDetails": "Purchase details",
  "purchasing.receiptItems": "Receipt items",
  "purchasing.receiptTotal": "Total",
  "purchasing.addNewProduct": "Add new product",
  "purchasing.qtyShort": "Qty",
  "purchasing.costShort": "Cost",
  "purchasing.sellingPriceShort": "Selling price",
  "purchasing.costZeroMarginWarning": "Purchase cost equals the current selling price (zero margin).",
  "purchasing.costNegativeMarginWarning":
    "Purchase cost is higher than the current selling price (negative margin).",
  "purchasing.sellingPriceNeedsReview": "Selling price needs review",
  "purchasing.sellingPriceNeedsReviewDetail":
    "Purchase cost is equal to or higher than the current selling price. Review the selling price to avoid a zero or negative margin.",
  "purchasing.sellingPriceNeedsReviewDetailMany":
    "{count} received products have purchase costs equal to or higher than their current selling prices. Review their selling prices to avoid zero or negative margins.",
  "purchasing.reviewPrice": "Review price",
  "purchasing.reviewPrices": "Review prices",


  "purchasing.offline": "Purchasing needs an internet connection.",

  "purchasing.open": "Pagpalit",

  "purchasing.orderDate": "Order date",

  "purchasing.ordered": "Ordered",

  "purchasing.orders": "Purchase orders",

  "purchasing.ordersEmpty": "No purchase orders",

  "purchasing.ordersEmptyDetail": "Create a purchase order or change the filter.",
  "purchasing.ordersNoMatch": "No matching purchase orders",
  "purchasing.ordersNoMatchDetail": "Try another PO number, supplier, or status.",
  "purchasing.searchOrders": "Search purchase orders",
  "purchasing.poNumber": "PO number",

  "purchasing.ordersLede": "Draft, submit, and track purchase orders.",

  "purchasing.ordersNoStock": "Creating or submitting a purchase order does not increase inventory.",

  "purchasing.outstanding": "Outstanding",

  "purchasing.outstandingSummary": "{qty} outstanding ? {count} lines",

  "purchasing.overReceive": "Cannot receive more than outstanding quantity.",

  "purchasing.pageLabel": "Page {page} of {totalPages}",

  "purchasing.paymentTerm": "Payment",

  "purchasing.paymentMethod": "Payment method",

  "purchasing.paymentMethodIntendedHelp":
    "Choose the intended payment method for this order. This does not mean payment has been received.",
  "purchasing.paymentTiming": "Payment timing",
  "purchasing.paymentTimingHelp": "Choose when payment is due for this connected purchase order.",
  "purchasing.paymentTimingRequired": "Select a payment timing.",

  "purchasing.payBeforeTitle": "Pay before fulfillment",
  "purchasing.payBeforeBody":
    "The supplier accepted this order. Pay now, then submit your payment proof so they can start preparing.",
  "purchasing.payBeforeDueChip": "Payment due",
  "purchasing.payNow": "Pay now",
  "purchasing.submitPayment": "Submit payment",
  "purchasing.updatePaymentProof": "Update payment proof",
  "purchasing.prepaymentSubmitted": "Payment submitted",
  "purchasing.paymentSubmittedWaiting": "Waiting for seller",
  "purchasing.paymentSubmittedWaitingBody":
    "Your payment proof was submitted. The supplier must confirm before fulfillment can start.",
  "purchasing.paymentReference": "Payment reference",
  "purchasing.paymentReferenceHelp": "GCash reference or transaction ID",
  "purchasing.paymentReferenceRequired": "Enter the payment reference.",
  "purchasing.paymentDetails": "Payment details",
  "purchasing.paymentDetailsHelp": "Bank account, check number, or other details the supplier can verify",
  "purchasing.paymentDetailsRequired": "Enter bank or check details.",

  "purchasing.poPaymentMethodRequired": "Select a payment method before creating the order.",

  "purchasing.paymentMethod.cod": "COD / Pay on delivery",

  "purchasing.paymentMethod.bankTransfer": "Bank transfer",
  "purchasing.paymentMethod.bankDeposit": "Bank deposit",
  "purchasing.paymentMethod.check": "Check",

  "purchasing.paymentMethod.gcash": "GCash / Manual e-wallet",

  "purchasing.paymentMethod.utang": "Utang / Credit",

  "purchasing.paymentHelp.cod.payBefore":
    "Payment will be collected before fulfillment starts.",
  "purchasing.paymentHelp.cod.payOnDelivery":
    "Payment will be collected when the order is delivered or received.",
  "purchasing.paymentHelp.cod.supplierCredit":
    "Cash remains the intended settlement method when payment is due under supplier credit.",
  "purchasing.paymentHelp.bankDeposit.payBefore":
    "Payment will be recorded as a bank deposit before fulfillment.",
  "purchasing.paymentHelp.bankDeposit.payOnDelivery":
    "Payment will be recorded as a bank deposit when goods are received.",
  "purchasing.paymentHelp.bankDeposit.supplierCredit":
    "Payment will be recorded as a bank deposit when due under supplier credit.",
  "purchasing.paymentHelp.check.payBefore":
    "A check received before fulfillment stays pending clearing until it clears.",
  "purchasing.paymentHelp.check.payOnDelivery":
    "A check received at delivery stays pending clearing until it clears.",
  "purchasing.paymentHelp.check.supplierCredit":
    "A check under supplier credit stays pending clearing until it clears.",
  "purchasing.paymentHelp.bankTransfer.payBefore":
    "Payment can be completed before fulfillment after the supplier confirms the order.",
  "purchasing.paymentHelp.bankTransfer.payOnDelivery":
    "Payment can be completed when goods are delivered or received.",
  "purchasing.paymentHelp.bankTransfer.supplierCredit":
    "Payment can be completed when due under supplier credit after the supplier confirms the order.",
  "purchasing.paymentHelp.gcash.payBefore":
    "Payment can be recorded before fulfillment after the supplier confirms the order.",
  "purchasing.paymentHelp.gcash.payOnDelivery":
    "Payment can be recorded when goods are delivered or received.",
  "purchasing.paymentHelp.gcash.supplierCredit":
    "Payment can be recorded when due under supplier credit after the supplier confirms the order.",
  "purchasing.paymentHelp.utang": "This purchase will use your approved credit terms.",
  "purchasing.paymentHelp.cod": "Payment will be collected when the order is delivered or received.",
  "purchasing.paymentHelp.bankDeposit":
    "Payment will be recorded as a bank deposit when goods are received.",
  "purchasing.paymentHelp.check":
    "A check received at delivery stays pending clearing until it clears.",
  "purchasing.paymentHelp.bankTransfer":
    "Payment can be completed when goods are delivered or received.",
  "purchasing.paymentHelp.gcash": "Payment can be recorded when goods are delivered or received.",

  "purchasing.utang.unavailable": "unavailable",

  "purchasing.utang.notConnected": "Utang is only available for connected suppliers.",

  "purchasing.utang.permissionDenied": "You do not have permission to use Utang on purchase orders.",

  "purchasing.utang.creditNotApproved": "Approved credit terms are required before Utang can be used.",

  "purchasing.utang.noAvailableCredit": "No available credit on this relationship.",

  "purchasing.utang.insufficientCredit":
    "Order total exceeds available credit. Reduce the order or choose another payment method.",
  "purchasing.utang.creditLimit": "Credit limit",
  "purchasing.utang.outstanding": "Outstanding Utang",
  "purchasing.utang.reservedActivePos": "Reserved by active POs",
  "purchasing.utang.available": "Available credit",
  "purchasing.utang.thisPoTotal": "This PO total",
  "purchasing.utang.remainingAfterPo": "Remaining after PO",

  "purchasing.declineChanges": "Decline changes",

  "purchasing.changesDeclined": "Proposed changes declined. Waiting for supplier response.",

  "purchasing.prevPage": "Previous",

  "purchasing.productSearch": "Search name, barcode or SKU",

  "purchasing.purchaseDate": "Purchase date",

  "purchasing.purchaseAmount": "Purchase amount",

  "purchasing.purchasePrice": "Purchase price",

  "purchasing.qty": "Quantity",

  "purchasing.readyToReceive": "Ready to receive.",

  "purchasing.prepareProductsTitle": "prepareProductsTitle",

  "purchasing.prepareProductsHelp": "prepareProductsHelp",

  "purchasing.prepareProductsAction": "prepareProductsAction",

  "purchasing.prepareAllReady": "prepareAllReady",

  "purchasing.prepareAllReadyHelp": "prepareAllReadyHelp",

  "purchasing.prepareNewProduct": "prepareNewProduct",

  "purchasing.prepareMatchFound": "prepareMatchFound",

  "purchasing.prepareYourProduct": "prepareYourProduct",

  "purchasing.prepareLinkThis": "prepareLinkThis",

  "purchasing.prepareMatchExisting": "prepareMatchExisting",

  "purchasing.prepareCreateProduct": "prepareCreateProduct",

  "purchasing.prepareChooseExisting": "prepareChooseExisting",

  "purchasing.prepareSearchProducts": "prepareSearchProducts",

  "purchasing.prepareCreateFromSupplier": "prepareCreateFromSupplier",

  "purchasing.prepareSupplierProduct": "prepareSupplierProduct",

  "purchasing.preparePurchaseCost": "preparePurchaseCost",

  "purchasing.prepareYourSellingPrice": "prepareYourSellingPrice",

  "purchasing.prepareSellingPriceInvalid": "prepareSellingPriceInvalid",

  "purchasing.prepareCreateAndLink": "prepareCreateAndLink",

  "purchasing.prepareLinkFailed": "prepareLinkFailed",

  "purchasing.prepareCreateFailed": "prepareCreateFailed",

  "purchasing.prepareExposureMissing": "prepareExposureMissing",

  "purchasing.continueToReceiving": "continueToReceiving",

  "purchasing.prepareFinishSetup": "prepareFinishSetup",

  "purchasing.backToOrder": "backToOrder",

  "purchasing.previousTrackedStock": "Previous",

  "purchasing.newTrackedStock": "New tracked stock",

  "purchasing.receiptCompleted": "Receipt completed",

  "purchasing.receipts": "Ready to receive",

  "purchasing.receiptsEmpty": "Nothing ready to receive",

  "purchasing.receiptsEmptyDetail": "Submitted orders with outstanding quantity appear here.",

  "purchasing.receiptsFilter": "Receive status",

  "purchasing.receiptsLede": "Purchase orders waiting for goods receipt.",

  "purchasing.receiptsNoMatch": "No matching orders",

  "purchasing.receiptsNoMatchDetail": "Try another search or filter.",

  "purchasing.receiptsStockNote": "Inventory increases only when you confirm a goods receipt.",

  "purchasing.receive": "Receive goods",

  "purchasing.receiveAgainstPo": "Receive against this order",

  "purchasing.receiveFailed": "Could not record the goods receipt.",

  "purchasing.receiveNotes": "Receipt notes",

  "purchasing.receiveRequiresLines": "Enter at least one quantity to receive.",

  "purchasing.receiveStock": "Receive stock",

  "purchasing.receiveStockHelper":
    "Record goods you already purchased and received. Confirming this receipt adds them to inventory.",
  "purchasing.findProducts": "Find products",
  "purchasing.supplierProducts": "Supplier product",
  "purchasing.supplierPrice": "Supplier price",
  "purchasing.productAdded": "Added",
  "purchasing.categories": "Categories",
  "purchasing.category": "Category",
  "purchasing.categoriesPlaceholder": "Select categories",
  "purchasing.categoriesSelected": "{count} selected",
  "purchasing.categoriesTriggerCount": "Categories Â· {count}",
  "purchasing.selectAllCategories": "Pilia tanan",
  "purchasing.deselectAllCategories": "Tangtangon tanan",
  "purchasing.brandsPlaceholder": "Select brands",
  "purchasing.brandsSelected": "{count} selected",
  "purchasing.selectAllBrands": "Select all",
  "purchasing.deselectAllBrands": "Tangtangon tanan",
  "purchasing.clearCategories": "Clear categories",
  "purchasing.removeCategory": "Remove {name}",
  "purchasing.noMatchingProducts": "No matching products",
  "purchasing.noMatchingProductsDetail": "Try changing the search or category filters.",
  "purchasing.draftEmptyDetailLeft": "Pagdugang og produkto aron mabuo kini nga receipt.",
  "purchasing.closeFindProducts": "Sirad-an",
  "purchasing.unit": "Unit",
  "purchasing.action": "Action",
  "purchasing.inventoryTracking": "Inventory tracking",
  "purchasing.trackedOnly": "Tracked only",
  "purchasing.inventoryTrackingRequired": "Inventory tracking required",
  "purchasing.inventoryTrackingRequiredDetail":
    "{name} is not inventory-tracked. Enable tracking before receiving it.",
  "purchasing.removeNamed": "Remove {name}",
  "purchasing.recentCompletedReceipts": "Recent completed receipts",
  "purchasing.viewAllDirectPurchases": "View all direct purchases",
  "purchasing.completedReceiptsEmpty": "No completed receipts yet",
  "purchasing.completedReceiptsEmptyDetail": "Completed Receive Stock transactions will appear here.",
  "purchasing.receiveStockConfirm": "Receive stock",
  "purchasing.view": "View",

  "purchasing.receiveStockLede": "Record a direct purchase and increase inventory.",

  "purchasing.receivingIntoBranch": "Receiving into: {name}",

  "purchasing.receivingBranch": "Receiving branch",

  "purchasing.receivedAtBranch": "Received at: {name}",

  "purchasing.branchSwitchDraftReset":

    "Workspace branch changed. Your draft was cleared ??? re-enter items for the current branch.",

  "purchasing.receiveStockNotTracked": "Only inventory-tracked products can be received here.",

  "purchasing.receiveSubtitle": "Confirm quantities received.",

  "purchasing.receiveTitle": "Receive goods",
  "purchasing.searchReceiveLines": "Search products on this order",
  "purchasing.receiveLineFilter": "Receive line filter",
  "purchasing.receiveFilterOutstanding": "Outstanding",
  "purchasing.receiveFilterAll": "All lines",
  "purchasing.receiveLinesEmpty": "No lines on this order",
  "purchasing.receiveLinesEmptyDetail": "This purchase order has no products to receive.",
  "purchasing.receiveLinesNoMatch": "No matching lines",
  "purchasing.receiveLinesNoMatchDetail": "Try another search or show all lines.",
  "purchasing.receiveProduct": "Product",
  "purchasing.yes": "Yes",
  "purchasing.no": "No",

  "purchasing.received": "Received",

  "purchasing.receiving": "Receiving?",

  "purchasing.receivingWill": "Receiving will:",

  "purchasing.trackingStartsWithReceived":

    "Tracking starts with the quantity received in this receipt.",

  "purchasing.reference": "Reference / receipt no.",

  "purchasing.removeLine": "Remove",

  "purchasing.reviewDirect": "Review receipt",

  "purchasing.reviewReceipt": "Review receipt",
  "purchasing.receiptSummaryTitle": "Receipt summary",

  "purchasing.saveFailed": "Could not create the purchase order.",

  "purchasing.saving": "Saving?",

  "purchasing.searchDirect": "Search direct purchases",

  "purchasing.searchReceipts": "Search ready to receive",

  "purchasing.selectProduct": "Select a product first.",

  "purchasing.selectSupplier": "Select a supplier",

  "purchasing.sourceEmpty": "No source named",

  "purchasing.sourceName": "Source name",

  "purchasing.sourcePlaceholder": "Store or supplier name",

  "purchasing.statusAll": "All",

  "purchasing.statusCancelled": "Cancelled",

  "purchasing.statusDraft": "Draft",

  "purchasing.statusFilter": "Status",

  "purchasing.statusOrdered": "Ordered",

  "purchasing.statusPartial": "Partial",

  "purchasing.statusReceived": "Received",

  "purchasing.submit": "Submit order",

  "purchasing.submitted": "Purchase order submitted. Inventory unchanged until goods receipt.",

  "purchasing.supplier": "Supplier",

  "purchasing.supplierRequired": "Select a supplier.",

  "purchasing.suppliers": "Suppliers",

  "purchasing.title": "Pagpalit",

  "purchasing.totalCost": "Total cost",

    "purchasing.payment": "Payment",
  "purchasing.prepayment": "Prepayment",
  "purchasing.amountPaid": "Amount paid",
  "purchasing.confirmedBy": "Confirmed by",
  "purchasing.confirmedAt": "Confirmed at",
  "purchasing.settlementNotes": "Settlement notes",
  "purchasing.prepaidSettlementMissing": "Prepayment settlement data is missing for this pay-in-advance order. Contact the supplier or support before receiving — do not re-enter payment details.",
  "purchasing.supplierCreditReceiveHint": "Accepted goods value will be posted to the approved supplier credit account.",
  "purchasing.thisReceipt": "This receipt",
  "purchasing.previouslyReceivedValue": "Previously received",
  "purchasing.remainingValue": "Remaining",
  "purchasing.awaitingGoodsReceipt": "Awaiting goods receipt",
  "purchasing.paymentSettled": "Paid / Settled",
  "purchasing.readyForReceipt": "Ready for receipt",
  "purchasing.receivingStatus": "Receiving",
  "purchasing.fulfillmentStatus": "Fulfillment",
  "purchasing.transferReference": "Bank reference",
  "purchasing.checkReference": "Check number",
"purchasing.paymentAtReceipt": "Bayad sa resibo",

  "purchasing.paymentStatus": "Kahimtang sa bayad",

  "purchasing.paidInFull": "Gibayad tanan",

  "purchasing.supplierCredit": "Supplier credit",

  "purchasing.purchaseTotal": "Kinatibuk-ang palit",

  "purchasing.paidNow": "Gibayad karon",

  "purchasing.balanceDue": "Balanse nga bayran",

  "purchasing.remainingCredit": "Balanse nga bayran",

  "purchasing.dueDateOptional": "Petsa sa bayad (opsyonal)",

  "purchasing.paymentMethodAtReceipt": "Paagi sa bayad sa resibo",

  "purchasing.paymentMethodRequired": "Pagpili og paagi sa bayad kung adunay gibayad.",

  "purchasing.supplierRequiredForCredit": "Pagpili og supplier aron marekord ang supplier credit.",

  "purchasing.invalidPaidNow": "Pagsulod og balido nga kantidad nga gibayad.",

  "purchasing.paidNowExceedsTotal": "Ang gibayad dili molapas sa kinatibuk-ang gasto.",

  "supplierPayables.title": "Supplier Credit",

  "supplierPayables.summaryLede": "Mga balanse nga bayaran niini nga supplier gikan sa nadawat nga pagpalit.",

  "supplierPayables.outstanding": "Outstanding",

  "supplierPayables.overdue": "Overdue",

  "supplierPayables.openCount": "Open payables",

  "supplierPayables.paidCount": "Paid payables",

  "supplierPayables.approvedCreditLimit": "Approved credit limit",
  "supplierPayables.reservedActivePos": "Reserved by active POs",
  "supplierPayables.availableCredit": "Available credit",
  "supplierPayables.usedOfLimit": "Used {percent}% of {limit}",
  "supplierPayables.utilizationUnavailable": "Utilization unavailable",
  "supplierPayables.utilizationProgress": "Credit utilization",
  "supplierPayables.filterAria": "Filter payables",
  "supplierPayables.filter.open": "Open",
  "supplierPayables.filter.overdue": "Overdue",
  "supplierPayables.filter.paid": "Paid",
  "supplierPayables.filter.all": "All",

  "supplierPayables.listTitle": "Payables",

  "supplierPayables.outstandingPayables": "Outstanding Payables",

  "supplierPayables.amountPaid": "Amount Paid",

  "supplierPayables.originalAmount": "Orihinal nga kantidad",

  "supplierPayables.paidAtReceipt": "Gibayad sa resibo",

  "supplierPayables.laterPayments": "Mga sunod nga bayad",

  "supplierPayables.totalPaid": "Kinatibuk-ang bayad",

  "supplierPayables.balance": "Balanse",

  "supplierPayables.balanceDue": "Balance Due",

  "supplierPayables.dueDate": "Due Date",

  "supplierPayables.recordPayment": "Record Payment",

  "supplierPayables.payNow": "Bayad karon",

  "supplierPayables.payNowNotReady": "Wala pa andam ang online payment initiation.",

  "supplierPayables.onlinePaymentUnavailable":
    "Wala pa available ang online supplier payment. Walay manual self-settlement.",

  "supplierPayables.paymentHistory": "Payment History",

  "supplierPayables.remainingBalance": "Nahabilin nga balanse",

  "supplierPayables.viewDetails": "Tan-awa ang detalye",

  "supplierPayables.detailTitle": "Detalye sa payable",

  "supplierPayables.source": "Tinubdan",

  "supplierPayables.receiptDate": "Petsa sa resibo",

  "supplierPayables.voidReason": "Rason sa void",

  "supplierPayables.reverseBlockedByPayments":

    "Dili mabalik ang resibo tungod kay aduna nay narekord nga bayad sa supplier.",

  "supplierPayables.paymentMethod": "Paagi sa bayad",

  "supplierPayables.reference": "Reference",

  "supplierPayables.notes": "Mga nota",

  "supplierPayables.amount": "Kantidad",

  "supplierPayables.overpay": "Ang bayad dili molapas sa balance due.",

  "supplierPayables.amountRequired": "Pagsulod og kantidad sa bayad nga labaw sa zero.",

  "supplierPayables.recordFailed": "Dili marekord ang bayad.",

  "supplierPayables.recording": "Nagrekord???",

  "supplierPayables.confirmPayment": "Irekord ang bayad",

  "supplierPayables.cancel": "Cancel",

  "supplierPayables.empty": "Wala pay supplier payables.",
  "supplierPayables.emptyOpen": "No open payables.",

  "supplierPayables.noPayments": "Wala pay narekord nga bayad.",

  "supplierPayables.loadFailed": "Dili ma-load ang supplier credit.",

  "supplierPayables.status.open": "Open",

  "supplierPayables.status.partiallyPaid": "Partial nga bayad",

  "supplierPayables.status.paid": "Nabayran",

  "supplierPayables.status.voided": "Voided",

  "supplierPayables.method.cash": "Cash",

  "supplierPayables.method.bankTransfer": "Bank transfer",

  "supplierPayables.method.gcash": "GCash",

  "supplierPayables.method.other": "Lain",

  "supplierPayables.source.goodsReceipt": "Goods receipt",

  "supplierPayables.source.directPurchase": "Direct purchase",
  "supplierPayables.source.sale": "Sale",

  "purchasing.unitCost": "Unit cost",
  "purchasing.catalogPrice": "Supplier/catalog price",

  "purchasing.unknownSupplier": "Unknown supplier",

  "purchasing.unnamedPo": "Purchase order",

  "purchasing.useAnotherSource": "Use another source",

  "purchasing.willIncreaseStock": "Confirming will increase inventory now.",

  "pwa.refresh": "I-refresh karon",
  "pwa.updateTitle": "I-refresh aron makuha ang lab-as nga bersyon",
  "pwa.updateBody":
    "Andam na ang bag-ong bersyon sa ExItS niini nga device. I-refresh karon aron ma-load kini. Magpabilin ka nga naka-sign in, ug dali ra kini.",
  "pwa.updateSaleBody":
    "Adunay bukas pa nga baligya niini nga screen. Human-a una kini, unya i-refresh. Kung i-refresh nimo karon, mabalda ang maong baligya.",
  "pwa.continueSale": "Ipadayon kini nga baligya",

  "pwa.updateAvailable": "Adunay update",

  "qr.cameraHint": "Use live camera, upload a QR photo, or enter the ExItS ID manually.",

  "qr.cameraUnavailable": "Camera or photo decode is unavailable. Enter the ExItS ID instead.",

  "qr.cameraUnsupported": "Live scanning isn't supported in this browser.",

  "qr.clear": "Clear",

  "qr.closeScanner": "Close",

  "qr.copied": "Copied",

  "qr.copyId": "Copy ID",

  "qr.decodeFailed": "No QR code was found in that photo.",

  "qr.enterId": "Enter ExItS ID manually",

  "qr.inputHint": "Use live camera, upload a QR photo, or enter the ExItS ID manually.",

  "qr.insecureContext": "Live camera requires HTTPS or localhost. Upload a QR image or enter the ExItS ID instead.",

  "qr.invalidPayload": "That is not a valid ExItS QR or public ID.",

  "qr.liveScanPrompt": "Point your camera at an ExItS QR code.",

  "qr.liveScanTitle": "Scan QR code",

  "qr.manualHint": "Type the ExItS ID, then search.",

  "qr.modeManual": "Enter ExItS ID",

  "qr.modeScan": "Scan QR",

  "qr.modeToggleAria": "Choose how to enter an ExItS ID",

  "qr.noCamera": "No camera is available on this device.",

  "qr.openCamera": "Open camera",

  "qr.organizationNotAllowedHere": "This is an organization ExItS ID (ORG?). Only a personal ExItS ID (EX-?) can be added here.",

  "qr.permissionDenied": "Camera access is blocked.",

  "qr.personalNotAllowedHere": "This is a personal ExItS ID (EX-?). Only an organization ExItS ID (ORG?) is allowed here.",

  "qr.resolve": "Search",

  "qr.scan": "Scan QR",

  "qr.scanFrameHint": "Keep the QR inside the frame.",

  "qr.scanHint": "Scan with the camera or upload a QR photo.",

  "qr.scanWithCamera": "Scan with camera",

  "qr.scanning": "Reading?",

  "qr.share": "Share",

  "qr.startingCamera": "Starting camera?",

  "qr.torchOff": "Flashlight off",

  "qr.torchOn": "Flashlight",

  "qr.tryAgain": "Try again",

  "qr.unsupportedExitsQr": "That's not a supported ExItS QR code.",

  "qr.uploadImage": "Upload QR image",

  "qr.wrongPurpose": "This QR code can't be used here.",

  "register.deniedDetail": "Dili tugotan ang access sa register para niining account.",

  "register.empty": "No cash registers yet. Create one before opening a shift.",

  "register.hasOpenShift": "Adunay abierto nga shift",

  "register.listLede": "Cash counters for opening shifts. Separate from authorized devices (browser/app installations).",

  "register.myLede": "Your operational cash register for this branch.",

  "register.listTitle": "Cash registers",

  "register.myTitle": "My cash register",

  "register.loadError": "Could not load cash registers.",

  "register.noOpenShift": "Walay abierto nga shift",

  "register.openShiftStatus": "Open shift",

  "register.availableStatus": "Available",

  "register.statusReady": "Ready",

  "register.cashierLabel": "Cashier",

  "register.openedLabel": "Opened",

  "register.openingCashLabel": "Opening cash",

  "register.transactionsLabel": "Transactions",

  "register.cashSalesLabel": "Cash sales",

  "register.continueSelling": "Continue selling",

  "register.viewMyShift": "View my shift",

  "register.viewShift": "View shift",
  "register.viewHistory": "History",
  "register.viewTransactions": "Transactions",
  "register.historyTitle": "Register history",
  "register.historyDateRange": "Activity date range",
  "register.historyShiftsTitle": "Shifts on this register",
  "register.historyShiftsEmpty": "No shifts in this date range.",
  "register.backToHistory": "Back to register history",
  "register.notFound": "That cash register was not found.",
  "register.activityLoadError": "Could not load register activity.",
  "register.activityOpenShifts": "Open shifts",
  "register.activityClosedShifts": "Closed shifts",
  "register.activitySales": "Completed sales",
  "register.activityGross": "Gross sales",
  "register.activityCash": "Cash sales",
  "register.activityGCash": "GCash",
  "register.activityUtang": "Utang",
  "register.preset.today": "Today",
  "register.preset.last7Days": "Last 7 days",
  "register.preset.last30Days": "Last 30 days",
  "register.preset.thisWeek": "This week",
  "register.preset.thisMonth": "This month",
  "transactions.registerTitle": "Register transactions",
  "transactions.registerLede": "Sales recorded on this cash register.",
  "transactions.shiftTitle": "Shift transactions",
  "transactions.shiftLede": "Sales recorded on this cashier shift.",
  "transactions.deniedDetail": "Sales history is not allowed for this account.",
  "transactions.dateRange": "Transaction date range",
  "transactions.loadError": "Could not load transactions.",
  "transactions.empty": "No transactions in this range.",
  "transactions.emptyDetail": "Try another date range or open a different register or shift.",
  "transactions.viewSummary": "View transaction summary",
  "transactions.pageOf": "Page {page} of {pages}",
  "transactions.prevPage": "Previous",
  "transactions.nextPage": "Next",
  "transactions.pageRange": "{start}?{end} of {total}",
  "transactions.col.saleNumber": "Sale No.",
  "transactions.col.dateTime": "Date / Time",
  "transactions.col.cashier": "Cashier",
  "transactions.col.payment": "Payment",
  "transactions.col.status": "Status",
  "transactions.col.amount": "Amount",
  "shift.col.shift": "Shift",
  "shift.col.cashier": "Cashier",
  "shift.col.register": "Register",
  "shift.col.opened": "Opened",
  "shift.col.closed": "Closed",
  "shift.col.status": "Status",
  "shift.col.transactions": "Transactions",
  "shift.col.sales": "Sales",
  "shift.col.variance": "Variance",
  "shift.col.actions": "Actions",
  "shift.viewTransactions": "View transactions",
  "shift.viewTransactionsDetail": "Sales recorded on this shift",
  "shift.backToShift": "Back to shift",
  "shift.myHistoryTitle": "My shifts history",
  "shift.historyTitle": "Shift history",
  "shift.historyDateRange": "Shift date range",
  "shift.historyEmpty": "No shifts in this date range.",
  "shift.openShiftsTitle": "Open shifts",
  "shift.openShiftsEmpty": "No open shifts on this branch.",
  "shift.loadHistoryError": "Could not load shift history.",
  "shift.statusClosed": "Closed",
  "shift.filterStatus": "Status",
  "shift.filterStatusAll": "All statuses",
  "shift.filterRegister": "Register",
  "shift.filterRegisterAll": "All registers",
  "shift.filterCashier": "Cashier",
  "shift.filterCashierAll": "All cashiers",

  "register.preparingMine": "Preparing your cash register?",

  "register.cashierNoRegister": "No register available. Ask your manager to make a register available.",

  "register.viewOnly": "You can view cash registers. Creating or editing them needs manager access.",

  "registers.back": "Back to cash registers",

  "reports.activeRange": "Range",

  "reports.apply": "Apply",

  "reports.back": "Back to reports",

  "reports.branchLabel": "Branch context",

  "reports.branchOrgWideNote": "Branch-capable reports default to the current branch. Organization-only reports stay all-branch.",

  "reports.scope.label": "Report scope",

  "reports.scope.help": "Branch-capable reports default to the current branch. All branches is explicit when selected. Organization-only reports always show all-branch / org totals.",

  "reports.scope.currentBranch": "Current branch",

  "reports.scope.allBranches": "All branches",

  "reports.scope.orgOnlyNote": "This report includes all branches (organization-wide).",

  "reports.scope.noDataForBranch": "No report rows for this branch in the selected period.",

  "reports.cashVariance": "Cash variance",

  "reports.classicExpenses": "Expenses report",

  "reports.classicInventory": "Inventory report",

  "reports.classicLede": "Organization business reports.",

  "reports.classicSales": "Sales report",

  "reports.classicSection": "Business reports",

    "reports.classicUtang": "Utang report",

  "reports.hub.dashboardDetail": "Business performance and key trends",

  "reports.hub.salesTitle": "Sales",

  "reports.hub.salesDetail": "Revenue, payments and sales activity",

  "reports.hub.utangTitle": "Utang",

  "reports.hub.utangDetail": "Customer credit and outstanding balances",

  "reports.hub.inventoryTitle": "Inventory",

  "reports.hub.inventoryDetail": "Stock levels, movement and expiry",

  "reports.hub.expensesTitle": "Expenses",

  "reports.hub.expensesDetail": "Business spending and expense activity",

  "reports.hub.salesOverviewTitle": "Sales overview",

  "reports.hub.salesOverviewDetail": "Revenue, payments and sales activity",

  "reports.hub.inventoryOverviewTitle": "Inventory overview",

  "reports.hub.inventoryOverviewDetail": "Stock levels, movement and expiry",

  "reports.hub.expensesOverviewTitle": "Expenses overview",

  "reports.hub.expensesOverviewDetail": "Business spending and expense activity",

  "reports.hub.utangOverviewTitle": "Utang overview",

  "reports.hub.utangOverviewDetail": "Customer credit and outstanding balances",

  "reports.hub.category.overview": "Overview",

  "reports.hub.categoriesLabel": "Report categories",

  "reports.hub.searchLabel": "Search reports",

  "reports.hub.searchPlaceholder": "Search reports...",

  "reports.hub.searchResults": "Matching reports",

  "reports.hub.searchEmpty": "No reports match your search.",

  "reports.hub.categoryEmpty": "No reports in this category.",

  "reports.hub.upgradeTitle": "Advanced reporting",

  "reports.hub.upgradeDetail": "More profitability, purchasing and inventory analysis is available on Pro.",

  "reports.hub.viewPlan": "View plan",

  "reports.hub.desc.salesSummary": "Sales totals and transaction performance",

  "reports.hub.desc.salesByPayment": "Breakdown of sales by payment method",

  "reports.hub.desc.salesByProduct": "Sales performance by product",

  "reports.hub.desc.returns": "Returned items and refund activity",

  "reports.hub.desc.profitability": "Gross profit and margin for the period",

  "reports.hub.desc.productProfitability": "Rank products by profit, sales, or margin",

  "reports.hub.desc.inventoryStatus": "Current stock levels by location",

  "reports.hub.desc.inventoryMovements": "Stock in, out, and transfer activity",

  "reports.hub.desc.stockCountVariance": "Differences between counted and system stock",

  "reports.hub.desc.purchasingSummary": "Purchase activity for the selected period",

  "reports.hub.desc.purchaseOutstanding": "Open purchase orders and receipts",

  "reports.hub.desc.supplierPurchasing": "Purchasing totals by supplier",

  "reports.hub.desc.supplierPayables": "Balances owed to suppliers",

  "reports.hub.desc.expenseSummary": "Expense totals for the selected period",

  "reports.hub.desc.utangByProduct": "Customer credit balances by product",

  "reports.hub.desc.shiftSummary": "Shift activity and register performance",

  "reports.hub.desc.cashVariance": "Cash drawer expected vs counted differences",

  "reports.commercialDiscountUnavailable": "Ang commercial discount totals anaa na sa sales reports.",

  "reports.datePresets": "Date range",

  "reports.emptyDetail": "Try another date range or branch scope.",

  "reports.emptyTitle": "No report rows for this period",

  "reports.errorTitle": "Report error",

  "reports.export.csv": "I-export ang CSV",

  "reports.export.failed": "Napakyas ang export. Sulayi pag-usab.",

  "reports.export.noData": "Walay data nga i-export",

  "reports.export.preparing": "Giandam ang export???",

  "reports.expenseSummary": "Expense summary",

  "reports.asOfSnapshot": "This report is a point-in-time snapshot (as of now).",

  "reports.filtersTitle": "Filters",

  "reports.fromDate": "From",

  "reports.groupExpenses": "Expenses",

  "reports.groupInventory": "Inventory",

  "reports.groupPurchasing": "Purchasing",

  "reports.groupSales": "Sales",

  "reports.groupShifts": "Shifts",

  "reports.groupUtang": "Utang",

  "reports.invalidRange": "Choose a valid from/to range within 366 days.",

  "reports.inventoryMovements": "Inventory movements",

  "reports.inventoryStatus": "Inventory status",

  "reports.lede": "Analyze your business across the locations you can access.",

  "reports.loadError": "Could not load this report.",

  "reports.loading": "Loading report?",

  "reports.metric.absVariance": "Absolute variance",

  "reports.metric.avgTxn": "Average transaction",

  "reports.metric.cashVariance": "Cash variance",

  "reports.metric.closedShifts": "Closed shifts",

  "reports.metric.preDiscountGross": "Baligya sa wala pa ang diskwento",

  "reports.metric.commercialDiscounts": "Commercial diskwento",

  "reports.metric.netSubtotal": "Netong subtotal",

  "reports.metric.tax": "Buhis",

  "reports.metric.completedSales": "Nahuman nga baligya",

  "reports.metric.netSales": "Netong baligya",

  "reports.metric.commercialDiscountNote": "Commercial diskwento",

  "reports.metric.completedCounts": "Completed counts",

  "reports.metric.expenseCount": "Expense count",

  "reports.metric.expenses": "Expenses",

  "reports.metric.gross": "Nahuman nga baligya",

  "reports.metric.lowStock": "Low stock",

  "reports.metric.movements": "Movements",

  "reports.metric.net": "Netong baligya",

  "reports.metric.orderedQty": "Ordered qty",

  "reports.metric.orders": "Orders",

  "reports.metric.outOfStock": "Out of stock",

  "reports.metric.outstanding": "Outstanding",

  "reports.metric.outstandingOrders": "Outstanding orders",

  "reports.metric.outstandingQty": "Outstanding qty",

  "reports.metric.overdue": "Overdue",

  "reports.metric.receivedQty": "Received qty",

  "reports.metric.refundAmount": "Refund amount",

  "reports.metric.returnCount": "Return count",

  "reports.metric.returnedQty": "Returned quantity",

  "reports.metric.returns": "Returns",

  "reports.metric.shiftCount": "Shifts",

  "reports.metric.signedVariance": "Signed variance",

  "reports.metric.tracked": "Tracked products",

  "reports.metric.transactions": "Transactions",

  "reports.metric.utangCount": "Utang sale count",

  "reports.metric.utangSales": "Utang sales",

  "reports.metric.varianceLines": "Variance lines",

  "reports.metric.voidedExpenses": "Voided expenses",

  "reports.metric.voids": "Voids",

  "reports.metric.cogs": "COGS",

  "reports.metric.knownCogs": "Known COGS",

  "reports.metric.grossProfit": "Gross profit",

  "reports.metric.grossMargin": "Gross margin",

  "reports.metric.costIncomplete": "Cost completeness",

  "reports.costIncompletePartial":

    "Naay kulang o partial nga sale costs ??? wala ipakita ang gross profit.",

  "reports.costIncompleteUnavailable":

    "Dili available ang sale costs niining period ??? wala ipakita ang gross profit.",

  "reports.metric.wasteLossCost": "Waste / loss cost",

  "reports.metric.stockUseCost": "Internal use (stock use) cost",

  "reports.metric.costCompleteness": "Cost completeness",

  "reports.noBranch": "No branch bound",

  "reports.open": "Reports",

  "reports.operationalLede": "Operational report totals for the selected period.",

  "reports.overview": "Overview",

  "reports.preset.custom": "Custom",

  "reports.preset.thisMonth": "This month",

  "reports.preset.thisWeek": "This week",

  "reports.preset.today": "Today",

  "reports.preset.yesterday": "Yesterday",

  "reports.purchaseOutstanding": "Purchase outstanding",

  "reports.purchasingSummary": "Purchasing summary",

  "reports.returns": "Returns",

  "reports.profitability": "Profitability",

  "reports.productProfitability": "Product profitability",

  "reports.productProfitabilityLede":

    "I-rank ang mga produkto pinaagi sa gross profit, net sales, o margin gamit ang immutable sale cost snapshots. Gross profit makita ra kung Complete ang COGS.",

  "reports.rank.label": "I-rank base sa",

  "reports.rank.grossProfitDesc": "Pinakataas nga gross profit",

  "reports.rank.grossProfitAsc": "Pinakaubos nga gross profit",

  "reports.rank.netSalesDesc": "Pinakataas nga net sales",

  "reports.rank.grossMarginDesc": "Pinakataas nga gross margin %",

  "reports.col.product": "Produkto",

  "reports.col.qtySold": "Kadaghan nga nabaligya",

  "reports.col.returnedQty": "Gibalik nga qty",

  "reports.metric.cogsStatus": "COGS status",

  "reports.salesByPayment": "Sales by payment",

  "reports.salesByProduct": "Sales by product",

  "reports.salesSummary": "Sales summary",

  "reports.shiftSummary": "Shift summary",

  "reports.stockCountVariance": "Stock-count variance",

  "reports.supplierPurchasing": "Supplier purchasing",

  "reports.supplierPayables": "Supplier credit",

  "reports.supplierPayables.lede":

    "Mga balanse sa tibuok organisasyon nga bayaran sa suppliers gikan sa nadawat nga pagpalit (as-of).",

  "reports.supplierPayables.outstanding": "Outstanding",

  "reports.supplierPayables.overdue": "Overdue",

  "reports.supplierPayables.open": "Open",

  "reports.supplierPayables.partiallyPaid": "Partial nga bayad",

  "reports.supplierPayables.supplier": "Supplier",

  "reports.supplierPayables.source": "Tinubdan",

  "reports.supplierPayables.receiptDate": "Petsa sa resibo",

  "reports.supplierPayables.originalAmount": "Orihinal nga kantidad",

  "reports.supplierPayables.paidAtReceipt": "Gibayad sa resibo",

  "reports.supplierPayables.laterPayments": "Mga sunod nga bayad",

  "reports.supplierPayables.totalPaid": "Kinatibuk-ang bayad",

  "reports.supplierPayables.balance": "Balanse",

  "reports.supplierPayables.dueDate": "Petsa sa bayad",

  "reports.supplierPayables.status": "Kahimtang",

  "reports.supplierPayables.asOf": "Ingon sa",

  "reports.supplierPayables.supplierBalances": "Mga balanse sa supplier",

  "reports.supplierPayables.payableDetail": "Detalye sa payable",

  "reports.supplierPayables.oldestDue": "Pinakadaang due date",

  "reports.supplierPayables.source.goodsReceipt": "Goods Receipt",

  "reports.supplierPayables.source.directPurchase": "Direct Purchase",
  "reports.supplierPayables.source.sale": "Sale",

  "reports.switchBranch": "Switch branch",

  "reports.timezoneNote": "Dates use UTC calendar days (server ReportDateRange). Explicit fromDate/toDate are sent on every query.",

  "reports.title": "Reports",

  "reports.toDate": "To",

  "reports.unknownSupplier": "Supplier",

  "reports.utangByProduct": "Utang by product",

  "returns.alreadyReturned": "Na-return na ang tanang items niining transaction.",

  "returns.alreadyReturnedDetail": "Walay nahabilin nga i-return niining transaction.",

  "returns.back": "Balik sa returns",

  "returns.backToEdit": "Balik sa pag-edit",
  "returns.returnsPending": "Returns pending",
  "returns.returnsProcessed": "Returns processed",
  "returns.statusCompletedReturnsPending": "Completed · Returns pending",
  "returns.statusCompletedReturnsProcessed": "Completed · Returns processed",
  "returns.returnedItems": "Returned items",
  "returns.pendingInspection": "Pending inspection",
  "returns.classified": "Classified",
  "returns.process": "Process",
  "returns.returnInspection": "Return inspection",
  "returns.returnedQuantity": "Returned quantity",
  "returns.sellableAgain": "Sellable again",
  "returns.damagedWriteOff": "Damaged / write-off",
  "returns.totalClassified": "Total classified must match returned quantity.",
  "returns.classifiedProgress": "Classified {classified} / {returned}",
  "returns.saveClassification": "Save classification",
  "returns.reviewReturn": "Review return",
  "returns.finalizeReturns": "Finalize returns",
  "returns.inventoryImpact": "Inventory impact",
  "returns.financialImpact": "Financial impact",
  "returns.originalSaleTotal": "Original sale total",
  "returns.amountPreviouslyPaid": "Amount previously paid",
  "returns.remainingAmountDue": "Remaining amount due",
  "returns.refundRemaining": "Refund remaining",
  "returns.recordRefund": "Record refund",
  "returns.refundReference": "Refund reference",
  "returns.refundDue": "Refund due",

  "returns.cannotReturn": "Dili ma-return kini nga transaction.",

  "returns.cannotReturnVoided": "Dili ma-return ang voided transactions.",

  "returns.confirmLede": "I-review ang items sa wala pa i-submit",

  "returns.confirmSubmit": "Kumpirmaha ang return",

  "returns.confirmTitle": "Kumpirmaha ang return",

  "returns.continue": "I-review ang return",

  "returns.decreaseQty": "Pakunhuri ang quantity",

  "returns.detailTitle": "Detalye sa return",

  "returns.doNotRestockHint": "Gamita kini para sa damaged, spoiled, opened, o dili na mabaligya nga items.",

  "returns.doNotReturnToStock": "Ayaw ibalik sa stock",

  "returns.errorDenied": "Wala kay permiso nga mag-process og returns.",

  "returns.errorGeneric": "Dili ma-process kini nga return. Sulayi pag-usab.",

  "returns.errorNoShift": "Ablihi ang cashier shift sa wala pa maghatag og cash refund.",

  "returns.errorNotFound": "Wala makita ang return.",

  "returns.errorOffline": "Kinahanglan og internet connection ang returns.",

  "returns.errorSecureId": "Dili makahimo kini nga browser og secure transaction ID. I-reload ang app o gamita ang supported browser sa wala pa mag-process sa return.",

  "returns.errorStale": "Nausab kini nga transaction. I-review ang updated nga returnable items.",

  "returns.estimateDisclaimer": "Ang final refund i-confirm sa server human nimo i-submit.",

  "returns.estimatedRefund": "Gibanabana nga refund",

  "returns.increaseQty": "Dugangi ang quantity",

  "returns.lede": "Pangita og transaction, i-return ang items, ug tan-awa ang bag-ong returns.",

  "returns.linesTitle": "Na-return nga items",

  "returns.loadError": "Dili ma-load ang return details.",

  "returns.missingReturn": "Walay gipili nga return.",

  "returns.missingSale": "Walay gipili nga transaction.",

  "returns.notes": "Notes (opsyonal)",

  "returns.open": "Returns",

  "returns.processDenied": "Wala kay permiso nga mag-process og returns.",

  "returns.processLede": "Pagpili unsay i-return",

  "returns.putBackHint": "Magamit pa ang item ug mabalik sa inventory.",

  "returns.putBackInStock": "Ibalik sa stock",

  "returns.quantity": "Quantity",

  "returns.reason": "Rason sa return",

  "returns.reasonRequired": "Butangi og rason sa return aron mopadayon.",

  "returns.recentEmpty": "Wala pay returns",

  "returns.recentEmptyDetail": "Makita dinhi ang na-process nga returns.",

  "returns.recentTitle": "Bag-ong returns",

  "returns.refundAmount": "Refund amount",

  "returns.refundMethod": "Paagi sa refund",

  "returns.returnAll": "I-return tanan",

  "returns.returnItems": "I-return ang items",

  "returns.returnNumber": "Numero sa return",

  "returns.returnableQty": "Maka-return pa",

  "returns.search": "Pangita",

  "returns.searchResults": "Mohaum nga transactions",

  "returns.searchTransaction": "Pangita og transaction",

  "returns.stockDisposition": "Stock",

  "returns.submitting": "Gina-submit?",

  "returns.successCash": "Cash refund",

  "returns.successGCash": "GCash refund ? kompletoha ang transfer manually ug note-i ang reference.",

  "returns.successTitle": "Nahuman ang return",

  "returns.successUtang": "Mikunhod ang Amount owed",

  "returns.title": "Returns",

  "returns.transactionNotFound": "Wala makita ang transaction.",

  "returns.transactionNumber": "Numero sa transaction",

  "returns.tryAnother": "Susiha ang numero sa transaction ug sulayi pag-usab.",

  "returns.viewDetail": "Tan-awa ang return",

  "returns.viewTransaction": "Tan-awa ang transaction",

  "role.cashierBadge": "Cashier",

  "role.cashierBody": "Entry sa pagbaligya uban ang kaugalingong shift. Ablihi ang imong shift, dayon gamita ang sell floor.",

  "role.cashierLede": "Shift-ready nga entry sa pagbaligya para sa checkout staff.",

  "role.cashierTitle": "Cashier home",

  "role.managerBadge": "Manager",

  "role.managerBody": "Operations lang by default. Ang Start selling moabli sa sell floor kung tugotan ang CreateSale ? dili mausab ang imong Manager role.",

  "role.managerLede": "Adlaw-adlaw nga store operations ug entry sa pagbaligya.",

  "role.managerTitle": "Manager home",

  "role.openSellFloor": "Ablihi ang New Sale",

  "role.ownerBadge": "Owner",

  "role.ownerBody": "Pagpili og Manage business, Operations, o Start selling. Dili mausab ang imong Owner security role.",

  "role.ownerLede": "Mga essential sa organization ug entry sa POS operations.",

  "role.ownerTitle": "Owner home",

  "role.section.devices": "Mga device",

  "role.section.insights": "Insights",

  "role.section.operations": "Operations",

  "role.section.quickActions": "Paspas nga aksyon",

  "role.startSelling": "Sugdi ang pagbaligya",

  "role.startSellingHint": "Moabli ang sell floor kung tugotan ang CreateSale. Dili mausab ang Manager role.",

  "managerHome.lede": "What is happening in this branch today, and what needs attention.",

  "managerHome.loading": "Loading branch operations?",

  "managerHome.loadError": "Could not load manager home.",

  "managerHome.warehouseTitle": "Warehouse operations",

  "managerHome.warehouseLede": "Receiving, transfers, and inventory that need attention.",

  "managerHome.section.today": "Today",

  "managerHome.section.needsAttention": "Needs attention",

  "managerHome.section.quickActions": "Quick actions",

  "managerHome.section.snapshot": "Operations snapshot",

  "managerHome.section.stockSnapshot": "Stock snapshot",

  "managerHome.section.insights": "Insights",

  "managerHome.today.sales": "Today's sales",

  "managerHome.today.transactions": "Transactions",

  "managerHome.today.shift": "Shift",

  "managerHome.today.register": "Register",

  "managerHome.today.noSales": "No sales yet today",

  "managerHome.shift.open": "Open",

  "managerHome.shift.closed": "No open shift",

  "managerHome.shift.view": "View shift",

  "managerHome.shift.openAction": "Open shift",

  "managerHome.register.none": "?",

  "managerHome.attention.healthy": "Everything looks under control",

  "managerHome.attention.healthyDetail": "No low-stock, expiry, order, or shift issues requiring action.",

  "managerHome.attention.generic": "Needs attention",

  "managerHome.attention.lowStock": "Low stock",

  "managerHome.attention.lowStockDetail": "{count} products low",

  "managerHome.attention.expiry": "Expiring stock",

  "managerHome.attention.expiryDetail": "{count} lots near expiry or expired",

  "managerHome.attention.orders": "Customer orders",

  "managerHome.attention.ordersDetail": "{count} awaiting action",

  "managerHome.attention.purchasing": "Purchase orders",

  "managerHome.attention.purchasingDetail": "{count} awaiting receiving",

  "managerHome.attention.transfers": "Transfers",

  "managerHome.attention.transfersDetail": "{count} pending",

  "managerHome.attention.utang": "Overdue Utang",

  "managerHome.attention.utangDetail": "{amount} outstanding overdue",

  "managerHome.attention.shift": "No open shift",

  "managerHome.attention.shiftDetail": "Open a shift before selling.",

  "managerHome.action.createPo": "Create purchase order",

  "managerHome.action.recordExpense": "Record expense",

  "managerHome.snapshot.inventory": "Inventory",

  "managerHome.snapshot.inventoryDetail": "Low stock {low} ? Expiry {expiry}",

  "managerHome.snapshot.inventoryClear": "No stock issues",

  "managerHome.snapshot.orders": "Orders",

  "managerHome.snapshot.ordersDetail": "{count} open customer orders",

  "managerHome.snapshot.ordersClear": "No open customer orders",

  "managerHome.snapshot.purchasing": "Purchasing",

  "managerHome.snapshot.purchasingDetail": "{count} ready to receive",

  "managerHome.snapshot.purchasingClear": "No receivable purchase orders",

  "managerHome.snapshot.utang": "Utang",

  "managerHome.snapshot.utangDetail": "Outstanding {outstanding} ? Overdue {overdue}",

  "managerHome.snapshot.transfers": "Transfers",

  "managerHome.snapshot.transfersDetail": "{count} incoming",

  "managerHome.snapshot.transfersClear": "No incoming transfers",

  "managerHome.warehouse.incomingTransfers": "Incoming transfers",

  "managerHome.warehouse.receivablePos": "Ready to receive",

  "managerHome.warehouse.stockAlerts": "Stock alerts",

  "managerHome.warehouse.noIncoming": "No incoming transfers",
  "managerHome.warehouse.branchRequests": "Branch requests",
  "managerHome.warehouse.noBranchRequests": "No pending branch requests",

  "managerHome.warehouse.noReceivable": "No purchase orders ready",

  "sell.accessDeniedDetail": "Walay active nga Cashier, Manager, o Owner POS role ang imong account para niining organization.",

  "sell.accessDeniedTitle": "Gidili ang access sa pagbaligya",

  "sell.addToCart": "Idugang sa cart",

  "sell.cancel": "Kanselahon",

  "sell.cartBarHint": "Tan-awa ang cart",

  "sell.cartClear": "Hawanan",

  "sell.cartClearConfirm": "Hawanan ang cart",

  "sell.cartClearDetail": "Kuhaa ang tanang lines niining session cart.",

  "sell.cartClearTitle": "Hawanan ang cart?",

  "sell.cartDecrease": "Pakunhuri ang quantity",

  "sell.cartIncrease": "Dugangi ang quantity",

  "sell.cartItemPlural": "mga item",

  "sell.cartItemSingular": "item",

  "sell.cartItemsLabel": "Mga item",

  "sell.cartLabel": "Cart",

  "sell.cartRemove": "Kuhaa",

  "sell.cartRemoveLine": "Kuhaa ang line",

  "sell.cartSheetClose": "Sirado",

  "sell.cartSheetTitle": "Cart",

  "sell.cartSubtotalLabel": "Subtotal",

  "sell.cartTotalLabel": "Kinatibuk-an",

  "sell.catalogEmpty": "Wala pay product nga mabaligya.",

  "sell.catalogEmptyAddProduct": "Pagdugang sa unang product",

  "sell.catalogLoadError": "Dili ma-load ang catalog. Susiha ang koneksyon ug sulayi pag-usab.",

  "sell.catalogNoResults": "Walay mohaum nga products.",

  "sell.categoriesLabel": "Categories",

  "sell.categoryAll": "Tanan",

  "sell.changePrice": "Usba ang presyo",

  "sell.checkoutReadinessBlocked": "Walay abierto nga shift. Ablihi ang shift aron mopadayon ngadto sa checkout.",

  "sell.checkoutReadinessClosed": "Sirado na ang shift. Ablihi ang bag-ong shift aron mopadayon.",

  "sell.checkoutReadinessDenied": "Dili tugotan ang access sa shift para niining account.",

  "sell.checkoutReadinessLabel": "Kahanda sa checkout",

  "sell.checkoutReadinessMoneyReady": "Abierto nga shift ug authorized device ? andam na para sa cash checkout.",

  "sell.checkoutReadinessNeedsDevice": "Andam ang abierto nga shift. I-register ug i-authorize kini nga browser aron mag-post og sales.",

  "sell.checkoutReadinessNoRegister": "Walay register ang abierto nga shift. Ablihi pag-usab sa Active register.",

  "sell.checkoutReadinessReady": "Abierto nga shift uban ang register ? andam na para sa sunod nga checkout.",

  "sell.customQtyAdd": "Idugang sa cart",

  "sell.customQtyAddTitle": "Butangi og quantity",

  "sell.customQtyEditTitle": "Usba ang quantity",

  "sell.customQtyErrorInvalid": "Butangi og valid nga quantity.",

  "sell.customQtyErrorPrecision": "Gamita hangtod 3 decimal places.",

  "sell.customQtyErrorZero": "Butangi og quantity nga labaw sa zero.",

  "sell.customQtyUpdate": "I-update",

  "sell.editCustomQty": "Usba ang quantity",

  "sell.editWeight": "Usba",

  "sell.exitSelling": "Gawas sa pagbaligya",

  "sell.floatingCartSummary": "{count} ka butang ? ?{subtotal}",

  "sell.floatingCartView": "Tan-awa ang cart",

  "sell.floatingCartViewLabel": "Tan-awa",

  "sell.hideOutOfStock": "Tagoa ang out of stock",

  "sell.info.cartNotHeld": "Ang quantity sa cart wala pa ma-reserve. Makita gihapon sa ubang register ang committed on-hand hangtod sa checkout.",

  "sell.info.close": "I-close",

  "sell.info.device": "Irehistro kini nga device sa wala pa mag-post og sales.",

  "sell.info.search": "Pangita o pilia ang mga produkto aron magsugod og sale.",

  "sell.info.shift": "Ablihi ang shift sa wala pa ang checkout.",

  "sell.info.weighted": "Ang weighted products mogamit sa gisulod nga weight para sa line total.",

  "sell.infoChip": "Info",

  "sell.infoToggle": "Mga tip sa sale",

  "sell.lede": "Pangita o pilia ang mga produkto aron magsugod og sale.",

  "sell.linePreview": "{qty} {unit} ÃƒÆ’Ã‚Æ’Ãƒâ€šÃ‚â€” {price} = {amount}",

  "sell.midSession.deviceLost": "Dili na aprubado ang imong device para sa pagbaligya.",

  "sell.midSession.fixDevice": "Irehistro kini nga device",

  "sell.midSession.openShift": "Ablihi ang shift",

  "sell.midSession.shiftLost": "Dili na abierto ang imong shift.",

  "sell.outOfStockEmpty": "Walay out-of-stock nga products.",

  "sell.outOfStockHiddenEmpty": "Tago ang out-of-stock nga products.",

  "sell.pay": "Bayad",

  "sell.payAddItems": "Pagdugang og items aron ma-enable ang Bayad.",

  "sell.payDisabledEmpty": "Pagdugang og items sa cart sa wala pa ang checkout.",

  "sell.payDisabledNeedsDevice": "I-register ug i-authorize kini nga browser sa wala pa ang checkout.",

  "sell.payDisabledNeedsShift": "Ablihi ang shift sa wala pa ang checkout.",

  "sell.payDisabledStock": "Ayohon una ang cart quantities nga milapas sa available stock sa wala pa ang checkout.",

  "sell.payDisabledTitle": "Dili available ang checkout para niining account.",

  "sell.payNeedsDevice": "Abierto ang shift. I-register kini nga browser aron ma-enable ang money posting.",

  "sell.payNotReady": "Open a shift before checkout.",

  "sell.payReadyHint": "Andam na ang cash checkout. Ang Bayad moabli sa tender screen.",

  "sell.payReadyTitle": "Padayon ngadto sa checkout.",

  "sell.payWithItems": "Bayad",

  "sell.continueToPayment": "Padayon sa bayad",

  "sell.priceChanged": "Gibag-o ang presyo",

  "sell.priceOverrideAboveLimit": "Labaw sa imong gitugot nga limit ang maong presyo. Pangayo sa owner, o pilia ang presyo sulod sa 100% sa kasamtangang presyo.",

  "sell.priceOverrideApply": "I-apply",

  "sell.priceOverrideCurrent": "Karon nga presyo",

  "sell.priceOverrideInvalid": "Butangi og valid nga presyo hangtod 2 decimal places.",

  "sell.priceOverrideNew": "Bag-ong presyo",

  "sell.priceOverrideReason": "Rason",

  "sell.priceOverrideReasonRequired": "Kinahanglan og rason sa wala pa usba ang presyo.",

  "sell.priceOverrideTitle": "Usba ang selling price",

  "sell.priceOverrideUseRegular": "Gamita ang regular nga presyo",

  "sell.priceOverrideZero": "Gamita ang diskwento kung gusto nimo himoon nga libre kini nga item.",

  "sell.pricePerKg": "/ kg",

  "sell.pricePerUnit": "/ {unit}",

  "sell.productsLabel": "Products",

  "sell.quantityDirect": "Butangi og quantity",

  "sell.quantityLabel": "Quantity",

  "sell.readiness.deviceDetail": "Kinahanglan irehistro kini nga device sa dili pa ka makasugod og baligya sa {branch}.",

  "sell.readiness.deviceHelp": "Mahimo nimong ipadayon ang pagtan-aw ug pagdumala sa imong negosyo, o irehistro kini nga device aron magsugod og baligya.",

  "sell.readiness.deviceRevokedDetail": "Gibawi kini nga device para sa {branch}, mao nga na-block ang pagbaligya dinhi.",

  "sell.readiness.deviceRevokedHelp": "Dili mobalik ang rehistro sa iyang kaugalingon. Irehistro pag-usab kini nga device kung adunay available nga device slot.",

  "sell.readiness.deviceRevokedTitle": "Gibawi kini nga device",

  "sell.readiness.deviceTitle": "Gikinahanglan ang setup sa device",

  "sell.readiness.loading": "Gisusi ang kahanda sa pagbaligya?",

  "sell.readiness.manageDevices": "Dumalaha ang mga POS device",

  "sell.readiness.openShift": "Ablihi ang shift",

  "sell.readiness.registerBrowser": "Irehistro kini nga device",

  "sell.readiness.registerDevice": "Irehistro kini nga device",

  "sell.readiness.shiftDetail": "Ablihi una ang shift sa dili pa magsugod og baligya.",

  "sell.readiness.shiftHelp": "Gikinahanglan ang abierto nga shift sa dili pa makahimo ug makabayad og baligya.",

  "sell.readiness.shiftTitle": "Gikinahanglan ang pag-abli og shift",

  "sell.regularPrice": "Regular nga presyo",

  "sell.searchLabel": "Pangita o i-scan",

  "sell.searchPlaceholder": "Pangita pinaagi sa product name, barcode, o SKU",

  "sell.searchUnknownBarcode": "Walay product nga mohaum niadtong barcode.",

  "sell.sellAsTitle": "Ibaligya isip",

  "sell.shiftClosedBanner": "Walay abierto nga shift. Ablihi ang shift sa wala pa ang checkout.",

  "sell.shiftClosedShort": "Walay abli nga shift",

  "sell.shiftOpenBanner": "Abierto nga shift {shift} sa {register}.",

  "sell.showOutOfStock": "Ipakita ang out of stock",

  "sell.stockLineExceeds": "{name} exceeds available stock. Available: {available}.",

  "sell.stockLow": "Kulang ang stock",

  "sell.stockNotTracked": "Available",

  "sell.stockOnHand": "Naay stock: {qty} {unit}",

  "sell.stockOnlyAvailable": "Only {qty} available.",

  "sell.stockOnlyAvailableWithUnit": "Only {qty} {unit} available.",

  "sell.stockOut": "Wala'y stock",

  "sell.stockAvailable": "{qty} {unit} available",

  "sell.stockAvailablePlain": "{qty} available",

  "sell.stockSellable": "Mabaligya: {qty} {unit}",

  "sell.tileByWeight": "Butangi og weight",

  "sell.tileChooseUnit": "Pagpili og sell unit",

  "sell.tileCustomQty": "Butangi og quantity",

  "sell.title": "New Sale",

  "sell.unitEqualsBase": "1 {unit} = {multiplier} {base}",

  "sell.viewOnlyBanner": "View only ? Irehistro kini nga device aron makabaligya",

  "sell.viewOnlyShort": "View only",

  "sell.weightAdd": "Idugang sa cart",

  "sell.weightAddTitle": "Pagdugang og weight",

  "sell.weightEditTitle": "Usba ang weight",

  "sell.weightErrorInvalid": "Dili valid kana nga weight.",

  "sell.weightErrorPrecision": "Hangtod 3 decimal places para sa kg, o tibuok grams.",

  "sell.weightErrorZero": "Butangi og weight nga labaw sa zero.",

  "sell.weightGramsEqualsKg": "{grams} g = {kg} kg",

  "sell.weightSummaryPriceLabel": "Presyo",

  "sell.weightSummaryTotalLabel": "Kinatibuk-an",

  "sell.weightSummaryWeightLabel": "Weight",

  "sell.weightQuantity": "Weight",

  "sell.weightUnit": "Unit",

  "sell.weightUnitG": "Grams (g)",

  "sell.weightUnitKg": "Kilograms (kg)",

  "sell.weightUpdate": "I-update",

  "session.loading": "Gisusi ang session?",

  "shell.back": "Balik",

  "shell.connection.offline": "Offline",

  "shell.connection.offlineDetail": "Dili available ang ubang online nga feature.",

  "shell.connection.online": "Online",

  "shell.connection.onlineDetail": "Nakonektar.",

  "shell.connection.refreshData": "I-refresh ang datos",

  "shell.connection.title": "Koneksyon",

  "shell.connectionSync.accessRequired": "Kinahanglan og access aron mahuman ang sync",

  "shell.connectionSync.allSynced": "Tanang kausaban naka-sync",

  "shell.connectionSync.connectionSection": "Koneksyon",

  "shell.connectionSync.lastSynced": "Katapusang sync {time}",

  "shell.connectionSync.needsAttention": "{count} ka kausaban kinahanglan hatagan og pagtagad",

  "shell.connectionSync.offlineWaiting": "Offline ? {count} naghulat",

  "shell.connectionSync.refreshFromServer": "I-refresh gikan sa server",

  "shell.connectionSync.retrySync": "Sulayi pag-sync usab",

  "shell.connectionSync.syncSection": "Synchronization",

  "shell.connectionSync.syncing": "Naga-sync?",

  "shell.connectionSync.title": "Koneksyon ug Sync",

  "shell.connectionSync.waiting": "{count} ka kausaban naghulat",

  "shell.notifications.label": "Mga pahibalo",

  "shell.notifications.unreadLabel": "Mga pahibalo, {count} wala pa mabasa",
  "shell.needsAttention.title": "Needs attention",

  "shell.needsAttention.countLabel": "Needs attention, {count} issues",
  "shell.needsAttention.allClearLabel": "Needs attention, all clear",

  "shell.needsAttention.allClear": "All clear",

  "shell.needsAttention.allClearDetail": "No items currently need attention.",


  "shell.needsAttention.close": "Close",

  "shell.needsAttention.group.inventory": "Inventory",

  "shell.needsAttention.group.connectedCommerce": "Connected commerce",

  "shell.needsAttention.group.branchFulfillment": "Branch / fulfillment",

  "shell.needsAttention.group.creditConfiguration": "Credit / configuration",

  "shell.needsAttention.group.subscription": "Subscription & billing",

  "shell.needsAttention.subscriptionPastDue": "Past due ang subscription",

  "shell.needsAttention.subscriptionPastDueReason": "Overdue ang bayad sa imong ExItS plan",

  "shell.needsAttention.subscriptionSuspended": "Suspended ang subscription",

  "shell.needsAttention.subscriptionSuspendedReason": "Suspended ang imong ExItS plan",

  "shell.needsAttention.subscriptionCapacity": "Naabot na ang plan limit",

  "shell.needsAttention.subscriptionCapacityReason": "Nagamit na ang mga plan allowance",

  "shell.needsAttention.lowStock": "Low stock",

  "shell.needsAttention.lowStockReason": "Products below reorder level",

  "shell.needsAttention.outOfStock": "Out of stock",

  "shell.needsAttention.outOfStockReason": "Tracked products with zero on hand",

  "shell.needsAttention.expiringSoon": "Expiring soon",

  "shell.needsAttention.expiringSoonReason": "Lots near expiry or already expired",

  "shell.needsAttention.supplierReadiness": "Supplier readiness incomplete",

  "shell.needsAttention.supplierReadinessReason": "Finish setup before buyers can order",

  "shell.needsAttention.paymentSetup": "Payment setup incomplete",

  "shell.needsAttention.paymentSetupReason": "Enable a purchase-order payment method",

  "shell.needsAttention.creditSetup": "Credit setup incomplete",

  "shell.needsAttention.creditSetupReason": "Complete credit terms for business customers with Allow credit on",

  "shell.needsAttention.deliveryReadiness": "Delivery readiness incomplete",

  "shell.needsAttention.deliveryReadinessReason": "Finish delivery setup for this branch",

  "shell.needsAttention.pickupReadiness": "Pickup readiness incomplete",

  "shell.needsAttention.pickupReadinessReason": "Finish pickup location setup for this branch",

  "shell.needsAttention.missingFulfillment": "Missing fulfillment method",

  "shell.needsAttention.missingFulfillmentReason": "Enable Delivery or Pickup so this branch can fulfill connected purchase orders",

  "shell.needsAttention.branchInfo": "Required branch info incomplete",

  "shell.needsAttention.branchInfoReason": "Complete required branch details",


  "shift.backToShifts": "Balik sa mga shift",

  "shift.cashCountModeOff": "Off",

  "shift.cashCountModeOptional": "Opsyonal",

  "shift.cashCountModeRequired": "Gikinahanglan",

  "shift.cashIn": "Cash in",

  "shift.cashOnHand": "Cash on hand",

  "shift.cashOut": "Cash out",

  "shift.cashRefunds": "Cash refunds",

  "shift.cashSales": "Cash sales",

  "shift.cashSummaryHeading": "Summary sa cash",

  "shift.cashVariance": "Kalainan sa cash",

  "shift.closeConfirm": "Sirado ang shift",

  "shift.closeError": "Dili masirado ang shift.",

  "shift.closeTitle": "Sirado ang shift",

  "shift.closing": "Ginasirado?",

  "shift.closingCash": "Closing cash",

  "shift.closingCashCountPolicy": "Closing cash count",

  "shift.closingCashInvalid": "Butangi og valid nga closing cash amount.",

  "shift.closingCashLabel": "Closing cash",

  "shift.closingCashRequired": "Gikinahanglan ang closing cash.",

  "shift.closingNotesLabel": "Notes (opsyonal)",

  "shift.countedCash": "Gibilang nga cash",

  "shift.deniedDetail": "Dili tugotan ang access sa shift para niining account.",

  "shift.denomDecreaseAria": "Pagkunhod og usa ka {denom}",

  "shift.denomEmpty": "Walay naka-configure nga cash denominations",

  "shift.denomEmptyDetail": "Butangi manually ang total cash amount.",

  "shift.denomHelper": "Cash denomination helper",

  "shift.denomHelperHint": "I-tap ang bill o coin aron magdugang. Gamita ang ? aron magkunhod.",

  "shift.denomIncreaseAria": "Pagdugang og usa ka {denom}",

  "shift.denomTapToAdd": "I-tap aron magdugang",

  "shift.detailLede": "Mga detalye sa shift ug summary sa cash.",

  "shift.detailTitle": "Shift",

  "shift.difference": "Kalainan",

  "shift.expectedCashLabel": "Gilauman nga cash",

  "shift.expectedClosingCash": "Gilauman nga closing cash",

  "shift.gCashSales": "GCash sales",

  "shift.goToRegisters": "Adto sa registers",

  "shift.hubLede": "Ablihi ug sirado ang imong cashier shift. Kinahanglan og abierto nga shift ang checkout.",

  "shift.hubTitle": "Mga shift",

  "shift.hubDetail": "View open and previous cashier shifts",

  "shift.myHubTitle": "My shifts",

  "shift.myHubDetail": "View my shift history",

  "shift.manageDeniedDetail": "Makatan-aw ka og shifts apan dili maka-abli o maka-sirado.",

  "shift.noRegisterMessage": "Paghimo og Active register nga walay abierto nga shift sa wala pa mag-abli.",

  "shift.noRegisterOnShift": "Walay register niining shift",

  "shift.noRegisterTitle": "Walay available nga register",

  "shift.nonCashInfoHint": "Dili drawer cash ang GCash ug Utang.",

  "shift.noneMessage": "Wala kay abierto nga shift.",

  "shift.notCounted": "Wala gibilang",

  "shift.notFound": "Wala makita kana nga shift.",

  "shift.openConfirm": "Ablihi ang shift",

  "shift.openError": "Dili maabli ang shift.",

  "shift.openLede": "Pagpili og register ug butangi ang opening cash kung gikinahanglan.",

  "shift.openReadyHint": "Andam na ablihon ang shift.",

  "shift.openSelectRegisterHint": "Pagpili og register aron magpadayon.",

  "shift.registerInUseTitle": "Gigamit ang register",

  "shift.registerInUseDetail":

    "Adunay open shift ang {register} nga gibuksan ni {name}.",

  "shift.registerInUseHelp":

    "Dili ka makabaligya niining register hangtod masira ang kasamtangang shift.",

  "shift.registerInUseUnknownOpener": "lain nga cashier",

  "shift.chooseAnotherRegister": "Pagpili og laing register",

  "shift.openTitle": "Ablihi ang shift",

  "shift.opening": "Ginaabli?",

  "shift.openingCash": "Opening cash",

  "shift.openingCashCountPolicy": "Opening cash count",

  "shift.openingCashHelpOptional": "Opsyonal ang opening cash niining store.",

  "shift.openingCashHelpRequired": "Butangi ang cash sa drawer sa wala pa magsugod.",

  "shift.openingCashInvalid": "Butangi og valid nga opening cash amount.",

  "shift.openingCashLabel": "Opening cash",

  "shift.openingCashPreview": "Opening cash: {amount}",

  "shift.openingCashRequired": "Gikinahanglan ang opening cash.",

  "shift.openingCashSection": "Opening cash",

  "shift.pwaRegisterBusy": "All cash registers are currently in use. Close a shift or wait while another register is prepared.",

  "shift.pwaRegisterDetail": "Web POS prepares an available cash register automatically so you can open a shift without manual register setup.",

  "shift.pwaRegisterError": "Could not prepare a web cash register.",

  "shift.pwaRegisterPreparing": "Preparing another register?",

  "shift.pwaRegisterRetry": "Prepare register",

  "shift.pwaRegisterTitle": "Preparing web cash register",

  "shift.readinessBlocked": "Gibabagan ??? walay abierto nga shift.",

  "shift.readinessClosed": "Gibabagan ? sirado ang shift.",

  "shift.readinessDenied": "Gibabagan ? gidili ang access sa shift.",

  "shift.readinessLabel": "Kahanda sa checkout",

  "shift.readinessNoRegister": "Gibabagan ? walay register ang abierto nga shift.",

  "shift.readinessReady": "Andam ? abierto nga shift uban ang register.",

  "shift.registerLabel": "Register",

  "shift.registerPlaceholder": "Pagpili og register?",

  "shift.registerSection": "Register",

  "shift.registersLoadError": "Dili ma-load ang registers.",

  "shift.resetCount": "I-reset",

  "shift.retry": "Sulayi pag-usab",

  "shift.skipClosingCash": "Laktawi ang closing cash",

  "shift.skipOpeningCash": "Laktawi ang opening cash",

  "shift.statusOpen": "Abierto",

  "shift.tapDenominationHint": "I-tap para sa breakdown sa denomination",

  "shift.useTotal": "Gamita ang total",

  "shift.utangSales": "Utang sales",

  "shift.varianceBalanced": "Balanced",

  "shift.varianceOverBy": "Sobra og",

  "shift.varianceShortBy": "Kulang og",

  "shift.viewCurrent": "Tan-awa ang kasamtangang shift",

  "shift.viewDenominationBreakdown": "Breakdown sa denomination sa closing cash",

  "shift.viewOpeningDenominationBreakdown": "Breakdown sa denomination sa opening cash",

  "signIn.accountDisabled": "This account can't sign in right now.",

  "signIn.accountLocked": "This account is temporarily locked. Try again later.",

  "signIn.denied": "Sign in was denied.",

  "signIn.devTools": "Development tools",
  "signIn.portHealth": "Kahimtang sa port",
  "signIn.portHealthRefresh": "I-refresh",
  "signIn.portHealthChecking": "Gisusi ang mga port?",
  "signIn.portHealthUnavailable": "Dili available ang port health (i-restart ang Vite).",
  "signIn.portHealthUp": "up",
    "signIn.portHealthDown": "down",
  "signIn.localValidationPanel": "Local Validation",
  "signIn.localValidationRestartService": "Restart",
  "signIn.localValidationStartService": "Start",
  "signIn.localValidationRestartAppsDone": "Local Validation applications restarted.",
  "signIn.localValidationRestartApps": "Restart apps",
  "signIn.localValidationReset": "Reset test data",
  "signIn.localValidationResetCancel": "Cancel",
  "signIn.localValidationResetTitle": "Reset Local Validation?",
  "signIn.localValidationResetBody": "This will:",
  "signIn.localValidationResetBullet1": "delete Local Validation transactional data",
  "signIn.localValidationResetBullet2": "reset Platform/POS Local Validation databases",
  "signIn.localValidationResetBullet3": "migrate and reseed",
  "signIn.localValidationResetBullet4": "restore exactly 2 baseline users: Olivia Mendoza and Rafael Torres",
  "signIn.localValidationResetCannotUndo": "This cannot be undone.",
  "signIn.localValidationSupervisorOffline": "Supervisor offline ? start Local Validation to enable Restart / Reset.",
  "signIn.localValidationControlsLocalhostOnly": "Restart and Reset are available only when browsing via localhost.",

  "signIn.error": "Napakyas ang pag-sign in. Susiha ang credentials ug sulayi pag-usab.",

  "signIn.expired": "Nag-expire ang imong session. Pag-sign in pag-usab aron mopadayon.",

  "signIn.failed": "Sign in failed.",

  "signIn.lede": "Gamita ang imong ExItS account aron ablihan ang Pinoy Business POS.",

  "signIn.localValidation": "Local validation users",

  "signIn.localValidationHint": "Pagpili og seeded user aron mapuno ang username. Ikaw mismo ang magbutang sa password.",

  "signIn.networkError": "Unable to reach the authentication service.",

  "signIn.passwordIncorrect": "That password isn't correct. Try again or use Forgot password.",

  "signIn.passwordLabel": "Password",

  "signIn.rateLimited": "Too many sign-in attempts. Wait a moment and try again.",

  "signIn.selectUser": "Pagpili og user?",

  "signIn.staffLoginHint": "Nakita ang staff login. Gamita ang organization staff password ? bulag kini sa bisan unsang Personal password.",

  "signIn.submit": "Pag-sign in",

  "signIn.submitting": "Naga-sign in?",

  "signIn.testUser": "Test user",

  "signIn.title": "Pag-sign in",

  "signIn.userNotFound": "We couldn't find an account with that email or username.",

  "signIn.usernameHint": "Personal account: imong email. Organization staff: staff login (pananglitan local@ORG123456), dili ang contact email.",

  "signIn.usernameLabel": "Email o staff login",

  "staffAccept.contactLabel": "Contact / recovery email",

  "staffAccept.error": "Dili madawat ang invitation.",

  "staffAccept.lede": "Paghimo sa imong organization staff account gamit ang bag-ong staff password.",

  "staffAccept.modeAnonymous": "Invitation accept",

  "staffAccept.modePersonal": "Personal accept",

  "staffAccept.orgLabel": "Organization",

  "staffAccept.passwordHint": "Kini nga staff password bulag sa bisan unsang Personal password. Mo-sign in lang kini sa generated staff login.",

  "staffAccept.passwordLabel": "Bag-ong staff password",

  "staffAccept.requiresPersonal": "Pag-sign in sa imong Personal account aron dawaton kini nga invitation.",

  "staffAccept.requiresPersonalDetail": "Aduna nay Personal account kini nga contact email. Pag-sign in isip Personal, dayon dawata pag-usab aron mahimo ang linked staff principal.",

  "staffAccept.separateCredentials": "Ang staff login ug password bulag nga account gikan sa Personal. Ang person-link dili magpaambit og session o permiso.",

  "staffAccept.signInPersonal": "Pag-sign in isip Personal",

  "staffAccept.signInStaff": "Pag-sign in gamit ang staff login",

  "staffAccept.staffLoginLabel": "Staff login",

  "staffAccept.submit": "Dawata ang invitation",

  "staffAccept.submitting": "Ginadawat?",

  "staffAccept.successBadge": "Andam",

  "staffAccept.successLede": "Gamita ang staff login sa ubos. Ayaw gamita ang contact email isip login.",

  "staffAccept.successTitle": "Nahimo ang staff account",

  "staffAccept.title": "Dawata ang staff invitation",

  "staffAccept.tokenLabel": "Invitation token",

  "staffAccept.unverifiedEmail": "I-verify ang imong Personal email sa wala pa dawaton kini nga invitation.",

  "staffAssign.error": "Dili ma-assign ang POS role.",

  "staffAssign.lede": "Pilia ang Owner, Manager, o Cashier para niining miyembro.",

  "staffAssign.ownerConfirmAction": "I-assign ang Owner",

  "staffAssign.ownerConfirmMessage": "Ang Owner nagahatag og bug-os nga POS control. I-assign lang sa trusted nga tawo.",

  "staffAssign.ownerConfirmTitle": "I-assign ang Owner role?",

  "staffAssign.replaceHint": "Karon nga role: {role}. Ang bag-ong assignment mopuli niini.",

  "staffAssign.roleCashier": "Cashier",

  "staffAssign.roleCashierDesc": "Pagbaligya, dawata ang bayad, ug dumala ang register shifts.",

  "staffAssign.roleManager": "Manager",

  "staffAssign.roleManagerDesc": "Padagana ang operations, catalog, inventory, ug reporting.",

  "staffAssign.roleOwner": "Owner",

  "staffAssign.roleOwnerDesc": "Bug-os nga kontrol sa business niining product, apil staff ug devices.",

  "staffAssign.roleSection": "POS role",

  "staffAssign.submit": "I-assign ang role",

  "staffAssign.submitting": "Nag-assign?",

  "staffAssign.title": "I-assign ang POS role",

  "staffAssign.unknownName": "Miyembro",

  "staffAssign.userSection": "Miyembro",

  "staffAssign.validation": "Ablihi ang Assign gikan sa Manage staff page.",

  "staffInvite.acceptLinkLabel": "Accept path",

  "staffInvite.backOrg": "Balik sa organization",

  "staffInvite.ledeNative": "Find the person on ExItS. They must approve before joining your business.",

  "staffInvite.findHint": "Use their ExItS ID or Personal QR.",

  "staffInvite.send": "Send invitation",

  "staffInvite.continue": "Continue",

  "staffInvite.back": "Back",

  "staffInvite.cancel": "Cancel",

  "staffInvite.tryAnother": "Try another ID",

  "staffInvite.notFound": "We couldn't find this ExItS account. They need a Personal account first.",

  "staffInvite.onlineRequired": "Stay online to invite or review staff invitations.",

  "staffInvite.sentTitle": "Invitation sent",

  "staffInvite.sentLede": "They will get a Personal notification to review.",

  "staffInvite.sentBadge": "Sent",

  "staffInvite.sentDetail": "Your invitee can Accept or Decline in Personal. Their Personal account stays private.",

  "staffInvite.backToStaff": "Back to Manage staff",

  "staffInvite.personalAccount": "ExItS Personal",

  "staffInvite.invitingTo": "You're inviting this person to: {org}",

  "staffInvite.thisBusiness": "this business",

  "staffInvite.orgRoleFixed": "Organization role: Staff",

  "staffInvite.orgRoleStaff": "Staff",

  "staffInvite.posRoleLabel": "POS access",

  "staffInvite.posRoleCashier": "Cashier",

  "staffInvite.posRoleManager": "Store Manager",

  "staffInvite.posRoleOwner": "POS Owner",

  "staffInvite.personalTitle": "Staff invitations",

  "staffInvite.personalLede": "Review invitations to join a business as staff.",

  "staffInvite.personalEmptyTitle": "No staff invitations",

  "staffInvite.personalEmptyDetail": "When a business invites you, it will show up here.",

  "staffInvite.personalLoadError": "Could not load staff invitations.",

  "staffInvite.personalJoinTitle": "Join {org}?",

  "staffInvite.personalJoinDetail": "{org} invited you to join their team.",

  "staffInvite.personalPrivacyNote": "Your Personal account stays private. Joining creates a separate work account for this business.",

  "staffInvite.personalAccept": "Accept",

  "staffInvite.personalDecline": "Decline",

  "staffInvite.personalPasswordLabel": "Create staff password",

  "staffInvite.personalPasswordHint": "This password is for your work login only ? not your Personal password.",

  "staffInvite.personalPasswordRequired": "Enter a staff password to accept.",

  "staffInvite.personalAcceptFailed": "Could not accept this invitation.",

  "staffInvite.personalDeclineFailed": "Could not decline this invitation.",

  "staffInvite.personalAcceptedTitle": "Work account ready",

  "staffInvite.personalAcceptedDetail": "{org} is ready. Sign in with work login {login} when you open the business.",

  "staffManage.pendingInvites": "Pending invitations",

  "staffManage.cancelInvite": "Cancel invitation",

  "staffManage.cancelInviteConfirm": "Cancel the pending invitation for {name}?",

  "staffManage.invitationPending": "Invitation pending",

  "staffInvite.badge": "Organization staff",

  "staffInvite.contactEmailHint": "Dili kini ang staff login. Ang staff login sama sa local@ORG123456 human dawaton.",

  "staffInvite.contactEmailLabel": "Contact / recovery email",

  "staffInvite.contactIsNotLogin": "Pahinumdomi ang giimbitahan: ang contact email dili staff login. Magbutang sila og bulag nga staff password.",

  "staffInvite.createdBadge": "Nahimo",

  "staffInvite.createdLede": "Ipakigbahin ang accept link sa giimbitahan.",

  "staffInvite.createdTitle": "Nahimo ang invitation",

  "staffInvite.displayNameLabel": "Display name (opsyonal)",

  "staffInvite.error": "Dili mahimo ang invitation.",

  "staffInvite.lede": "Padad-i og invitation ang organization staff. Ang contact email para recovery lang ? mahimo ang staff login inig dawaton.",

  "staffInvite.noWorkspace": "I-bind una ang organization workspace sa wala pa magdapit og staff.",

  "staffInvite.openAccept": "Ablihi ang accept page",

  "staffInvite.roleHint": "Ang role kay Organization Staff (OrganizationMember). Dili ingon niini i-invite ang Owners.",

  "staffInvite.submit": "Paghimo og invitation",

  "staffInvite.submitting": "Gihimo?",

  "staffInvite.title": "Dapit og staff",

  "staffManage.actionError": "Dili matapos ang aksyon sa staff.",

  "staffManage.assignRole": "I-assign ang POS role",

  "staffManage.back": "Balik sa staff",

  "staffManage.cancel": "Cancel",

  "staffManage.confirm": "Confirm",

  "staffManage.emptyMessage": "Imbitaha una, dayon i-assign ang Owner, Manager, o Cashier.",

  "staffManage.emptyTitle": "Wala pay staff",

  "staffManage.footnote": "Para sa advanced membership governance, gamita ang Platform Admin.",

  "staffManage.lede": "Imbitaha, i-assign ang POS role, ug dumala ang membership.",

  "staffManage.loadError": "Dili ma-load ang lista sa staff.",

  "staffManage.noPosRoles": "Walay POS role",

  "staffManage.organizationOwnerRole": "Organization Owner",

  "staffManage.ownerProtectedNote": "Protected owner account",

  "staffManage.remove": "Kuhaa",

  "staffManage.removeConfirmDetail": "Kuhaa si {name} niining organization? Dili kini mabawi gikan sa POS.",

  "staffManage.removeConfirmTitle": "Kuhaa ang membership?",

  "staffManage.retry": "Sulayi pag-usab",

  "staffManage.revokeRole": "I-revoke ang role",

  "staffManage.revokeRoleConfirmDetail": "I-revoke ang {role} gikan kang {name}?",

  "staffManage.revokeRoleConfirmTitle": "I-revoke ang POS role?",

  "staffManage.suspend": "I-suspend",

  "staffManage.suspendConfirmDetail": "I-suspend si {name} niining organization?",

  "staffManage.suspendConfirmTitle": "I-suspend ang membership?",

  "staffManage.title": "Dumala sa staff",

  "status.foundation": "Pundasyon",

  "summary.cashReceived": "Nadawat nga cash",

  "summary.change": "Sukli",

  "summary.customer": "Customer",

  "summary.dateTime": "Petsa ug oras",

  "summary.disclaimerBody": "Kini nga dokumento para lang sa rekord sa business ug customer. Dili kini BIR-registered invoice ug dili mopuli sa bisan unsang invoice o dokumento nga legal nga kinahanglan i-issue sa tigbaligya. Dili determinahan sa ExItS ang legal nga BIR invoicing obligations sa tigbaligya.",

  "summary.disclaimerTitle": "Disclaimer",

  "summary.gcashReference": "GCash reference",

  "summary.loadError": "Dili ma-load kini nga transaction summary.",

  "summary.backToSell": "Balik sa Sell",
  "summary.print": "I-print",
  "summary.printSummary": "I-print",
  "summary.preview": "Preview",
  "summary.closePreview": "Isira",
  "summary.exportPdf": "PDF / Export",
  "summary.customerPurchaseSummary": "Customer Purchase Summary",
  "summary.documentPreview": "Document",
  "summary.discount": "Diskwento",
  "summary.utangBalance": "Utang / balanse",
  "summary.itemDescription": "Item",
  "summary.itemQty": "Qty",
  "summary.itemUnitPrice": "Presyo kada unit",
  "summary.itemLineTotal": "Kinatibuk-an sa linya",

  "summary.paidSuccess": "Narekord ang bayad. Nahuman ang sale.",
  "summary.paidSuccessHint": "Pagsugod og bag-ong sale, i-print ang summary, o mag-return kung kinahanglan.",
  "summary.sectionDetails": "Detalye sa transaksyon",
  "summary.sectionItems": "Mga item",
  "summary.sectionTotals": "Mga total",
  "summary.missingSale": "Walay gipili nga sale.",

  "summary.newSale": "Bag-ong sale",

  "summary.paymentMethod": "Bayad",

  "summary.priceOverrideReason": "Rason",

  "summary.costSection": "Cost & profit (internal)",

  "summary.costStatus": "Cost status",

  "summary.totalCost": "Total cost",

  "summary.knownCost": "Known cost",

  "summary.grossProfit": "Gross profit",

  "summary.grossMargin": "Gross margin",

  "summary.costIncompletePartial":

    "Naay kulang nga line costs ??? wala ipakita ang profit.",

  "summary.costIncompleteUnavailable":

    "Dili available ang line costs ??? wala ipakita ang profit.",

  "summary.lineCost": "Line cost",

  "summary.regularPrice": "Regular nga presyo",

  "summary.saleNumber": "Numero sa sale",

  "summary.sellingPrice": "Selling price",

  "summary.shift": "Shift",

  "summary.status": "Status",

  "summary.subtitle": "Rekord sa sale ug mga aksyon",

  "summary.subtotal": "Subtotal",

  "summary.title": "Detalye sa Transaksyon",

  "summary.total": "Total",

  "summary.voidConfirm": "I-void ang sale",
  "summary.voidConfirmTitle": "Void this sale?",
  "summary.voidConfirmDetail":
    "This cannot be undone from the sale screen. Inventory will be restored, and any linked Utang credit will be reversed. You will enter a void reason next.",
  "summary.voidConfirmContinue": "Continue to void",
  "summary.returnConfirmTitle": "Return items from this sale?",
  "summary.returnConfirmDetail":
    "You will choose which items to return and how to refund the customer.",

  "summary.voidDenied": "Owner o manager lang ang maka-void niining sale.",

  "summary.voidLede": "Ang void mobalik sa inventory. Ang Utang usab mo-reverse sa linked credit.",

  "summary.voidReason": "Rason sa void",

  "summary.voidReasonLabel": "Rason",

  "summary.voidReasonRequired": "Butangi og rason sa wala pa i-void.",

  "summary.voidSection": "I-void ang sale",

  "summary.voidedBanner": "Na-void kini nga sale.",

  "summary.voiding": "Gina-void?",

  "suppliers.activate": "I-activate",

  "suppliers.add": "Pagdugang og supplier",

  "suppliers.addChooserHint": "ExItS businesses: Scan o search. Manual: suppliers nga wala sa ExItS.",

  "suppliers.addChooserLede": "Konektahig og ExItS business gamit ang QR o ID, o isulod ang local contact details.",

  "suppliers.addManual": "Isulod ang details",

  "suppliers.addManualDetail": "Paghimo og local supplier record nga adunay ngalan ug contact info.",

  "suppliers.addStepChoose": "Pagpili og paagi",

  "suppliers.addStepComplete": "Kompletoha",

  "suppliers.addStepsAria": "Mga lakang sa pagdugang og supplier",

  "suppliers.addViaQr": "I-scan o pangita pinaagi sa ID",

  "suppliers.addViaQrDetail": "Camera, QR photo, o i-type ang ORG###### aron mohangyo og connection.",

  "suppliers.addressLine1": "Building / House No. and Street",

  "suppliers.addressLine2": "Address line 2",

  "suppliers.back": "Balik sa suppliers",

  "suppliers.city": "Siyudad / lungsod",

  "suppliers.code": "Supplier code",

  "suppliers.connectionConnected": "Naka-connect",

  "suppliers.connectionManual": "Manual",

  "suppliers.listOrgId": "Org ID: {id}",

  "suppliers.listBranch": "Branch: {name}",

  "suppliers.contactDetails": "Contact details",

  "suppliers.contactPerson": "Contact person",

  "suppliers.deactivate": "I-deactivate",

  "suppliers.detailLede": "Contact details ug status sa supplier.",
  "suppliers.detailsHeading": "Supplier details",
  "suppliers.localDetails": "Local details",
  "suppliers.noLocalDetails": "No local contact or address details saved.",

  "suppliers.edit": "Usba",

  "suppliers.editTitle": "Usba ang supplier",

  "suppliers.email": "Email",

  "suppliers.empty": "Walay nakitang suppliers",

  "suppliers.emptyDetail": "Pagdugang og supplier o usba ang search.",

  "suppliers.errorConcurrency": "Giilisan ang supplier sa laing dapit. I-reload ug sulayi pag-usab.",

  "suppliers.errorDenied": "Wala kay permiso sa pagdumala og suppliers.",

  "suppliers.errorEmailConflict": "Aduna nay supplier nga may sama nga email.",

  "suppliers.errorGeneric": "Dili ma-save ang supplier. Sulayi pag-usab.",

  "suppliers.errorMobileConflict": "Aduna nay supplier nga may sama nga mobile number.",

  "suppliers.errorNameConflict": "Aduna nay supplier nga may sama nga ngalan.",

  "suppliers.errorNotFound": "Wala makita ang supplier niining business.",

  "suppliers.errorTaxConflict": "Aduna nay supplier nga may sama nga tax o registration number.",

  "suppliers.formLede": "Gikinahanglan ang ngalan. Opsyonal ang ubang fields.",

  "suppliers.lede": "Pangita og suppliers, tan-awa ang contact details, ug i-update ang status.",

  "suppliers.mobile": "Mobile",

  "suppliers.name": "Ngalan",

  "suppliers.nameRequired": "Gikinahanglan ang ngalan.",

  "suppliers.newTitle": "Bag-ong supplier",

  "suppliers.nextPage": "Sunod",

  "suppliers.notFound": "Wala makita ang supplier.",

  "suppliers.notes": "Notes",

  "suppliers.open": "Suppliers",

  "suppliers.pageLabel": "Panid {page} sa {totalPages}",

  "suppliers.postalCode": "Postal code",

  "suppliers.prevPage": "Previous",

  "suppliers.province": "Probinsya",

  "suppliers.save": "I-save",

  "suppliers.saving": "Gina-save?",

  "suppliers.search": "Pangita pinaagi sa ngalan o supplier code",

  "suppliers.sectionAddress": "Address",

  "suppliers.sectionBasics": "Sukaranan",

  "suppliers.sectionContact": "Contact",

  "suppliers.sectionNotes": "Notes",

  "suppliers.statusActive": "Active",

  "suppliers.statusAll": "Tanan",

  "suppliers.statusFilter": "Status sa supplier",

  "suppliers.statusInactive": "Inactive",

  "suppliers.taxNumber": "Tax o registration number",

  "suppliers.telephone": "Telephone",

  "suppliers.title": "Mga supplier",

  "theme.dark": "Ng?tngit",

  "theme.label": "Tema",

  "theme.light": "Hayag",

  "theme.system": "Sistema",

  "topbar.editProfile": "I-edit ang profile",

  "topbar.preferences": "Mga setting",

  "topbar.signOut": "Pag-sign out",

  "topbar.signOutFailed": "Napakyas ang pag-sign out. Susiha ang koneksyon ug sulayi pag-usab.",

  "topbar.signingOut": "Naga-sign out?",

  "topbar.workspacePending": "Wala pa ma-bind ang workspace",

  "workspace.branchCountMany": "{count} ka branches",

  "workspace.branchCountOne": "1 branch",

  "workspace.branches": "Branches",

  "workspace.branchesWithCount": "Branches ({count})",

  "workspace.branchActive": "Active",

  "workspace.yourRole": "Imong role: {role}",

  "workspace.branchesLabel": "active nga branches",

  "workspace.experienceLede": "Pagpili unsaon nimo pagtrabaho.",

  "workspace.grantProbeFailedDetail": "Dili ma-resolve ang server session grant alang sa organization. Sulayi pag-usab kung online na ka.",

  "workspace.grantProbeFailedTitle": "Dili ma-load ang workspace authorization",

  "workspace.grantProbeRetry": "Sulayi pag-usab ang authorization",

  "workspace.lede": "Pilia ang organization ug branch nga imong pagadumalahon.",

  "workspace.loadError": "Dili ma-load ang workspace data.",

  "workspace.loading": "Nagkarga og workspaces?",

  "workspace.loadingDestinations": "Nagkarga og available nga experiences?",

  "workspace.management": "Management",

  "workspace.managementTeam": "Management team",

  "workspace.noActiveBranches": "Wala pay active nga branches. Available gihapon ang Manage business.",

  "workspace.noAuthorizedDestinationsDetail": "Makita sa imong account kining organization, apan wala pay POS experiences nga gi-authorize sa server.",

  "workspace.noAuthorizedDestinationsTitle": "Walay authorized workspace destinations",

  "workspace.opening": "Ginaabli?",

  "workspace.preparingPermissions": "Preparing workspace permissions?",

  "workspace.previousBranchInaccessible": "Dili na available ang miaging napili nga branch. Pilia ang active nga branch.",

  "workspace.previousWorkspaceInaccessible": "Dili na available ang miaging napili nga workspace. Pilia pag-usab.",

  "workspace.switch": "Ilisan ang workspace",
  "workspace.current": "Current",
  "workspace.changeLocationAria": "Change workspace. Current location: {details}.",

  "workspace.switchExperience": "Ilisan ang experience",

  "workspace.branchRequiredTitle": "Choose a branch",

  "workspace.branchRequiredDetail": "Catalog, Sell, and Orders need a store branch. You are in Manage Business (organization only). Open Choose workspace and pick Operations for a branch.",

  "workspace.branchRequiredCta": "Choose workspace",

  "workspace.title": "Pagpili og workspace",

  "org.more.roles": "Roles & permissions",

  "staffManage.organizationAccess": "Organization access",

  "staffManage.posRole": "POS role",

  "staffManage.posOwnerEquivalent": "POS Owner",

  "staffManage.changePosRole": "Change POS role",

  "staffManage.manageAccess": "Manage access",

  "staffManage.removePosAccess": "Remove POS access",

  "staffManage.removePosAccessConfirmTitle": "Remove POS access?",

  "staffManage.removePosAccessConfirmDetail": "staffManage.removePosAccessConfirmDetail",

  "staffManage.suspendedRoleHint": "Suspend membership before changing roles, or reactivate membership first.",

  "staffManage.organizationAdminRole": "Organization Administrator",

  "staffManage.staffMemberRole": "Staff member",

  "staffManage.posAccess": "POS role",

  "staffManage.protectedAccount": "Protected owner account",

  "staffManage.status.removed": "Removed",

  "staffManage.status.suspended": "Suspended",

  "staffManage.status.active": "Active",

  "staffManage.moreActions": "More",

  "staffAssign.changeTitle": "Change POS role",

  "staffAssign.changeLede": "Replace this member's effective Pinoy Business POS role.",

  "staffAssign.manageTitle": "Manage staff access",

  "staffAssign.manageLede": "I-update ang POS role ug location access niining miyembro.",

  "staffAssign.manageConfirmAction": "I-save ang mga kausaban",

  "staffAssign.changeConfirmTitle": "Change POS role?",

  "staffAssign.changeConfirmDetail": "Change {name}'s POS role from {from} to {to}? Their Pinoy Business POS access will change.",

  "staffAssign.changeConfirmAction": "Change role",

  "staffAssign.sameRoleDisabled": "This member already has this POS role.",

  "staffAssign.currentRole": "Current",

  "staffAssign.roleInventoryStaff": "Inventory Staff",

  "staffAssign.roleInventoryStaffDesc": "Handles stock, purchasing, and inventory operations.",

  "staffAssign.roleReportingUser": "Reporting User",

  "staffAssign.roleReportingUserDesc": "Views reports and business information without operational changes.",

  "staffAssign.branchSection": "Location access",

  "staffAssign.allBranches": "Tanang active locations",

  "staffAssign.allBranchesHint": "Access sa tanang current ug future active locations niini nga organisasyon.",

  "staffAssign.areaScope": "Area(s)",

  "staffAssign.areaScopeHint":

    "Access sa tanang locations sa gipili nga Areas.",

  "staffAssign.areaRequired": "Pagpili ug labing menos usa ka area.",

  "staffAssign.selectAreas": "Pagpili og areas",

  "staffAssign.areaLocationBreakdown": "{count} locations ? {retail} Retail ? {warehouse} Warehouse",

  "staffAssign.areaLocationBreakdownRetailOnly": "{count} locations ? {retail} Retail",

  "staffAssign.areaLocationBreakdownWarehouseOnly": "{count} locations ? {warehouse} Warehouse",

  "staffAssign.areaNameLabel": "{name} Area",

  "staffAssign.saveSummaryRole": "Role",

  "staffAssign.saveSummaryAccess": "Location access",

  "areas.detail.transfer": "Balhin",

  "areas.detail.assignConfirmTitle": "I-assign ba kining location?",

  "areas.detail.assignConfirmDetail": "I-assign si {location} ngadto sa {area}.",

  "areas.detail.assignConfirmAction": "I-assign",

  "areas.detail.transferConfirmTitle": "Balhin ba kining location?",

  "areas.detail.transferConfirmDetail": "Balhin si {location} gikan sa {fromArea} ngadto sa {area}.",

  "areas.detail.transferConfirmAction": "Balhin",

  "areas.detail.removeConfirmTitle": "Tangtangon ba kining location?",

  "areas.detail.removeConfirmDetail": "Tangtangon si {location} gikan sa {area}. Magpabiling active ug unassigned ang location.",

  "areas.detail.removeConfirmAction": "Tangtang",

  "staffAssign.areasSummary": "Mga area",

  "staffAssign.specificBranches": "Piho nga locations",

  "staffAssign.specificBranchesHint": "Pagpili og indibidwal nga Retail ug Warehouse locations.",

  "staffAssign.singleBranchAutomatic": "Awtomatiko: {branch}",

  "staffAssign.mainBranch": "Main",

  "staffAssign.branchAutomaticAll":

    "Ang Organization Owner ug Administrator aduna nay access sa tanang active locations.",

  "staffAssign.branchNoneActive": "Walay available nga active locations nga i-assign.",

  "staffAssign.branchRequired": "Pagpili og bisan usa ka location.",

  "staffAssign.branchSaveError": "Na-save ang POS role, pero wala na-update ang location access.",

  "staffManage.branchAccess": "Location access",

  "staffManage.branchAccessAll": "Tanang active locations",

  "staffManage.branchAccessAutomatic": "Tanang active locations",

  "staffManage.branchAccessUnknown": "Not assigned",

  "orgRoles.title": "Roles & permissions",

  "orgRoles.lede": "Control what staff can do in Pinoy Business POS.",

  "orgRoles.loadError": "Roles could not be loaded.",

  "orgRoles.notFound": "Role not found.",

  "orgRoles.detailTitle": "Role permissions",

  "orgRoles.detailLede": "System role permissions are read-only.",

  "orgRoles.backList": "Back to roles",

  "orgRoles.viewPermissions": "View permissions",

  "orgRoles.systemRole": "System role",

  "orgRoles.staffCountOne": "1 staff",

  "orgRoles.staffCountMany": "{count} staff",

  "orgRoles.staffUsingRole": "{count} staff using this role",

  "orgRoles.customRolesDeferred": "Custom roles are not available yet.",

  "orgRoles.posOwnerOwnershipNote": "orgRoles.posOwnerOwnershipNote",

  "orgRoles.allowed": "Allowed",

  "orgRoles.notIncluded": "Not included",

  "staffInvite.posRoleInventoryStaff": "Inventory Staff",

  "staffInvite.posRoleReportingUser": "Reporting User",

  "staffInvite.posOwnerWarning": "staffInvite.posOwnerWarning",

  "branches.create.capacityExceeded": "Location limit reached",

  "branches.create.warehouseEntitlement": "Your plan does not include Warehouse branches. Upgrade to Pro or Pro+.",

  "branches.create.code": "Branch code",

  "branches.create.codeConflict": "That branch code is already in use.",

  "branches.create.codeHelper": "Used internally to identify this branch.",

  "branches.create.codeRequired": "Branch code is required.",

  "branches.create.creating": "Creating???",

  "branches.create.failed": "Could not create branch.",
  "branches.create.deliveryRequiresCoordinates":
    "Enable delivery only after setting valid branch coordinates.",

  "branches.create.lede": "Create a retail branch or warehouse. Warehouse selling is disabled.",

  "branches.create.name": "Branch name",

  "branches.create.reset": "Reset",

  "branches.create.submit": "Create branch",

  "branches.create.success": "Branch created",

  "branches.create.title": "Add location",

  "branches.detail.archive": "Archive branch",

  "branches.detail.archived": "Branch archived",

  "branches.detail.changePrimary": "Change primary branch",

  "branches.detail.changePrimaryConfirm": "Make {name} the primary branch? The current primary becomes secondary.",

  "branches.detail.codeReadonly": "Branch code",

  "branches.detail.configureFulfillment": "Configure fulfillment",

  "branches.detail.details": "Branch details",

  "branches.detail.devices": "Devices",

  "branches.detail.fulfillment": "Fulfillment",

  "branches.detail.fulfillmentLede": "Configure pickup, delivery, hours, and map location for this branch.",

  "branches.detail.historyKept": "Historical transactions will be kept.",

  "branches.detail.lifecycleTitle": "Branch lifecycle",

  "branches.detail.makePrimary": "Make primary branch",

  "branches.detail.overview": "Branch overview",

  "branches.detail.primaryBranch": "Primary branch",

  "branches.detail.reactivate": "Reactivate branch",

  "branches.detail.reactivated": "Branch reactivated",

  "branches.detail.reason": "Reason",

  "branches.detail.setPrimaryDone": "Primary branch updated",

  "branches.storefrontQr.title": "Customer storefront",

  "branches.storefrontQr.loading": "Nagaload ang storefront QR???",

  "branches.storefrontQr.loadFailed": "Dili ma-load ang storefront QR.",

  "branches.storefrontQr.notReady": "Wala pa andam ang customer storefront. Kompletoha una ang branch fulfillment/public-store setup.",

  "branches.storefrontQr.setupHint":

    "Wala pa kompleto ang storefront setup. Mahimo gihapon maabli ang link, pero ang ordering mahimong dili available hangtod mahuman ang setup.",

  "branches.storefrontQr.completeSetup": "Kompletoha ang storefront setup",

  "branches.storefrontQr.scanHint": "I-scan aron mamalit sa {branch}",

  "branches.storefrontQr.imageAlt": "Customer storefront QR para sa {branch}",

  "branches.storefrontQr.copyLink": "Kopyaha ang link",

  "branches.storefrontQr.copied": "Nakopya ang link",

  "branches.storefrontQr.download": "I-download ang QR",

  "branches.storefrontQr.downloadFailed": "Dili ma-download ang QR code.",

  "branches.detail.staff": "Staff access",

  "branches.detail.suspend": "Suspend branch",

  "branches.detail.suspended": "Branch suspended",

  "branches.detail.updated": "Branch updated",

  "branches.devices.empty": "No POS devices",

  "branches.devices.manage": "Manage devices",

  "branches.mgmt.add": "Branch & Warehouse",

  "branches.mgmt.capacity": "Location capacity",

  "branches.mgmt.capacityLimit": "Your current plan supports up to {allowed} locations.",

  "branches.mgmt.capacityOf": "{used} of {allowed} active locations",

  "branches.mgmt.delivery": "Delivery",

  "branches.mgmt.denied": "Only organization owners can manage branches.",

  "areas.title": "Mga Area",

  "areas.singular": "Area",

  "areas.lede": "Ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.groupingOnlyNote":

    "Inaayos ng Area ang mga retail branch at warehouse ayon sa rehiyon. Nanatili sa bawat lokasyon ang sariling inventory at operasyon.",

  "areas.add": "Pagdugang ug area",

  "areas.open": "Ablihi ang area",

  "areas.capacity": "Kapasidad sa area",

  "areas.capacityOf": "{used} sa {allowed} aktibo nga area",

  "areas.capacityLimit": "Hangtod {allowed} ka area ang gisakop sa imong plano karon.",

  "areas.branchCount": "{count} lokasyon",

  "areas.unassigned": "Walay area",

  "areas.unassignedCount": "{count} lokasyon ang hindi naka-assign sa area",

  "areas.status.active": "Aktibo",

  "areas.status.archived": "Gi-archive",

  "areas.emptyTitle": "Wala pay area",

  "areas.emptyDetail":

    "Magdagdag ng area para ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.loadError": "Dili ma-load ang mga area.",

  "areas.createError": "Wala mahimo ang area.",

  "areas.saveError": "Wala ma-save ang kausaban.",

  "areas.archiveError": "Wala ma-archive ang area.",

  "areas.notFound": "Wala makit-i kini nga area.",

  "areas.nameRequired": "Isulat ang ngalan sa area.",

  "areas.denied": "Ang tag-iya ra sa organisasyon ang makadumala sa mga area.",

  "areas.entitlementRequired": "Area management requires Pro or Pro+. Upgrade your plan to enable areas.",

  "areas.create.title": "Magdagdag ng area",

  "areas.create.name": "Ngalan sa area",

  "areas.create.code": "Code sa area (opsyonal)",

  "areas.create.codeHelper": "Mubo nga dagkong-letra nga code para sa sulod, pananglitan NCR-NORTH.",

  "areas.create.submit": "Paghimo ug area",

  "areas.rename": "Detalye sa area",

  "areas.save": "I-save ang mga pagbabago",

  "areas.saving": "Gi-save???",

  "areas.cancel": "Kanselahon",

  "areas.archive": "I-archive ang area",

  "areas.archiveConfirmTitle": "I-archive kini nga area?",

  "areas.archiveConfirmDetail":

    "Alisin muna ang lahat ng lokasyon at area access ng staff. Hindi nagbubura ng lokasyon o naglilipat ng stock ang pag-archive.",

  "areas.archiveConfirmAction": "I-archive ang area",

  "areas.detail.title": "Area",

  "areas.detail.lede":

    "Mag-assign ng retail branch at warehouse sa area na ito. Nanatili sa bawat lokasyon ang operasyon.",

  "areas.detail.branches": "Mga naka-assign na lokasyon",

  "areas.detail.noBranches": "Wala pang naka-assign na lokasyon.",

  "areas.detail.availableBranches": "Mga available na lokasyon",

  "areas.detail.assign": "I-assign",

  "areas.detail.move": "I-assign",

  "areas.detail.remove": "Kuhaa",

  "areas.locationCount": "{count} lokasyon",

  "areas.locationBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "areas.edit": "I-edit",

  "areas.detail.assigned": "Mga naka-assign na lokasyon",

  "areas.detail.noLocations": "Wala pang naka-assign na lokasyon.",

  "areas.detail.available": "Mga available na lokasyon",

  "branches.mgmt.devices": "POS devices",

  "branches.mgmt.devicesActive": "{count} active",

  "branches.mgmt.emptyDetail": "Add a retail branch or warehouse to manage locations and staff access.",

  "branches.mgmt.emptyTitle": "No locations",

  "branches.mgmt.filter.active": "Active",

  "branches.mgmt.filter.all": "All",

  "branches.mgmt.filter.archived": "Archived",

  "branches.mgmt.filter.suspended": "Suspended",

  "branches.mgmt.filterLabel": "Branch filters",

  "branches.mgmt.lede": "Manage retail branches and warehouses for your business.",

  "branches.mgmt.loadError": "Could not load branches.",

  "branches.mgmt.more": "More",

  "branches.mgmt.off": "Off",

  "branches.mgmt.on": "On",

  "branches.mgmt.open": "Open branch",

  "branches.mgmt.viewQr": "Tan-awa ang QR",

  "branches.mgmt.pickup": "Pickup",

  "branches.mgmt.primary": "Primary",

  "branches.mgmt.secondary": "Secondary",

  "branches.mgmt.staffAccess": "Staff access",

  "branches.mgmt.status.active": "Active",

  "branches.mgmt.status.archived": "Archived",

  "branches.mgmt.status.suspended": "Suspended",

  "branches.mgmt.title": "Branches & Warehouses",

  "branches.staff.add": "Add staff",

  "branches.staff.addFailed": "Could not add staff access.",

  "branches.staff.assigned": "Assigned staff",

  "branches.staff.atLeastOne": "At least one branch is required",

  "branches.staff.automaticAccess": "Organization Owner and Administrator have access to all active branches automatically.",

  "branches.staff.empty": "No staff assigned",

  "branches.staff.lastAssignment": "Assign another branch before removing access",

  "branches.staff.lede": "Control which staff can work in this branch.",

  "branches.staff.noAccess": "No access to this branch",

  "branches.staff.remove": "Remove access",

  "branches.staff.removeFailed": "Could not remove staff access.",

  "branches.staff.search": "Search staff",

  "org.more.branches": "Branches",
  "branches.mgmt.addRetail": "Add retail branch",
  "branches.mgmt.addWarehouse": "Add warehouse",
  "branches.mgmt.addWarehouseLocked": "Available on Pro",
  "branches.mgmt.addMenuLabel": "Add Branch & Warehouse",
  "branches.mgmt.capacityBreakdown": "{retail} Retail ? {warehouse} Warehouses",
  "branches.mgmt.filter.typeLabel": "Type",
  "branches.mgmt.filter.statusLabel": "Status",
  "branches.mgmt.filter.retail": "Retail",
  "branches.mgmt.filter.warehouse": "Warehouse",
  "branches.mgmt.warehouseHintTitle": "No warehouses yet",
  "branches.mgmt.warehouseHintDetail": "Warehouses can receive and store stock, then transfer it to your retail branches.",
  "branches.mgmt.warehouseHintAdd": "Add warehouse",
  "branches.create.title.retail": "Add retail branch",
  "branches.create.title.warehouse": "Add warehouse",
  "branches.create.details.retail": "Retail branch details",
  "branches.create.details.warehouse": "Warehouse details",
  "branches.create.submit.retail": "Create retail branch",
  "branches.create.submit.warehouse": "Create warehouse",
  "branches.mgmt.openWarehouse": "Open warehouse",
  "branches.mgmt.devicesShort": "Devices",
  "branches.create.name.warehouse": "Warehouse name",
  "branches.create.code.warehouse": "Warehouse code",
  "branches.detail.overview.warehouse": "Warehouse overview",
  "branches.detail.servedBranches": "Branches served",
  "branches.detail.servedBranchesHint": "Tap to add or remove branches this warehouse supplies",
  "branches.detail.servedBranchesViewHint": "Branches this warehouse currently supplies",
  "branches.detail.servedBranchesAria": "Branches served by this warehouse",
  "branches.detail.details.warehouse": "Warehouse details",
  "branches.detail.codeReadonly.warehouse": "Warehouse code",
  "branches.detail.lifecycleTitle.warehouse": "Warehouse lifecycle",
  "branches.detail.updated.warehouse": "Warehouse updated",
  "branches.detail.operations": "Warehouse operations",
  "branches.detail.op.inventory": "Inventory",
  "branches.detail.op.receive": "Receive stock",
  "branches.detail.op.transfers": "Transfers",
  "branches.detail.op.purchasing": "Purchasing",
  "branches.detailsTitle.warehouse": "Warehouse details",
  "branches.type.warehouseLabel": "Warehouse type",
  "supplyRoutes.title": "Supply routes",
  "supplyRoutes.lede": "Configure which locations can replenish other locations.",
  "supplyRoutes.ledeWarehouseFirst": "Choose which locations each warehouse can replenish.",
  "supplyRoutes.searchWarehouses": "Search warehouses...",
  "supplyRoutes.searchLocations": "Search locations...",
  "supplyRoutes.manageCoverage": "Manage coverage",
  "supplyRoutes.coverageTitle": "Supply coverage for {name}",
  "supplyRoutes.coverageLede":
    "Choose the branches and warehouses that can request stock from this warehouse.",
  "supplyRoutes.coverage": "Coverage",
  "supplyRoutes.count.retailOne": "{count} Retail branch",
  "supplyRoutes.count.retailMany": "{count} Retail branches",
  "supplyRoutes.count.warehouseOne": "{count} Warehouse",
  "supplyRoutes.count.warehouseMany": "{count} Warehouses",
  "supplyRoutes.areasFullyCovered": "Areas fully covered",
  "supplyRoutes.areasPartial": "Partial areas",
  "supplyRoutes.areasHeading": "Areas",
  "supplyRoutes.areaPartialCount": "{selected} of {total} connected",
  "supplyRoutes.retailLocations": "Retail locations",
  "supplyRoutes.unassigned": "Unassigned",
  "supplyRoutes.preferredLabel": "Preferred",
  "supplyRoutes.setThisWarehousePreferred": "Set this warehouse as preferred",
  "supplyRoutes.otherWarehouses": "Warehouse replenishment",
  "supplyRoutes.otherWarehousesEmpty": "No other warehouses available.",
  "supplyRoutes.saveChanges": "Save changes",
  "supplyRoutes.noWarehouses": "No warehouses yet",
  "supplyRoutes.noWarehousesDetail": "Add a Warehouse under Branches and Warehouses to configure supply coverage.",
  "supplyRoutes.needOrg": "Organization required",
  "supplyRoutes.needOrgDetail": "Bind an organization workspace to manage supply routes.",
  "supplyRoutes.loading": "Loading supply routes...",
  "supplyRoutes.loadError": "Could not load supply routes.",
  "supplyRoutes.empty": "No locations match",
  "supplyRoutes.emptyDetail": "Adjust filters or add locations under Branches and Warehouses.",
  "supplyRoutes.filter.area": "Area filter",
  "supplyRoutes.filter.all": "All",
  "supplyRoutes.filter.unassigned": "Unassigned",
  "supplyRoutes.filter.type": "Type filter",
  "supplyRoutes.filter.allTypes": "All types",
  "supplyRoutes.filter.retail": "Retail",
  "supplyRoutes.filter.warehouse": "Warehouse",
  "supplyRoutes.search": "Search locations",
  "supplyRoutes.preferred": "Preferred source",
  "supplyRoutes.otherSources": "Other allowed sources",
  "supplyRoutes.none": "None configured",
  "supplyRoutes.manageSources": "Manage sources",
  "supplyRoutes.manageTitle": "Supply locations for {name}",
  "supplyRoutes.preferredBadge": "Preferred",
  "supplyRoutes.setPreferred": "Set preferred",
  "supplyRoutes.saveError": "Could not save supply routes.",
  "supplyRoutes.backBranches": "Back to Branches and Warehouses",
  "supplyRoutes.type.retail": "Retail",
  "supplyRoutes.type.warehouse": "Warehouse",
  "branches.mgmt.supplyRoutes": "Supply routes",
  "inventory.openRequestStock": "Pangayo og stock",
  "inventory.openIncomingStockRequests": "Mga umaabot nga stock request",
  "inventory.openStockRequests": "Mga stock request",
  "stockRequest.title": "Pangayo og stock",
  "stockRequest.lede": "Pangayo og stock gikan sa supply warehouse.",
  "stockRequest.listTitle": "Mga stock request",
  "stockRequest.listLede": "Gawas ug sulod nga internal stock request.",
  "stockRequest.listLedeRetail": "Mga request nga gipadala sa imong branch ngadto sa supply warehouse.",
  "stockRequest.listLedeWarehouse": "Mga umaabot nga request gikan sa retail branch.",
  "stockRequest.detailTitle": "Stock request",
  "stockRequest.summaryTitle": "Request summary",
  "stockRequest.needBranch": "Pagpili una og location workspace.",
  "stockRequest.denied": "Wala kay inventory permission aron mangayo og stock.",
  "stockRequest.loading": "Nag-load sa stock request...",
  "stockRequest.loadError": "Dili ma-load ang stock request.",
  "stockRequest.noSource": "Walay naka-configure nga supply warehouse niining location.",
  "stockRequest.noSourceDetail": "Pangayo sa admin nga ikonekta ang warehouse sa Supply routes, o gamita ang purchasing kung naa kay access.",
  "stockRequest.createPo": "Paghimo og purchase order",
  "stockRequest.receiveStock": "Dawata ang stock",
  "stockRequest.forLocation": "Para sa",
  "stockRequest.supplyFrom": "Kuhaa gikan sa",
  "stockRequest.preferred": "preferred",
  "stockRequest.availableHere": "Available dinhi",
  "stockRequest.notes": "Notes (opsyonal)",
  "stockRequest.submit": "Isumite ang request",
  "stockRequest.submitError": "Dili maisumite ang stock request.",
  "stockRequest.direction": "Direksyon",
  "stockRequest.incoming": "Umaabot",
  "stockRequest.outgoing": "Pagawas",
  "stockRequest.empty": "Walay stock request",
  "stockRequest.emptyDetail": "Mokita dinhi ang bag-ong request.",
  "stockRequest.emptyProducts": "Walay nagtugma nga produkto",
  "stockRequest.emptyProductsDetail": "Sulayi ang laing search o stock filter.",
  "stockRequest.items": "item",
  "stockRequest.requested": "Gipangayo",
  "stockRequest.approved": "Gi-aprubahan",
  "stockRequest.goodReceived": "Good received",
  "stockRequest.approvedQty": "Gi-aprubahan nga kantidad",
  "stockRequest.fulfilled": "Natuman",
  "stockRequest.received": "Nadawat",
  "stockRequest.stillInTransit": "Naay transit pa",
  "stockRequest.remainingToDispatch": "Remaining to dispatch (Committed)",
  "stockRequest.needsFulfillmentSummary": "Committed remaining: {qty}",
  "stockRequest.committedRemaining": "Committed remaining: {qty}",
  "stockRequest.colRemainingToDispatchCommitted": "Remaining to dispatch (Committed)",
  "stockRequest.unit": "Unit",
  "stockRequest.openTransferBlocksDispatch":
    "{qty} units outstanding pa sa Transfer {transfer}. Dawata o isira una ang transfer sa dili pa magpadala og kapuli.",
  "stockRequest.waitingForDestination":
    "Naghuwat sa destination branch. {qty} units naay transit pa sa Transfer {transfer}.",
  "stockRequest.viewOpenTransfer": "Tan-awa ang transfer",
  "stockRequest.reviewPrepareTransfer": "Susiha ug andam ang transfer",
  "stockRequest.continueTransferPreparation": "Padayon sa pag-andam sa transfer",
  "stockRequest.fulfillRemaining": "Tumanon ang nahibilin nga {qty}",
  "stockRequest.readyToReceive": "Andam na modawat",
  "stockRequest.linkedTransfer.sent": "Gipadala",
  "stockRequest.linkedTransfer.prepared": "Giandam",
  "stockRequest.linkedTransfer.received": "Nadawat",
  "stockRequest.linkedTransfer.closed": "Gisira",
  "stockRequest.linkedTransfer.outstanding": "Outstanding",
  "stockRequest.inProgress": "Nagpadayon",
  "stockRequest.fulfillQty": "Kantidad nga tumanon",
  "stockRequest.linkedTransfers": "Naka-link nga transfer",
  "stockRequest.createTransfer": "Paghimo og transfer",
  "stockRequest.reject": "Balibara ang request",
  "stockRequest.decline": "Balibara",
  "stockRequest.declineConfirmTitle": "Decline stock request",
  "stockRequest.declineConfirmDetail": "Tell the requesting branch why this request cannot be fulfilled.",
  "stockRequest.declining": "Declining…",
  "stockRequest.rejectReason": "Rason sa pagbalibad (gikinahanglan)",
  "stockRequest.rejectReasonPlaceholder": "Enter decline reason",
  "stockRequest.rejectDefault": "Gibalibaran",
  "stockRequest.declineReasonRequired": "Isulat ang rason una sa pagbalibad.",
  "stockRequest.cancel": "Kanselahon ang request",
  "stockRequest.editRequest": "I-edit ang request",
  "stockRequest.requestStock": "Pangayo og stock",
  "stockRequest.tabs": "Mga filter sa stock request",
  "stockRequest.tab.submitted": "Naisumite",
  "stockRequest.tab.inProgress": "Nagpadayon",
  "stockRequest.tab.inTransit": "Padulong",
  "stockRequest.tab.completed": "Nahuman",
  "stockRequest.tab.all": "Tanan",
  "stockRequest.tab.incoming": "Umaabot",
  "stockRequest.tab.preparing": "Ginaandam",
  "stockRequest.tab.dispatched": "Napadala",
  "stockRequest.tab.history": "Kasaysayan",
  "stockRequest.search": "Pangita og produkto",
  "stockRequest.filterLabel": "Stock filter",
  "stockRequest.filter.all": "Tanan",
  "stockRequest.filter.lowStock": "Kulang ang stock",
  "stockRequest.filter.outOfStock": "Walay stock",
  "stockRequest.col.product": "Produkto",
  "stockRequest.col.branchStock": "Stock sa branch",
  "stockRequest.col.warehouseAvailable": "Available sa warehouse",
  "stockRequest.col.requestQty": "Kantidad sa request",
  "stockRequest.approve": "Aprubahan",
  "stockRequest.approveAndPrepare": "Aprubahan ug andama",
  "stockRequest.approvedButPrepareFailed":
    "Naaprubahan ang request, apan dili maandam ang transfer. Mahimo nimo kini andamon pag-usab.",
  "stockRequest.startPreparing": "Sugdi ang pag-andam",
  "stockRequest.dispatchStock": "Ipadala ang stock",
  "stockRequest.receiveLinked": "Dawata ang stock",
  "stockRequest.timelineTitle": "Request timeline",
  "stockRequest.colNumber": "Request number",
  "stockRequest.activity": "Kalihokan",
  "stockRequest.activity.requested": "Gipangayo",
  "stockRequest.activity.approved": "Gi-aprubahan",
  "stockRequest.activity.preparing": "Nagsugod ang pag-andam",
  "stockRequest.activity.dispatched": "Napadala",
  "stockRequest.activity.rejected": "Gibalibaran",
  "stockRequest.activity.cancelled": "Gikansela",
  "stockRequest.activity.empty": "Wala pay aktibidad.",
  "stockRequest.activity.loadError": "Dili ma-load ang aktibidad.",
  "stockRequest.activity.transferPrepared": "Giandam ang transfer",
  "stockRequest.activity.transferDispatched": "Gipadala ang transfer",
  "stockRequest.activity.transferReceipt": "Receipt sa transfer",
  "stockRequest.activity.transferReceiptDetail": "Receipt wave {sequence}",
  "stockRequest.activity.transferCompleted": "Natapos ang transfer",
  "stockRequest.activity.transferRemainderClosed": "Gisira ang nahibilin sa transfer",
  "stockRequest.activity.transferCancelled": "Gikansela ang transfer",
  "stockRequest.activity.requestFulfilled": "Natuman ang request",
  "stockRequest.activity.transferRefDetail": "Transfer {transfer}",
  "stockRequest.actionError": "Dili ma-update kining stock request.",
  "stockRequest.status.pending": "Naghuwat",
  "stockRequest.status.approved": "Gi-aprubahan",
  "stockRequest.status.preparing": "Ginaandam",
  "stockRequest.status.inTransit": "Padulong",
  "stockRequest.status.fulfilled": "Natuman",
  "stockRequest.status.partiallyFulfilled": "Bahin nga natuman",
  "stockRequest.status.rejected": "Gibalibaran",
  "stockRequest.status.cancelled": "Gikansela",
  "retailWarehouse.title": "Warehouse",
  "retailWarehouse.lede": "Mangayo og stock gikan sa supply warehouse ug subaya ang mga delivery.",
  "retailWarehouse.loading": "Nag-load ang warehouse?",
  "retailWarehouse.loadError": "Dili ma-load ang warehouse workspace.",
  "retailWarehouse.navLabel": "Mga seksyon sa warehouse",
  "retailWarehouse.nav.overview": "Overview",
  "retailWarehouse.nav.requestStock": "Mangayo og stock",
  "retailWarehouse.nav.myRequests": "Akong mga hangyo",
  "retailWarehouse.nav.incoming": "Umaabot nga stock",
  "retailWarehouse.nav.history": "Kasaysayan",
  "retailWarehouse.thisBranch": "kining branch",
  "retailWarehouse.supplyCard.eyebrow": "Restock / Supply warehouse",
  "retailWarehouse.supplyCard.preferred": "Preferred",
  "retailWarehouse.supplyCard.connected": "Konektado",
  "retailWarehouse.supplyCard.requestStock": "Mangayo og stock",
  "retailWarehouse.needsAttention": "Kinahanglan og pagtagad",
  "retailWarehouse.metric.submitted": "Nasumite",
  "retailWarehouse.metric.inProgress": "Nagpadayon",
  "retailWarehouse.metric.inTransit": "Naay biyahe",
  "retailWarehouse.recentRequests": "Bag-ohing mga hangyo",
  "retailWarehouse.viewAll": "Tan-awa tanan",
  "retailWarehouse.recentEmpty": "Walay bag-ohing hangyo",
  "retailWarehouse.recentEmptyDetail": "Mokita dinhi ang mga nasumite nga stock request.",
  "retailWarehouse.request.supplyFrom": "Gikan sa {name}",
  "retailWarehouse.request.detailsTitle": "Request details",
  "retailWarehouse.request.fromWarehouse": "Supply warehouse",
  "retailWarehouse.request.toBranch": "Requesting branch",
  "retailWarehouse.request.items": "Items",
  "retailWarehouse.request.addProducts": "Add products",
  "retailWarehouse.request.findProducts": "Find products",
  "retailWarehouse.request.closeFindProducts": "Close product finder",
  "retailWarehouse.request.itemsEmpty": "No products yet",
  "retailWarehouse.request.itemsEmptyDetail":
    "Add products to request from the supply warehouse.",
  "retailWarehouse.request.backOverview": "Back to warehouse",
  "retailWarehouse.request.reset": "Reset",
  "retailWarehouse.request.submitting": "Submitting…",
  "retailWarehouse.request.colWarehouseAvailable": "Warehouse available",

  "retailWarehouse.request.basket": "Basket sa hangyo",
  "retailWarehouse.request.cartLabel": "Hangyo",
  "retailWarehouse.request.cartEmptyDetail": "I-tap ang produkto aron idugang niining hangyo.",
  "retailWarehouse.request.addNote": "+ Pagdugang og nota",
  "retailWarehouse.request.weightAdd": "Idugang sa hangyo",
  "retailWarehouse.request.maximumAvailable": "Maximum available: {qty} {uom}",
  "retailWarehouse.request.onlyAvailable": "Only {qty} {uom} is available.",
  "retailWarehouse.request.onlyAvailableAtWarehouse":
    "Only {qty} {uom} is currently available at {warehouse}.",
  "retailWarehouse.request.warehouseAvailableHint": "Warehouse available: {qty} {uom}",
  "retailWarehouse.request.remainingCompact": "Nahabilin: {qty} {uom}",
  "retailWarehouse.request.remainingTooltip": "Available human niini nga request selection.",

  "retailWarehouse.request.fixAvailabilityBeforeSubmit":
    "Nausab ang warehouse stock. Usba ang kantidad sa dili pa mag-submit.",
  "retailWarehouse.request.revalidateFailed": "Dili ma-refresh ang warehouse availability. Sulayi pag-usab.",
  "retailWarehouse.request.supplyWarehouse": "ang supply warehouse",
  "retailWarehouse.request.cardBranch": "Sangay",
  "retailWarehouse.request.cardWarehouse": "Bodega",
  "retailWarehouse.request.cardCost": "Gasto",
  "retailWarehouse.request.basketSummary": "{count} ka produkto",
  "retailWarehouse.request.basketEmpty": "Walay sulod ang basket",
  "retailWarehouse.request.basketEmptyDetail": "Pagdugang og produkto gikan sa katalogo aron maghimo og hangyo.",
  "retailWarehouse.request.add": "Idugang",
  "retailWarehouse.request.added": "Naidugang",
  "retailWarehouse.request.remove": "Tangtanga",
  "retailWarehouse.request.lineNotes": "Nota sa linya (opsyonal)",
  "retailWarehouse.request.category": "Kategorya",
  "retailWarehouse.request.categoryAll": "Tanan nga kategorya",
  "retailWarehouse.request.prev": "Miagi",
  "retailWarehouse.request.next": "Sunod",
  "retailWarehouse.request.viewRequest": "Tan-awa ang hangyo ({count})",
  "retailWarehouse.request.submitted": "Nasumite ang stock request.",
  "retailWarehouse.request.increase": "Dugangi ang gidaghanon",
  "retailWarehouse.request.decrease": "Kubsi ang gidaghanon",
  "retailWarehouse.request.productsCount": "{count} ka produkto",
  "retailWarehouse.request.estimatedCost": "Gibanag-anang gasto",
  "retailWarehouse.request.estimatedWarehouseCost": "Gibanag-anang gasto sa bodega",
  "retailWarehouse.request.potentialRetail": "Posibleng retail",
  "retailWarehouse.request.potentialGross": "Posibleng kita",
  "retailWarehouse.request.warehouseCost": "Gasto sa warehouse {amount}/{uom}",
  "retailWarehouse.request.branchPrice": "Presyo sa branch {amount}/{uom}",
  "retailWarehouse.request.warehouseOutOfStock": "Walay stock sa warehouse",
  "retailWarehouse.request.costPerUom": "{amount}/{uom}",
  "retailWarehouse.request.retailPerUom": "Retail {amount}/{uom}",
  "retailWarehouse.request.lineEstimatedCost": "Gibanag-anang gasto",
  "retailWarehouse.request.linePotentialRetail": "Posibleng retail",
  "retailWarehouse.incoming.receiveHint": "Ablihi aron dawaton ang stock",
  "retailWarehouse.history.search": "Pangitaa ang request number",
  "warehouse.toast.noWarehouse.title": "Wala pay warehouse",
  "warehouse.toast.noWarehouse.description": "Pagdugang una og warehouse branch sa dili pa mangayo og stock.",
  "warehouse.toast.noWarehouse.askAdmin": "Pangayo sa organization admin nga magdugang og warehouse branch.",
  "warehouse.toast.noWarehouse.action": "Dumala ang mga branch",
  "warehouse.toast.noAssignment.title": "Wala pay naka-assign nga warehouse",
  "warehouse.toast.noAssignment.description":
    "Walay supply warehouse route ang {branch}. I-configure ang supply routes aron ikonekta ang warehouse.",
  "warehouse.toast.noAssignment.askManager":
    "Walay supply warehouse ang {branch}. Pangayo sa manager nga i-configure ang supply routes.",
  "warehouse.toast.noAssignment.action": "I-configure ang warehouse",
  "transfer.stockRequest": "Stock request",
  "transfer.requestedBy": "Requested by",
  "transfer.fulfillsStockRequest": "Fulfills stock request",
  "transfer.fulfillsStockRequestShort": "Fulfills {number}",
  "warehouseDashboard.title": "Dashboard",
  "warehouseDashboard.lede": "Inventory, replenishment, transfers and receiving performance.",
  "warehouseDashboard.typeBadge": "Warehouse",
  "warehouseDashboard.needWarehouse": "Open a warehouse workspace to view this dashboard.",
  "warehouseDashboard.loading": "Loading warehouse dashboard?",
  "warehouseDashboard.currentLocationOnly": "Current warehouse only",
  "warehouseDashboard.kpi.tracked": "Tracked products",
  "warehouseDashboard.kpi.branchesServed": "Branches served",
  "warehouseDashboard.kpi.lowStock": "Low stock",
  "warehouseDashboard.kpi.expiry": "Expiry alerts",
  "warehouseDashboard.kpi.pendingRequests": "Pending requests",
  "warehouseDashboard.needsAttention": "Needs attention",
  "warehouseDashboard.healthy": "Warehouse operations look good.",
  "warehouseDashboard.attention.lowStock": "Low-stock products",
  "warehouseDashboard.attention.expiry": "Expiring / expired lots",
  "warehouseDashboard.attention.dispatch": "Transfers awaiting dispatch",
  "warehouseDashboard.attention.receiveTransfer": "Incoming transfers awaiting receiving",
  "warehouseDashboard.attention.receivePo": "Purchase orders ready to receive",
  "warehouseDashboard.attention.stockRequests": "Stock requests waiting",
  "warehouseDashboard.currentStock": "Current stock",
  "warehouseDashboard.currentStockNote": "Snapshot as of now ? not affected by the date preset.",
  "warehouseDashboard.health.healthy": "Healthy",
  "warehouseDashboard.health.lowStock": "Low stock",
  "warehouseDashboard.health.outOfStock": "Out of stock",
  "warehouseDashboard.health.nearExpiry": "Near expiry",
  "warehouseDashboard.health.expired": "Expired",
  "warehouseDashboard.activity": "Activity",
  "warehouseDashboard.movement.received": "Received from suppliers",
  "warehouseDashboard.movement.transferIn": "Transfer in",
  "warehouseDashboard.movement.transferOut": "Transfer out",
  "warehouseDashboard.movement.adjustments": "Adjustments",
  "warehouseDashboard.movement.waste": "Waste / loss",
  "warehouseDashboard.movementUnavailable": "Movement summary unavailable for this period.",
  "warehouseDashboard.viewMovements": "View stock movements",
  "warehouseDashboard.transfers": "Transfers",
  "warehouseDashboard.transfers.awaitingDispatch": "Awaiting dispatch",
  "warehouseDashboard.transfers.inTransit": "In transit",
  "warehouseDashboard.transfers.incomingToReceive": "Incoming to receive",
  "warehouseDashboard.transfers.partiallyReceived": "Partially received",
  "warehouseDashboard.viewTransfers": "View transfers",
  "warehouseDashboard.purchasing": "Purchasing and receiving",
  "warehouseDashboard.purchasing.receivable": "Awaiting receiving",
  "warehouseDashboard.purchasing.ordersPeriod": "Orders this period",
  "warehouseDashboard.purchasing.receivedQty": "Received qty this period",
  "warehouseDashboard.viewPurchasing": "View purchasing",
  "warehouseDashboard.expiry": "Lots / expiry",
  "warehouseDashboard.viewExpiry": "View expiring stock",
  "warehouseDashboard.replenishment": "Replenishment",
  "warehouseDashboard.requests.pending": "Pending",
  "warehouseDashboard.requests.inProgress": "In progress",
  "warehouseDashboard.requests.partial": "Partially fulfilled",
  "warehouseDashboard.requests.fulfilled": "Fulfilled",
  "warehouseDashboard.viewRequests": "View requests",
  "warehouseDashboard.destinations": "Top destinations",
  "warehouseDashboard.destinationsEmpty": "No transfer destinations in recent outgoing transfers.",
  "warehouseDashboard.destinationsNote": "Based on outgoing transfer quantities ? destinations may be Retail or Warehouse.",
  "warehouseDashboard.units": "units",
  "warehouseDashboard.topMoved": "Most moved products",
  "warehouseDashboard.topMovedEmpty": "No product movement in this period.",
  "warehouseDashboard.outbound": "Outbound",
  "warehouseDashboard.inbound": "Inbound",
  "nav.backToWarehouseHome": "Back to Warehouse home",

  "catalog.cancel": "Kanselahon",
  "catalog.category.creating": "CreatingÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚Â¦",
  "catalog.category.deactivateConfirm": "Deactivate this category? It will remain on historical products but cannot be assigned to new products.",
  "catalog.categoryCreateFailed": "Could not create the category.",
  "catalog.categoryDeactivateFailed": "Could not deactivate the category.",
  "catalog.categoryReactivateFailed": "Could not reactivate the category.",
  "catalog.categoryUpdateFailed": "Could not update the category.",
  "catalog.createCategory": "Paghimo og kategoriya",
  "catalog.editCategory": "I-edit ang kategoriya",
  "catalog.validation.categoryNameRequired": "Category name is required.",
  "production.recipes.estimatedCostPartialManual": "Estimated cost incomplete. Selling price must be entered manually.",
  "production.recipes.estimatedGrossProfit": "Estimated gross profit",
  "production.recipes.estimatedGrossProfitValue": "{amount} / {uom}",
  "production.recipes.estimatedUnitCostLabel": "Cost / {uom}",
  "production.recipes.laborOverheadNotIncluded": "Labor and overhead are not included.",
  "production.recipes.lowMarginWarning": "Low estimated gross margin.",
  "production.recipes.sellingBelowCostDetail": "Cost: {cost} ÃƒÆ’Ã‚â€šÃƒâ€šÃ‚Â· Selling price: {price} ÃƒÆ’Ã‚â€šÃƒâ€šÃ‚Â· Estimated loss: {loss} / {uom}",
  "production.recipes.sellingBelowCostWarning": "Selling below estimated material cost.",
  "production.recipes.suggestedPriceBasedOnMaterial": "Material-cost based suggestion",
  "production.recipes.suggestedPriceUnavailable": "Suggested price unavailable",
  "production.recipes.suggestedPriceUnavailableReason": "Some ingredient costs are missing.",
  "production.recipes.suggestedPriceValue": "{price} / {uom}",
  "production.recipes.suggestedSellingPrice": "Suggested selling price",
  "production.recipes.targetGrossMargin": "Target gross margin",
  "production.recipes.targetMarginCustom": "Custom",
  "production.recipes.useSuggestedPrice": "Use suggested price",
  "catalog.offline": "Categories need a connection. Reconnect to manage product categories.",
  "catalog.categoriesLoadFailed": "Could not load product categories.",
  "catalog.emptyCategoriesReadonly": "No available categories.",
  "checkout.badge.pending": "Pending",
  "checkout.badge.active": "Active",
  "checkout.businessFallback": "This business",
  "checkout.pendingConnectionToast":
    "Connection pending. Waiting for {name} to accept the business connection before it can be used for a B2B direct sale.",
  "checkout.pendingNeedsApprovalToast":
    "Connection needs approval. This business connection must be accepted by an Owner or Manager before it can be used for a B2B direct sale.",
  "customers.orgSendConnectionRequest": "Send connection request",
  "customers.orgInviteCatalogDefaultsNote": "After this business accepts, your eligible products will be shared using your standard selling prices. You can change product sharing and pricing afterward.",
  "customers.orgInviteSent": "Connection request sent. Waiting for the business to accept.",
  "customers.orgInviteAlreadyPending": "A connection request is already pending for this business.",
  "customers.orgPendingBuyerRequest":
    "This business already sent your business a connection request. Review it under Connection requests.",
  "customers.orgReviewIncomingRequest": "Review request",
  "customers.orgOpenPendingConnection": "Open pending connection",
  "customers.business.waitingForAccept": "Waiting for {name} to accept.",
  "customers.business.actionRequired": "Action required ÃƒÆ’Ã‚Â¢Ãƒâ€šÃ‚â‚¬Ãƒâ€šÃ‚â€ {name} wants to connect.",
  "customers.business.reviewRequest": "Review request",
  "customers.badge.pending": "Pending",
  "customers.badge.active": "Active",
  "customers.listCard.relationship.Pending": "Pending",
  "customers.listCard.relationship.Connected": "Connected",
  "customers.listCard.relationship.Declined": "Declined",
  "customers.listCard.relationship.Inactive": "Inactive",
  "customers.listCard.account.Suspended": "Suspended",
  "customers.listCard.account.Disabled": "Disabled",
  "customers.listCard.personalSuspendedTitle": "This account is suspended.",
  "customers.listCard.personalSuspendedDetail": "Connection actions are temporarily unavailable.",
  "customers.listCard.businessSuspendedTitle": "Account suspended.",
  "customers.listCard.businessSuspendedDetail": "New transactions are unavailable until the account is restored.",
  "customers.listCard.personalDisabledTitle": "This account is disabled.",
  "customers.listCard.personalDisabledDetail": "Connection actions are unavailable for this account.",
  "customers.listCard.businessDisabledTitle": "Account disabled.",
  "customers.listCard.businessDisabledDetail": "New transactions are unavailable for this account.",
  "connected.connectionRequestsTitle": "Connection requests",
  "connected.connectionRequestsHelp":
    "Review pending B2B connection requests where your business must Accept or Decline.",
  "connected.incomingBuyerRequestMessage": "{name} wants to connect and buy from your business.",
  "connected.incomingSupplierInviteMessage":
    "{name} wants to connect as a supplier to your business.",
  "connected.incomingKindBuyerRequest": "Buyer request",
  "connected.incomingKindSupplierInvite": "Supplier invitation",
  "connected.reviewAndAccept": "Review & accept",
  "returns.connectedPo.sectionTitle": "Supplier returns",
  "returns.connectedPo.returnItems": "Return items to supplier",
  "returns.connectedPo.requestTitle": "Return to supplier",
  "returns.connectedPo.requestLede": "Select the received items you are sending back.",
  "returns.connectedPo.returnableQty": "Available to return",
  "returns.connectedPo.receivedQty": "Received",
  "returns.connectedPo.alreadyReturned": "Already returned",
  "returns.connectedPo.noReturnableLines": "No received items are available to return.",
  "returns.connectedPo.blocked": "This purchase order cannot be returned yet.",
  "returns.connectedPo.submitRequest": "Send return request",
  "returns.connectedPo.requestSent": "Return request sent to the supplier.",
  "returns.connectedPo.sellerInboxTitle": "Incoming buyer returns",
  "returns.connectedPo.sellerInboxEmpty": "No buyer returns are waiting.",
  "returns.connectedPo.process": "Process",
  "returns.connectedPo.markReceived": "Confirm goods received",
  "returns.connectedPo.awaitingSellerReceipt": "Awaiting supplier receipt",
  "returns.connectedPo.statusReturnsPending": "Returns pending",
  "returns.connectedPo.statusReturnsProcessed": "Returns processed",
  "returns.connectedPo.summaryTitle": "Return summary",
  "returns.connectedPo.poNumber": "PO number",
  "returns.connectedPo.returnValue": "Return value",
  "returns.connectedPo.refundDue": "Refund due",
  "returns.connectedPo.recordRefund": "Record refund",
  "returns.connectedPo.inspect": "Inspect",
  "returns.connectedPo.colProduct": "Product",
  "returns.connectedPo.colInspection": "Inspection",
  "returns.connectedPo.colActions": "Actions",
  "returns.connectedPo.reviewAndFinalize": "Review and finalize",
  "returns.connectedPo.loadError": "Could not load the supplier return.",
  "returns.connectedPo.processTitle": "Process buyer return",
  "returns.connectedPo.refundAmountInvalid": "Enter a refund amount greater than zero.",

  "purchasing.fulfillmentMethod": "Fulfillment",
  "purchasing.fulfillmentMethodHelp":
    "Choose how this connected purchase order should be fulfilled.",
  "purchasing.fulfillmentMethodRequired": "Select Pickup or Delivery before saving this purchase order.",
  "purchasing.fulfillment.pickup": "Pickup",
  "purchasing.fulfillment.delivery": "Delivery",
  "purchasing.fulfillment.deliveryUnavailableOrgOff":
    "Delivery is currently disabled by this supplier.",
  "purchasing.fulfillment.deliveryUnavailableBranch":
    "Delivery is not ready on the selected fulfillment branch.",
  "purchasing.fulfillment.deliveryUnavailableCustomer":
    "Delivery is not available for this business relationship.",
  "purchasing.fulfillment.deliverySetupRequired":
    "Delivery is available, but your receiving address/setup must be completed.",
  "purchasing.fulfillment.deliverySetupRequiredDetail":
    "Complete the receiving address for {branch}.",
  "purchasing.fulfillment.completeReceivingSetup": "Complete receiving setup",
  "purchasing.fulfillment.deliverySetupBadge": "Setup required",
  "purchasing.fulfillment.singleMethodHelp":
    "This supplier currently supports {method} only.",
  "branches.poFulfillment.deliveryConfiguredReady": "Configured: Ready",
  "branches.poFulfillment.deliveryEffectiveDisabledGlobally":
    "Effective: Disabled globally (Offer Delivery is off)",
  "branches.connectedOrderDeliveryTitle": "Connected order delivery",
  "branches.offerDeliveryStatusOn": "ON",
  "branches.offerDeliveryStatusOff": "OFF",
  "branches.offerDeliveryOnDetail": "Buyers may use Delivery from eligible delivery-ready branches.",
  "branches.offerDeliveryOffDetail": "Delivery is paused for connected buyers. Branch delivery setup is preserved.",
  "branches.offerDeliveryTurnOn": "Turn on Offer Delivery",
  "branches.offerDeliveryOpenConnectedCommerce": "Open Connected Commerce settings",
  "branches.mgmt.pickupOff": "Pickup Off",
  "branches.mgmt.pickupReady": "Pickup Ready",
  "branches.mgmt.pickupSetup": "Pickup Setup",
  "branches.mgmt.deliveryOff": "Delivery Off",
  "branches.mgmt.deliveryReady": "Delivery Ready",
  "branches.mgmt.deliverySetup": "Delivery Setup",
  "branches.mgmt.deliveryReadyGloballyPaused": "Delivery Ready · Globally paused",
  "branches.poFulfillment.deliveryEffectivePaused": "Effective: Paused globally",
  "branches.poFulfillment.offerDeliveryPausedHelp": "Offer Delivery is off for the organization. Your branch configuration is preserved.",
  "customers.business.deliveryAllowanceBlockedTitle": "Not allowed for this customer"
};
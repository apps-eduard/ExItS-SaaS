import { en } from "./en";



export const filPH: Record<keyof typeof en, string> = {
  ...en,
  "accessDenied.antiforgery": "Hindi ma-verify ang aksyong ito. I-reload ang page at subukan muli.",

  "accessDenied.antiforgeryTitle": "Nabigo ang security check",

  "accessDenied.branchNotAccessible": "Hindi accessible Active branch ang branch na iyon para sa account na ito.",

  "accessDenied.openShiftBlocksBranchSwitch":

    "Isara o kanselahin muna ang bukas na cashier shift bago lumipat sa ibang branch.",
  "accessDenied.openShiftTitle": "Open cashier shift",
  "accessDenied.openShiftGoToShifts": "Go to shifts",

  "accessDenied.branchTitle": "Hindi available ang branch",

  "accessDenied.detail": "Wala kang access sa Pinoy Business POS para sa negosyong ito.",

  "accessDenied.generic": "Hindi mabuksan ang workspace na ito. Subukan ulit o mag-sign in muli.",

  "accessDenied.profileRequired": "Kailangan ng Organization account profile ang organization workspace.",

  "accessDenied.serviceTitle": "Pansamantalang hindi available",

  "accessDenied.serviceUnavailable": "Hindi matapos buksan ng Pinoy Business POS ang workspace na ito. Subukan ulit sandali.",

  "accessDenied.sessionExpired": "Nag-expire ang session mo. Mag-sign in ulit.",

  "accessDenied.sessionTitle": "Nag-expire ang session",

  "accessDenied.staffOrgLock": "Naka-lock ang staff account na ito sa home organization nito. Mag-sign in gamit ang ibang account para sa ibang organization.",

  "accessDenied.title": "Tinanggihan ang product access",

  "account.menu": "Account menu",
  "account.personalAccount": "Personal account",
  "account.myProfile": "My profile",
  "account.settings": "Account settings",

  "account.role.admin": "Admin",

  "account.role.cashier": "Cashier",

  "account.role.manager": "Manager",

  "account.role.owner": "Owner",

  "account.signedIn": "Naka-sign in",

  "account.switchToPersonal": "Switch to Personal",

  "account.switchingPersonal": "Switching?",

  "accountClass.deniedDetail": "Mag-sign in gamit ang tamang Personal o Organization staff account. Ang person-link ay hindi nagbabahagi ng session o permiso.",

  "accountClass.deniedLede": "Ang screen na ito ay para sa ibang account class.",

  "accountClass.deniedTitle": "Hindi pinapayagan ang account type",

  "accountClass.switchingLabel": "Switching account?",

  "app.name": "Pinoy Business POS",

  "app.skipToContent": "Laktawan papunta sa nilalaman",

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

  "auth.googleSignInFailed": "Hindi natapos ang pag-sign in sa Google. Subukan muli.",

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

  "auth.usernameHintHide": "Itago ang tulong sa sign-in username",

  "auth.usernameHintShow": "Ipakita ang tulong sa sign-in username",

  "branches.additionalPerKm": "Karagdagang bayad kada km",

  "branches.addressLine1": "Address line 1",

  "branches.addressLine2": "Address line 2",

  "branches.addressTitle": "Address",

  "branches.backList": "Back to Branches & Warehouses",

  "branches.backOrg": "Bumalik sa organisasyon",

  "branches.baseFee": "Batayang bayad sa delivery",

  "branches.cancel": "Kanselahin",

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

  "branches.city": "Lungsod",

  "branches.configure": "I-configure",

  "branches.contactPhone": "Contact phone",

  "branches.coordsPairRequired": "Ilagay ang parehong latitude at longitude, o tanggalin ang dalawa.",

  "branches.countryCode": "Country code",

  "branches.day.friday": "Biyernes",

  "branches.day.monday": "Lunes",

  "branches.day.saturday": "Sabado",

  "branches.day.sunday": "Linggo",

  "branches.day.thursday": "Huwebes",

  "branches.day.tuesday": "Martes",

  "branches.day.wednesday": "Miyerkules",

  "branches.deliveryAreas.add": "Magdagdag ng area",

  "branches.deliveryAreas.addFailed": "Hindi maidagdag ang delivery area.",

  "branches.deliveryAreas.added": "Naidagdag ang delivery area.",

  "branches.deliveryAreas.city": "Lungsod / munisipyo",

  "branches.deliveryAreas.cityRequired": "Kailangan ang lungsod o munisipyo.",

  "branches.deliveryAreas.region": "Rehiyon",

  "branches.deliveryAreas.regionSelect": "Rehiyon",

  "branches.deliveryAreas.regionPlaceholder": "Pumili ng rehiyon",

  "branches.deliveryAreas.regionSearchPlaceholder": "Maghanap ng rehiyonÃ¢â‚¬Â¦",

  "branches.deliveryAreas.regionSelected": "Napiling rehiyon",

  "branches.deliveryAreas.changeRegion": "Palitan",

  "branches.deliveryAreas.noRegionMatch": "Walang tumutugmang rehiyon",

  "branches.deliveryAreas.regionsLoading": "Nilo-load ang mga rehiyonÃ¢â‚¬Â¦",

  "branches.deliveryAreas.regionsFailed": "Hindi ma-load ang mga rehiyon.",

  "branches.deliveryAreas.pickRegionFirst": "Pumili muna ng rehiyon para pumili ng mga lungsod.",

  "branches.deliveryAreas.citiesInRegion": "Mga lungsod at munisipyo",

  "branches.deliveryAreas.citySelect": "Lungsod / munisipyo",

  "branches.deliveryAreas.cityPlaceholder": "Pumili ng lungsod o munisipyo",

  "branches.deliveryAreas.citiesLoading": "Nilo-load ang mga lungsodÃ¢â‚¬Â¦",

  "branches.deliveryAreas.citiesFailed": "Hindi ma-load ang mga lungsod.",

  "branches.deliveryAreas.noCitiesInRegion": "Walang lungsod sa rehiyong ito.",

  "branches.deliveryAreas.remove": "Alisin ang delivery area",

  "branches.deliveryAreas.removeFailed": "Hindi maalis ang delivery area.",

  "branches.deliveryAreas.removed": "Inalis ang delivery area.",

  "branches.deliveryAreasEmpty": "Wala pang delivery areas.",

  "branches.deliveryAreasLede": "Pumili muna ng rehiyon, pagkatapos ay piliin ang mga lungsod o munisipyo kung saan magde-deliver ang branch na ito.",

  "branches.deliveryAreasTitle": "Mga delivery area",

  "branches.deliveryAreas.country": "Bansa",

  "branches.deliveryAreas.philippines": "Pilipinas (PH)",

  "branches.deliveryAreas.search": "Maghanap ng lungsod o munisipyo",

  "branches.deliveryAreas.searchPlaceholder": "Maghanap?",

  "branches.deliveryAreas.typeToSearch": "Mag-type ng lungsod o munisipyo",

  "branches.deliveryAreas.searching": "Naghahanap?",

  "branches.deliveryAreas.noMatch": "Walang tumutugmang lungsod o munisipyo",

  "branches.deliveryAreas.searchFailed": "Hindi makahanap ng localities.",

  "branches.deliveryAreas.cityType": "Lungsod",

  "branches.deliveryAreas.municipality": "Munisipyo",

  "branches.deliveryAreas.alreadyAdded": "Naidagdag na",

  "branches.deliveryAreas.selectedTitle": "Mga napiling delivery area",

  "branches.deliveryAreas.needsVerification": "Kailangan i-verify",

  "branches.deliveryAreas.verified": "Verified",

  "branches.deliveryAreas.replace": "Palitan",

  "branches.deliveryAreas.replaceHint": "Pumili ng rehiyon, pagkatapos ay pumili ng opisyal na lungsod o munisipyo para palitan ang hindi pa na-verify na area.",

  "branches.deliveryDisabled": "Delivery: Naka-disable",

  "branches.deliveryEnabled": "Delivery: Naka-enable",

  "branches.deliveryNotReady": "Delivery: Hindi pa handa",

  "branches.deliveryPolicyTitle": "Patakaran sa delivery",

  "branches.denied": "Mga organization owner at administrator lang ang makakapamahala sa branch fulfillment.",

  "branches.detailsTitle": "Detalye ng branch",

  "branches.disableDelivery": "I-disable ang delivery",

  "branches.editLede": "Lokasyon ng fulfillment, oras ng operasyon, at kahandaan sa pickup/delivery.",

  "branches.editTitle": "Mga setting ng branch",

  "branches.emptyDetail": "Gumawa muna ng branch sa Platform bago i-configure ang fulfillment dito.",

  "branches.emptyTitle": "Walang branch",

  "branches.enableDelivery": "I-enable ang delivery",

  "branches.enableOrdering": "I-enable ang online orders",

  "branches.enablePickup": "I-enable ang pickup",


  "branches.freeThreshold": "Threshold para sa libreng delivery",

  "branches.fulfillmentFailed": "Hindi ma-update ang fulfillment settings.",

  "branches.fulfillmentTitle": "Pickup at delivery",

  "branches.gps.denied": "Tinanggihan ang permiso sa lokasyon.",

  "branches.gps.timeout": "Nag-timeout ang request sa lokasyon.",

  "branches.gps.unavailable": "Hindi makuha ang kasalukuyang lokasyon.",

  "branches.gps.unsupported": "Hindi sinusuportahan ng browser na ito ang lokasyon.",

  "branches.gpsAssist": "Gamitin ang kasalukuyang lokasyon",

  "branches.gpsWorking": "Kinukuha ang lokasyon?",

  "branches.hours24": "Bukas nang 24 oras",

  "branches.hoursClosed": "Sarado",

  "branches.hoursConfigured": "Naka-configure na ang oras.",

  "branches.hoursEnd": "Sasara",

  "branches.hoursNotConfigured": "Hindi pa naka-configure ang oras.",

  "branches.hoursOpen": "Bukas",

  "branches.hoursStart": "Bubukas",

  "branches.hoursSameAllDaysTitle": "Same hours for every day",

  "branches.hoursSameAllDaysLede":
    "Set opens and closes once, then apply to all days Ã¢â‚¬â€ or mark every day open 24 hours.",

  "branches.hoursApplyAll": "Apply to all days",

  "branches.hoursApplyFromDay": "Apply to all days",

  "branches.hoursAllDayEveryDay": "Open 24 hours every day",

  "branches.hoursClosedEveryDay": "Closed every day",

  "branches.mapUnavailable": "Hindi available ang mapa ngayon. Gamitin ang kasalukuyang lokasyon o maglagay ng coordinates nang manu-mano.",

  "branches.mapChooseOnMap": "Pumili sa mapa",

  "branches.mapChangeOnMap": "Bagago sa mapa",

  "branches.mapSelectedLocation": "Napiling lokasyon",

  "branches.mapNoSelection": "Wala pang napiling lokasyon.",

  "branches.mapAdvancedCoordinates": "Advanced na coordinates",

  "branches.mapPickerTitle": "Pumili ng lokasyon ng branch",

  "branches.mapPickerHint": "I-tap ang mapa o i-drag ang pin para itakda ang lokasyon ng branch.",

  "branches.mapUseThisLocation": "Gamitin ang lokasyong ito",

  "branches.saveDetails": "I-save ang detalye",

  "branches.saveHours": "I-save ang oras",

  "branches.saveLocation": "I-save ang lokasyon",

  "branches.savePolicy": "I-save ang polisiya",

  "branches.savedDetails": "Na-save ang detalye ng branch.",

  "branches.savedHours": "Na-save ang operating hours.",

  "branches.savedLocation": "Na-save ang lokasyon.",

  "branches.savedPolicy": "Na-save ang delivery policy.",

  "branches.hoursTitle": "Oras ng operasyon",

  "branches.includedKm": "Kasamang distansya (km)",

  "branches.invalidLatitude": "Ang latitude ay dapat nasa pagitan ng -90 at 90 (WGS84).",

  "branches.invalidLongitude": "Ang longitude ay dapat nasa pagitan ng -180 at 180 (WGS84).",

  "branches.latitude": "Latitude",

  "branches.listLede": "I-configure ang address, coordinates sa mapa, oras, at pickup o delivery para sa bawat branch.",

  "branches.listTitle": "Fulfillment ng branch",
  "branches.offerDeliveryTitle": "Organization Delivery",
  "branches.offerDeliveryLede": "Offer Delivery to buyers organization-wide. Branch delivery setup is preserved when this is off.",
  "branches.offerDelivery": "Offer Delivery",
  "branches.offerDeliveryOnHint": "Allow connected business customers to choose Delivery from delivery-ready branches.",
  "branches.offerDeliveryOffHint": "Delivery is paused for connected buyers. Branch delivery setup is preserved.",
  "branches.offerDeliveryFailed": "Could not update Offer Delivery.",

  "branches.loadError": "Hindi ma-load ang mga branch.",

  "branches.longitude": "Longitude",

  "branches.mapFallback": "Hindi available ang mapa ngayon. Gamitin ang kasalukuyang lokasyon o maglagay ng coordinates nang manu-mano.",

  "branches.mapHint": "Itakda ang eksaktong lokasyon kung saan magmumula ang delivery.",

  "branches.mapProviderReady": "Naka-configure ang map provider sa build na ito.",

  "branches.mapTitle": "Lokasyon ng delivery",

  "branches.maximumKm": "Maximum na distansya ng delivery (km)",

  "branches.minimumOrder": "Minimum na order",

  "branches.missing.branchActive": "Aktibong branch",

  "branches.missing.branchAddress": "Kumpletong address ng branch",

  "branches.missing.deliveryArea": "Delivery service area",

  "branches.missing.deliveryEntitlement": "Entitlement sa delivery",

  "branches.missing.deliveryPolicy": "Patakaran sa delivery",

  "branches.missing.mapLocation": "Coordinates sa mapa",

  "branches.missing.orderingEntitlement": "Entitlement sa customer ordering",

  "branches.missing.storeContact": "Contact phone ng tindahan",

  "branches.missing.storeHours": "Oras ng tindahan",

  "branches.missing.timezone": "Time zone",

  "branches.missing.unknown": "Karagdagang requirement",

  "branches.missingNone": "Kumpleto na ang setup requirements.",

  "branches.configuredButMethodsOff":
    "Configuration complete. Enable Pickup or Delivery to activate PO fulfillment.",

  "branches.missingTitle": "Kulang na configuration",

  "branches.name": "Pangalan",

  "branches.type": "Uri ng branch",

  "branches.type.retail": "Retail (benta)",

  "branches.type.warehouse": "Bodega",

  "branches.type.retailHelp": "Lokasyon para sa pagbebenta at imbentaryo.",

  "branches.type.warehouseHelp": "Imbentaryo, pagbili, at transfer lang ? walang retail sales.",

  "branches.type.warehouseLocked": "Warehouse branches require Pro or Pro+. Upgrade your plan to enable this option.",

  "branches.nameRequired": "Kailangan ang pangalan ng branch.",

  "branches.notFound": "Hindi nahanap ang branch na iyon sa organisasyong ito.",

  "branches.openGoogleMaps": "Buksan sa Google Maps",

  "branches.openOsm": "Buksan sa OpenStreetMap",

  "branches.orderingDisabled": "Online orders: Naka-disable",

  "branches.orderingEnabled": "Online orders: Naka-enable",

  "branches.orderingNotReady": "Online orders: Hindi pa handa",

  "branches.orderingPaused": "Online orders: Naka-pause",

  "branches.pauseOrders": "I-pause ang online orders",

  "branches.pickupDisabled": "Pickup: Naka-disable",

  "branches.pickupEnabled": "Pickup: Naka-enable",

  "branches.pickupNotReady": "Pickup: Hindi pa handa",

  "branches.postalCode": "Postal code",

  "branches.progress.of": "{complete} sa {total} kumpleto",

  "branches.readinessTitle": "Kahandaan sa fulfillment",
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
  "branches.poFulfillment.deliveryConfiguredReady": "Configured: Ready",
  "branches.poFulfillment.deliveryEffectiveDisabledGlobally":
    "Effective: Disabled globally (Offer Delivery is off)",

  "branches.poFulfillment.configure": "Configure fulfillment",

  "branches.poFulfillment.openDetails": "Branch details",

  "branches.poFulfillment.summaryTitle": "Supplier readiness",

  "branches.poFulfillment.summary.fulfillment": "Fulfillment",

  "branches.poFulfillment.summary.catalog": "Catalog",

  "branches.poFulfillment.summary.payments": "Payments",

  "branches.poFulfillment.summary.contact": "Contact",

  "branches.poFulfillment.viewSupplierReadiness": "View supplier readiness",


  "branches.reason.branchAddressIncomplete": "Hindi kumpleto ang address ng branch",

  "branches.reason.branchInactive": "Hindi aktibo ang branch",

  "branches.reason.customerOrderingDisabled": "Naka-disable ang customer ordering",

  "branches.reason.deliveryAreaMissing": "Walang delivery service area",

  "branches.reason.deliveryDisabled": "Naka-disable ang delivery",

  "branches.reason.deliveryEntitlementMissing": "Walang delivery entitlement",

  "branches.reason.deliveryPolicyIncomplete": "Hindi kumpleto ang patakaran sa delivery",

  "branches.reason.deliveryPolicyMissing": "Walang patakaran sa delivery",

  "branches.reason.mapLocationMissing": "Walang lokasyon sa mapa",

  "branches.reason.onlineOrdersPaused": "Naka-pause ang online orders",

  "branches.reason.orderingEntitlementMissing": "Walang ordering entitlement",

  "branches.reason.pickupDisabled": "Naka-disable ang pickup",

  "branches.reason.storeClosed": "Sarado ang tindahan ngayon",

  "branches.reason.storeContactMissing": "Walang contact ng tindahan",

  "branches.reason.storeHoursInvalid": "Hindi wasto ang oras ng tindahan",

  "branches.reason.storeHoursMissing": "Walang oras ng tindahan",

  "branches.reason.timezoneMissing": "Walang time zone",

  "branches.reason.unknown": "Karagdagang dahilan sa kahandaan",

  "branches.region": "Rehiyon",

  "branches.resumeOrders": "Ipagpatuloy ang online orders",

  "branches.save": "I-save",

  "branches.saveActions": "Mga aksyon sa pag-save",

  "branches.saveFailed": "Hindi ma-save ang settings ng branch.",

  "branches.saved": "Na-save ang branch fulfillment settings.",

  "branches.saving": "Sinese-save?",

  "branches.setupGapsLede": "Punan ang mga ito sa ibaba, tapos i-save bago i-enable ang pickup o delivery.",

  "branches.setupGapsTitle": "Para makumpleto ang setup",

  "branches.setupTabsLabel": "Mga seksyon ng branch setup",

  "branches.status.disabled": "Naka-disable",

  "branches.status.enabled": "Naka-enable",

  "branches.status.notReady": "Hindi pa handa",

  "branches.status.paused": "Naka-pause",

  "branches.tab.areas": "Delivery areas",

  "branches.setup.title": "Setup ng branch",

  "branches.setup.description": "Suriin ang bawat bahagi bago maging live ang branch na ito.",

  "branches.setup.backToBranch": "Bumalik sa branch",

  "branches.setup.overall": "Kabuuang kahandaan",

  "branches.setup.overallStatus.NotStarted": "Hindi pa nagsisimula",

  "branches.setup.overallStatus.NeedsAttention": "Kailangan ng pansin",

  "branches.setup.overallStatus.Ready": "Handa na",

  "branches.setup.section.Details": "Detalye ng branch",

  "branches.setup.section.Staff": "Access ng staff",

  "branches.setup.section.Products": "Mga produkto",

  "branches.setup.section.Pricing": "Presyo",

  "branches.setup.section.Inventory": "Simulang inventory",

  "branches.setup.section.Parties": "Mga customer at supplier",

  "branches.setup.section.Fulfillment": "Fulfillment",

  "branches.setup.section.Device": "Mga device",

  "branches.setup.sectionStatus.Complete": "Kumpleto",

  "branches.setup.sectionStatus.NeedsAttention": "Kailangan ng pansin",

  "branches.setup.sectionStatus.Optional": "Opsyonal",

  "branches.setup.sectionStatus.NotApplicable": "Hindi applicable",

  "branches.setup.openSection": "Buksan",

  "branches.setup.markVisited": "Markahan bilang nabisita",

  "branches.setup.loadError": "Hindi ma-load ang kahandaan ng branch setup.",

  "branches.setup.workspaceBranchHint": "Palitan ang workspace branch para tumugma sa setup page na ito para sa operational actions.",

  "branches.tab.details": "Detalye ng branch",

  "branches.tab.hours": "Oras ng operasyon",

  "branches.tab.location": "Lokasyon ng delivery",

  "branches.tab.overview": "Overview",

  "branches.tab.policy": "Patakaran sa delivery",

  "branches.timeZone": "Time zone",

  "branches.toggle.completeSetupFirst": "Kumpletuhin muna ang setup",

  "branches.toggle.deliveryNotInPlan": "Hindi kasama ang delivery sa iyong plan",

  "cashHandling.add": "Idagdag",

  "cashHandling.addDenomination": "Magdagdag ng denomination",

  "cashHandling.addDenominationPlaceholder": "Halaga",

  "cashHandling.closingTitle": "Closing shift",

  "cashHandling.denied": "Wala kang permiso na baguhin ang cash handling settings.",

  "cashHandling.denominationsHelp": "Magagamit ng cashiers ang mga ito bilang counting helper. Hindi sila makakagawa ng ibang denomination.",

  "cashHandling.denominationsTitle": "Cash denominations na ipinapakita sa cashiers",

  "cashHandling.emptyDenoms": "Walang naka-configure na cash denominations",

  "cashHandling.emptyDenomsDetail": "Pwede pa ring i-enter nang manual ang total cash amount kapag nag-o-open o nag-c-close ng shift.",

  "cashHandling.invalidDenomination": "Maglagay ng valid na amount na higit sa zero.",

  "cashHandling.lede": "Piliin kung kailan dapat magbilang ng cash ang cashier, at kung anong denominations ang lalabas bilang helper.",

  "cashHandling.loadError": "Hindi ma-load ang cash handling settings.",

  "cashHandling.openingTitle": "Opening shift",

  "cashHandling.policyTitle": "Shift cash count",

  "cashHandling.remove": "Alisin ang {amount} denomination",

  "cashHandling.requireClosing": "I-require ang cash count kapag nag-c-close ng shift",

  "cashHandling.requireClosingHelp": "Kailangang maglagay ng closing cash ang cashier bago ma-close ang shift.",

  "cashHandling.requireOpening": "I-require ang cash count kapag nag-o-open ng shift",

  "cashHandling.requireOpeningHelp": "Kailangang maglagay ng opening cash ang cashier bago magsimula ang shift.",

  "cashHandling.resetDefaults": "I-reset sa default",

  "cashHandling.resetSaved": "Na-reset ang cash denominations sa default.",

  "cashHandling.save": "I-save ang changes",

  "cashHandling.saveError": "Hindi ma-save ang cash handling settings.",

  "cashHandling.saved": "Na-save ang cash handling settings.",

  "cashHandling.snapshotHint": "Mag-aapply ang changes sa susunod na shift. Ang kasalukuyang open shift ay mananatili sa policy nang ito ay nagsimula.",

  "cashHandling.title": "Cash handling",

  "catalog.addBrand": "Magdagdag ng brand",

  "catalog.addCategory": "Magdagdag ng category",

  "catalog.addPurchaseUnit": "Magdagdag ng purchase package",

  "catalog.addSellUnit": "Magdagdag ng sell package",

  "catalog.addingBrand": "Nagdadagdag?",

  "catalog.addingCategory": "Nagdadagdag?",

  "catalog.allBrands": "Lahat ng brands",

  "catalog.allCategories": "Lahat ng categories",

  "catalog.allowsCustomQuantity": "Payagan ang measured quantity",

  "catalog.allowsCustomQuantityHint":

    "Para sa pagbebenta ng sukat na halaga tulad ng 0.5 kg o 250 g.",

  "catalog.back": "Bumalik sa products",

  "catalog.barcode": "Barcode",

  "catalog.baseSellingPrice": "Base selling price",

  "catalog.baseSellingPriceHint":

    "Default na presyo para sa base unit. Maa-override ito ng package-specific prices kapag naka-set.",

  "catalog.baseUnit": "Base unit of measure",

  "catalog.brand": "Brand",

  "catalog.brandAlreadyExists": "May brand na.",

  "catalog.categoryAlreadyExists": "May category na.",

  "catalog.brandOptional": "Opsyonal ang brand.",

  "catalog.brandStatusFilter": "Status ng brand",

  "catalog.brandsLede": "I-organize ang products ayon sa brand.",

  "catalog.brandsTitle": "Mga brand",

  "catalog.businessTemplate": "Business template",

  "catalog.byWeightRequiresKg": "Kailangan ng Kilogram ang by weight.",

  "catalog.canBeSold": "Pwede ibenta",

  "catalog.businessUsage.question": "Paano gagamitin ng business ang product na ito?",
  "catalog.capability.question": "Paggamit / kakayahan ng produkto",
  "catalog.capability.canBeSold": "Maaaring ibenta",
  "catalog.capability.canBeSoldHint": "Lilitaw sa Sell floor kapag offered sa branch.",
  "catalog.capability.canBeIngredient": "Maaaring gamitin bilang production ingredient",
  "catalog.capability.canBeIngredientHint": "Eligible bilang materyal sa Production setups.",
  "catalog.capability.isProduced": "Produced / manufactured product",
  "catalog.capability.isProducedHint": "Ginawa o inihanda ng business (production output).",
  "production.setups.ingredients": "Mga ingredient / materyal",
  "production.setups.outputTabProduced": "Mga produced item",
  "production.setups.outputTabAll": "Lahat ng eligible",

  "catalog.businessUsage.resale": "Para ibenta",

  "catalog.businessUsage.resaleHint": "Binibili at ibinebenta ang parehong product sa customer.",

  "catalog.businessUsage.ingredient": "Materyal / ingredient",

  "catalog.businessUsage.ingredientHint": "Ginagamit para gumawa o maghanda ng ibang product.",

  "catalog.businessUsage.internalUse": "Internal use",

  "catalog.businessUsage.internalUseHint": "Ginagamit ng business, hindi ibinebenta sa customer.",

  "catalog.businessUsage.producedItem": "Ginawang produkto",

  "catalog.businessUsage.producedItemHint": "Ginawa o inihanda ng inyong business.",

  "catalog.businessUsage.label": "Gamit sa business",

  "catalog.businessUsage.leaveSellFloor": "Hindi na lalabas ang product na ito sa Sell screen.",

  "catalog.businessUsage.chooseRequired": "Piliin kung paano gagamitin ng business ang product.",

  "catalog.businessUsage.filterAll": "Lahat",

  "catalog.businessUsage.filterResale": "Para ibenta",

  "catalog.businessUsage.filterIngredient": "Mga ingredient",

  "catalog.businessUsage.filterInternal": "Internal use",

  "catalog.businessUsage.filterProduced": "Ginawa",

  "catalog.cancelRename": "Kanselahin",

  "catalog.categoriesLede": "I-organize ang products sa categories. Ang inactive categories ay nananatili sa history pero hindi maaaring i-assign sa bagong products.",

  "catalog.categoriesTitle": "Mga kategorya ng produkto",

  "catalog.category": "Category",

  "catalog.categoryStatusFilter": "Status ng kategorya",

  "catalog.configurePackages": "Gumamit ng iba't ibang purchase o selling packages",

  "catalog.conflict": "Binago ang product sa ibang lugar. I-reload at subukan ulit.",

  "catalog.deactivate": "I-deactivate",

  "catalog.description": "Description",

  "catalog.duplicate.title": "May produkto nang ganito",

  "catalog.duplicate.useExisting": "Gamitin ang existing product",

  "catalog.duplicate.hiddenForeign":

    "May produkto nang may ganitong pangalan sa inyong organization. Hindi maaaring gumawa ng duplicate. Hilingin sa organization administrator na suriin ito.",

  "catalog.duplicate.inactive": "May produkto nang ganito pero inactive.",

  "catalog.duplicate.notOffered":

    "Nasa organization na ang produktong ito pero hindi pa ino-offer sa branch na ito.",

  "catalog.duplicate.organizationProduct": "Organization product",

  "catalog.duplicate.branchProduct": "Branch product",

  "catalog.editProduct": "I-edit ang produkto",

  "catalog.emptyBrands": "Walang nahanap na brands",

  "catalog.emptyBrandsDetail": "Magdagdag ng brand, pagkatapos i-assign sa products.",

  "catalog.emptyCategories": "Wala pang categories",

  "catalog.emptyCategoriesDetail": "Magdagdag ng category, pagkatapos i-assign sa products.",

  "catalog.emptyProducts": "Wala pang products",

  "catalog.emptyProductsDetail": "Gumawa ng produkto para makapagsimulang magbenta.",

  "catalog.expirationWarningDays": "Near-expiry warning (araw)",

  "catalog.expirationBehaviorHint":

    "Nanatiling mabebenta ang near-expiry stock. Hindi mabebenta ang expired stock. Earliest-expiring stock ang unang gagamitin (FEFO).",

  "catalog.expirationManagedInSettings":

    "I-manage ang expiration tracking at near-expiry warning mula sa Inventory expiration settings.",

  "catalog.expirationReceivingHint":

    "Ilalagay ang expiry dates kapag natanggap ang stock. Maaaring magkaiba ang expiry date bawat stock lot.",

  "catalog.globalCatalog": "Pandaigdigang katalogo",

  "catalog.image": "Product image",

  "catalog.invalidPrice": "Maglagay ng valid na non-negative price.",

  "catalog.governance.scopeFilter": "Scope",

  "catalog.governance.scopeAll": "All",

  "catalog.governance.scopeOrganization": "Organization products",

  "catalog.governance.scopeBranch": "Branch products",

  "catalog.governance.organizationProduct": "Organization product",

  "catalog.governance.branchProduct": "Branch product",

  "catalog.governance.branchProductThisBranch": "Branch product ? this branch",

  "catalog.governance.branchProductOrigin": "Branch product ? {branch}",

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

  "catalog.branchPricing.saving": "Saving?",

  "catalog.branchPricing.remove": "Remove override",

  "catalog.branchPricing.removing": "Removing?",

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

  "catalog.multiplierToBase": "Multiplier to base",

  "catalog.name": "Pangalan",

  "catalog.col.price": "Presyo",

  "catalog.col.stock": "Stock",

  "catalog.col.scope": "Saklaw",
  "catalog.col.actions": "Mga aksyon",

  "catalog.newBrandPlaceholder": "Pangalan ng brand",

  "catalog.newCategoryPlaceholder": "Pangalan ng bagong category",

  "catalog.newProduct": "Bagong produkto",

  "catalog.nextPage": "Next",

  "catalog.noBrand": "Walang brand",

  "catalog.noCategory": "Walang category",

  "catalog.openCatalog": "Catalog",

  "catalog.packagesLede":

    "Halimbawa: Bumili ng case of 24, magbenta ng piece. Parehong inventory ang lahat ng packages.",

  "catalog.pageLabel": "Page {page} of {totalPages}",

  "catalog.prevPage": "Previous",

  "catalog.productFormLede": "Dapat unique ang SKU at barcode sa organization kapag naka-set.",

  "catalog.productsLede": "I-manage ang catalog products para sa organization na ito.",

  "catalog.productsTitle": "Mga produkto",

  "catalog.reactivate": "I-reactivate",

  "catalog.removeUnit": "Alisin",

  "catalog.rename": "I-rename",

  "catalog.renameBrandPrompt": "Pangalan ng brand",

  "catalog.renamePrompt": "Pangalan ng category",

  "catalog.save": "I-save",

  "catalog.saveRename": "I-save",
  "catalog.resetRename": "I-reset",

  "catalog.saved": "Na-save",

  "catalog.saving": "Sinese-save?",

  "catalog.searchBrands": "Maghanap ng brands",

  "catalog.searchCategories": "Maghanap ng categories",

  "catalog.searchProducts": "Maghanap ng products",

  "catalog.sectionBasics": "Pangunahing impormasyon",

  "catalog.sectionBrand": "Brand",

  "catalog.sectionBrandQuickAdd": "Mabilis na magdagdag ng brand",

  "catalog.sectionCategoryQuickAdd": "Mabilis na magdagdag ng kategorya",

  "catalog.sectionExpiration": "Expiration",

  "catalog.sectionInventory": "Inventory",

  "catalog.trackStockQuantity": "Track stock quantity",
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

  "catalog.sectionImage": "Larawan",

  "catalog.sectionPackages": "Mga package",

  "catalog.sectionPricing": "Presyo at pagbebenta",

  "catalog.selectBrand": "Pumili ng brand",

  "catalog.sellingMode": "Paraan ng pagbenta",

  "catalog.sellingModeByWeight": "By weight (per kilogram)",

  "catalog.sellingModePerItem": "Per item / package",

  "catalog.sku": "SKU",

  "catalog.statusActive": "Active",

  "catalog.statusAll": "All",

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

  "catalog.statusInactive": "Inactive",

  "catalog.tracksExpiration": "I-track ang expiration",

  "catalog.tracksExpirationHint":

    "I-on para i-track ang expiry bawat stock lot. Huwag maglagay ng expiry date sa product mismo.",

  "catalog.unitDisplayName": "Pangalan ng package",

  "catalog.unitSellingPrice": "Sell unit price",

  "catalog.unitShortLabel": "Short label",

  "catalog.unitValidationBlankRow":

    "Kumpletuhin o alisin ang blank package rows bago mag-save.",

  "catalog.unitValidationMultiplier": "Ang multiplier to base ay dapat mas malaki sa zero.",

  "catalog.unitValidationNameLabel":

    "Kailangan ng bawat package ng package name at short label.",

  "catalog.unitValidationSellPrice":

    "Kailangan ng bawat sell package ng selling price na mas malaki sa zero.",

  "catalogGlobal.allCategories": "Lahat ng kategorya",

  "catalogGlobal.category": "Kategorya",

  "catalogGlobal.categoryFilter": "Filter ng kategorya",

  "catalogGlobal.empty": "Walang nakitang products",

  "catalogGlobal.emptyDetail": "Subukan ang ibang search o kategorya.",

  "catalogGlobal.importSelected": "I-import ang napili",

  "catalogGlobal.lede": "Maghanap ng published global products at mag-import ng bago sa lokal na catalog.",

  "catalogGlobal.nothingToImport": "Pumili ng kahit isang product na hindi pa nadadagdag.",

  "catalogGlobal.search": "Maghanap sa global products",

  "catalogGlobal.select": "Piliin",

  "catalogGlobal.selectedCount": "{count} ang napili",

  "catalogGlobal.title": "Pandaigdigang katalogo",

  "catalogImport.alreadyAdded": "Nadagdag na",

  "catalogImport.back": "Bumalik",

  "catalogImport.backToProducts": "Bumalik sa products",

  "catalogImport.confirmCheckbox": "Naiintindihan kong i-iimport ang mga ito bilang lokal na catalog items.",

  "catalogImport.confirmDuplicates": "Nilalaktawan ang products na nasa catalog mo na.",

  "catalogImport.confirmOpeningStock": "Pagkatapos mag-import, gamitin ang Inventory para sa opening stock.",

  "catalogImport.confirmPricesEditable": "Ang selling prices ay magiging editable na lokal na starting values.",

  "catalogImport.confirmStockZero": "Initial stock ay 0. Gamitin ang inventory flow para sa opening stock.",

  "catalogImport.confirmTitle": "Bago mag-import",

  "catalogImport.continueConfirm": "Magpatuloy",

  "catalogImport.emptyPreview": "Walang produkto sa batch na ito",

  "catalogImport.emptyPreviewDetail": "Subukan ang ibang paghahanap o pumili ng ibang template.",

  "catalogImport.emptyTemplates": "Walang nakitang templates",

  "catalogImport.emptyTemplatesDetail": "Subukan ang ibang search o i-refresh.",

  "catalogImport.failed": "Nabigo",

  "catalogImport.firstBatchCount": "Unang batch",

  "catalogImport.goToProducts": "Pumunta sa Products",

  "catalogImport.imported": "Na-import",

  "catalogImport.lede": "Pumili ng naka-publish na template, i-preview ang produkto, tapos i-import bilang lokal na POS products.",

  "catalogImport.localOwnership": "Ang na-import na products ay magiging editable na lokal na POS products ng organization na ito.",

  "catalogImport.previewBatchCount": "{count} produkto sa batch na ito",

  "catalogImport.processed": "Naproseso",

  "catalogImport.progressBackground": "Maaaring magpatuloy ang job sa background. I-refresh para sa bagong bilang.",

  "catalogImport.progressDone": "Tapos na ang import.",

  "catalogImport.progressLede": "Sundan ang import job mula sa server.",

  "catalogImport.progressTitle": "Progreso ng import",

  "catalogImport.refresh": "I-refresh",

  "catalogImport.reviewLocal": "Suriin ang lokal na products",

  "catalogImport.searchPreview": "Maghanap sa preview",

  "catalogImport.searchTemplates": "Maghanap ng templates",

  "catalogImport.select": "Piliin",

  "catalogImport.skipped": "Nilaktawan",

  "catalogImport.startImport": "Simulan ang import",

  "catalogImport.starting": "Nagsisimula...",

  "catalogImport.statusComplete": "Na-import na",

  "catalogImport.statusFirstDone": "Tapos na ang unang batch",

  "catalogImport.statusNextBatch": "Handa ang susunod na batch (~{count})",

  "catalogImport.statusPartial": "Bahagyang na-import",

  "catalogImport.statusReadyFirst": "Handa sa unang batch",

  "catalogImport.statusUnknown": "Sinasuri ang status ng import...",

  "catalogImport.step.choose": "Pumili",

  "catalogImport.step.confirm": "Kumpirmahin",

  "catalogImport.step.preview": "I-preview",

  "catalogImport.stepsAria": "Mga hakbang sa import",

  "catalogImport.suggestedPrice": "Iminumungkahing presyo",

  "catalogImport.title": "Mag-import ng business template",

  "catalogImport.unnamedProduct": "Walang pangalang produkto",

  "checkout.addCustomer": "Magdagdag ng customer",

  "checkout.addLinkCustomer": "Magdagdag/mag-link ng customer",

  "checkout.amountToPay": "Halagang Babayaran",

  "checkout.backToCart": "Bumalik sa cart",

  "checkout.blockedDevice": "Hindi registered o hindi authorized ang browser na ito para sa selected branch. I-register muna bago mag-post ng sale.",

  "checkout.blockedGeneric": "Hindi pa handa ang checkout. Ayusin muna ang shift at device readiness.",

  "checkout.errorSecureId":

    "Hindi makagawa ang browser ng secure transaction ID. I-reload ang app o gumamit ng supported browser bago mag-checkout.",

  "checkout.blockedLede": "Naka-block ang checkout hanggang matugunan ang shift at device requirements.",

  "checkout.blockedShift": "Kailangan ng open cashier shift na may register bago ang checkout.",

  "checkout.cashExact": "Exact",

  "checkout.cashLede": "Pumili ng Cash, GCash, o Utang at kumpirmahin ang sale.",

  "checkout.cashReceived": "Cash na natanggap",

  "checkout.change": "Sukli",

  "checkout.changeAdvisory": "Advisory lang ang sukli hanggang ma-record ng server ang sale.",

  "checkout.confirmCash": "Kumpirmahin ang cash sale",

  "checkout.confirmGCash": "Kumpirmahin ang GCash sale",

  "checkout.confirmSale": "Kumpirmahin ang sale",

  "checkout.confirmUtang": "Kumpirmahin ang Utang sale",

  "checkout.confirming": "Nire-record ang sale?",

  "checkout.creditPolicy.afterSale": "After sale",

  "checkout.creditPolicy.available": "Available",

  "checkout.creditPolicy.due": "Due",
  "checkout.creditPolicy.dueWithDate": "Due {date}",

  "checkout.creditPolicy.limit": "Limit",

  "checkout.creditPolicy.loadError": "Hindi ma-load ang credit policy. Subukan ulit.",

  "checkout.creditPolicy.loading": "Nilo-load ang credit policyÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦",

  "checkout.creditPolicy.notApproved":
    "Naka-block ang Utang hanggang Approved ang credit policy ng customer na ito.",
  "checkout.creditPolicy.pendingApproval": "Customer credit is pending approval. Utang cannot be used yet.",
  "checkout.creditPolicy.notConfigured": "Credit is not enabled for this customer.",
  "checkout.creditPolicy.disabled": "Customer credit is currently paused.",

  "checkout.creditPolicy.outstanding": "Outstanding",

  "checkout.creditPolicy.overLimit":
    "Credit limit exceeded. Available credit is {amount}.",

  "checkout.creditPolicy.thisSale": "Sale na ito",

  "checkout.creditPolicy.title": "Customer credit",

  "checkout.customerAlreadyInContacts": "Nasa contacts na si {name}.",

  "checkout.customerClear": "Alisin ang customer",

  "checkout.customerEmpty": "Walang tumugmang active customer.",

  "checkout.customerEmptyBusinesses": "Walang tumugmang business. Subukan ang pangalan o ORG######.",

  "checkout.customerIdleEmpty": "Maghanap sa pangalan o numero para sa walk-in, o i-scan ang ExItS ID.",

  "checkout.utangCustomerIdleEmpty":
    "No checkout customers yet. People and businesses share this directory ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Utang requires an Approved person with available credit.",
  "checkout.directoryCredit.approvedAvailable": "Approved ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ Available {amount}",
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
  "checkout.paymentUtangUnavailable": "Utang Ã¢â‚¬â€ unavailable",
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
  "checkout.directoryCredit.availableEmDash": "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â",


  "checkout.customerIdleEmptyBusinesses":
    "Wala pang business. Ang Active B2B connections at ORG-linked business customers ay lalabas dito.",

  "checkout.customerLoading": "Naglo-load ng customers?",
  "checkout.customerLoadError": "Could not load customers. Try again.",
  "checkout.customerRetry": "Retry",

  "checkout.customerNotLinked": "Hindi naka-link ang customer sa negosyong ito",

  "checkout.customerNotLinkedCancel": "Isara",

  "checkout.customerNotLinkedDenied": "Hindi naka-link ang customer na ito. Hilingin sa manager na magdagdag o mag-link ng customer.",

  "checkout.customerSearchHint": "Maghanap sa pangalan o numero. I-scan ang ExItS ID para sa naka-link na customer.",

  "checkout.customerSearchHintBusinesses":
    "Maghanap sa pangalan ng business o ORG######. Ang Active B2B connections ay para sa Direct Organization sales.",

  "checkout.customerSearchHintPeople": "Maghanap sa pangalan o numero. I-scan ang ExItS ID para sa naka-link na customer.",

  "checkout.customerSection": "Customer",

  "checkout.customerSelected": "Napiling customer",

  "checkout.deniedDetail": "Kailangan ang CreateSale para sa checkout.",

  "checkout.discount": "Diskwento",

  "checkout.discountAdd": "Magdagdag ng diskwento",

  "checkout.discountAppliedCount": "{count} diskwento ang na-apply",

  "checkout.discountApply": "I-apply ang diskwento",

  "checkout.discountCancel": "Kanselahin",

  "checkout.discountEmpty": "Walang idinagdag na diskwento.",

  "checkout.discountLede": "Pinapanatili ng diskwento ang catalog price. Mula sa server quote ang mga halaga.",

  "checkout.discountLine": "Line",

  "checkout.discountMethod": "Paraan",

  "checkout.discountMethodFixed": "Fixed na halaga",

  "checkout.discountMethodPercent": "Porsyento",

  "checkout.discountReason": "Dahilan",

  "checkout.discountReasonRequired": "Kailangan ng dahilan bago mag-apply ng diskwento.",

  "checkout.discountRemove": "Alisin",

  "checkout.discountScope": "Saklaw",

  "checkout.discountScopeLine": "Isang line",

  "checkout.discountScopeSale": "Buong sale",

  "checkout.discountSection": "Commercial na diskwento",

  "checkout.discountValue": "Halaga",

  "checkout.discountValueInvalid": "Maglagay ng valid na diskwento na higit sa zero.",

  "checkout.errorAlreadyVoided": "Na-void na ang sale na ito.",

  "checkout.errorCreditDenied": "Hindi ka makakagawa ng Utang credit sa role na ito.",

  "checkout.errorDeviceRevoked": "Na-revoke ang POS device na ito. Mag-register ulit bago ang checkout.",

  "checkout.errorDeviceUnregistered": "Hindi registered ang browser na ito para sa money posting. I-register, tapos subukan ulit.",

  "checkout.errorDeviceWrongBranch": "Naka-register ang device sa ibang branch. Mag-switch ng branch o mag-register ulit.",

  "checkout.errorDiscountDenied": "Hindi ka maaaring mag-apply ng commercial discount sa role na ito. Humingi sa owner o manager.",

  "checkout.errorGCashReference": "Kulang o hindi valid ang GCash reference.",

  "checkout.errorGeneric": "Hindi na-record ang sale. Subukan ulit.",

  "checkout.errorInsufficientStock": "Kulang ang stock para sa isa o higit pang items.",

  "checkout.errorInsufficientTender": "Dapat hindi bababa sa sale total ang cash na natanggap.",

  "checkout.errorInvalidTender": "Hindi valid ang cash na natanggap.",

  "checkout.errorNoShift": "Walang open cashier shift. Mag-open ng shift, tapos subukan ulit.",

  "checkout.errorOverrideAboveLimit": "Lampas sa pinapayagang limit ang presyong iyon. Magtanong sa owner, o pumili ng presyo sa loob ng 100% ng kasalukuyang presyo.",

  "checkout.errorOverrideDenied": "Hindi mo maaaring palitan ang selling price sa role na ito. Magtanong sa owner o manager.",

  "checkout.errorOverrideInvalid": "Gumamit ng diskwento kung gusto mong gawing libre ang item na ito. Kung hindi, maglagay ng positibong selling price.",

  "checkout.errorOverrideReasonRequired": "Kailangan ng dahilan bago palitan ang presyo.",

  "checkout.errorOverrideStaleBaseline": "Nagbago ang catalog price mula nang ihanda ang pagbabago ng presyo. I-clear at itakda ulit ang presyo.",

  "checkout.errorProductAccess": "Tinanggihan ang product access para sa sale na ito.",

  "checkout.errorProductUnavailable": "May product sa cart na hindi available.",

  "checkout.errorSession": "Nag-expire ang session. Mag-sign in ulit, tapos subukan ang checkout.",

  "checkout.errorUtangCustomer": "Kailangan ng customer ang Utang.",

  "checkout.errorUtangZero": "Dapat higit sa zero ang Utang total.",

  "checkout.errorVoidDenied": "Hindi ka makakapag-void ng sales sa role na ito. Magtanong sa owner o manager.",

  "checkout.errorVoidReason": "Kailangan ng void reason.",

  "checkout.fieldRequired": "Required",

  "checkout.gcashReference": "GCash reference",

  "checkout.gcashReferenceHint": "Operator-confirmed transfer reference. Hindi gateway verification.",

  "checkout.gcashReferenceRequired": "Ilagay ang GCash reference (max 64 characters).",

  "checkout.noPaymentRequired": "Walang kailangang bayaran",

  "checkout.optionalCustomerHint": "Opsyonal ? maglagay ng customer sa Cash o GCash sale.",

  "checkout.optionalCustomerSearch": "Maghanap ng customers (opsyonal)",
  "checkout.customerKindFilter": "Customer type",
  "checkout.customerKindAll": "All",
  "checkout.customerKindPeople": "People",
  "checkout.customerKindBusinesses": "Businesses",
  "checkout.badge.b2b": "B2B",
  "checkout.b2bUtangBlocked":
    "Business credit is approved, but Business Utang checkout is not available yet.",

  "checkout.orderPreview": "Preview ng sale",

  "checkout.paymentCash": "Cash",

  "checkout.paymentGCash": "GCash",

  "checkout.paymentGCashHint": "Ilagay ang reference pagkatapos magbayad",

  "checkout.paymentGCashManual": "GCash / Manual",

  "checkout.paymentMethod": "Paraan ng bayad",

  "checkout.paymentMethodChoose": "Pumili ng paraan ng bayad",

  "checkout.paymentUtang": "Utang",
  "checkout.paymentBankTransfer": "Bank transfer",
  "checkout.paymentCheck": "Check",
  "checkout.paymentManualMaya": "Maya / Manual",
  "checkout.paymentReference": "Payment reference",
  "checkout.paymentReferenceHint": "Optional or required based on store payment settings. Not verified with a provider.",
  "checkout.fieldOptional": "Optional",

  "checkout.personalCustomerHint": "Hanapin ang umiiral na customer na naka-link sa Personal ExItS identity.",

  "checkout.personalCustomerShowHint": "Nakatago hanggang kailangan. Buksan para maghanap sa QR o ExItS ID.",

  "checkout.personalCustomerTitle": "I-scan ang ExItS QR o ilagay ang ExItS ID",

  "checkout.personalResolveFailed": "Hindi ma-resolve ang ExItS ID na iyon.",

  "checkout.priceOverrideNote": "Ang pagbabago ng presyo sa sale na ito ay hiwalay sa commercial discount at Today's Prices.",

  "checkout.quoteError": "Hindi ma-refresh ang quote. Suriin ang diskwento at subukan ulit.",

  "checkout.quoteLoading": "Ina-update ang mga halaga?",

  "checkout.registerDevice": "I-register ang browser na ito",

  "checkout.shiftHint": "Ref#-{shift} Register {register}",

  "checkout.tenderInvalid": "Ilagay ang cash na hindi bababa sa total (hanggang 2 decimal places).",

  "checkout.title": "Checkout",

  "checkout.totalAmount": "Kabuuang Halaga",

  "checkout.utangCustomer": "Customer",

  "checkout.utangCustomerDenied": "Kailangan ng Manager o Owner permission para maghanap ng customers. Magtanong sa manager para sa Utang, o gumamit ng Cash / GCash.",

  "checkout.utangCustomerRequired": "Pumili ng customer para sa Utang.",

  "checkout.utangCustomerSearch": "Maghanap ng customers",

  "checkout.utangDebtHint": "Ang utang na nire-record ay katumbas ng Amount to Pay.",

  "checkout.utangDueDate": "Due date (opsyonal)",

  "checkout.utangDueDateOverride": "Due date override (opsyonal)",

  "checkout.utangDueFromPolicy": "Due mula sa credit policy",

  "checkout.utangZeroBlocked": "Kailangan ng Amount to Pay na higit sa zero para sa Utang.",

  "checkout.walkInCustomer": "Walk-in",

  "commercial.accessUnavailable": "Hindi namin ma-verify ang subscription access mo. Subukan ulit.",

  "commercial.notIncludedInPlan": "Hindi kasama sa kasalukuyang plan mo.",

  "commercial.productUnavailable": "Hindi available ang produktong ito para sa iyong organization.",

  "commercial.subscriptionSuspended": "Suspended ang iyong subscription sa ngayon.",

  "connected.accept": "Tanggapin",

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

  "connected.applyBuyerPrice": "Ilapat ang buyer price",

  "connected.backToBuyer": "Bumalik sa buyer",

  "connected.backToBuyers": "Bumalik sa mga buyer",

  "connected.backToSupplier": "Bumalik sa supplier",

  "connected.backToSuppliers": "Bumalik sa mga supplier",

  "connected.browseProducts": "Tingnan ang naka-share na produkto",

  "connected.bulkAffected": "Na-update ang {count} produkto.",

  "connected.bulkShare": "Ibahagi ang napili",

  "connected.bulkUnshare": "Itigil ang pagbabahagi",
  "connected.bulkSelectedCount": "{count} selected",
  "connected.selectAllPage": "Select all ({count})",
  "connected.deselectAllPage": "Deselect all",
  "connected.bulkSelectHint": "Select products to connect several at once. You can still connect one product with its own buttons.",
  "connected.bulkConfirmMatches": "Confirm matches ({count})",
  "connected.bulkAddAsNew": "Add selected as new ({count})",
  "connected.bulkConfirmResult": "Confirmed {ok} match(es). {failed} failed.",
  "connected.bulkAddAsNewResult": "Added {ok} as new. {failed} failed.",

  "connected.businessQrHint": "ORG###### o teksto ng Business QR",

  "connected.businessQrOrOrgId": "Business QR o organization ID",

  "connected.buyerDetailTitle": "Konektadong buyer",

  "connected.buyerNotFound": "Hindi nahanap ang koneksyon ng buyer",

  "connected.buyerNotFoundHelp": "Baka nadiskonekta na ang koneksyong ito.",

  "connected.buyerPrice": "Presyo para sa buyer",
  "connected.buyerPriceSellingRef": "Selling {price}",
  "connected.discountPercent": "Discount %",
  "connected.discountPercentHelp": "Same % off each selected productÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢s Default PO (B2B discount). Fixed buyer price is only available for one product.",
  "connected.applyDiscountPercent": "Apply discount",
  "connected.discountPercentInvalid": "Enter a discount between 0 and 100.",
  "connected.increasePercent": "Increase %",
  "connected.increasePercentHelp": "Same % up each selected productÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢s Default PO (B2B markup). Fixed buyer price is only available for one product.",
  "connected.applyIncreasePercent": "Apply increase",
  "connected.increasePercentInvalid": "Enter an increase between 0 and 1000.",
  "connected.percentModeLabel": "Percent change type",
  "connected.percentModeDiscount": "Discount",
  "connected.percentModeIncrease": "Increase",
  "connected.buyerPriceInvalid": "Maglagay ng wastong buyer price.",

  "connected.buyersEmpty": "Wala pang konektadong buyer",

  "connected.buyersEmptyHelp": "Tanggapin ang papasok na kahilingan para magsimulang magbahagi.",

  "connected.buyersHelp": "Mga negosyong konektado para bumili sa inyo.",

  "connected.buyersNoMatch": "No matching buyers",

  "connected.buyersNoMatchHelp": "Try another search.",

  "connected.buyersTitle": "Mga konektadong buyer",

  "connected.cancel": "Kanselahin",

  "connected.catalogDenied": "Wala kang permiso na tingnan ang katalogong ito.",

  "connected.catalogEmpty": "Wala pang naka-share na produkto",

  "connected.catalogEmptyHelp": "Hindi pa nagbabahagi ang supplier ng produkto sa inyo.",

  "connected.catalogNoMatch": "Walang tumugmang produkto",

  "connected.catalogNoMatchHelp": "Subukan ang ibang paghahanap.",

  "connected.catalogPermissionRequired": "Kailangan ng purchasing permission para mag-link.",

  "connected.catalogSearch": "Maghanap sa naka-share na produkto",

  "connected.catalogTitle": "Naka-share na katalogo",

  "connected.chooseProduct": "Pumili mula sa iyong produkto",

  "connected.connectedSince": "Connected {when}",

  "connected.createAndLink": "Idagdag sa aking produkto",

  "connected.createAndLinkFailed": "Hindi magawa at ma-link ang produkto.",

  "connected.createAndLinkSucceeded": "Nagawa at na-link ang produkto.",

  "connected.decline": "Tanggihan",

  "connected.enterDetailsInstead": "Maglagay ng local details",

  "connected.exposableNotSharedNote": "Catalog sharing controls which products this customer can order. Inventory quantities are never shared.",

  "connected.filterAll": "Lahat",

  "connected.filterAllCount": "Lahat ({count})",

  "connected.catalogHelp": "Linked = supplier product is already connected to your catalog; safe exact matches may be linked automatically. New product = no credible matching product was found in your catalog ? add it as a new product. Check match = one likely product was found and needs confirmation. Needs attention = conflicting or ambiguous matches need manual resolution.",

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

  "connected.filterAttention": "Bigyang-pansin ({count})",

  "connected.filterNew": "Bago ({count})",

  "connected.filterNotShared": "Hindi naka-share",

  "connected.filterReady": "Handa ({count})",

  "connected.filterReview": "Suriin ({count})",

  "connected.filterShared": "Naka-share",

  "connected.guidRejected": "Ilagay ang Business QR o ID ng organisasyon (ORG######). Hindi tinatanggap ang bare ID lang.",

  "connected.incomingCompact": "Papasok na kahilingan ({count})",

  "connected.incomingHelp": "Suriin ang mga negosyong gustong bumili mula sa inyo.",

  "connected.incomingMessage": "Gusto ni {name} na kumonekta bilang supplier ninyo.",

  "connected.incomingLocation": "Lokasyon: {name}",

  "connected.incomingNoMatch": "No matching requests",

  "connected.incomingNoMatchHelp": "Try another search.",

  "connected.incomingRequests": "Papasok na kahilingan",

  "connected.incomingTitle": "Papasok na kahilingan sa koneksyon",

  "connected.linkExisting": "I-link ang umiiral",

  "connected.linkFailed": "Hindi ma-link ang produkto.",

  "connected.linkSucceeded": "Na-link ang produkto.",

  "connected.linkedEmpty": "Wala pang naka-link na produkto",

  "connected.linkedEmptyHelp": "Tingnan ang katalogo para mag-link.",

  "connected.linkedHelp": "Mga produktong na-link mo na. Ang pag-unlink ay hindi nagbabago ng stock.",

  "connected.linkedNoMatch": "Walang tumugmang naka-link",

  "connected.linkedNoMatchHelp": "Subukan ang ibang paghahanap.",

  "connected.linkedTitle": "Naka-link na produkto",
  "connected.createPurchaseOrder": "Gumawa ng bagong purchase order",

  "connected.loadFailed": "Hindi ma-load ang datos ng connected supplier.",

  "connected.manageSharedHelp": "Ibahagi o itigil ang pagbabahagi, at magtakda ng buyer price. Hindi nito binabago ang stock.",

  "connected.manageSharedProducts": "Pamahalaan ang naka-share na produkto",

  "connected.manageSharedTitle": "Naka-share na produkto",

  "connected.noIncoming": "Walang papasok na kahilingan",

  "connected.noIncomingHelp": "Kapag may humiling na kumonekta, lalabas dito.",

  "connected.noProductsForFilter": "Walang produkto sa filter na ito",

  "connected.noProductsForFilterHelp": "Subukan ang ibang filter o paghahanap.",

  "connected.noSku": "Walang SKU",

  "connected.notCustomerNote": "Ang konektadong buyer ay hindi kapareho ng walk-in na customer.",

  "connected.notNow": "Hindi muna",

  "connected.notShared": "Hindi naka-share",

  "connected.openLinkedProducts": "Buksan ang naka-link na produkto",

  "connected.poPrice": "PO price",

  "connected.priceApplied": "Nailapat ang buyer price sa {count} produkto.",

  "connected.productsSharedCount": "{count} produktong naka-share",

  "connected.qrRequired": "Maglagay ng Business QR o ORG######.",

  "connected.readinessFilters": "Status ng setup",

  "connected.relationshipMissing": "Hindi available ang koneksyon",

  "connected.relationshipMissingHelp": "Hindi aktibong connected business ang supplier na ito.",

  "connected.requestConnection": "Kumonekta sa negosyo",

  "connected.requestFailed": "Hindi maipadala ang kahilingan sa koneksyon.",

  "connected.requestHelp": "I-scan ang Business QR ng supplier, mag-upload ng QR photo, o i-type ang organization ID (ORG######).",

  "connected.requestSent": "Naipadala ang kahilingan. Hintayin ang pagtanggap ng supplier.",

  "connected.requestTitle": "Humiling ng koneksyon",

  "connected.requestedAt": "Requested {when}",

  "connected.requestingBusiness": "Isang negosyo",

  "connected.respondFailed": "Hindi masagot ang kahilingan.",

  "connected.saveSharingFailed": "Hindi ma-update ang pagbabahagi.",

  "connected.scanOrSearchHelp": "Gamitin ang camera, mag-upload ng QR image, o hanapin ang ORG######.",

  "connected.scanOrSearchTitle": "I-scan o hanapin sa ID",

  "connected.searchBuyers": "Search connected buyers",

  "connected.searchIncoming": "Search incoming requests",

  "connected.searchLinked": "Maghanap sa naka-link",

  "connected.searchProducts": "Maghanap ng produkto",

  "connected.selectedId": "Handa nang ipadala: {id}",

  "connected.sendRequest": "Ipadala ang kahilingan",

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

  "connected.sending": "Ipinapadala?",

  "connected.shareFilter": "Filter ng pagbabahagi",

  "connected.shareProductsNow": "Manage shared products",

  "connected.sharePromptHelp": "Ang pagtanggap ay hindi awtomatikong nagbabahagi. Piliin ang maaaring i-order ni {name}.",

  "connected.sharePromptTitle": "Manage this customer's catalog",

  "connected.shareSummary": "{shared} naka-share sa {eligible} eligible",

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
  "connected.trackProductFailed": "Hindi ma-enable ang inventory tracking.",
  "connected.untrackProductFailed": "Hindi ma-disable ang inventory tracking.",

  "connected.shared": "Naka-share",

  "connected.unknownBusiness": "Hindi kilalang negosyo",

  "connected.unlink": "I-unlink",

  "connected.unlinkFailed": "Hindi ma-unlink ang produkto.",

  "connected.unlinkSucceeded": "Na-unlink ang produkto.",

  "connected.usesDefaultPo": "Default na PO price",

  "connected.waitingForApproval": "Hintayin ang pagtanggap ng supplier.",

  "connected.requestPending": "Connection request pending",

  "connected.cancelRequest": "Cancel request",

  "connected.cancelRequestConfirm": "Cancel this pending connection request?",

  "connected.cancelRequestFailed": "Could not cancel the connection request.",

  "connection.detail.org.awaiting": "Naipadala ang kahilingan. Hinihintay ang pagtanggap ng customer.",

  "connection.detail.org.connected": "Nakakonekta na ang ExItS account ng customer na ito.",

  "connection.detail.org.declined": "Tinanggihan ng customer ang kahilingan sa koneksyon.",

  "connection.detail.org.disconnected": "Hindi na nakakonekta ang account.",

  "connection.detail.org.expired": "Nag-expire ang nakaraang kahilingan sa koneksyon.",

  "connection.detail.org.notConnected": "Magpadala ng kahilingan para i-link ang ExItS account ng customer.",

  "connection.detail.org.unavailable": "Hindi available ang mga kahilingan sa koneksyon para sa customer na ito.",

  "connection.detail.personal.blocked": "Naka-block ang mga kahilingan sa koneksyon mula sa tindahang ito.",

  "connection.detail.personal.connected": "Nakakonekta ang iyong account sa tindahang ito.",

  "connection.detail.personal.declined": "Walang access sa Personal-linked history ang ibinigay para sa kahilingang ito.",

  "connection.detail.personal.disconnected": "Hindi na nakakonekta ang iyong ExItS account sa tindahang ito.",

  "connection.detail.personal.expired": "Nag-expire ang nakaraang kahilingan sa koneksyon.",

  "connection.detail.personal.notConnected": "Ikonekta ang iyong account sa tindahang ito para makita ang mga bilihang naka-link sa iyo.",

  "connection.detail.personal.pending": "Gusto ng tindahang ito na ikonekta ang iyong ExItS account sa customer record nila.",

  "connection.detail.personal.unavailable": "Hindi ma-load ang status ng koneksyon.",

  "connection.sectionTitle": "Koneksyon sa ExItS account",

  "connection.status.blocked": "Naka-block",

  "connection.status.connected": "Nakakonekta",

  "connection.status.declined": "Tinanggihan ang kahilingan",

  "connection.status.disconnected": "Nadiskonekta",

  "connection.status.expired": "Nag-expire ang kahilingan",

  "connection.status.notConnected": "Hindi nakakonekta",

  "connection.status.org.awaiting": "Naipadala ang kahilingan",

  "connection.status.org.connected": "Naka-link",

  "connection.status.org.declined": "Tinanggihan",

  "connection.status.org.disconnected": "Binawi",

  "connection.status.org.expired": "Nag-expire",

  "connection.status.org.notConnected": "Lokal na customer",

  "connection.status.org.unavailable": "Hindi available",

  "connection.status.request": "Kahilingan sa koneksyon",

  "connection.status.unavailable": "Hindi available",

  "connectivity.offlineDetail": "Kumonekta ulit para magpatuloy.",

  "connectivity.offlineTitle": "Wala kang koneksyon",

  "connectivity.online": "Online",

  "connectivity.reconnecting": "Kumokonekta ulit?",

  "connectivity.staleDataDetail": "Maaaring luma ang ipinapakitang data hanggang makakonekta ka ulit.",

  "connectivity.backOnline": "Online na ulit",

  "connectivity.orgWebRequiresInternet": "Kailangan ng internet connection ang ExItS Web para ligtas na ma-access ang iyong business at kasalukuyang data.",

  "connectivity.pageNeedsInternet": "Kumonekta ulit para i-load ang kasalukuyang data.",

  "connectivity.actionRequiresInternet": "Kailangan ng internet connection para magpatuloy.",

  "checkout.confirmingTransaction": "Kino-confirm ang transaksyon?",

  "checkout.transactionStatusUnknown": "Hindi makumpirma ang status ng transaksyon. Huwag isumite muli hanggang ma-verify ang status.",

  "customers.add": "Magdagdag ng customer",

  "customers.address": "Address",

  "customers.linkElig.checking": "Checking if this person can be linked?",

  "customers.linkElig.failed": "We could not verify this ExItS account. Try again.",

  "customers.linkElig.ownerSelf": "Organization owner",

  "customers.linkElig.organizationStaff": "Also works for this business",

  "customers.linkElig.alreadyLinked": "This person is already in your customers.",

  "customers.linkElig.pendingInvitation": "An invitation has already been sent to this person.",

  "customers.linkElig.unavailable": "This ExItS account isn't available for linking.",

  "customers.alreadyInContacts":

    "Nasa contacts na si {name}. Buksan ang customer na iyon, huwag magpadala ng bagong link.",

  "customers.delivery.title": "Delivery",

  "customers.delivery.normalLede": "Normal na coverage ng delivery ang naaangkop sa customer na ito.",

  "customers.delivery.exceptionOnLede": "Maaaring makatanggap ng delivery ang customer na ito lampas sa normal na limitasyon ng distansya.",

  "customers.delivery.allowBeyond": "Payagan ang delivery lampas sa normal na distansya",

  "customers.delivery.normalHint": "Gumagamit ng branch service areas at limitasyon sa distansya ng branch.",

  "customers.delivery.exceptionHint": "Naaangkop pa rin ang delivery area, availability ng tindahan, minimum order, at normal na delivery fees.",

  "customers.delivery.distanceExceptionBadge": "Distance exception",

  "customers.delivery.updateFailed": "Hindi ma-update ang delivery exception.",

  "customers.delivery.extendedApproved": "Aprubado ang extended delivery",

  "customers.amountOwed": "Halagang utang",

  "customers.back": "Bumalik sa customers",

  "customers.backDetail": "Bumalik sa customer",

  "customers.createKindChange": "Palitan ang uri",

  "customers.createKindExits": "May ExItS ID",

  "customers.createKindExitsHint": "I-scan o i-enter ang Personal ExItS ID para magpadala ng link request.",

  "customers.createKindLede": "Pumili ng walk-in (walang ExItS ID) o i-link ang Personal ExItS identity.",

  "customers.createKindTitle": "Uri ng customer",

  "customers.createKindWalkIn": "Walang ExItS ID",

  "customers.createKindWalkInHint": "Pangalan at opsyonal na contact lang. Walang Personal account link.",

  "customers.creditPolicy.approve": "I-approve",

  "customers.creditPolicy.approvedBy": "In-approve ni",

  "customers.creditPolicy.available": "Available credit",
  "customers.creditPolicy.usedOfLimit": "Used {percent}% of {limit}",
  "customers.creditPolicy.utilizationProgress": "Credit utilization",

  "customers.creditPolicy.cancel": "Cancel",

  "customers.creditPolicy.concurrencyReload": "I-reload ang credit policy at subukan ulit.",

  "customers.creditPolicy.configure": "I-configure",

  "customers.creditPolicy.disable": "I-disable",

  "customers.creditPolicy.edit": "I-edit",

  "customers.creditPolicy.hideHistory": "Itago ang history",

  "customers.creditPolicy.history": "History",

  "customers.creditPolicy.historyAction": "Action",

  "customers.creditPolicy.historyEmpty": "Wala pang pagbabago sa policy.",

  "customers.creditPolicy.historyStatus": "Status",
  "customers.creditPolicy.loadMoreHistory": "Load 10 more",
  "customers.creditPolicy.historyShowing": "Showing {shown} of {total}",
  "customers.creditPolicy.historyEnd": "End of history",

  "customers.creditPolicy.invalidLimit": "Maglagay ng valid na credit limit (max 2 decimal places).",

  "customers.creditPolicy.invalidTerm": "Ang term days ay dapat 1 hanggang 365.",

  "customers.creditPolicy.checkoutNote": "Utang checkout uses this approved credit policy and available credit.",
  "customers.creditPolicy.limit": "Credit limit",

  "customers.creditPolicy.limitHelper":
    "Maximum na hindi pa bayad na credit na maaaring mayroon ang customer nang sabay-sabay.",

  "customers.creditPolicy.nextPage": "Susunod",

  "customers.creditPolicy.offline": "Kailangan ng online connection para sa credit policy.",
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
    "Mas malaki ang outstanding kaysa sa bagong limit. Zero ang available credit hanggang bumaba ang balance.",

  "customers.creditPolicy.prevPage": "Previous",

  "customers.creditPolicy.reasonForChange": "Dahilan ng pagbabago",

  "customers.creditPolicy.reasonForChangeHelper":
    "Required. Nire-record sa credit audit history.",

  "customers.creditPolicy.reasonRequired": "Maglagay ng reason.",

  "customers.creditPolicy.reapprovalWarning":
    "Changing these terms will require approval again.\nNew Utang will be paused until approved.",

  "customers.creditPolicy.save": "I-save",

  "customers.creditPolicy.saveForApproval": "I-save para sa pag-apruba",

  "customers.creditPolicy.setCreditTerms": "Itakda ang credit terms",

  "customers.creditPolicy.setNewCreditTerms": "Magtakda ng bagong credit terms",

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
  "customers.creditPolicy.utangAllowed": "Pinapayagan ang Utang",

  "customers.creditPolicy.utangAllowedYes": "Oo",
  "customers.creditPolicy.utangAllowedNo": "Hindi",

  "customers.creditPolicy.customTerm": "Custom na term",

  "customers.creditPolicy.status.Approved": "Active",

  "customers.creditPolicy.status.Disabled": "Off",

  "customers.creditPolicy.status.NotConfigured": "Hindi pa naka-configure",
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

  "customers.creditPolicy.termAbout3Months": "mga 3 buwan",

  "customers.creditPolicy.termCustom": "Custom",

  "customers.creditPolicy.termDays": "{days} araw",

  "customers.creditPolicy.termDaysUnit": "araw",

  "customers.creditPolicy.termExampleHelper":
    "Halimbawa: ang 90 araw ay humigit-kumulang 3 buwan.",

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

  "customers.creditsEmpty": "Wala pang charges",

  "customers.creditsEmptyDetail": "Lalabas dito ang Utang sales para sa customer na ito.",

  "customers.creditsTitle": "Mga utang charge",
  "customers.branchAccess.title": "Manage branch access",
  "customers.branchAccess.help":
    "Customer stays organization-owned. Areas only help select branches ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â access is saved as an explicit branch list.",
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
  "customers.branchAccess.saving": "SavingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦",
  "customers.branchAccess.saveError": "Could not save branch access.",
  "customers.branchAccess.loadError": "Could not load branches.",
  "customers.branchAccess.offline": "Branch access can be managed when you are online.",


  "customers.deactivate": "I-deactivate",

  "customers.detailLede": "Business Utang balance, charges, at payments.",

  "customers.displayName": "Customer name",

  "customers.displayNameRequired": "Kailangan ang display name.",

  "customers.edit": "I-edit",

  "customers.editTitle": "I-edit ang customer",

  "customers.email": "Email",

  "customers.empty": "Walang nahanap na customers",

  "customers.emptyDetail": "Magdagdag ng customer o baguhin ang search.",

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
    "Kailangan ng Active supplier connection para sa Direct B2B checkout. Sabihin sa organization na ito na mag-connect sa iyo sa Suppliers, tapos tanggapin ang request. Pagkatapos, lalabas sila sa Customers ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Businesses at sa Sell checkout.",

  "customers.orgNeedsConnectionAction": "Paano mag-connect",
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

  "customers.formLede": "Kailangan ang display name. Opsyonal ang mobile, address, at notes.",

  "customers.formLedeExits": "Ilagay ang detalye ng customer at ang ExItS Personal ID nila. Kailangang i-Accept ng Personal user ang link request.",

  "customers.formLedeWalkIn": "Walk-in customer ? kailangan ang pangalan. Walang ExItS Personal link. Opsyonal ang mobile, address, at notes.",

  "customers.lede": "People for walk-in and Utang, plus connected business customers.",

  "customers.linkCancelInvitation": "Bawiin ang request",

  "customers.linkConnectionUnavailableDetail": "Customer connection requests are unavailable for this customer.",

  "customers.linkHistoryTitle": "Kasaysayan ng koneksyon",

  "customers.linkInvitationSent": "Invitation sent: {date}",

  "customers.linkInvitationSentLabel": "Naipadala ang imbitasyon",

  "customers.linkAfterCreateSuccess": "Naipadala ang imbitasyon",

  "customers.linkPendingDismissSuccess": "Sige",

  "customers.linkPendingNextStepsTitle": "Ano ang susunod",

  "customers.linkPendingStep1":

    "Hilingin kay {name} na mag-sign in sa ExItS Personal sa phone o browser.",

  "customers.linkPendingStep2":

    "Buksan ang More ? Customer link requests, o tingnan ang Notifications para sa pangalan ng tindahan.",

  "customers.linkPendingStep3":

    "I-tap ang Accept para i-link ang Personal account sa customer record ng tindahan.",

  "customers.linkPendingExItsHint":

    "Siguraduhing ang Personal ExItS ID na ito ay pag-aari ng customer bago sila tumanggap.",

  "customers.linkInviteAgain": "Invite again",

  "customers.linkLastReminder": "Last reminder: {date}",

  "customers.linkPendingAfterCreate": "Customer added. Personal link request sent ? waiting for acceptance.",

  "customers.linkPendingBanner": "Waiting for the Personal user to accept this customer link request.",

  "customers.linkPendingTitle": "Personal link pending",

  "customers.linkRemind": "Magpadala ng paalala",

  "customers.linkRemindCooldown": "You can remind again later.",

  "customers.linkRemindersCount": "Reminders: {count}",

  "customers.linkSendNewInvite": "Send new invite",

  "customers.linkStatus.declined": "Declined",

  "customers.linkStatus.expired": "Expired",

  "customers.linkStatus.linked": "Naka-link",

  "customers.linkStatus.notLinked": "Lokal na customer",

  "customers.linkStatus.pending": "Naipadala ang kahilingan",

  "customers.linkStatus.revoked": "Binawi",

  "customers.linkStatus.unavailable": "Hindi available",

  "customers.linkStatus.unavailableOffline": "Link status unavailable offline",

  "customers.linkStatusLabel": "Customer link",

  "customers.linkedPersonal": "Naka-link sa ExItS Personal",

  "customers.listBadge.connected": "Nakakonekta",

  "customers.listBadge.exItsId": "ExItS ID",

  "customers.listBadge.noExItsId": "Walang ExItS ID",

  "customers.listBadge.pending": "Pending",

  "customers.listExItsIdHint": "ExItS ID",

  "customers.mobile": "Mobile",

  "customers.newTitle": "Bagong customer",

  "customers.notFound": "Hindi makita ang customer.",

  "customers.notLinked": "Hindi naka-link sa ExItS Personal",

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
  "customers.storeDetails.saving": "SavingÃ¢â‚¬Â¦",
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
  "customers.business.relationshipContact.searchContacts": "Search staffÃ¢â‚¬Â¦",
  "customers.business.relationshipContact.loadingContacts": "Loading contactsÃ¢â‚¬Â¦",
  "customers.business.relationshipContact.noContacts": "No matching people at {name}.",
  "customers.business.relationshipContact.noContactsAvailable": "{name} has no owner or staff to choose yet. Invite staff on their side, or use a custom contact.",
  "customers.business.relationshipContact.contactsLoadFailed": "Could not load organization contacts.",
  "customers.business.relationshipContact.retry": "Retry",
  "customers.business.relationshipContact.selectStaffPlaceholder": "Select owner or staffÃ¢â‚¬Â¦",
  "customers.business.relationshipContact.changeContact": "Change contact",
  "customers.business.relationshipContact.ownerBadge": "Owner",
  "customers.business.relationshipContact.useCustomContact": "+ Use custom contact",
  "customers.business.relationshipContact.organizationManagedReadonly":
    "Organization-managed contact information Ã‚Â· Read-only",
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
  "customers.business.relationshipContact.saving": "SavingÃ¢â‚¬Â¦",
  "customers.business.relationshipContact.saved": "Relationship contact saved.",
  "customers.business.relationshipContact.saveFailed": "Could not save relationship contact.",

  "customers.open": "Customers",

  "customers.openExisting": "Buksan ang customer",

  "customers.payment": "Bayad",

  "customers.paymentExceeds": "Hindi pwedeng mas malaki ang bayad kaysa sa Halagang utang.",
  "customers.paymentExceedsOutstanding":
    "Payment exceeds outstanding balance. Maximum is {max}.",

  "customers.paymentInvalid": "Maglagay ng valid na bayad na higit sa zero.",

  "customers.paymentNotes": "Notes (opsyonal)",

  "customers.paymentsEmpty": "Wala pang bayad",

  "customers.paymentsEmptyDetail": "Mag-record ng bayad kapag nagbayad ang customer sa Halagang utang.",

  "customers.paymentsTitle": "Mga bayad",

  "customers.periodCharges": "Charges sa period",

  "customers.periodEnd": "Hanggang",

  "customers.periodPayments": "Bayad sa period",

  "customers.periodStart": "Mula",

  "customers.personalLink.confirm": "Confirm and send link request",



  "customers.personalLink.foundTitle": "ExItS account found",

  "customers.personalLink.selectedTitle": "ExItS account selected",

  "customers.personalLink.useAccount": "Use this account",

  "customers.personalLink.changeAccount": "Change account",

  "customers.personalLink.selectRequired": "I-resolve at piliin ang ExItS Personal ID bago mag-save.",

  "customers.saveAndSendLink": "I-save at mag-invite",

  "customers.saveAsLocalInstead": "Save as local customer instead",

  "customers.personalLink.confirmHint": "This account will not be linked until {name} accepts your request.",

  "customers.personalLink.createFailed": "Could not create the customer link request.",

  "customers.personalLink.lede": "Kailangan ang ExItS Personal ID para sa uri na ito. Kailangang i-Accept ng customer bago ma-connect ang ExItS account nila.",

  "customers.personalLink.nameRequired": "Enter a customer display name before confirming the link.",

  "customers.personalLink.requiresOnline": "Linking an ExItS Personal user requires an online connection.",

  "customers.personalLink.resolveFailed": "Could not resolve that ExItS ID.",

  "customers.personalLink.sending": "Sending?",

  "customers.personalLink.sent": "Link request sent. The Personal user must Accept.",

  "customers.personalLink.title": "Link ExItS Personal user",

  "customers.reactivate": "I-reactivate",

  "customers.recordPayment": "I-record ang bayad",

  "customers.remainingBalance": "Natitirang balanse",

  "customers.repayLede": "Bayad para kay {name}. Mag-a-update ang Remaining balance pagkatapos i-save.",

  "customers.repayTitle": "I-record ang bayad",

  "customers.save": "I-save",

  "customers.saving": "Sinese-save?",

  "customers.search": "Maghanap ng customers",

  "customers.searchPeople": "Maghanap ng tao",

  "customers.sectionBasics": "Basics",

  "customers.sectionDetails": "Details",

  "customers.sectionInfo": "Impormasyon ng customer",

  "customers.statementEmpty": "Walang lines sa period na ito",

  "customers.statementEmptyDetail": "Subukan ang mas malawak na date range.",
  "customers.statementEntryFilter": "Uri ng entry",
  "customers.statementFilterAll": "Lahat",
  "customers.statementFilterCredit": "Credit",
  "customers.statementFilterRepayment": "Repayment",

  "customers.statementLede": "Statement para kay {name}.",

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
  "customers.receivables.pageTitle": "Mga bukas na receivable",
  "customers.receivables.openTitle": "Mga bukas na receivable",
  "customers.receivables.openCount": "{count} bukas",
  "customers.receivables.allocateManually": "I-allocate nang manual",
  "customers.receivables.allocateAutomatically": "I-allocate nang awtomatiko",
  "customers.receivables.allocationPreview": "Preview ng allocation",
  "customers.receivables.allocationAuto": "Awtomatiko (pinakamatandang due muna)",
  "customers.receivables.allocationManual": "Manual na allocation",
  "customers.receivables.allocationPreviewReady": "Tugma ang manual allocation sa bayad.",
  "customers.receivables.allocationSumMismatch": "Dapat tumugma ang kabuuang allocation sa bayad.",
  "customers.receivables.allocationExceeds": "Hindi pwedeng mag-allocate nang higit sa outstanding ng receivable.",
  "customers.receivables.allocationInvalidLine": "Maglagay ng positibong halaga para sa bawat napiling receivable.",
  "customers.receivables.source.po": "PO",
  "customers.receivables.source.direct": "Direct purchase",
  "customers.receivables.source.sale": "Sale",
  "customers.receivables.source.other": "Iba pa",
  "customers.receivables.columnSource": "Source",
  "customers.receivables.columnReference": "Reference",
  "customers.receivables.dueDate": "Due",
  "customers.receivables.outstanding": "Outstanding",
  "customers.receivables.amountApplied": "Inilapat",
  "customers.receivables.remaining": "Natitira",
  "customers.receivables.loading": "Naglo-load ng receivablesÃ¢â‚¬Â¦",
  "customers.receivables.loadFailed": "Hindi ma-load ang receivables.",
  "customers.receivables.empty": "Walang bukas na receivable",
  "customers.receivables.emptyDetail": "Bayad na ang lahat ng credit line para sa business customer na ito.",
  "customers.receivables.offline": "Hindi available ang receivables offline",
  "customers.receivables.offlineDetail": "Kumonekta ulit para makita ang bukas na receivables.",
  "customers.receivables.backToCustomer": "Bumalik sa business customer",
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
  "customers.statementTitle": "Statement ng customer",

  "customers.statusActive": "Active",

  "customers.statusAll": "Lahat",

  "customers.statusFilter": "Status ng customer",

  "customers.statusLabel": "Status",

  "customers.statusInactive": "Inactive",

  "customers.title": "Mga customer",

  "customers.viewStatement": "Tingnan ang statement",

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

  "density.balance": "Balance",

  "density.comfort": "Comfort",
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
  "shell.collapseAllNavGroups": "I-collapse lahat",
  "shell.expandAllNavGroups": "I-expand lahat",

  "density.compact": "Compact",

  "density.label": "Density",

  "devices.actionError": "May problema sa device action.",

  "devices.appVersion": "Bersyon ng app",

  "devices.backDevices": "Back to authorized devices",

  "devices.backOrg": "Bumalik sa organization",

  "devices.branchFallback": "Napiling branch",

  "devices.branchLabel": "Branch",

  "devices.branchLocked": "Branch: {branch}",

  "devices.branchPlaceholder": "Pumili ng branch?",

  "devices.branchRequired": "Choose a branch for this device.",

  "devices.cancel": "Cancel",

  "devices.capacity.activeOfAllowed": "{used} sa {allowed} ang active",

  "devices.capacity.available": "{available} ang available",

  "devices.capacity.limitReached": "Naabot na ang device limit",

  "devices.capacity.limitReachedDetail": "Walang available na device slot. Mag-revoke ng hindi ginagamit na device o baguhin ang plan/settings.",

  "devices.capacityLoadError": "Hindi ma-load ang device capacity.",

  "devices.closeSheet": "Isara",

  "devices.codePlaceholder": "I-paste ang code dito",

  "devices.copied": "Nakopya",

  "devices.copyFailed": "Hindi makopya ang installation id.",

  "devices.copyInstallationId": "Kopyahin ang id",

  "devices.creatingCode": "Gumagawa ng code?",

  "devices.currentDevice.activeDetail": "This browser is registered for {branch}.",

  "devices.currentDevice.activeTitle": "This browser is registered",

  "devices.currentDevice.registerAgain": "Register this browser",

  "devices.currentDevice.revokedDetail": "This browser registration was revoked. You can still sell on the web while device checks are paused, or register again when ready.",

  "devices.currentDevice.revokedTitle": "This browser was revoked",

  "devices.currentDevice.unregisteredDetailOptional": "Hindi nagrerehistro ng browser na ito ang website. Puwede pa ring magbenta dito.",

  "devices.currentDevice.unregisteredTitle": "This browser is not registered",

  "devices.defaultBrowserName": "Browser POS",

  "devices.deniedDetail": "Only organization owners and administrators can manage authorized devices.",

  "devices.deviceNameLabel": "Pangalan ng device",

  "devices.empty": "Wala pang rehistradong device. Hindi nagrerehistro ng device ang website.",

  "devices.emptyOptionalDetail": "Ang mga phone at tablet ay magrerehistro mula sa Android at iOS app.",

  "devices.enforcementPausedHint": "Naka-off ang rehistrasyon ng device sa website. Bubukas lang ito sa Android at iOS app.",

  "devices.identityUnavailable": "Hindi makapag-store ang browser na ito ng durable installation id. I-enable ang storage at subukan ulit.",

  "devices.installationIdDetails": "Teknikal na installation id",

  "devices.installationIdLabel": "Installation ID",

  "devices.lastUsed": "Huling ginamit",

  "devices.listLede": "Optional list of phones, tablets, or browsers marked for this organization. Separate from cash registers used for shifts.",

  "devices.listTitle": "Authorized devices",

  "devices.loadError": "Could not load authorized devices.",

  "devices.manageDevices": "Pamahalaan ang mga device",

  "devices.modelLabel": "Modelo",

  "devices.noOrganization": "I-bind muna ang organization workspace.",

  "devices.platformLabel": "Platform",

  "devices.registerBrowser": "Register this browser",

  "devices.registerError": "Could not register this browser.",

  "devices.registerHint": "Signing in does not use a device slot. Explicit registration does ? and it stays on this browser across tabs and reloads.",

  "devices.registerLede": "Optional. Register this browser for device capacity and testing. The web POS can sell without registration while device checks are paused.",

  "devices.registerThisDevice": "Register this browser",

  "devices.registerTitle": "Register this browser",

  "devices.registeredOn": "Nairehistro",

  "devices.registering": "Nire-register?",

  "devices.remove.warning": "Hindi na papayagan ang device na ito na magbenta sa POS at hindi na nito gagamitin ang isa sa iyong active device slots.",

  "devices.remove.warningCurrentDevice": "Ito ang device na ginagamit mo ngayon. Kapag inalis, hindi ka makakapagbenta dito hanggang irehistro mo ulit.",

  "devices.remove.warningCurrentDeviceOptional": "This is the browser you are currently using. Removing it frees a device slot. On the web version you can keep selling without registering again while device checks are paused.",

  "devices.removeConfirm": "Alisin ang device",

  "devices.removeDevice": "Alisin ang device",

  "devices.removeTitle": "Alisin ang device na ito?",

  "devices.removing": "Inaalis?",

  "devices.revoke": "I-revoke",

  "devices.revoke.consumed": "Nagamit na ang kumpirmasyong iyon. Ilagay ulit ang password mo.",

  "devices.revoke.credentialCheckFailed": "Hindi masuri ang account mo bago mag-revoke. Subukan ulit maya-maya.",

  "devices.revoke.expired": "Nag-expire ang kumpirmasyon. Ilagay ulit ang password mo.",

  "devices.revoke.hidePassword": "Itago ang password",

  "devices.revoke.invalidScope": "Hindi tugma sa device ang kumpirmasyong ito. Subukan ulit.",

  "devices.revoke.noPassword": "Wala pang password ang account mo, kaya hindi makumpirma rito ang aksyong ito. Ipatapos sa platform administrator ang setup ng account mo.",

  "devices.revoke.notAllowed": "Wala kang pahintulot na i-revoke ang device na ito.",

  "devices.revoke.passwordHint": "Kumpirmahin na ikaw nga ito. Hindi iniimbak ang password mo sa device na ito.",

  "devices.revoke.passwordLabel": "Ang kasalukuyan mong password",

  "devices.revoke.passwordRequired": "Ilagay ang kasalukuyan mong password para magpatuloy.",

  "devices.revoke.reasonHint": "Hindi bababa sa 8 karakter. Naitatala ito sa audit trail.",

  "devices.revoke.reasonTooShort": "Maglagay ng hindi bababa sa 8 karakter na dahilan ng pag-revoke.",

  "devices.revoke.showPassword": "Ipakita ang password",

  "devices.revoke.successCurrentDevice": "Na-revoke ang browser na ito. Irehistro ulit kapag handa ka nang magbenta rito.",

  "devices.revoke.unavailable": "Hindi makumpirma ang password mo ngayon. Subukan ulit maya-maya.",

  "devices.revoke.warning": "Kapag na-revoke, hindi na makakabenta ang device na ito. Kailangan itong irehistro ulit ng staff.",

  "devices.revoke.warningCurrentDevice": "Ito ang browser na ginagamit mo ngayon. Kapag na-revoke, agad na maha-block ang pagbebenta rito at kailangan mo itong irehistro ulit.",

  "devices.revoke.wrongPassword": "Hindi tugma ang password. Subukan ulit.",

  "devices.revokeConfirm": "Kumpirmahin ang revoke",

  "devices.revokeError": "Hindi ma-revoke ang device. Maaaring kailangan ng karagdagang verification.",

  "devices.revokeReasonLabel": "Reason",

  "devices.revokeReasonRequired": "Maglagay ng reason para i-revoke ang device.",

  "devices.revokeTitle": "I-revoke ang POS device",

  "devices.revokedOn": "Nabawi",

  "devices.revoking": "Nire-revoke?",

  "devices.status.active": "Aktibo",

  "devices.status.revoked": "Nabawi",

  "devices.statusLabel": "Status",

  "devices.technicalDetails": "Teknikal na detalye",

  "devices.thisBrowserTitle": "This browser",

  "devices.thisDevice": "Ang device na ito",

  "diagnostics.copied": "Copied",

  "diagnostics.copy": "Copy error details",

  "diagnostics.copyFailed": "Copy failed ? select the text below",

  "diagnostics.copyFallbackHint": "Select all and copy manually",

  "diagnostics.copyableReport": "Ulat ng error na puwedeng kopyahin",

  "diagnostics.dismiss": "Isara",

  "diagnostics.globalHint": "Kopyahin ang ulat sa ibaba at i-paste sa support o troubleshooting chat.",

  "diagnostics.globalTitle": "May naganap na problema",

  "diagnostics.loadFailedTitle": "May naganap na problema habang nilo-load ang workspace mo.",

  "diagnostics.reload": "I-reload",

  "diagnostics.technicalDetails": "Technical details",

  "empty.detail": "Darating ang product screens sa susunod na awtorisadong package.",

  "empty.title": "Wala pa rito",

  "error.body": "Something went wrong. Try again.",

  "error.detail": "I-reload ang page. Walang business data sa foundation na ito.",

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
  "uiStandards.cancelIconPilotNote": "Locked Cancel icons: CircleX ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Cancel / dismiss. CornerUpLeft ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Cancel and return / abandon edit. X ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Close-only (also shown as minimal Cancel candidate for comparison). ArrowLeft ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Back/navigation.",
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
  "uiStandards.tabActionChips": "Action Chips",
  "uiStandards.tabCards": "Cards",
  "uiStandards.tabsPilotBadge": "TABS STANDARD ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â APPROVED / LOCKED",
  "uiStandards.tabsPilotLede": "Canonical ExItS Tabs (ExitsTabs). Seven variants, CountBadge counts, keyboard/ARIA, theme and density from Preferences. APPROVED / LOCKED ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Docs/UI/exits-tabs-standard.md.",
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
  "uiStandards.moduleSubnavPilotBadge": "MODULE SUBNAV ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â PILOT / CANDIDATE",
  "uiStandards.moduleSubnavPilotLede": "Canonical ExItS Module Subnav (route destinations inside one module ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â not Tabs). Variants, icons, counts, Pill Bar treatments. Theme and density from Preferences. PILOT / CANDIDATE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Docs/UI/exits-module-subnav-standard.md.",
  "uiStandards.moduleSubnavComparisonTitle": "Variant comparison",
  "uiStandards.moduleSubnavIconsTitle": "Icons",
  "uiStandards.moduleSubnavCountsTitle": "Counts",
  "uiStandards.moduleSubnavPillBarTitle": "Pill bar",
  "uiStandards.moduleSubnavRealWorldTitle": "Real-world examples",
  "uiStandards.moduleSubnavCheatTitle": "Cursor shorthand",
  "uiStandards.moduleSubnavCheatLede": "Pilot vocabulary for Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.actionChipsPilotBadge": "ACTION CHIP ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â PILOT / CANDIDATE",
  "uiStandards.actionChipsPilotLede": "Canonical ExItS Action Chip pilot (ExitsChipBar variant=actions baseline + ActionChipBar gallery). Quick actions and navigation shortcuts ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â not Tabs, Filters, Module Subnav, or Buttons. Theme and density from Preferences. PILOT / CANDIDATE ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Docs/UI/exits-action-chip-standard.md.",
  "uiStandards.actionChipsOverviewTitle": "Semantic overview",
  "uiStandards.actionChipsOverviewLede": "Action vs navigation action vs filter vs button ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â same-looking labels, different jobs.",
  "uiStandards.actionChipsVariantsTitle": "Visual variants",
  "uiStandards.actionChipsVariantsLede": "Soft, outline, ghost, primary treatments, elevated, and special-use gradient. Same label for comparison.",
  "uiStandards.actionChipsShapesTitle": "Shapes",
  "uiStandards.actionChipsShapesLede": "Pill, soft, and square ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â reuse locked Chip shape language with action touch targets.",
  "uiStandards.actionChipsContentTitle": "Content & states",
  "uiStandards.actionChipsContentLede": "Text, icons, counts, primary emphasis, disabled, and loading.",
  "uiStandards.actionChipsGroupsTitle": "Action Chip groups",
  "uiStandards.actionChipsGroupsLede": "Inline, wrap, scroll, responsive auto, grid, primary-first, sectioned, overflow, and mixed button compositions. Every pattern includes mobile.",
  "uiStandards.actionChipsRealWorldTitle": "Real-world examples",
  "uiStandards.actionChipsRealWorldLede": "Static Inventory, Purchasing, Stock Count, Returns, and Staff shortcuts for visual comparison. No APIs.",
  "uiStandards.actionChipsCheatTitle": "Cursor shorthand",
  "uiStandards.actionChipsCheatLede": "Pilot vocabulary for Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.cardsPilotBadge": "CARD STANDARD ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â APPROVED / LOCKED",
  "uiStandards.cardsPilotLede": "Canonical ExItS Card foundation. Treatments, KPI/entity/product patterns, selectable at status accents, motion. Theme at density mula sa Preferences. APPROVED / LOCKED ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Docs/UI/exits-card-standard.md.",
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
  "uiStandards.cardsCheatLede": "Locked vocabulary para sa Cursor tasks. APPROVED / LOCKED ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Docs/UI/exits-card-standard.md.",
  "uiStandards.chipPilotBadge": "CHIP STANDARD ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â APPROVED / LOCKED",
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
  "uiStandards.tablesExtensionPilotBadge": "TABLE STANDARD ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â APPROVED / LOCKED",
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
  "exitsTable.range": "{from}ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“{to} of {total}",
  "exitsTable.rowsPerPage": "Rows per page",
  "exitsTable.searchProducts": "Search products",
  "exitsTable.selectAll": "Select all visible rows",
  "exitsTable.selectRow": "Select row",
  "exitsTable.selectedCount": "{count} selected",
  "error.title": "May naganap na problema",

  "experience.chooserLabel": "Owner experience",

  "experience.current": "Kasalukuyan",

  "experience.deniedDetail": "Walang authority ang account mo para sa screen na ito. Hindi nagbabago ang security role.",

  "experience.deniedTitle": "Hindi available ang experience",

  "experience.manageBusiness": "I-manage ang business",

  "experience.operations": "Operations",

  "workspace.locations": "Locations",

  "workspace.locationsWithCount": "Locations ({count})",

  "workspace.locationCountOne": "1 location",

  "workspace.locationCountMany": "{count} locations",

  "workspace.locationTypeBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "experience.warehouseOperations": "Warehouse operations",

  "experience.securityRole": "Security role",

  "experience.startSelling": "Magsimulang magbenta",

  "foundation.lede": "Pundasyon ng React client",

  "foundation.next": "Online-first ang static PWA shell. Hindi pa available ang pagbebenta nang offline.",

  "foundation.scope": "Ito ang candidate na Mobile Client sa hinaharap. Wala pang authentication, workspace, pagbebenta, o offline finance sa package na ito.",

  "foundation.title": "Pinoy Business POS",

  "home.badge": "Handa",

  "home.body": "Aktibo ang browser session at workspace binding. Available na ang catalog, session cart, at online cash checkout.",

  "home.emptyDetail": "Bukas ang POS operations mula sa workspace shell na ito.",

  "home.emptyTitle": "Magpatuloy dito",

  "home.lede": "Magpapatuloy ang foundation pagkatapos ng browser session at workspace binding.",

  "home.scope": "Sinusuportahan ng online checkout ang Cash, GCash, at Utang; available ang void sa managers.",

  "home.title": "Handa na ang workspace",

  "inventory.adjustIn": "Increase (In)",

  "inventory.adjustOut": "Decrease (Out)",

  "inventory.adjustQuantity": "Quantity",

  "inventory.applyAdjustment": "Apply adjustment",

  "inventory.applyDecrease": "Apply decrease",

  "inventory.applyIncrease": "Apply increase",

  "inventory.backList": "Bumalik sa inventory",

  "inventory.backOps": "Bumalik sa operations",

  "inventory.customFrom": "Mula",

  "inventory.customRangeInvalid": "Pumili ng wastong From at To date.",

  "inventory.customTo": "Hanggang",

  "inventory.detailLede": "I-enable ang tracking, opening stock, adjust, at review movements.",

  "inventory.direction": "Adjustment direction",

  "inventory.disable": "I-disable ang tracking (kailangan zero on hand)",

  "inventory.empty": "Walang products",

  "inventory.emptyDetail": "Magdagdag muna ng produkto, tapos i-track ang stock dito.",

  "inventory.emptyAddProduct": "Magdagdag ng unang produkto",

  "inventory.enable": "I-enable ang tracking",

  "inventory.expirationDate": "Expiration date",

  "inventory.expirationDateRequired": "Kailangan ang expiration date para sa stock change na ito.",

  "inventory.expirationEmpty": "Walang lots sa window na ito",

  "inventory.expirationEmptyDetail": "Subukan ang ibang window o search, o tingnan ang product inventory detail.",

  "inventory.expirationLede":

    "Tingnan ang expired at near-expiry lots. I-write off ang expired stock sa Waste / Loss kapag naconfirm ang physical quantity.",

  "inventory.viewProduct": "Tingnan",

  "inventory.writeOffExpired": "I-write off",

  "inventory.expirationTitle": "Expiring stock",

  "inventory.expiredQty": "Expired",

  "inventory.expiryCountExpired": "Expired lots: {count}",

  "inventory.expiryCountNear": "Near expiry lots: {count}",

  "inventory.expiryCounts": "Expired lots: {expired} Ãƒâ€šÃ‚Â· Near expiry lots: {near}",

  "inventory.expiryWindow": "Window",

  "inventory.filterAll": "Lahat",

  "inventory.filterTracked": "Tracked",

  "inventory.filterUntracked": "Not tracked",

  "inventory.lede": "Naka-off ang tracking by default. Ang Not tracked ay hindi ibig sabihin na out of stock.",

  "inventory.manageScopeHint": "Inventory management includes stock use, waste / write-off, production, stock counts, transfers, and adjustments.",

  "inventory.viewOnlyHint": "View only. Recording stock use, waste, production, counts, transfers, and adjustments needs inventory management.",

  "inventory.loadMore": "Mag-load pa",

  "inventory.loadingMore": "Naglo-load pa?",

  "inventory.lotNumberOptional": "Lot number (opsyonal)",

  "inventory.lotRequired": "Pumili ng lot para sa decrease na ito.",

  "inventory.lots": "Lots",

  "inventory.lotsEmpty": "Wala pang lots on hand.",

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

  "inventory.movements": "Movement history",

  "inventory.movementCol.when": "When/Who",

  "inventory.movementCol.qty": "Qty",

  "inventory.movementCol.type": "Type",

  "inventory.movementCol.batch": "Expiry / Lot",

  "inventory.nearExpiryQty": "Near expiry",

  "inventory.notFound": "Hindi makita ang inventory account.",

  "inventory.notTracked": "Not tracked",

  "inventory.onHand": "On hand",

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

  "inventory.viewReservations": "View reservations",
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

  "inventory.reservationsLoading": "Loading reservationsâ€¦",

  "inventory.reservationsEmpty": "No active reservations",

  "inventory.reservationsEmptyDetail": "Reserved stock will appear here when purchase orders hold inventory.",
  "inventory.commitmentsLoading": "Loading commitments…",
  "inventory.commitmentsEmpty": "No active commitments",
  "inventory.commitmentsEmptyDetail": "Reservations and in-transit transfers will appear here.",
  "inventory.commitmentsGroupReservations": "Reservations",
  "inventory.commitmentsGroupInTransit": "In transit",
  "inventory.inTransitOutbound": "In transit out",
  "inventory.inTransitInbound": "In transit in",
  "inventory.transferRoute": "{from} → {to}",
  "inventory.reservationTypeTemporary": "Temporary proposal",
  "inventory.reservationTypeConfirmed": "Confirmed order",
  "inventory.reservationTypeTransferOutbound": "Transfer out",
  "inventory.reservationTypeTransferInbound": "Transfer in",
  "inventory.reservationStatusTemporary": "Temporary",
  "inventory.reservationStatusConfirmed": "Confirmed",
  "inventory.reservationStatusInTransit": "In transit",
  "inventory.reservationExpires": "Expires {when}",
  "inventory.reservationCreated": "Created {when}",
  "inventory.viewPurchaseOrder": "View purchase order",
  "inventory.onHandAtBranch": "On hand sa {branch}: {qty} {uom}",

  "inventory.organizationInventory": "Organization inventory",

  "inventory.organizationOnHand": "Organization on hand: {qty} {uom}",

  "inventory.organizationReserved": "Reserved: {qty}",

  "inventory.organizationAvailable": "Available: {qty}",

  "inventory.accessibleInventory": "Naa-access na imbentaryo",

  "inventory.accessibleOnHand": "Naa-access na nasa kamay: {qty} {uom}",

  "inventory.accessibleReserved": "Nakareserba: {qty}",

  "inventory.accessibleAvailable": "Magagamit: {qty}",

  "inventory.accessibleScopeNote": "Sakop lang nito ang mga sangay na maa-access mo, hindi ang buong organisasyon.",

  "inventory.areaBreakdown": "By area",

  "inventory.branchBreakdown": "By branch",

  "inventory.branchBreakdownMetrics": "{onHand} on hand ? {reserved} reserved ? {available} available",

  "inventory.branchNameUnknown": "Hindi kilalang branch",

  "inventory.thisBranch": "branch na ito",

  "inventory.branchBreakdownRow": "{branch}: {onHand} on hand / {reserved} reserved / {available} available",

  "inventory.branchScope": "Branch: {name}",

  "inventory.open": "Inventory",

  "inventory.openExpiring": "Expiring stock",

  "inventory.openStockUse": "Stock Use",

  "inventory.openWasteLoss": "Waste / Loss",

  "inventory.openStockCount": "Stock Count",

  "inventory.openTransfers": "Transfers",

  "inventory.openProduction": "Produksyon",

  "inventory.recordStockUse": "I-record ang stock use",

  "inventory.recordWasteLoss": "I-record ang waste / loss",

  "inventory.openingExpiryHint": "Kailangan kapag ang opening quantity ay higit sa zero para sa expiry-tracked products.",

  "inventory.openingHint": "Iwanang 0 para i-enable nang walang opening movement.",

  "inventory.openingQuantity": "Opening quantity (base units)",

  "inventory.openingQuantityOptional": "Opening quantity (optional)",

  "inventory.enableTracking": "Enable inventory tracking",

  "inventory.addOpeningStock": "Add opening stock",

  "inventory.addOpeningStockTitle": "Opening stock sa {location}",

  "inventory.openingVsPurchaseHint": "Gamitin ang opening stock para sa inventory na nandito na. Para sa bagong bilhin, gamitin ang Receive stock.",

  "inventory.addOpeningStockHint":

    "I-record ang stock na nasa location na ito na kapag sine-setup.",

  "inventory.unitPurchaseCost": "Halaga ng pagbili kada unit",

  "inventory.stockValue": "Halaga ng stock",

  "inventory.currentSellingPrice": "Kasalukuyang selling price",

  "inventory.sellingPriceBranch": "Presyo ng branch",

  "inventory.sellingPriceOrganization": "Presyo ng organisasyon",

  "inventory.purchaseCostZeroMargin": "Walang gross margin sa kasalukuyang selling price.",

  "inventory.purchaseCostHigherThanSelling":

    "Mas mataas ang purchase cost kaysa sa kasalukuyang selling price.",

  "inventory.purchaseCostHigherBy": "Mas mataas ng {amount} ang purchase cost kaysa sa kasalukuyang selling price.",

  "inventory.reviewSellingPrice": "Suriin ang selling price",

  "inventory.reason": "Reason",

  "inventory.reasonRequired": "Kailangan ang reason para sa stock adjustments.",

  "inventory.search": "Maghanap sa inventory",

  "inventory.searchExpiring": "Maghanap ng expiring lots",

  "inventory.selectLot": "Lot na babawasan",

  "inventory.selectLotPlaceholder": "Pumili ng lot",

  "inventory.sellable": "Sellable",

  "inventory.statusExpired": "Expired",

  "inventory.statusExpiresInDays": "Expires in {days} days",

  "inventory.statusExpiresToday": "Expires today",

  "inventory.statusOk": "OK",

  "inventory.statusGood": "Good",

  "inventory.enableExpirationTracking": "I-enable ang expiration tracking",

  "inventory.disableExpirationTracking": "I-disable ang tracking",

  "inventory.expirationTrackingOn": "Expiration tracking ON",

  "inventory.expirationTrackingOff": "Expiration tracking OFF",

  "inventory.expirationTrackingOnWithWarning": "Expiration tracking ON Ãƒâ€šÃ‚Â· {days}-day warning",

  "inventory.expirationTrackingEnabled": "Na-enable ang expiration tracking.",

  "inventory.expirationTrackingDisabled": "Na-disable ang expiration tracking.",

  "inventory.manageExpirationSettings": "I-manage ang expiration settings",

  "inventory.expirationSettingsTitle": "Expiration settings",
  "inventory.expirationSettingsTitleWithBranch": "Expiration tracking · {branchName}",
  "inventory.expirationSettingsEnableHint":
    "I-on ang expiration tracking para i-record ang expiry dates ng stock lots at near-expiry warnings.",

  "inventory.expirationSetupRequired": "Missing expiry",

  "inventory.expirationSetupRequiredDetail":

    "Naka-track ang expiration ng product na ito at may stock on hand, pero wala pang assigned na stock lots. Mag-assign ng expiry dates para tumugma sa kasalukuyang on-hand quantity.",

  "inventory.expirationPendingSummary":

    "{qty} {uom} on hand ang kailangan ng expiry dates bago maipakita ang Good / Near expiry / Expired.",

  "inventory.assignExpirationDates": "Assign expiry",

  "inventory.expirationLotsAssigned": "Na-assign ang expiration dates.",

  "inventory.viewStockLots": "Tingnan ang stock lots",

  "inventory.saveNearExpiryWarning": "I-save ang near-expiry warning",

  "inventory.expirationWarningSaved": "Na-save ang near-expiry warning.",

  "inventory.expirationWarningDaysInvalid": "Maglagay ng near-expiry warning na hindi bababa sa 1 araw.",

  "inventory.enableExpirationCopy":

    "Mayroon nang {qty} {uom} on hand ang product na ito. Mag-assign muna ng expiry dates sa existing stock bago i-enable ang tracking.",

  "inventory.enableExpirationCurrentStock": "Kasalukuyang stock",

  "inventory.enableExpirationQuantity": "Quantity",

  "inventory.enableExpirationExpiry": "Expiry date",

  "inventory.enableExpirationLotOptional": "Batch / Lot number (optional)",

  "inventory.enableExpirationAddRow": "Magdagdag ng isa pang expiry/batch",

  "inventory.enableExpirationAllocated": "Allocated {allocated} / {onHand}",

  "inventory.enableExpirationRemaining": "Natitira: {remaining}",

  "inventory.enableExpirationOverAllocated":

    "Ang allocated na {allocated} ay lumampas sa on-hand ({onHand}). Bawasan ang lot quantities.",

  "inventory.enableExpirationQuantityMax": "Max {max} para sa row na ito",

  "inventory.enableExpirationSubmitHint":

    "Maglagay ng expiry dates at i-allocate ang eksaktong {onHand} {uom} para ma-save.",

  "inventory.enableExpirationExpiryRequiredHint":

    "Kumpleto na ang quantity. Maglagay ng expiry date sa bawat lot para ma-save.",

  "inventory.enableExpirationAddDisabledHint":

    "Na-allocate na ang lahat ng on-hand stock. Bawasan muna ang quantity ng isang lot para magdagdag ng isa pang expiry/batch.",

  "inventory.enableExpirationSubmit": "Mag-assign ng expiration dates",

  "inventory.enableExpirationCancel": "Cancel",

  "inventory.enableExpirationPastWarning": "Nakaraan na ang expiry date na ito.",

  "inventory.enableExpirationRemoveRow": "Alisin",

  "inventory.disableExpirationBlocked":

    "Maaaring i-off lang ang expiration tracking kapag walang natitirang stock ang product.",

  "inventory.nearExpiryWarningLabel": "Near-expiry warning",

  "inventory.daysUnit": "araw",

  "inventory.stockAdjustment": "Stock adjustment",

  "inventory.adjustingAtBranch": "Ina-adjust ang stock sa: {name}",

  "inventory.stockDetails": "Stock details",

  "inventory.expirationDateRequiredLabel": "Expiry date",

  "inventory.batchLotNumber": "Batch / Lot number",

  "inventory.stockInExpiryHint":

    "Nire-record ang expiry bawat stock lot dahil maaaring magkaiba ang expiry date ng bawat delivery.",

  "inventory.deductFrom": "Deduct from",

  "inventory.deductAutoFefo": "Awtomatikong gamitin ang earliest-expiring stock",

  "inventory.deductChooseLot": "Pumili ng specific stock lot",

  "inventory.deductAutoHint":

    "Gagamitin ang stock na mauuna mag-expire maliban kung pipili ka ng lot. Earliest expiry first (FEFO).",

  "inventory.adjustQuantityRequired": "Quantity",

  "inventory.quantityRequired": "Maglagay ng quantity na mas malaki sa zero.",

  "inventory.lotQuantityExceeded":

    "Hindi maaaring lumampas ang quantity sa available amount ng napiling lot.",

  "inventory.addStock": "Magdagdag ng stock",

  "inventory.addStockHint":

    "Stock correction ? not a purchase. Use Direct Buy or PO receive to record purchase cost.",

  "inventory.expirationInventory": "Expiration inventory",

  "inventory.onHandSummary": "on hand",

  "inventory.stockLots": "Stock lots",

  "inventory.lotsEmptyHint": "Lalabas ang expiry details kapag natanggap ang stock.",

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

  "orders.deliveryAreaEmpty": "Walang naka-configure na delivery areas ang branch na ito.",

  "orders.deliveryAreaRequired": "Pumili ng delivery area para sa branch na ito.",

  "stockUse.title": "Stock Use",

  "stockUse.lede": "I-record ang stock na ginamit ng negosyo nang hindi gumagawa ng sale.",

  "stockUse.history": "Kasaysayan ng Stock Use",

  "stockUse.recordUse": "I-record ang use",

  "stockUse.recordTitle": "I-record ang Stock Use",

  "stockUse.detailLede": "Stock na ginamit ng negosyo.",

  "stockUse.backList": "Bumalik sa Stock Use",

  "stockUse.reason": "Dahilan",

  "stockUse.reason.internalOperations": "Operasyon ng negosyo",

  "stockUse.reason.staffUse": "Gamit ng staff",

  "stockUse.reason.sampleOrTesting": "Sample / testing",

  "stockUse.reason.other": "Iba pa",

  "stockUse.notes": "Mga tala",

  "stockUse.notesOptional": "Opsyonal",

  "stockUse.quantityUsed": "Dami ng ginamit",

  "stockUse.available": "Available",
  "stockUse.remaining": "Natira",

  "stockUse.addProduct": "Magdagdag ng product",

  "stockUse.removeLine": "Alisin",

  "stockUse.usedByBusiness": "Ginamit ng negosyo",

  "stockUse.notASale": "Hindi ito gumagawa ng sale.",

  "stockUse.insufficientStock": "Kulang ang stock",

  "stockUse.onlyAvailable": "{quantity} lang ang available.",

  "stockUse.recordedSuccessfully": "Matagumpay na nai-record",

  "stockUse.reference": "Reference",

  "stockUse.usedStock": "Ginamit na stock",

  "stockUse.filterInternalUse": "Internal use",

  "stockUse.filterAllStock": "Lahat ng stock",

  "stockUse.searchProducts": "Maghanap ng products",

  "stockUse.empty": "Wala pang stock use",

  "stockUse.emptyDetail": "I-record dito ang stock na ginamit ng negosyo.",

  "stockUse.draftEmpty": "Magdagdag ng kahit isang product.",

  "stockUse.noProducts": "Walang nakitang product",

  "stockUse.noProductsDetail": "Subukan ang ibang search o All stock.",

  "stockUse.loading": "Nilo-load ang stock use?",

  "stockUse.errorTitle": "Stock Use",

  "stockUse.loadFailed": "Hindi ma-load ang stock use.",

  "stockUse.notFound": "Hindi makita ang stock use.",

  "stockUse.manageDenied": "Wala kang permiso para mag-record ng stock use.",

  "stockUse.offline": "Kailangan ng online connection ang stock use.",

  "stockUse.invalidQuantity": "Maglagay ng quantity na higit sa zero.",

  "stockUse.saveFailed": "Hindi ma-record ang stock use.",

  "stockUse.recording": "Nire-record?",

  "stockUse.void": "I-void",

  "stockUse.voiding": "Vino-void?",

  "stockUse.voidConfirm": "I-void ang stock use na ito at ibalik ang inventory?",

  "stockUse.voidFailed": "Hindi ma-void ang stock use.",

  "stockUse.status.posted": "Posted",

  "stockUse.status.voided": "Voided",

  "stockUse.linesCount": "{count} items",

  "stockUse.estimatedCost": "Tinatayang stock cost",

  "stockUse.prevPage": "Previous",

  "stockUse.nextPage": "Next",

  "stockUse.pageOf": "Page {page} of {pages}",

  "wasteLoss.title": "Waste / Loss",

  "wasteLoss.lede": "I-record ang spoiled, expired, damaged, o nawawalang stock nang hindi gumagawa ng sale.",

  "wasteLoss.history": "Kasaysayan ng Waste / Loss",

  "wasteLoss.recordWasteLoss": "I-record ang waste / loss",

  "wasteLoss.recordTitle": "I-record ang Waste / Loss",

  "wasteLoss.recordExpiredTitle": "I-record ang expired stock",

  "wasteLoss.detailLede": "Stock na na-write off bilang waste o loss.",

  "wasteLoss.backList": "Bumalik sa Waste / Loss",

  "wasteLoss.backToExpiration": "Bumalik sa Expiration",

  "wasteLoss.lotLabel": "Lot",

  "wasteLoss.expiredOn": "Expired",

  "wasteLoss.availableInLot": "Available sa lot na ito",

  "wasteLoss.confirmPhysicalQuantity":

    "I-confirm ang physical quantity bago i-record. Mare-record ang napiling dami bilang expired waste.",

  "wasteLoss.noStockRemainsInLot": "Wala nang stock sa lot na ito.",

  "wasteLoss.lotNoLongerAvailable": "Hindi na available ang lot na ito.",

  "wasteLoss.lotNoLongerExpired":

    "Hindi na marked as expired ang lot na ito. Suriin ang reason at quantity bago i-record.",

  "wasteLoss.expiredWriteOffHint":

    "Naka-set sa Expired ang reason para sa lot na ito. Puwede mong baguhin kung mas angkop ang ibang waste reason.",

  "wasteLoss.reason": "Dahilan",

  "wasteLoss.reason.spoiled": "Spoiled",

  "wasteLoss.reason.expired": "Expired",

  "wasteLoss.reason.damaged": "Damaged",

  "wasteLoss.reason.broken": "Broken",

  "wasteLoss.reason.spillage": "Spillage",

  "wasteLoss.reason.missingOrShrinkage": "Missing / shrinkage",

  "wasteLoss.reason.other": "Iba pa",

  "wasteLoss.notes": "Mga tala",

  "wasteLoss.notesOptional": "Opsyonal",

  "wasteLoss.notesRequired": "Kailangan ang notes kapag Other ang dahilan.",

  "wasteLoss.notesRequiredPlaceholder": "Kailangan para sa Other",

  "wasteLoss.quantityWasted": "Dami",

  "wasteLoss.available": "Available",
  "wasteLoss.remaining": "Natira",

  "wasteLoss.addProduct": "Magdagdag ng product",

  "wasteLoss.removeLine": "Alisin",

  "wasteLoss.wastedStock": "Wasted stock",

  "wasteLoss.lines": "Mga linya",

  "wasteLoss.notASale": "Hindi ito gumagawa ng sale.",

  "wasteLoss.insufficientStock": "Kulang ang stock",

  "wasteLoss.onlyAvailable": "{quantity} lang ang available.",

  "wasteLoss.recordedSuccessfully": "Matagumpay na nai-record",

  "wasteLoss.reference": "Reference",

  "wasteLoss.searchProducts": "Maghanap ng products",

  "wasteLoss.empty": "Wala pang waste / loss",

  "wasteLoss.emptyDetail": "I-record dito ang spoiled, expired, o damaged stock.",

  "wasteLoss.draftEmpty": "Magdagdag ng kahit isang product.",

  "wasteLoss.noProducts": "Walang nakitang product",

  "wasteLoss.noProductsDetail": "Subukan ang ibang search.",

  "wasteLoss.loading": "Nilo-load ang waste / loss?",

  "wasteLoss.errorTitle": "Waste / Loss",

  "wasteLoss.loadFailed": "Hindi ma-load ang waste / loss.",

  "wasteLoss.notFound": "Hindi makita ang waste / loss.",

  "wasteLoss.manageDenied": "Wala kang permiso para mag-record ng waste / loss.",

  "wasteLoss.offline": "Kailangan ng online connection ang waste / loss.",

  "wasteLoss.invalidQuantity": "Maglagay ng quantity na higit sa zero.",

  "wasteLoss.saveFailed": "Hindi ma-record ang waste / loss.",

  "wasteLoss.recording": "Nire-record?",

  "wasteLoss.void": "I-void",

  "wasteLoss.voiding": "Vino-void?",

  "wasteLoss.voidConfirm": "I-void ang waste / loss na ito at ibalik ang inventory?",

  "wasteLoss.voidFailed": "Hindi ma-void ang waste / loss.",

  "wasteLoss.status.posted": "Posted",

  "wasteLoss.status.voided": "Voided",

  "wasteLoss.linesCount": "{count} items",

  "wasteLoss.estimatedCost": "Tinatayang cost",

  "wasteLoss.costStatus": "Cost status",

  "wasteLoss.costComplete": "Complete",

  "wasteLoss.costPartial": "Partial",

  "wasteLoss.costUnavailable": "Unavailable",

  "wasteLoss.costPartialDetail": "May ilang line cost na unavailable.",

  "wasteLoss.costUnavailableDetail": "Unavailable ang cost para sa record na ito.",

  "wasteLoss.lineCostUnavailable": "Cost unavailable",

  "wasteLoss.selectLot": "Pumili ng lot",

  "wasteLoss.lotRequired": "Pumili ng lot para sa expiry-tracked products.",

  "wasteLoss.lotQuantityExceeded": "{quantity} lang ang available sa napiling lot.",

  "wasteLoss.expiredLotsFirst": "Una ang expired lots. Piliin ang lot na i-write off.",

  "wasteLoss.prevPage": "Previous",

  "wasteLoss.nextPage": "Next",

  "wasteLoss.pageOf": "Page {page} of {pages}",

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

  "transfer.cancel": "Kanselahin ang transfer",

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
  "transfer.itemsEmptyDetail": "Maghanap o mag-browse ng produkto mula sa source branch para magdagdag ng linya.",
  "transfer.findProducts": "Maghanap ng produkto",
  "transfer.closeFindProducts": "Isara",
  "transfer.detailsTitle": "Detalye ng transfer",

  "transfer.listSection": "Transfers",

  "transfer.receiveConfirmTitle": "Receive transfer?",

  "transfer.receiveFinalConfirmDetail":

    "Receiving this transfer is final. Verify the quantities before confirming.",

  "transfer.receiveWaveConfirmDetail":
    "Kumpirmahin ang receive-now na dami para sa resibong ito. Maaari mong tanggapin ang natitira mamaya o isara ang natitira na may dahilan.",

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

  "transfer.dispatch": "I-dispatch ang transfer",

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

  "transfer.filter.incoming": "Papasok",

  "transfer.filter.outgoing": "Palabas",

  "transfer.filter.status": "Status",

  "transfer.fromBranch": "From",

  "transfer.invalidQuantity": "Enter a quantity greater than zero.",

  "transfer.invalidReceivedQuantity": "Received quantity must be between zero and the sent quantity.",

  "transfer.receivedExceedsSent": "Received quantity cannot exceed sent quantity ({sent}).",
  "transfer.receiveExceedsOutstanding":
    "Ang receive now ay hindi maaaring lumampas sa outstanding na dami ({outstanding}).",
  "transfer.invalidReceiveNowQuantity":
    "Ang receive now ay dapat nasa pagitan ng zero at outstanding na dami.",
  "transfer.receiveRequiresPositiveQty":
    "Maglagay ng receive-now na dami na mas mataas sa zero sa kahit isang linya.",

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

  "transfer.lede": "Ilipat ang stock sa pagitan ng mga branch sa inyong organisasyon.",

  "transfer.linesCount": "{count} items",

  "transfer.loadFailed": "Could not load transfers.",

  "transfer.loading": "Loading transfers...",

  "transfer.lot": "Lot",

  "transfer.lotRequired": "Select a source lot for expiration-tracked products.",

  "transfer.manageDenied": "You do not have permission to manage inventory transfers.",

  "transfer.new": "Bagong transfer",

  "transfer.newLede": "Create a draft transfer from your current branch, then dispatch when ready.",

  "transfer.newTitle": "New Inventory Transfer",

  "transfer.nextPage": "Next",

  "transfer.noProducts": "No matching tracked products",

  "transfer.noProductsDetail": "Only active tracked products can be transferred.",

  "transfer.notes": "Notes",

  "transfer.notesOptional": "Optional",

  "transfer.notFound": "Transfer was not found.",

  "transfer.offline": "Kailangan ng online connection ang inventory transfers.",

  "transfer.pageOf": "Page {page} of {pages}",

  "transfer.partiallyReceivedSuccess": "Transfer recorded as partially received. Review the recorded differences.",

  "transfer.prevPage": "Previous",

  "transfer.product": "Product",

  "transfer.quantity": "Quantity",

  "transfer.receive": "Tanggapin ang transfer",

  "transfer.received": "Received",

  "transfer.receivedAt": "Received at",

  "transfer.receivedSuccess": "Transfer received. Inventory was added to {destination}.",

  "transfer.receiveFinalHint": "Receiving this transfer is final. Verify the quantities before confirming.",
  "transfer.receiveWaveHint":
    "Ilagay kung magkano ang tinatanggap sa resibong ito. Maaaring tanggapin mamaya ang outstanding o isara ito na may discrepancy reason.",
  "transfer.receiveWaveSuccess": "Naitala ang resibo. Suriin ang na-update na dami sa transfer.",
  "transfer.receiveRemainingTitle": "Tanggapin ang natitira",
  "transfer.receiveRemaining": "Tanggapin ang natitira",
  "transfer.previouslyReceived": "Naunang natanggap",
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
  "transfer.closedShort": "Isasarang kulang",
  "transfer.closeRemainder": "Isara ang natitira",
  "transfer.closeRemainderTitle": "Isara ang natitirang dami?",
  "transfer.closeRemainderBody":
    "Itala kung bakit hindi na matatanggap ang outstanding na dami. Isasara ang transfer na may discrepancy.",
  "transfer.closeRemainderConfirm": "Isara ang natitira",
  "transfer.closingRemainder": "Isinasara…",
  "transfer.closeRemainderSuccess":
    "Isinara ang transfer na may discrepancy. Naitala ang outstanding na dami.",
  "transfer.closeRemainderFailedTitle": "Hindi maisara ang natitirang dami",

  "transfer.receiveTitle": "Receive transfer",

  "transfer.receiving": "Receiving...",

  "transfer.remove": "Remove",

  "transfer.requiresTwoBranches": "Kailangan ng hindi bababa sa dalawang branch ang inventory transfers.",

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

  "transfer.status.inTransit": "Nasa transit",

  "transfer.status.partiallyReceived": "Bahagyang natanggap",

  "transfer.status.received": "Received",
  "transfer.status.closedWithDiscrepancy": "Discrepancy",
  "transfer.byPartiallyReceived": "Bahagyang natanggap ni {name}",
  "transfer.byClosedWithDiscrepancy": "Isinara ni {name}",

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
  "transfer.activity.receipt": "Naitala ang resibo",
  "transfer.activity.receiptDetail": "Naitala ng destination branch ang resibo #{sequence}.",
  "transfer.activity.receiptGood": "Good {qty}",
  "transfer.activity.receiptDamaged": "Damaged {qty}",
  "transfer.activity.receiptMissing": "Missing {qty}",
  "transfer.activity.closedRemainder": "Isinara ang natitira",
  "transfer.activity.closedRemainderDetail":
    "Isinara ang outstanding na dami na may discrepancy reason.",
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

  "stockCount.title": "Stock Count",

  "stockCount.lede": "Bilangin ang pisikal na stock at i-reconcile ang pagkakaiba sa inventory ng organisasyon.",

  "stockCount.orgScopeNote": "Stock count para kay {name}. Kapag natapos, ia-adjust ang branch na ito; ang kabuuang org ay magbabago ayon sa variance lang.",

  "stockCount.branchRequired": "Pumili muna ng workspace branch bago magsimula ng stock count.",

  "stockCount.new": "Bagong stock count",

  "stockCount.newTitle": "Bagong Stock Count",

  "stockCount.newLede": "Pumili ng produkto, i-save ang draft, pagkatapos magsimulang magbilang.",

  "stockCount.createFirst": "Gumawa ng unang stock count",

  "stockCount.backList": "Bumalik sa Stock Counts",

  "stockCount.backToCount": "Bumalik sa bilang",

  "stockCount.countPeriod": "Panahon ng bilang",

  "stockCount.period.weekly": "Lingguhan",

  "stockCount.period.monthly": "Buwanan",

  "stockCount.period.quarterly": "Quarterly",

  "stockCount.period.annual": "Taunan",

  "stockCount.period.custom": "Pasadya",

  "stockCount.fieldTitle": "Pangalan ng bilang",

  "stockCount.titleSuggestedHint": "Iminungkahing pangalan ? puwede mong i-edit.",

  "stockCount.titleRequired": "Maglagay ng pamagat para sa stock count na ito.",

  "stockCount.countDate": "Petsa ng bilang",

  "stockCount.countNumber": "Numero ng bilang",

  "stockCount.draftNumber": "Draft",

  "stockCount.notes": "Mga tala",

  "stockCount.notesOptional": "Opsyonal",

  "stockCount.productsToCount": "Mga produktong bilangin",

  "stockCount.products": "produkto",

  "stockCount.addProducts": "Magdagdag ng produkto",

  "stockCount.addProduct": "Idagdag",

  "stockCount.alreadyAdded": "Naidagdag na",

  "stockCount.removeProduct": "Alisin",

  "stockCount.countAll": "Bilangin lahat ng tracked products",

  "stockCount.countAllCapped": "Ang unang {max} tracked products lang ang naidagdag (limit ng server).",

  "stockCount.loadingAll": "Naglo-load ng produkto?",

  "stockCount.noTrackedProducts": "Walang nakitang tracked inventory products.",

  "stockCount.maxLines": "Hanggang {max} produkto lang ang maaaring isama sa stock count.",

  "stockCount.searchProducts": "Maghanap ayon sa pangalan, SKU, o barcode",

  "stockCount.searchCountNumber": "Hanapin ang numero ng bilang",

  "stockCount.searchWithinCount": "Maghanap ng produkto sa bilang na ito",

  "stockCount.saveDraft": "I-save ang draft",

  "stockCount.saving": "Sine-save?",

  "stockCount.saveFailed": "Hindi ma-save ang stock count.",

  "stockCount.draftEmpty": "Magdagdag ng kahit isang tracked product.",

  "stockCount.empty": "Wala pang stock count",

  "stockCount.emptyDetail": "Gumawa ng stock count para i-reconcile ang pisikal na inventory.",

  "stockCount.loading": "Naglo-load ng stock counts?",

  "stockCount.errorTitle": "Stock Count",

  "stockCount.loadFailed": "Hindi ma-load ang stock counts.",

  "stockCount.notFound": "Hindi nahanap ang stock count.",

  "stockCount.manageDenied": "Wala kang permiso na mag-manage ng stock counts.",

  "stockCount.offline": "Kailangan ng online connection ang stock count.",

  "stockCount.actionFailed": "Hindi ma-update ang stock count.",

  "stockCount.invalidQuantity": "Maglagay ng dami na zero o mas mataas.",

  "stockCount.allMustBeCounted": "Ilagay ang pisikal na bilang para sa bawat produkto bago kumpletuhin.",

  "stockCount.noProducts": "Walang tumugmang inventory products",

  "stockCount.noProductsDetail": "Tracked products lang ang maaaring bilangin. Subukan ang ibang search.",

  "stockCount.noMatchingLines": "Walang tumugmang linya",

  "stockCount.noMatchingLinesDetail": "Subukan ang ibang search o filter.",

  "stockCount.status.draft": "Draft",

  "stockCount.status.inProgress": "Kasalukuyang ginagawa",

  "stockCount.status.completed": "Tapos na",

  "stockCount.status.cancelled": "Kinansela",

  "stockCount.filter.all": "Lahat",

  "stockCount.filter.status": "Status",

  "stockCount.filter.lines": "Mga filter ng linya",

  "stockCount.filter.notCounted": "Hindi pa nabibilang",

  "stockCount.filter.hasDifference": "May pagkakaiba",

  "stockCount.filter.matched": "Tugma",

  "stockCount.linesCount": "{count} produkto",

  "stockCount.productsWithDifferences": "{count} may pagkakaiba",

  "stockCount.started": "Nagsimula",

  "stockCount.completed": "Natapos",

  "stockCount.cancelled": "Kinansela",

  "stockCount.prevPage": "Nakaraan",

  "stockCount.nextPage": "Susunod",

  "stockCount.pageOf": "Pahina {page} ng {pages}",

  "stockCount.edit": "I-edit",

  "stockCount.editProductsHint": "Para baguhin ang mga produkto sa draft, alisin sa ibaba o gumawa ng bagong count.",

  "stockCount.start": "Simulan ang stock count",

  "stockCount.startConfirm": "Simulan ang stock count?\n\nKukunin ang kasalukuyang system quantities bilang reference.\nPagkatapos ay ilagay ang pisikal na bilang.",

  "stockCount.cancel": "Kanselahin ang stock count",

  "stockCount.cancelConfirm": "Kanselahin ang stock count?\n\nMananatili ito sa history bilang Cancelled at hindi magbabago ang inventory.",

  "stockCount.saveProgress": "I-save ang progreso",

  "stockCount.reviewComplete": "I-review at kumpletuhin",

  "stockCount.reviewTitle": "Review ng Stock Count",

  "stockCount.reviewLede": "Kumpirmahin ang mga pagkakaiba bago ma-adjust ang inventory.",

  "stockCount.complete": "Kumpletuhin ang stock count",

  "stockCount.completing": "Kinukumpleto?",

  "stockCount.completeConfirm": "Kapag kinumpleto ang stock count na ito, ia-adjust ang inventory sa mga pisikal na dami na inilagay.",

  "stockCount.product": "Produkto",
  "stockCount.unit": "Unit",
  "stockCount.systemStock": "System stock",

  "stockCount.systemQuantity": "System quantity",

  "stockCount.physicalCount": "Pisikal na bilang",

  "stockCount.countedQuantity": "Nabilang na dami",

  "stockCount.difference": "Pagkakaiba",

  "stockCount.matched": "Tugma",

  "stockCount.lowerThanSystem": "Mas mababa sa system",

  "stockCount.higherThanSystem": "Mas mataas sa system",

  "stockCount.productsCounted": "{count} produktong nabilang",

  "stockCount.productsRemaining": "{count} natitira",

  "stockCount.allProductsCounted": "Lahat ng produkto ay nabilang",

  "stockCount.progressCounted": "{counted} sa {total} ang nabilang",

  "stockCount.inventoryWillAdjust": "Ia-adjust ang inventory kapag nakumpleto ang bilang na ito.",

  "stockCount.noAdjustment": "Walang adjustment",

  "stockCount.inventoryReconciled": "Na-reconcile ang inventory",

  "stockCount.createdSuccess": "Nagawa ang stock count draft",

  "stockCount.startedSuccess": "Nagsimula ang stock count",

  "stockCount.progressSaved": "Na-save ang progreso",

  "stockCount.draftSaved": "Na-save ang draft",

  "stockCount.completedSuccess": "Nakumpleto ang stock count. Na-reconcile ang inventory.",

  "stockCount.cancelledSuccess": "Kinansela ang stock count",

  "production.title": "Produksyon",

  "production.lede": "Gumawa ng produkto mula sa mga materyal at tingnan ang history.",

  "production.homeProduce": "Gumawa",

  "production.homeSetups": "Recipes",

  "production.homeHistory": "History",

  "production.offline": "Kailangan ng online connection ang produksyon.",

  "production.onlineOnly": "Online-only ang produksyon.",

  "production.errorTitle": "Produksyon",

  "production.manageDenied": "Wala kang permiso para mag-manage ng produksyon.",

  "production.loading": "Naglo-load ang produksyon?",

  "production.backHome": "Bumalik sa Produksyon",

  "production.backSetups": "Back to Recipes",

  "production.backRuns": "Bumalik sa History",

  "production.setups.title": "Mga production setup",

  "production.setups.lede": "I-define kung anong mga materyal ang gumagawa ng produkto.",

  "production.setups.detailLede": "Recipe / production definition.",

  "production.setups.formLede": "Piliin ang output product at mga materyal.",

  "production.setups.empty": "Wala pang production setup",

  "production.setups.emptyDetail": "Gumawa muna ng setup bago mag-produce.",

  "production.setups.new": "Bagong setup",

  "production.setups.edit": "I-edit ang setup",

  "production.setups.name": "Pangalan ng setup",

  "production.setups.outputProduct": "Output product",

  "production.setups.outputQuantity": "Output quantity",

  "production.setups.materials": "Mga materyal",

  "production.setups.addMaterial": "Magdagdag ng materyal",

  "production.setups.addIngredient": "+ Magdagdag ng sangkap",
  "production.setups.closeIngredientPicker": "Isara",
  "production.setups.tableIngredient": "Sangkap",
  "production.setups.tableQty": "Dami",
  "production.setups.tableUnit": "Yunit",
  "production.setups.tableAvailable": "Available",
  "production.setups.tableActions": "Mga aksyon",
  "production.setups.availableShort": "Available {qty} {uom}",

  "production.setups.removeMaterial": "Alisin",

  "production.setups.materialQuantity": "Dami ng materyal",

  "production.setups.search": "Maghanap ng setup",

  "production.setups.searchOutput": "Maghanap ng output product",

  "production.setups.searchMaterial": "Maghanap ng materyal",

  "production.setups.componentsCount": "{count} materyal",

  "production.setups.revision": "Rev {revision}",

  "production.setups.revisionLabel": "Revision",

  "production.setups.setActive": "I-activate",

  "production.setups.setInactive": "I-deactivate",

  "production.setups.save": "I-save ang setup",

  "production.setups.saving": "Sinese-save?",

  "production.setups.saveFailed": "Hindi ma-save ang production setup.",

  "production.setups.loadFailed": "Hindi ma-load ang mga production setup.",

  "production.setups.notFound": "Hindi nahanap ang production setup.",

  "production.setups.invalidQuantity": "Maglagay ng dami na mas malaki sa zero.",

  "production.setups.needName": "Maglagay ng pangalan ng setup.",

  "production.setups.needOutput": "Pumili ng output product.",

  "production.setups.needMaterials": "Magdagdag ng kahit isang materyal.",

  "production.setups.status.active": "Active",

  "production.setups.status.inactive": "Inactive",

  "production.setups.noProducts": "Walang nakitang product",

  "production.setups.noProductsDetail": "Subukan ang ibang search.",

  "production.setups.selectProduct": "Piliin",

  "production.setups.changeProduct": "Palitan ang product",

  "production.setups.draftEmpty": "Magdagdag ng mga materyal para sa output.",
  "production.setups.searchMaterialPlaceholder": "Maghanap ng materyal, SKU o barcode...",
  "production.setups.selectedMaterials": "Mga napiling materyal",
  "production.setups.selectedCount": "{count} materyal ang napili",
  "production.setups.materialSelected": "Napili",
  "production.setups.editMaterial": "I-edit",
  "production.setups.requiredQuantity": "Kinakailangang dami",
  "production.setups.duplicateMaterial": "Napili na ang materyal na iyon.",
  "production.setups.materialAsOutputForbidden": "Hindi maaaring gamitin ang output product bilang materyal.",
  "production.setups.noEligibleMaterials": "Walang eligible na materyal",
  "production.setups.noEligibleMaterialsDetail": "Markahan ang produkto bilang ingredient (Can be used as ingredient) sa catalog.",
  "production.setups.noProductionIngredientsYet": "Wala pang production ingredients.",
  "production.setups.noProductionIngredientsDetail": "Markahan muna ang produkto bilang \"Can be used as production ingredient\" sa Products. Kailangan ang inventory tracking para sa ingredients.",
  "production.setups.manageProducts": "Manage products",
  "production.setups.materialNotEligible": "Mga tracked production ingredient lang ang puwedeng idagdag. I-configure muna ang produkto sa Products.",
  "production.setups.loadMoreMaterials": "Mag-load pa ng materyal",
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

  "production.produce.title": "Gumawa",

  "production.produce.lede": "Gamitin ang setup para gawing stock ang mga materyal.",

  "production.produce.selectSetup": "Production setup",

  "production.produce.chooseSetup": "Pumili ng setup",

  "production.produce.noActiveSetups": "I-activate o gumawa muna ng setup.",

  "production.produce.outputQuantity": "Output quantity",

  "production.produce.scaleHint": "Sumusunod ang dami ng materyal sa output. Baguhin ang actual kung kailangan.",

  "production.produce.materials": "Mga materyal na ginamit",

  "production.produce.expected": "Expected",

  "production.produce.actual": "Actual",

  "production.produce.available": "Available",

  "production.produce.availabilityOk": "Sapat ang stock para sa expected use.",
  "production.produce.required": "Kailangan",
  "production.produce.shortBy": "Kulang ng {quantity}",
  "production.produce.cannotProduce": "Hindi makapag-produce ng {qty}.",
  "production.produce.cannotProduceShortage": "Hindi makapag-produce ? kulang ang stock ng isa o higit pang ingredient.",
  "production.produce.addIngredient": "+ Magdagdag ng ingredient",
  "production.produce.extraBadge": "Extra (run na ito lang)",
  "production.produce.extraExceedsAvailable": "Lampas sa available stock ang {name} ({available}).",
  "production.produce.standardOutput": "Standard output",
  "production.produce.ingredientsCountLabel": "mga ingredient",
  "production.produce.maxProducible": "Maximum na mapoproduce sa current stock: {qty}",
  "production.produce.successToast": "Na-produce: {qty} {name}.",
  "production.produce.submitWithQty": "I-produce ang {qty}",

  "production.produce.availabilityShort": "Available lang ang {quantity}.",

  "production.produce.notes": "Notes",

  "production.produce.reference": "Reference",

  "production.produce.expiration": "Expiration date ng output",

  "production.produce.expirationRequired": "Kailangan ang expiration date para sa produced item na ito.",

  "production.produce.lotNumber": "Lot / batch number",

  "production.produce.optional": "Optional",

  "production.produce.submit": "I-record ang produksyon",

  "production.produce.submitting": "Nire-record?",

  "production.produce.saveFailed": "Hindi ma-record ang produksyon.",

  "production.produce.invalidQuantity": "Maglagay ng dami na mas malaki sa zero.",

  "production.runs.title": "History ng produksyon",

  "production.runs.lede": "Mga nai-post na production run.",

  "production.runs.empty": "Wala pang production run",

  "production.runs.emptyDetail": "Mag-produce mula sa setup para makita ang history.",

  "production.runs.loadFailed": "Hindi ma-load ang history ng produksyon.",

  "production.runs.notFound": "Hindi nahanap ang production run.",

  "production.runs.detailLede": "Mga materyal at nai-post na output.",

  "production.runs.materials": "Mga materyal",

  "production.runs.output": "Output",

  "production.runs.totalMaterialCost": "Kabuuang material cost",

  "production.runs.outputUnitCost": "Output unit cost",

  "production.runs.costStatus": "Cost status",

  "production.runs.costComplete": "Complete",

  "production.runs.costPartial": "Partial",

  "production.runs.costUnavailable": "Unavailable",

  "production.runs.void": "Void",

  "production.runs.voiding": "Vino-void?",

  "production.runs.voidConfirm": "I-void ang production run na ito at i-reverse ang inventory?",

  "production.runs.voidFailed": "Hindi ma-void ang production run.",

  "production.runs.status.posted": "Posted",

  "production.runs.status.voided": "Voided",

  "production.runs.prevPage": "Previous",

  "production.runs.nextPage": "Next",

  "production.runs.pageOf": "Page {page} of {pages}",

  "openingStock.title": "Opening stock",

  "openingStock.optional": "Optional",

  "openingStock.addNow": "Add opening stock now",

  "openingStock.helper": "You can start with zero stock and receive inventory later.",

  "openingStock.quantity": "Opening quantity",

  "openingStock.unitCost": "Unit purchase cost",

  "openingStock.unitCostHelper": "What you paid per base inventory unit ? not the selling price.",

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

  "incomingOrders.accept": "Tanggapin ang order",

  "incomingOrders.actionFailed": "Hindi ma-update ang order na ito.",

  "incomingOrders.backList": "Bumalik sa incoming orders",

  "incomingOrders.buyer": "Buyer",

  "incomingOrders.buyerUnknown": "Connected buyer",

  "incomingOrders.compact": "Incoming orders ({count})",

  "incomingOrders.decline": "Tanggihan",

  "incomingOrders.declineNote": "Tala (opsyonal)",

  "incomingOrders.declineReason": "Dahilan ng pagtanggi",

  "incomingOrders.declineReason.cannotFulfillQuantity": "Hindi makumpleto ang dami",

  "incomingOrders.declineReason.other": "Iba pa",

  "incomingOrders.declineReason.outOfStock": "Walang stock",

  "incomingOrders.declineReason.priceOrOrderIssue": "Problema sa presyo o order",

  "incomingOrders.declineReason.unableToFulfill": "Hindi matupad",

  "incomingOrders.declineReasonOptional": "Opsyonal",

  "incomingOrders.deliverTo": "Ihatid / tuparin mula sa",

  "incomingOrders.detailLede": "Suriin ang order snapshot mula sa buyer. Ang pagtanggap ay hindi nagbabago ng inventory.",
  "incomingOrders.shortageWarning": "Requested quantity exceeds available stock.",
  "incomingOrders.shortageExample": "Requested {requested} / Available stock {atp} â€” confirm {confirm} or propose changes.",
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

  "incomingOrders.empty": "Wala pang incoming orders",

  "incomingOrders.emptyHelp": "Ang mga purchase order mula sa connected buyers ay lilitaw dito.",

  "incomingOrders.filterAccepted": "Tinanggap",

  "incomingOrders.filterAll": "Lahat",

  "incomingOrders.filterCompleted": "Tapos na",

  "incomingOrders.filterDeclined": "Tinanggihan",

  "incomingOrders.filterPending": "Nakabinbin",

  "incomingOrders.filterPreparing": "Inihahanda",

  "incomingOrders.lede": "Mga purchase order mula sa connected buyers. Hiwalay sa connection requests.",

  "incomingOrders.loadFailed": "Hindi ma-load ang incoming orders.",

  "incomingOrders.markReady": "Markahan bilang handa",
  "incomingOrders.markReadyRemaining": "Markahan ang natitira bilang handa",
  "incomingOrders.prepareRemaining": "Ihanda ang natitira",
  "incomingOrders.prepareRemainingItems": "Ihanda ang natitirang items",
  "incomingOrders.closeRemaining": "Isara ang natitira",
  "incomingOrders.closeRemainingTitle": "Isara ang natitirang dami?",
  "incomingOrders.closeRemainingBody":
    "Kakanselahin ang natitirang items at tatapusin ang purchase order base sa mga goods na talagang natanggap.",
  "incomingOrders.closeRemainingReason": "Dahilan",
  "incomingOrders.closeRemainingConfirm": "Isara ang natitira",
  "incomingOrders.goodReceivedValue": "Halaga ng good received",
  "incomingOrders.remainingCancelledValue": "Natitirang qty/halaga na kakanselahin",
  "incomingOrders.paymentReceived": "Natanggap na bayad",
  "incomingOrders.refundDue": "Refund due",
  "incomingOrders.statusCompletedRemainingCancelled": "Tapos Â· Kinansela ang natitirang dami",
  "incomingOrders.statusReceivedAwaitingPayment": "Natanggap · Hinihintay ang bayad",
  "incomingOrders.awaitingPaymentTitle": "Hinihintay ang bayad",
  "incomingOrders.awaitingPaymentSellerBody":
    "Kinumpirma na ng buyer ang pagtanggap. Kumpirmahin ang bayad na nakolekta para matapos ang order.",
  "incomingOrders.awaitingPaymentBuyerBody":
    "Natanggap na ang mga item. Kailangan pang kumpirmahin ng supplier ang bayad bago matapos ang order.",
  "incomingOrders.remainingDue": "Natitirang babayaran",
  "incomingOrders.confirmPayment": "Kumpirmahin ang bayad",
  "incomingOrders.confirmPaymentTitle": "Kumpirmahin ang natanggap na bayad",
  "incomingOrders.confirmPaymentBody":
    "Itala ang aktwal na nakolektang halaga. Kung bahagya lang, mananatiling hinihintay ang bayad.",
  "incomingOrders.settlementAmount": "Halagang natanggap",
  "incomingOrders.settlementMethod": "Paraan ng bayad",
  "incomingOrders.settlementReference": "Reference",
  "incomingOrders.settlementCheckCleared": "Cleared na ang tseke",
  "incomingOrders.sellerRemarks": "Paalala ng supplier",
  "incomingOrders.buyerReceiptRemarks": "Paalala ng buyer sa pagtanggap",
  "incomingOrders.settlementConfirmed": "Kumpirmado ang bayad",
  "incomingOrders.shortClosed": "Short closed",
  "incomingOrders.finalAcceptedValue": "Pinal na tinanggap na halaga",
  "incomingOrders.balanceDue": "Balance due",
  "incomingOrders.ordered": "In-order",
  "incomingOrders.cancelledRemaining": "Kinanselang natitira",
  "incomingOrders.totalRemaining": "Kabuuang natitira",
  "incomingOrders.fulfillmentProgress": "Progreso ng fulfillment",
  "incomingOrders.latestReceipt": "Pinakabagong goods receipt",
  "incomingOrders.receiptHistory": "Kasaysayan ng receipt",
  "incomingOrders.viewReceiptDetails": "Tingnan ang detalye ng receipt",
  "incomingOrders.receiptDetailTitle": "Goods receipt",
  "incomingOrders.receiptNotFound": "Hindi nahanap ang goods receipt.",
  "incomingOrders.noBuyerReceipts": "Wala pang goods receipt ang buyer.",
  "incomingOrders.loadMoreReceipts": "Mag-load pa",
  "incomingOrders.receiptPosted": "Nai-post",
  "incomingOrders.receiptVoided": "Na-void",
  "incomingOrders.colOrdered": "Na-order",
  "incomingOrders.colGoodReceived": "Good received",
  "incomingOrders.colDamaged": "Sira / damaged",
  "incomingOrders.colMissing": "Missing / hindi na-deliver",
  "incomingOrders.colRemainingValue": "Natitirang value",

  "incomingOrders.noMatch": "Walang tumugmang order",

  "incomingOrders.noMatchHelp": "Subukan ang ibang pangalan ng buyer o PO number.",

  "incomingOrders.notFound": "Hindi nahanap ang incoming order.",

  "incomingOrders.orderDate": "Petsa ng order",
  "incomingOrders.orderInfoTitle": "Impormasyon ng order",
  "incomingOrders.orderTotal": "Order total",

  "incomingOrders.review": "Suriin ang order",

  "incomingOrders.search": "Maghanap ayon sa buyer o PO number",

  "incomingOrders.startPreparing": "Simulang ihanda",

  "incomingOrders.payBeforeConfirmTitle": "Confirm buyer payment",
  "incomingOrders.payBeforeConfirmBody":
    "Confirm you received the buyer's payment before starting fulfillment.",
  "incomingOrders.confirmPayBeforePayment": "Confirm payment received",
  "incomingOrders.buyerPaymentSubmitted": "Buyer submitted payment",
  "incomingOrders.waitingForBuyerPayment": "Waiting for buyer payment",
  "incomingOrders.waitingForBuyerPaymentHelp":
    "Ask the buyer to open this purchase order and submit payment proof.",

  "incomingOrders.statusAccepted": "Tinanggap",

  "incomingOrders.statusAwaitingReceipt": "Naghihintay ng receipt ng buyer",

  "incomingOrders.statusChangesProposed": "May iminungkahing pagbabago",

  "incomingOrders.statusCompleted": "Tapos na",

  "incomingOrders.statusDeclined": "Tinanggihan",

  "incomingOrders.statusFilter": "Status ng incoming order",

  "incomingOrders.statusPartiallyReceived": "Bahagyang natanggap",

  "incomingOrders.statusPending": "Nakabinbin",

  "incomingOrders.statusPreparing": "Inihahanda",

  "incomingOrders.statusReady": "Handa para sa pickup",

  "incomingOrders.statusReceivedWithIssues": "Natanggap na may isyu",

  "incomingOrders.statusWithdrawn": "Binawi",

  "incomingOrders.summary": "{products} produkto ? {units} unit",

  "incomingOrders.title": "Incoming orders",

  "incomingOrders.total": "Kabuuan",

  "incomingOrders.unnamedPo": "Purchase order",

  "incomingOrders.viewOnly": "Makikita mo ang order, pero purchasing managers lang ang puwedeng tumugon.",

  "inventory.title": "Inventory",

  "inventory.totalOnHand": "Total on hand",

  "inventory.tracked": "Tracked",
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
  "inventory.brandFilter": "Mga brand",

  "inventory.tracksExpirationShort": "Tracks expiry",
  "inventory.missingExpirationShort": "Missing expiry",
  "inventory.expirationIncompleteShort": "Expiry information incomplete",

  "inventory.untrackedHint": "Ang Not tracked ay nangangahulugang naka-off ang enforcement ? hindi zero stock.",

  "inventory.windowCustom": "Custom",

  "inventory.windowDays14": "14 araw",

  "inventory.windowDays30": "30 araw",

  "inventory.windowDays7": "7 araw",

  "inventory.windowExpired": "Expired",

  "inventory.writeOffHint": "Gamitin ang reason Expired para i-write off ang expired stock mula sa selected lot.",

  "invitations.accept": "Accept",

  "invitations.connectionRequestBody": "wants to connect with you",

  "invitations.connectionRequests": "Connection requests",

  "invitations.decline": "Decline",

  "invitations.openUtangInvites": "Open Utang invitations",

  "invitations.duplicateCount": "{count} pending from this person",

  "invitations.duplicateCountSent": "{count} pending to this person",

  "invitations.lede":

    "Review who wants to connect with you and track requests you have sent. Connection is separate from Utang.",

  "invitations.receivedCount": "{count} received",

  "invitations.sentCount": "{count} sent",

  "invitations.requestedAt": "Requested",

  "invitations.expiresAt": "Expires",

  "invitations.utangCardTitle": "Utang invitations",

  "invitations.utangCardHelp":

    "Money-lending invites use a separate inbox from connection requests.",

  "invitations.sentEmptyTitle": "No outgoing requests",

  "invitations.emptyHubTitle": "No pending connection requests",

  "invitations.emptyHubBody":

    "Add someone in People first, then request a connection from their profile when you are ready.",

  "invitations.openPeople": "Open People",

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

  "loading.label": "Naglo-load",

  "common.recordedBy": "Naitala ni",

  "common.processedBy": "Pinroseso ni",

  "common.createdBy": "Ginawa ni",

  "common.orderedBy": "Inorder ni",

  "common.receivedBy": "Tinanggap ni",

  "common.by": "ni",

  "common.openedBy": "Binuksan ni",

  "common.closedBy": "Isinara ni",

  "common.cancelledBy": "Kinansela ni",

  "common.voidedBy": "Binawi ni",

  "common.soldBy": "Ibinenta ni",

  "common.reversedBy": "Binaliktad ni",

  "common.dispatchedBy": "Ipinadala ni",

  "common.system": "System",

  "common.formerStaff": "Dating staff",

  "common.notAvailable": "Hindi available",

  "common.voidedAt": "Oras ng pagbawi",

  "common.reason": "Dahilan",

  "orders.activity": "Aktibidad",

  "orders.activityReceived": "Natanggap ang order",

  "orders.activityAccepted": "Tinanggap",

  "orders.activityRejected": "Tinanggihan",

  "orders.activityCancelled": "Kinansela",

  "orders.activityReady": "Handa na",

  "orders.activityOutForDelivery": "Papunta na",

  "orders.activityDelivered": "Naihatid",

  "orders.activityCollected": "Nakolekta",

  "orders.activityCompleted": "Natapos",

  "purchasing.receiptHistory": "Mga goods receipt",

  "purchasing.receiptHistoryEmpty": "Wala pang goods receipt.",

  "purchasing.receiptStatus.posted": "Nai-post",

  "purchasing.receiptStatus.voided": "Na-reverse",

  "purchasing.reverseReceipt": "I-reverse ang receipt",

  "purchasing.reverseTitle": "I-reverse ang receipt na ito?",

  "purchasing.reverseLede":

    "Ire-reverse ang nai-post na receipt at aalisin ang natanggap na stock. Mananatili ang orihinal na receipt sa history.",

  "purchasing.reverseReason": "Dahilan",

  "purchasing.reverseReasonRequired": "Maglagay ng dahilan para i-reverse ang receipt.",

  "purchasing.reverseConfirm": "I-reverse ang receipt",

  "purchasing.reverseCancel": "Kanselahin",

  "purchasing.reversing": "Nire-reverse?",

  "purchasing.reverseFailed": "Hindi ma-reverse ang receipt.",

  "purchasing.reversedBy": "Ni-reverse ni",

  "purchasing.unitPurchaseCost": "Unit purchase cost",

  "purchasing.lineTotal": "Kabuuan ng linya",

  "purchasing.orderTotal": "Kabuuan ng order",

  "purchasing.confirmedTotal": "Kumpirmadong kabuuan",

  "purchasing.proposedTotal": "Iminungkahing kabuuan",

  "purchasing.orderedValue": "Halaga ng order",

  "purchasing.receiptValue": "Halaga ng receipt",

  "purchasing.receivedGood": "Natanggap na mabuti",

  "purchasing.rejected": "Tinanggihan",

  "purchasing.shortClosed": "Kinanselang natitira",

  "purchasing.discrepancy": "Hindi pagtutugma",

  "purchasing.discrepancyNote": "Tala",

  "purchasing.purchaseInformation": "Impormasyon ng pagbili",

  "purchasing.totalPurchaseCost": "Kabuuang halaga ng pagbili",

  "purchasing.items": "Mga item",
  "purchasing.searchDirectLines": "Maghanap ng items sa receipt na ito",
  "purchasing.directLineFilter": "Direct purchase line filter",
  "purchasing.directFilterAll": "Lahat ng lines",
  "purchasing.directFilterWithExpiry": "May expiry",
  "purchasing.directFilterWithoutExpiry": "Walang expiry",
  "purchasing.directLinesNoMatch": "Walang tumugmang items",
  "purchasing.directLinesNoMatchDetail": "Subukan ang ibang search o ipakita ang lahat ng lines.",
  "purchasing.directLinesEmpty": "Walang items sa receipt na ito",
  "purchasing.directLinesEmptyDetail": "Walang line items ang direct purchase na ito.",
  "purchasing.directLinesTotal": "Kabuuan ng items",

  "inventory.movementType.openingStock": "Opening stock",

  "inventory.movementType.directBuy": "Direct buy",

  "inventory.movementType.poReceipt": "PO receipt",

  "inventory.movementType.manualIncrease": "Stock adjustment — dagdag",
  "inventory.movementType.manualDecrease": "Stock adjustment — bawas",
  "inventory.movementType.sale": "Sale",

  "inventory.movementType.saleVoid": "Sale void restoration",

  "inventory.movementType.customerReturn": "Customer return",

  "inventory.movementType.transferOut": "Transfer out",

  "inventory.movementType.transferIn": "Transfer in",

  "inventory.movementType.transferCancel": "Transfer cancel restore",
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

  "inventory.movementType.stockCountIncrease": "Stock count — dagdag",
  "inventory.movementType.stockCountDecrease": "Stock count — bawas",
  "inventory.movementType.stockUse": "Stock use",

  "inventory.movementType.stockUseVoid": "Stock use void restoration",

  "inventory.movementType.wasteLoss": "Waste / loss",

  "inventory.movementType.wasteLossVoid": "Waste / loss void restoration",

  "inventory.movementType.productionMaterial": "Materyal sa produksyon",

  "inventory.movementType.productionMaterialVoid": "Naibalik ang materyal sa produksyon",

  "inventory.movementType.productionOutput": "Output ng produksyon",

  "inventory.movementType.productionOutputVoid": "Na-reverse ang output ng produksyon",

  "inventory.movementType.other": "Stock movement",

  "loading.preparingWorkspace": "Inihahanda ang iyong workspace?",

  "loading.switchingWorkspace": "Nagpapalit ng workspace?",

  "loading.updating": "Ina-update?",

  "loading.working": "Nagtatrabaho?",

  "locale.cebPH": "Bisaya (Cebuano)",

  "locale.en": "English",

  "locale.filPH": "Filipino",

  "locale.hilPH": "Ilonggo (Hiligaynon)",

  "locale.iloPH": "Ilocano",

  "locale.label": "Wika",

  "nav.backToManagerHome": "Bumalik sa Manager home",

  "nav.invitations": "Invitations",

  "nav.notifications": "Alerts",

  "nav.people": "People",

  "noLocation.detail": "Hilingin sa organization owner na i-activate ang branch o italaga ka sa accessible na location.",

  "noLocation.lede": "Walang active branch sa memberships mo para sa POS.",

  "noLocation.title": "Walang accessible na branch",

  "notFound.detail": "Hindi kasama ang route na iyon sa foundation na ito.",

  "notFound.home": "Bumalik sa home",

  "notFound.title": "Hindi nahanap ang page",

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

  "offline.blockedDiscount": "Alisin ang diskwento para matapos ang bentang ito offline.",

  "offline.blockedPriceOverride": "Gamitin ang regular na presyo para matapos ang bentang ito offline.",

  "offline.cachedBalanceNotice": "Nakaimbak na balanse. Magre-refresh kapag nakakonekta muli.",

  "offline.cachedCatalogNotice": "Nakaimbak na produkto ang nakikita. Magre-refresh ang presyo kapag nakakonekta muli.",

  "offline.cachedCustomersNotice": "Nakaimbak na customer ang nakikita. Magre-refresh ang balanse kapag nakakonekta muli.",

  "offline.cashOnlyDetail": "Maaari kang tumapos ng Cash na bentahan kahit offline. Nakaimbak sa device na ito at magsi-sync kapag nakakonekta muli.",

  "offline.cashOnlyTitle": "Offline ? Cash lamang",

  "offline.coldStartLocked": "Kumonekta sa internet para i-verify ang device na ito bago gamitin ang offline POS data sa browser na ito.",

  "offline.coldStartLockedTitle": "Naka-lock ang offline data",

  "offline.coldStartReconnect": "Mag-sign in online nang isang beses para ihanda ang offline access, pagkatapos ay maaari nang mag-restart offline sa device na ito.",

  "offline.customerEnqueueFailed": "Hindi na-imbak ang customer sa device na ito. Subukan muli.",

  "offline.customerNotCached": "Hindi nakaimbak sa device na ito ang customer.",

  "offline.customerQueuedDetail": "Hindi pa ito naitala sa server.",

  "offline.customerQueuedTitle": "Nakaimbak ang customer sa device na ito",

  "offline.customerWillQueue": "Offline ka. Ang pag-save ay mananatili sa device na ito hangga't hindi ka nakakonekta.",

  "offline.enqueueFailed": "Hindi nai-save ang bentang ito sa device. Subukan muli.",

  "offline.internetRequiredDetail": "Kailangan ng internet connection ang aksyong ito.",

  "offline.internetRequiredTitle": "Kailangan ng internet",

  "offline.notReady": "Kailangan ng device at bukas na shift na nakumpirma habang online bago makapag-offline na bentahan.",

  "offline.paymentEnqueueFailed": "Hindi na-imbak ang bayad sa device na ito. Subukan muli.",

  "offline.paymentQueuedDetail": "Kokompirmahin ito ng server sa tunay na balanse kapag nakakonekta muli.",

  "offline.paymentQueuedTitle": "Nakaimbak ang bayad sa device na ito",

  "offline.paymentWillQueue": "Offline ka. Ang bayad ay mananatili sa device na ito hangga't hindi kinompirma ng server.",

  "offline.personalCachedNotice": "Nakaimbak na utang ang nakikita. Magre-refresh kapag nakakonekta muli.",

  "offline.personalContactWillQueue": "Offline ka. Mananatili ang taong ito sa device hangga't hindi ka nakakonekta.",

  "offline.personalEnqueueFailed": "Hindi ito naimbak sa device. Subukan muli.",

  "offline.personalEntryWillQueue": "Offline ka. Mananatili ang talang ito sa device hangga't hindi ka nakakonekta.",

  "offline.personalOwnerUnknown": "Buksan ang Utang minsan habang online, pagkatapos ay puwede nang offline.",

  "offline.personalUtangWillQueue": "Offline ka. Mananatili ang utang na ito sa device hangga't hindi ka nakakonekta.",

  "offline.personalWaitingBadge": "Hinihintay ang sync",

  "offline.pin.confirmLabel": "Kumpirmahin ang PIN",

  "offline.pin.confirmMismatch": "Hindi magkatugma ang mga PIN.",

  "offline.pin.enrollAction": "I-save ang offline PIN",

  "offline.pin.enrollMessage": "Pumili ng 6-digit na PIN para i-unlock ang offline data sa device na ito pagkatapos mag-sign out o mag-restart.",

  "offline.pin.enrollTitle": "Itakda ang offline PIN",

  "offline.pin.grantMissing": "Hindi pa handa ang offline access sa device na ito.",

  "offline.pin.insecureDevWarning": "Development mode: Offline PIN protection is insecure on this HTTP connection.",

  "offline.pin.invalidFormat": "Maglagay ng hindi bababa sa 6 na digit.",

  "offline.pin.label": "Offline PIN",

  "offline.pin.locked": "Sobrang daming maling subok. Maghintay at subukan muli.",

  "offline.pin.notSignedIn": "Mag-sign in online bago magtakda ng offline PIN.",

  "offline.pin.openEmulatorDevUrl": "Open http://127.0.0.1:5177",

  "offline.pin.selectIdentityHint": "Choose your profile, then enter your offline PIN.",

  "offline.pin.selectIdentityTitle": "Who's using this POS?",

  "offline.pin.unlockAction": "I-unlock",

  "offline.pin.unlockSubtitle": "Ilagay ang offline PIN para buksan ang naka-save na POS data sa device na ito.",

  "offline.pin.unlockTitle": "I-unlock ang offline",

  "offline.pin.webCryptoUnavailable": "Offline PIN encryption requires a secure browser context. npm run dev sets up adb reverse automatically ? open http://127.0.0.1:5177 in the emulator browser (not http://10.0.2.2).",

  "offline.pin.wrong": "Maling PIN. Subukan muli.",

  "offline.priceRefreshRequired": "Kumonekta muna para ma-refresh ang mga presyo bago magbenta.",

  "offline.priceRefreshRequiredTitle": "Kailangang i-refresh ang mga presyo",

  "offline.queuedDetail": "Hindi pa ito naitala sa server.",

  "offline.queuedNewSale": "Bagong benta",

  "offline.queuedPending": "Awtomatikong magsi-sync ang Cash na bentang ito kapag bumalik ang internet.",

  "offline.queuedReference": "Reperensiya ng device: {reference}",

  "offline.queuedTitle": "Nakaimbak ang benta sa device na ito",

  "offline.requiredCatalogImport": "Kailangan ng internet para mag-import mula sa business template o global catalog.",

  "online_required.catalog_product_create":

    "Kailangan ng internet ang paggawa ng produkto para masuri ang mga duplicate sa buong organization.",

  "online_required.catalog_product_identity_mutation":

    "Kailangan ng internet ang pagbabago ng pangalan, SKU, o barcode para masuri ang mga duplicate sa buong organization.",

  "offline.requiredContextSwitch": "Kailangan ng internet para lumipat sa negosyo.",

  "offline.requiredCreditExtend": "Kailangan ng internet para magdagdag ng utang.",

  "offline.requiredCreditReverse": "Kailangan ng internet para ibalik ang tala.",

  "offline.requiredCustomerLink": "Kailangan ng internet para i-link ang ExItS account.",

  "offline.requiredCustomerStatement": "Kailangan ng internet ang statement.",

  "offline.requiredCustomerStatus": "Kailangan ng internet para baguhin ang status ng customer.",

  "offline.requiredDeviceRegister": "Kailangan ng internet ang pagrehistro ng device na ito.",

  "offline.requiredDiscount": "Kailangan ng internet ang diskwento.",

  "offline.requiredGCash": "Kailangan ng internet ang GCash.",

  "offline.requiredHistory": "Kailangan ng internet para sa purchase history.",

  "offline.requiredOpenShift": "Kailangan ng internet ang pagbukas ng shift.",

  "offline.requiredPersonalContactLink": "Kailangan ng internet para i-link ang ExItS account ng taong ito.",

  "offline.requiredPersonalTodoShare": "Kailangan ng internet para i-share ang to-do.",

  "offline.requiredPersonalUtangAdjustment": "Kailangan ng internet para itama ang balanse.",

  "offline.requiredPersonalUtangSettle": "Kailangan ng internet para i-settle ang utang.",

  "offline.requiredPersonalOwnershipTransfer":

    "Kailangan ng internet para tanggapin o tanggihan ang ownership.",

  "offline.requiredOrgOwnershipTransfer":

    "Kailangan ng internet para magsimula o kanselahin ang paglilipat ng ownership.",

  "offline.requiredPersonalUtangInvite": "Kailangan ng internet para i-share ang utang na ito.",

  "offline.requiredPersonalUtangReminder": "Kailangan ng internet para magpadala ng paalala.",

  "offline.requiredPriceOverride": "Kailangan ng internet ang pagbabago ng presyo.",

  "offline.requiredUtang": "Kailangan ng internet ang utang.",

  "offline.shiftContinued": "Offline ? nagpapatuloy ang shift {shift}",

  "offline.todoCachedNotice": "Nakaimbak na to-do ang nakikita. Magre-refresh kapag nakakonekta muli.",

  "offline.todoEnqueueFailed": "Hindi naimbak ang to-do sa device. Subukan muli.",

  "offline.todoNoReminders": "Ang ExItS ang nagpapadala ng paalala, kaya darating ito kapag nakakonekta muli.",

  "offline.todoNotCached": "Hindi nakaimbak sa device ang to-do na ito.",

    "offline.requiredPersonalTodo": "Kailangan ng internet ang to-do sa Web app na ito.",

  "offline.requiredPersonalUtangRecord": "Kailangan ng internet ang mag-record ng utang sa Web app na ito.",

  "offline.requiredPersonalPeople": "Kailangan ng internet ang People sa Web app na ito.",

  "offline.todoWillQueue": "Offline ka. Mananatili ang to-do na ito sa device hangga't hindi ka nakakonekta.",

  "offline.tryAgain": "Subukan muli",

  "offline.unsupportedGrantSchema": "Luma na ang offline grant sa device na ito. Mag-sign in online nang isang beses para i-refresh ang offline access.",

  "onboarding.business.applyFailed": "Hindi na-apply ang setup. Subukan ulit o laktawan muna.",

  "onboarding.business.lede": "Pumili ng defaults na tugma sa pagbebenta ng tindahan. Hindi ito ang product catalog step.",

  "onboarding.business.notProducts": "Optional ang starter products sa susunod na hakbang.",

  "onboarding.business.preset.bullet.fastSell": "Mabilisang cashier selling",

  "onboarding.business.preset.bullet.inventory": "Handa sa inventory",

  "onboarding.business.preset.bullet.retailUnits": "Karaniwang retail units",

  "onboarding.business.preset.bullet.utangIfPlan": "Available ang customer Utang kung pinapayagan ng plan",

  "onboarding.business.preset.general.blurb": "Balanseng setup para sa pang-araw-araw na retail selling.",

  "onboarding.business.preset.general.title": "General Retail",

  "onboarding.business.preset.grocery.blurb": "Bagay para sa maliit na grocery o convenience-style shop.",

  "onboarding.business.preset.grocery.title": "Mini Grocery",

  "onboarding.business.preset.hardware.blurb": "Bagay para sa hardware at construction supply shops.",

  "onboarding.business.preset.hardware.title": "Hardware",

  "onboarding.business.preset.pharmacy.blurb": "Bagay para sa drugstore-style retail na may maingat na stock tracking.",

  "onboarding.business.preset.pharmacy.title": "Pharmacy",

  "onboarding.business.preset.restaurant.blurb": "Bagay para sa food service at mabilisang counter selling.",

  "onboarding.business.preset.restaurant.title": "Restaurant",

  "onboarding.business.preset.sariSari.blurb": "Bagay para sa kapitbahayang tindahan ng pang-araw-araw na pangangailangan.",

  "onboarding.business.preset.sariSari.title": "Sari-sari Store",

  "onboarding.business.title": "Pumili ng business setup",

  "onboarding.business.useSetup": "Gamitin ang setup na ito",

  "onboarding.lede": "Ilang optional na hakbang para mas mabilis magsimulang magbenta. Puwedeng i-skip ang kahit anong hakbang.",

  "onboarding.loadErrorDetail": "Suriin ang koneksyon at subukan ulit. Naka-save na ang negosyo at subscription mo.",

  "onboarding.loadErrorTitle": "Hindi ma-load ang setup",

  "onboarding.loading": "Nilo-load ang setup?",

  "onboarding.missingOrgDetail": "Mag-sign in sa organization account para magpatuloy sa setup.",

  "onboarding.missingOrgTitle": "Kailangan ang business context",

  "onboarding.notRequiredDetail": "Walang bukas na setup checklist ang negosyong ito. Puwede kang magsimulang magbenta.",

  "onboarding.notRequiredTitle": "Hindi kailangan ang setup",

  "onboarding.org.address": "Address",

  "onboarding.org.city": "Lungsod",

  "onboarding.org.contactEmail": "Contact email",

  "onboarding.org.contactPhone": "Contact number",

  "onboarding.org.country": "Bansa",

  "onboarding.org.displayName": "Pangalan ng tindahan",

  "onboarding.org.lede": "Magdagdag ng ilang detalye ngayon para handa ang tindahan. Puwede mong baguhin mamaya sa Settings.",

  "onboarding.org.postalCode": "Postal code",

  "onboarding.org.region": "Rehiyon / probinsya",

  "onboarding.org.saveContinue": "I-save at magpatuloy",

  "onboarding.org.saveFailed": "Hindi na-save ang settings. Subukan ulit o laktawan muna.",

  "onboarding.org.skipHint": "Ang pag-skip ay hindi kakansela sa negosyo, subscription, o POS access.",

  "onboarding.org.title": "I-set up ang negosyo",

  "onboarding.products.addStarter": "Idagdag ang starter products",

  "onboarding.products.empty": "Wala pang starter product template para sa business type na ito. Puwede kang magsimula nang walang produkto.",

  "onboarding.products.importFailed": "Hindi naidagdag ang starter products. Subukan ulit o magsimula nang walang produkto.",

  "onboarding.products.lede": "Mag-import ng starter catalog para hindi mo kailangang gawin isa-isa ang mga karaniwang item.",

  "onboarding.products.previewTitle": "Halimbawang produkto",

  "onboarding.products.productCount": "{count} produkto",

  "onboarding.products.selectRequired": "Pumili muna ng starter template, o magsimula nang walang produkto.",

  "onboarding.products.startEmpty": "Magsimula nang walang produkto",

  "onboarding.products.title": "Magdagdag ng starter products",

  "onboarding.progressLabel": "Progreso ng setup",

  "onboarding.ready.actionFailed": "May nangyaring mali. Subukan ulit, o gamitin ang Tapusin mamaya.",

  "onboarding.ready.addProducts": "Magdagdag ng produkto",

  "onboarding.ready.nextStepsTitle": "Bago ang unang benta",

  "onboarding.ready.nextStepsDetail": "I-register ang device kung hinihingi, magbukas ng cashier shift, magdagdag ng opening stock, tapos magbenta.",

  "onboarding.ready.openShift": "Magbukas ng cashier shift",

  "onboarding.ready.openingStock": "Magdagdag ng opening stock",

  "onboarding.ready.addStaff": "Mag-imbita ng staff",

  "onboarding.ready.businessApplied": "Na-apply ang business setup",

  "onboarding.ready.businessCreated": "Nagawa na ang negosyo",

  "onboarding.ready.businessFallback": "Negosyo mo",

  "onboarding.ready.businessSkipped": "Nilaktawan ang business setup",

  "onboarding.ready.finishLater": "Tapusin mamaya",

  "onboarding.ready.orgSaved": "Na-save ang detalye ng negosyo",

  "onboarding.ready.orgSkipped": "Nilaktawan ang detalye ng negosyo",

  "onboarding.ready.productsAdded": "Naidagdag ang starter products",

  "onboarding.ready.productsEmpty": "Nagsimula nang walang produkto",

  "onboarding.ready.setUpBranch": "Mag-set up ng store branch",

  "onboarding.ready.startSelling": "Magsimulang magbenta",

  "onboarding.ready.title": "Handa na ang negosyo mo",

  "onboarding.retry": "Subukan ulit",

  "onboarding.skipForNow": "Laktawan muna",

  "onboarding.startSetup": "Simulan ang setup",

  "onboarding.step.business": "Negosyo",

  "onboarding.step.organization": "Organisasyon",

  "onboarding.step.products": "Produkto",

  "onboarding.step.ready": "Handa",

  "onboarding.title": "I-set up ang negosyo",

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

  "orders.branchUnavailableTitle": "Hindi available ang branch",

  "orders.branchUnavailableDetail": "Ang storefront link na ito ay tumuturo sa branch na hindi available para sa pag-order.",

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

  "orders.emptyBuyerDetail": "Lalabas dito ang mga order mo sa naka-konektang tindahan.",

  "orders.emptySellerDetail": "Lalabas dito ang mga bagong customer order.",

  "orders.emptyTitle": "Walang order",

  "orders.error": "Error sa mga order",

  "orders.feeServerAuthoritative": "Delivery fee is calculated by the server. The client does not invent fees.",

  "orders.filterAll": "Lahat",

  "orders.filterIssues": "Isyu",

  "orders.filterLabel": "Mga filter ng order",

  "orders.filterNew": "Bago",

  "orders.filterPreparing": "Inihahanda",

  "orders.filterReady": "Handa",

  "orders.fulfillmentType": "Fulfillment",

  "orders.items": "items",

  "orders.latitude": "Latitude",

  "orders.longitude": "Longitude",

  "orders.markCollected": "Mark collected",

  "orders.markDelivered": "Mark delivered",

  "orders.markReady": "Mark ready",

  "orders.missingBuyerIdentity": "Signed-in user id is required to place an order.",

  "orders.missingLinkedCustomer": "Hindi pa naka-link ang account mo sa store na ito. Buksan ang Stores at tapusin ang pag-link, tapos subukan ulit.",

  "orders.noLiveTracking": "Order status updates when you refresh. Continuous live tracking is not provided.",

  "orders.noProductsDetail": "No storefront products match this branch or search.",

  "orders.noProductsTitle": "No products",

  "orders.notFound": "Order not found",

  "orders.notFoundHelp": "The order may have been removed or you may not have access.",

  "orders.open": "Open",

  "orders.openQueue": "Mga order ng customer",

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

  "orders.retry": "Subukan muli",

  "orders.reviewOrder": "Review order",

  "orders.searchProducts": "Search products",

  "orders.sellerLede": "Tanggapin at i-fulfill ang online pickup at delivery orders.",

  "orders.sellerTitle": "Mga order ng customer",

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

  "operations.nav.aria": "Navigation ng operasyon",

  "operations.nav.group.control": "Control",

  "operations.nav.group.customers": "Customers",

  "operations.nav.group.daily": "Daily",

  "operations.nav.group.insights": "Insights",

  "operations.nav.group.operations": "Operations",

  "operations.nav.group.stock": "Stock",

  "operations.nav.group.utility": "Settings",

  "operations.shell.operations": "Operasyon",

  "operations.shell.productName": "Pinoy Business POS",

  "org.action.branchesDetail": "Address, oras, at pickup o delivery",

  "org.action.businessQrDetail": "Show the public Business QR for this organization",

  "org.action.catalogDetail": "Mga produkto, presyo, at kategorya",

  "org.action.devicesDetail": "Optional browser registration and authorized device management",

  "org.action.inviteDetail": "Mag-invite ng organization staff gamit ang recovery email",

  "org.action.startSellingDetail": "Buksan ang sell floor kapag handa ang device at shift",

  "org.action.workspaceDetail": "Pumili ng ibang organization o branch",

  "org.badge": "Admin",

  "org.body": "Hiwalay ang Organization Web / admin experience sa POS Manager operations. Kailangan ng Owner membership authority para mag-invite ng staff.",

  "org.branchesLink": "Mga branch",

  "org.businessQr.back": "Back to organization",

  "org.businessQr.connectHint": "Use this to identify or connect with this business.",

  "org.businessQr.copyBusinessId": "Kopyahin ang Business ID",

  "store.landing.lede": "Bisita mo ang negosyong ito sa ExItS.",

  "store.landing.branchLede": "Binubuksan mo ang isang tiyak na branch storefront sa ExItS.",

  "store.landing.signIn": "Mag-sign in",

  "store.landing.signInExisting": "May account ka na? Mag-sign in",

  "store.landing.createAccount": "Gumawa ng account",

  "store.landing.newVisitorInvite":

    "Inanyayahan ka ni {storeName} sa pamamagitan ng QR na ito. Gumawa ng libreng Personal account para maging customer nila ? kukumpirmahin mo muna bago ma-link.",

  "store.landing.continueStore": "Magpatuloy sa tindahan",

  "store.landing.continueFailed": "Hindi mabuksan ang tindahan ngayon. Subukan ulit kapag online.",

  "store.landing.linkConsentHint":

    "Ang pagbukas ng tindahan ay hindi tahimik na nagiging staff o may-ari. Kailangan pa rin ng consent ang customer link.",

  "store.landing.unavailableTitle": "Hindi available ang tindahan",

  "store.landing.unavailableDetail": "Hindi mahanap o hindi available ang tindahang ito.",

  "store.landing.invalidId": "Hindi wasto ang link ng tindahan.",

  "store.landing.invalidBranch": "Hindi wasto ang link ng branch storefront.",

  "store.landing.loadErrorDetail": "Hindi ma-load ang tindahan. Subukan ulit kapag online.",

  "store.landing.offlineTitle": "Offline ka",

  "store.landing.offlineDetail": "Kumonekta sa internet para mabuksan ang tindahang ito.",

  "store.landing.orderingUnavailable": "Kasalukuyang hindi available ang pag-order sa tindahang ito.",

  "store.landing.staffTitle": "Gumamit ng Personal account",

  "store.landing.staffDetail":

    "Hindi mabubuksan ng Organization staff session ang Personal customer stores. Mag-sign in gamit ang Personal ExItS account.",

  "store.landing.signInPersonal": "Mag-sign in bilang Personal",

  "store.install.title": "I-install ang ExItS",

  "store.install.detail": "Idagdag ang ExItS sa home screen para mas mabilis. Opsiyonal ? maaari kang magpatuloy sa browser.",

  "store.install.accept": "I-install ang ExItS",

  "store.install.dismiss": "Hindi ngayon",

  "store.install.continueBrowser": "Magpatuloy sa browser",

  "org.businessQr.copyStoreLink": "Kopyahin ang store link",

  "org.businessQr.imageAlt": "Business ExItS QR code",

  "org.businessQr.lede": "Your organization's public ExItS identity.",

  "org.businessQr.loadErrorDetail": "Try again when you are online.",

  "org.businessQr.loadErrorTitle": "Could not load Business QR",

  "org.businessQr.noOrg": "No organization is selected.",

  "org.businessQr.shareText": "Business ExItS ID:",

  "org.businessQr.title": "Business QR",

  "org.cashHandlingLink": "Cash handling",

  "org.cashHandlingLinkDetail": "Mga panuntunan sa opening at closing cash count at denominations",

  "org.emptyDetail": "Magtalaga ng Owner, Manager, o Cashier POS roles para magbenta. Dito nananatili ang mabibigat na administration.",

  "org.emptyTitle": "Admin experience",

  "org.group.administration": "Administrasyon",

  "org.group.insights": "Insights",

  "org.group.operations": "Mga operasyon",

  "org.group.today": "Ngayon sa isang tingin",

  "org.group.plan": "Plan",

  "org.plan.usageTitle": "Usage",

  "org.group.workspace": "Workspace",

  "org.lede": "Home ng Owner at administrator ? tingnan ang araw na ito, insights, at organization tools.",

  "org.more.back": "Bumalik sa More",

  "org.more.customers": "Mga customer",

  "org.more.dashboard": "Dashboard",

  "org.more.devices": "Authorized devices",

  "org.more.finishSetup": "Tapusin ang setup",

  "org.more.group.insights": "Mga insight",

  "org.more.group.operations": "Mga operasyon",

  "org.more.group.organization": "Organisasyon",

  "org.more.group.settings": "Mga setting",

  "org.more.inventory": "Imbentaryo",

  "org.more.lede": "Iba pang POS tool at setting para sa organisasyong ito.",

  "org.more.organization": "Organisasyon",

  "org.more.preferences": "Mga preference",

  "org.more.purchasing": "Pagbili",

  "org.more.reports": "Mga ulat",

  "org.more.returns": "Mga return",

  "org.more.shifts": "Mga shift",

  "org.more.staff": "Pamahalaan ang staff",

  "org.more.suppliers": "Mga supplier",

  "org.more.expenses": "Mga Gastos",

  "org.more.receiveStock": "Tanggapin ang stock",

  "org.more.transfers": "Mga transfer",
  "org.more.awaitingInspection": "Return inspection",
  "org.more.branchRequests": "Branch requests",

  "org.more.expiringLots": "Mga lot / expiry",

  "org.more.stockMovements": "Mga galaw ng stock",

  "warehouse.title": "Bodega",

  "warehouse.lede": "Operasyon para sa {branch}",

  "warehouse.ledeFallback": "Operasyon ng bodega",

  "warehouse.quickActions": "Mabilis na aksyon",

  "warehouse.action.receiveStock": "Tanggapin ang stock",

  "warehouse.action.transferStock": "Ilipat ang stock",

  "warehouse.action.inventory": "Imbentaryo",

  "warehouse.action.purchaseOrders": "Mga purchase order",

  "warehouse.action.suppliers": "Mga supplier",

  "warehouse.incoming": "Papasok",

  "warehouse.incomingEmpty": "Walang naghihintay",

  "warehouse.incomingEmptyDetail": "Lalabas dito ang papasok na transfer at purchase order na kailangan ng aksyon.",

  "warehouse.fromBranch": "Pinagmulang branch",

  "warehouse.stockAlerts": "Mga alerto sa stock",

  "warehouse.lowStock": "Kulang ang stock",

  "warehouse.expiredLots": "Mga lot na expired",

  "warehouse.nearExpiryLots": "Malapit nang ma-expire",

  "warehouse.pendingTransfers": "{count} pending na transfer",

  "warehouse.loading": "Nilo-load ang bodega...",

  "warehouse.loadError": "Hindi ma-load ang overview ng bodega.",

  "expense.title": "Mga Gastos",

  "expense.orgScopeNote": "Mga gastos ng negosyo para sa organisasyong ito.",

  "expense.scope.label": "Saklaw",

  "expense.scope.allBranches": "Lahat ng assigned na branch",

  "expense.scope.organization": "Mga gastos ng organisasyon",

  "expense.scope.allExpenses": "Lahat ng gastos",

  "expense.scope.createLabel": "Itala laban sa",

  "expense.offline": "Expenses require an online connection.",

  "expense.recordExpense": "Itala ang gastos",

  "expense.recordLede": "Record a business expense. It cannot be edited after recording.",

  "expense.categories": "Mga kategorya ng gastos",

  "expense.categoriesLede": "Organize business expenses. Inactive categories stay on history but cannot be used for new expenses.",

  "expense.backList": "Back to expenses",

  "expense.loading": "Loading expenses?",

  "expense.loadingCategories": "Loading categories?",

  "expense.errorTitle": "Expenses",

  "expense.loadFailed": "Could not load expenses.",

  "expense.categoriesLoadFailed": "Could not load expense categories.",

  "expense.empty": "Wala pang naitalang gastos.",

  "expense.emptyDetail": "Record rent, utilities, and other business costs here.",

  "expense.emptyReadonly": "No expenses are available for this organization yet.",

  "expense.emptyFiltered": "Walang gastos na tumutugma sa mga filter.",

  "expense.emptyFilteredDetail": "Try a different status, payment method, date range, or expense number.",

  "expense.prevPage": "Previous",

  "expense.nextPage": "Next",

  "expense.pageOf": "Page {page} of {pages}",

  "expense.filter.status": "Status",

  "expense.filter.payment": "Payment method",

  "expense.filter.expenseNumber": "Search expense number",

  "expense.filter.expenseNumberPlaceholder": "EXP-?",

  "expense.filter.fromDate": "From date",

  "expense.filter.toDate": "To date",

  "expense.filter.all": "All",

  "expense.status.recorded": "Naitala",

  "expense.status.voided": "Na-void",

  "expense.status.unknown": "Unknown",

  "expense.payment.cash": "Cash",

  "expense.payment.manualGCash": "Manwal na GCash",

  "expense.payment.unknown": "Unknown",

  "expense.category": "Category",

  "expense.category.unknown": "Category",

  "expense.category.active": "Active",

  "expense.category.inactive": "Inactive",

  "expense.categoryPlaceholder": "Select a category",

  "expense.category.creating": "Creating?",

  "expense.category.deactivateConfirm": "Deactivate this category? It will remain on historical expenses but cannot be selected for new expenses.",

  "expense.amount": "Amount",

  "expense.paymentMethod": "Payment method",

  "expense.expenseDate": "Expense date",

  "expense.description": "Description",

  "expense.payee": "Payee",

  "expense.optional": "optional",

  "expense.gCashReference": "GCash reference",

  "expense.recording": "Recording?",

  "expense.recordedTitle": "Expense recorded",

  "expense.recordedLede": "The expense number was assigned by the server.",

  "expense.viewExpense": "View expense",

  "expense.recordAnother": "Record another",

  "expense.immutableHint": "This expense cannot be edited after it is recorded. Void and record a replacement if correction is needed.",

  "expense.noActiveCategories": "You need an expense category before recording an expense.",

  "expense.noActiveCategoriesDetail": "Create an active category such as Rent or Electricity first.",

  "expense.createCategory": "Gumawa ng kategorya",

  "expense.editCategory": "Edit category",

  "expense.deactivate": "Deactivate",

  "expense.reactivate": "Reactivate",

  "expense.save": "Save",

  "expense.cancel": "Cancel",

  "expense.manageDenied": "You do not have permission to manage expenses.",

  "expense.networkError": "Network error. Check your connection and try again.",

  "expense.recordFailed": "Could not record the expense.",

  "expense.categoryCreateFailed": "Could not create the category.",

  "expense.categoryUpdateFailed": "Could not update the category. Refresh and try again if it changed.",

  "expense.categoryDeactivateFailed": "Could not deactivate the category.",

  "expense.categoryReactivateFailed": "Could not reactivate the category.",

  "expense.categoriesEmpty": "No expense categories yet.",

  "expense.categoriesEmptyDetail": "Create categories before recording expenses.",

  "expense.categoriesEmptyReadonly": "No available categories.",

  "expense.detailLede": "Organization expense record.",

  "expense.noEdit": "Recorded expenses cannot be edited.",

  "expense.notFound": "Expense not found.",

  "expense.voidExpense": "I-void ang gastos",

  "expense.voidTitle": "Void expense?",

  "expense.voidLede": "Voiding keeps this expense in history but removes it from active/net expense totals.",

  "expense.voidReason": "Void reason",

  "expense.voidConfirm": "Void expense",

  "expense.voiding": "Voiding?",

  "expense.voidFailed": "Could not void the expense.",

  "expense.voidedSection": "Voided",

  "expense.recordReplacement": "Record replacement",

  "expense.summary.net": "Netong gastos",

  "expense.summary.gross": "Recorded expenses",

  "expense.summary.voided": "Voided expenses",

  "expense.summary.recordedCount": "{count} recorded",

  "expense.summary.voidedCount": "{count} voided",

  "expense.summary.byCategory": "By category",

  "expense.summary.byPayment": "By payment method",
  "expense.summary.shareOfTotal": "{percent}% of recorded",

  "expense.validation.categoryRequired": "Choose a category.",

  "expense.validation.amountInvalid": "Enter an amount greater than zero.",

  "expense.validation.descriptionRequired": "Description is required.",

  "expense.validation.descriptionTooLong": "Description is too long.",

  "expense.validation.payeeTooLong": "Payee is too long.",

  "expense.validation.gCashRefTooLong": "GCash reference is too long.",

  "expense.validation.dateRequired": "Expense date is required.",

  "expense.validation.scopeRequired": "Pumili kung saan itatala ang gastos.",
  "expense.validation.voidReasonRequired": "Void reason is required.",

  "expense.validation.categoryNameRequired": "Category name is required.",

  "org.more.title": "More",

  "org.nav.aria": "Nabigasyon ng organisasyon",

  "org.nav.catalog": "Catalog",

  "org.nav.home": "Home",

  "org.nav.more": "More",

  "org.nav.inventory": "Imbentaryo",
  "org.nav.stockStatus": "Stock status",
  "org.nav.awaitingInspection": "Return inspection",

  "org.nav.warehouse": "Warehouse",

  "org.nav.transfers": "Mga transfer",
  "org.nav.branchRequests": "Branch requests",

  "org.nav.purchasing": "Pagbili",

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

  "orgSubscription.reviewEffectiveImmediate": "Pagkatapos makumpirma ang bayad",

  "orgSubscription.reviewEffectiveRenewal": "At next renewal ({date})",

  "orgSubscription.reviewLimitsTitle": "Capacity changes",

  "orgSubscription.reviewLimitRow": "{label}: {current} Ã¢â€ â€™ {target}",

  "orgSubscription.continueToPayment": "Magpatuloy sa pagbabayad",

  "orgSubscription.scheduleDowngrade": "Schedule downgrade",

  "orgSubscription.backToPlans": "Back to plans",

  "orgSubscription.simulatedPaymentTitle": "Simulated payment",

  "orgSubscription.simulatedPaymentDetail": "BillingMode is Simulated. This is not a real payment gateway.",

  "orgSubscription.simulatedAmountDue": "Amount due",

  "orgSubscription.simulatedMethod": "Demo payment method",

  "orgSubscription.simulatedMethodValue": "ExItS Local Validation card",

  "orgSubscription.simulateSuccess": "Simulate successful payment",

  "orgSubscription.simulateFailure": "Simulate failed payment",

  "orgSubscription.submitting": "WorkingÃ¢â‚¬Â¦",

  "orgSubscription.upgradeSuccess": "Plan upgraded successfully.",

  "orgSubscription.downgradeSuccess": "Downgrade scheduled successfully.",

  "orgSubscription.paymentFailedTitle": "Hindi natuloy ang bayad",

  "orgSubscription.paymentFailedDetail": "Your plan and entitlements were not changed. You can try again or choose another plan.",

  "orgSubscription.changeError": "Could not change the plan right now.",

  "orgSubscription.billingModeLabel": "Billing mode",

  "orgSubscription.billingModeSimulated": "Secure checkout",

  "orgSubscription.invoicesTitle": "Kasaysayan ng billing",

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
  "orgProfile.addressCountryOnly": "Country only ({country}) Ã¢â‚¬â€ add street and city.",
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
  "staffBusinessProfile.catalogSearch": "SearchÃ¢â‚¬Â¦",
  "staffBusinessProfile.catalogEmpty": "No matches",
  "staffBusinessProfile.createDepartment": "Add Ã¢â‚¬Å“{value}Ã¢â‚¬Â",
  "staffBusinessProfile.createJobTitle": "Add Ã¢â‚¬Å“{value}Ã¢â‚¬Â",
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

  "orgSubscription.lede": "Ang ExItS plan mo, paggamit kontra sa plan limits, at billing status.",
  "orgSubscription.openFromOverview": "Buksan ang Subscription & Billing",
  "orgSubscription.tabsAria": "Subscription and billing sections",

  "orgSubscription.tab.overview": "Overview",

  "orgSubscription.tab.plan": "Plan & Usage",

  "orgSubscription.tab.billing": "Billing",

  "orgSubscription.tab.invoices": "Invoices",

  "orgSubscription.deniedTitle": "Owner access required",

  "orgSubscription.deniedDetail":
    "Ang organization Owner lang ang makakakita ng subscription at billing details.",

  "orgSubscription.loading": "Ikinakarga ang subscription moÃ¢â‚¬Â¦",

  "orgSubscription.loadError": "Hindi makarga ang subscription mo",

  "orgSubscription.loadErrorDetail": "Tingnan ang koneksyon at subukan muli maya-maya.",

  "orgSubscription.noSubscription": "Wala pang subscription",

  "orgSubscription.noSubscriptionDetail":
    "Wala pang ExItS subscription ang organization na ito para sa Pinoy Business POS.",

  "orgSubscription.plan": "Plan",

  "orgSubscription.status": "Status",

  "orgSubscription.billingCycle": "Billing cycle",

  "orgSubscription.nextPayment": "Susunod na bayad",

  "orgSubscription.amount": "Napagkasunduang presyo",

  "orgSubscription.notAvailable": "Wala",

  "orgSubscription.action.changePlan": "Palitan ang plan",

  "orgSubscription.action.manageBilling": "Manage billing",

  "orgSubscription.usageTitle": "Paggamit ng plan",

  "orgSubscription.pendingChange": "Naka-schedule na pagbabago ng plan",

  "orgSubscription.pendingChangeDetail": "Magsisimula ang {plan} sa {date}.",

  "orgSubscription.pendingChangeDetailNoDate": "Naka-schedule nang magsimula ang {plan}.",

  "orgSubscription.featuresTitle": "Kasama sa plan mo",

  "orgSubscription.feature.customerCredit": "Customer credit (Utang)",

  "orgSubscription.feature.advancedReports": "Advanced reports",

  "orgSubscription.feature.export": "Data export",

  "orgSubscription.featureIncluded": "Kasama",

  "orgSubscription.featureUnavailable": "Wala sa plan na ito",

  "orgSubscription.limitsTitle": "Paggamit kontra sa plan limits",

  "orgSubscription.nearLimitTitle": "Malapit nang maabot ang plan limit",

  "orgSubscription.nearLimitDetail":
    "Malapit ka nang maabot ang plan limit. Tingnan ang plan bago magdagdag pa.",

  "orgSubscription.atLimitTitle": "Naabot na ang plan limit",

  "orgSubscription.atLimitDetail":
    "Nagamit na ang lahat ng pinapayagan ng plan na ito. Ikumpara ang mga plan sa ibaba bago magdagdag.",

  "orgSubscription.plansTitle": "Mga available na plan",

  "orgSubscription.plansEmpty": "Wala pang ibang plan na naka-publish ngayon.",

  "orgSubscription.planUpgrade": "Mas mataas na plan",

  "orgSubscription.planDowngrade": "Mas mababang plan",

  "orgSubscription.planLimits":
    "Branches {branches} Ã‚Â· Staff {staff} Ã‚Â· Devices {devices} Ã‚Â· Areas {areas}",

  "orgSubscription.compare": "Tingnan ang epekto",

  "orgSubscription.comparing": "Tinitingnan ang epektoÃ¢â‚¬Â¦",

  "orgSubscription.previewError": "Hindi matingnan ang epekto ng plan na ito ngayon.",

  "orgSubscription.previewBlockedTitle": "Hindi pa maaaring ilapat ang plan na ito",

  "orgSubscription.previewBlockedDetail":
    "Ang paggamit mo ngayon ay lampas sa pinapayagan ng {plan}. Walang binago. Bawasan muna ang paggamit, o manatili sa kasalukuyang plan.",

  "orgSubscription.previewOkTitle": "Walang humaharang na conflict",

  "orgSubscription.previewOkDetail": "Kasya ang paggamit mo ngayon sa {plan}.",

  "orgSubscription.previewLostFeatures": "Mga feature na mawawala",

  "orgSubscription.billingManagedTitle": "Secure na subscription checkout",

  "orgSubscription.billingManagedDetail":
    "Pumili ng plan, suriin ang halaga, tapos magpatuloy sa secure na payment provider. Walang totoong singil sa test mode. Hindi subscription payment ang benta sa tindahan.",

  "orgSubscription.invoicesEmptyTitle": "Walang invoice na maipapakita",

  "orgSubscription.invoicesEmptyDetail":
    "Dito lumalabas ang kumpirmadong subscription payment. Hindi invoice ng subscription ang benta sa tindahan at utang sa supplier.",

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

  "org.nav.sell": "Magbenta",

  "org.noPayChrome": "Hindi ipinapakita dito ang Pay at sell-floor checkout.",

  "org.notifications.close": "Isara ang mga notification",

  "org.notifications.emptyDetail": "Lalabas dito ang mga bagong alerto ng negosyo.",

  "org.notifications.emptyTitle": "Walang notification",

  "org.notifications.lede": "Mga alerto ng negosyo para sa organisasyong ito ? suppliers, orders, at customer links.",

  "org.notifications.loadErrorDetail": "Subukan ulit kapag online ka.",

  "org.notifications.loadErrorTitle": "Hindi ma-load ang mga notification",

  "org.notifications.markRead": "Markahan bilang nabasa",

  "org.notifications.open": "Buksan",

  "org.notifications.tabAll": "Lahat",

  "org.notifications.tabUnread": "Hindi pa nabasa",

  "org.notifications.title": "Mga notification",

  "org.notifications.unread": "Hindi pa nabasa",

  "org.notifications.unreadEmptyDetail": "Updated ka na. Lumipat sa Lahat para makita ang mga dating notification.",

  "org.notifications.unreadEmptyTitle": "Walang hindi pa nabasang notification",

  "org.overviewOffline": "Kumonekta para i-refresh ang overview ngayong araw.",

  "org.overviewOpenDashboard": "Buksan ang buong dashboard",

  "org.today.noSales": "No sales yet today",

  "org.attention.title": "Needs attention",

  "org.attention.clear": "No management issues need attention",

  "org.attention.branchCapacity": "Branch capacity full",

  "org.attention.deviceCapacity": "Device capacity full",

  "org.attention.areaCapacity": "Area capacity full",

  "org.glance.title": "Organization at a glance",

  "org.glance.locations": "Locations",

  "org.glance.locationsBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "org.glance.areas": "Areas",

  "org.glance.staff": "Staff",

  "org.glance.devices": "Devices",

  "org.actions.title": "Quick actions",

  "org.ownershipTransfer.back": "Bumalik",

  "org.ownershipTransfer.cancel": "Kanselahin ang transfer",

  "org.ownershipTransfer.cancelConfirm": "Kanselahin ang alok",

  "org.ownershipTransfer.cancelDetail":

    "Aalisin ang alok. Ikaw pa rin ang may-ari.",

  "org.ownershipTransfer.cancelFailed": "Hindi makansela ang ownership transfer na ito.",

  "org.ownershipTransfer.cancelTitle": "Kanselahin ang transfer kay {name}?",

  "org.ownershipTransfer.changeTarget": "Palitan",

  "org.ownershipTransfer.confirmBulletDataStays":

    "Nanatili sa organisasyon ang profile, staff, inventory, benta, at suppliers.",

  "org.ownershipTransfer.confirmBulletExpires":

    "Mag-e-expire ang alok sa petsang itinakda ng server kung hindi tinanggap.",

  "org.ownershipTransfer.confirmBulletLeave":

    "Aalis ka sa organisasyon pagkatapos makumpleto ang transfer.",

  "org.ownershipTransfer.confirmBulletNotTransferred":

    "Hindi naililipat ang Personal data, Personal Utang, paraan ng bayad, POS-local roles, at device registrations.",

  "org.ownershipTransfer.confirmBulletOwner":

    "Pagkatapos tanggapin, ang tatanggap ang magiging Organization Owner.",

  "org.ownershipTransfer.confirmBulletRecipientAccept":

    "Dapat tanggapin ng tatanggap ang alok sa kanilang Personal account.",

  "org.ownershipTransfer.createdAt": "Hiniling noong {date}",

  "org.ownershipTransfer.errorDetail":

    "Hindi ma-load ang status ng ownership transfer. Suriin ang koneksyon at subukan muli.",

  "org.ownershipTransfer.errorTitle": "Hindi ma-load ang ownership transfer",

  "org.ownershipTransfer.expiresAt": "Mag-e-expire sa {date}",

  "org.ownershipTransfer.initiateHint":

    "Ilagay ang Personal ExItS ID ng tatanggap o i-paste ang Personal QR payload, pagkatapos i-resolve bago humiling.",

  "org.ownershipTransfer.keepPending": "Panatilihing nakabinbin",

  "org.ownershipTransfer.lede":

    "Ialok ang ownership ng organisasyong ito sa ibang Personal ExItS account. Dapat tanggapin ng tatanggap.",

  "org.ownershipTransfer.noOrg": "Walang napiling organisasyon.",

  "org.ownershipTransfer.pendingHint":

    "Naghihintay na tanggapin ng tatanggap. Maaari mong kanselahin habang nakabinbin pa.",

  "org.ownershipTransfer.request": "Humiling ng transfer",

  "org.ownershipTransfer.requestConfirm": "Ipadala ang ownership offer",

  "org.ownershipTransfer.requestFailed": "Hindi mahiling ang ownership transfer na ito.",

  "org.ownershipTransfer.requestTitle": "Ilipat ang ownership kay {name}?",

  "org.ownershipTransfer.resolve": "I-resolve",

  "org.ownershipTransfer.resolveFailed": "Hindi ma-resolve ang Personal identity na iyon.",

  "org.ownershipTransfer.resolvedTitle": "Target ng transfer",

  "org.ownershipTransfer.retry": "Subukan muli",

  "org.ownershipTransfer.staleConflict":

    "Nagbago ang transfer. Na-refresh ang page ? suriin muli.",

  "org.ownershipTransfer.statusPending": "Nakabinbin",

  "org.ownershipTransfer.targetHint":

    "Personal account lang ang makakatanggap ng ownership. Hindi valid dito ang organization staff login.",

  "org.ownershipTransfer.targetLabel": "Personal ExItS ID o QR",

  "org.ownershipTransfer.targetPlaceholder": "EX-____-____ o exits://qr/?",

  "org.ownershipTransfer.targetRequired": "Maglagay ng Personal ExItS ID o QR payload.",

  "org.ownershipTransfer.tile": "Ilipat ang ownership",

  "org.ownershipTransfer.title": "Ilipat ang ownership",

  "org.title": "Manage business",

  "pageHeader.infoChip": "Info",

  "pageHeader.infoToggle": "Page information",

  "people.add": "Add",

  "people.add.cancel": "Cancel",

  "people.add.cannotAddSelf": "You cannot add yourself.",

  "people.add.alreadyAdded": "{name} is already in your People list.",

  "people.add.alreadyAddedTitle": "Already added",

  "people.add.openExisting": "Open person",

  "people.add.confirm": "Add person",

  "people.add.exitsId": "ExItS ID",

  "people.add.exitsIdPlaceholder": "EX-____-____",

  "people.add.find": "Find person",

  "people.add.identityFound": "Identity found",

  "people.add.lede": "Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.add.notFound": "No matching ExItS identity was found.",

  "people.add.requiredId": "Enter an exact ExItS ID.",

  "people.add.scanHint": "Paste the QR payload into ExItS ID, then find the person.",

  "people.connectionInbox": "Connection requests",

  "people.connectionInboxBadge": "{count} pending",

  "people.connectionInboxHelp": "Review incoming and outgoing connection requests.",

  "people.add.scanQr": "Scan QR",

  "people.addPerson": "Add person",

  "people.newTitle": "Add person",

  "people.backToList": "Back to People",

  "people.createKindTitle": "Person type",

  "people.createKindLede":

    "Choose without ExItS ID or link a Personal ExItS identity. Requesting a connection is a separate step.",

  "people.createKindWalkIn": "Without ExItS ID",

  "people.createKindWalkInHint": "Name and optional contact only. No ExItS account link.",

  "people.createKindExits": "With ExItS Personal ID",

  "people.createKindExitsHint":

    "Scan or enter their Personal ExItS ID to add them to your list.",

  "people.createKindChange": "Change type",

  "people.formLedeWalkIn":

    "Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.formLedeExits":

    "Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.sectionBasics": "Basics",

  "people.sectionDetails": "Contact details",

  "people.displayName": "Name",

  "people.save": "Add person",

  "people.saving": "Adding?",

  "people.add.toggle": "Add person",

  "people.add.close": "Close add person",

  "people.identityPanel.title": "ExItS identity",

  "people.identityPanel.lede":

    "Scan or enter their Personal ExItS ID to confirm who you are adding.",

  "people.identityPanel.confirmHint":

    "Review the identity above, then add them to your People list.",

  "people.listTitle": "Your friends",
  "people.backToFriends": "Back to friends",

  "people.filter.label": "Filter people",

  "people.filter.all": "All",

  "people.filter.connected": "Connected",

  "people.filter.pending": "Pending",

  "people.filter.local": "Local",

  "people.filter.notConnected": "Not connected",

  "people.noResultsTitle": "No matches",

  "people.noResultsBody": "Try a different name, ExItS ID, or filter.",

  "people.detail.amount": "Amount",

  "people.detail.amountInvalid": "Enter a valid amount.",

  "people.detail.block": "Block friend",
  "people.detail.connectionAndSafety": "Connection & safety",

  "people.detail.blockConfirmBody": "This person cannot send you new connection requests until you unblock them.",

  "people.detail.blockedHelp": "This person cannot send you new connection requests.",

  "people.detail.cancelRequest": "Cancel request",

  "people.detail.confirmUtang": "Continue",
  "people.detail.saveILent": "Save I lent",
  "people.detail.saveIBorrowed": "Save I borrowed",

  "people.detail.connectedSince": "Konektado mula {date}",

  "people.detail.connection": "Connection",

  "people.detail.connectionHelp": "Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.iBorrowed": "I borrowed money",

  "people.detail.iLent": "I lent money",

  "people.detail.notConnectedHelp": "Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.notFoundBody": "This person is not in your People list.",

  "people.detail.notFoundTitle": "Person not found",

  "people.detail.relationship": "Relationship",

  "people.detail.requestConnection": "Request connection",

  "people.detail.safety": "Safety",

  "people.detail.sendAgain": "Send again",

  "people.detail.sentOn": "Sent {date}",

  "people.detail.unblock": "Unblock",

  "people.detail.unlink": "Tanggalin ang koneksyon",

  "people.detail.unlinkConfirmAction": "Tanggalin ang koneksyon",

  "people.detail.unlinkConfirmBody": "Hindi na kayo magiging konektado. Hindi mabubura ang umiiral na financial records.",

  "people.detail.unlinkConfirmTitle": "Tanggalin ang koneksyon kay {name}?",

  "people.detail.utang": "Utang",

  "people.detail.waitingBody": "Waiting for {name} to respond.",

  "people.detail.waitingTitle": "Nakabinbing kahilingan",

  "people.emptyBody": "Add someone you lend to, borrow from, or want to keep track of.",

  "people.emptyTitle": "No people yet",

  "people.howToAdd.lede": "Choose without ExItS ID or link a Personal ExItS identity.",

  "people.howToAdd.title": "How to add",

  "people.howToAdd.withId": "With ExItS Personal ID",

  "people.howToAdd.withIdHelp": "Scan or enter their Personal ExItS ID to add them to your list. Requesting a connection is a separate step.",

  "people.howToAdd.withoutId": "Without ExItS ID",

  "people.howToAdd.withoutIdHelp": "Name and optional contact only. No ExItS account link.",

  "people.info.body1": "People can be local contacts or identified ExItS users.",

  "people.info.body2": "Connecting is optional and requires approval from the other person.",

  "people.info.body3": "Connection consent and Utang records are separate.",

  "people.info.close": "Got it",

  "people.info.open": "About People",

  "people.info.title": "About People",

  "people.loadError": "Unable to load people.",

  "people.localAdd.confirm": "Add person",

  "people.localAdd.email": "Email (optional)",

  "people.localAdd.name": "Name",

  "people.localAdd.nameRequired": "Name is required.",

  "people.localAdd.phone": "Phone (optional)",

  "people.localAdd.subtitle": "Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.localAdd.title": "Add local contact",

  "people.localContact": "Local contact",

  "people.search": "Search people",

  "people.searchPlaceholder": "Search people...",
  "people.sort.label": "Sort",
  "people.sort.name": "Name",
  "people.sort.amount": "Amount",
  "people.summaryBar.count": "{count} People",
  "people.summaryBar.meta": "{connected} Connected · {local} Local",
  "people.summaryBar.download": "Download",

  "people.status.blocked": "Naka-block",

  "people.status.connected": "Konektado",

  "people.status.local": "Lokal na contact",

  "people.status.notConnected": "Hindi konektado",

  "people.status.requestPending": "Nakabinbing kahilingan",

  "people.status.requestSent": "Request sent",

  "people.status.requestReceived": "Request received",

  "people.summary": "{identified} with ExItS ID ? {local} local only",

  "people.title": "People",

  "personal.backToMerchants": "Bumalik sa mga tindahan",

  "personal.badge": "Personal",

  "personal.blockedBusinesses.blockedAt": "Blocked {date}",

  "personal.blockedBusinesses.empty": "No blocked businesses.",

  "personal.blockedBusinesses.lede": "Businesses that cannot send you customer connection requests or reminders.",

  "personal.blockedBusinesses.title": "Blocked businesses",

  "personal.blockedBusinesses.unblock": "Unblock",

  "personal.blockedBusinesses.unblockFailed": "Could not unblock this business.",

  "personal.consentAction.waitCooldown": "Please wait a moment before trying again.",

  "personal.body": "Start a Business and organization features continue on authorized surfaces.",

  "personal.customerLinks.accept": "Tanggapin",

  "personal.customerLinks.acceptFailed": "Hindi matanggap ang kahilingan sa link.",

  "personal.customerLinks.acceptHint": "Kapag tinanggap, makikilala ka ng tindahan para sa mga order at resibo. Hindi ito nagbibigay ng staff access.",

  "personal.customerLinks.blockBusiness": "Block this business",

  "personal.customerLinks.blockConfirm": "Blocking prevents this business from sending you future customer connection requests or reminders. It does not erase transactions held by the business.",

  "personal.customerLinks.blockFailed": "Could not block this business.",

  "personal.customerLinks.cardPrompt": "Gusto ng tindahang ito na i-link ang iyong ExItS account bilang customer nila.",

  "personal.customerLinks.decline": "Tanggihan",

  "personal.customerLinks.declineFailed": "Hindi matanggihan ang kahilingan sa link.",

  "personal.customerLinks.duplicateCount": "{count} pending from this store",

  "personal.customerLinks.emptyDetail": "Kapag may tindahang magpadala ng customer link request, lalabas ito dito.",

  "personal.customerLinks.emptyTitle": "Walang nakabinbing kahilingan sa link",

  "personal.customerLinks.errorDetail": "Hindi ma-load ang customer link requests. Subukan muli.",

  "personal.customerLinks.errorTitle": "Hindi ma-load ang mga kahilingan sa link",

  "personal.customerLinks.expiresAt": "Mag-e-expire",

  "personal.customerLinks.lede": "Tanggapin ang tindahan para i-link ang iyong Personal account bilang customer nila. Tanggihan kung hindi mo ito kilala.",

  "personal.customerLinks.listTitle": "Nakabinbin",

  "personal.customerLinks.requestedAt": "Hiniling",

  "personal.customerLinks.statusAccepted": "Tinanggap",

  "personal.customerLinks.statusDeclined": "Tinanggihan",



  "personal.customerLinks.historyTitle": "History",

  "personal.customerLinks.historyEmptyTitle": "No resolved link requests",

  "personal.customerLinks.historyEmptyDetail": "Accepted, declined, expired, and revoked requests appear here.",

  "personal.customerLinks.statusExpired": "Expired",

  "personal.customerLinks.statusRevoked": "Revoked",

  "personal.customerLinks.statusPending": "Nakabinbin",

  "personal.customerLinks.title": "Mga kahilingan sa link ng tindahan",

  "personal.emptyDetail": "Magdagdag ng tao at i-record ang perang inutang o inutang sa iyo.",

  "personal.emptyTitle": "Wala pang Utang",

  "personal.explore.billingMonth": "month",

  "personal.explore.billingYear": "year",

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
  "personal.explore.billingBestValueSave": "Best value ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Save {percent}%",
  "personal.explore.billingSavePercent": "Save {percent}%",
  "personal.explore.cycleSavings": "Save {percent}%",
  "personal.explore.cycleSavingsDetail": "Save {amount} Ãƒâ€šÃ‚Â· {percent}%",
  "personal.explore.equivalentMonthly": "{amount}/month equivalent",
  "personal.startBusiness.baseAmount": "Base",
  "personal.startBusiness.discount": "Discount ({percent}%)",
  "personal.startBusiness.totalDueNow": "Total due now",
  "personal.startBusiness.paymentMethodsHint": "Susuriin mo muna ang total, tapos magpapatuloy sa secure na payment provider.",

  "personal.explore.billingToggleAria": "Billing period",

  "personal.explore.annualSavings": "Save {percent}% vs monthly",

  "personal.explore.capacityLine": "{branches} branch Ãƒâ€šÃ‚Â· {staff} staff Ãƒâ€šÃ‚Â· {devices} POS",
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
  "paymentMethods.loading": "Loading payment methodsÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦",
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

  "personal.explore.emptyDetail": "No active POS plans are published yet.",

  "personal.explore.emptyTitle": "No plans available",

  "personal.explore.errorDetail": "Commercial plans could not be loaded. Try again.",

  "personal.explore.errorTitle": "Could not load plans",

  "personal.explore.featureBranches": "Up to {count} branches",

  "personal.explore.featureBusinessTypes": "Up to {count} business types",

  "personal.explore.featureCredit": "Customer credit",

  "personal.explore.featureDevices": "Up to {count} POS devices",

  "personal.explore.featureExport": "Exports",

  "personal.explore.featureReports": "Advanced reports",

  "personal.explore.featureStaff": "Up to {count} active staff",

  "personal.explore.lede": "Choose a plan, then create your business organization.",

  "personal.explore.loading": "Loading plans?",

  "personal.explore.localValidationNote": "Test mode: Ang Subscribe ay magpapatuloy sa secure na payment provider. Walang totoong singil.",
  "subscriptionCheckout.title": "Subscription checkout",
  "subscriptionCheckout.lede": "Suriin ang total ng plan, tapos magpatuloy sa secure na pagbabayad.",
  "subscriptionCheckout.loading": "Loading payment?",
  "subscriptionCheckout.retry": "Retry",
  "subscriptionCheckout.errorTitle": "Could not load payment",
  "subscriptionCheckout.errorDetail": "This subscription payment could not be loaded. Try again.",
  "subscriptionCheckout.missingOrganization": "Select your business organization to continue checkout.",
  "subscriptionCheckout.alreadyPaid": "This payment is already marked paid.",
  "subscriptionCheckout.viewReceipt": "View receipt",
  "subscriptionCheckout.testBannerTitle": "TEST PAYMENT",
  "subscriptionCheckout.testBannerBody": "Walang totoong singil. Test mode ng payment provider ang checkout na ito.",
  "subscriptionCheckout.summaryTitle": "Order summary",
  "subscriptionCheckout.plan": "Plan",
  "subscriptionCheckout.billing": "Billing",
  "subscriptionCheckout.reference": "Reference",
  "subscriptionCheckout.base": "Subtotal",
  "subscriptionCheckout.discount": "Discount",
  "subscriptionCheckout.total": "Total due",
  "subscriptionCheckout.methodTitle": "Payment method",
  "subscriptionCheckout.continueSecure": "Magpatuloy sa secure na pagbabayad",
  "subscriptionCheckout.secureProviderHint": "Magpapatuloy ka sa aming secure na payment provider para tapusin ang bayad.",
  "subscriptionCheckout.redirecting": "Binubuksan ang secure na pagbabayad...",
  "subscriptionCheckout.hostedFailed": "Hindi masimulan ang bayad. Subukan muli.",
  "billingPayment.verifyingTitle": "Natanggap ang bayad",
  "billingPayment.verifyingBody": "Bine-verify ang iyong bayad...",
  "billingPayment.paidTitle": "Aktibo na ang subscription",
  "billingPayment.paidBody": "Aktibo na ang iyong subscription.",
  "billingPayment.pendingTitle": "Nakabinbin ang bayad",
  "billingPayment.pendingBody": "Hindi pa kinukumpirma ng payment provider ang bayad na ito.",
  "billingPayment.failedTitle": "Hindi nagtagumpay ang bayad",
  "billingPayment.failedBody": "Walang binago sa subscription. Maaari kang sumubok muli.",
  "billingPayment.cancelledTitle": "Kinansela ang bayad",
  "billingPayment.cancelledBody": "Walang binago sa subscription. Maaari kang bumalik sa mga plan at sumubok muli.",
  "billingPayment.delayedTitle": "Kinukumpirma pa",
  "billingPayment.delayedBody": "Kinukumpirma pa ang iyong bayad. Maaari kang umalis at tingnan muli ang Billing maya-maya.",
  "billingPayment.tryAgain": "Subukan muli",
  "billingPayment.backToBilling": "Bumalik sa billing",
  "orgSubscription.continueSecure": "Magpatuloy sa secure na pagbabayad",
  "orgSubscription.currency": "Pera",
  "orgSubscription.secureProviderHint": "Magpapatuloy ka sa aming secure na payment provider para tapusin ang bayad.",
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
  "subscriptionCheckout.processing": "ProcessingÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦",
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
  "subscriptionCheckout.card.scenarioSuccess": "4242ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ success",
  "subscriptionCheckout.card.scenarioDecline": "4000ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦0002 fail",
  "subscriptionCheckout.card.scenarioProcessing": "4000ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦9995 processing",
  "subscriptionCheckout.card.ruleSuccess": "4242 4242 4242 4242 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Paid",
  "subscriptionCheckout.card.ruleDecline": "4000 0000 0000 0002 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Failed",
  "subscriptionCheckout.card.ruleProcessing": "4000 0000 0000 9995 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Processing",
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

  "personal.explore.noTrial": "No trial",

  "personal.explore.paymentNote": "Production payment providers are not wired. Trial activation does not charge a card.",

  "personal.explore.paymentUnavailable": "Paid subscribe is not available without a configured payment provider.",

  "personal.explore.retry": "Retry",

  "personal.explore.selectHint": "Magsimula ng trial kung available. Ang bayad na plan ay magpapatuloy sa secure checkout. Walang totoong singil sa test mode.",

  "personal.explore.startTrial": "Start trial",

  "personal.explore.subscribe": "Mag-subscribe",
  "personal.subscriptions.title": "Mga subscription",
  "personal.subscriptions.lede": "Isang organisasyon lang ang bawat produkto. Dagdag na tindahan ay branch ng organisasyong iyon.",
  "personal.subscriptions.noOrganization": "Walang organisasyon",
  "personal.subscriptions.getStarted": "Magsimula",
  "personal.subscriptions.openProduct": "Buksan",
  "personal.subscriptions.manage": "Pamahalaan ang subscription",
  "personal.subscriptions.choosePlan": "Pumili ng plan",
  "personal.subscriptions.reactivate": "I-reactivate",
  "personal.subscriptions.upgrade": "I-upgrade",
  "personal.subscriptions.managedByOrganization": "Ang subscription ay pinamamahalaan ng organisasyon",
  "personal.subscriptions.noActiveSubscription": "Walang aktibong subscription",
  "personal.subscriptions.alreadyHave": "May {product} na organisasyon ka na.",
  "personal.subscriptions.trialEnds": "Matatapos ang trial sa {date}",
  "personal.subscriptions.loadError": "Hindi ma-load ang mga subscription.",
  "personal.subscriptions.role": "Tungkulin",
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

  "personal.explore.title": "Explore POS plans",

  "personal.explore.trialDays": "{days}-day trial",

  "personal.guide.accessDeterminedOnOpen": "Ang tunay mong access ay makikita kapag binuksan mo ang feature.",

  "personal.guide.availableWhenApplicable": "Available kapag naaangkop.",

  "personal.guide.availableWhenSupported": "Available kapag sinusuportahan ng browser ang pag-install.",

  "personal.guide.category.account": "Account",

  "personal.guide.category.activity": "Aktibidad",

  "personal.guide.category.business": "Negosyo",

  "personal.guide.category.money": "Pera at Utang",

  "personal.guide.category.people": "Mga tao",

  "personal.guide.category.productivity": "Produktibidad",

  "personal.guide.category.shopping": "Pamimili",

  "personal.guide.collapse": "Itago ang detalye",

  "personal.guide.emptyFilter": "Walang feature sa filter na ito.",

  "personal.guide.expand": "Ipakita ang detalye",

  "personal.guide.feature.account-security.bullet1": "Piliin ang iyong wika.",

  "personal.guide.feature.account-security.bullet2": "Itakda ang light, dark, o system na tema.",

  "personal.guide.feature.account-security.bullet3": "Ayusin ang density para mas komportable ang screen.",

  "personal.guide.feature.account-security.description": "Wika, tema, at itsura ng app sa device mo.",

  "personal.guide.feature.account-security.title": "Mga pangunahing setting",

  "personal.guide.feature.business-qr.bullet1": "I-scan ang business QR gamit ang camera ng telepono.",

  "personal.guide.feature.business-qr.bullet2": "Buksan ang public store, tapos mag-sign in o mag-register kung kailangan.",

  "personal.guide.feature.business-qr.bullet3": "Ang business QR ay nagbubukas ng tindahan. Hindi nito nililipat ang ownership.",

  "personal.guide.feature.business-qr.description": "Buksan ang participating store mula sa business QR nito.",

  "personal.guide.feature.business-qr.title": "I-scan ang business QR",

  "personal.guide.feature.business-switching.bullet1": "Buksan ang More para lumipat kung may negosyo ka.",

  "personal.guide.feature.business-switching.bullet2": "Kailangan ng internet para lumipat.",

  "personal.guide.feature.business-switching.bullet3": "Ang staff account ay nananatili sa organisasyon nito.",

  "personal.guide.feature.business-switching.description": "Lumipat sa pagitan ng Personal at negosyong pag-aari mo.",

  "personal.guide.feature.business-switching.title": "Lumipat sa negosyo",

  "personal.guide.feature.checkout.bullet1": "Tinitingnan sa checkout ang current price, stock, at fulfillment.",

  "personal.guide.feature.checkout.bullet2": "Pickup o delivery depende sa inaalok ng merchant.",

  "personal.guide.feature.checkout.bullet3": "Cash, GCash, o Utang lalabas lang kung sinusuportahan ng tindahan.",

  "personal.guide.feature.checkout.description": "Mag-order gamit ang kasalukuyang presyo at options ng tindahan.",

  "personal.guide.feature.checkout.title": "Checkout",

  "personal.guide.feature.customer-links.bullet1": "Puwedeng mag-request ang tindahan na ikonekta ang Personal account mo.",

  "personal.guide.feature.customer-links.bullet2": "Tanggapin lang ang mga tindahang kilala mo.",

  "personal.guide.feature.customer-links.bullet3": "Ito ay customer link, hindi staff access.",

  "personal.guide.feature.customer-links.description": "Tanggapin ang request ng tindahan na i-link ka bilang customer.",

  "personal.guide.feature.customer-links.title": "Ugnayan sa customer",

  "personal.guide.feature.install-pwa.bullet1": "Opsiyonal ang install ? puwede kang magpatuloy sa browser.",

  "personal.guide.feature.install-pwa.bullet2": "Kung inaalok, idagdag ang ExItS parang app sa telepono.",

  "personal.guide.feature.install-pwa.bullet3": "Magpatuloy sa browser kung walang install.",

  "personal.guide.feature.install-pwa.description": "Idagdag ang ExItS sa home screen kung pwede sa browser.",

  "personal.guide.feature.install-pwa.title": "I-install ang ExItS",

  "personal.guide.feature.invitations.bullet1": "Tanggapin o tanggihan ang gustong kumonekta.",

  "personal.guide.feature.invitations.bullet2": "Tingnan ang request na pinadala at natanggap mo.",

  "personal.guide.feature.invitations.bullet3": "Ang pagkonekta ay hindi nagbibigay ng access sa negosyo mo.",

  "personal.guide.feature.invitations.description": "Suriin ang connection requests mula sa ibang Personal account.",

  "personal.guide.feature.invitations.title": "Mga imbitasyon at kahilingan",

  "personal.guide.feature.my-orders.bullet1": "Tingnan ang mga recent order at status nila.",

  "personal.guide.feature.my-orders.bullet2": "Buksan ang order para sa pickup, delivery, at bayad.",

  "personal.guide.feature.my-orders.bullet3": "May status updates din sa Notifications kung ipinadala.",

  "personal.guide.feature.my-orders.description": "Sundan ang order na inilagay mo sa naka-konektang tindahan.",

  "personal.guide.feature.my-orders.title": "Aking mga order",

  "personal.guide.feature.notifications.bullet1": "Basahin ang order status mula sa tindahan.",

  "personal.guide.feature.notifications.bullet2": "Tingnan ang imbitasyon at customer-link request.",

  "personal.guide.feature.notifications.bullet3": "Buksan ang abiso para pumunta sa related screen.",

  "personal.guide.feature.notifications.description": "Tingnan ang order updates, imbitasyon, at request sa isang inbox.",

  "personal.guide.feature.notifications.title": "Mga abiso",

  "personal.guide.feature.ownership-transfer.bullet1": "Puwedeng i-alok sa iyo ng kasalukuyang owner ang ownership.",

  "personal.guide.feature.ownership-transfer.bullet2": "Suriin ang request, tapos tanggapin o tanggihan.",

  "personal.guide.feature.ownership-transfer.bullet3": "Ang pag-scan ng business QR ay hindi naglilipat ng ownership.",

  "personal.guide.feature.ownership-transfer.description": "Suriin ang request na ilipat ang negosyo sa Personal account mo.",

  "personal.guide.feature.ownership-transfer.title": "Paglilipat ng ownership",

  "personal.guide.feature.people.bullet1": "Magdagdag ng tao with o without ExItS account.",

  "personal.guide.feature.people.bullet2": "Buksan ang isang tao para makita ang relasyon ninyo.",

  "personal.guide.feature.people.bullet3": "Ang People ang listahan sa likod ng Utang at invite.",

  "personal.guide.feature.people.description": "Listahan ng taong sinusubaybayan mo para sa Utang at koneksyon.",

  "personal.guide.feature.people.title": "Mga tao",

  "personal.guide.feature.personal-qr.bullet1": "Ipakita ang Personal QR sa kaibigan o tindahan.",

  "personal.guide.feature.personal-qr.bullet2": "Hayaan silang idagdag ka nang hindi nagtatype ng ID.",

  "personal.guide.feature.personal-qr.bullet3": "Ito ay Personal identity, hindi business QR.",

  "personal.guide.feature.personal-qr.description": "Ibahagi ang iyong Personal ExItS ID para mahanap ka.",

  "personal.guide.feature.personal-qr.title": "Personal QR",

  "personal.guide.feature.profile.bullet1": "Tingnan ang pangalang nakikita sa Personal account mo.",

  "personal.guide.feature.profile.bullet2": "I-update kung paano ka lumalabas sa tao at tindahan.",

  "personal.guide.feature.profile.bullet3": "Panatilihing tama ang iyong contact details.",

  "personal.guide.feature.profile.description": "Tingnan at i-update ang pangalan at contact details mo.",

  "personal.guide.feature.profile.title": "Personal na profile",

  "personal.guide.feature.shopping-cart.bullet1": "Isang merchant lang ang nasa cart mo sa isang pagkakataon.",

  "personal.guide.feature.shopping-cart.bullet2": "Nanatili ang cart kung mag-refresh o umalis ka saglit.",

  "personal.guide.feature.shopping-cart.bullet3": "Nalilinis ang cart pag successful ang order.",

  "personal.guide.feature.shopping-cart.description": "Magdagdag ng items mula sa isang tindahan, tapos mag-checkout.",

  "personal.guide.feature.shopping-cart.title": "Cart",

  "personal.guide.feature.start-business.bullet1": "Pumili ng plan, tapos gawin ang negosyo.",

  "personal.guide.feature.start-business.bullet2": "Puwede kang magmay-ari ng negosyo nang hindi maging staff.",

  "personal.guide.feature.start-business.bullet3": "Depende sa account at plan options ang availability.",

  "personal.guide.feature.start-business.description": "Gumawa ng organisasyon at buksan ang owner workspace.",

  "personal.guide.feature.start-business.title": "Magsimula ng Negosyo",

  "personal.guide.feature.stores.bullet1": "Tingnan ang tindahang nag-link sa iyo bilang customer.",

  "personal.guide.feature.stores.bullet2": "Buksan ang tindahan para mamili kung available ang order.",

  "personal.guide.feature.stores.bullet3": "Ang options ay depende sa negosyo.",

  "personal.guide.feature.stores.description": "Tumingin sa mga negosyong naka-konekta sa Personal account mo.",

  "personal.guide.feature.stores.title": "Mga tindahan",

  "personal.guide.feature.todo-reminders.bullet1": "Magtakda ng due date kapag gumagawa o nag-eedit.",

  "personal.guide.feature.todo-reminders.bullet2": "Tingnan ang Today, Upcoming, at Overdue sa Home at To-do.",

  "personal.guide.feature.todo-reminders.bullet3": "Paalala lang ito ? hindi nito ginagalaw ang pera.",

  "personal.guide.feature.todo-reminders.description": "Gamitin ang due dates para makita ang upcoming at overdue.",

  "personal.guide.feature.todo-reminders.title": "Mga paalala sa gawain",

  "personal.guide.feature.todo.bullet1": "Magdagdag ng gawain para ngayon o sa susunod.",

  "personal.guide.feature.todo.bullet2": "Kumpletuhin, i-reopen, o kanselahin kung nagbago ang plano.",

  "personal.guide.feature.todo.bullet3": "I-link ang gawain sa tao o Utang account kung kailangan.",

  "personal.guide.feature.todo.description": "Itala ang personal na gawain at due dates.",

  "personal.guide.feature.todo.title": "Mga gawain",

  "personal.guide.feature.utang-settlement.bullet1": "I-settle kapag wala nang dapat bayaran.",

  "personal.guide.feature.utang-settlement.bullet2": "Magkaroon ng malinaw na record na tapos na ang account.",

  "personal.guide.feature.utang-settlement.bullet3": "Buksan ang Utang account para mag-settle doon.",

  "personal.guide.feature.utang-settlement.description": "Isara ang balance kapag tapos na kayo ng kabilang tao.",

  "personal.guide.feature.utang-settlement.title": "Settlement",

  "personal.guide.feature.utang.bullet1": "I-record ang perang ipinahiram at inutang mo.",

  "personal.guide.feature.utang.bullet2": "Tingnan ang balances at magdagdag ng bayad.",

  "personal.guide.feature.utang.bullet3": "Buksan ang account para sa buong history.",

  "personal.guide.feature.utang.description": "Subaybayan ang utang mo o utang sa iyo.",

  "personal.guide.feature.utang.title": "Utang",

  "personal.guide.filterAll": "Lahat",

  "personal.guide.filterAria": "Filter ng progreso ng gabay",

  "personal.guide.filterCompleted": "Tapos na",

  "personal.guide.filterNotExplored": "Hindi pa natuklasan",

  "personal.guide.lede": "Alamin kung ano ang magagawa mo sa iyong Personal account.",

  "personal.guide.markLearned": "Markahan bilang natutunan",

  "personal.guide.percent": "{percent}%",

  "personal.guide.progress": "{explored} sa {total} na feature ang natuklasan",

  "personal.guide.showHomeCard": "Ipakita ang guide card sa Home",

  "personal.guide.stateInProgress": "Binuksan",

  "personal.guide.stateLearned": "Tapos na",

  "personal.guide.stateNotExplored": "Hindi pa natuklasan",

  "personal.guide.title": "Tuklasin ang ExItS",

  "personal.guide.tryIt": "Subukan",

  "personal.guide.whatYouCanDo": "Ano ang magagawa mo:",

  "personal.home.actionLent": "Perang inutang nila",

  "personal.home.actionOwe": "Perang utang ko",

  "personal.home.actionPeople": "Magdagdag ng tao",
  "personal.home.actionPerson": "Person",

  "personal.home.actionStartBusiness": "Magsimula ng Negosyo",
  "personal.home.actionBusiness": "Business",

  "personal.home.actionStores": "Mga tindahan",

  "personal.home.actionTodo": "Magdagdag ng gawain",

  "personal.home.active": "Aktibo",

  "personal.home.activeMine": "Aking aktibo",

  "personal.home.activeShared": "Ibinahaging info",

  "personal.home.attentionDueSoon": "{count} bayad ang malapit nang due",

  "personal.home.attentionDueSoonOne": "{name} ? malapit nang due",

  "personal.home.attentionOverdue": "{count} bayad ang overdue",

  "personal.home.attentionOverdueOne": "{name} ? overdue ang bayad",

  "personal.home.attentionPending": "{count} entry ang kailangang kumpirmahin",

  "personal.home.guideCardContinue": "Ipagpatuloy ang gabay",

  "personal.home.guideCardDismiss": "Itago ang guide card",
  "personal.home.guideCardHideNextLogin": "Huwag ipakita sa susunod na pag-sign in",

  "personal.home.guideCardLede": "Alamin ang features na available sa Personal account mo.",

  "personal.home.guideCardTitle": "Tuklasin ang ExItS",

  "personal.home.iOwe": "May utang ako",
  "personal.home.myOwedRecord": "I Owed",
  "personal.home.myIOweRecord": "I owed",
  "personal.home.sharedOwedRecord": "I lent",
  "personal.home.sharedIOweRecord": "I lent",
  "personal.home.trackerOwedTitle": "My Ledger",
  "personal.home.trackerOweTitle": "Shared Ledger",

  "personal.home.loadErrorDetail": "Suriin ang koneksyon at subukan muli.",

  "personal.home.loadErrorTitle": "Hindi ma-load ang buod",

  "personal.home.loading": "Naglo-load ng buod",

  "personal.home.needsAttention": "Kailangan ng atensyon",

  "personal.home.owedToMe": "May utang sa akin",

  "personal.home.people": "Mga tao",

  "personal.home.personalTracker": "Personal Tracker",
  "personal.home.welcome": "Welcome,",

  "personal.home.quickActions": "Mabilis na aksyon",

  "personal.home.retry": "Subukan muli",

  "personal.home.stores": "Mga tindahan",

  "personal.home.storesEmptyClear": "Walang dapat bayaran sa tindahan sa ngayon.",

  "personal.home.storesEmptyNone": "Wala pang konektadong tindahan. Mag-link mula sa Higit Pa.",

  "personal.home.storesLoading": "Naglo-load ng balanse ng tindahan?",

  "personal.home.storesToPay": "Stores to Pay",

  "personal.home.storesUnavailable": "Hindi makuha ang balanse ng tindahan sa ngayon.",

  "personal.home.todoEmpty": "Wala pang bukas na gawain. Magdagdag mula sa Gawain.",

  "personal.home.todoSoon": "Lilitaw dito ang personal na gawain sa susunod na update.",

  "personal.home.todoSummary": "Gawain",
  "personal.home.viewAllTodo": "View all",

  "personal.home.todoUnavailable": "Hindi makuha ang bilang ng gawain sa ngayon.",

  "personal.home.todoCachedSummary": "Showing saved to-dos from this device.",

  "personal.home.utangSnapshot": "Personal Tracker",

  "personal.home.utangSummary": "Buod ng Utang",

  "personal.home.viewAllUtang": "Tingnan ang lahat ng Utang",

  "personal.lede": "Subaybayan ang personal na Utang, to-do, at mga store.",

  "personal.merchantReceipt.backToStatement": "Bumalik sa aktibidad",
  "personal.merchantReceipt.title": "Buod ng binili",

  "personal.merchantReceipt.errorTitle": "Hindi ma-load ang resibo",

  "personal.merchantReceipt.lede": "Mga linya ng benta mula sa merchant ledger (read-only).",

  "personal.merchantReceipt.linesSection": "Mga linya",

  "personal.merchantReceipt.loadFailed": "Hindi ma-load ang receipt. Subukan muli.",

  "personal.merchantReceipt.missing": "Hindi natagpuan ang receipt na ito.",

  "personal.merchantReceipt.missingTitle": "Hindi natagpuan ang resibo",

  "personal.merchantReceipt.store": "Tindahan",

  "personal.merchantStatement.backToStores": "Bumalik sa mga tindahan",

  "personal.merchantStatement.denied": "Hindi ka authorized na tingnan ang activity ng store na ito.",

  "personal.merchantStatement.deniedHint": "Ang naka-link na Personal account lang ang makakatingin sa purchase history ng store na ito.",

  "personal.merchantStatement.deniedTitle": "Walang access",

  "personal.merchantStatement.errorTitle": "Hindi ma-load ang aktibidad",

  "personal.merchantStatement.historyLoadError": "Aktibo pa rin ang koneksyon sa tindahan. Subukan ulit.",

  "personal.merchantStatement.historyLoadErrorHint": "Pansamantalang problema sa data ito, hindi sirang koneksyon.",

  "personal.merchantStatement.historyLoadErrorTitle": "Hindi ma-load ang purchase history",

  "personal.merchantStatement.historyLocked": "Kailangan ng Personal extended-history entitlement ang mas lumang settled records.",

  "personal.merchantStatement.historyLockedTitle": "Naka-lock ang extended history",

  "personal.merchantStatement.historyNotReady": "Aktibo ang koneksyon sa tindahan, pero hinahanda pa ang purchase history.",

  "personal.merchantStatement.historyNotReadyHint": "Subukan ulit sandali. Nananatili sa tindahan ang mga seller-owned records.",

  "personal.merchantStatement.historyNotReadyTitle": "Hindi pa handa ang purchase history",

  "personal.merchantStatement.historyUnlock": "Buksan ang rewards",

  "personal.merchantStatement.lede": "Natitirang balanse at mga kamakailang bili mula sa naka-link na tindahan (read-only).",

  "personal.merchantStatement.loadFailed": "Hindi ma-load ang merchant activity. Subukan muli.",

  "personal.merchantStatement.loadMore": "Mag-load pa",

  "personal.merchantStatement.missing": "Hindi pa ma-load ang mga bili para sa store link na ito.",

  "personal.merchantStatement.missingHint": "Maaaring inaayos pa ng tindahan ang iyong customer link, o wala pang na-record na benta sa profile mo. Subukan muli mamaya o tanungin ang tindahan kung inaasahan mo ang activity dito.",

  "personal.merchantStatement.missingTitle": "Hindi available ang purchase history",

  "personal.merchantStatement.noActivityDetail": "Lalabas dito ang mga benta, resibo, at Utang activity mula sa store na ito kapag na-record na.",

  "personal.merchantStatement.noActivityHint": "Mamili sa store na ito o bumalik pagkatapos ng susunod na in-store purchase.",

  "personal.merchantStatement.noActivityTitle": "Wala pang bili",

  "personal.merchantStatement.olderEmptyDetail": "Walang older settled activity na ibinalik para sa store na ito.",

  "personal.merchantStatement.olderEmptyTitle": "Walang mas lumang settled rows",

  "personal.merchantStatement.olderLoad": "I-load ang mas lumang history",

  "personal.merchantStatement.olderSection": "Mas lumang settled history",

  "personal.merchantStatement.openDebtEmptyDetail": "May outstanding balance, pero walang open-debt activity rows na ibinalik.",

  "personal.merchantStatement.openDebtEmptyTitle": "Walang open-debt rows",

  "personal.merchantStatement.openDebtSection": "Bukas na utang",

  "personal.merchantStatement.openPurchases": "Mga bili at aktibidad",

  "personal.merchantStatement.openReceipt": "Tingnan ang buod ng binili",

  "personal.merchantStatement.outstandingLabel": "Kasalukuyang balanse",

  "personal.merchantStatement.recentEmptyDetail": "Lalabas dito ang recent purchases at Utang activity kapag available.",

  "personal.merchantStatement.recentEmptyTitle": "Walang kamakailang aktibidad",

  "personal.merchantStatement.recentSection": "Kamakailang aktibidad",

  "personal.merchantStatement.title": "Aktibidad ng tindahan",

  "personal.merchants.listTitle": "Your stores",

  "personal.merchants.listLede": "Shop, review purchases, and manage store connections.",

  "personal.merchants.search": "Search stores",

  "personal.merchants.searchPlaceholder": "Store name",

  "personal.merchants.filter.label": "Filter stores",

  "personal.merchants.filter.all": "All",

  "personal.merchants.filter.canOrder": "Can order",

  "personal.merchants.filter.unavailable": "Unavailable",

  "personal.merchants.noResultsTitle": "No matches",

  "personal.merchants.noResultsBody": "Try a different store name or filter.",

  "personal.merchants.linkedAs": "Linked as {name}",

  "personal.merchants.linkedSince": "Linked",

  "personal.merchants.manageConnection": "Manage connection",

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

  "personal.merchantsEmptyDetail": "Kapag ini-link ng negosyo ang iyong Personal account bilang customer, lalabas ito dito para makapag-order.",

  "personal.merchantsEmptyTitle": "Walang naka-konektang tindahan",

  "personal.merchantsLede": "Mamili sa mga tindahang naka-link ka. Hindi kasama sa package na ito ang public storefront URL.",

  "personal.merchantsLink": "Mga tindahan",

  "personal.merchantsTitle": "Mga tindahan",

  "personal.more.back": "Back to More",

  "personal.more.exploreExits": "Tuklasin ang ExItS",

  "personal.ownershipTransfers.moreTile": "Paglilipat ng ownership",

  "personal.workplaces.title": "Mga workplace",

  "personal.workplaces.lede":

    "Mga negosyo kung saan ka staff. Mananatiling hiwalay ang Personal account sa work login ng bawat workplace.",

  "personal.workplaces.moreTile": "Mga workplace",

  "personal.workplaces.pendingSection": "Mga pending invitation",

  "personal.workplaces.mineSection": "Mga workplace ko",

  "personal.workplaces.pendingEmpty": "Walang pending na staff invitation.",

  "personal.workplaces.openInvitations": "Buksan ang staff invitations",

  "personal.workplaces.emptyTitle": "Wala ka pang workplace.",

  "personal.workplaces.emptyDetail":

    "Kapag tumanggap ka ng staff invitation, mananatili rito ang workplace kasama ang work login mo.",

  "personal.workplaces.loadError": "Hindi ma-load ang mga workplace.",

  "personal.workplaces.statusActive": "Active na staff",

  "personal.workplaces.statusSuspended": "Nasuspinde",

  "personal.workplaces.role": "Role",

  "personal.workplaces.branch": "Branch",

  "personal.workplaces.roleUnknown": "Hindi pa na-assign",

  "personal.workplaces.branchUnknown": "Hindi pa na-assign",

  "personal.workplaces.branchPending": "I-a-assign pagkatapos ng sync",

  "personal.workplaces.workLogin": "Work login",

  "personal.workplaces.personalAccount": "Personal account",

  "personal.workplaces.open": "Buksan ang workplace",

  "personal.workplaces.openNamed": "Buksan ang {org}",

  "personal.workplaces.copyLogin": "Kopyahin ang login",

  "personal.workplaces.copied": "Nakopya",

  "personal.workplaces.copyFailed": "Hindi makopya ang work login.",

  "personal.workplaces.acceptedTitle": "Nasa team ka na",

  "personal.workplaces.acceptedLede": "Staff ka na sa {org}.",

  "personal.workplaces.viewMine": "Tingnan ang mga workplace ko",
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

  "personal.ownershipTransfers.moreTileCount": "Paglilipat ng ownership ({count})",

  "personal.ownershipTransfers.title": "Paglilipat ng ownership",

  "personal.ownershipTransfers.lede":

    "Kapag inialok sa iyo ang ownership ng negosyo, suriin at tanggapin o tanggihan dito.",

  "personal.ownershipTransfers.emptyTitle": "Walang nakabinbing paglilipat ng ownership",

  "personal.ownershipTransfers.emptyDetail":

    "Lilitaw dito ang mga alok na ilipat sa iyo ang ownership ng negosyo.",

  "personal.ownershipTransfers.errorTitle": "Hindi ma-load ang mga transfer",

  "personal.ownershipTransfers.errorDetail":

    "Hindi ma-load ang ownership transfers. Suriin ang koneksyon at subukan muli.",

  "personal.ownershipTransfers.retry": "Subukan muli",

  "personal.ownershipTransfers.cardHint":

    "Kapag tinanggap, ikaw ang Organization Owner. Nananatili sa organisasyon ang datos ng negosyo.",

  "personal.ownershipTransfers.expiresAt": "Mag-e-expire sa {date}",

  "personal.ownershipTransfers.statusPending": "Nakabinbin",

  "personal.ownershipTransfers.statusExpired": "Nag-expire",

  "personal.ownershipTransfers.expiredDetail":

    "Nag-expire na ang alok na ito. Hilingin sa kasalukuyang may-ari na magpadala ng bago kung kailangan pa.",

  "personal.ownershipTransfers.accept": "Tanggapin",

  "personal.ownershipTransfers.decline": "Tanggihan",

  "personal.ownershipTransfers.cancel": "Kanselahin",

  "personal.ownershipTransfers.acceptTitle": "Maging may-ari ng {name}?",

  "personal.ownershipTransfers.acceptBulletOwner":

    "Ikaw ang magiging Organization Owner ng negosyong ito.",

  "personal.ownershipTransfers.acceptBulletLeave":

    "Aalis ang kasalukuyang may-ari sa organisasyon.",

  "personal.ownershipTransfers.acceptBulletDataStays":

    "Nanatili sa organisasyon ang profile, staff, inventory, benta, at suppliers.",

  "personal.ownershipTransfers.acceptBulletNotTransferred":

    "Hindi nito inililipat ang Personal data, Personal Utang, paraan ng bayad, POS-local roles, o device registrations.",

  "personal.ownershipTransfers.acceptConfirm": "Tanggapin ang ownership",

  "personal.ownershipTransfers.declineTitle": "Tanggihan ang ownership ng {name}?",

  "personal.ownershipTransfers.declineConfirm": "Tanggihan ang alok",

  "personal.ownershipTransfers.acceptFailed": "Hindi matanggap ang ownership transfer na ito.",

  "personal.ownershipTransfers.declineFailed": "Hindi matanggihan ang ownership transfer na ito.",

  "personal.ownershipTransfers.staleConflict":

    "Nagbago ang transfer. Na-refresh ang listahan ? suriin muli.",

  "personal.ownershipTransfers.successTitle": "Ikaw na ang may-ari ng {name}",

  "personal.ownershipTransfers.successDetail":

    "Maaari mong buksan ang business workspace ngayon, o manatili sa Personal.",

  "personal.ownershipTransfers.goToBusiness": "Pumunta sa negosyo",

  "personal.ownershipTransfers.stayPersonal": "Manatili sa Personal",

  "personal.more.group.account": "Account",

  "personal.more.group.business": "Settings & business",

  "personal.more.group.commerce": "Stores & orders",

  "personal.more.group.social": "People & alerts",

  "personal.more.lede": "Stores, preferences, and Start a Business.",

  "personal.more.startBusiness": "Start a Business",

  "personal.more.stores": "Mga tindahan",

  "personal.more.switchToBusiness": "Switch to business",

  "personal.more.switchingBusiness": "Switching?",

  "personal.more.title": "Iba pa",
  "personal.install.title": "Idagdag ang ExItS sa iyong telepono",
  "personal.install.detail": "Buksan ang ExItS mula sa Home Screen sa susunod.",
  "personal.install.accept": "I-install ang ExItS",
  "personal.install.later": "Sa ibang pagkakataon",
  "personal.install.iosTitle": "Idagdag ang ExItS sa Home Screen",
  "personal.install.iosStep1": "Pindutin ang Share",
  "personal.install.iosStep2": "Piliin ang \"Add to Home Screen\"",
  "personal.install.iosStep3": "Pindutin ang \"Add\"",
  "personal.install.gotIt": "Naintindihan",
  "personal.install.more": "I-install ang ExItS",
  "personal.install.unsupported": "I-install ang ExItS kapag kaya na ng browser ang Home Screen icon.",
  "personal.install.accepted": "Kumpirmahin ang prompt ng browser para matapos ang pagdagdag ng ExItS.",

  "personal.myOrdersLede": "Mga pickup at delivery order na inilagay mo sa mga naka-konektang tindahan.",

  "personal.myOrdersLink": "Mga order ko",

  "personal.myOrdersTitle": "Mga order ko",

  "personal.nav.aria": "Personal navigation",

  "personal.nav.home": "Bahay",

  "personal.nav.more": "Iba pa",

  "personal.nav.orders": "Mga order",

  "personal.nav.todo": "Gawain",

  "personal.nav.utang": "Utang",

  "personal.orderingAvailable": "Pwede mag-order",

  "personal.orderingUnavailable": "Hindi pwede mag-order",

  "personal.orderingUnavailableDetail": "Hindi tumatanggap ng online customer orders ang store na ito ngayon.",

  "personal.orderingUnavailableHint": "Bumalik mamaya, o tingnan ang iyong purchase history sa store na ito.",

  "personal.profile.accountClass": "Account class",

  "personal.profile.cancel": "Cancel",

  "personal.profile.edit": "I-edit ang profile",

  "personal.profile.email": "Email",

  "personal.profile.lede": "Detalye ng Personal account mo.",

  "personal.profile.loadFailed": "Hindi available ang profile",

  "personal.profile.loadFailedDetail": "Hindi ma-load ang profile. Subukan ulit.",

  "personal.profile.loading": "Naglo-load ang profile?",

  "personal.profile.name": "Pangalan",

  "personal.profile.save": "I-save",

  "personal.profile.saveFailed": "Hindi na-save ang profile.",

  "personal.profile.saving": "Sineseve?",

  "personal.profile.title": "Profile",

  "personal.profile.updated": "Na-update ang profile.",

  "personal.profile.username": "Username",

  "personal.rewards.comingSoon": "Darating sa susunod na update ang reward balance at redemption. Dito din ang extended history unlock.",

  "personal.rewards.lede": "Personal reward points at feature unlocks.",

  "personal.rewards.title": "Rewards",

  "personal.shopLede": "Tumingin ng available na produkto para sa pickup o delivery.",

  "personal.shopLink": "Mamili",

  "personal.social.accept": "Accept",

  "personal.social.acceptFailed": "Could not accept this invitation.",

  "personal.social.acceptLede": "Accept only if you recognize the person who invited you.",

  "personal.social.acceptSuccess": "Invitation accepted. Shared Utang is now linked.",

  "personal.social.acceptTitle": "Utang invitation",

  "personal.social.addReminder": "Add reminder",

  "personal.social.cancelReminder": "Cancel",

  "personal.social.customerLinkAcceptedHint": "Aktibo na ang link ng tindahan sa iyong account.",

  "personal.social.customerLinkDeclinedHint": "Hindi na nakabinbin ang link request na ito.",

  "personal.social.decline": "Decline",

  "personal.social.declineFailed": "Could not decline this invitation.",

  "personal.social.declineSuccess": "Invitation declined.",

  "personal.social.invitationsEmptyDetail": "Create an invitation from a relationship detail.",

  "personal.social.invitationsEmptyTitle": "No invitations",

  "personal.social.invitationsLede": "Invite people to share a Personal Utang record.",

  "personal.social.invitationsTitle": "Mga imbitasyon",

  "personal.social.inviteAndRemind": "Invite and reminders",

  "personal.social.inviteFailed": "Could not create invitation.",

  "personal.social.inviteNoEmail": "No email on file",

  "personal.social.inviteToExits": "Invite to ExItS",

  "personal.social.loadErrorDetail": "Check your connection and try again.",

  "personal.social.loadErrorTitle": "Could not load",

  "personal.social.markRead": "Mark read",

  "personal.social.missingTokenDetail": "Open the invitation link again.",

  "personal.social.missingTokenTitle": "Missing invitation",

  "personal.social.notif.customerLinkPreview": "Idinagdag ka ni {name} bilang customer at gusto niyang i-link ang iyong ExItS account.",

  "personal.social.notif.customerLinkPreviewGeneric": "May tindahang idinagdag ka bilang customer at gusto niyang i-link ang iyong ExItS account.",

  "personal.social.notif.customerLinkTitle": "Kahilingan sa link ng tindahan",

  "personal.social.notif.todoReminderTitle": "Paalala sa gawain",

  "personal.social.notif.utangReminderTitle": "Paalala sa utang",

  "personal.social.notif.ownershipTransferTitle": "Ownership transfer",

  "personal.social.notif.ownershipTransferPreview":

    "Gusto ni {name} i-transfer ang ownership sa iyo.",

  "personal.social.notif.ownershipTransferPreviewGeneric":

    "May negosyong gusto i-transfer ang ownership sa iyo.",

  "personal.social.notif.orderUpdateTitle": "Update sa order",

  "personal.social.notif.orderAcceptedTitle": "Tinanggap ang order",

  "personal.social.notif.orderRejectedTitle": "Tinanggihan ang order",

  "personal.social.notif.orderCancelledTitle": "Kinansela ang order",

  "personal.social.notif.orderReadyTitle": "Handa na para sa pickup",

  "personal.social.notif.orderOutForDeliveryTitle": "Nasa delivery na",

  "personal.social.notif.orderDeliveredTitle": "Naihatid",

  "personal.social.notif.orderCollectedTitle": "Nakuha na",

  "personal.social.notif.orderCompletedTitle": "Tapos na ang order",

  "personal.social.notificationsClose": "Isara ang mga abiso",

  "personal.social.notificationsEmptyDetail": "New alerts will appear here.",

  "personal.social.notificationsEmptyTitle": "No notifications",

  "personal.social.notificationsLede": "In-app alerts for Personal Utang and reminders.",

  "personal.social.notificationsTitle": "Mga abiso",

  "personal.social.openCustomerLink": "Accept or decline",

  "personal.social.openCustomerLinkHint": "Bubuksan ang susunod na screen kung saan mo maaaring i-accept o i-decline ang store na ito.",

  "personal.social.openLinkedStores": "Tingnan ang mga naka-link na tindahan",

  "personal.social.openTodo": "Buksan ang gawain",

  "personal.social.openUtang": "Buksan ang utang",

  "personal.social.qrConnectHint": "Use this to connect with me on ExItS.",

  "personal.social.qrImageAlt": "Personal ExItS QR code",

  "personal.social.qrLede": "Share this ID so others can invite you. Scanning alone does not create debt.",

  "personal.social.qrSafety": "No passwords or secrets are in this ID.",

  "personal.social.qrShareText": "Kumonekta sa akin sa ExItS",
  "personal.connect.with": "Kumonekta kay",
  "personal.connect.action": "Kumonekta",
  "personal.connect.cancel": "Kanselahin",
  "personal.connect.continue": "Magpatuloy",
  "personal.connect.sent": "Naipadala na ang hiling",
  "personal.connect.alreadyConnected": "Konektado na kayo",
  "personal.connect.requestSent": "Naipadala na ang hiling na koneksyon",
  "personal.connect.requestReceived": "Pinadalhan ka na ng hiling na koneksyon ng taong ito.",
  "personal.connect.viewInvitations": "Tingnan ang mga imbitasyon",
  "personal.connect.self": "Ito ang sarili mong ExItS QR.",
  "personal.connect.unavailable": "Hindi available ang ExItS ID na ito.",
  "personal.connect.blocked": "Hindi available ang koneksyon.",
  "personal.connect.invalid": "Hindi wasto ang link na ito.",

  "personal.social.qrTitle": "Aking QR",

  "personal.social.reminderDateRequired": "Choose a reminder time.",

  "personal.social.reminderFailed": "Could not create reminder.",

  "personal.social.reminderInOneHour": "Sa loob ng 1 oras",

  "personal.social.reminderServerHint": "Ipapadala ng ExItS ang paalalang ito bilang in-app notification sa takdang oras.",

  "personal.social.reminderTomorrow": "Bukas ng umaga",

  "personal.social.reminderWhen": "Remind me at",

  "personal.social.resend": "Resend",

  "personal.social.revoke": "Revoke",

  "personal.social.tabAll": "Lahat",

  "personal.social.tabUnread": "Hindi pa nabasa",

  "personal.social.unread": "Unread",

  "personal.social.unreadEmptyDetail": "Nakasabay ka na. Lumipat sa Lahat para makita ang naunang abiso.",

  "personal.social.unreadEmptyTitle": "Walang hindi pa nababasang abiso",

  "personal.startBusiness.addressLine1": "Address",

  "personal.startBusiness.billingCycle": "Billing cycle",

  "personal.startBusiness.businessTypesLoadFailed": "Business types could not be loaded.",

  "personal.startBusiness.changePlan": "Change plan",

  "personal.startBusiness.city": "City",

  "personal.startBusiness.confirmHint": "Confirm to create the organization, activate POS access, and open your workspace.",

  "personal.startBusiness.confirmSubmit": "Create business",

  "personal.startBusiness.contactEmail": "Contact email",

  "personal.startBusiness.contactHelper": "Optional. Copied once into the organization profile ? not kept in sync later.",

  "personal.startBusiness.contactPhone": "Contact phone",

  "personal.startBusiness.contactTitle": "Organization contact",

  "personal.startBusiness.country": "Country",

  "personal.startBusiness.displayName": "Business name",

  "personal.startBusiness.displayNamePlaceholder": "e.g. Ana's Sari-Sari",

  "personal.startBusiness.failed": "Start a Business failed. Try again.",

  "personal.startBusiness.formTitle": "Business details",

  "personal.startBusiness.lede": "Create your organization and open the owner workspace.",
  "personal.startBusiness.staffNote": "Working as staff somewhere else does not stop you from creating your own organization.",

  "personal.startBusiness.loading": "Loading Start a Business?",

  "personal.startBusiness.modeSubscribe": "Subscribe",

  "personal.startBusiness.modeTrial": "Trial",

  "personal.startBusiness.planLoadFailed": "Plan could not be loaded",

  "personal.startBusiness.planLoadFailedDetail": "Return to Explore POS and select a plan again.",

  "personal.startBusiness.planRequired": "Choose a plan first",

  "personal.startBusiness.planRequiredDetail": "Open Explore POS plans, pick a trial or Local Validation subscribe path, then continue.",

  "personal.startBusiness.postalCode": "Postal code",

  "personal.startBusiness.primaryTypeHint": "Choose the type that best matches your store.",

  "personal.startBusiness.primaryTypeRequired": "Choose a primary business type.",

  "personal.startBusiness.primaryTypeTitle": "Primary business type",

  "personal.startBusiness.region": "Region",

  "personal.startBusiness.selectedPlan": "Selected plan",

  "personal.startBusiness.sessionSwitchFailed":

    "Nagawa na ang negosyo, pero hindi napalitan ang session. Mag-sign in ulit para buksan ito.",

  "personal.startBusiness.slug": "Organization slug",

  "personal.startBusiness.slugHint": "Auto-filled from your business name. You cannot edit this.",

  "personal.startBusiness.slugPlaceholder": "Generated from your business name",

  "personal.startBusiness.submitting": "Creating?",

  "personal.startBusiness.title": "Start a Business",

  "personal.startBusiness.trialDays": "{days}-day trial, then the plan price.",

  "personal.startBusiness.useMyContactDetails": "Use my Personal contact details",

  "personal.startBusiness.validationRequired": "Enter a business name.",

  "personal.title": "Personal home",

  "personal.info.open": "About Personal home",

  "personal.info.title": "About Personal home",

  "personal.todo.add": "Magdagdag ng gawain",

  "personal.todo.back": "Bumalik sa gawain",

  "personal.todo.cancel": "Kanselahin",

  "personal.todo.complete": "Markahan bilang tapos",

  "personal.todo.completedToast": "Task completed",

  "personal.todo.concurrencyConflict": "Nagbago ang gawain. I-refresh at subukan muli.",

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

  "personal.todo.countOpen": "Bukas",

  "personal.todo.countOverdue": "Lampas",

  "personal.todo.countToday": "Ngayon",

  "personal.todo.countUpcoming": "Paparating",

  "personal.todo.createTitle": "Bagong gawain",

  "personal.todo.editTitle": "Edit to-do",

  "personal.todo.createSuccess": "To-do added",

  "personal.todo.createSuccessBody": "Your to-do was created.",

  "personal.todo.detailTitle": "Detalye ng gawain",

  "personal.todo.dueAt": "Takdang petsa/oras (opsyonal)",

  "personal.todo.dueLabel": "Takda",

  "personal.todo.edit": "I-edit",

  "personal.todo.emptyDetail": "Gumawa ng gawain sa itaas o palitan ang filter.",

  "personal.todo.emptyTitle": "Walang gawain dito",

  "personal.todo.filterCancelled": "Kinansela",

  "personal.todo.filterCompleted": "Tapos na",

  "personal.todo.filterOpen": "Bukas",

  "personal.todo.filterOverdue": "Lampas na",

  "personal.todo.filterToday": "Ngayon",

  "personal.todo.filterUpcoming": "Paparating",

  "personal.todo.filters": "Mga filter ng gawain",
  "personal.todo.filterAll": "Lahat ng gawain",
  "personal.todo.cardTitle": "Mga gawain",
  "personal.todo.newTask": "Bagong to-do",
  "personal.todo.railSection": "Gawain",
  "personal.todo.groupHeader": "{count} Tasks {label}",
  "personal.todo.closeDetail": "Isara",
  "personal.todo.openFullDetail": "Buksan ang buong detalye",
  "personal.todo.emptyAllTitle": "Wala pang gawain",
  "personal.todo.emptyAllDetail": "Gumawa ng gawain para magsimula.",

  "personal.todo.genericError": "May nangyaring mali. Subukan muli.",

  "personal.todo.lede": "Pribadong gawain na nasa iyong Personal account.",

  "personal.todo.loadErrorDetail": "Suriin ang koneksyon at subukan muli.",

  "personal.todo.loadErrorTitle": "Hindi ma-load ang gawain",

  "personal.todo.loading": "Naglo-load ng gawain",

  "personal.todo.noDue": "Walang takdang petsa",

  "personal.todo.notes": "Tala (opsyonal)",

  "personal.todo.priority": "Prayoridad",

  "personal.todo.priorityHigh": "Mataas",

  "personal.todo.priorityLow": "Mababa",

  "personal.todo.priorityNone": "Wala",

  "personal.todo.priorityNormal": "Karaniwan",

  "personal.todo.reactivate": "I-activate muli",
  "personal.todo.delete": "Tanggalin",
  "personal.todo.deleteConfirmTitle": "Tanggalin ang to-do na ito?",
  "personal.todo.deleteConfirmDetail":
    "Permanenteng aalisin ang kinanselang to-do. Hindi na ito maibabalik.",
  "personal.todo.deleteConfirm": "Permanenteng tanggalin",

  "personal.todo.relatedContact": "Tao",

  "personal.todo.relatedId": "Kaugnay na ID (opsyonal)",

  "personal.todo.relatedNone": "Wala",

  "personal.todo.relatedOrder": "Order ng customer",

  "personal.todo.relatedOrg": "Organisasyon",

  "personal.todo.relatedType": "Kaugnay (opsyonal)",

  "personal.todo.relatedUtang": "Relasyon sa Utang",

  "personal.todo.reminderAt": "Paalala (opsyonal)",

  "personal.todo.reminderDelivered": "Naipadala na ang paalala",

  "personal.todo.reminderPending": "Naka-iskedyul ang paalala",

  "personal.todo.reminderServerHint": "Magpapadala ang ExItS ng in-app notification sa oras na ito habang naka-sign in ka.",

  "personal.todo.reopen": "Buksan muli",

  "personal.todo.reopenedToast": "Task reopened",

  "personal.todo.save": "I-save ang mga pagbabago",

  "personal.todo.saveSuccess": "Changes saved",

  "personal.todo.saveSuccessBody": "Your to-do was updated.",

  "personal.todo.status": "Katayuan",

  "personal.todo.statusCancelled": "Kinansela",

  "personal.todo.statusCompleted": "Tapos na",

  "personal.todo.statusOpen": "Bukas",

  "personal.todo.statusUpdateFailed": "Could not update task status",

  "personal.todo.title": "Gawain",

  "personal.todo.titleField": "Pamagat",

  "personal.todo.undo": "Undo",

  "personal.todo.titleRequired": "Kailangan ang pamagat.",

  "personal.utang.accountsFilterEmptyDetail": "Subukan ang ibang filter o search.",

  "personal.utang.accountsFilterEmptyTitle": "Walang tumutugmang account",

  "personal.utang.accountsLoading": "Nilo-load ang mga account?",

  "personal.utang.accountsUnavailable": "Hindi ma-load ang mga account. Available pa rin ang buod sa itaas.",

  "personal.utang.activeAccounts": "Mga aktibong account",

  "personal.utang.activity": "Aktibidad",

  "personal.utang.addAmount": "Magdagdag ng halaga",

  "personal.utang.addByExitsConfirmHint": "Kumpirmahin ang taong ito bago idagdag sa listahan.",

  "personal.utang.addByExitsHint": "Personal ExItS ID (EX-?) lang, hindi organization ID (ORG?). Hanapin ang tao, kumpirmahin, tapos gumawa ng contact.",

  "personal.utang.addByExitsRequiresOnline": "Kailangan ng internet para magdagdag gamit ang ExItS ID.",

  "personal.utang.addByExitsTitle": "Magdagdag gamit ang ExItS ID / QR",

  "personal.utang.addPerson": "Magdagdag ng tao",

  "personal.utang.addPersonExits": "Magdagdag ng tao gamit ang ExItS ID",

  "personal.utang.addPersonFirst": "Magdagdag muna ng tao",

  "personal.utang.addPersonKindChange": "Palitan ang uri",

  "personal.utang.addPersonKindExits": "May ExItS Personal ID",

  "personal.utang.addPersonKindExitsHint": "I-scan o i-type ang Personal ExItS ID para idagdag sila sa listahan.",

  "personal.utang.addPersonKindLede": "Pumili ng walang ExItS ID o i-link ang Personal ExItS identity.",

  "personal.utang.addPersonKindTitle": "Paano magdagdag",

  "personal.utang.addPersonKindWalkIn": "Walang ExItS ID",

  "personal.utang.addPersonKindWalkInHint": "Pangalan at opsyonal na contact lang. Walang link sa ExItS account.",

  "personal.utang.addPersonManualTitle": "Magdagdag nang walang ExItS ID",

  "personal.utang.adjustBalance": "Iwasto ang balanse",

  "personal.utang.adjustmentDelta": "Adjustment (+/-)",

  "personal.utang.amount": "Halaga",

  "personal.utang.amountRequired": "Maglagay ng halagang higit sa zero.",

  "personal.utang.back": "Bumalik sa Utang",

  "personal.utang.balanceAfter": "Balanse pagkatapos",

  "personal.utang.cancelEdit": "Kanselahin",

  "personal.utang.cancelPending": "Kanselahin",

  "personal.utang.choosePerson": "Pumili ng tao",

  "personal.utang.coming": "Darating sa susunod na Personal update ang buong listahan at bayad ng Utang.",

  "personal.utang.concurrencyConflict": "Nagbago ang rekord. I-refresh at subukan muli.",

  "personal.utang.settle": "I-settle",

  "personal.utang.settleTitle": "I-settle ang utang na ito?",

  "personal.utang.settleConfirm": "Kumpirmahin ang settle",

  "personal.utang.settlePrivateHint": "Ito ay magmamarka sa balanse bilang settled sa iyong pribadong rekord.",

  "personal.utang.settleSharedHint": "Kailangan kumpirmahin ng kabilang panig bago ma-settle ang shared utang.",

  "personal.utang.settleAmount": "Halaga ng settlement",

  "personal.utang.settleAfter": "Balanse pagkatapos mag-settle",

  "personal.utang.settleAwaiting": "Hinihintay ang kumpirmasyon ng kabilang panig sa settlement.",

  "personal.utang.markSettled": "Markahan bilang settled",

  "personal.utang.markSettledHint": "Zero na ang balanse (?0). Markahan bilang settled.",

  "personal.utang.statusSettled": "Settled",

  "personal.utang.statusActive": "Aktibo",

  "personal.utang.statusClosed": "Sarado",

  "personal.utang.settlementEntry": "Settlement",

  "personal.utang.settleStaleConflict": "Nagbago ang balanse. I-refresh at subukan muling mag-settle.",

  "personal.utang.settlePendingBlocked": "Kumpirmahin o i-dispute ang pending entries bago mag-settle.",

  "personal.utang.settleRequiresOnline": "Kailangan ng internet para i-settle ang utang.",

  "personal.utang.confirm": "Kumpirmahin",

  "personal.utang.confirmReceived": "Kumpirmahin ang natanggap",

  "personal.utang.dispute": "I-dispute",

  "personal.utang.disputeKeep": "Panatilihing nakabinbin",

  "personal.utang.disputeReason": "Dahilan (opsyonal)",

  "personal.utang.disputeReasonAmount": "Maling halaga",

  "personal.utang.disputeReasonNotReceived": "Hindi natanggap",

  "personal.utang.disputeReasonOther": "Iba pa",

  "personal.utang.disputeSubmit": "Isumite ang dispute",

  "personal.utang.dueDate": "Takdang petsa (opsyonal)",

  "personal.utang.dueOverdue": "Lampas na",

  "personal.utang.dueSoon": "Malapit na ang takda",

  "personal.utang.dueUpcoming": "Takda",

  "personal.utang.editPerson": "I-edit ang tao",

  "personal.utang.editRequiresOnline": "Kumonekta sa internet para ma-edit ang tao.",

  "personal.utang.email": "Email (opsyonal)",

  "personal.utang.emailLinkedReadonly": "Email mula sa naka-link na ExItS account (read-only)",

  "personal.utang.entryType": "Uri",

  "personal.utang.entryTypeAdjustment": "Pagwawasto ng balanse",

  "personal.utang.entryTypeLoan": "Dinagdag na halaga",

  "personal.utang.entryTypePayment": "Bayad",

  "personal.utang.filterAll": "Lahat",

  "personal.utang.filterIOwe": "Inutang ko",

  "personal.utang.filterLabel": "Filter ng account",

  "personal.utang.filterOwedToMe": "Utang sa akin",

  "personal.utang.genericError": "May nangyaring mali. Subukan muli.",

  "personal.utang.historyEmptyDetail": "Lalabas dito ang mga bayad at adjustment.",

  "personal.utang.historyEmptyTitle": "Wala pang aktibidad",

  "personal.utang.lede": "Perang inutang nila at perang utang mo.",

  "personal.utang.lent": "Perang inutang nila",

  "personal.utang.lentLede": "Perang utang sa iyo ng ibang tao.",

  "personal.utang.linkExitsId": "I-link ang ExItS ID",

  "personal.utang.linked": "Naka-link",

  "personal.utang.linkedBadge": "Naka-link",

  "personal.utang.listEmptyDetail": "Gumawa ng unang rekord sa itaas.",

  "personal.utang.listEmptyDetailLent": "Open Record money lent above to add your first entry.",

  "personal.utang.listEmptyDetailOwe": "Open Record money I owe above to add your first entry.",

  "personal.utang.listEmptyTitle": "Wala pang rekord",

  "personal.utang.loadErrorDetail": "Suriin ang koneksyon at subukan muli.",

  "personal.utang.loadErrorTitle": "Hindi ma-load ang Utang",

  "personal.utang.name": "Pangalan",

  "personal.utang.nameRequired": "Kailangan ang pangalan.",

  "personal.utang.needsConfirmation": "Kailangan ng kumpirmasyon",

  "personal.utang.noBalanceChange": "Wala pang pagbabago sa balanse",

  "personal.utang.notLinkedToExits": "Hindi naka-link sa ExItS",

  "personal.utang.note": "Tala (opsyonal)",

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

  "personal.utang.whatHappenedBorrowed": "What happened? I borrowed money \u2014 I owe someone.",

  "personal.utang.whatHappenedLent": "What happened? I lent money \u2014 someone owes me.",

  "personal.utang.owe": "Perang utang ko",

  "personal.utang.oweLede": "Perang utang mo sa ibang tao.",

  "personal.utang.owesYou": "May utang sa iyo",

  "personal.utang.pendingConfirmations": "Naghihintay sa iyo ({count})",

  "personal.utang.pendingConfirmationsLede": "Buksan ang shared utang para kumpirmahin o i-dispute ang naitala ng kabila.",

  "personal.utang.people": "Mga tao",

  "personal.utang.peopleEmptyDetail": "Magdagdag kahit hindi pa sila nasa ExItS.",

  "personal.utang.peopleEmptyTitle": "Wala pang tao",

  "personal.utang.peopleLede": "Mga taong sinusubaybayan mo para sa personal na Utang.",

  "personal.utang.peopleLinkedLabel": "naka-link sa ExItS ID",

  "personal.utang.peopleUnlinkedLabel": "walang ExItS ID",

  "personal.utang.person": "Tao",

  "personal.utang.personRequired": "Pumili ng tao.",

  "personal.utang.perspectiveCreditor": "May utang sila sa iyo",

  "personal.utang.perspectiveDebtor": "May utang ka sa kanila",

  "personal.utang.phone": "Telepono (opsyonal)",

  "personal.utang.phoneLinkedReadonly": "Telepono mula sa naka-link na ExItS account (read-only)",

  "personal.utang.privateRecord": "Pribadong tala",

  "personal.utang.recordLent": "I-record ang perang inutang nila",

  "personal.utang.recordOwe": "I-record ang perang utang ko",

  "personal.utang.recordPayment": "I-record ang bayad",

  "personal.utang.resolveSelf": "Iyan ang sarili mong ExItS ID.",

  "personal.utang.reviewAccounts": "Suriin ang mga account",

  "personal.utang.saveEntry": "I-save",

  "personal.utang.savePerson": "I-save ang mga pagbabago",

  "personal.utang.searchLabel": "Maghanap ng tao",

  "personal.utang.searchPlaceholder": "Maghanap ayon sa pangalan",

  "personal.utang.sectionComing": "Susunod ang seksyong Utang na ito. Gamitin ang Bahay para sa summary.",

  "personal.utang.sendForConfirmation": "Ipadala para kumpirmahin",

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

  "personal.utang.statusCancelled": "Nakansela",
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

  "personal.utang.statusConfirmed": "Kumpirmado",

  "personal.utang.statusDisputed": "Naka-dispute",

  "personal.utang.statusPending": "Nakabinbin",

  "personal.utang.title": "Utang",

  "personal.utang.unlinkedContact": "Hindi naka-link sa ExItS account",

  "personal.utang.waitingForName": "Naghihintay kay {name}",

  "personal.utang.waitingForYou": "Naghihintay sa iyo",

  "personal.utang.recordedForReview": "{name} recorded an Utang entry",

  "personal.utang.workspaceEmptyDetail": "I-track ang perang hiniram o inutang nang hindi gumagamit ng papel.",

  "personal.utang.workspaceEmptyTitle": "Wala pang Utang",

  "personal.utang.workspaceLede": "Mga balanse, tao, at kumpirmasyon para sa perang hiniram o inutang.",

  "personal.utang.workspaceMeta": "{active} aktibo ? {people} tao",

  "personal.utang.youOwe": "May utang ka",

  "preferences.appearance": "Itsura",

  "preferences.close": "Isara ang preferences",
  "preferences.menuLabel": "Mga seksyon ng Preferences",
  "preferences.section.appearance": "Hitsura",
  "preferences.section.languageRegion": "Wika at Rehiyon",
  "preferences.section.navigation": "Nabigasyon",
  "preferences.section.accessibility": "Accessibility",
  "preferences.navigationEmpty": "Wala pang karagdagang preference sa nabigasyon. Lalabas dito ang personal na mga opsyon sa nabigasyon kapag available na.",
  "preferences.accessibilityEmpty": "Wala pang karagdagang preference sa accessibility. Ang Motion preferences ay nasa Appearance.",

  "preferences.lede": "I-personalize kung paano nakikita at gumagana ang ExItS para sa iyo.",

  "preferences.title": "Preferences",

  "prices.current": "Kasalukuyan",

  "prices.dirty": "Binago",

  "prices.emptyDetail": "Walang active products na ipe-price.",

  "prices.invalidPrice": "Maglagay ng wastong price na hanggang 2 decimal places.",

  "prices.itemFailed": "Hindi ma-update ang price na ito.",

  "prices.lede": "I-update ang selling price kada produkto. Bawat pagbabago ay nase-save nang mag-isa.",

  "prices.newPrice": "Bagong price",

  "prices.noChanges": "Walang hindi pa na-save na pagbabago",

  "prices.nothingToSave": "Walang price changes na ise-save.",

  "prices.partialFailure": "{failed} failed, {succeeded} succeeded. Ayusin ang conflicts at subukan ulit.",

  "prices.pendingCount": "{count} hindi pa na-save na pagbabago",

  "prices.resultTitle": "Resulta ng save",

  "prices.save": "I-save ang {count} price(s)",

  "prices.saveOne": "I-save",

  "prices.saveOneAria": "I-save ang price para sa {product}",
  "prices.resetOneAria": "I-reset ang price para sa {product}",
  "prices.savingOne": "Sinese-save?",

  "prices.staleConflict": "Nabago ang price sa ibang lugar. Suriin ang pinakabagong price at subukan ulit.",

  "prices.success": "Na-save. {changed} price(s) ang nabago.",

  "prices.title": "Today's Prices",

  "prices.updatedToast": "Na-update ang price ng {product} sa {price}.",

  "purchasing.acceptChanges": "Tanggapin ang pagbabago",

  "purchasing.actionFailed": "Hindi matapos ang aksyon.",

  "purchasing.addLine": "Idagdag ang linya",

  "purchasing.addProducts": "Magdagdag ng produkto",

  "purchasing.addStockToBranch": "Idagdag ang stock sa {name}",

  "purchasing.orderProducts": "Mga produktong ioorder",

  "purchasing.connectedOrderingHelp": "Mga naka-link na shared product lang ang maaaring i-order dito.",

  "purchasing.noReadyProducts": "Walang produktong handa pang i-order.",

  "purchasing.noReadyProductsHelp": "I-link muna ang shared catalog products, tapos bumalik dito para mag-order.",

  "purchasing.openSharedCatalog": "Buksan ang shared catalog",

  "purchasing.supplierSku": "SKU ng supplier",
  "purchasing.colProduct": "Product",
  "purchasing.colSku": "SKU",
  "purchasing.colUnit": "Unit",
  "purchasing.colPrice": "Price",
  "purchasing.colStock": "Stock",
  "purchasing.colAvailable": "Available",
  "purchasing.colQty": "Qty",
  "purchasing.colAction": "Action",
  "purchasing.colDelete": "Delete",
  "purchasing.colEdit": "Edit",

  "purchasing.supplierOutOfStock": "Out of stock",

  "purchasing.supplierStockInStock": "Available",

  "purchasing.supplierStockAvailable": "{n} available",

  "purchasing.supplierAvailableNow": "Available now: {qty} {unit}",

  "purchasing.supplierOverOrderWarning":
    "Requested quantity exceeds current available stock. Supplier confirmation may be required.",

  "purchasing.stockNotTracked": "Stock not tracked",

  "purchasing.stockBlocksCreate": "Remove or reduce lines that exceed supplier stock.",

  "purchasing.stockChanged": "Supplier stock changed. Refresh quantities and try again.",

  "purchasing.addProduct": "Idagdag",

  "purchasing.categoryAll": "Lahat",

  "purchasing.categoryOther": "Iba pa",

  "purchasing.categoryFilter": "Mga kategorya ng produkto",

  "purchasing.setupTabHelp": "I-link o ayusin muna ang mga produktong ito sa Shared catalog bago mag-order.",

  "purchasing.connectInSharedCatalog": "I-connect sa shared catalog",

  "purchasing.noSetupProducts": "Walang produkto sa setup status na ito.",

  "purchasing.noSetupProductsHelp": "Lumipat sa Linked para mag-order, o buksan ang Shared catalog.",

  "purchasing.increaseQty": "Dagdagan ang dami",

  "purchasing.decreaseQty": "Bawasan ang dami",

  "purchasing.draftSummary": "{products} produkto ? {units} unit",

  "purchasing.subtotal": "Kabuuan",

  "purchasing.backDetail": "Bumalik sa purchase order",

  "purchasing.backDirect": "Bumalik sa mga direktang bili",

  "purchasing.backHub": "Bumalik sa pagbili",

  "purchasing.backOrders": "Bumalik sa mga purchase order",

  "purchasing.backToReceipt": "Bumalik sa edit",

  "purchasing.boughtFrom": "Bili mula kay",

  "purchasing.branch": "Branch",

  "purchasing.cancel": "Kanselahin",

  "purchasing.cancelled": "Nakansela ang purchase order.",

  "purchasing.changesAccepted": "Tinanggap ang pagbabago ng supplier.",

  "purchasing.changesNeedApproval": "May iminungkahing pagbabago ang supplier. Tanggapin muna bago tumanggap.",
  "purchasing.reservedUntil": "Reserved until {datetime}",

  "purchasing.choiceOrder": "Gumawa ng purchase order kung tatanggap ka mamaya ? ang pag-order lang ay hindi nagdadagdag ng stock.",

  "purchasing.choiceReceive": "Tumanggap ng stock kapag nandito na ang goods ? agad tumataas ang inventory.",

  "purchasing.closeAsShort": "Isara ang natitira bilang short",

  "purchasing.closeRemainingHelp": "Minamarkahan ang natitirang outstanding bilang kinanselang natitira.",

  "purchasing.confirmDirect": "Kumpirmahin ang direktang bili",

  "purchasing.confirmReceipt": "Kumpirmahin ang goods receipt",

  "purchasing.connectedReceiveBlocked": "Hindi pa handa ang connected order na ito para tanggapin.",

  "purchasing.createLede": "Piliin ang supplier, branch, at products. Hindi pa nagbabago ang stock.",

  "purchasing.createOrder": "Gawin ang purchase order",

  "purchasing.createTitle": "New purchase order",
  "purchasing.editTitle": "I-edit ang purchase order",
  "purchasing.editOrder": "I-edit ang order",
  "purchasing.saveOrder": "I-save ang order",

  "purchasing.damaged": "Sira",

  "purchasing.deliveryReference": "Reference ng delivery",

  "purchasing.detailTitle": "Purchase order",

  "purchasing.directDate30": "30 days",

  "purchasing.directDate7": "7 days",

  "purchasing.directDate90": "90 days",

  "purchasing.directDateAll": "All dates",

  "purchasing.directDateFilter": "Purchase date",

  "purchasing.directDetailLede": "Direktang bili na nagdagdag ng inventory.",

  "purchasing.directEmpty": "Wala pang direktang bili",

  "purchasing.directEmptyDetail": "ExItS B2B sales to your organization appear here automatically. Record a local direct purchase when you buy outside ExItS.",

  "purchasing.directNoMatch": "No matching receipts",

  "purchasing.directNoMatchDetail": "Try another search or date filter.",

  "purchasing.directNotFound": "Hindi makita ang direct purchase receipt.",

  "purchasing.directPurchases": "Mga direktang bili",

  "purchasing.directPurchasesLede": "Nakaraang direct purchase receipts na nagdagdag ng stock.",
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

  "purchasing.directSaveFailed": "Hindi ma-save ang direktang bili.",

  "purchasing.draft": "Draft na linya",

  "purchasing.draftEmpty": "Wala pang produkto",
  "purchasing.draftEmptyDetail": "Maghanap o mag-browse ng produkto para idagdag sa receipt na ito.",

  "purchasing.errorTitle": "Error sa pagbili",

  "purchasing.expiryDate": "Petsa ng expiry",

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

  "purchasing.fieldOrderDate": "Petsa ng order",

  "purchasing.fieldStatus": "Status",

  "purchasing.fieldSupplier": "Supplier",

  "purchasing.receivingAt": "Receiving at",

  "purchasing.goodReceived": "Mabuting natanggap",

  "purchasing.receivedBefore": "Natanggap dati",

  "purchasing.receiveNow": "Tanggapin ngayon",

  "purchasing.editReceiveNow": "I-edit ang receive quantity",

  "purchasing.deliverLater": "Palitan mamaya",

  "purchasing.replaceLater": "Palitan mamaya",

  "purchasing.cancelRemaining": "Kanselahin ang natitira",

  "purchasing.remainingQuestion": "Ano ang gagawin sa natitirang {qty}?",

  "purchasing.remainingDecisionTitle": "Natitirang dami",
  "purchasing.remainingDecisionSummary": "{products} produkto · {units} units ang kailangan ng desisyon",
  "purchasing.remainingDecisionSummaryOne": "1 produkto · {units} units ang kailangan ng desisyon",
  "purchasing.remainingApplyToAll": "Ilapat sa lahat",
  "purchasing.remainingDecisionRequired": "Piliin kung ano ang dapat gawin sa lahat ng natitirang dami.",
  "purchasing.remainingDecisionCol": "Desisyon",
  "purchasing.remainingIssueCol": "Isyu",
  "purchasing.remainingCol": "Natitira",
  "purchasing.discrepancyClassifyTitle": "Uriin ang discrepancy",
  "purchasing.discrepancyClassifyHint": "Uriin ang natitirang dami.",
  "purchasing.notAcceptedQty": "Hindi tinanggap ang {qty}",
  "purchasing.allDamaged": "Lahat damaged",
  "purchasing.allNotDelivered": "Lahat hindi na-deliver",
  "purchasing.notDelivered": "Hindi na-deliver",
  "purchasing.allOther": "Iba pa",
  "purchasing.classifyAs": "Uriin bilang",
  "purchasing.otherDiscrepancy": "Iba pa",
  "purchasing.otherReason": "Dahilan",
  "purchasing.otherReasonDescription": "Maikling paglalarawan",
  "purchasing.otherReasonWrongItem": "Maling item",
  "purchasing.otherReasonWrongVariant": "Maling variant",
  "purchasing.otherReasonExpired": "Expired",
  "purchasing.otherReasonPackagingIssue": "Problema sa packaging",
  "purchasing.otherReasonQualityIssue": "Problema sa kalidad",
  "purchasing.otherReasonOther": "Iba pa (ilarawan)",
  "purchasing.remainingToClassify": "Natitira pang uriin: {qty}",
  "purchasing.discrepancyNoteRequired": "Magdagdag ng note para sa bawat discrepancy bago magpatuloy.",
  "purchasing.discrepancyClassificationRequired": "Uriin muna ang damaged at hindi na-deliver bago magpatuloy.",
  "purchasing.saveClassification": "I-save ang classification",
  "purchasing.classifyBeforeReview": "Uriin ang lahat ng receipt discrepancy bago i-review ang receipt.",
  "purchasing.needsClassification": "Kailangan uriin",
  "purchasing.remainingActionDeliverLater": "Ihatid / palitan mamaya",
  "purchasing.remainingActionCancel": "Kanselahin ang natitira",

  "purchasing.activity.created": "Nagawa ang purchase order",

  "purchasing.activity.submitted": "Isinumite sa supplier",

  "purchasing.activity.supplierAccepted": "Tinanggap ng supplier",

  "purchasing.activity.supplierPreparing": "Inihahanda ng supplier",

  "purchasing.activity.supplierReady": "Minarkahan ng supplier bilang handa / na-ship",

  "purchasing.activity.supplierDeclined": "Tinanggihan ng supplier",

  "purchasing.activity.changesProposed": "May iminungkahing pagbabago ang supplier",
  "purchasing.activity.stockReserved": "Stock reserved",
  "purchasing.activity.proposalReservation": "Proposal stock hold",
  "purchasing.activity.reservationConfirmed": "Reservation confirmed",
  "purchasing.activity.reservationReleased": "Reservation released",
  "purchasing.activity.reservationExpired": "Reservation expired",

  "purchasing.activity.withdrawn": "Binawi",

  "purchasing.activity.cancelled": "Kinansela",

  "purchasing.activity.receipt": "Goods receipt {grn}",

  "purchasing.activity.receiptReversed": "Binawi ang receipt {grn}",

  "purchasing.activity.completed": "Ganap na natanggap",
  "purchasing.activity.remainingClosed": "Kinansela ang natitirang dami",
  "purchasing.activity.awaitingPayment": "Hinihintay ang bayad",
  "purchasing.activity.paymentConfirmed": "Kumpirmado ang bayad",
  "purchasing.activity.noPaymentDue": "Walang babayaran",

  "purchasing.activity.empty": "Wala pang aktibidad.",

  "purchasing.activity.partialReceipt": "Bahagyang receipt",

  "purchasing.activity.fullyReceived": "Ganap na natanggap",

  "purchasing.activity.receivedLabel": "Natanggap",

  "purchasing.activity.showReceiptDetail": "Ipakita ang detalye ng receipt",

  "purchasing.activity.hideReceiptDetail": "Itago ang detalye ng receipt",
  "purchasing.timeline": "Timeline",
  "purchasing.timelineTitle": "Timeline ng purchase order",
  "purchasing.timelineClose": "Isara ang timeline",
  "purchasing.hubLede": "Pamahalaan ang pagbili at pagbebenta ng negosyo.",
  "purchasing.buyingTitle": "Pagbili",
  "purchasing.buyingLede": "Bumili ng stock mula sa mga supplier at pamahalaan ang pagbili.",
  "purchasing.buyingPrimary": "Pangunahing aksyon",
  "purchasing.buyingManage": "Pamahalaan",
  "purchasing.sellingTitle": "Pagbebenta",
  "purchasing.sellingLede": "Suriin at pamahalaan ang mga order na inilagay ng ibang negosyo sa inyo.",
  "purchasing.sellingPrimary": "Pangunahing aksyon",
  "purchasing.sellingStatus": "Ayon sa status",

  "purchasing.invalidLine": "Maglagay ng wastong dami at unit cost.",

  "purchasing.invalidReceiveQty": "Maglagay ng wastong non-negative na dami.",

  "purchasing.inventoryManageDenied": "Wala kang permiso na tumanggap ng stock.",

  "purchasing.inventoryNotCurrentlyTracked": "Hindi kasalukuyang naka-track ang inventory.",

  "purchasing.inventoryTrackingEnabled": "Na-enable ang inventory tracking",

  "purchasing.enableInventoryTracking": "I-enable ang inventory tracking",

  "purchasing.lines": "Mga linya",

  "purchasing.orderItems": "Purchase order items",

  "purchasing.addItems": "Magdagdag ng item",

  "purchasing.orderItemsEmpty": "No products added yet",

  "purchasing.orderItemsEmptyHelp": "Add products to build this purchase order.",

  "purchasing.seller": "Seller",

  "purchasing.export": "I-export",

  "purchasing.colActions": "Mga aksyon",

  "purchasing.linesCount": "{count} na linya",

  "purchasing.linesEmpty": "Wala pang linya.",

  "purchasing.linesRequired": "Magdagdag ng kahit isang linya.",

  "purchasing.loadFailed": "Hindi ma-load ang datos ng pagbili.",

  "purchasing.loading": "Naglo-load ng pagbili?",

  "purchasing.lotNumber": "Batch / Lot number",

  "purchasing.manageDenied": "Wala kang permiso na mag-manage ng purchase orders.",

  "purchasing.newOrder": "Bagong purchase order",

  "purchasing.nextPage": "Susunod",

  "purchasing.noProducts": "Walang tumugmang produkto",

  "purchasing.noProductsDetail": "Subukan ang ibang pangalan, barcode, o SKU.",

  "purchasing.notFound": "Hindi makita ang purchase order.",

  "purchasing.notes": "Mga tala",
  "purchasing.notesOptional": "Notes (optional)",
  "purchasing.purchaseDetails": "Purchase details",
  "purchasing.receiptItems": "Receipt items",
  "purchasing.receiptTotal": "Total",
  "purchasing.addNewProduct": "Add new product",
  "purchasing.qtyShort": "Qty",
  "purchasing.editQty": "Edit quantity for {name}",
  "purchasing.doneEditingQty": "Done editing quantity",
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


  "purchasing.offline": "Kailangan ng internet ang pagbili.",

  "purchasing.open": "Pagbili",

  "purchasing.orderDate": "Petsa ng order",

  "purchasing.ordered": "Na-order",

  "purchasing.orders": "Mga purchase order",

  "purchasing.ordersEmpty": "Walang purchase order",

  "purchasing.ordersEmptyDetail": "Gumawa ng purchase order o baguhin ang filter.",

  "purchasing.ordersNoMatch": "Walang tumugmang purchase order",
  "purchasing.ordersNoMatchDetail": "Subukan ang ibang PO number, supplier, o status.",
  "purchasing.searchOrders": "Maghanap ng purchase order",
  "purchasing.poNumber": "PO number",

  "purchasing.ordersLede": "Mag-draft, mag-submit, at subaybayan ang mga purchase order.",

  "purchasing.ordersNoStock": "Ang paggawa o pag-submit ng purchase order ay hindi nagdadagdag ng inventory.",

  "purchasing.outstanding": "Natitira",

  "purchasing.outstandingSummary": "{qty} outstanding ? {count} lines",

  "purchasing.overReceive": "Hindi maaaring tumanggap nang higit sa outstanding.",

  "purchasing.pageLabel": "Pahina {page} ng {totalPages}",

  "purchasing.paymentTerm": "Bayad",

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
  "purchasing.supplierNotReadyTitle": "Supplier not ready for purchase orders",
  "purchasing.supplierNotReadyBody":
    "You can save a draft now. Submit will stay blocked until the supplier finishes setup.",
  "purchasing.supplierNotReadySubmitBlocked":
    "Submit is blocked until the supplier finishes setup for purchase orders.",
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

  "purchasing.supplierNotReady.reason.fulfillment": "You can save a draft now. Submit will stay blocked until this supplier completes its fulfillment setup.",

  "purchasing.supplierNotReady.reason.noUsableMethod": "You can save a draft now. Submit will stay blocked until this supplier enables Pickup or Delivery for purchase orders.",

  "purchasing.supplierNotReady.reason.payment": "You can save a draft now. Submit will stay blocked until this supplier configures an accepted payment method.",

  "purchasing.supplierNotReady.reason.catalog": "You can save a draft now. Submit will stay blocked until this supplier has products available for purchase ordering.",

  "purchasing.supplierNotReady.reason.contact": "You can save a draft now. Submit will stay blocked until the supplier completes its business contact setup.",

  "purchasing.supplierNotReady.reason.credit": "You can save a draft now. Credit purchasing remains unavailable for this business relationship until the supplier finishes credit setup.",

  "purchasing.supplierNotReady.reason.multiple": "You can save a draft now. Submit will stay blocked due to {reasons} setup - contact your supplier.",

"purchasing.readyForPurchaseOrders": "Ready for purchase orders",
  "purchasing.fulfillmentMethod": "Fulfillment",
  "purchasing.fulfillmentMethodHelp":
    "Choose how this connected purchase order should be fulfilled.",
  "purchasing.fulfillmentMethodRequired": "Select Pickup or Delivery before saving this purchase order.",
  "purchasing.fulfillment.pickup": "Pickup",
  "purchasing.fulfillment.delivery": "Delivery",
  "purchasing.fulfillment.deliveryUnavailableOrgOff": "Delivery is currently disabled by this supplier.",
  "purchasing.fulfillment.deliveryUnavailableBranch": "Delivery is not ready on the selected fulfillment branch.",
  "purchasing.fulfillment.deliveryUnavailableCustomer": "Delivery is not available for this business relationship.",
  "purchasing.fulfillment.deliverySetupRequired":
    "Delivery is available, but your receiving address/setup must be completed.",
  "purchasing.fulfillment.deliverySetupRequiredDetail":
    "Complete the receiving address for {branch}.",
  "purchasing.fulfillment.completeReceivingSetup": "Complete receiving setup",
  "purchasing.fulfillment.deliverySetupBadge": "Setup required",
  "purchasing.fulfillment.singleMethodHelp": "This supplier currently supports {method} only.",
  "purchasing.saveDraftAnyway": "Save draft",

  "purchasing.declineChanges": "Decline changes",

  "purchasing.changesDeclined": "Proposed changes declined. Waiting for supplier response.",

  "purchasing.prevPage": "Nakaraan",

  "purchasing.productSearch": "Maghanap ayon sa pangalan, barcode, o SKU",

  "purchasing.purchaseDate": "Petsa ng bili",

  "purchasing.purchaseAmount": "Halaga ng bili",

  "purchasing.purchasePrice": "Presyo ng bili",

  "purchasing.qty": "Dami",

  "purchasing.readyToReceive": "Handa nang tumanggap.",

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

  "purchasing.previousTrackedStock": "Dati",

  "purchasing.newTrackedStock": "Bagong tracked stock",

  "purchasing.receiptCompleted": "Tapos na ang receipt",

  "purchasing.receipts": "Handa nang tanggapin",

  "purchasing.receiptsEmpty": "Walang handang tanggapin",

  "purchasing.receiptsEmptyDetail": "Lumabas dito ang naka-submit na order na may outstanding quantity.",

  "purchasing.receiptsFilter": "Receive status",

  "purchasing.receiptsLede": "Mga purchase order na naghihintay ng goods receipt.",

  "purchasing.receiptsNoMatch": "No matching orders",

  "purchasing.receiptsNoMatchDetail": "Try another search or filter.",

  "purchasing.receiptsStockNote": "Tumataas ang inventory kapag kinumpirma mo ang goods receipt.",

  "purchasing.receive": "Tumanggap ng goods",

  "purchasing.receiveAgainstPo": "Tanggapin laban sa order na ito",

  "purchasing.receiveFailed": "Hindi ma-record ang goods receipt.",

  "purchasing.receiveNotes": "Mga tala sa receipt",

  "purchasing.receiveRequiresLines": "Maglagay ng kahit isang dami na tatanggapin.",

  "purchasing.receiveStock": "Tumanggap ng stock",

  "purchasing.receiveStockHelper":
    "Itala ang mga binili at natanggap na. Kapag kinonfirma ang receipt, maidagdag ang mga ito sa inventory.",
  "purchasing.findProducts": "Hanapin ang produkto",
  "purchasing.supplierProducts": "Supplier product",
  "purchasing.supplierPrice": "Supplier price",
  "purchasing.productAdded": "Naidagdag",
  "purchasing.linkedListMode": "Listahan ng produkto",
  "purchasing.filterNotAdded": "Hindi pa naidagdag ({n})",
  "purchasing.filterAdded": "Naidagdag ({n})",
  "purchasing.categories": "Mga kategorya",
  "purchasing.category": "Kategorya",
  "purchasing.categoriesPlaceholder": "Pumili ng kategorya",
  "purchasing.categoriesSelected": "{count} selected",
  "purchasing.categoriesTriggerCount": "Categories Ã‚Â· {count}",
  "purchasing.selectAllCategories": "Piliin lahat",
  "purchasing.deselectAllCategories": "Alisin ang lahat",
  "purchasing.brandsPlaceholder": "Pumili ng brand",
  "purchasing.brandsSelected": "{count} napili",
  "purchasing.selectAllBrands": "Piliin lahat",
  "purchasing.deselectAllBrands": "Alisin ang lahat",
  "purchasing.clearCategories": "Clear categories",
  "purchasing.removeCategory": "Remove {name}",
  "purchasing.noMatchingProducts": "No matching products",
  "purchasing.noMatchingProductsDetail": "Try changing the search or category filters.",
  "purchasing.draftEmptyDetailLeft": "Magdagdag ng produkto para buuin ang receipt na ito.",
  "purchasing.closeFindProducts": "Isara",
  "purchasing.unit": "Unit",
  "purchasing.action": "Aksyon",
  "purchasing.inventoryTracking": "Inventory tracking",
  "purchasing.trackedOnly": "Tracked only",
  "purchasing.inventoryTrackingRequired": "Kailangan ang inventory tracking",
  "purchasing.inventoryTrackingRequiredDetail":
    "Hindi inventory-tracked ang {name}. I-enable ang tracking bago ito matanggap.",
  "purchasing.removeNamed": "Remove {name}",
  "purchasing.recentCompletedReceipts": "Kamakailang natapos na receipt",
  "purchasing.viewAllDirectPurchases": "Tingnan ang lahat ng direct purchase",
  "purchasing.completedReceiptsEmpty": "Wala pang natapos na receipt",
  "purchasing.completedReceiptsEmptyDetail":
    "Lalabas dito ang mga nakumpirmang Receive Stock.",
  "purchasing.receiveStockConfirm": "Receive stock",
  "purchasing.view": "Tingnan",

  "purchasing.receiveStockLede": "I-record ang direktang bili at dagdagan ang inventory.",

  "purchasing.receivingIntoBranch": "Tatanggap sa: {name}",

  "purchasing.receivingBranch": "Receiving branch",

  "purchasing.receivedAtBranch": "Natanggap sa: {name}",

  "purchasing.branchSwitchDraftReset":

    "Nagbago ang workspace branch. Na-clear ang draft ? ilagay muli ang mga item para sa kasalukuyang branch.",

  "purchasing.receiveStockNotTracked": "Mga inventory-tracked na produkto lang ang matatanggap dito.",

  "purchasing.receiveSubtitle": "Kumpirmahin ang dami ng natanggap.",

  "purchasing.receiveTitle": "Tumanggap ng goods",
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

  "purchasing.received": "Natanggap",

  "purchasing.receiving": "Tumanggap?",

  "purchasing.receivingWill": "Ang pagtanggap ay:",

  "purchasing.trackingStartsWithReceived":

    "Magsisimula ang tracking sa quantity na natanggap sa receipt na ito.",

  "purchasing.reference": "Reference / receipt no.",

  "purchasing.removeLine": "Alisin",

  "purchasing.reviewDirect": "I-review ang receipt",

  "purchasing.reviewReceipt": "I-review ang receipt",
  "purchasing.receiptSummaryTitle": "Buod ng receipt",

  "purchasing.saveFailed": "Hindi magawa ang purchase order.",

  "purchasing.saving": "Sinese-save?",

  "purchasing.searchDirect": "Search direct purchases",

  "purchasing.searchReceipts": "Search ready to receive",

  "purchasing.selectProduct": "Pumili muna ng produkto.",

  "purchasing.selectSupplier": "Pumili ng supplier",

  "purchasing.sourceEmpty": "Walang pinangalanang source",

  "purchasing.sourceName": "Pangalan ng source",

  "purchasing.sourcePlaceholder": "Pangalan ng tindahan o supplier",

  "purchasing.statusAll": "Lahat",

  "purchasing.statusCancelled": "Cancelled",

  "purchasing.statusDraft": "Draft",

  "purchasing.statusFilter": "Status",

  "purchasing.statusOrdered": "Ordered",

  "purchasing.statusPartial": "Partial",

  "purchasing.statusReceived": "Received",

  "purchasing.submit": "I-submit ang order",

  "purchasing.submitted": "Na-submit ang purchase order. Hindi pa nagbabago ang inventory hanggang goods receipt.",

  "purchasing.supplier": "Supplier",

  "purchasing.supplierRequired": "Pumili ng supplier.",

  "purchasing.suppliers": "Mga supplier",

  "purchasing.title": "Pagbili",

  "purchasing.totalCost": "Kabuuang halaga",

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

  "purchasing.paymentStatus": "Katayuan ng bayad",

  "purchasing.paidInFull": "Bayad na lahat",

  "purchasing.supplierCredit": "Supplier credit",

  "purchasing.purchaseTotal": "Kabuuang bili",

  "purchasing.paidNow": "Binayaran ngayon",

  "purchasing.balanceDue": "Balanse na dapat bayaran",

  "purchasing.remainingCredit": "Balanse na dapat bayaran",

  "purchasing.dueDateOptional": "Takdang petsa (opsyonal)",

  "purchasing.paymentMethodAtReceipt": "Paraan ng bayad sa resibo",

  "purchasing.paymentMethodRequired": "Pumili ng paraan ng bayad kapag may binayaran.",

  "purchasing.supplierRequiredForCredit": "Pumili ng supplier para mag-record ng supplier credit.",

  "purchasing.invalidPaidNow": "Maglagay ng wastong halagang binayaran.",

  "purchasing.paidNowExceedsTotal": "Ang binayaran ay hindi maaaring lumampas sa kabuuang halaga.",

  "supplierPayables.title": "Supplier Credit",

  "supplierPayables.summaryLede": "Mga balanse na dapat bayaran sa supplier mula sa natanggap na bilihin.",

  "supplierPayables.outstanding": "Natitira",

  "supplierPayables.overdue": "Overdue",

  "supplierPayables.openCount": "Bukas na payables",

  "supplierPayables.paidCount": "Bayad na payables",

  "supplierPayables.approvedCreditLimit": "Aprubadong credit limit",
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

  "supplierPayables.originalAmount": "Orihinal na halaga",

  "supplierPayables.paidAtReceipt": "Bayad sa resibo",

  "supplierPayables.laterPayments": "Mga susunod na bayad",

  "supplierPayables.totalPaid": "Kabuuang bayad",

  "supplierPayables.balance": "Balanse",

  "supplierPayables.balanceDue": "Balance Due",

  "supplierPayables.dueDate": "Due Date",

  "supplierPayables.recordPayment": "Record Payment",

  "supplierPayables.payNow": "Magbayad ngayon",

  "supplierPayables.payNowNotReady": "Hindi pa handa ang online payment initiation.",

  "supplierPayables.onlinePaymentUnavailable":
    "Hindi pa available ang online supplier payment. Walang manual self-settlement.",

  "supplierPayables.paymentHistory": "Payment History",

  "supplierPayables.remainingBalance": "Natitirang balanse",

  "supplierPayables.viewDetails": "Tingnan ang detalye",

  "supplierPayables.detailTitle": "Detalye ng payable",

  "supplierPayables.source": "Pinagmulan",

  "supplierPayables.receiptDate": "Petsa ng resibo",

  "supplierPayables.voidReason": "Dahilan ng void",

  "supplierPayables.reverseBlockedByPayments":

    "Hindi mababaligtad ang resibo dahil may naitalang bayad sa supplier.",

  "supplierPayables.paymentMethod": "Paraan ng bayad",

  "supplierPayables.reference": "Reference",

  "supplierPayables.notes": "Mga tala",

  "supplierPayables.amount": "Halaga",

  "supplierPayables.overpay": "Hindi maaaring lumampas ang bayad sa balance due.",

  "supplierPayables.amountRequired": "Maglagay ng halaga ng bayad na higit sa zero.",

  "supplierPayables.recordFailed": "Hindi mairekord ang bayad.",

  "supplierPayables.recording": "Nire-record?",

  "supplierPayables.confirmPayment": "I-record ang bayad",

  "supplierPayables.cancel": "Cancel",

  "supplierPayables.empty": "Wala pang supplier payables.",
  "supplierPayables.emptyOpen": "No open payables.",

  "supplierPayables.noPayments": "Wala pang naitalang bayad.",

  "supplierPayables.loadFailed": "Hindi ma-load ang supplier credit.",

  "supplierPayables.status.open": "Open",

  "supplierPayables.status.partiallyPaid": "Bahagyang bayad",

  "supplierPayables.status.paid": "Bayad na",

  "supplierPayables.status.voided": "Voided",

  "supplierPayables.method.cash": "Cash",

  "supplierPayables.method.bankTransfer": "Bank transfer",

  "supplierPayables.method.gcash": "GCash",

  "supplierPayables.method.other": "Iba pa",

  "supplierPayables.source.goodsReceipt": "Goods receipt",

  "supplierPayables.source.directPurchase": "Direct purchase",
  "supplierPayables.source.sale": "Sale",

  "purchasing.unitCost": "Unit cost",
  "purchasing.catalogPrice": "Supplier/catalog price",

  "purchasing.unknownSupplier": "Hindi kilalang supplier",

  "purchasing.unnamedPo": "Purchase order",

  "purchasing.useAnotherSource": "Gumamit ng ibang source",

  "purchasing.willIncreaseStock": "Ang pag-confirm ay magdadagdag ng inventory ngayon.",

  "pwa.refresh": "I-refresh ngayon",
  "pwa.updateTitle": "I-refresh para sa pinakabagong bersyon",
  "pwa.updateBody":
    "May bagong bersyon ng ExItS sa device na ito. I-refresh ngayon para ma-load ito. Mananatili kang naka-sign in, at sandali lang ito.",
  "pwa.updateSaleBody":
    "May bukas pang benta sa screen na ito. Tapusin muna iyon, saka mag-refresh. Kapag nag-refresh ngayon, maaantala ang bentang iyon.",
  "pwa.continueSale": "Ituloy ang bentang ito",

  "pwa.updateAvailable": "May update",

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

  "qr.manualHint": "I-type ang ExItS ID, tapos mag-search.",

  "qr.modeManual": "Enter ExItS ID",

  "qr.modeScan": "Scan QR",

  "qr.modeToggleAria": "Choose how to enter an ExItS ID",

  "qr.noCamera": "No camera is available on this device.",

  "qr.openCamera": "Open camera",

  "qr.organizationNotAllowedHere": "Ito ay organization ExItS ID (ORG?). Personal ExItS ID (EX-?) lang ang puwedeng idagdag dito.",

  "qr.permissionDenied": "Camera access is blocked.",

  "qr.personalNotAllowedHere": "Ito ay personal ExItS ID (EX-?). Organization ExItS ID (ORG?) lang ang puwede dito.",

  "qr.resolve": "Search",

  "qr.scan": "Scan QR",

  "qr.scanFrameHint": "Keep the QR inside the frame.",

  "qr.scanHint": "Mag-scan gamit ang camera o mag-upload ng QR photo.",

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

  "register.deniedDetail": "Hindi allowed ang register access para sa account na ito.",

  "register.empty": "No cash registers yet. Create one before opening a shift.",

  "register.hasOpenShift": "May open shift",

  "register.listLede": "Cash counters for opening shifts. Separate from authorized devices (browser/app installations).",

  "register.myLede": "Your operational cash register for this branch.",

  "register.listTitle": "Cash registers",

  "register.myTitle": "My cash register",

  "register.loadError": "Could not load cash registers.",

  "register.noOpenShift": "Walang open shift",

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

  "reports.asOfSnapshot": "This report is a point-in-time snapshot (as of now).",

  "reports.commercialDiscountUnavailable": "Kasama na ang commercial discount totals sa sales reports.",

  "reports.datePresets": "Date range",

  "reports.emptyDetail": "Try another date range or branch scope.",

  "reports.emptyTitle": "No report rows for this period",

  "reports.errorTitle": "Report error",

  "reports.export.csv": "I-export ang CSV",

  "reports.export.failed": "Hindi na-export. Subukan ulit.",

  "reports.export.noData": "Walang data na ie-export",

  "reports.export.preparing": "Inihahanda ang export?",

  "reports.expenseSummary": "Expense summary",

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

  "reports.metric.preDiscountGross": "Benta bago ang diskwento",

  "reports.metric.commercialDiscounts": "Commercial na diskwento",

  "reports.metric.netSubtotal": "Netong subtotal",

  "reports.metric.tax": "Buwis",

  "reports.metric.completedSales": "Natapos na benta",

  "reports.metric.netSales": "Netong benta",

  "reports.metric.commercialDiscountNote": "Commercial na diskwento",

  "reports.metric.completedCounts": "Completed counts",

  "reports.metric.expenseCount": "Expense count",

  "reports.metric.expenses": "Expenses",

  "reports.metric.gross": "Natapos na benta",

  "reports.metric.lowStock": "Low stock",

  "reports.metric.movements": "Movements",

  "reports.metric.net": "Netong benta",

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

    "May kulang o partial na sale costs ? hindi ipinapakita ang gross profit.",

  "reports.costIncompleteUnavailable":

    "Hindi available ang sale costs sa period na ito ? hindi ipinapakita ang gross profit.",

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

    "I-rank ang mga produkto ayon sa gross profit, net sales, o margin gamit ang immutable sale cost snapshots. Gross profit ay ipinapakita lang kapag Complete ang COGS.",

  "reports.rank.label": "I-rank ayon sa",

  "reports.rank.grossProfitDesc": "Pinakamataas na gross profit",

  "reports.rank.grossProfitAsc": "Pinakamababang gross profit",

  "reports.rank.netSalesDesc": "Pinakamataas na net sales",

  "reports.rank.grossMarginDesc": "Pinakamataas na gross margin %",

  "reports.col.product": "Produkto",

  "reports.col.qtySold": "Quantity na nabenta",

  "reports.col.returnedQty": "Ibinalik na qty",

  "reports.metric.cogsStatus": "COGS status",

  "reports.salesByPayment": "Sales by payment",

  "reports.salesByProduct": "Sales by product",

  "reports.salesSummary": "Sales summary",

  "reports.shiftSummary": "Shift summary",

  "reports.stockCountVariance": "Stock-count variance",

  "reports.supplierPurchasing": "Supplier purchasing",

  "reports.supplierPayables": "Supplier credit",

  "reports.supplierPayables.lede":

    "Mga balanse sa buong organisasyon na dapat bayaran sa suppliers mula sa natanggap na bilihin (as-of).",

  "reports.supplierPayables.outstanding": "Natitira",

  "reports.supplierPayables.overdue": "Overdue",

  "reports.supplierPayables.open": "Bukas",

  "reports.supplierPayables.partiallyPaid": "Bahagyang bayad",

  "reports.supplierPayables.supplier": "Supplier",

  "reports.supplierPayables.source": "Pinagmulan",

  "reports.supplierPayables.receiptDate": "Petsa ng resibo",

  "reports.supplierPayables.originalAmount": "Orihinal na halaga",

  "reports.supplierPayables.paidAtReceipt": "Bayad sa resibo",

  "reports.supplierPayables.laterPayments": "Mga susunod na bayad",

  "reports.supplierPayables.totalPaid": "Kabuuang bayad",

  "reports.supplierPayables.balance": "Balanse",

  "reports.supplierPayables.dueDate": "Takdang petsa",

  "reports.supplierPayables.status": "Katayuan",

  "reports.supplierPayables.asOf": "Hanggang",

  "reports.supplierPayables.supplierBalances": "Mga balanse ng supplier",

  "reports.supplierPayables.payableDetail": "Detalye ng payable",

  "reports.supplierPayables.oldestDue": "Pinakamatandang due date",

  "reports.supplierPayables.source.goodsReceipt": "Goods Receipt",

  "reports.supplierPayables.source.directPurchase": "Direct Purchase",
  "reports.supplierPayables.source.sale": "Sale",

  "reports.switchBranch": "Switch branch",

  "reports.timezoneNote": "Dates use UTC calendar days (server ReportDateRange). Explicit fromDate/toDate are sent on every query.",

  "reports.title": "Reports",

  "reports.toDate": "To",

  "reports.unknownSupplier": "Supplier",

  "reports.utangByProduct": "Utang by product",

  "returns.alreadyReturned": "Na-return na ang lahat ng items sa transaction na ito.",

  "returns.alreadyReturnedDetail": "Wala nang matitira para i-return.",

  "returns.back": "Bumalik sa returns",

  "returns.backToEdit": "Bumalik sa edit",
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
  "returns.classifiedProgress": "Na-classify {classified} / {returned}",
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

  "returns.cannotReturn": "Hindi ma-return ang transaction na ito.",

  "returns.cannotReturnVoided": "Hindi ma-return ang na-void na transaction.",

  "returns.confirmLede": "I-review ang items bago mag-submit",

  "returns.confirmSubmit": "Kumpirmahin ang return",

  "returns.confirmTitle": "Kumpirmahin ang return",

  "returns.continue": "I-review ang return",

  "returns.decreaseQty": "Bawasan ang dami",

  "returns.detailTitle": "Detalye ng return",

  "returns.doNotRestockHint": "Gamitin ito para sa sira, spoiled, opened, o hindi na mabebenta na items.",

  "returns.doNotReturnToStock": "Huwag ibalik sa stock",

  "returns.errorDenied": "Wala kang permiso na mag-process ng returns.",

  "returns.errorGeneric": "Hindi ma-process ang return. Subukan ulit.",

  "returns.errorNoShift": "Mag-open muna ng cashier shift bago magbigay ng cash refund.",

  "returns.errorNotFound": "Hindi makita ang return.",

  "returns.errorOffline": "Kailangan ng internet connection ang returns.",

  "returns.errorSecureId": "Hindi makagawa ang browser ng secure transaction ID. I-reload ang app o gumamit ng supported browser bago mag-process ng return.",

  "returns.errorStale": "Nagbago ang transaction. I-review ang updated na returnable items.",

  "returns.estimateDisclaimer": "Ang final refund ay kumpirmado ng server pagkatapos mag-submit.",

  "returns.estimatedRefund": "Tinatayang refund",

  "returns.increaseQty": "Dagdagan ang dami",

  "returns.lede": "Maghanap ng transaction, mag-return ng items, at tingnan ang recent returns.",

  "returns.linesTitle": "Mga na-return na items",

  "returns.loadError": "Hindi ma-load ang return details.",

  "returns.missingReturn": "Walang napiling return.",

  "returns.missingSale": "Walang napiling transaction.",

  "returns.notes": "Notes (opsyonal)",

  "returns.open": "Returns",

  "returns.processDenied": "Wala kang permiso na mag-process ng returns.",

  "returns.processLede": "Piliin ang ire-return",

  "returns.putBackHint": "Pwede pang ibenta ang item at maaaring ibalik sa inventory.",

  "returns.putBackInStock": "Ibalik sa stock",

  "returns.quantity": "Dami",

  "returns.reason": "Dahilan ng return",

  "returns.reasonRequired": "Maglagay ng dahilan bago magpatuloy.",

  "returns.recentEmpty": "Wala pang returns",

  "returns.recentEmptyDetail": "Lalabas dito ang na-process na returns.",

  "returns.recentTitle": "Mga recent return",

  "returns.refundAmount": "Halaga ng refund",

  "returns.refundMethod": "Paraan ng refund",

  "returns.returnAll": "I-return lahat",

  "returns.returnItems": "I-return ang items",

  "returns.returnNumber": "Return number",

  "returns.returnableQty": "Pwede pang i-return",

  "returns.search": "Maghanap",

  "returns.searchResults": "Mga tumugmang transaction",

  "returns.searchTransaction": "Maghanap ng transaction",

  "returns.stockDisposition": "Stock",

  "returns.submitting": "Sinese-submit?",

  "returns.successCash": "Cash refund",

  "returns.successGCash": "GCash refund ? kumpletuhin ang transfer nang manual at i-note ang reference.",

  "returns.successTitle": "Tapos na ang return",

  "returns.successUtang": "Nabawasan ang Halagang utang",

  "returns.title": "Mga return",

  "returns.transactionNotFound": "Hindi makita ang transaction.",

  "returns.transactionNumber": "Transaction number",

  "returns.tryAnother": "Suriin ang transaction number at subukan ulit.",

  "returns.viewDetail": "Tingnan ang return",

  "returns.viewTransaction": "Tingnan ang transaction",

  "role.cashierBadge": "Cashier",

  "role.cashierBody": "Selling entry na may sariling shift. Mag-open ng shift, tapos gamitin ang sell floor.",

  "role.cashierLede": "Shift-ready selling entry para sa checkout staff.",

  "role.cashierTitle": "Cashier home",

  "role.managerBadge": "Manager",

  "role.managerBody": "Operations lang by default. Ang Start selling ay bubuksan ang sell floor kapag allowed ang CreateSale ? hindi nagbabago ang Manager role.",

  "role.managerLede": "Araw-araw na store operations at selling entry.",

  "role.managerTitle": "Manager home",

  "role.openSellFloor": "Buksan ang New Sale",

  "role.ownerBadge": "Owner",

  "role.ownerBody": "Pumili ng Manage business, Operations, o Start selling. Hindi nagbabago ang Owner security role.",

  "role.ownerLede": "Organization essentials at entry sa POS operations.",

  "role.ownerTitle": "Owner home",

  "role.section.devices": "Mga device",

  "role.section.insights": "Insights",

  "role.section.operations": "Operations",

  "role.section.quickActions": "Mabilis na aksyon",

  "role.startSelling": "Magsimulang magbenta",

  "role.startSellingHint": "Binubuksan ang sell floor kapag allowed ang CreateSale. Hindi nagbabago ang Manager role.",

  "managerHome.lede": "Ano ang nangyayari sa branch ngayon, at ano ang kailangan ng pansin.",

  "managerHome.loading": "Nilo-load ang operasyon ng branch...",

  "managerHome.loadError": "Hindi ma-load ang manager home.",

  "managerHome.warehouseTitle": "Operasyon ng warehouse",

  "managerHome.warehouseLede": "Receiving, transfer, at inventory na kailangan ng pansin.",

  "managerHome.section.today": "Today",

  "managerHome.section.needsAttention": "Kailangan ng pansin",

  "managerHome.section.quickActions": "Mabilis na aksyon",

  "managerHome.section.snapshot": "Buod ng operasyon",

  "managerHome.section.stockSnapshot": "Buod ng stock",

  "managerHome.section.insights": "Insights",

  "managerHome.today.sales": "Benta ngayon",

  "managerHome.today.transactions": "Transaksyon",

  "managerHome.today.shift": "Shift",

  "managerHome.today.register": "Register",

  "managerHome.today.noSales": "Wala pang benta ngayon",

  "managerHome.shift.open": "Open",

  "managerHome.shift.closed": "Walang bukas na shift",

  "managerHome.shift.view": "Tingnan ang shift",

  "managerHome.shift.openAction": "Buksan ang shift",

  "managerHome.register.none": "-",

  "managerHome.attention.healthy": "Mukhang kontrolado ang lahat",

  "managerHome.attention.healthyDetail": "Walang low-stock, expiry, order, o shift na kailangan ng aksyon.",

  "managerHome.attention.generic": "Kailangan ng pansin",

  "managerHome.attention.lowStock": "Kulang ang stock",

  "managerHome.attention.lowStockDetail": "{count} produktong kulang",

  "managerHome.attention.expiry": "Malapit nang mag-expire",

  "managerHome.attention.expiryDetail": "{count} lot na malapit mag-expire o expired na",

  "managerHome.attention.orders": "Customer order",

  "managerHome.attention.ordersDetail": "{count} na naghihintay ng aksyon",

  "managerHome.attention.purchasing": "Purchase order",

  "managerHome.attention.purchasingDetail": "{count} na tatanggapin",

  "managerHome.attention.transfers": "Transfers",

  "managerHome.attention.transfersDetail": "{count} na pending",

  "managerHome.attention.utang": "Overdue na Utang",

  "managerHome.attention.utangDetail": "{amount} na overdue",

  "managerHome.attention.shift": "Walang bukas na shift",

  "managerHome.attention.shiftDetail": "Magbukas muna ng shift bago magbenta.",

  "managerHome.action.createPo": "Gumawa ng purchase order",

  "managerHome.action.recordExpense": "Itala ang gastos",

  "managerHome.snapshot.inventory": "Inventory",

  "managerHome.snapshot.inventoryDetail": "Kulang {low} ? Expiry {expiry}",

  "managerHome.snapshot.inventoryClear": "Walang isyu sa stock",

  "managerHome.snapshot.orders": "Orders",

  "managerHome.snapshot.ordersDetail": "{count} bukas na customer order",

  "managerHome.snapshot.ordersClear": "Walang bukas na customer order",

  "managerHome.snapshot.purchasing": "Purchasing",

  "managerHome.snapshot.purchasingDetail": "{count} handang tanggapin",

  "managerHome.snapshot.purchasingClear": "Walang PO na tatanggapin",

  "managerHome.snapshot.utang": "Utang",

  "managerHome.snapshot.utangDetail": "Outstanding {outstanding} ? Overdue {overdue}",

  "managerHome.snapshot.transfers": "Transfers",

  "managerHome.snapshot.transfersDetail": "{count} papasok",

  "managerHome.snapshot.transfersClear": "Walang papasok na transfer",

  "managerHome.warehouse.incomingTransfers": "Papasok na transfer",

  "managerHome.warehouse.receivablePos": "Handang tanggapin",

  "managerHome.warehouse.stockAlerts": "Alerto sa stock",

  "managerHome.warehouse.noIncoming": "Walang papasok na transfer",
  "managerHome.warehouse.branchRequests": "Branch requests",
  "managerHome.warehouse.noBranchRequests": "No pending branch requests",

  "managerHome.warehouse.noReceivable": "Walang handang PO",

  "sell.accessDeniedDetail": "Walang active Cashier, Manager, o Owner POS role ang account mo para sa organization na ito.",

  "sell.accessDeniedTitle": "Restricted ang selling access",

  "sell.addToCart": "Idagdag sa cart",

  "sell.cancel": "Cancel",

  "sell.cartBarHint": "Tingnan ang cart",

  "sell.cartClear": "I-clear",

  "sell.cartClearConfirm": "I-clear ang cart",

  "sell.cartClearDetail": "Alisin ang lahat ng lines sa session cart na ito.",

  "sell.cartClearTitle": "I-clear ang cart?",

  "sell.cartDecrease": "Bawasan ang dami",

  "sell.cartIncrease": "Dagdagan ang dami",

  "sell.cartItemPlural": "mga item",

  "sell.cartItemSingular": "item",

  "sell.cartItemsLabel": "Mga item",

  "sell.cartLabel": "Cart",

  "sell.cartRemove": "Alisin",

  "sell.cartRemoveLine": "Alisin ang line",

  "sell.cartSheetClose": "Isara",

  "sell.cartSheetTitle": "Cart",

  "sell.cartSubtotalLabel": "Subtotal",

  "sell.cartTotalLabel": "Kabuuan",

  "sell.catalogEmpty": "Walang produktong mabebenta pa.",

  "sell.catalogEmptyAddProduct": "Magdagdag ng unang produkto",

  "sell.catalogLoadError": "Hindi ma-load ang catalog. Suriin ang koneksyon at subukang muli.",

  "sell.catalogNoResults": "Walang tumutugmang produkto.",

  "sell.categoriesLabel": "Mga kategorya",

  "sell.categoryAll": "Lahat",

  "sell.changePrice": "Palitan ang presyo",

  "sell.checkoutReadinessBlocked": "Walang open shift. Mag-open ng shift para magpatuloy sa checkout.",

  "sell.checkoutReadinessClosed": "Sarado na ang shift. Mag-open ng bagong shift.",

  "sell.checkoutReadinessDenied": "Hindi allowed ang shift access para sa account na ito.",

  "sell.checkoutReadinessLabel": "Checkout readiness",

  "sell.checkoutReadinessMoneyReady": "May open shift at authorized device ? handa para sa cash checkout.",

  "sell.checkoutReadinessNeedsDevice": "Handa ang open shift. I-register at i-authorize ang browser para mag-post ng sales.",

  "sell.checkoutReadinessNoRegister": "Walang register ang open shift. Mag-open ulit sa Active register.",

  "sell.checkoutReadinessReady": "May open shift at register ? handa para sa susunod na checkout.",

  "sell.customQtyAdd": "Idagdag sa cart",

  "sell.customQtyAddTitle": "Ilagay ang dami",

  "sell.customQtyEditTitle": "I-edit ang dami",

  "sell.customQtyErrorInvalid": "Maglagay ng valid na dami.",

  "sell.customQtyErrorPrecision": "Hanggang 3 decimal places lang.",

  "sell.customQtyErrorZero": "Maglagay ng dami na higit sa zero.",

  "sell.customQtyUpdate": "I-update",

  "sell.editCustomQty": "I-edit ang dami",

  "sell.editWeight": "I-edit",

  "sell.exitSelling": "Lumabas sa pagbebenta",

  "sell.floatingCartSummary": "{count} item ? ?{subtotal}",

  "sell.floatingCartView": "Tingnan ang cart",

  "sell.floatingCartViewLabel": "Tingnan",

  "sell.hideOutOfStock": "Itago ang out of stock",

  "sell.info.cartNotHeld": "Ang dami sa cart ay hindi pa reserved. Makikita pa ng ibang register ang committed on-hand hanggang sa checkout.",

  "sell.info.close": "Isara",

  "sell.info.device": "Irehistro ang device na ito bago mag-post ng sales.",

  "sell.info.search": "Maghanap o pumili ng produkto para magsimula ng sale.",

  "sell.info.shift": "Mag-open muna ng shift bago ang checkout.",

  "sell.info.weighted": "Para sa weighted products, ginagamit ang inilagay na weight para sa line total.",

  "sell.infoChip": "Info",

  "sell.infoToggle": "Mga tip sa sale",

  "sell.lede": "Maghanap o pumili ng produkto para magsimula ng sale.",

  "sell.linePreview": "{qty} {unit} ÃƒÆ’Ã¢â‚¬â€ {price} = {amount}",

  "sell.midSession.deviceLost": "Hindi na aprubado ang device mo para magbenta.",

  "sell.midSession.fixDevice": "I-register ang device na ito",

  "sell.midSession.openShift": "Mag-open ng shift",

  "sell.midSession.shiftLost": "Hindi na open ang shift mo.",

  "sell.outOfStockEmpty": "Walang out-of-stock na produkto.",

  "sell.outOfStockHiddenEmpty": "Nakatago ang out-of-stock na produkto.",

  "sell.pay": "Magbayad",

  "sell.payAddItems": "Magdagdag ng items para ma-enable ang Pay.",

  "sell.payDisabledEmpty": "Magdagdag muna ng items sa cart bago ang checkout.",

  "sell.payDisabledNeedsDevice": "I-register at i-authorize ang browser na ito bago ang checkout.",

  "sell.payDisabledNeedsShift": "Mag-open muna ng shift bago ang checkout.",

  "sell.payDisabledStock": "Ayusin muna ang cart quantities na lampas sa available stock bago ang checkout.",

  "sell.payDisabledTitle": "Hindi available ang checkout para sa account na ito.",

  "sell.payNeedsDevice": "May open shift. I-register ang browser na ito para ma-enable ang money posting.",

  "sell.payNotReady": "Open a shift before checkout.",

  "sell.payReadyHint": "Handa na ang cash checkout. Binubuksan ng Pay ang tender screen.",

  "sell.payReadyTitle": "Magpatuloy sa checkout.",

  "sell.payWithItems": "Magbayad",

  "sell.continueToPayment": "Magpatuloy sa bayad",

  "sell.priceChanged": "Binago ang presyo",

  "sell.priceOverrideAboveLimit": "Lampas sa pinapayagang limit ang presyong iyon. Magtanong sa owner, o pumili ng presyo sa loob ng 100% ng kasalukuyang presyo.",

  "sell.priceOverrideApply": "I-apply",

  "sell.priceOverrideCurrent": "Kasalukuyang presyo",

  "sell.priceOverrideInvalid": "Maglagay ng valid na presyo hanggang 2 decimal places.",

  "sell.priceOverrideNew": "Bagong presyo",

  "sell.priceOverrideReason": "Dahilan",

  "sell.priceOverrideReasonRequired": "Kailangan ng dahilan bago palitan ang presyo.",

  "sell.priceOverrideTitle": "Palitan ang selling price",

  "sell.priceOverrideUseRegular": "Gamitin ang regular na presyo",

  "sell.priceOverrideZero": "Gumamit ng diskwento kung gusto mong gawing libre ang item na ito.",

  "sell.pricePerKg": "/ kg",

  "sell.pricePerUnit": "/ {unit}",

  "sell.productsLabel": "Mga produkto",

  "sell.quantityDirect": "Ilagay ang dami",

  "sell.quantityLabel": "Dami",

  "sell.readiness.deviceDetail": "Kailangang i-register ang device na ito bago ka makapagsimulang magbenta sa {branch}.",

  "sell.readiness.deviceHelp": "Maaari mong ipagpatuloy ang pagtingin at pamamahala sa negosyo, o irehistro ang device na ito para makapagsimulang magbenta.",

  "sell.readiness.deviceRevokedDetail": "Nabawi ang device na ito para sa {branch}, kaya naka-block ang pagbebenta rito.",

  "sell.readiness.deviceRevokedHelp": "Hindi kusang bumabalik ang rehistro. Irehistro ulit ang device na ito kapag may available na device slot.",

  "sell.readiness.deviceRevokedTitle": "Nabawi ang device na ito",

  "sell.readiness.deviceTitle": "Kailangan ang setup ng device",

  "sell.readiness.loading": "Sinusuri ang kahandaan sa pagbebenta?",

  "sell.readiness.manageDevices": "Pamahalaan ang mga POS device",

  "sell.readiness.openShift": "Mag-open ng shift",

  "sell.readiness.registerBrowser": "I-register ang device na ito",

  "sell.readiness.registerDevice": "Irehistro ang device na ito",

  "sell.readiness.shiftDetail": "Mag-open muna ng shift bago magsimulang magbenta.",

  "sell.readiness.shiftHelp": "Kailangan ng open shift bago ka makabuo at makapagbayad ng benta.",

  "sell.readiness.shiftTitle": "Kailangan mag-open ng shift",

  "sell.regularPrice": "Regular na presyo",

  "sell.searchLabel": "Maghanap o mag-scan",

  "sell.searchPlaceholder": "Maghanap ayon sa pangalan ng produkto, barcode, o SKU",

  "sell.searchUnknownBarcode": "Walang produktong tumutugma sa barcode na iyan.",

  "sell.sellAsTitle": "Ibenta bilang",

  "sell.shiftClosedBanner": "Walang open shift. Mag-open muna bago ang checkout.",

  "sell.shiftClosedShort": "Walang bukas na shift",

  "sell.shiftOpenBanner": "Open shift {shift} sa {register}.",

  "sell.showOutOfStock": "Ipakita ang out of stock",

  "sell.stockLineExceeds": "{name} exceeds available stock. Available: {available}.",

  "sell.stockLow": "Low stock",

  "sell.stockNotTracked": "Available",

  "sell.stockOnHand": "On hand: {qty} {unit}",

  "sell.stockOnlyAvailable": "Only {qty} available.",

  "sell.stockOnlyAvailableWithUnit": "Only {qty} {unit} available.",

  "sell.stockOut": "Out of stock",

  "sell.stockAvailable": "{qty} {unit} available",

  "sell.stockAvailablePlain": "{qty} available",

  "sell.stockSellable": "Sellable: {qty} {unit}",

  "sell.tileByWeight": "Ilagay ang bigat",

  "sell.tileChooseUnit": "Pumili ng sell unit",

  "sell.tileCustomQty": "Ilagay ang dami",

  "sell.title": "New Sale",

  "sell.unitEqualsBase": "1 {unit} = {multiplier} {base}",

  "sell.viewOnlyBanner": "View only ? Irehistro ang device na ito para makapagbenta",

  "sell.viewOnlyShort": "View only",

  "sell.weightAdd": "Idagdag sa cart",

  "sell.weightAddTitle": "Magdagdag ng bigat",

  "sell.weightEditTitle": "I-edit ang bigat",

  "sell.weightErrorInvalid": "Hindi valid ang bigat na iyan.",

  "sell.weightErrorPrecision": "Hanggang 3 decimal places para sa kg, o buong grams.",

  "sell.weightErrorZero": "Maglagay ng bigat na higit sa zero.",

  "sell.weightGramsEqualsKg": "{grams} g = {kg} kg",

  "sell.weightSummaryPriceLabel": "Presyo",

  "sell.weightSummaryTotalLabel": "Kabuuan",

  "sell.weightSummaryWeightLabel": "Bigat",

  "sell.weightQuantity": "Bigat",

  "sell.weightUnit": "Unit",

  "sell.weightUnitG": "Grams (g)",

  "sell.weightUnitKg": "Kilograms (kg)",

  "sell.weightUpdate": "I-update",

  "session.loading": "Sinusuri ang session?",

  "shell.back": "Back",

  "shell.connection.offline": "Offline",

  "shell.connection.offlineDetail": "Hindi available ang ilang online na feature.",

  "shell.connection.online": "Online",

  "shell.connection.onlineDetail": "Nakakonekta.",

  "shell.connection.refreshData": "I-refresh ang data",

  "shell.connection.title": "Koneksyon",

  "shell.connectionSync.accessRequired": "Kailangan ng access para matapos ang sync",

  "shell.connectionSync.allSynced": "Lahat ng pagbabago ay naka-sync",

  "shell.connectionSync.connectionSection": "Koneksyon",

  "shell.connectionSync.lastSynced": "Huling sync {time}",

  "shell.connectionSync.needsAttention": "{count} pagbabago ang kailangan pansinin",

  "shell.connectionSync.offlineWaiting": "Offline ? {count} naghihintay",

  "shell.connectionSync.refreshFromServer": "I-refresh mula sa server",

  "shell.connectionSync.retrySync": "Subukang mag-sync muli",

  "shell.connectionSync.syncSection": "Synchronization",

  "shell.connectionSync.syncing": "Sini-sync?",

  "shell.connectionSync.title": "Koneksyon at Sync",

  "shell.connectionSync.waiting": "{count} pagbabago ang naghihintay",

  "shell.notifications.label": "Mga abiso",

  "shell.notifications.unreadLabel": "Mga abiso, {count} hindi pa nabasa",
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

  "shell.needsAttention.subscriptionPastDueReason": "Overdue ang bayad para sa ExItS plan mo",

  "shell.needsAttention.subscriptionSuspended": "Suspended ang subscription",

  "shell.needsAttention.subscriptionSuspendedReason": "Suspended ang ExItS plan mo",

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

  "shell.needsAttention.missingFulfillmentReason":
    "Enable Delivery or Pickup so this branch can fulfill connected purchase orders",

  "shell.needsAttention.branchInfo": "Required branch info incomplete",

  "shell.needsAttention.branchInfoReason": "Complete required branch details",


  "shift.backToShifts": "Bumalik sa shifts",

  "shift.cashCountModeOff": "Off",

  "shift.cashCountModeOptional": "Optional",

  "shift.cashCountModeRequired": "Required",

  "shift.cashIn": "Cash in",

  "shift.cashOnHand": "Cash on hand",

  "shift.cashOut": "Cash out",

  "shift.cashRefunds": "Cash refunds",

  "shift.cashSales": "Cash sales",

  "shift.cashSummaryHeading": "Buod ng cash",

  "shift.cashVariance": "Pagkakaiba ng cash",

  "shift.closeConfirm": "Close shift",

  "shift.closeError": "Hindi ma-close ang shift.",

  "shift.closeTitle": "Close shift",

  "shift.closing": "Sinasara?",

  "shift.closingCash": "Closing cash",

  "shift.closingCashCountPolicy": "Closing cash count",

  "shift.closingCashInvalid": "Maglagay ng valid na closing cash amount.",

  "shift.closingCashLabel": "Closing cash",

  "shift.closingCashRequired": "Required ang closing cash.",

  "shift.closingNotesLabel": "Notes (optional)",

  "shift.countedCash": "Nabilang na cash",

  "shift.deniedDetail": "Hindi allowed ang shift access para sa account na ito.",

  "shift.denomDecreaseAria": "Bawasan ng isang {denom}",

  "shift.denomEmpty": "Walang naka-configure na cash denominations",

  "shift.denomEmptyDetail": "I-enter nang manual ang total cash amount.",

  "shift.denomHelper": "Cash denomination helper",

  "shift.denomHelperHint": "I-tap ang bill o coin para magdagdag. Gamitin ang ? para magbawas.",

  "shift.denomIncreaseAria": "Magdagdag ng isang {denom}",

  "shift.denomTapToAdd": "I-tap para magdagdag",

  "shift.detailLede": "Detalye ng shift at cash summary.",

  "shift.detailTitle": "Shift",

  "shift.difference": "Pagkakaiba",

  "shift.expectedCashLabel": "Expected cash",

  "shift.expectedClosingCash": "Inaasahang closing cash",

  "shift.gCashSales": "GCash sales",

  "shift.goToRegisters": "Pumunta sa registers",

  "shift.hubLede": "Mag-open at mag-close ng cashier shift. Kailangan ng open shift ang checkout.",

  "shift.hubTitle": "Mga shift",

  "shift.hubDetail": "View open and previous cashier shifts",

  "shift.myHubTitle": "My shifts",

  "shift.myHubDetail": "View my shift history",

  "shift.manageDeniedDetail": "Makikita mo ang shifts pero hindi mo maaaring i-open o i-close.",

  "shift.noRegisterMessage": "Gumawa muna ng Active register na walang open shift.",

  "shift.noRegisterOnShift": "Walang register sa shift na ito",

  "shift.noRegisterTitle": "Walang available na register",

  "shift.nonCashInfoHint": "Hindi kasama sa drawer cash ang GCash at Utang.",

  "shift.noneMessage": "Wala kang open shift.",

  "shift.notCounted": "Hindi nabilang",

  "shift.notFound": "Hindi nahanap ang shift.",

  "shift.openConfirm": "Open shift",

  "shift.openError": "Hindi ma-open ang shift.",

  "shift.openLede": "Pumili ng register at ilagay ang opening cash kung required.",

  "shift.openReadyHint": "Handa nang i-open ang shift.",

  "shift.openSelectRegisterHint": "Pumili ng register para magpatuloy.",

  "shift.registerInUseTitle": "Ginagamit ang register",

  "shift.registerInUseDetail":

    "May open shift ang {register} na binuksan ni {name}.",

  "shift.registerInUseHelp":

    "Hindi ka makakabenta sa register na ito hanggang maisara ang kasalukuyang shift.",

  "shift.registerInUseUnknownOpener": "ibang cashier",

  "shift.chooseAnotherRegister": "Pumili ng ibang register",

  "shift.openTitle": "Open shift",

  "shift.opening": "Binubuksan?",

  "shift.openingCash": "Opening cash",

  "shift.openingCashCountPolicy": "Opening cash count",

  "shift.openingCashHelpOptional": "Optional ang opening cash para sa store na ito.",

  "shift.openingCashHelpRequired": "Ilagay ang cash sa drawer bago magsimula.",

  "shift.openingCashInvalid": "Maglagay ng valid na opening cash amount.",

  "shift.openingCashLabel": "Opening cash",

  "shift.openingCashPreview": "Opening cash: {amount}",

  "shift.openingCashRequired": "Required ang opening cash.",

  "shift.openingCashSection": "Opening cash",

  "shift.pwaRegisterBusy": "All cash registers are currently in use. Close a shift or wait while another register is prepared.",

  "shift.pwaRegisterDetail": "Web POS prepares an available cash register automatically so you can open a shift without manual register setup.",

  "shift.pwaRegisterError": "Could not prepare a web cash register.",

  "shift.pwaRegisterPreparing": "Preparing another register?",

  "shift.pwaRegisterRetry": "Prepare register",

  "shift.pwaRegisterTitle": "Preparing web cash register",

  "shift.readinessBlocked": "Blocked ? walang open shift.",

  "shift.readinessClosed": "Blocked ? sarado na ang shift.",

  "shift.readinessDenied": "Blocked ? denied ang shift access.",

  "shift.readinessLabel": "Checkout readiness",

  "shift.readinessNoRegister": "Blocked ? walang register ang open shift.",

  "shift.readinessReady": "Ready ? may open shift at register.",

  "shift.registerLabel": "Register",

  "shift.registerPlaceholder": "Pumili ng register?",

  "shift.registerSection": "Register",

  "shift.registersLoadError": "Hindi ma-load ang registers.",

  "shift.resetCount": "I-reset",

  "shift.retry": "Subukan ulit",

  "shift.skipClosingCash": "Laktawan ang closing cash",

  "shift.skipOpeningCash": "Laktawan ang opening cash",

  "shift.statusOpen": "Open",

  "shift.tapDenominationHint": "I-tap para sa breakdown ng denomination",

  "shift.useTotal": "Gamitin ang total",

  "shift.utangSales": "Utang sales",

  "shift.varianceBalanced": "Balanced",

  "shift.varianceOverBy": "Sobra ng",

  "shift.varianceShortBy": "Kulang ng",

  "shift.viewCurrent": "Tingnan ang current shift",

  "shift.viewDenominationBreakdown": "Breakdown ng denomination ng closing cash",

  "shift.viewOpeningDenominationBreakdown": "Breakdown ng denomination ng opening cash",

  "signIn.accountDisabled": "Hindi makapag-sign in ang account na ito sa ngayon.",

  "signIn.accountLocked": "Pansamantalang naka-lock ang account. Subukan ulit mamaya.",

  "signIn.denied": "Sign in was denied.",

  "signIn.devTools": "Development tools",
  "signIn.portHealth": "Katayuan ng port",
  "signIn.portHealthRefresh": "I-refresh",
  "signIn.portHealthChecking": "Tinitingnan ang mga port?",
  "signIn.portHealthUnavailable": "Hindi available ang port health (i-restart ang Vite).",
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

  "signIn.error": "Hindi nag-sign in. Suriin ang credentials at subukang muli.",

  "signIn.expired": "Nag-expire ang session. Mag-sign in ulit para magpatuloy.",

  "signIn.failed": "Sign in failed.",

  "signIn.lede": "Gamitin ang ExItS account mo para buksan ang Pinoy Business POS.",

  "signIn.localValidation": "Local validation users",

  "signIn.localValidationHint": "Pumili ng seeded user para mapunan ang username. Ikaw ang maglalagay ng password.",

  "signIn.networkError": "Unable to reach the authentication service.",

  "signIn.passwordIncorrect": "Mali ang password. Subukan ulit o gamitin ang Forgot password.",

  "signIn.passwordLabel": "Password",

  "signIn.rateLimited": "Masyadong maraming pagtatangka. Maghintay sandali at subukan ulit.",

  "signIn.selectUser": "Pumili ng user?",

  "signIn.staffLoginHint": "Staff login ang nakita. Gamitin ang organization staff password ? hiwalay ito sa Personal password.",

  "signIn.submit": "Mag-sign in",

  "signIn.submitting": "Nagsa-sign in?",

  "signIn.testUser": "Test user",

  "signIn.title": "Mag-sign in",

  "signIn.userNotFound": "Walang account na tumutugma sa email o username na iyon.",

  "signIn.usernameHint": "Personal account: email. Organization staff: staff login (hal. local@ORG123456), hindi ang contact email.",

  "signIn.usernameLabel": "Email o staff login",

  "staffAccept.contactLabel": "Contact / recovery email",

  "staffAccept.error": "Hindi matanggap ang invitation.",

  "staffAccept.lede": "Gumawa ng organization staff account gamit ang bagong staff password.",

  "staffAccept.modeAnonymous": "Invitation accept",

  "staffAccept.modePersonal": "Personal accept",

  "staffAccept.orgLabel": "Organization",

  "staffAccept.passwordHint": "Hiwalay ang staff password sa Personal password. Ginagamit lang ito sa generated staff login.",

  "staffAccept.passwordLabel": "Bagong staff password",

  "staffAccept.requiresPersonal": "Mag-sign in gamit ang Personal account para tanggapin ito.",

  "staffAccept.requiresPersonalDetail": "May Personal account na ang contact email na ito. Mag-sign in bilang Personal, tapos tanggapin ulit para gumawa ng linked staff principal.",

  "staffAccept.separateCredentials": "Hiwalay na account ang staff login/password mula sa Personal. Ang person-link ay hindi nagbabahagi ng session o permiso.",

  "staffAccept.signInPersonal": "Mag-sign in bilang Personal",

  "staffAccept.signInStaff": "Mag-sign in gamit ang staff login",

  "staffAccept.staffLoginLabel": "Staff login",

  "staffAccept.submit": "Tanggapin ang invitation",

  "staffAccept.submitting": "Tinatanggap?",

  "staffAccept.successBadge": "Handa",

  "staffAccept.successLede": "Gamitin ang staff login sa ibaba. Huwag gamitin ang contact email bilang login.",

  "staffAccept.successTitle": "Nagawa ang staff account",

  "staffAccept.title": "Tanggapin ang staff invitation",

  "staffAccept.tokenLabel": "Invitation token",

  "staffAccept.unverifiedEmail": "I-verify ang Personal email bago tanggapin ang invitation.",

  "staffAssign.error": "Hindi ma-assign ang POS role.",

  "staffAssign.lede": "Pumili ng Owner, Manager, o Cashier para sa miyembro.",

  "staffAssign.ownerConfirmAction": "I-assign ang Owner",

  "staffAssign.ownerConfirmMessage": "Binibigyan ng Owner ang buong POS control. I-assign lang sa trusted na tao.",

  "staffAssign.ownerConfirmTitle": "I-assign ang Owner role?",

  "staffAssign.replaceHint": "Kasalukuyang role: {role}. Papalitan ito ng bagong assignment.",

  "staffAssign.roleCashier": "Cashier",

  "staffAssign.roleCashierDesc": "Magbenta, tumanggap ng bayad, at mag-handle ng register shifts.",

  "staffAssign.roleManager": "Manager",

  "staffAssign.roleManagerDesc": "Patakbuhin ang operations, catalog, inventory, at reporting.",

  "staffAssign.roleOwner": "Owner",

  "staffAssign.roleOwnerDesc": "Buong kontrol sa business para sa product na ito, kasama staff at devices.",

  "staffAssign.roleSection": "POS role",

  "staffAssign.submit": "I-assign ang role",

  "staffAssign.submitting": "Nag-a-assign?",

  "staffAssign.title": "I-assign ang POS role",

  "staffAssign.unknownName": "Miyembro",

  "staffAssign.userSection": "Miyembro",

  "staffAssign.validation": "Buksan ang Assign mula sa Manage staff page.",

  "staffInvite.acceptLinkLabel": "Accept path",

  "staffInvite.backOrg": "Bumalik sa organization",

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

  "staffInvite.contactEmailHint": "Hindi ito ang staff login. Ang staff login ay magiging gaya ng local@ORG123456 pagkatapos mag-accept.",

  "staffInvite.contactEmailLabel": "Contact / recovery email",

  "staffInvite.contactIsNotLogin": "Paalala: ang contact email ay hindi staff login. Magse-set sila ng hiwalay na staff password.",

  "staffInvite.createdBadge": "Nagawa",

  "staffInvite.createdLede": "Ibahagi ang accept link sa inimbitahan.",

  "staffInvite.createdTitle": "Nagawa ang invitation",

  "staffInvite.displayNameLabel": "Display name (opsyonal)",

  "staffInvite.error": "Hindi magawa ang invitation.",

  "staffInvite.lede": "Magpadala ng organization staff invitation. Ang contact email ay recovery lang ? staff login ay gagawin sa accept.",

  "staffInvite.noWorkspace": "Mag-bind muna ng organization workspace bago mag-invite.",

  "staffInvite.openAccept": "Buksan ang accept page",

  "staffInvite.roleHint": "Ang role ay Organization Staff (OrganizationMember). Hindi ini-invite ang Owner sa paraang ito.",

  "staffInvite.submit": "Gumawa ng invitation",

  "staffInvite.submitting": "Gumagawa?",

  "staffInvite.title": "Mag-invite ng staff",

  "staffManage.actionError": "Hindi matapos ang aksyon sa staff.",

  "staffManage.assignRole": "I-assign ang POS role",

  "staffManage.back": "Bumalik sa staff",

  "staffManage.cancel": "Cancel",

  "staffManage.confirm": "Confirm",

  "staffManage.emptyMessage": "Mag-invite muna, tapos i-assign ang Owner, Manager, o Cashier.",

  "staffManage.emptyTitle": "Wala pang staff",

  "staffManage.footnote": "Para sa advanced membership governance, gamitin ang Platform Admin.",

  "staffManage.lede": "Mag-invite, mag-assign ng POS role, at pamahalaan ang membership.",

  "staffManage.loadError": "Hindi ma-load ang listahan ng staff.",

  "staffManage.noPosRoles": "Walang POS role",

  "staffManage.organizationOwnerRole": "Organization Owner",

  "staffManage.ownerProtectedNote": "Protektadong owner account",

  "staffManage.remove": "Alisin",

  "staffManage.removeConfirmDetail": "Alisin si {name} sa organization na ito? Hindi ito mababawi mula sa POS.",

  "staffManage.removeConfirmTitle": "Alisin ang membership?",

  "staffManage.retry": "Subukan muli",

  "staffManage.revokeRole": "I-revoke ang role",

  "staffManage.revokeRoleConfirmDetail": "I-revoke ang {role} mula kay {name}?",

  "staffManage.revokeRoleConfirmTitle": "I-revoke ang POS role?",

  "staffManage.suspend": "I-suspend",

  "staffManage.suspendConfirmDetail": "I-suspend si {name} sa organization na ito?",

  "staffManage.suspendConfirmTitle": "I-suspend ang membership?",

  "staffManage.title": "Pamahalaan ang staff",

  "status.foundation": "Pundasyon",

  "summary.cashReceived": "Cash na natanggap",

  "summary.change": "Sukli",

  "summary.customer": "Customer",

  "summary.dateTime": "Petsa at oras",

  "summary.disclaimerBody": "Ang dokumentong ito ay para lamang sa rekord ng negosyo at customer. Hindi ito BIR-registered invoice at hindi nito pinapalitan ang anumang invoice o iba pang dokumento na maaaring legal na kailanganin ng nagbebenta. Hindi tinutukoy ng ExItS ang legal na obligasyon sa BIR invoicing ng nagbebenta.",

  "summary.disclaimerTitle": "Disclaimer",

  "summary.gcashReference": "GCash reference",

  "summary.loadError": "Hindi ma-load ang transaction summary na ito.",

  "summary.backToSell": "Bumalik sa Sell",
  "summary.print": "I-print",
  "summary.printSummary": "I-print",
  "summary.preview": "Preview",
  "summary.closePreview": "Isara",
  "summary.exportPdf": "PDF / Export",
  "summary.customerPurchaseSummary": "Customer Purchase Summary",
  "summary.documentPreview": "Document",
  "summary.discount": "Diskwento",
  "summary.utangBalance": "Utang / balanse",
  "summary.itemDescription": "Item",
  "summary.itemQty": "Dami",
  "summary.itemUnitPrice": "Presyo bawat unit",
  "summary.itemLineTotal": "Kabuuan ng linya",

  "summary.paidSuccess": "Naitala ang bayad. Tapos na ang sale.",
  "summary.paidSuccessHint": "Magsimula ng bagong sale, i-print ang summary, o mag-return kung kailangan.",
  "summary.sectionDetails": "Detalye ng transaksyon",
  "summary.sectionItems": "Mga item",
  "summary.sectionTotals": "Mga kabuuan",
  "summary.missingSale": "Walang napiling sale.",

  "summary.newSale": "Bagong sale",

  "summary.paymentMethod": "Bayad",

  "summary.priceOverrideReason": "Dahilan",

  "summary.costSection": "Cost & profit (internal)",

  "summary.costStatus": "Cost status",

  "summary.totalCost": "Total cost",

  "summary.knownCost": "Known cost",

  "summary.grossProfit": "Gross profit",

  "summary.grossMargin": "Gross margin",

  "summary.costIncompletePartial":

    "May kulang na line costs ? hindi ipinapakita ang profit.",

  "summary.costIncompleteUnavailable":

    "Hindi available ang line costs ? hindi ipinapakita ang profit.",

  "summary.lineCost": "Line cost",

  "summary.regularPrice": "Regular na presyo",

  "summary.saleNumber": "Sale number",

  "summary.sellingPrice": "Selling price",

  "summary.shift": "Shift",

  "summary.status": "Status",

  "summary.subtitle": "Talaan ng sale at mga aksyon",

  "summary.subtotal": "Subtotal",

  "summary.title": "Detalye ng Transaksyon",

  "summary.total": "Kabuuan",

  "summary.voidConfirm": "I-void ang sale",
  "summary.voidConfirmTitle": "Void this sale?",
  "summary.voidConfirmDetail":
    "This cannot be undone from the sale screen. Inventory will be restored, and any linked Utang credit will be reversed. You will enter a void reason next.",
  "summary.voidConfirmContinue": "Continue to void",
  "summary.returnConfirmTitle": "Return items from this sale?",
  "summary.returnConfirmDetail":
    "You will choose which items to return and how to refund the customer.",

  "summary.voidDenied": "Owner o manager lang ang puwedeng mag-void ng sale na ito.",

  "summary.voidLede": "Binabalik ng void ang inventory. Binabaliktad din ng Utang ang linked credit.",

  "summary.voidReason": "Dahilan ng void",

  "summary.voidReasonLabel": "Dahilan",

  "summary.voidReasonRequired": "Maglagay ng dahilan bago mag-void.",

  "summary.voidSection": "I-void ang sale",

  "summary.voidedBanner": "Na-void ang sale na ito.",

  "summary.voiding": "Vino-void?",

  "suppliers.activate": "I-activate",

  "suppliers.add": "Magdagdag ng supplier",

  "suppliers.addChooserHint": "ExItS businesses: Scan o search. Manual: suppliers na wala sa ExItS.",

  "suppliers.addChooserLede": "Kumonekta sa ExItS business gamit ang QR o ID, o maglagay ng local contact details.",

  "suppliers.addManual": "Maglagay ng details",

  "suppliers.addManualDetail": "Gumawa ng local supplier record na may pangalan at contact info.",

  "suppliers.addStepChoose": "Pumili ng paraan",

  "suppliers.addStepComplete": "Tapusin",

  "suppliers.addStepsAria": "Mga hakbang sa pagdagdag ng supplier",

  "suppliers.addViaQr": "I-scan o hanapin sa ID",

  "suppliers.addViaQrDetail": "Camera, QR photo, o i-type ang ORG###### para humiling ng connection.",

  "suppliers.addressLine1": "Building / House No. and Street",

  "suppliers.addressLine2": "Address line 2",

  "suppliers.back": "Bumalik sa suppliers",

  "suppliers.city": "Lungsod / munisipyo",

  "suppliers.code": "Supplier code",

  "suppliers.connectionConnected": "Naka-connect",

  "suppliers.connectionManual": "Manual",

  "suppliers.listOrgId": "Org ID: {id}",

  "suppliers.listBranch": "Branch: {name}",

  "suppliers.contactDetails": "Contact details",

  "suppliers.contactPerson": "Contact person",

  "suppliers.deactivate": "I-deactivate",

  "suppliers.detailLede": "Contact details at status ng supplier.",
  "suppliers.detailsHeading": "Supplier details",
  "suppliers.localDetails": "Local details",
  "suppliers.noLocalDetails": "No local contact or address details saved.",

  "suppliers.edit": "I-edit",

  "suppliers.editTitle": "I-edit ang supplier",

  "suppliers.email": "Email",

  "suppliers.empty": "Walang nahanap na suppliers",

  "suppliers.emptyDetail": "Magdagdag ng supplier o baguhin ang search.",

  "suppliers.errorConcurrency": "Binago ang supplier sa ibang lugar. I-reload at subukan ulit.",

  "suppliers.errorDenied": "Wala kang permiso na mag-manage ng suppliers.",

  "suppliers.errorEmailConflict": "May supplier na may ganitong email.",

  "suppliers.errorGeneric": "Hindi ma-save ang supplier. Subukan ulit.",

  "suppliers.errorMobileConflict": "May supplier na may ganitong mobile number.",

  "suppliers.errorNameConflict": "May supplier na may ganitong pangalan.",

  "suppliers.errorNotFound": "Hindi makita ang supplier para sa business na ito.",

  "suppliers.errorTaxConflict": "May supplier na may ganitong tax o registration number.",

  "suppliers.formLede": "Kailangan ang pangalan. Opsyonal ang iba pang fields.",

  "suppliers.lede": "Maghanap ng suppliers, tingnan ang contact details, at panatilihing updated ang status.",

  "suppliers.mobile": "Mobile",

  "suppliers.name": "Pangalan",

  "suppliers.nameRequired": "Kailangan ang pangalan.",

  "suppliers.newTitle": "Bagong supplier",

  "suppliers.nextPage": "Susunod",

  "suppliers.notFound": "Hindi makita ang supplier.",

  "suppliers.notes": "Notes",

  "suppliers.open": "Suppliers",

  "suppliers.pageLabel": "Pahina {page} ng {totalPages}",

  "suppliers.postalCode": "Postal code",

  "suppliers.prevPage": "Nakaraan",

  "suppliers.province": "Lalawigan",

  "suppliers.save": "I-save",

  "suppliers.saving": "Sinese-save?",

  "suppliers.search": "Maghanap ayon sa pangalan o supplier code",

  "suppliers.sectionAddress": "Address",

  "suppliers.sectionBasics": "Pangunahing info",

  "suppliers.sectionContact": "Contact",

  "suppliers.sectionNotes": "Notes",

  "suppliers.statusActive": "Active",

  "suppliers.statusAll": "Lahat",

  "suppliers.statusFilter": "Status ng supplier",

  "suppliers.statusInactive": "Inactive",

  "suppliers.taxNumber": "Tax o registration number",

  "suppliers.telephone": "Telephone",

  "suppliers.title": "Mga supplier",

  "theme.dark": "Dark",

  "theme.label": "Tema",

  "theme.light": "Light",

  "theme.system": "System",

  "topbar.editProfile": "I-edit ang profile",

  "topbar.preferences": "Preferences",

  "topbar.signOut": "Mag-sign out",

  "topbar.signOutFailed": "Hindi nag-sign out. Suriin ang koneksyon at subukang muli.",

  "topbar.signingOut": "Nagsa-sign out?",

  "topbar.workspacePending": "Hindi pa naka-bind ang workspace",

  "workspace.branchCountMany": "{count} branches",

  "workspace.branchCountOne": "1 branch",

  "workspace.branches": "Mga branch",

  "workspace.branchesWithCount": "Branches ({count})",

  "workspace.branchActive": "Active",

  "workspace.yourRole": "Ang role mo: {role}",

  "workspace.branchesLabel": "active na branch",

  "workspace.experienceLede": "Piliin kung paano mo gustong magtrabaho.",

  "workspace.grantProbeFailedDetail": "Hindi ma-resolve ang server session grant para sa organization na ito. Subukan muli kapag online ka na.",

  "workspace.grantProbeFailedTitle": "Hindi ma-load ang workspace authorization",

  "workspace.grantProbeRetry": "Subukang muli ang authorization",

  "workspace.lede": "Piliin ang organization at branch na pagtatrabahuan.",

  "workspace.loadError": "Hindi ma-load ang workspace data.",

  "workspace.loading": "Naglo-load ng mga workspace?",

  "workspace.loadingDestinations": "Naglo-load ng available experiences?",

  "workspace.management": "Management",

  "workspace.managementTeam": "Management team",

  "workspace.noActiveBranches": "Wala pang active na branch. Available pa rin ang Manage business.",

  "workspace.noAuthorizedDestinationsDetail": "Makikita ng account mo ang organization na ito, pero wala pang POS experiences na inauthorize ng server.",

  "workspace.noAuthorizedDestinationsTitle": "Walang authorized workspace destinations",

  "workspace.opening": "Binubuksan?",

  "workspace.preparingPermissions": "Preparing workspace permissions?",

  "workspace.previousBranchInaccessible": "Hindi na available ang dating napiling branch. Pumili ng active na branch.",

  "workspace.previousWorkspaceInaccessible": "Hindi na available ang dating napiling workspace. Pumili muli.",

  "workspace.switch": "Magpalit ng workspace",
  "workspace.current": "Current",
  "workspace.changeLocationAria": "Change workspace. Current location: {details}.",

  "workspace.switchExperience": "Magpalit ng experience",

  "workspace.branchRequiredTitle": "Choose a branch",

  "workspace.branchRequiredDetail": "Catalog, Sell, and Orders need a store branch. You are in Manage Business (organization only). Open Choose workspace and pick Operations for a branch.",

  "workspace.branchRequiredCta": "Choose workspace",

  "workspace.title": "Pumili ng workspace",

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

  "staffManage.protectedAccount": "Protektadong owner account",

  "staffManage.status.removed": "Tinanggal",

  "staffManage.status.suspended": "Nasuspinde",

  "staffManage.status.active": "Aktibo",

  "staffManage.moreActions": "More",

  "staffAssign.changeTitle": "Change POS role",

  "staffAssign.changeLede": "Replace this member's effective Pinoy Business POS role.",

  "staffAssign.manageTitle": "Manage staff access",

  "staffAssign.manageLede": "I-update ang POS role at location access ng member na ito.",

  "staffAssign.manageConfirmAction": "I-save ang mga pagbabago",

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

  "staffAssign.allBranches": "Lahat ng active locations",

  "staffAssign.allBranchesHint": "Access sa lahat ng current at future active locations sa organisasyong ito.",

  "staffAssign.areaScope": "Area(s)",

  "staffAssign.areaScopeHint":

    "Access sa lahat ng locations sa mga napiling Area.",

  "staffAssign.areaRequired": "Pumili ng kahit isang area.",

  "staffAssign.selectAreas": "Pumili ng areas",

  "staffAssign.areaLocationBreakdown": "{count} locations ? {retail} Retail ? {warehouse} Warehouse",

  "staffAssign.areaLocationBreakdownRetailOnly": "{count} locations ? {retail} Retail",

  "staffAssign.areaLocationBreakdownWarehouseOnly": "{count} locations ? {warehouse} Warehouse",

  "staffAssign.areaNameLabel": "{name} Area",

  "staffAssign.saveSummaryRole": "Role",

  "staffAssign.saveSummaryAccess": "Location access",

  "areas.detail.transfer": "Ilipat",

  "areas.detail.assignConfirmTitle": "I-assign ang location na ito?",

  "areas.detail.assignConfirmDetail": "I-assign si {location} sa {area}.",

  "areas.detail.assignConfirmAction": "I-assign",

  "areas.detail.transferConfirmTitle": "Ilipat ang location na ito?",

  "areas.detail.transferConfirmDetail": "Ilipat si {location} mula {fromArea} papunta sa {area}.",

  "areas.detail.transferConfirmAction": "Ilipat",

  "areas.detail.removeConfirmTitle": "Alisin ang location na ito?",

  "areas.detail.removeConfirmDetail": "Alisin si {location} mula sa {area}. Mananatiling active at unassigned ang location.",

  "areas.detail.removeConfirmAction": "Alisin",

  "staffAssign.areasSummary": "Mga area",

  "staffAssign.specificBranches": "Tiyak na locations",

  "staffAssign.specificBranchesHint": "Pumili ng indibidwal na Retail at Warehouse locations.",

  "staffAssign.singleBranchAutomatic": "Automatic: {branch}",

  "staffAssign.mainBranch": "Main",

  "staffAssign.branchAutomaticAll":

    "May access na ang Organization Owner at Administrator sa lahat ng active locations.",

  "staffAssign.branchNoneActive": "Walang available na active locations para i-assign.",

  "staffAssign.branchRequired": "Pumili ng kahit isang location.",

  "staffAssign.branchSaveError": "Na-save ang POS role, pero hindi na-update ang location access.",

  "staffManage.branchAccess": "Location access",

  "staffManage.branchAccessAll": "Lahat ng active locations",

  "staffManage.branchAccessAutomatic": "Lahat ng active locations",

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

  "branches.create.code": "Code ng branch",

  "branches.create.codeConflict": "Ginagamit na ang code ng branch na iyon.",

  "branches.create.codeHelper": "Ginagamit sa loob para kilalanin ang branch na ito.",

  "branches.create.codeRequired": "Kailangan ang code ng branch.",

  "branches.create.creating": "Gumagawa?",

  "branches.create.failed": "Hindi magawa ang branch.",
  "branches.create.deliveryRequiresCoordinates":
    "I-enable ang delivery pagkatapos magtakda ng wastong branch coordinates.",

  "branches.create.lede": "Create a retail branch or warehouse. Warehouse selling is disabled.",

  "branches.create.name": "Pangalan ng branch",

  "branches.create.reset": "I-reset",

  "branches.create.submit": "Gumawa ng branch",

  "branches.create.success": "Nagawa ang branch",

  "branches.create.title": "Add location",

  "branches.detail.archive": "I-archive ang branch",

  "branches.detail.archived": "Na-archive ang branch",

  "branches.detail.changePrimary": "Palitan ang pangunahing branch",

  "branches.detail.changePrimaryConfirm": "Gawing pangunahin ang {name}? Ang kasalukuyang pangunahin ay magiging pangalawa.",

  "branches.detail.codeReadonly": "Code ng branch",

  "branches.detail.configureFulfillment": "I-configure ang fulfillment",

  "branches.detail.details": "Detalye ng branch",

  "branches.detail.devices": "Mga device",

  "branches.detail.fulfillment": "Fulfillment",

  "branches.detail.fulfillmentLede": "I-configure ang pickup, delivery, oras, at lokasyon sa mapa para sa branch na ito.",

  "branches.detail.historyKept": "Pananatilihin ang mga dating transaksyon.",

  "branches.detail.lifecycleTitle": "Lifecycle ng branch",

  "branches.detail.makePrimary": "Gawing pangunahing branch",

  "branches.detail.overview": "Overview ng branch",

  "branches.detail.primaryBranch": "Pangunahing branch",

  "branches.detail.reactivate": "I-reactivate ang branch",

  "branches.detail.reactivated": "Na-reactivate ang branch",

  "branches.detail.reason": "Dahilan",

  "branches.detail.setPrimaryDone": "Na-update ang pangunahing branch",

  "branches.storefrontQr.title": "Customer storefront",

  "branches.storefrontQr.loading": "Nilo-load ang storefront QR?",

  "branches.storefrontQr.loadFailed": "Hindi ma-load ang storefront QR.",

  "branches.storefrontQr.notReady": "Hindi pa handa ang customer storefront. Kumpletuhin muna ang branch fulfillment/public-store setup.",

  "branches.storefrontQr.setupHint":

    "Hindi pa kumpleto ang storefront setup. Maaaring mabuksan ang link, pero maaaring hindi available ang ordering hanggang matapos ang setup.",

  "branches.storefrontQr.completeSetup": "Kumpletuhin ang storefront setup",

  "branches.storefrontQr.scanHint": "I-scan para mamili sa {branch}",

  "branches.storefrontQr.imageAlt": "Customer storefront QR para sa {branch}",

  "branches.storefrontQr.copyLink": "Kopyahin ang link",

  "branches.storefrontQr.copied": "Nakopya ang link",

  "branches.storefrontQr.download": "I-download ang QR",

  "branches.storefrontQr.downloadFailed": "Hindi ma-download ang QR code.",

  "branches.detail.staff": "Access ng staff",

  "branches.detail.suspend": "I-suspend ang branch",

  "branches.detail.suspended": "Nasuspinde ang branch",

  "branches.detail.updated": "Na-update ang branch",

  "branches.devices.empty": "Walang POS device",

  "branches.devices.manage": "Pamahalaan ang mga device",

  "branches.mgmt.add": "Branch & Warehouse",

  "branches.mgmt.capacity": "Location capacity",

  "branches.mgmt.capacityLimit": "Your current plan supports up to {allowed} locations.",

  "branches.mgmt.capacityOf": "{used} of {allowed} active locations",

  "branches.mgmt.delivery": "Delivery",

  "branches.mgmt.denied": "Mga may-ari ng organisasyon lang ang makakapamahala ng mga branch.",

  "areas.title": "Mga Area",

  "areas.singular": "Area",

  "areas.lede": "Ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.groupingOnlyNote":

    "Inaayos ng Area ang mga retail branch at warehouse ayon sa rehiyon. Nanatili sa bawat lokasyon ang sariling inventory at operasyon.",

  "areas.add": "Magdagdag ng area",

  "areas.open": "Buksan ang area",

  "areas.capacity": "Kapasidad ng area",

  "areas.capacityOf": "{used} sa {allowed} aktibong area",

  "areas.capacityLimit": "Hanggang {allowed} area ang sakop ng kasalukuyang plano mo.",

  "areas.branchCount": "{count} lokasyon",

  "areas.unassigned": "Walang area",

  "areas.unassignedCount": "{count} lokasyon ang hindi naka-assign sa area",

  "areas.status.active": "Aktibo",

  "areas.status.archived": "Naka-archive",

  "areas.emptyTitle": "Wala pang area",

  "areas.emptyDetail":

    "Magdagdag ng area para ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.loadError": "Hindi ma-load ang mga area.",

  "areas.createError": "Hindi nagawa ang area.",

  "areas.saveError": "Hindi na-save ang pagbabago.",

  "areas.archiveError": "Hindi na-archive ang area.",

  "areas.notFound": "Hindi nakita ang area na ito.",

  "areas.nameRequired": "Maglagay ng pangalan ng area.",

  "areas.denied": "Mga may-ari ng organisasyon lang ang makakapamahala ng mga area.",

  "areas.entitlementRequired": "Area management requires Pro or Pro+. Upgrade your plan to enable areas.",

  "areas.create.title": "Magdagdag ng area",

  "areas.create.name": "Pangalan ng area",

  "areas.create.code": "Code ng area (opsyonal)",

  "areas.create.codeHelper": "Maikling malaking-titik na code na pang-loob, halimbawa NCR-NORTH.",

  "areas.create.submit": "Gumawa ng area",

  "areas.rename": "Detalye ng area",

  "areas.save": "I-save ang mga pagbabago",

  "areas.saving": "Sine-save?",

  "areas.cancel": "Kanselahin",

  "areas.archive": "I-archive ang area",

  "areas.archiveConfirmTitle": "I-archive ang area na ito?",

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

  "areas.detail.remove": "Alisin",

  "areas.locationCount": "{count} lokasyon",

  "areas.locationBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "areas.edit": "I-edit",

  "areas.detail.assigned": "Mga naka-assign na lokasyon",

  "areas.detail.noLocations": "Wala pang naka-assign na lokasyon.",

  "areas.detail.available": "Mga available na lokasyon",

  "branches.mgmt.devices": "Mga POS device",

  "branches.mgmt.devicesActive": "{count} aktibo",

  "branches.mgmt.emptyDetail": "Add a retail branch or warehouse to manage locations and staff access.",

  "branches.mgmt.emptyTitle": "No locations",

  "branches.mgmt.filter.active": "Aktibo",

  "branches.mgmt.filter.all": "All",

  "branches.mgmt.filter.archived": "Naka-archive",

  "branches.mgmt.filter.suspended": "Nasuspinde",

  "branches.mgmt.filterLabel": "Branch filters",

  "branches.mgmt.lede": "Manage retail branches and warehouses for your business.",

  "branches.mgmt.loadError": "Hindi ma-load ang mga branch.",

  "branches.mgmt.more": "Higit pa",

  "branches.mgmt.off": "Naka-off",

  "branches.mgmt.on": "Naka-on",

  "branches.mgmt.open": "Buksan ang branch",

  "branches.mgmt.viewQr": "Tingnan ang QR",

  "branches.mgmt.pickup": "Pickup",

  "branches.mgmt.primary": "Pangunahin",

  "branches.mgmt.secondary": "Pangalawa",

  "branches.mgmt.staffAccess": "Access ng staff",

  "branches.mgmt.status.active": "Aktibo",

  "branches.mgmt.status.archived": "Naka-archive",

  "branches.mgmt.status.suspended": "Nasuspinde",

  "branches.mgmt.title": "Branches & Warehouses",

  "branches.staff.add": "Magdagdag ng staff",

  "branches.staff.addFailed": "Hindi maidagdag ang access ng staff.",

  "branches.staff.assigned": "Naka-assign na staff",

  "branches.staff.atLeastOne": "Kailangan ng kahit isang branch",

  "branches.staff.automaticAccess": "May access ang Organization Owner at Administrator sa lahat ng aktibong branch nang awtomatiko.",

  "branches.staff.empty": "Walang naka-assign na staff",

  "branches.staff.lastAssignment": "Mag-assign muna ng ibang branch bago alisin ang access",

  "branches.staff.lede": "Kontrolin kung sinong staff ang makakapagtrabaho sa branch na ito.",

  "branches.staff.noAccess": "Walang access sa branch na ito",

  "branches.staff.remove": "Alisin ang access",

  "branches.staff.removeFailed": "Hindi maalis ang access ng staff.",

  "branches.staff.search": "Maghanap ng staff",

  "org.more.branches": "Mga branch",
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
  "inventory.openRequestStock": "Humingi ng stock",
  "inventory.openIncomingStockRequests": "Mga papasok na stock request",
  "inventory.openStockRequests": "Mga stock request",
  "stockRequest.title": "Humingi ng stock",
  "stockRequest.lede": "Humingi ng stock mula sa supply warehouse.",
  "stockRequest.listTitle": "Mga stock request",
  "stockRequest.listLede": "Papasok at papalabas na internal stock request.",
  "stockRequest.listLedeRetail": "Mga request na ipinadala ng branch mo sa supply warehouse.",
  "stockRequest.listLedeWarehouse": "Mga papasok na request mula sa retail branch.",
  "stockRequest.detailTitle": "Stock request",
  "stockRequest.summaryTitle": "Request summary",
  "stockRequest.needBranch": "Pumili muna ng location workspace.",
  "stockRequest.denied": "Wala kang inventory permission para humingi ng stock.",
  "stockRequest.loading": "Naglo-load ng stock request...",
  "stockRequest.loadError": "Hindi ma-load ang stock request.",
  "stockRequest.noSource": "Walang naka-configure na supply warehouse para sa location na ito.",
  "stockRequest.noSourceDetail": "Humingi sa admin na ikonekta ang warehouse sa Supply routes, o gumamit ng purchasing kung may access ka.",
  "stockRequest.createPo": "Gumawa ng purchase order",
  "stockRequest.receiveStock": "Tumanggap ng stock",
  "stockRequest.forLocation": "Para sa",
  "stockRequest.supplyFrom": "Kunan mula sa",
  "stockRequest.preferred": "preferred",
  "stockRequest.availableHere": "Available dito",
  "stockRequest.notes": "Notes (opsyonal)",
  "stockRequest.submit": "Isumite ang request",
  "stockRequest.submitError": "Hindi maisumite ang stock request.",
  "stockRequest.direction": "Direksyon",
  "stockRequest.incoming": "Papasok",
  "stockRequest.outgoing": "Papalabas",
  "stockRequest.empty": "Walang stock request",
  "stockRequest.emptyDetail": "Lalabas dito ang mga bagong request.",
  "stockRequest.emptyProducts": "Walang tumugmang produkto",
  "stockRequest.emptyProductsDetail": "Subukan ang ibang search o stock filter.",
  "stockRequest.items": "item",
  "stockRequest.requested": "Hiniling",
  "stockRequest.approved": "Naaprubahan",
  "stockRequest.goodReceived": "Good received",
  "stockRequest.approvedQty": "Naaprubahang dami",
  "stockRequest.fulfilled": "Natupad",
  "stockRequest.received": "Natanggap",
  "stockRequest.stillInTransit": "Nasa transit pa",
  "stockRequest.remainingToDispatch": "Remaining to dispatch (Committed)",
  "stockRequest.needsFulfillmentSummary": "Committed remaining: {qty}",
  "stockRequest.committedRemaining": "Committed remaining: {qty}",
  "stockRequest.colRemainingToDispatchCommitted": "Remaining to dispatch (Committed)",
  "stockRequest.unit": "Yunit",
  "stockRequest.openTransferBlocksDispatch":
    "{qty} units ang outstanding pa sa Transfer {transfer}. Tanggapin o isara muna ang transfer bago magpadala ng kapalit.",
  "stockRequest.waitingForDestination":
    "Naghihintay sa destination branch. {qty} units ang nasa transit pa sa Transfer {transfer}.",
  "stockRequest.viewOpenTransfer": "Tingnan ang transfer",
  "stockRequest.reviewPrepareTransfer": "Suriin at ihanda ang transfer",
  "stockRequest.continueTransferPreparation": "Ipagpatuloy ang paghahanda ng transfer",
  "stockRequest.fulfillRemaining": "Tuparin ang natitirang {qty}",
  "stockRequest.readyToReceive": "Handa nang tumanggap",
  "stockRequest.linkedTransfer.sent": "Ipinadala",
  "stockRequest.linkedTransfer.prepared": "Naihanda",
  "stockRequest.linkedTransfer.received": "Natanggap",
  "stockRequest.linkedTransfer.closed": "Isinara",
  "stockRequest.linkedTransfer.outstanding": "Outstanding",
  "stockRequest.inProgress": "Kasalukuyan",
  "stockRequest.fulfillQty": "Dami na itutupad",
  "stockRequest.linkedTransfers": "Naka-link na transfer",
  "stockRequest.createTransfer": "Gumawa ng transfer",
  "stockRequest.reject": "Tanggihan ang request",
  "stockRequest.decline": "Tanggihan",
  "stockRequest.declineConfirmTitle": "Decline stock request",
  "stockRequest.declineConfirmDetail": "Tell the requesting branch why this request cannot be fulfilled.",
  "stockRequest.declining": "Declining…",
  "stockRequest.rejectReason": "Dahilan ng pagtanggi (kailangan)",
  "stockRequest.rejectReasonPlaceholder": "Enter decline reason",
  "stockRequest.rejectDefault": "Tinanggihan",
  "stockRequest.declineReasonRequired": "Maglagay ng dahilan bago tanggihan.",
  "stockRequest.cancel": "Kanselahin ang request",
  "stockRequest.editRequest": "I-edit ang request",
  "stockRequest.requestStock": "Humingi ng stock",
  "stockRequest.tabs": "Mga filter ng stock request",
  "stockRequest.tab.submitted": "Naisumite",
  "stockRequest.tab.inProgress": "Kasalukuyan",
  "stockRequest.tab.inTransit": "Papunta",
  "stockRequest.tab.completed": "Tapos na",
  "stockRequest.tab.all": "Lahat",
  "stockRequest.tab.incoming": "Papasok",
  "stockRequest.tab.preparing": "Inihahanda",
  "stockRequest.tab.dispatched": "Naipadala",
  "stockRequest.tab.history": "Kasaysayan",
  "stockRequest.search": "Maghanap ng produkto",
  "stockRequest.filterLabel": "Stock filter",
  "stockRequest.filter.all": "Lahat",
  "stockRequest.filter.lowStock": "Kulang ang stock",
  "stockRequest.filter.outOfStock": "Walang stock",
  "stockRequest.col.product": "Produkto",
  "stockRequest.col.branchStock": "Stock sa branch",
  "stockRequest.col.warehouseAvailable": "Available sa warehouse",
  "stockRequest.col.requestQty": "Dami ng request",
  "stockRequest.approve": "Aprubahan",
  "stockRequest.approveAndPrepare": "Aprubahan at ihanda",
  "stockRequest.approvedButPrepareFailed":
    "Naaprubahan ang request, pero hindi maihanda ang transfer. Maaari mong ihanda ulit.",
  "stockRequest.startPreparing": "Simulan ang paghahanda",
  "stockRequest.dispatchStock": "Ipadala ang stock",
  "stockRequest.receiveLinked": "Tumanggap ng stock",
  "stockRequest.timelineTitle": "Request timeline",
  "stockRequest.colNumber": "Request number",
  "stockRequest.activity": "Aktibidad",
  "stockRequest.activity.requested": "Hiniling",
  "stockRequest.activity.approved": "Naaprubahan",
  "stockRequest.activity.preparing": "Nagsimula ang paghahanda",
  "stockRequest.activity.dispatched": "Naipadala",
  "stockRequest.activity.rejected": "Tinanggihan",
  "stockRequest.activity.cancelled": "Kinansela",
  "stockRequest.activity.empty": "Wala pang aktibidad.",
  "stockRequest.activity.loadError": "Hindi ma-load ang aktibidad.",
  "stockRequest.activity.transferPrepared": "Inihanda ang transfer",
  "stockRequest.activity.transferDispatched": "Naipadala ang transfer",
  "stockRequest.activity.transferReceipt": "Receipt ng transfer",
  "stockRequest.activity.transferReceiptDetail": "Receipt wave {sequence}",
  "stockRequest.activity.transferCompleted": "Natapos ang transfer",
  "stockRequest.activity.transferRemainderClosed": "Isinara ang natitirang transfer",
  "stockRequest.activity.transferCancelled": "Kinansela ang transfer",
  "stockRequest.activity.requestFulfilled": "Natupad ang request",
  "stockRequest.activity.transferRefDetail": "Transfer {transfer}",
  "stockRequest.actionError": "Hindi ma-update ang stock request na ito.",
  "stockRequest.status.pending": "Nakabinbin",
  "stockRequest.status.approved": "Naaprubahan",
  "stockRequest.status.preparing": "Inihahanda",
  "stockRequest.status.inTransit": "Papunta",
  "stockRequest.status.fulfilled": "Natupad",
  "stockRequest.status.partiallyFulfilled": "Bahagyang natupad",
  "stockRequest.status.rejected": "Tinanggihan",
  "stockRequest.status.cancelled": "Kinansela",
  "retailWarehouse.title": "Warehouse",
  "retailWarehouse.lede": "Humingi ng stock mula sa supply warehouse at subaybayan ang mga delivery.",
  "retailWarehouse.loading": "Naglo-load ang warehouse?",
  "retailWarehouse.loadError": "Hindi ma-load ang warehouse workspace.",
  "retailWarehouse.navLabel": "Mga seksyon ng warehouse",
  "retailWarehouse.nav.overview": "Pangkalahatan",
  "retailWarehouse.nav.requestStock": "Humiling ng stock",
  "retailWarehouse.nav.myRequests": "Mga hiling ko",
  "retailWarehouse.nav.incoming": "Papasok na stock",
  "retailWarehouse.nav.history": "Kasaysayan",
  "retailWarehouse.thisBranch": "ang branch na ito",
  "retailWarehouse.supplyCard.eyebrow": "Restock / Supply warehouse",
  "retailWarehouse.supplyCard.preferred": "Preferred",
  "retailWarehouse.supplyCard.connected": "Konektado",
  "retailWarehouse.supplyCard.requestStock": "Humiling ng stock",
  "retailWarehouse.needsAttention": "Kailangan ng pansin",
  "retailWarehouse.metric.submitted": "Naisumite",
  "retailWarehouse.metric.inProgress": "Isinasagawa",
  "retailWarehouse.metric.inTransit": "Nasa biyahe",
  "retailWarehouse.recentRequests": "Kamakailang hiling",
  "retailWarehouse.viewAll": "Tingnan lahat",
  "retailWarehouse.recentEmpty": "Walang kamakailang hiling",
  "retailWarehouse.recentEmptyDetail": "Lalabas dito ang mga naisumiteng stock request.",
  "retailWarehouse.request.supplyFrom": "Mula sa {name}",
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

  "retailWarehouse.request.basket": "Basket ng hiling",
  "retailWarehouse.request.cartLabel": "Hiling",
  "retailWarehouse.request.cartEmptyDetail": "I-tap ang produkto para idagdag sa hiling na ito.",
  "retailWarehouse.request.addNote": "+ Magdagdag ng tala",
  "retailWarehouse.request.weightAdd": "Idagdag sa hiling",
  "retailWarehouse.request.maximumAvailable": "Maximum available: {qty} {uom}",
  "retailWarehouse.request.onlyAvailable": "Only {qty} {uom} is available.",
  "retailWarehouse.request.onlyAvailableAtWarehouse":
    "Only {qty} {uom} is currently available at {warehouse}.",
  "retailWarehouse.request.warehouseAvailableHint": "Warehouse available: {qty} {uom}",
  "retailWarehouse.request.remainingCompact": "Natitira: {qty} {uom}",
  "retailWarehouse.request.remainingTooltip": "Available pagkatapos ng napiling request.",

  "retailWarehouse.request.fixAvailabilityBeforeSubmit":
    "Nagbago ang warehouse stock. Ayusin ang dami bago mag-submit.",
  "retailWarehouse.request.revalidateFailed": "Hindi ma-refresh ang warehouse availability. Subukan ulit.",
  "retailWarehouse.request.supplyWarehouse": "ang supply warehouse",
  "retailWarehouse.request.cardBranch": "Sangay",
  "retailWarehouse.request.cardWarehouse": "Bodega",
  "retailWarehouse.request.cardCost": "Gastos",
  "retailWarehouse.request.basketSummary": "{count} produkto",
  "retailWarehouse.request.basketEmpty": "Walang laman ang basket",
  "retailWarehouse.request.basketEmptyDetail": "Magdagdag ng produkto mula sa katalogo para gumawa ng hiling.",
  "retailWarehouse.request.add": "Idagdag",
  "retailWarehouse.request.added": "Naidagdag",
  "retailWarehouse.request.remove": "Alisin",
  "retailWarehouse.request.lineNotes": "Tala sa linya (opsyonal)",
  "retailWarehouse.request.category": "Kategorya",
  "retailWarehouse.request.categoryAll": "Lahat ng kategorya",
  "retailWarehouse.request.prev": "Nakaraan",
  "retailWarehouse.request.next": "Susunod",
  "retailWarehouse.request.viewRequest": "Tingnan ang hiling ({count})",
  "retailWarehouse.request.submitted": "Naisumite ang stock request.",
  "retailWarehouse.request.increase": "Dagdagan ang dami",
  "retailWarehouse.request.decrease": "Bawasan ang dami",
  "retailWarehouse.request.productsCount": "{count} produkto",
  "retailWarehouse.request.estimatedCost": "Tinatayang gastos",
  "retailWarehouse.request.estimatedWarehouseCost": "Tinatayang gastos sa warehouse",
  "retailWarehouse.request.potentialRetail": "Posibleng retail",
  "retailWarehouse.request.potentialGross": "Posibleng kita",
  "retailWarehouse.request.warehouseCost": "Gastos sa warehouse {amount}/{uom}",
  "retailWarehouse.request.branchPrice": "Presyo sa branch {amount}/{uom}",
  "retailWarehouse.request.warehouseOutOfStock": "Walang stock sa warehouse",
  "retailWarehouse.request.costPerUom": "{amount}/{uom}",
  "retailWarehouse.request.retailPerUom": "Retail {amount}/{uom}",
  "retailWarehouse.request.lineEstimatedCost": "Tinatayang gastos",
  "retailWarehouse.request.linePotentialRetail": "Posibleng retail",
  "retailWarehouse.incoming.receiveHint": "Buksan para tumanggap ng stock",
  "retailWarehouse.history.search": "Hanapin ang request number",
  "warehouse.toast.noWarehouse.title": "Wala pang warehouse",
  "warehouse.toast.noWarehouse.description": "Magdagdag muna ng warehouse branch bago humiling ng stock.",
  "warehouse.toast.noWarehouse.askAdmin": "Humingi sa organization admin na magdagdag ng warehouse branch.",
  "warehouse.toast.noWarehouse.action": "I-manage ang mga branch",
  "warehouse.toast.noAssignment.title": "Walang naka-assign na warehouse",
  "warehouse.toast.noAssignment.description":
    "Walang supply warehouse route ang {branch}. I-configure ang supply routes para ikonekta ang warehouse.",
  "warehouse.toast.noAssignment.askManager":
    "Walang supply warehouse ang {branch}. Humingi sa manager na i-configure ang supply routes.",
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

  "catalog.cancel": "Kanselahin",
  "catalog.category.creating": "GumagawaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦",
  "catalog.category.deactivateConfirm": "I-deactivate ang kategoryang ito? Mananatili ito sa historical products pero hindi maaaring i-assign sa bagong products.",
  "catalog.categoryCreateFailed": "Hindi magawa ang kategorya.",
  "catalog.categoryDeactivateFailed": "Hindi ma-deactivate ang kategorya.",
  "catalog.categoryReactivateFailed": "Hindi ma-reactivate ang kategorya.",
  "catalog.categoryUpdateFailed": "Hindi ma-update ang kategorya.",
  "catalog.createCategory": "Gumawa ng kategorya",
  "catalog.editCategory": "I-edit ang kategorya",
  "catalog.validation.categoryNameRequired": "Kailangan ang pangalan ng kategorya.",
  "production.recipes.estimatedCostPartialManual": "Estimated cost incomplete. Selling price must be entered manually.",
  "production.recipes.estimatedGrossProfit": "Estimated gross profit",
  "production.recipes.estimatedGrossProfitValue": "{amount} / {uom}",
  "production.recipes.estimatedUnitCostLabel": "Cost / {uom}",
  "production.recipes.laborOverheadNotIncluded": "Labor and overhead are not included.",
  "production.recipes.lowMarginWarning": "Low estimated gross margin.",
  "production.recipes.sellingBelowCostDetail": "Cost: {cost} Ãƒâ€šÃ‚Â· Selling price: {price} Ãƒâ€šÃ‚Â· Estimated loss: {loss} / {uom}",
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
  "customers.business.actionRequired": "Action required ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â {name} wants to connect.",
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
  "returns.connectedPo.sectionTitle": "Mga return sa supplier",
  "returns.connectedPo.returnItems": "Ibalik ang mga item sa supplier",
  "returns.connectedPo.requestTitle": "Ibalik sa supplier",
  "returns.connectedPo.requestLede": "Piliin ang mga natanggap na item na ibabalik mo.",
  "returns.connectedPo.returnableQty": "Maaaring ibalik",
  "returns.connectedPo.receivedQty": "Natanggap",
  "returns.connectedPo.alreadyReturned": "Naibalik na",
  "returns.connectedPo.noReturnableLines": "Walang natanggap na item na maaaring ibalik.",
  "returns.connectedPo.blocked": "Hindi pa maaaring ibalik ang purchase order na ito.",
  "returns.connectedPo.submitRequest": "Ipadala ang return request",
  "returns.connectedPo.requestSent": "Naipadala na sa supplier ang return request.",
  "returns.connectedPo.sellerInboxTitle": "Mga papasok na return ng buyer",
  "returns.connectedPo.sellerInboxEmpty": "Walang naghihintay na return ng buyer.",
  "returns.connectedPo.process": "Iproseso",
  "returns.connectedPo.markReceived": "Kumpirmahin ang pagtanggap ng goods",
  "returns.connectedPo.awaitingSellerReceipt": "Hinihintay tanggapin ng supplier",
  "returns.connectedPo.statusReturnsPending": "May nakabinbing return",
  "returns.connectedPo.statusReturnsProcessed": "Naprosesong return",
  "returns.connectedPo.summaryTitle": "Buod ng return",
  "returns.connectedPo.poNumber": "PO number",
  "returns.connectedPo.returnValue": "Halaga ng return",
  "returns.connectedPo.refundDue": "Refund na babayaran",
  "returns.connectedPo.recordRefund": "Itala ang refund",
  "returns.connectedPo.inspect": "Inspeksyunin",
  "returns.connectedPo.colProduct": "Produkto",
  "returns.connectedPo.colInspection": "Inspeksyon",
  "returns.connectedPo.colActions": "Mga aksyon",
  "returns.connectedPo.reviewAndFinalize": "Suriin at tapusin",
  "returns.connectedPo.loadError": "Hindi ma-load ang supplier return.",
  "returns.connectedPo.processTitle": "Iproseso ang return ng buyer",
  "returns.connectedPo.refundAmountInvalid": "Maglagay ng refund na mas malaki sa zero.",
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
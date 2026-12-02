import { en } from "./en";



export const iloPH: Record<keyof typeof en, string> = {
  ...en,
  "accessDenied.antiforgery": "Saan a ma-verify daytoy nga aksion. I-reload ti page ken padasen manen.",

  "accessDenied.antiforgeryTitle": "Napaay ti security check",

  "accessDenied.branchNotAccessible": "Saan a accessible nga Active branch dayta para iti daytoy a account.",

  "accessDenied.openShiftBlocksBranchSwitch":

    "Iserran wenno kanselaen nga umuna ti bukas a cashier shift sakbay agbalbaliw iti sabali a branch.",
  "accessDenied.openShiftTitle": "Open cashier shift",
  "accessDenied.openShiftGoToShifts": "Go to shifts",

  "accessDenied.branchTitle": "Saan a available ti branch",

  "accessDenied.detail": "Awan ti access mo iti Pinoy Business POS para iti daytoy a business.",

  "accessDenied.generic": "Saan a malukatan daytoy a workspace. Padasen manen wenno sumrek manen.",

  "accessDenied.profileRequired": "Masapul ti Organization account profile para iti organization workspace.",

  "accessDenied.serviceTitle": "Temporaryo a saan a available",

  "accessDenied.serviceUnavailable": "Saan a malpas ti Pinoy Business POS a mangilukat iti daytoy a workspace. Padasen manen iti bassit a tiempo.",

  "accessDenied.sessionExpired": "Nag-expire ti session mo. Pangngaasi ta sumrekka manen.",

  "accessDenied.sessionTitle": "Nag-expire ti session",

  "accessDenied.staffOrgLock": "Naka-lock daytoy a staff account iti home organization na. Sumrek iti sabali a account tapno usaren ti sabali a organization.",

  "accessDenied.title": "Naiparit ti access iti product",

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

  "accountClass.deniedDetail": "Sumrek babaen ti husto a Personal wenno Organization staff account. Ti person-link ket saan a makibinning iti session wenno permiso.",

  "accountClass.deniedLede": "Daytoy a screen ket para iti sabali a klase ti account.",

  "accountClass.deniedTitle": "Saan a maipalubos ti kita ti account",

  "accountClass.switchingLabel": "Switching account?",

  "app.name": "Pinoy Business POS",

  "app.skipToContent": "Labsan iti linaon",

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

  "auth.continueWithFacebook": "Agsubok babaen ti Facebook",

  "auth.continueWithGoogle": "Agsubok babaen ti Google",

  "auth.googleSignInFailed": "Saan nalpas ti Google sign-in. Padasen manen.",

  "auth.continueWithPin": "Usaren ti Offline PIN",

  "auth.facebook": "Facebook",

  "auth.forgotPassword": "Forgot Password",

  "auth.forgotPasswordAck": "If an account matches that login, reset instructions have been sent. Check your email.",

  "auth.forgotPasswordLede": "Enter your email or staff login. If an account exists, we will send reset instructions.",

  "auth.forgotPasswordOffline": "Masapul ti internet tapno ma-reset ti password.",

  "auth.forgotPasswordSubmit": "Send reset link",

  "auth.forgotPasswordSubmitting": "Sending?",

  "auth.forgotPasswordTitle": "Reset your password",

  "auth.google": "Google",

  "auth.hidePassword": "Hide password",

  "auth.mailpitHint": "Local Validation: open Mailpit to read the message.",

  "auth.mailpitOpen": "Open Mailpit",

  "auth.offlineBannerDetail": "Online sign-in is unavailable until you reconnect.",

  "auth.offlineBannerTitle": "You are offline",

  "auth.offlineGrantExpired": "Nagpaso ti offline authorization. Ag-connectka iti internet ken ag-sign in manen.",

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

  "auth.socialHelperOffline": "Saan a magun-od dagiti online a provider bayat nga offline.",

  "auth.socialHelperOnline": "Usarem ti Facebook, Google, wenno offline PIN no nakasagana daytoy a device.",

  "auth.tabSignIn": "Sign In",

  "auth.tabSignUp": "Sign Up",

  "auth.tabsLabel": "Authentication tabs",

  "auth.usernameHintHide": "Ilemmeng ti tulong iti sign-in username",

  "auth.usernameHintShow": "Ipakita ti tulong iti sign-in username",

  "branches.additionalPerKm": "Nayon a bayad kada km",

  "branches.addressLine1": "Address line 1",

  "branches.addressLine2": "Address line 2",

  "branches.addressTitle": "Address",

  "branches.backList": "Back to Branches & Warehouses",

  "branches.backOrg": "Agsubli iti organisasion",

  "branches.baseFee": "Base a bayad ti delivery",

  "branches.cancel": "Ikansela",

  "branches.channel.delivery": "Panagipatulod",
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

  "branches.channel.ordering": "Online a panag-order",

  "branches.channel.pickup": "Panagala",

  "branches.city": "Siudad",

  "branches.configure": "I-configure",

  "branches.contactPhone": "Contact phone",

  "branches.coordsPairRequired": "Isurat ti latitude ken longitude, wenno dalusan ti dua.",

  "branches.countryCode": "Country code",

  "branches.day.friday": "Biernes",

  "branches.day.monday": "Lunes",

  "branches.day.saturday": "Sabado",

  "branches.day.sunday": "Domingo",

  "branches.day.thursday": "Huebes",

  "branches.day.tuesday": "Martes",

  "branches.day.wednesday": "Mierkoles",

  "branches.deliveryAreas.add": "Agnayon iti area",

  "branches.deliveryAreas.addFailed": "Saan a mabalin a mainayon ti delivery area.",

  "branches.deliveryAreas.added": "Nainayon ti delivery area.",

  "branches.deliveryAreas.city": "Siudad / munisipyo",

  "branches.deliveryAreas.cityRequired": "Masapul ti siudad wenno munisipyo.",

  "branches.deliveryAreas.region": "Rehion",

  "branches.deliveryAreas.regionSelect": "Rehion",

  "branches.deliveryAreas.regionPlaceholder": "Agpilika ti rehion",

  "branches.deliveryAreas.regionSearchPlaceholder": "Biruken ti rehionÃ¢â¬Â¦",

  "branches.deliveryAreas.regionSelected": "Napili a rehion",

  "branches.deliveryAreas.changeRegion": "Sukatan",

  "branches.deliveryAreas.noRegionMatch": "Awan ti agpada a rehion",

  "branches.deliveryAreas.regionsLoading": "Agload kadagiti rehionÃ¢â¬Â¦",

  "branches.deliveryAreas.regionsFailed": "Saan a ma-load dagiti rehion.",

  "branches.deliveryAreas.pickRegionFirst": "Agpilika nga umuna ti rehion tapno makapili kadagiti siudad.",

  "branches.deliveryAreas.citiesInRegion": "Dagiti siudad ken munisipyo",

  "branches.deliveryAreas.citySelect": "Siudad / munisipyo",

  "branches.deliveryAreas.cityPlaceholder": "Agpilika ti siudad wenno munisipyo",

  "branches.deliveryAreas.citiesLoading": "Agload kadagiti siudadÃ¢â¬Â¦",

  "branches.deliveryAreas.citiesFailed": "Saan a ma-load dagiti siudad.",

  "branches.deliveryAreas.noCitiesInRegion": "Awan ti siudad iti daytoy a rehion.",

  "branches.deliveryAreas.remove": "Ikkaten ti delivery area",

  "branches.deliveryAreas.removeFailed": "Saan a mabalin a maikkat ti delivery area.",

  "branches.deliveryAreas.removed": "Naikkat ti delivery area.",

  "branches.deliveryAreasEmpty": "Awan pay delivery areas.",

  "branches.deliveryAreasLede": "Agpilika ti rehion, kalpasanna pilien dagiti siudad wenno munisipyo a pagdeliveran ti branch.",

  "branches.deliveryAreasTitle": "Dagiti delivery area",

  "branches.deliveryAreas.country": "Pagilian",

  "branches.deliveryAreas.philippines": "Filipinas (PH)",

  "branches.deliveryAreas.search": "Biruken ti siudad wenno munisipyo",

  "branches.deliveryAreas.searchPlaceholder": "Biruken???",

  "branches.deliveryAreas.typeToSearch": "I-type ti siudad wenno munisipyo",

  "branches.deliveryAreas.searching": "Agbirbiruk???",

  "branches.deliveryAreas.noMatch": "Awan agpadpada a siudad wenno munisipyo",

  "branches.deliveryAreas.searchFailed": "Saan a mabalin a biruken dagiti localities.",

  "branches.deliveryAreas.cityType": "Siudad",

  "branches.deliveryAreas.municipality": "Munisipyo",

  "branches.deliveryAreas.alreadyAdded": "Nainayonen",

  "branches.deliveryAreas.selectedTitle": "Dagiti napili a delivery area",

  "branches.deliveryAreas.needsVerification": "Masapul a ma-verify",

  "branches.deliveryAreas.verified": "Verified",

  "branches.deliveryAreas.replace": "Sukatan",

  "branches.deliveryAreas.replaceHint": "Agpilika ti rehion, kalpasanna pilien ti opisial a siudad wenno munisipyo tapno sukatan ti di pay na-verify nga area.",

  "branches.deliveryDisabled": "Delivery: Naka-disable",

  "branches.deliveryEnabled": "Delivery: Naka-enable",

  "branches.deliveryNotReady": "Delivery: Saan pay a nakasagana",

  "branches.deliveryPolicyTitle": "Polisia ti delivery",

  "branches.denied": "Organization owners ken administrators laeng ti makapangidaulo iti branch fulfillment.",

  "branches.detailsTitle": "Detalie ti branch",

  "branches.disableDelivery": "I-disable ti delivery",

  "branches.editLede": "Lokasion ti fulfillment, oras ti operasion, ken readiness ti pickup/delivery.",

  "branches.editTitle": "Branch settings",

  "branches.emptyDetail": "Agaramid nga umuna iti branch idiay Platform sakbay a ma-configure ti fulfillment ditoy.",

  "branches.emptyTitle": "Awan ti branch",

  "branches.enableDelivery": "I-enable ti delivery",

  "branches.enableOrdering": "I-enable ti online orders",

  "branches.enablePickup": "I-enable ti pickup",


  "branches.freeThreshold": "Threshold para iti libre a delivery",

  "branches.fulfillmentFailed": "Saan a ma-update ti fulfillment settings.",

  "branches.fulfillmentTitle": "Pickup ken delivery",

  "branches.gps.denied": "Naituki ti permiso iti lokasion.",

  "branches.gps.timeout": "Nag-timeout ti request iti lokasion.",

  "branches.gps.unavailable": "Saan a maala ti agdama a lokasion.",

  "branches.gps.unsupported": "Daytoy a browser ket saan a mangsuporta iti lokasion.",

  "branches.gpsAssist": "Usaren ti agdama a lokasion",

  "branches.gpsWorking": "Agala iti lokasion?",

  "branches.hours24": "Silulukat iti 24 nga oras",

  "branches.hoursClosed": "Nakaserra",

  "branches.hoursConfigured": "Naka-configure ti oras.",

  "branches.hoursEnd": "Agserra",

  "branches.hoursNotConfigured": "Saan pay a naka-configure ti oras.",

  "branches.hoursOpen": "Silulukat",

  "branches.hoursStart": "Agalukat",

  "branches.hoursSameAllDaysTitle": "Same hours for every day",

  "branches.hoursSameAllDaysLede":
    "Set opens and closes once, then apply to all days Ã¢â¬â or mark every day open 24 hours.",

  "branches.hoursApplyAll": "Apply to all days",

  "branches.hoursApplyFromDay": "Apply to all days",

  "branches.hoursAllDayEveryDay": "Open 24 hours every day",

  "branches.hoursClosedEveryDay": "Closed every day",

  "branches.mapUnavailable": "Saan a magun-od ti mapa ita. Usaren ti agdama a lokasion wenno agikabil iti coordinates a manual.",

  "branches.mapChooseOnMap": "Pilien iti mapa",

  "branches.mapChangeOnMap": "Sukatan iti mapa",

  "branches.mapSelectedLocation": "Napili a lokasion",

  "branches.mapNoSelection": "Awan pay ti napili a lokasion.",

  "branches.mapAdvancedCoordinates": "Advanced a coordinates",

  "branches.mapPickerTitle": "Pilien ti lokasion ti branch",

  "branches.mapPickerHint": "I-tap ti mapa wenno i-drag ti pin tapno maisaad ti lokasion ti branch.",

  "branches.mapUseThisLocation": "Usaren daytoy a lokasion",

  "branches.saveDetails": "I-save ti detalye",

  "branches.saveHours": "I-save ti oras",

  "branches.saveLocation": "I-save ti lokasion",

  "branches.savePolicy": "I-save ti polisiya",

  "branches.savedDetails": "Na-save ti detalye ti branch.",

  "branches.savedHours": "Na-save ti operating hours.",

  "branches.savedLocation": "Na-save ti lokasion.",

  "branches.savedPolicy": "Na-save ti delivery policy.",

  "branches.hoursTitle": "Oras ti operasion",

  "branches.includedKm": "Included a distansia (km)",

  "branches.invalidLatitude": "Ti latitude ket nasken a nagbaetan ti -90 ken 90 (WGS84).",

  "branches.invalidLongitude": "Ti longitude ket nasken a nagbaetan ti -180 ken 180 (WGS84).",

  "branches.latitude": "Latitude",

  "branches.listLede": "I-set ti address, map coordinates, oras, ken pickup wenno delivery para iti tunggal branch.",

  "branches.listTitle": "Branch fulfillment",
  "branches.offerDeliveryTitle": "Organization Delivery",
  "branches.offerDeliveryLede": "Offer Delivery to buyers organization-wide. Branch delivery setup is preserved when this is off.",
  "branches.offerDelivery": "Offer Delivery",
  "branches.offerDeliveryOnHint": "Allow connected business customers to choose Delivery from delivery-ready branches.",
  "branches.offerDeliveryOffHint": "Delivery is paused for connected buyers. Branch delivery setup is preserved.",
  "branches.offerDeliveryFailed": "Could not update Offer Delivery.",

  "branches.loadError": "Saan a ma-load dagiti branch.",

  "branches.longitude": "Longitude",

  "branches.mapFallback": "Saan a magun-od ti mapa ita. Usaren ti agdama a lokasion wenno agikabil iti coordinates a manual.",

  "branches.mapHint": "Ikaso ti eksakto a lokasion a paggapuan ti delivery.",

  "branches.mapProviderReady": "Naka-configure ti map provider iti daytoy a build.",

  "branches.mapTitle": "Lokasion ti delivery",

  "branches.maximumKm": "Maximum a distansia ti delivery (km)",

  "branches.minimumOrder": "Minimum nga order",

  "branches.missing.branchActive": "Aktibo a branch",

  "branches.missing.branchAddress": "Kompleto nga address ti branch",

  "branches.missing.deliveryArea": "Delivery service area",

  "branches.missing.deliveryEntitlement": "Entitlement iti delivery",

  "branches.missing.deliveryPolicy": "Polisia ti delivery",

  "branches.missing.mapLocation": "Coordinates iti mapa",

  "branches.missing.orderingEntitlement": "Entitlement iti customer ordering",

  "branches.missing.storeContact": "Contact phone ti tindaan",

  "branches.missing.storeHours": "Oras ti tindaan",

  "branches.missing.timezone": "Time zone",

  "branches.missing.unknown": "Nayon a requirement",

  "branches.missingNone": "Nakompletoen dagiti kasapulan ti setup.",

  "branches.configuredButMethodsOff":
    "Configuration complete. Enable Pickup or Delivery to activate PO fulfillment.",

  "branches.missingTitle": "Missing a configuration",

  "branches.name": "Nagan",

  "branches.type": "Kita ti branch",

  "branches.type.retail": "Retail (ilako)",

  "branches.type.warehouse": "Bodega",

  "branches.type.retailHelp": "Lugar ti panaglako ken imbentario.",

  "branches.type.warehouseHelp": "Imbentario, panaggalot, ken transfer laeng - awan retail sales.",

  "branches.type.warehouseLocked": "Warehouse branches require Pro or Pro+. Upgrade your plan to enable this option.",

  "branches.nameRequired": "Masapul ti nagan ti branch.",

  "branches.notFound": "Saan a nabirukan dayta a branch iti daytoy nga organisasion.",

  "branches.openGoogleMaps": "Lukatan idiay Google Maps",

  "branches.openOsm": "Lukatan idiay OpenStreetMap",

  "branches.orderingDisabled": "Online orders: Naka-disable",

  "branches.orderingEnabled": "Online orders: Naka-enable",

  "branches.orderingNotReady": "Online orders: Saan pay a nakasagana",

  "branches.orderingPaused": "Online orders: Naka-pause",

  "branches.pauseOrders": "I-pause ti online orders",

  "branches.pickupDisabled": "Pickup: Naka-disable",

  "branches.pickupEnabled": "Pickup: Naka-enable",

  "branches.pickupNotReady": "Pickup: Saan pay a nakasagana",

  "branches.postalCode": "Postal code",

  "branches.progress.of": "{complete} iti {total} kompleto",

  "branches.readinessTitle": "Readiness ti fulfillment",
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


  "branches.reason.branchAddressIncomplete": "Saan a kompleto ti address ti branch",

  "branches.reason.branchInactive": "Saan nga aktibo ti branch",

  "branches.reason.customerOrderingDisabled": "Naka-disable ti customer ordering",

  "branches.reason.deliveryAreaMissing": "Awan ti delivery service area",

  "branches.reason.deliveryDisabled": "Naka-disable ti delivery",

  "branches.reason.deliveryEntitlementMissing": "Awan ti delivery entitlement",

  "branches.reason.deliveryPolicyIncomplete": "Saan a kompleto ti polisia ti delivery",

  "branches.reason.deliveryPolicyMissing": "Awan ti polisia ti delivery",

  "branches.reason.mapLocationMissing": "Awan ti lokasion iti mapa",

  "branches.reason.onlineOrdersPaused": "Naka-pause ti online orders",

  "branches.reason.orderingEntitlementMissing": "Awan ti ordering entitlement",

  "branches.reason.pickupDisabled": "Naka-disable ti pickup",

  "branches.reason.storeClosed": "Nakaserra ti tindaan ita",

  "branches.reason.storeContactMissing": "Awan ti contact ti tindaan",

  "branches.reason.storeHoursInvalid": "Saan a valid ti oras ti tindaan",

  "branches.reason.storeHoursMissing": "Awan ti oras ti tindaan",

  "branches.reason.timezoneMissing": "Awan ti time zone",

  "branches.reason.unknown": "Nayon a rason ti readiness",

  "branches.region": "Rehion",

  "branches.resumeOrders": "Ituloy ti online orders",

  "branches.save": "I-save",

  "branches.saveActions": "Dagiti aksion ti panag-save",

  "branches.saveFailed": "Saan a ma-save ti branch settings.",

  "branches.saved": "Na-save ti branch fulfillment settings.",

  "branches.saving": "Ag-save?",

  "branches.setupGapsLede": "Kompletoen dagitoy iti baba, idulin, sa i-enable ti pickup wenno delivery.",

  "branches.setupGapsTitle": "Tapno makompleto ti panangisagana",

  "branches.setupTabsLabel": "Dagiti seksion ti branch setup",

  "branches.status.disabled": "Naisardeng",

  "branches.status.enabled": "Napagbalin",

  "branches.status.notReady": "Saan pay a nakasagana",

  "branches.status.paused": "Naisardeng a sagpaminsan",

  "branches.tab.areas": "Delivery areas",

  "branches.setup.title": "Setup ti branch",

  "branches.setup.description": "Sukisoken ti tunggal maysa a paset sakbay nga ag-live daytoy a branch.",

  "branches.setup.backToBranch": "Agsubli iti branch",

  "branches.setup.overall": "Sangkabassit a kahandaan",

  "branches.setup.overallStatus.NotStarted": "Saan pay a nangrugi",

  "branches.setup.overallStatus.NeedsAttention": "Masapul ti panangasikaso",

  "branches.setup.overallStatus.Ready": "Handaen",

  "branches.setup.section.Details": "Detalye ti branch",

  "branches.setup.section.Staff": "Access ti staff",

  "branches.setup.section.Products": "Dagiti produkto",

  "branches.setup.section.Pricing": "Presyo",

  "branches.setup.section.Inventory": "Umuna nga inventory",

  "branches.setup.section.Parties": "Dagiti customer ken supplier",

  "branches.setup.section.Fulfillment": "Fulfillment",

  "branches.setup.section.Device": "Dagiti device",

  "branches.setup.sectionStatus.Complete": "Nalpasen",

  "branches.setup.sectionStatus.NeedsAttention": "Masapul ti panangasikaso",

  "branches.setup.sectionStatus.Optional": "Opsional",

  "branches.setup.sectionStatus.NotApplicable": "Saan nga applicable",

  "branches.setup.openSection": "Lukatan",

  "branches.setup.markVisited": "Markaan a nabisita",

  "branches.setup.loadError": "Saan a ma-load ti kahandaan ti branch setup.",

  "branches.setup.workspaceBranchHint": "Sukatan ti workspace branch tapno agtugma iti daytoy a setup page para kadagiti operational actions.",

  "branches.tab.details": "Detalye ti branch",

  "branches.tab.hours": "Oras ti operasion",

  "branches.tab.location": "Lokasion ti delivery",

  "branches.tab.overview": "Overview",

  "branches.tab.policy": "Polisia ti delivery",

  "branches.timeZone": "Time zone",

  "branches.toggle.completeSetupFirst": "Kompletoen umuna ti setup",

  "branches.toggle.deliveryNotInPlan": "Awan ti delivery iti planmo",

  "cashHandling.add": "Idugang",

  "cashHandling.addDenomination": "Manginayon iti denomination",

  "cashHandling.addDenominationPlaceholder": "Amount",

  "cashHandling.closingTitle": "Closing shift",

  "cashHandling.denied": "Awan ti permiso a usbon ti cash handling settings.",

  "cashHandling.denominationsHelp": "Magamit iti cashiers daytoy a values isip counting helper. Saan a sila makahimo iti laing denominations.",

  "cashHandling.denominationsTitle": "Cash denominations a gipakita iti cashiers",

  "cashHandling.emptyDenoms": "Awan ti naka-configure a cash denominations",

  "cashHandling.emptyDenomsDetail": "Makabutti gihapon a iti total cash amount manually kung mag-abli wenno mangirikep iti shift.",

  "cashHandling.invalidDenomination": "Isurat iti valid a amount a dakdakkel ngem zero.",

  "cashHandling.lede": "Agpili kanus-a masapul magbilti iti cash ti cashiers, ken unsti denominations ti mogawas isip helpers.",

  "cashHandling.loadError": "Saan a ma-load ti cash handling settings.",

  "cashHandling.openingTitle": "Opening shift",

  "cashHandling.policyTitle": "Shift cash count",

  "cashHandling.remove": "Ikkaten ti {amount} denomination",

  "cashHandling.requireClosing": "Require ti cash count kung mangirikep iti shift",

  "cashHandling.requireClosingHelp": "Masapul magbutti iti closing cash ti cashiers sakbay a mairikep ti shift.",

  "cashHandling.requireOpening": "Require ti cash count kung mag-abli iti shift",

  "cashHandling.requireOpeningHelp": "Masapul magbutti iti opening cash ti cashiers sakbay a magsugod ti shift.",

  "cashHandling.resetDefaults": "I-reset iti default",

  "cashHandling.resetSaved": "Na-reset dagiti cash denominations iti default.",

  "cashHandling.save": "I-save ti changes",

  "cashHandling.saveError": "Saan a ma-save ti cash handling settings.",

  "cashHandling.saved": "Na-save ti cash handling settings.",

  "cashHandling.snapshotHint": "Mo-apply ti changes iti sunod a shift. Ti naka-abli na a shift magpabilin iti policy iti dayta a nagsugod.",

  "cashHandling.title": "Cash handling",

  "catalog.addBrand": "Manginayon iti brand",

  "catalog.addCategory": "Manginayon iti category",

  "catalog.addPurchaseUnit": "Manginayon iti purchase package",

  "catalog.addSellUnit": "Manginayon iti sell package",

  "catalog.addingBrand": "Agnaynayon?",

  "catalog.addingCategory": "Agnaynayon?",

  "catalog.allBrands": "Amin a brands",

  "catalog.allCategories": "Amin a categories",

  "catalog.allowsCustomQuantity": "Tugoti ti measured quantity",

  "catalog.allowsCustomQuantityHint":

    "Para iti panaglaklako babaen ti nasukod a gatad kas iti 0.5 kg wenno 250 g.",

  "catalog.back": "Agsubli iti products",

  "catalog.barcode": "Barcode",

  "catalog.baseSellingPrice": "Base selling price",

  "catalog.baseSellingPriceHint":

    "Default a presio para iti base unit. Ma-override daytoy babaen dagiti package-specific prices no naka-set.",

  "catalog.baseUnit": "Base unit of measure",

  "catalog.brand": "Brand",

  "catalog.brandAlreadyExists": "Addaen ti brand.",

  "catalog.categoryAlreadyExists": "Addaen ti category.",

  "catalog.brandOptional": "Opsional ti brand.",

  "catalog.brandStatusFilter": "Status ti brand",

  "catalog.brandsLede": "Organisaha ti products babaen ti brand.",

  "catalog.brandsTitle": "Brands",

  "catalog.businessTemplate": "Template sa negosyo",

  "catalog.byWeightRequiresKg": "Ti by weight masapul ti base unit a Kilogram.",

  "catalog.canBeSold": "Mailako",

  "catalog.businessUsage.question": "Kasano nga usaren ti business daytoy a product?",
  "catalog.capability.question": "Panagusar / kabaelan ti produkto",
  "catalog.capability.canBeSold": "Mabalin a ilako",
  "catalog.capability.canBeSoldHint": "Agparang iti Sell floor no offered iti branch.",
  "catalog.capability.canBeIngredient": "Mabalin a usaren kas production ingredient",
  "catalog.capability.canBeIngredientHint": "Eligible kas material kadagiti Production setups.",
  "catalog.capability.isProduced": "Produced / manufactured product",
  "catalog.capability.isProducedHint": "Naaramid wenno naisagana ti business (production output).",
  "production.setups.ingredients": "Dagiti ingredient / materials",
  "production.setups.outputTabProduced": "Dagiti produced item",
  "production.setups.outputTabAll": "Amin a eligible",

  "catalog.businessUsage.resale": "Para ilako",

  "catalog.businessUsage.resaleHint": "Gatangen ken ilako ti isu met laeng a product kadagiti customer.",

  "catalog.businessUsage.ingredient": "Material / ingredient",

  "catalog.businessUsage.ingredientHint": "Mausar a mangaramid wenno mangisagana iti sabali a product.",

  "catalog.businessUsage.internalUse": "Internal use",

  "catalog.businessUsage.internalUseHint": "Mausar ti business, saan a mailako kadagiti customer.",

  "catalog.businessUsage.producedItem": "Naaramid a product",

  "catalog.businessUsage.producedItemHint": "Inaramid wenno naisagana ti negosyoyo.",

  "catalog.businessUsage.label": "Panagusar ti business",

  "catalog.businessUsage.leaveSellFloor": "Saanen nga agparang daytoy a product iti Sell screen.",

  "catalog.businessUsage.chooseRequired": "Pilien no kasano nga usaren ti business daytoy a product.",

  "catalog.businessUsage.filterAll": "Amin",

  "catalog.businessUsage.filterResale": "Para ilako",

  "catalog.businessUsage.filterIngredient": "Dagiti ingredient",

  "catalog.businessUsage.filterInternal": "Internal use",

  "catalog.businessUsage.filterProduced": "Naaramid",

  "catalog.cancelRename": "Kanselaen",

  "catalog.categoriesLede": "Organisaha ti products ngadto iti categories.",

  "catalog.categoriesTitle": "Dagiti kategoria ti produkto",

  "catalog.category": "Category",

  "catalog.categoryStatusFilter": "Status ti kategoria",

  "catalog.configurePackages": "Usaren dagiti nadumaduma a purchase wenno selling packages",

  "catalog.conflict": "Giilisan ti product iti laing dapit. I-reload ken padasen manen.",

  "catalog.deactivate": "I-deactivate",

  "catalog.description": "Description",

  "catalog.duplicate.title": "Addanen ti product",

  "catalog.duplicate.useExisting": "Usaren ti existing product",

  "catalog.duplicate.hiddenForeign":

    "Adda product nga addaan iti daytoy a nagan iti organizationyo. Saan a mabalin ti duplicate. Dawaten ti organization administrator a kitaenna daytoy.",

  "catalog.duplicate.inactive": "Addanen ti product ngem inactive.",

  "catalog.duplicate.notOffered":

    "Addanen daytoy a product iti organizationyo ngem saan pay a maited iti daytoy a branch.",

  "catalog.duplicate.organizationProduct": "Organization product",

  "catalog.duplicate.branchProduct": "Branch product",

  "catalog.editProduct": "Sukatan ti product",

  "catalog.emptyBrands": "Awan ti nabirukan a brands",

  "catalog.emptyBrandsDetail": "Manginayon iti brand, dayon i-assign daytoy iti products.",

  "catalog.emptyCategories": "Awan pay ti categories",

  "catalog.emptyCategoriesDetail": "Manginayon iti category, dayon i-assign daytoy iti products.",

  "catalog.emptyProducts": "Awan pay ti products",

  "catalog.emptyProductsDetail": "Paghimo iti product tapno magsugod iti baligya gikan iti catalog.",

  "catalog.expirationWarningDays": "Near-expiry warning (adlaw)",

  "catalog.expirationBehaviorHint":

    "Ti near-expiry stock agtalinaed a mailako. Saan a mailako ti expired stock. Ti earliest-expiring stock ti umuna a mausar (FEFO).",

  "catalog.expirationManagedInSettings":

    "I-manage ti expiration tracking ken near-expiry warning manipud iti Inventory expiration settings.",

  "catalog.expirationReceivingHint":

    "Ti expiry dates ket isurat no madawat ti stock. Mabalin a naiduma ti expiry date iti tunggal stock lot.",

  "catalog.globalCatalog": "Sangalubongan a katalogo",

  "catalog.image": "Product image",

  "catalog.invalidPrice": "Isurat iti valid a non-negative price.",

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

  "catalog.multiplierToBase": "Multiplier ngadto iti base",

  "catalog.name": "Nagan",

  "catalog.col.price": "Presio",

  "catalog.col.stock": "Stock",

  "catalog.col.scope": "Saklaw",
  "catalog.col.actions": "Dagiti aramid",

  "catalog.newBrandPlaceholder": "Nagan iti brand",

  "catalog.newCategoryPlaceholder": "Bag-ong nagan iti category",

  "catalog.newProduct": "Bag-ong product",

  "catalog.nextPage": "Next",

  "catalog.noBrand": "Awan ti brand",

  "catalog.noCategory": "Awan ti category",

  "catalog.openCatalog": "Catalog",

  "catalog.packagesLede":

    "Kas pagarigan: Gumatang babaen ti case of 24, aglaklako babaen ti piece. Isu met laeng nga inventory dagiti amin a packages.",

  "catalog.pageLabel": "Page {page} of {totalPages}",

  "catalog.prevPage": "Previous",

  "catalog.productFormLede": "Ti SKU ken barcode masapul unique iti organization kung gibutang.",

  "catalog.productsLede": "Dumalaha ti catalog products para iti daytoy a organization.",

  "catalog.productsTitle": "Products",

  "catalog.reactivate": "I-reactivate",

  "catalog.removeUnit": "Ikkaten",

  "catalog.rename": "Ilisan ti nagan",

  "catalog.renameBrandPrompt": "Nagan iti brand",

  "catalog.renamePrompt": "Nagan iti category",

  "catalog.save": "I-save",

  "catalog.saveRename": "I-save",
  "catalog.resetRename": "I-reset",

  "catalog.saved": "Na-save",

  "catalog.saving": "Gina-save?",

  "catalog.searchBrands": "Biruken dagiti brands",

  "catalog.searchCategories": "Biruken dagiti categories",

  "catalog.searchProducts": "Pangita iti products",

  "catalog.sectionBasics": "Dagiti batakan",

  "catalog.sectionBrand": "Brand",

  "catalog.sectionBrandQuickAdd": "Napardas a mangnayon iti brand",

  "catalog.sectionCategoryQuickAdd": "Napardas a mangnayon iti kategoria",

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

  "catalog.sectionImage": "Ladawan",

  "catalog.sectionPackages": "Dagiti package",

  "catalog.sectionPricing": "Presio ken panaglaklako",

  "catalog.selectBrand": "Pilia ti brand",

  "catalog.sellingMode": "Paagi iti panagilako",

  "catalog.sellingModeByWeight": "Pinaagi iti weight (kada kilogram)",

  "catalog.sellingModePerItem": "Kada item / package",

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

  "catalog.tracksExpiration": "I-track ti expiration",

  "catalog.tracksExpirationHint":

    "I-on tapno i-track ti expiry iti tunggal stock lot. Saan nga isurat ti expiry date iti product mismo.",

  "catalog.unitDisplayName": "Nagan iti package",

  "catalog.unitSellingPrice": "Sell unit price",

  "catalog.unitShortLabel": "Mubo a label",

  "catalog.unitValidationBlankRow":

    "Kompletuen wenno ikkaten dagiti blank package rows sakbay ag-save.",

  "catalog.unitValidationMultiplier": "Ti multiplier iti base masapul a dakdakkel ngem zero.",

  "catalog.unitValidationNameLabel":

    "Masapul ti tunggal package ti package name ken short label.",

  "catalog.unitValidationSellPrice":

    "Masapul ti tunggal sell package ti selling price a dakdakkel ngem zero.",

  "catalogGlobal.allCategories": "Amin a kategorya",

  "catalogGlobal.category": "Kategorya",

  "catalogGlobal.categoryFilter": "Filter ti kategoria",

  "catalogGlobal.empty": "Awan ti nakitang products",

  "catalogGlobal.emptyDetail": "Sulayi ang laing search o kategorya.",

  "catalogGlobal.importSelected": "I-import ang gipili",

  "catalogGlobal.lede": "Biruken ang naipablaak nga global products ken I-import ang bag-o sa lokal nga catalog.",

  "catalogGlobal.nothingToImport": "Agpili iti labing menos usa ka product nga wala pa madugang.",

  "catalogGlobal.search": "Biruken ang global products",

  "catalogGlobal.select": "Pilien",

  "catalogGlobal.selectedCount": "{count} ang gipili",

  "catalogGlobal.title": "Sangalubongan a katalogo",

  "catalogImport.alreadyAdded": "Nadugang na",

  "catalogImport.back": "Agsubli",

  "catalogImport.backToProducts": "Agsubli sa products",

  "catalogImport.confirmCheckbox": "Maawatan ko nga i-import kini isip lokal nga cataliti items.",

  "catalogImport.confirmDuplicates": "Gilaktawan ang products nga anaa na sa mo catalog.",

  "catalogImport.confirmOpeningStock": "Kalpasan sa import, gamita ang Inventory para sa opening stock.",

  "catalogImport.confirmPricesEditable": "Ang selling prices mahmo editable nga lokal nga starting values.",

  "catalogImport.confirmStockZero": "Initial stock ket 0. Gamita ang inventory flow para sa opening stock.",

  "catalogImport.confirmTitle": "Sakbay ag-import",

  "catalogImport.continueConfirm": "Ituloy",

  "catalogImport.emptyPreview": "Awan ti produkto iti daytoy a batch",

  "catalogImport.emptyPreviewDetail": "Padasen ti sabali a panagbiruk wenno agpili iti sabali a template.",

  "catalogImport.emptyTemplates": "Awan ti nakitang templates",

  "catalogImport.emptyTemplatesDetail": "Sulayi ang laing search o i-refresh.",

  "catalogImport.failed": "Napaay",

  "catalogImport.firstBatchCount": "Unang batch",

  "catalogImport.goToProducts": "Mapan sa Products",

  "catalogImport.imported": "Na-import",

  "catalogImport.lede": "Agpili iti naipablaak nga template, previewa ang produkto, dayon I-import isip lokal nga POS products.",

  "catalogImport.localOwnership": "Ang na-import nga products mahmo editable nga lokal nga POS products daytoy a organization.",

  "catalogImport.previewBatchCount": "{count} a produkto iti daytoy a batch",

  "catalogImport.processed": "Naproseso",

  "catalogImport.progressBackground": "Mahmo magItuloy ang job sa background. I-refresh aron bag-ohon ang ihap.",

  "catalogImport.progressDone": "NaKalpasan ang import.",

  "catalogImport.progressLede": "Sunda ang import job manipud sa server.",

  "catalogImport.progressTitle": "Progreso sa import",

  "catalogImport.refresh": "I-refresh",

  "catalogImport.reviewLocal": "Kitaen ang lokal nga products",

  "catalogImport.searchPreview": "Biruken ang preview products",

  "catalogImport.searchTemplates": "Biruken ang templates",

  "catalogImport.select": "Pilien",

  "catalogImport.skipped": "Gilaktawan",

  "catalogImport.startImport": "Rugian ang import",

  "catalogImport.starting": "Mangrugi...",

  "catalogImport.statusComplete": "Na-import na",

  "catalogImport.statusFirstDone": "Kalpasan na ang unang batch",

  "catalogImport.statusNextBatch": "Nakasagana ang sunod nga batch (~{count})",

  "catalogImport.statusPartial": "Bahin ra ang na-import",

  "catalogImport.statusReadyFirst": "Nakasagana sa unang batch",

  "catalogImport.statusUnknown": "Masusi ang status sa import...",

  "catalogImport.step.choose": "Agpili",

  "catalogImport.step.confirm": "Kumpirmaha",

  "catalogImport.step.preview": "Previewa",

  "catalogImport.stepsAria": "Mga lakang sa import",

  "catalogImport.suggestedPrice": "Gisugyot nga presyo",

  "catalogImport.title": "I-import ang template sa negosyo",

  "catalogImport.unnamedProduct": "Awan ti ngalang produkto",

  "checkout.addCustomer": "Manginayon iti customer",

  "checkout.addLinkCustomer": "Manginayon/link customer",

  "checkout.amountToPay": "Amount to Pay",

  "checkout.backToCart": "Agsubli iti cart",

  "checkout.blockedDevice": "Daytoy a browser awan ma-register wenno awan ma-authorize para iti gipili a branch. I-register ti device sakbay a mag-post iti sale.",

  "checkout.blockedGeneric": "Saan a pa nakasagana ti checkout. Simpaen una ti kahanda iti shift ken device.",

  "checkout.errorSecureId":

    "Saan a makapartuat ti browser ti secure transaction ID. I-reload ti app wenno usarem ti supported browser sakbay mag-checkout.",

  "checkout.blockedLede": "Nablock ti checkout agingga iti matuman ti requirements iti shift ken device.",

  "checkout.blockedShift": "Masapul ti nakalukat a cashier shift uban ti register sakbay a ti checkout.",

  "checkout.cashExact": "Exact",

  "checkout.cashLede": "Agpili iti Cash, GCash, wenno Utti ken kumpirmaen ti sale.",

  "checkout.cashReceived": "Nadawat a cash",

  "checkout.change": "Sukli",

  "checkout.changeAdvisory": "Advisory ti sukli agingga iti i-record iti server ti sale.",

  "checkout.confirmCash": "Kumpirmaen ti cash sale",

  "checkout.confirmGCash": "Kumpirmaen ti GCash sale",

  "checkout.confirmSale": "Kumpirmaen ti sale",

  "checkout.confirmUtang": "Kumpirmaen ti Utti sale",

  "checkout.confirming": "Gina-record ti sale?",

  "checkout.creditPolicy.afterSale": "After sale",

  "checkout.creditPolicy.available": "Available",

  "checkout.creditPolicy.due": "Due",
  "checkout.creditPolicy.dueWithDate": "Due {date}",

  "checkout.creditPolicy.limit": "Limit",

  "checkout.creditPolicy.loadError": "Saan ma-load ti credit policy. Padasen manen.",

  "checkout.creditPolicy.loading": "Ma-load ti credit policy...",

  "checkout.creditPolicy.notApproved":
    "Nablock ti Utang agingga Approved ti credit policy daytoy a customer.",
  "checkout.creditPolicy.pendingApproval": "Customer credit is pending approval. Utang cannot be used yet.",
  "checkout.creditPolicy.notConfigured": "Credit is not enabled for this customer.",
  "checkout.creditPolicy.disabled": "Customer credit is currently paused.",

  "checkout.creditPolicy.outstanding": "Outstanding",

  "checkout.creditPolicy.overLimit":
    "Credit limit exceeded. Available credit is {amount}.",

  "checkout.creditPolicy.thisSale": "Daytoy a sale",

  "checkout.creditPolicy.title": "Customer credit",

  "checkout.customerAlreadyInContacts": "Nainayonen ni {name} kadagiti contactsmo.",

  "checkout.customerClear": "Ikkaten ti customer",

  "checkout.customerEmpty": "Awan ti nahaum a active customers.",

  "checkout.customerEmptyBusinesses": "Awan ti nahaum a business. Padasen ti nagan wenno ORG######.",

  "checkout.customerIdleEmpty": "Agbirok babaen ti nagan wenno numero para iti walk-in, wenno i-scan ti ExItS ID.",

  "checkout.customerIdleEmptyBusinesses":
    "Awan pay business. Ti Active B2B connections ken ORG-linked business customers agparang ditoy.",

  "checkout.customerLoading": "Agkarkarga iti customers?",
  "checkout.customerLoadError": "Could not load customers. Try again.",
  "checkout.customerRetry": "Retry",

  "checkout.customerNotLinked": "Saan a naka-link ti customer iti daytoy a negosyo",

  "checkout.customerNotLinkedCancel": "Isardeng",

  "checkout.customerNotLinkedDenied": "Saan a naka-link daytoy a customer. Agkiddaw iti manager nga manginayon wenno mang-link iti customer.",

  "checkout.customerSearchHint": "Agbirok babaen ti nagan wenno numero. I-scan ti ExItS ID para iti naka-link a customer.",

  "checkout.customerSearchHintBusinesses":
    "Agbirok babaen ti nagan ti business wenno ORG######. Ti Active B2B connections para iti Direct Organization sales.",

  "checkout.customerSearchHintPeople": "Agbirok babaen ti nagan wenno numero. I-scan ti ExItS ID para iti naka-link a customer.",

  "checkout.customerSection": "Customer",

  "checkout.customerSelected": "Napili a customer",

  "checkout.deniedDetail": "Masapul ti CreateSale para iti checkout.",

  "checkout.discount": "Diskwento",

  "checkout.discountAdd": "Manginayon iti diskwento",

  "checkout.discountAppliedCount": "{count} a diskwento ti na-apply",

  "checkout.discountApply": "I-apply ti diskwento",

  "checkout.discountCancel": "Kansela",

  "checkout.discountEmpty": "Awan ti nadugti a diskwento.",

  "checkout.discountLede": "Ti diskwento magpabilin ti catalog price. Ti amounts gikan iti server quote.",

  "checkout.discountLine": "Line",

  "checkout.discountMethod": "Paagi",

  "checkout.discountMethodFixed": "Fixed amount",

  "checkout.discountMethodPercent": "Percentage",

  "checkout.discountReason": "Rason",

  "checkout.discountReasonRequired": "Masapul ti rason sakbay a mag-apply iti diskwento.",

  "checkout.discountRemove": "Ikkaten",

  "checkout.discountScope": "Scope",

  "checkout.discountScopeLine": "Uiti a line",

  "checkout.discountScopeSale": "Tibuok sale",

  "checkout.discountSection": "Commercial diskwento",

  "checkout.discountValue": "Value",

  "checkout.discountValueInvalid": "Isurat iti valid a discount value a dakdakkel ngem zero.",

  "checkout.errorAlreadyVoided": "Na-void na daytoy a sale.",

  "checkout.errorCreditDenied": "Saan a a makahimo iti Utti credit iti daytoy a role.",

  "checkout.errorDeviceRevoked": "Gi-revoke daytoy a POS device. I-register manen sakbay a ti checkout.",

  "checkout.errorDeviceUnregistered": "Daytoy a browser awan ma-register para iti money posting. I-register, dayon padasen manen.",

  "checkout.errorDeviceWrongBranch": "Daytoy a device naka-register iti laing branch. Ilisan ti branch wenno i-register manen.",

  "checkout.errorDiscountDenied": "Saan a a maka-apply iti commercial diskwento iti daytoy a role. Pangayo iti owner wenno manager.",

  "checkout.errorGCashReference": "Naawan wenno saan a valid ti GCash reference.",

  "checkout.errorGeneric": "Saan a ma-record ti sale. Padasen manen.",

  "checkout.errorInsufficientStock": "Kulaa ti stock para iti mayiti wenno adu a items.",

  "checkout.errorInsufficientTender": "Ti nadawat a cash masapul saan a basbassit ngem total iti sale.",

  "checkout.errorInvalidTender": "Saan a valid ti nadawat a cash.",

  "checkout.errorNoShift": "Awan ti nakalukat a cashier shift. Lukatan ti shift, dayon padasen manen.",

  "checkout.errorOverrideAboveLimit": "Nalabsan ti maipalubos a limit dayta a presyo. Pangayo iti owner, wenno agpili iti presyo iti uneg ti 100% ti agdama a presyo.",

  "checkout.errorOverrideDenied": "Saan mo a masukatan ti selling price iti daytoy a role. Pangayo iti owner wenno manager.",

  "checkout.errorOverrideInvalid": "Usaren ti diskwento no kayatmo a libre daytoy nga item. No saan, isurat iti positive a selling price.",

  "checkout.errorOverrideReasonRequired": "Masapul ti rason sakbay a sukatan ti presyo.",

  "checkout.errorOverrideStaleBaseline": "Nagbaliw ti catalog price manipud idi naisagana daytoy a panagsukat ti presyo. Dalusan ken itakder manen ti presyo.",

  "checkout.errorProductAccess": "Naiparit ti product access iti daytoy a sale.",

  "checkout.errorProductUnavailable": "Adda ti product iti cart a unavailable.",

  "checkout.errorSession": "Nag-expire ti ti session. Pag-sign in manen, dayon padasen ti checkout.",

  "checkout.errorUtangCustomer": "Masapul ti customer ti Utang.",

  "checkout.errorUtangZero": "Ti total iti Utti masapul dakdakkel ngem zero.",

  "checkout.errorVoidDenied": "Saan a a maka-void iti sales iti daytoy a role. Pangayo iti owner wenno manager.",

  "checkout.errorVoidReason": "Masapul ti rason iti void.",

  "checkout.fieldRequired": "Masapul",

  "checkout.gcashReference": "GCash reference",

  "checkout.gcashReferenceHint": "Operator-confirmed transfer reference. Saan a gateway verification.",

  "checkout.gcashReferenceRequired": "Isurat ti GCash reference (max 64 characters).",

  "checkout.noPaymentRequired": "Awan ti masapul a bayad",

  "checkout.optionalCustomerHint": "Opsional ? i-attach ti customer iti daytoy a Cash wenno GCash sale.",

  "checkout.optionalCustomerSearch": "Pangita iti customers (opsional)",
  "checkout.customerKindFilter": "Customer type",
  "checkout.customerKindAll": "All",
  "checkout.customerKindPeople": "People",
  "checkout.customerKindBusinesses": "Businesses",
  "checkout.badge.b2b": "B2B",
  "checkout.b2bUtangBlocked":
    "Business credit is approved, but Business Utang checkout is not available yet.",

  "checkout.orderPreview": "Preview iti sale",

  "checkout.paymentCash": "Cash",

  "checkout.paymentGCash": "GCash",

  "checkout.paymentGCashHint": "Isurat ti reference kalpasan ti bayad",

  "checkout.paymentGCashManual": "GCash / Manual",

  "checkout.paymentMethod": "Paagi iti bayad",

  "checkout.paymentMethodChoose": "Pilien ti paagi iti bayad",

  "checkout.paymentUtang": "Utang",
  "checkout.paymentBankTransfer": "Bank transfer",
  "checkout.paymentCheck": "Check",
  "checkout.paymentManualMaya": "Maya / Manual",
  "checkout.paymentReference": "Payment reference",
  "checkout.paymentReferenceHint": "Optional or required based on store payment settings. Not verified with a provider.",
  "checkout.fieldOptional": "Optional",

  "checkout.personalCustomerHint": "Sapulen ti adda a customer a naka-link iti Personal ExItS identity.",

  "checkout.personalCustomerShowHint": "Nailemmeng agingga a masapul. Lukatam tapno agbirok babaen ti QR wenno ExItS ID.",

  "checkout.personalCustomerTitle": "I-scan ti ExItS QR wenno isurat ti ExItS ID",

  "checkout.personalResolveFailed": "Saan a ma-resolve daytoy a ExItS ID.",

  "checkout.priceOverrideNote": "Ti panagsukat ti presyo iti daytoy a sale ket naisina manipud iti commercial diskwento ken Today's Prices.",

  "checkout.quoteError": "Saan a ma-refresh ti quote. Kitaen ti diskwento ken padasen manen.",

  "checkout.quoteLoading": "Gina-update ti amounts?",

  "checkout.registerDevice": "I-register daytoy a browser",

  "checkout.shiftHint": "Ref#-{shift} Register {register}",

  "checkout.tenderInvalid": "Isurat iti nadawat a cash a saan a basbassit ngem total (agingga iti 2 decimal places).",

  "checkout.title": "Checkout",

  "checkout.totalAmount": "Kinatibuk-ti Amount",

  "checkout.utangCustomer": "Customer",

  "checkout.utangCustomerDenied": "Ti pagpangita iti customers masapul ti permiso iti Manager wenno Owner. Pangayo iti manager tapno kompletoen ti Utang, wenno gamita ti Cash / GCash.",

  "checkout.utangCustomerRequired": "Agpili iti customer para iti Utang.",

  "checkout.utangCustomerSearch": "Pangita iti customers",

  "checkout.utangDebtHint": "Ti natala a utti pareho iti Amount to Pay.",

  "checkout.utangDueDate": "Due date (opsional)",

  "checkout.utangCustomerIdleEmpty":
    "No checkout customers yet. People and businesses share this directory ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Utang requires an Approved person with available credit.",
  "checkout.directoryCredit.approvedAvailable": "Approved ÃÂ¢Ã¢âÂ¬ÃÂ¢ Available {amount}",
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
  "checkout.paymentUtangUnavailable": "Utang Ã¢â¬â unavailable",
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
  "checkout.directoryCredit.availableEmDash": "ÃÂ¢Ã¢âÂ¬Ã¢â¬Â",


  "checkout.utangDueDateOverride": "Due date override (opsional)",

  "checkout.utangDueFromPolicy": "Due manipud iti credit policy",

  "checkout.utangZeroBlocked": "Ti Utti masapul ti Amount to Pay a dakdakkel ngem zero.",

  "checkout.walkInCustomer": "Walk-in",

  "commercial.accessUnavailable": "Saanmi a mapaneknek ti subscription accessmo. Padasen manen.",

  "commercial.notIncludedInPlan": "Saan a mairaman iti agdama a planom.",

  "commercial.productUnavailable": "Saan a magun-od daytoy a produkto para iti organizationmo.",

  "commercial.subscriptionSuspended": "Nasuspend ti subscriptionmo ita.",

  "connected.accept": "Awaten",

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
  "connected.buyerContext.b2bConnected": "B2B Â· Connected",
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

  "connected.applyBuyerPrice": "Ipakat ti buyer price",

  "connected.backToBuyer": "Agsubli iti buyer",

  "connected.backToBuyers": "Agsubli kadagiti buyer",

  "connected.backToSupplier": "Agsubli iti supplier",

  "connected.backToSuppliers": "Agsubli kadagiti supplier",

  "connected.browseProducts": "Kitaen dagiti shared a produkto",

  "connected.bulkAffected": "Na-update ti {count} a produkto.",

  "connected.bulkShare": "Ibingay ti napili",

  "connected.bulkUnshare": "Isardeng ti panagbingay",
  "connected.bulkSelectedCount": "{count} selected",
  "connected.selectAllPage": "Select all ({count})",
  "connected.deselectAllPage": "Deselect all",
  "connected.bulkSelectHint": "Select products to connect several at once. You can still connect one product with its own buttons.",
  "connected.bulkConfirmMatches": "Confirm matches ({count})",
  "connected.bulkAddAsNew": "Add selected as new ({count})",
  "connected.bulkConfirmResult": "Confirmed {ok} match(es). {failed} failed.",
  "connected.bulkAddAsNewResult": "Added {ok} as new. {failed} failed.",

  "connected.businessQrHint": "ORG###### wenno teksto ti Business QR",

  "connected.businessQrOrOrgId": "Business QR wenno organization ID",

  "connected.buyerDetailTitle": "Nakonekta a buyer",

  "connected.buyerNotFound": "Saan a nabirokan ti koneksion ti buyer",

  "connected.buyerNotFoundHelp": "Mabalin a nadiskonekta daytoy.",

  "connected.buyerPrice": "Presio para iti buyer",
  "connected.buyerPriceSellingRef": "Selling {price}",
  "connected.discountPercent": "Discount %",
  "connected.discountPercentHelp": "Same % off each selected productÃÂ¢Ã¢âÂ¬Ã¢âÂ¢s Default PO (B2B discount). Fixed buyer price is only available for one product.",
  "connected.applyDiscountPercent": "Apply discount",
  "connected.discountPercentInvalid": "Enter a discount between 0 and 100.",
  "connected.increasePercent": "Increase %",
  "connected.increasePercentHelp": "Same % up each selected productÃÂ¢Ã¢âÂ¬Ã¢âÂ¢s Default PO (B2B markup). Fixed buyer price is only available for one product.",
  "connected.applyIncreasePercent": "Apply increase",
  "connected.increasePercentInvalid": "Enter an increase between 0 and 1000.",
  "connected.percentModeLabel": "Percent change type",
  "connected.percentModeDiscount": "Discount",
  "connected.percentModeIncrease": "Increase",
  "connected.buyerPriceInvalid": "Ikabil ti umiso a buyer price.",

  "connected.buyersEmpty": "Awan pay ti nakonekta a buyer",

  "connected.buyersEmptyHelp": "Awaten ti kiddaw tapno mangrugi nga ag-share.",

  "connected.buyersHelp": "Dagiti negosio a nakonekta a gumatang kenka.",

  "connected.buyersNoMatch": "No matching buyers",

  "connected.buyersNoMatchHelp": "Try another search.",

  "connected.buyersTitle": "Nakonekta a buyers",

  "connected.cancel": "Ikansela",

  "connected.catalogDenied": "Awan ti pammalubosmo a kitaen daytoy a katalogo.",

  "connected.catalogEmpty": "Awan pay ti shared a produkto",

  "connected.catalogEmptyHelp": "Saan pay nga ag-share ti supplier kadagiti produkto kenka.",

  "connected.catalogNoMatch": "Awan ti agtugma a produkto",

  "connected.catalogNoMatchHelp": "Padasen ti sabali a panagbirok.",

  "connected.catalogPermissionRequired": "Masapul ti purchasing permission tapno ag-link.",

  "connected.catalogSearch": "Agbirok kadagiti shared a produkto",

  "connected.catalogTitle": "Shared a katalogo",

  "connected.chooseProduct": "Pilien maysa kadagiti produktom",

  "connected.connectedSince": "Connected {when}",

  "connected.createAndLink": "Inayon kadagiti produktok",

  "connected.createAndLinkFailed": "Saan a maparsua ken ma-link ti produkto.",

  "connected.createAndLinkSucceeded": "Naparsua ken na-link ti produkto.",

  "connected.decline": "Saani",

  "connected.enterDetailsInstead": "Isurat ti local details",

  "connected.exposableNotSharedNote": "Catalog sharing controls which products this customer can order. Inventory quantities are never shared.",

  "connected.filterAll": "Amin",

  "connected.filterAllCount": "Amin ({count})",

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

  "connected.filterAttention": "Ikkan iti panangipampan ({count})",

  "connected.filterNew": "Baro ({count})",

  "connected.filterNotShared": "Saan a shared",

  "connected.filterReady": "Nakasagana ({count})",

  "connected.filterReview": "Kitaen ({count})",

  "connected.filterShared": "Shared",

  "connected.guidRejected": "Ikabil ti Business QR wenno organization ID (ORG######). Saan a maawat ti bare ID laeng.",

  "connected.incomingCompact": "Agdama a kiddaw ({count})",

  "connected.incomingHelp": "Kitaen dagiti negosio a kayatda a gumatang manipud kenka.",

  "connected.incomingMessage": "Kayat ni {name} a makonekta kas supplieryo.",

  "connected.incomingLocation": "Lokasyon: {name}",

  "connected.incomingNoMatch": "No matching requests",

  "connected.incomingNoMatchHelp": "Try another search.",

  "connected.incomingRequests": "Agdama a kiddaw",

  "connected.incomingTitle": "Agdama a kiddaw ti koneksion",

  "connected.linkExisting": "I-link ti adda",

  "connected.linkFailed": "Saan a ma-link ti produkto.",

  "connected.linkSucceeded": "Na-link ti produkto.",

  "connected.linkedEmpty": "Awan pay ti linked a produkto",

  "connected.linkedEmptyHelp": "Kitaen ti katalogo tapno ag-link.",

  "connected.linkedHelp": "Dagiti produkto a na-linkmo. Ti panag-unlink ket saanna a mabaliwan ti stock.",

  "connected.linkedNoMatch": "Awan ti agtugma a linked",

  "connected.linkedNoMatchHelp": "Padasen ti sabali a panagbirok.",

  "connected.linkedTitle": "Linked a produkto",
  "connected.createPurchaseOrder": "Create new purchase order",

  "connected.loadFailed": "Saan a ma-load ti datos ti connected supplier.",

  "connected.manageSharedHelp": "Ibingay wenno isardeng ti panagbingay, ken ituding ti buyer price. Saanna a mabaliwan ti stock.",

  "connected.manageSharedProducts": "Taripatoen dagiti shared a produkto",

  "connected.manageSharedTitle": "Shared a produkto",

  "connected.noIncoming": "Awan ti agdama a kiddaw",

  "connected.noIncomingHelp": "No adda agkiddaw iti koneksion, makita ditoy.",

  "connected.noProductsForFilter": "Awan ti produkto iti daytoy a filter",

  "connected.noProductsForFilterHelp": "Padasen ti sabali a filter wenno panagbirok.",

  "connected.noSku": "Awan ti SKU",

  "connected.notCustomerNote": "Ti nakonekta a buyer ket saan a kapada ti walk-in a kostumer.",

  "connected.notNow": "Saan pay",

  "connected.notShared": "Saan a shared",

  "connected.openLinkedProducts": "Lukatan dagiti linked a produkto",

  "connected.poPrice": "PO price",

  "connected.priceApplied": "Naipakat ti buyer price iti {count} a produkto.",

  "connected.productsSharedCount": "{count} a produkto ti shared",

  "connected.qrRequired": "Ikabil ti Business QR wenno ORG######.",

  "connected.readinessFilters": "Status ti setup",

  "connected.relationshipMissing": "Saan a magun-od ti koneksion",

  "connected.relationshipMissingHelp": "Saan daytoy nga aktibo a connected a negosio.",

  "connected.requestConnection": "Ikonekta ti negosio",

  "connected.requestFailed": "Saan a maitulod ti kiddaw ti koneksion.",

  "connected.requestHelp": "I-scan ti Business QR ti supplier, i-upload ti QR photo, wenno i-type ti organization ID (ORG######).",

  "connected.requestSent": "Naitulod ti kiddaw. Urayen a mangawat ti supplier.",

  "connected.requestTitle": "Agkiddaw iti koneksion",

  "connected.requestedAt": "Requested {when}",

  "connected.requestingBusiness": "Maysa a negosio",

  "connected.respondFailed": "Saan a masungbatan ti kiddaw.",

  "connected.saveSharingFailed": "Saan a ma-update ti panagbingay.",

  "connected.scanOrSearchHelp": "Usaren ti camera, i-upload ti QR image, wenno biruken ti ORG######.",

  "connected.scanOrSearchTitle": "I-scan wenno biruken babaen ti ID",

  "connected.searchBuyers": "Search connected buyers",

  "connected.searchIncoming": "Search incoming requests",

  "connected.searchLinked": "Agbirok kadagiti linked",

  "connected.searchProducts": "Agbirok iti produkto",

  "connected.selectedId": "Nakasagana a mapatulod: {id}",

  "connected.sendRequest": "Ipatulod ti kiddaw",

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

  "connected.sending": "Agpatulod?",

  "connected.shareFilter": "Filter ti panagbingay",

  "connected.shareProductsNow": "Manage shared products",

  "connected.sharePromptHelp": "Ti panangawat ket saan nga ag-share iti mismo. Pilien no ania ti ma-order ni {name}.",

  "connected.sharePromptTitle": "Manage this customer's catalog",

  "connected.shareSummary": "{shared} shared manipud iti {eligible} eligible",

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
  "connected.colTracking": "Panagsurat",
  "connected.trackProduct": "I-track",
  "connected.untrackProduct": "I-untrack",
  "connected.trackProductFailed": "Saan a ma-enable ti inventory tracking.",
  "connected.untrackProductFailed": "Saan a ma-disable ti inventory tracking.",

  "connected.shared": "Shared",

  "connected.unknownBusiness": "Di ammo a negosio",

  "connected.unlink": "I-unlink",

  "connected.unlinkFailed": "Saan a ma-unlink ti produkto.",

  "connected.unlinkSucceeded": "Na-unlink ti produkto.",

  "connected.usesDefaultPo": "Default a PO price",

  "connected.waitingForApproval": "Urayen a mangawat ti supplier.",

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

  "connectivity.offlineDetail": "Kumonekta manen tapno agtuloy.",

  "connectivity.offlineTitle": "Offline ka ita",

  "connectivity.online": "Online",

  "connectivity.reconnecting": "Agkonekta manen?",

  "connectivity.staleDataDetail": "Mabalin a saan a napapanahon ti maipakita a data agingga a makakonekta ka manen.",

  "connectivity.backOnline": "Online manen",

  "connectivity.orgWebRequiresInternet": "Masapul ti internet connection ti ExItS Web tapno natalged a ma-access ti business ken agdama a data.",

  "connectivity.pageNeedsInternet": "Kumonekta manen tapno ma-load ti agdama a data.",

  "connectivity.actionRequiresInternet": "Masapul ti internet connection tapno agtuloy.",

  "checkout.confirmingTransaction": "Kumpirmaen ti transaksyon?",

  "checkout.transactionStatusUnknown": "Saan a makumpirma ti status ti transaksyon. Saan mo nga isumite manen agingga a ma-verify ti status.",

  "customers.add": "Manginayon iti customer",

  "customers.address": "Address",

  "customers.linkElig.checking": "Checking if this person can be linked?",

  "customers.linkElig.failed": "We could not verify this ExItS account. Try again.",

  "customers.linkElig.ownerSelf": "Organization owner",

  "customers.linkElig.organizationStaff": "Also works for this business",

  "customers.linkElig.alreadyLinked": "This person is already in your customers.",

  "customers.linkElig.pendingInvitation": "An invitation has already been sent to this person.",

  "customers.linkElig.unavailable": "This ExItS account isn't available for linking.",

  "customers.alreadyInContacts":

    "Nainayonen ni {name} kadagiti contactsmo. Lukatam dayta a customer, saan a mangipatulod iti baro a link.",

  "customers.delivery.title": "Delivery",

  "customers.delivery.normalLede": "Normal a coverage ti delivery ti maipakat iti daytoy a customer.",

  "customers.delivery.exceptionOnLede": "Mabalin a makawat daytoy a customer iti delivery uray no ad-adu ngem ti normal a limitasion ti distansia.",

  "customers.delivery.allowBeyond": "Palubosan ti delivery ad-adu ngem ti normal a distansia",

  "customers.delivery.normalHint": "Agusar kadagiti branch service areas ken limitasion ti distansia ti branch.",

  "customers.delivery.exceptionHint": "Maipakat pay laeng ti delivery area, availability ti tendaan, minimum order, ken normal a delivery fees.",

  "customers.delivery.distanceExceptionBadge": "Distance exception",

  "customers.delivery.updateFailed": "Saan a ma-update ti delivery exception.",

  "customers.delivery.extendedApproved": "Na-aprubahan ti extended delivery",

  "customers.amountOwed": "Amount owed",

  "customers.back": "Agsubli iti customers",

  "customers.backDetail": "Agsubli iti customer",

  "customers.createKindChange": "Sukatan ti kita",

  "customers.createKindExits": "May ExItS ID",

  "customers.createKindExitsHint": "I-scan wenno i-type ti Personal ExItS ID tapno magipatulod ti link request.",

  "customers.createKindLede": "Pilien ti walk-in (awan ExItS ID) wenno i-link ti Personal ExItS identity.",

  "customers.createKindTitle": "Kita ti customer",

  "customers.createKindWalkIn": "Awan ExItS ID",

  "customers.createKindWalkInHint": "Nagan ken opsional a contact laeng. Awan Personal account link.",

  "customers.creditPolicy.approve": "I-approve",

  "customers.creditPolicy.approvedBy": "In-approve ni",

  "customers.creditPolicy.available": "Available credit",
  "customers.creditPolicy.usedOfLimit": "Used {percent}% of {limit}",
  "customers.creditPolicy.utilizationProgress": "Credit utilization",

  "customers.creditPolicy.cancel": "Cancel",

  "customers.creditPolicy.concurrencyReload": "I-reload ti credit policy ken padasen manen.",

  "customers.creditPolicy.configure": "I-configure",

  "customers.creditPolicy.disable": "I-disable",

  "customers.creditPolicy.edit": "I-edit",

  "customers.creditPolicy.hideHistory": "Ilemmeng ti history",

  "customers.creditPolicy.history": "History",

  "customers.creditPolicy.historyAction": "Action",

  "customers.creditPolicy.historyEmpty": "Awan pay a panagbaliw ti policy.",

  "customers.creditPolicy.historyStatus": "Status",
  "customers.creditPolicy.loadMoreHistory": "Load 10 more",
  "customers.creditPolicy.historyShowing": "Showing {shown} of {total}",
  "customers.creditPolicy.historyEnd": "End of history",

  "customers.creditPolicy.invalidLimit": "Isurat ti valid a credit limit (max 2 decimal places).",

  "customers.creditPolicy.invalidTerm": "Ti term days ket nasken 1 agingga 365.",

  "customers.creditPolicy.checkoutNote": "Utang checkout uses this approved credit policy and available credit.",
  "customers.creditPolicy.limit": "Credit limit",

  "customers.creditPolicy.limitHelper":
    "Maximum a di pay nabayadan a credit a mabalin nga adda iti customer iti maysa a tiempo.",

  "customers.creditPolicy.nextPage": "Sumaruno",

  "customers.creditPolicy.offline": "Masapul ti online connection para iti credit policy.",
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
    "Nadadakkel ti outstanding ngem ti baro a limit. Zero ti available credit agingga bumaba ti balance.",

  "customers.creditPolicy.prevPage": "Previous",

  "customers.creditPolicy.reasonForChange": "Rason ti panagbaliw",

  "customers.creditPolicy.reasonForChangeHelper":
    "Required. Ma-record iti credit audit history.",

  "customers.creditPolicy.reasonRequired": "Isurat ti reason.",

  "customers.creditPolicy.reapprovalWarning":
    "Changing these terms will require approval again.\nNew Utang will be paused until approved.",

  "customers.creditPolicy.save": "I-save",

  "customers.creditPolicy.saveForApproval": "I-save para sa pag-apruba",

  "customers.creditPolicy.setCreditTerms": "I-set ti credit terms",

  "customers.creditPolicy.setNewCreditTerms": "I-set ti baro a credit terms",

  "customers.creditPolicy.editCreditTerms": "I-edit ti credit terms",

  "customers.creditPolicy.editProposedTerms": "I-edit ti proposed terms",

  "customers.creditPolicy.approveCredit": "I-apruba ti credit",

  "customers.creditPolicy.pauseCredit": "I-pause ti credit",

  "customers.creditPolicy.updateProposedTerms": "I-update ti proposed terms",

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
  "customers.creditPolicy.utangAllowed": "Mapalubusan ti Utang",

  "customers.creditPolicy.utangAllowedYes": "Wen",
  "customers.creditPolicy.utangAllowedNo": "Saan",

  "customers.creditPolicy.customTerm": "Custom a term",

  "customers.creditPolicy.status.Approved": "Active",

  "customers.creditPolicy.status.Disabled": "Off",

  "customers.creditPolicy.status.NotConfigured": "Saan pay a na-configure",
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

  "customers.creditPolicy.termAbout3Months": "agarup 3 a bulan",

  "customers.creditPolicy.termCustom": "Custom",

  "customers.creditPolicy.termDays": "{days} nga aldaw",

  "customers.creditPolicy.termDaysUnit": "nga aldaw",

  "customers.creditPolicy.termExampleHelper":
    "Pagarigan: ti 90 nga aldaw ket agarup 3 a bulan.",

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

  "customers.creditsEmpty": "Awan pay ti charges",

  "customers.creditsEmptyDetail": "Makita ditoy ti Utti sales iti daytoy a customer.",

  "customers.creditsTitle": "Utti charges",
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

  "customers.detailLede": "Business Utti balance, charges, ken payments.",

  "customers.displayName": "Customer name",

  "customers.displayNameRequired": "Gimasapul ti display name.",

  "customers.edit": "Sukatan",

  "customers.editTitle": "Sukatan ti customer",

  "customers.email": "Email",

  "customers.empty": "Awan ti nakitti customers",

  "customers.emptyDetail": "Manginayon iti customer wenno sukatan ti search.",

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
    "Masapul ti Active supplier connection para iti Direct B2B checkout. Bagaen daytoy nga organization nga ag-connect kenka iti Suppliers, ket awaten ti request. Kalpasanna, agparangda iti Customers ÃÂ¢Ã¢â¬Â Ã¢â¬â¢ Businesses ken iti Sell checkout.",

  "customers.orgNeedsConnectionAction": "Kasano ti ag-connect",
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
    "Nullable fields inherit organization pricing. Precedence: customer category â customer default â org category â org default â base price. No stacking.",
  "customers.business.connectedCommerce.orgDefaultDiscount": "Organization default discount: {n}%",
  "customers.business.connectedCommerce.customerDefaultDiscount": "Customer default discount (%)",
  "customers.business.connectedCommerce.inheritPlaceholder": "Inherit organization default",
  "customers.business.connectedCommerce.categoryOverrides": "Category discount overrides",
  "customers.business.connectedCommerce.noCategoryOverrides": "No customer category overrides.",
  "customers.business.connectedCommerce.addCategory": "Category",
  "customers.business.connectedCommerce.selectCategory": "Select categoryâ¦",
  "customers.business.connectedCommerce.addRule": "Add rule",
  "customers.business.connectedCommerce.saved": "Customer Connected Commerce settings saved.",
  "customers.business.connectedCommerce.saveFailed": "Could not save customer Connected Commerce settings.",
  "customers.business.connectedCommerce.loadFailed": "Could not load customer Connected Commerce settings.",
  "customers.business.connectedCommerce.invalidDiscount": "Discount must be between 0 and 100.",
  "connectedCommerce.addCategoryRule": "Add category rule",
  "connectedCommerce.selectCategory": "Select categoryâ¦",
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

  "customers.formLede": "Gimasapul ti display name. Opsional ti mobile, address, ken notes.",

  "customers.formLedeExits": "Ikabil ti detalye ti customer ken ti ExItS Personal ID da. Masapul nga i-Accept ti Personal user ti link request.",

  "customers.formLedeWalkIn": "Walk-in customer ? gimasapul ti nagan. Awan ExItS Personal link. Opsional ti mobile, address, ken notes.",

  "customers.lede": "People for walk-in and Utang, plus connected business customers.",

  "customers.linkCancelInvitation": "Ibabawi ti request",

  "customers.linkConnectionUnavailableDetail": "Customer connection requests are unavailable for this customer.",

  "customers.linkHistoryTitle": "Pakasaritaan ti koneksyon",

  "customers.linkInvitationSent": "Invitation sent: {date}",

  "customers.linkInvitationSentLabel": "Naipatulod ti imbitasion",

  "customers.linkAfterCreateSuccess": "Naipatulod ti imbitasion",

  "customers.linkPendingDismissSuccess": "Ok",

  "customers.linkPendingNextStepsTitle": "Ania ti sumaruno",

  "customers.linkPendingStep1":

    "Kiddawen ken ni {name} nga ag-sign in iti ExItS Personal iti phone wenno browser.",

  "customers.linkPendingStep2":

    "Lukatan ti More ? Customer link requests, wenno kitaen ti Notifications para iti nagan ti tindahan.",

  "customers.linkPendingStep3":

    "I-tap ti Accept tapno i-link ti Personal account iti customer record ti tindahan.",

  "customers.linkPendingExItsHint":

    "Siguraduem a daytoy a Personal ExItS ID ket kukua ti customer sakbay a mangawatda.",

  "customers.linkInviteAgain": "Invite again",

  "customers.linkLastReminder": "Last reminder: {date}",

  "customers.linkPendingAfterCreate": "Customer added. Personal link request sent ? waiting for acceptance.",

  "customers.linkPendingBanner": "Waiting for the Personal user to accept this customer link request.",

  "customers.linkPendingTitle": "Personal link pending",

  "customers.linkRemind": "Mangipatulod ti panangipalagip",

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

  "customers.linkedPersonal": "Naka-link iti ExItS Personal",

  "customers.listBadge.connected": "Nakakonekta",

  "customers.listBadge.exItsId": "ExItS ID",

  "customers.listBadge.noExItsId": "Awan ExItS ID",

  "customers.listBadge.pending": "Pending",

  "customers.listExItsIdHint": "ExItS ID",

  "customers.mobile": "Mobile",

  "customers.newTitle": "Bag-ong customer",

  "customers.notFound": "Awan makita ti customer.",

  "customers.notLinked": "Awan ma-link iti ExItS Personal",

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
  "customers.storeDetails.saving": "SavingÃ¢â¬Â¦",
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
  "customers.business.relationshipContact.searchContacts": "Search staffÃ¢â¬Â¦",
  "customers.business.relationshipContact.loadingContacts": "Loading contactsÃ¢â¬Â¦",
  "customers.business.relationshipContact.noContacts": "No matching people at {name}.",
  "customers.business.relationshipContact.noContactsAvailable": "{name} has no owner or staff to choose yet. Invite staff on their side, or use a custom contact.",
  "customers.business.relationshipContact.contactsLoadFailed": "Could not load organization contacts.",
  "customers.business.relationshipContact.retry": "Retry",
  "customers.business.relationshipContact.selectStaffPlaceholder": "Select owner or staffÃ¢â¬Â¦",
  "customers.business.relationshipContact.changeContact": "Change contact",
  "customers.business.relationshipContact.ownerBadge": "Owner",
  "customers.business.relationshipContact.useCustomContact": "+ Use custom contact",
  "customers.business.relationshipContact.organizationManagedReadonly":
    "Organization-managed contact information ÃÂ· Read-only",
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
  "customers.business.relationshipContact.saving": "SavingÃ¢â¬Â¦",
  "customers.business.relationshipContact.saved": "Relationship contact saved.",
  "customers.business.relationshipContact.saveFailed": "Could not save relationship contact.",

  "customers.open": "Customers",

  "customers.openExisting": "Lukatam ti customer",

  "customers.payment": "Bayad",

  "customers.paymentExceeds": "Saan a mahti dakdakkel ngem Amount owed ti payment.",
  "customers.paymentExceedsOutstanding":
    "Payment exceeds outstanding balance. Maximum is {max}.",

  "customers.paymentInvalid": "Isurat iti valid a payment a dakdakkel ngem zero.",

  "customers.paymentNotes": "Notes (opsional)",

  "customers.paymentsEmpty": "Awan pay ti payments",

  "customers.paymentsEmptyDetail": "I-record ti payment kung mobayad ti customer iti Amount owed.",

  "customers.paymentsTitle": "Payments",

  "customers.periodCharges": "Charges iti panahon",

  "customers.periodEnd": "Hangtod",

  "customers.periodPayments": "Payments iti panahon",

  "customers.periodStart": "Gikan",

  "customers.personalLink.confirm": "Confirm and send link request",



  "customers.personalLink.foundTitle": "ExItS account found",

  "customers.personalLink.selectedTitle": "ExItS account selected",

  "customers.personalLink.useAccount": "Use this account",

  "customers.personalLink.changeAccount": "Change account",

  "customers.personalLink.selectRequired": "I-resolve ken pilien ti ExItS Personal ID sakbay ag-save.",

  "customers.saveAndSendLink": "I-save ken ag-invite",

  "customers.saveAsLocalInstead": "Save as local customer instead",

  "customers.personalLink.confirmHint": "This account will not be linked until {name} accepts your request.",

  "customers.personalLink.createFailed": "Could not create the customer link request.",

  "customers.personalLink.lede": "Masapul ti ExItS Personal ID para iti daytoy a kita. Masapul nga i-Accept ti customer sakbay a maikapet ti ExItS account da.",

  "customers.personalLink.nameRequired": "Enter a customer display name before confirming the link.",

  "customers.personalLink.requiresOnline": "Linking an ExItS Personal user requires an online connection.",

  "customers.personalLink.resolveFailed": "Could not resolve that ExItS ID.",

  "customers.personalLink.sending": "Sending?",

  "customers.personalLink.sent": "Link request sent. The Personal user must Accept.",

  "customers.personalLink.title": "Link ExItS Personal user",

  "customers.reactivate": "I-reactivate",

  "customers.recordPayment": "I-record ti payment",

  "customers.remainingBalance": "Nabati a balance",

  "customers.repayLede": "Bayad para kti {name}. Mo-update ti remaining balance human i-save.",

  "customers.repayTitle": "I-record ti payment",

  "customers.save": "I-save",

  "customers.saving": "Gina-save?",

  "customers.search": "Pangita iti customers",

  "customers.searchPeople": "Pangita iti tattao",

  "customers.sectionBasics": "Pangrugian",

  "customers.sectionDetails": "Dagiti detalye",

  "customers.sectionInfo": "Impormasion ti customer",

  "customers.statementEmpty": "Awan ti lines iti daytoy a panahon",

  "customers.statementEmptyDetail": "Padasen ti mas lapad a date range.",
  "customers.statementEntryFilter": "Klase ti entry",
  "customers.statementFilterAll": "Amin",
  "customers.statementFilterCredit": "Credit",
  "customers.statementFilterRepayment": "Repayment",

  "customers.statementLede": "Statement para kti {name}.",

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
  "customers.receivables.pageTitle": "Dagiti nalukatan a receivable",
  "customers.receivables.openTitle": "Dagiti nalukatan a receivable",
  "customers.receivables.openCount": "{count} nalukatan",
  "customers.receivables.allocateManually": "I-allocate a manual",
  "customers.receivables.allocateAutomatically": "I-allocate nga automatic",
  "customers.receivables.allocationPreview": "Preview ti allocation",
  "customers.receivables.allocationAuto": "Automatic (kadadaan a due immuna)",
  "customers.receivables.allocationManual": "Manual a allocation",
  "customers.receivables.allocationPreviewReady": "Agpada ti manual allocation iti payment.",
  "customers.receivables.allocationSumMismatch": "Masapul nga agpada ti total allocation iti payment.",
  "customers.receivables.allocationExceeds": "Saan a mabalin ti ag-allocate a nangatngato ngem outstanding ti receivable.",
  "customers.receivables.allocationInvalidLine": "Isurat ti positibo nga amount para iti tunggal napili a receivable.",
  "customers.receivables.source.po": "PO",
  "customers.receivables.source.direct": "Direct purchase",
  "customers.receivables.source.sale": "Sale",
  "customers.receivables.source.other": "Sabali",
  "customers.receivables.columnSource": "Source",
  "customers.receivables.columnReference": "Reference",
  "customers.receivables.dueDate": "Due",
  "customers.receivables.outstanding": "Outstanding",
  "customers.receivables.amountApplied": "Na-apply",
  "customers.receivables.remaining": "Natio",
  "customers.receivables.loading": "Aglo-load ti receivablesÃ¢â¬Â¦",
  "customers.receivables.loadFailed": "Saan a ma-load ti receivables.",
  "customers.receivables.empty": "Awan ti nalukatan a receivable",
  "customers.receivables.emptyDetail": "Nabayaranen amin a credit line daytoy a business customer.",
  "customers.receivables.offline": "Saan a available ti receivables offline",
  "customers.receivables.offlineDetail": "Agkonekta manen tapno makita ti nalukatan a receivables.",
  "customers.receivables.backToCustomer": "Agsubli iti business customer",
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

  "customers.statusAll": "Amin",

  "customers.statusFilter": "Status iti customer",

  "customers.statusLabel": "Status",

  "customers.statusInactive": "Inactive",

  "customers.title": "Customers",

  "customers.viewStatement": "Kitaen ti statement",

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
  "shell.collapseSidebar": "I-collapse ti sidebar",
  "shell.expandSidebar": "I-expand ti sidebar",
  "shell.collapseAllNavGroups": "I-collapse amin",
  "shell.expandAllNavGroups": "I-expand amin",

  "density.compact": "Compact",

  "density.label": "Density",

  "devices.actionError": "Adda ti biddut iti device action.",

  "devices.appVersion": "Bersion ti app",

  "devices.backDevices": "Back to authorized devices",

  "devices.backOrg": "Agsubli iti organization",

  "devices.branchFallback": "Napili a sanga",

  "devices.branchLabel": "Branch",

  "devices.branchLocked": "Branch: {branch}",

  "devices.branchPlaceholder": "Agpili iti branch?",

  "devices.branchRequired": "Choose a branch for this device.",

  "devices.cancel": "Ikansela",

  "devices.capacity.activeOfAllowed": "{used} iti {allowed} ti aktibo",

  "devices.capacity.available": "{available} ti magun-od",

  "devices.capacity.limitReached": "Naaboten ti patingga ti device",

  "devices.capacity.limitReachedDetail": "Awan ti magun-od a slot ti device. I-revoke ti di maus-usar a device wenno baliwan ti plano/settings.",

  "devices.capacityLoadError": "Saan ma-load ti kapasidad ti device.",

  "devices.closeSheet": "Irikep",

  "devices.codePlaceholder": "I-paste ti code ditoy",

  "devices.copied": "Nakopia",

  "devices.copyFailed": "Saan a makopia ti installation id.",

  "devices.copyInstallationId": "Kopiaen ti id",

  "devices.creatingCode": "Naaramid ti code?",

  "devices.currentDevice.activeDetail": "This browser is registered for {branch}.",

  "devices.currentDevice.activeTitle": "This browser is registered",

  "devices.currentDevice.registerAgain": "Register this browser",

  "devices.currentDevice.revokedDetail": "This browser registration was revoked. You can still sell on the web while device checks are paused, or register again when ready.",

  "devices.currentDevice.revokedTitle": "This browser was revoked",

  "devices.currentDevice.unregisteredDetailOptional": "Saan a mangirehistro iti daytoy a browser ti website. Mabalin latta ti aglako ditoy.",

  "devices.currentDevice.unregisteredTitle": "This browser is not registered",

  "devices.defaultBrowserName": "Browser POS",

  "devices.deniedDetail": "Only organization owners and administrators can manage authorized devices.",

  "devices.deviceNameLabel": "Nagan iti device",

  "devices.empty": "Awan pay ti nakarehistro a device. Saan a mangirehistro ti device ti website.",

  "devices.emptyOptionalDetail": "Dagiti phone ken tablet ti agirehistro manipud iti Android ken iOS app.",

  "devices.enforcementPausedHint": "Naka-iddep ti rehistrasion ti device iti website. Agruk-at laeng daytoy iti Android ken iOS app.",

  "devices.identityUnavailable": "Saan a makatipig daytoy a browser iti durable installation id. I-enable ti storage ken padasen manen.",

  "devices.installationIdDetails": "Teknikal nga installation id",

  "devices.installationIdLabel": "Installation ID",

  "devices.lastUsed": "Naudi a nausar",

  "devices.listLede": "Optional list of phones, tablets, or browsers marked for this organization. Separate from cash registers used for shifts.",

  "devices.listTitle": "Authorized devices",

  "devices.loadError": "Could not load authorized devices.",

  "devices.manageDevices": "Taripatoen dagiti device",

  "devices.modelLabel": "Modelo",

  "devices.noOrganization": "I-bind una ti organization workspace.",

  "devices.platformLabel": "Platform",

  "devices.registerBrowser": "Register this browser",

  "devices.registerError": "Could not register this browser.",

  "devices.registerHint": "Signing in does not use a device slot. Explicit registration does ? and it stays on this browser across tabs and reloads.",

  "devices.registerLede": "Optional. Register this browser for device capacity and testing. The web POS can sell without registration while device checks are paused.",

  "devices.registerThisDevice": "Register this browser",

  "devices.registerTitle": "Register this browser",

  "devices.registeredOn": "Nairehistro",

  "devices.registering": "Gina-register?",

  "devices.remove.warning": "Saanen a mapalubosan daytoy a device nga agilako iti POS ken saanen nga agusaren ti maysa kadagiti active device slots mo.",

  "devices.remove.warningCurrentDevice": "Daytoy ti device nga us-usarem ita. No ikkaten, saan ka a makailako ditoy agingga a irehistrom manen.",

  "devices.remove.warningCurrentDeviceOptional": "This is the browser you are currently using. Removing it frees a device slot. On the web version you can keep selling without registering again while device checks are paused.",

  "devices.removeConfirm": "Ikkaten ti device",

  "devices.removeDevice": "Ikkaten ti device",

  "devices.removeTitle": "Ikkaten daytoy a device?",

  "devices.removing": "Maiikkaten?",

  "devices.revoke": "I-revoke",

  "devices.revoke.consumed": "Naaramaten dayta a pammatalged. Ikabil manen ti password mo.",

  "devices.revoke.credentialCheckFailed": "Saan a masukimat ti account mo sakbay ti panagbawi. Padasen manen iti mabiit.",

  "devices.revoke.expired": "Nag-expire ti pammatalged. Ikabil manen ti password mo.",

  "devices.revoke.hidePassword": "Ilemmeng ti password",

  "devices.revoke.invalidScope": "Saan nga umanay iti device daytoy a pammatalged. Padasen manen.",

  "devices.revoke.noPassword": "Awan pay ti password ti account mo, isu a saan a mapatalged ditoy daytoy nga aksion. Ipatungpal iti platform administrator ti setup ti account mo.",

  "devices.revoke.notAllowed": "Saanka a mapalubosan a mangbawi iti daytoy a device.",

  "devices.revoke.passwordHint": "Patalgedam a sika daytoy. Saan a maidulin ti password mo iti daytoy a device.",

  "devices.revoke.passwordLabel": "Ti agdama a password mo",

  "devices.revoke.passwordRequired": "Ikabil ti agdama a password mo tapno agtuloy.",

  "devices.revoke.reasonHint": "Uray kasano ket 8 a karakter. Mairekord daytoy iti audit trail.",

  "devices.revoke.reasonTooShort": "Mangikabil iti saan a nababbaba ngem 8 a karakter a rason ti panagbawi.",

  "devices.revoke.showPassword": "Ipakita ti password",

  "devices.revoke.successCurrentDevice": "Nabawi daytoy a browser. Irehistro manen no nakasaganaka a maglako ditoy.",

  "devices.revoke.unavailable": "Saan a mapatalged ti password mo ita. Padasen manen iti mabiit.",

  "devices.revoke.warning": "No mabawi, saanton a makalako daytoy a device. Masapul nga irehistro manen dagiti staff.",

  "devices.revoke.warningCurrentDevice": "Daytoy ti browser nga us-usarem ita. No mabawi, dagus a ma-block ti panaglako ditoy ken masapul nga irehistro mo manen.",

  "devices.revoke.wrongPassword": "Saan nga umanay ti password. Padasen manen.",

  "devices.revokeConfirm": "Kumpirmaen ti revoke",

  "devices.revokeError": "Saan a ma-revoke ti device. Basin masapul ti dugti verification.",

  "devices.revokeReasonLabel": "Rason",

  "devices.revokeReasonRequired": "Isurat iti rason tapno i-revoke daytoy a device.",

  "devices.revokeTitle": "I-revoke ti POS device",

  "devices.revokedOn": "Nabawi",

  "devices.revoking": "Gina-revoke?",

  "devices.status.active": "Aktibo",

  "devices.status.revoked": "Nabawi",

  "devices.statusLabel": "Status",

  "devices.technicalDetails": "Teknikal a detalye",

  "devices.thisBrowserTitle": "This browser",

  "devices.thisDevice": "Daytoy a device",

  "diagnostics.copied": "Copied",

  "diagnostics.copy": "Copy error details",

  "diagnostics.copyFailed": "Copy failed ? select the text below",

  "diagnostics.copyFallbackHint": "Select all and copy manually",

  "diagnostics.copyableReport": "Report ti error a mabalin a kopiaen",

  "diagnostics.dismiss": "Isara",

  "diagnostics.globalHint": "Kopiaem ti report iti baba ken i-paste iti support wenno troubleshooting chat.",

  "diagnostics.globalTitle": "Adda ti napasamak a biddut",

  "diagnostics.loadFailedTitle": "Adda ti napasamak a biddut kabayatan a loadem ti workspace.",

  "diagnostics.reload": "I-reload",

  "diagnostics.technicalDetails": "Technical details",

  "empty.detail": "Umayto dagiti product screens iti sumaruno nga awtorisado a package.",

  "empty.title": "Awan pay ditoy",

  "error.body": "Something went wrong. Try again.",

  "error.detail": "I-reload ti page. Awan ti business data a naidulin iti daytoy a foundation.",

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
  "uiStandards.cancelIconPilotNote": "Locked Cancel icons: CircleX ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Cancel / dismiss. CornerUpLeft ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Cancel and return / abandon edit. X ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Close-only (also shown as minimal Cancel candidate for comparison). ArrowLeft ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Back/navigation.",
  "uiStandards.collapseAll": "Collapse all",
  "uiStandards.expandAll": "Expand all",
  "uiStandards.resetLayout": "Reset layout",
  "uiStandards.tableDemoLede": "Approved ExitsTable reference with search, filter, sort, multi-select, output icons, pagination, Actions, and field-menu inline editing.",
  "uiStandards.tableSimpleTitle": "Simple table",
  "uiStandards.tableSimpleLede": "No search â sticky header, body scroll, pagination, and a sort preview where you choose which columns are sortable. Filter, multi-select, output, Actions, and inline edit stay OFF.",
  "uiStandards.buttonTreatmentsTitle": "Button treatments",
  "uiStandards.buttonTreatmentsLede": "Flat, elevated, and same-family gradient on PRIMARY (and DANGER STRONG separately). Gradient is not for every intent.",
  "uiStandards.buttonCheatTitle": "Cursor shorthand",
  "uiStandards.buttonPilotBadge": "BUTTON STANDARD â APPROVED / LOCKED",
  "uiStandards.buttonPilotLede": "Diamond Full sample is the locked ExItS Button standard. All 8 severities locked (Primary Â· Secondary Â· Success Â· Info Â· Warn Â· Help Â· Danger Â· Contrast). Shared Button; Help/Contrast are first-class intents. See Docs/UI/exits-button-standard.md.",
  "uiStandards.buttonPilotTitle": "Button samples",
  "uiStandards.messagePilotBadge": "MESSAGE STANDARD â APPROVED / LOCKED",
  "uiStandards.messagePilotLede": "Diamond Full sample is the locked ExItS Message standard (includes Secondary Â· Contrast in the severity row). Product uses Notice + useExitsToast. See Docs/UI/exits-message-standard.md.",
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
  "uiStandards.tabsPilotBadge": "TABS STANDARD ÃÂ¢Ã¢âÂ¬Ã¢â¬Â APPROVED / LOCKED",
  "uiStandards.tabsPilotLede": "Canonical ExItS Tabs (ExitsTabs). Seven variants, CountBadge counts, keyboard/ARIA, theme and density from Preferences. APPROVED / LOCKED ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Docs/UI/exits-tabs-standard.md.",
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
  "uiStandards.moduleSubnavPilotBadge": "MODULE SUBNAV ÃÂ¢Ã¢âÂ¬Ã¢â¬Â PILOT / CANDIDATE",
  "uiStandards.moduleSubnavPilotLede": "Canonical ExItS Module Subnav (route destinations inside one module ÃÂ¢Ã¢âÂ¬Ã¢â¬Â not Tabs). Variants, icons, counts, Pill Bar treatments. Theme and density from Preferences. PILOT / CANDIDATE ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Docs/UI/exits-module-subnav-standard.md.",
  "uiStandards.moduleSubnavComparisonTitle": "Variant comparison",
  "uiStandards.moduleSubnavIconsTitle": "Icons",
  "uiStandards.moduleSubnavCountsTitle": "Counts",
  "uiStandards.moduleSubnavPillBarTitle": "Pill bar",
  "uiStandards.moduleSubnavRealWorldTitle": "Real-world examples",
  "uiStandards.moduleSubnavCheatTitle": "Cursor shorthand",
  "uiStandards.moduleSubnavCheatLede": "Pilot vocabulary for Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.actionChipsPilotBadge": "ACTION CHIP ÃÂ¢Ã¢âÂ¬Ã¢â¬Â PILOT / CANDIDATE (Ilokano)",
  "uiStandards.actionChipsPilotLede": "ExItS Action Chip pilot (ExitsChipBar variant=actions + ActionChipBar). Napardas a tignay ken navigation shortcuts ÃÂ¢Ã¢âÂ¬Ã¢â¬Â saan a Tabs, Filters, Module Subnav, wenno Buttons. Theme ken density manipud Preferences. PILOT / CANDIDATE ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Docs/UI/exits-action-chip-standard.md.",
  "uiStandards.actionChipsOverviewTitle": "Semantic overview (Ilo)",
  "uiStandards.actionChipsOverviewLede": "Action vs navigation action vs filter vs button ÃÂ¢Ã¢âÂ¬Ã¢â¬Â agpapada ti label, naisangsangayan ti trabaho.",
  "uiStandards.actionChipsVariantsTitle": "Visual variants (Ilo)",
  "uiStandards.actionChipsVariantsLede": "Soft, outline, ghost, primary treatments, elevated, ken special-use gradient. Agpapada ti label para iti comparison.",
  "uiStandards.actionChipsShapesTitle": "Dagiti sukog",
  "uiStandards.actionChipsShapesLede": "Pill, soft, ken square ÃÂ¢Ã¢âÂ¬Ã¢â¬Â reuse ti locked Chip shape language nga addaan action touch targets.",
  "uiStandards.actionChipsContentTitle": "Content ken states",
  "uiStandards.actionChipsContentLede": "Text, icons, counts, primary emphasis, disabled, ken loading.",
  "uiStandards.actionChipsGroupsTitle": "Action Chip groups (Ilo)",
  "uiStandards.actionChipsGroupsLede": "Inline, wrap, scroll, responsive auto, grid, primary-first, sectioned, overflow, ken mixed button compositions. Amin a pattern ket addaan mobile.",
  "uiStandards.actionChipsRealWorldTitle": "Real-world examples (Ilo)",
  "uiStandards.actionChipsRealWorldLede": "Static Inventory, Purchasing, Stock Count, Returns, ken Staff shortcuts para iti visual comparison. Awan APIs.",
  "uiStandards.actionChipsCheatTitle": "Cursor shorthand (Ilo)",
  "uiStandards.actionChipsCheatLede": "Pilot vocabulary para kadagiti Cursor tasks. PILOT / CANDIDATE.",
  "uiStandards.cardsPilotBadge": "CARD STANDARD ÃÂ¢Ã¢âÂ¬Ã¢â¬Â APPROVED / LOCKED",
  "uiStandards.cardsPilotLede": "Canonical ExItS Card foundation. Treatments, KPI/entity/product patterns, selectable ken status accents, motion. Theme ken density manipud Preferences. APPROVED / LOCKED ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Docs/UI/exits-card-standard.md.",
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
  "uiStandards.cardsCheatLede": "Locked vocabulary para iti Cursor tasks. APPROVED / LOCKED ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Docs/UI/exits-card-standard.md.",
  "uiStandards.chipPilotBadge": "CHIP STANDARD ÃÂ¢Ã¢âÂ¬Ã¢â¬Â APPROVED / LOCKED",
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
  "uiStandards.tablesExtensionPilotBadge": "TABLE STANDARD ÃÂ¢Ã¢âÂ¬Ã¢â¬Â APPROVED / LOCKED",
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
  "exitsTable.range": "{from}ÃÂ¢Ã¢âÂ¬Ã¢â¬Å{to} of {total}",
  "exitsTable.rowsPerPage": "Rows per page",
  "exitsTable.searchProducts": "Search products",
  "exitsTable.selectAll": "Select all visible rows",
  "exitsTable.selectRow": "Select row",
  "exitsTable.selectedCount": "{count} selected",
  "error.title": "Adda ti napasamak a biddut",

  "experience.chooserLabel": "Owner experience",

  "experience.current": "Agdama",

  "experience.deniedDetail": "Awan ti authority ti ti account iti daytoy a screen. Awan mausab ti security role.",

  "experience.deniedTitle": "Saan a available ti experience",

  "experience.manageBusiness": "Manage business",

  "experience.operations": "Operations",

  "workspace.locations": "Locations",

  "workspace.locationsWithCount": "Locations ({count})",

  "workspace.locationCountOne": "1 location",

  "workspace.locationCountMany": "{count} locations",

  "workspace.locationTypeBreakdown": "{retail} Retail ? {warehouse} Warehouse",

  "experience.warehouseOperations": "Warehouse operations",

  "experience.securityRole": "Security role",

  "experience.startSelling": "Sugdi ti panagilako",

  "foundation.lede": "Pundasion ti React client",

  "foundation.next": "Online-first ti static PWA shell. Saan pay a available ti panagilako nga offline.",

  "foundation.scope": "Daytoy ti kandidato a Mobile Client iti masakbayan. Awan ti authentication, workspace, panagilako, wenno offline finance iti daytoy a package.",

  "foundation.title": "Pinoy Business POS",

  "home.badge": "Nakasagana",

  "home.body": "Aktibo ti browser session ken workspace binding. Available ti catalog, session cart, ken online cash checkout.",

  "home.emptyDetail": "Lukatan dagiti POS operations manipud iti daytoy a workspace shell.",

  "home.emptyTitle": "Agtuloy ditoy",

  "home.lede": "Agtultuloy ti foundation kalpasan ti browser session ken workspace binding.",

  "home.scope": "Suportaran ti online checkout ti Cash, GCash, ken Utang; available ti void kadagiti managers.",

  "home.title": "Nakasagana ti workspace",

  "inventory.adjustIn": "Paaduem (In)",

  "inventory.adjustOut": "Pabassiten (Out)",

  "inventory.adjustQuantity": "Quantity",

  "inventory.applyAdjustment": "I-apply ti adjustment",

  "inventory.applyDecrease": "I-apply ti decrease",

  "inventory.applyIncrease": "I-apply ti increase",

  "inventory.backList": "Agsubli iti inventory",

  "inventory.backOps": "Agsubli iti operations",

  "inventory.customFrom": "Manipud",

  "inventory.customRangeInvalid": "Agpili ti umiso a From ken To date.",

  "inventory.customTo": "Agingga",

  "inventory.detailLede": "I-enable ti tracking, lukatan ti stock, i-adjust, ken kitaen ti movements.",

  "inventory.direction": "Direksyon iti adjustment",

  "inventory.disable": "I-disable ti tracking (masapul zero on hand)",

  "inventory.empty": "Awan ti products",

  "inventory.emptyDetail": "Naynayon nga umuna ti products, kalpasanna i-track ti stock ditoy.",

  "inventory.emptyAddProduct": "Naynayon ti umuna a product",

  "inventory.enable": "I-enable ti tracking",

  "inventory.expirationDate": "Expiration date",

  "inventory.expirationDateRequired": "Gimasapul ti expiration date iti daytoy a stock change.",

  "inventory.expirationEmpty": "Awan ti lots iti daytoy a window",

  "inventory.expirationEmptyDetail": "Padasen ti laing window wenno search, wenno kitaen ti product inventory detail.",

  "inventory.expirationLede":

    "Kitaen ti expired ken near-expiry lots. I-write off ti expired stock iti Waste / Loss no ma-confirm ti physical quantity.",

  "inventory.viewProduct": "Kitaen",

  "inventory.writeOffExpired": "I-write off",

  "inventory.expirationTitle": "Mo-expire a stock",

  "inventory.expiredQty": "Nag-expire",

  "inventory.expiryCountExpired": "Expired lots: {count}",

  "inventory.expiryCountNear": "Near expiry lots: {count}",

  "inventory.expiryCounts": "Expired lots: {expired} ÃâÃÂ· Near expiry lots: {near}",

  "inventory.expiryWindow": "Ipakita ti window",

  "inventory.filterAll": "Amin",

  "inventory.filterTracked": "Tracked",

  "inventory.filterUntracked": "Not tracked",

  "inventory.lede": "Naka-off by default ti tracking. Ti untracked saan a pasabot a out of stock.",

  "inventory.manageScopeHint": "Inventory management includes stock use, waste / write-off, production, stock counts, transfers, and adjustments.",

  "inventory.viewOnlyHint": "View only. Recording stock use, waste, production, counts, transfers, and adjustments needs inventory management.",

  "inventory.loadMore": "Karga pa",

  "inventory.loadingMore": "Agkarkarga pa?",

  "inventory.lotNumberOptional": "Lot number (opsional)",

  "inventory.lotRequired": "Agpili iti lot para iti daytoy a pagkunhod.",

  "inventory.lots": "Lots",

  "inventory.lotsEmpty": "Awan pay ti lots a adda stock.",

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

  "inventory.movements": "Kasaysayan iti movement",

  "inventory.movementCol.when": "Idi/Siino",

  "inventory.movementCol.qty": "Qty",

  "inventory.movementCol.type": "Klase",

  "inventory.movementCol.batch": "Expiry / Lot",

  "inventory.nearExpiryQty": "Hapit mo-expire",

  "inventory.notFound": "Awan makita ti inventory account.",

  "inventory.notTracked": "Awan i-track",

  "inventory.onHand": "Adda stock",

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
  "inventory.expirySaleOverride.search": "Search categoriesâ¦",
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

  "inventory.viewReservations": "Kitaen dagiti reservations",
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
  "stockStatus.colReservedHint": "Held for sales and customer orders  not free to sell again.",
  "stockStatus.colCommittedHint": "Committed to approved branch stock requests still remaining to dispatch.",
  "stockStatus.colAvailableHint": "Free to sell or allocate after reserved, committed, and non-sellable quantities.",
  "stockStatus.colDamagedHint": "Damaged quantity set aside from sellable stock.",
  "stockStatus.colHoldHint": "Quantity awaiting return inspection or review at this branch.",
  "stockStatus.colPendingReturnHint": "Return quantity in progress back to the source branch.",
  "stockStatus.colExpiredHint": "Past expiry and no longer sellable.",
  "stockStatus.colSaleBlockedHint": "Near expiry and blocked from sale by the branch expiry policy.",
  "stockStatus.colIncomingHint": "Inbound quantity in transit to this branch.",
  "stockStatus.colInTransitOutHint": "Outbound quantity in transit from this branch.",
  "stockStatus.mobileMetrics": "{onHand} on hand Â· {committed} committed Â· {available} available {uom}",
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

  "inventory.reservationsLoading": "Loading reservationsâ¦",

  "inventory.reservationsEmpty": "Awan ti active reservations",

  "inventory.reservationsEmptyDetail": "Agparang ditoy ti reserved stock no adda purchase orders a manghold iti inventory.",
  "inventory.commitmentsLoading": "Loading commitmentsâ¦",
  "inventory.commitmentsEmpty": "No active commitments",
  "inventory.commitmentsEmptyDetail": "Reservations and in-transit transfers will appear here.",
  "inventory.commitmentsGroupReservations": "Reservations",
  "inventory.commitmentsGroupInTransit": "In transit",
  "inventory.inTransitOutbound": "In transit out",
  "inventory.inTransitInbound": "In transit in",
  "inventory.transferRoute": "{from} â {to}",
  "inventory.reservationTypeTemporary": "Temporary proposal",
  "inventory.reservationTypeTransferOutbound": "Transfer out",
  "inventory.reservationTypeTransferInbound": "Transfer in",
  "inventory.reservationStatusInTransit": "In transit",

  "inventory.reservationTypeConfirmed": "Confirmed order",

  "inventory.reservationStatusTemporary": "Temporary",

  "inventory.reservationStatusConfirmed": "Confirmed",

  "inventory.reservationExpires": "Expires {when}",

  "inventory.reservationCreated": "Created {when}",

  "inventory.viewPurchaseOrder": "Kitaen ti purchase order",

  "inventory.onHandAtBranch": "Stock iti {branch}: {qty} {uom}",

  "inventory.organizationInventory": "Organization inventory",

  "inventory.organizationOnHand": "Organization on hand: {qty} {uom}",

  "inventory.organizationReserved": "Reserved: {qty}",

  "inventory.organizationAvailable": "Available: {qty}",

  "inventory.accessibleInventory": "Maserrekan nga imbentario",

  "inventory.accessibleOnHand": "Maserrekan nga adda: {qty} {uom}",

  "inventory.accessibleReserved": "Nakareserba: {qty}",

  "inventory.accessibleAvailable": "Magamit: {qty}",

  "inventory.accessibleScopeNote": "Ramanenna laeng dagiti sanga a mabalinmo a serrekan, saan a ti intero nga organisasion.",

  "inventory.areaBreakdown": "By area",

  "inventory.branchBreakdown": "By branch",

  "inventory.branchBreakdownMetrics": "{onHand} on hand ?? {reserved} reserved ?? {available} available",

  "inventory.branchNameUnknown": "Di ammo a branch",

  "inventory.thisBranch": "daytoy a branch",

  "inventory.branchBreakdownRow": "{branch}: {onHand} on hand / {reserved} reserved / {available} available",

  "inventory.branchScope": "Branch: {name}",

  "inventory.open": "Inventory",

  "inventory.openExpiring": "Mo-expire a stock",

  "inventory.openStockUse": "Stock Use",

  "inventory.openWasteLoss": "Waste / Loss",

  "inventory.openStockCount": "Stock Count",

  "inventory.openTransfers": "Transfers",

  "inventory.openProduction": "Produksion",

  "inventory.recordStockUse": "I-record ang stock use",

  "inventory.recordWasteLoss": "I-record ti waste / loss",

  "inventory.openingExpiryHint": "Masapul kung ti opening quantity dakdakkel ngem zero para iti expiry-tracked products.",

  "inventory.openingHint": "Ibili iti 0 tapno ma-enable iti zero a awan ti opening movement.",

  "inventory.openingQuantity": "Opening quantity (base units)",

  "inventory.openingQuantityOptional": "Opening quantity (optional)",

  "inventory.enableTracking": "Enable inventory tracking",

  "inventory.addOpeningStock": "Add opening stock",

  "inventory.addOpeningStockTitle": "Opening stock idiay {location}",

  "inventory.openingVsPurchaseHint": "Usaren ti opening stock para iti inventory nga addaen. Para iti baro a gatangen, usaren ti Receive stock.",

  "inventory.addOpeningStockHint":

    "I-record ti stock nga addaen ditoy a location no mai-set up.",

  "inventory.unitPurchaseCost": "Presyo ti gumatang kada unit",

  "inventory.stockValue": "Pateg ti stock",

  "inventory.currentSellingPrice": "Agdama a selling price",

  "inventory.sellingPriceBranch": "Presyo ti branch",

  "inventory.sellingPriceOrganization": "Presyo ti organisasion",

  "inventory.purchaseCostZeroMargin": "Awan ti gross margin iti agdama a selling price.",

  "inventory.purchaseCostHigherThanSelling":

    "Nangatngato ti purchase cost ngem ti agdama a selling price.",

  "inventory.purchaseCostHigherBy": "Nangatngato ti purchase cost iti {amount} ngem ti agdama a selling price.",

  "inventory.reviewSellingPrice": "Kitaen ti selling price",

  "inventory.reason": "Rason",

  "inventory.reasonRequired": "Masapul ti rason para iti stock adjustments.",

  "inventory.search": "Pangita iti inventory",

  "inventory.searchExpiring": "Pangita iti mo-expire a lots",

  "inventory.selectLot": "Lot a pakunhuron",

  "inventory.selectLotPlaceholder": "Agpili iti lot",

  "inventory.sellable": "Mailako",

  "inventory.statusExpired": "Nag-expire",

  "inventory.statusExpiresInDays": "Mo-expire iti {days} a adlaw",

  "inventory.statusExpiresToday": "Mo-expire karong adlawa",

  "inventory.statusOk": "OK",

  "inventory.statusGood": "Good",

  "inventory.enableExpirationTracking": "I-enable ti expiration tracking",

  "inventory.disableExpirationTracking": "I-disable ti tracking",

  "inventory.expirationTrackingOn": "Expiration tracking ON",

  "inventory.expirationTrackingOff": "Expiration tracking OFF",

  "inventory.expirationTrackingOnWithWarning": "Expiration tracking ON ÃâÃÂ· {days}-day warning",

  "inventory.expirationTrackingEnabled": "Na-enable ti expiration tracking.",

  "inventory.expirationTrackingDisabled": "Na-disable ti expiration tracking.",

  "inventory.manageExpirationSettings": "I-manage ti expiration settings",

  "inventory.expirationSettingsTitle": "Expiration settings",
  "inventory.expirationSettingsTitleWithBranch": "Expiration tracking Â· {branchName}",
  "inventory.expirationSettingsEnableHint":
    "I-on ti expiration tracking tapno mairekord ti expiry dates dagiti stock lots ken near-expiry warnings.",

  "inventory.expirationSetupRequired": "Missing expiry",

  "inventory.expirationSetupRequiredDetail":

    "Matrack ti expiration daytoy a product ken adda stock on hand, ngem awan pay ti assigned a stock lots. Mag-assign ti expiry dates tapno agtugma iti agdama nga on-hand quantity.",

  "inventory.expirationPendingSummary":

    "{qty} {uom} on hand ket masapul ti expiry dates sakbay a maipakita ti Good / Near expiry / Expired.",

  "inventory.assignExpirationDates": "Assign expiry",

  "inventory.expirationLotsAssigned": "Na-assign ti expiration dates.",

  "inventory.viewStockLots": "Kitaen ti stock lots",

  "inventory.saveNearExpiryWarning": "I-save ti near-expiry warning",

  "inventory.expirationWarningSaved": "Na-save ti near-expiry warning.",

  "inventory.expirationWarningDaysInvalid": "Iserrek ti near-expiry warning a saan a bumaba iti 1 nga aldaw.",

  "inventory.enableExpirationCopy":

    "Daytoy a product ket addaanen ti {qty} {uom} on hand. I-assign nga umuna dagiti expiry dates iti existing stock sakbay nga i-enable ti tracking.",

  "inventory.enableExpirationCurrentStock": "Agdama a stock",

  "inventory.enableExpirationQuantity": "Quantity",

  "inventory.enableExpirationExpiry": "Expiry date",

  "inventory.enableExpirationLotOptional": "Batch / Lot number (optional)",

  "inventory.enableExpirationAddRow": "Agnayon iti sabali nga expiry/batch",

  "inventory.enableExpirationAllocated": "Allocated {allocated} / {onHand}",

  "inventory.enableExpirationRemaining": "Natda: {remaining}",

  "inventory.enableExpirationOverAllocated":

    "Ti allocated a {allocated} ket nalablabas iti on-hand ({onHand}). Ibabaan dagiti lot quantities.",

  "inventory.enableExpirationQuantityMax": "Max {max} para iti daytoy a row",

  "inventory.enableExpirationSubmitHint":

    "Isurat dagiti expiry dates ken i-allocate ti eksakto a {onHand} {uom} tapno ma-save.",

  "inventory.enableExpirationExpiryRequiredHint":

    "Kompletoen ti quantity. Isurat ti expiry date iti tunggal lot tapno ma-save.",

  "inventory.enableExpirationAddDisabledHint":

    "Na-allocateen amin a on-hand stock. Ibabaan nga umuna ti quantity ti maysa a lot tapno makainayon iti sabali nga expiry/batch.",

  "inventory.enableExpirationSubmit": "Mag-assign ti expiration dates",

  "inventory.enableExpirationCancel": "Cancel",

  "inventory.enableExpirationPastWarning": "Napalabasen daytoy nga expiry date.",

  "inventory.enableExpirationRemoveRow": "Ikkat??n",

  "inventory.disableExpirationBlocked":

    "Mabalin laeng a ma-off ti expiration tracking no awan ti natda a stock ti product.",

  "inventory.nearExpiryWarningLabel": "Near-expiry warning",

  "inventory.daysUnit": "adlaw",

  "inventory.stockAdjustment": "Stock adjustment",

  "inventory.adjustingAtBranch": "Adjusting stock at: {name}",

  "inventory.stockDetails": "Stock details",

  "inventory.expirationDateRequiredLabel": "Expiry date",

  "inventory.batchLotNumber": "Batch / Lot number",

  "inventory.stockInExpiryHint":

    "Mairekord ti expiry iti tunggal stock lot gapu ta mabalin a naiduma ti expiry date iti tunggal delivery.",

  "inventory.deductFrom": "Deduct from",

  "inventory.deductAutoFefo": "Automatiko a usaren ti earliest-expiring stock",

  "inventory.deductChooseLot": "Agpili iti specific stock lot",

  "inventory.deductAutoHint":

    "Usaren ti stock a umuna nga ag-expire malaksid no agpili ka iti lot. Earliest expiry first (FEFO).",

  "inventory.adjustQuantityRequired": "Quantity",

  "inventory.quantityRequired": "Isurat ti quantity a dakdakkel ngem zero.",

  "inventory.lotQuantityExceeded":

    "Saan a mabalin a lumabis ti quantity iti available amount ti napili a lot.",

  "inventory.addStock": "Manginayon iti stock",

  "inventory.addStockHint":

    "Stock correction ??? not a purchase. Use Direct Buy or PO receive to record purchase cost.",

  "inventory.expirationInventory": "Expiration inventory",

  "inventory.onHandSummary": "on hand",

  "inventory.stockLots": "Stock lots",

  "inventory.lotsEmptyHint": "Makita ti expiry details no madawat ti stock.",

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

  "orders.deliveryAreaEmpty": "Awan ti naka-configure a delivery areas daytoy a branch.",

  "orders.deliveryAreaRequired": "Agpili iti delivery area para iti branch.",

  "stockUse.title": "Stock Use",

  "stockUse.lede": "I-record ti stock a naaramat ti negosyo ket awan sale.",

  "stockUse.history": "Pakasaritaan ti Stock Use",

  "stockUse.recordUse": "I-record ti use",

  "stockUse.recordTitle": "I-record ti Stock Use",

  "stockUse.detailLede": "Stock a naaramat ti negosyo.",

  "stockUse.backList": "Agsubli iti Stock Use",

  "stockUse.reason": "Rason",

  "stockUse.reason.internalOperations": "Operasion ti negosyo",

  "stockUse.reason.staffUse": "Usar ti staff",

  "stockUse.reason.sampleOrTesting": "Sample / testing",

  "stockUse.reason.other": "Sabali",

  "stockUse.notes": "Dagiti nota",

  "stockUse.notesOptional": "Opsional",

  "stockUse.quantityUsed": "Kaadu a naaramat",

  "stockUse.available": "Available",
  "stockUse.remaining": "Nabati",

  "stockUse.addProduct": "Agnayon ti product",

  "stockUse.removeLine": "Ikkaten",

  "stockUse.usedByBusiness": "Naaramat ti negosyo",

  "stockUse.notASale": "Saan daytoy nga agaramid iti sale.",

  "stockUse.insufficientStock": "Awan ti umanay a stock",

  "stockUse.onlyAvailable": "{quantity} laeng ti available.",

  "stockUse.recordedSuccessfully": "Naballigi a nai-record",

  "stockUse.reference": "Reference",

  "stockUse.usedStock": "Naaramat a stock",

  "stockUse.filterInternalUse": "Internal use",

  "stockUse.filterAllStock": "Amin a stock",

  "stockUse.searchProducts": "Agbirok kadagiti product",

  "stockUse.empty": "Awan pay stock use",

  "stockUse.emptyDetail": "I-record ditoy ti stock a naaramat ti negosyo.",

  "stockUse.draftEmpty": "Agnayon iti maysa a product.",

  "stockUse.noProducts": "Awan ti nasarakan a product",

  "stockUse.noProductsDetail": "Padasem ti sabali a search wenno All stock.",

  "stockUse.loading": "Agload ti stock use?",

  "stockUse.errorTitle": "Stock Use",

  "stockUse.loadFailed": "Saan a ma-load ti stock use.",

  "stockUse.notFound": "Saan a makita ti stock use.",

  "stockUse.manageDenied": "Awan ti permiso mo nga ag-record ti stock use.",

  "stockUse.offline": "Masapul ti online connection ti stock use.",

  "stockUse.invalidQuantity": "Ikabil ti quantity a nangatngato ngem zero.",

  "stockUse.saveFailed": "Saan a ma-record ti stock use.",

  "stockUse.recording": "Ag-record?",

  "stockUse.void": "I-void",

  "stockUse.voiding": "Ag-void???",

  "stockUse.voidConfirm": "I-void daytoy a stock use ken isubli ti inventory?",

  "stockUse.voidFailed": "Saan a ma-void ti stock use.",

  "stockUse.status.posted": "Posted",

  "stockUse.status.voided": "Voided",

  "stockUse.linesCount": "{count} items",

  "stockUse.estimatedCost": "Nakarkulo a stock cost",

  "stockUse.prevPage": "Previous",

  "stockUse.nextPage": "Next",

  "stockUse.pageOf": "Page {page} of {pages}",

  "wasteLoss.title": "Waste / Loss",

  "wasteLoss.lede": "I-record ti spoiled, expired, damaged, wenno awan a stock a saan a mangaramid ti sale.",

  "wasteLoss.history": "Historiana ti Waste / Loss",

  "wasteLoss.recordWasteLoss": "I-record ti waste / loss",

  "wasteLoss.recordTitle": "I-record ti Waste / Loss",

  "wasteLoss.recordExpiredTitle": "I-record ti expired stock",

  "wasteLoss.detailLede": "Stock a na-write off kas waste wenno loss.",

  "wasteLoss.backList": "Agsubli iti Waste / Loss",

  "wasteLoss.backToExpiration": "Agsubli iti Expiration",

  "wasteLoss.lotLabel": "Lot",

  "wasteLoss.expiredOn": "Expired",

  "wasteLoss.availableInLot": "Available iti daytoy a lot",

  "wasteLoss.confirmPhysicalQuantity":

    "I-confirm ti physical quantity sakbay nga i-record. Ma-record ti napili a kaadu kas expired waste.",

  "wasteLoss.noStockRemainsInLot": "Awanen ti stock iti daytoy a lot.",

  "wasteLoss.lotNoLongerAvailable": "Saanen a available daytoy a lot.",

  "wasteLoss.lotNoLongerExpired":

    "Saanen a marked as expired daytoy a lot. Kitaen ti reason ken quantity sakbay nga i-record.",

  "wasteLoss.expiredWriteOffHint":

    "Naka-set iti Expired ti reason para iti daytoy a lot. Mabalinmo nga baliwan no nasaysayaat ti sabali a waste reason.",

  "wasteLoss.reason": "Rason",

  "wasteLoss.reason.spoiled": "Spoiled",

  "wasteLoss.reason.expired": "Expired",

  "wasteLoss.reason.damaged": "Damaged",

  "wasteLoss.reason.broken": "Broken",

  "wasteLoss.reason.spillage": "Spillage",

  "wasteLoss.reason.missingOrShrinkage": "Missing / shrinkage",

  "wasteLoss.reason.other": "Sabali",

  "wasteLoss.notes": "Dagiti nota",

  "wasteLoss.notesOptional": "Opsional",

  "wasteLoss.notesRequired": "Masapul dagiti nota no Other ti rason.",

  "wasteLoss.notesRequiredPlaceholder": "Masapul para iti Other",

  "wasteLoss.quantityWasted": "Kaadu",

  "wasteLoss.available": "Available",
  "wasteLoss.remaining": "Nabati",

  "wasteLoss.addProduct": "Manginayon ti produkto",

  "wasteLoss.removeLine": "Ikkaten",

  "wasteLoss.wastedStock": "Wasted stock",

  "wasteLoss.lines": "Dagiti linya",

  "wasteLoss.notASale": "Saan daytoy a mangaramid ti sale.",

  "wasteLoss.insufficientStock": "Kurang ti stock",

  "wasteLoss.onlyAvailable": "{quantity} laeng ti available.",

  "wasteLoss.recordedSuccessfully": "Naballigi a nai-record",

  "wasteLoss.reference": "Reference",

  "wasteLoss.searchProducts": "Agbiruk kadagiti produkto",

  "wasteLoss.empty": "Awan pay waste / loss",

  "wasteLoss.emptyDetail": "I-record ditoy ti spoiled, expired, wenno damaged stock.",

  "wasteLoss.draftEmpty": "Manginayon iti maysa a produkto.",

  "wasteLoss.noProducts": "Awan ti nabirukan a produkto",

  "wasteLoss.noProductsDetail": "Padasen ti sabali a panagbiruk.",

  "wasteLoss.loading": "Agkarga ti waste / loss???",

  "wasteLoss.errorTitle": "Waste / Loss",

  "wasteLoss.loadFailed": "Saan a ma-load ti waste / loss.",

  "wasteLoss.notFound": "Saan a mabirukan ti waste / loss.",

  "wasteLoss.manageDenied": "Awan ti permiso mo nga ag-record ti waste / loss.",

  "wasteLoss.offline": "Masapul ti online connection ti waste / loss.",

  "wasteLoss.invalidQuantity": "Isurat ti quantity a dakkel ngem zero.",

  "wasteLoss.saveFailed": "Saan a ma-record ti waste / loss.",

  "wasteLoss.recording": "Agre-record???",

  "wasteLoss.void": "I-void",

  "wasteLoss.voiding": "Ag-void???",

  "wasteLoss.voidConfirm": "I-void daytoy a waste / loss ken isubli ti inventory?",

  "wasteLoss.voidFailed": "Saan a ma-void ti waste / loss.",

  "wasteLoss.status.posted": "Posted",

  "wasteLoss.status.voided": "Voided",

  "wasteLoss.linesCount": "{count} a items",

  "wasteLoss.estimatedCost": "Tantia a cost",

  "wasteLoss.costStatus": "Cost status",

  "wasteLoss.costComplete": "Complete",

  "wasteLoss.costPartial": "Partial",

  "wasteLoss.costUnavailable": "Unavailable",

  "wasteLoss.costPartialDetail": "Adda dagiti line cost a unavailable.",

  "wasteLoss.costUnavailableDetail": "Unavailable ti cost para iti daytoy a rekord.",

  "wasteLoss.lineCostUnavailable": "Cost unavailable",

  "wasteLoss.selectLot": "Pilien ti lot",

  "wasteLoss.lotRequired": "Pilien ti lot para kadagiti expiry-tracked products.",

  "wasteLoss.lotQuantityExceeded": "{quantity} laeng ti available iti napili a lot.",

  "wasteLoss.expiredLotsFirst": "Umuna dagiti expired lots. Pilien ti lot nga i-write off.",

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

  "transfer.filter.incoming": "Sumrek",

  "transfer.filter.outgoing": "Rummuar",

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
  "transfer.remainingDecisionSummary": "{products} products Â· {units} units need a decision",
  "transfer.remainingDecisionSummaryOne": "1 product Â· {units} units need a decision",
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

  "transfer.lede": "Iyalis ti stock iti nagbaetan dagiti branch iti organisasionyo.",

  "transfer.linesCount": "{count} items",

  "transfer.loadFailed": "Could not load transfers.",

  "transfer.loading": "Loading transfers...",

  "transfer.lot": "Lot",

  "transfer.lotRequired": "Select a source lot for expiration-tracked products.",

  "transfer.manageDenied": "You do not have permission to manage inventory transfers.",

  "transfer.new": "Baro a transfer",

  "transfer.newLede": "Create a draft transfer from your current branch, then dispatch when ready.",

  "transfer.newTitle": "New Inventory Transfer",

  "transfer.nextPage": "Next",

  "transfer.noProducts": "No matching tracked products",

  "transfer.noProductsDetail": "Only active tracked products can be transferred.",

  "transfer.notes": "Notes",

  "transfer.notesOptional": "Optional",

  "transfer.notFound": "Transfer was not found.",

  "transfer.offline": "Masapul ti online connection ti inventory transfers.",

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
  "transfer.decision.acceptedNoReplacement": "Accepted â no replacement",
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
    "{expected} â actual {actual} ({qty}) Â· {custody} Â· {followUp}",
  "transfer.exceptionConfirmStockHint":
    "Source will restore expected stock and deduct actual; destination will hold the exception qty until return or inspection.",
  "transfer.exceptionDispatchReturn": "Send back to source",
  "transfer.exceptionDispatchReturnWithProduct": "Send back {qty} {product}",
  "transfer.exceptionReturnSent": "Sent",
  "transfer.exceptionReturnSentWithProduct": "Sent {qty} {product}",
  "transfer.exceptionReceiveReturn": "Receive return",
  "transfer.exceptionReceiveReturnWithProduct": "Receive {qty} {product}",
  "transfer.exceptionReturnInTransitStatus": "Return in transit",
  "transfer.exceptionReturnInTransitLine": "{qty} {product} â {branch}",
  "transfer.exceptionWaitingForReturn": "Waiting for return",
  "transfer.exceptionIncomingReturn": "Incoming return",
  "transfer.exceptionIncomingReturnLine": "{qty} {product} â {branch}",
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
  "transfer.followUp.none": "â",
  "transfer.closedShort": "Closing short",
  "transfer.closeRemainder": "Close remaining",
  "transfer.closeRemainderTitle": "Close remaining quantity?",
  "transfer.closeRemainderBody":
    "Record why the outstanding quantity will not be received. This closes the transfer with a discrepancy.",
  "transfer.closeRemainderConfirm": "Close remaining",
  "transfer.closingRemainder": "Closingâ¦",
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

  "transfer.status.inTransit": "Agdaldallan",

  "transfer.status.partiallyReceived": "Partially received",

  "transfer.status.received": "Received",
  "transfer.status.closedWithDiscrepancy": "Discrepancy",
  "transfer.byPartiallyReceived": "Partially received by {name}",
  "transfer.byClosedWithDiscrepancy": "Closed by {name}",

  "transfer.title": "Dagiti Inventory Transfer",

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

  "stockCount.title": "Stock Count",

  "stockCount.lede": "Bilangen ti physical stock ken i-reconcile dagiti paggigiddan iti inventory ti organisasion.",

  "stockCount.orgScopeNote": "Stock count para iti {name}. No malpas, ma-adjust ti branch; ti org total agbaliw laeng babaen ti variance.",

  "stockCount.branchRequired": "Agpili iti workspace branch sakbay mangrugi ti stock count.",

  "stockCount.new": "Baro a stock count",

  "stockCount.newTitle": "New Stock Count",

  "stockCount.newLede": "Choose products, save a draft, then start counting.",

  "stockCount.createFirst": "Create your first stock count",

  "stockCount.backList": "Back to Stock Counts",

  "stockCount.backToCount": "Back to count",

  "stockCount.countPeriod": "Panawen ti bilang",

  "stockCount.period.weekly": "Inalinawag",

  "stockCount.period.monthly": "Inabulan",

  "stockCount.period.quarterly": "Kada tallo a bulan",

  "stockCount.period.annual": "Tinawen",

  "stockCount.period.custom": "Naisangsangayan",

  "stockCount.fieldTitle": "Nagan ti bilang",

  "stockCount.titleSuggestedHint": "Nasingasing a nagan ??? mabalinmo nga edit.",

  "stockCount.titleRequired": "Enter a title for this stock count.",

  "stockCount.countDate": "Count date",

  "stockCount.countNumber": "Count number",

  "stockCount.draftNumber": "Draft",

  "stockCount.notes": "Notes",

  "stockCount.notesOptional": "Optional",

  "stockCount.productsToCount": "Products to count",

  "stockCount.products": "products",

  "stockCount.addProducts": "Add products",

  "stockCount.addProduct": "Add",

  "stockCount.alreadyAdded": "Added",

  "stockCount.removeProduct": "Remove",

  "stockCount.countAll": "Count all tracked products",

  "stockCount.countAllCapped": "Only the first {max} tracked products were added (server limit).",

  "stockCount.loadingAll": "Loading products?",

  "stockCount.noTrackedProducts": "No tracked inventory products were found.",

  "stockCount.maxLines": "A stock count can include at most {max} products.",

  "stockCount.searchProducts": "Search by name, SKU, or barcode",

  "stockCount.searchCountNumber": "Search count number",

  "stockCount.searchWithinCount": "Search products in this count",

  "stockCount.saveDraft": "Save draft",

  "stockCount.saving": "Saving?",

  "stockCount.saveFailed": "Could not save stock count.",

  "stockCount.draftEmpty": "Add at least one tracked product.",

  "stockCount.empty": "No stock counts yet",

  "stockCount.emptyDetail": "Create a stock count to reconcile physical inventory.",

  "stockCount.loading": "Loading stock counts?",

  "stockCount.errorTitle": "Stock Count",

  "stockCount.loadFailed": "Could not load stock counts.",

  "stockCount.notFound": "Stock count was not found.",

  "stockCount.manageDenied": "You do not have permission to manage stock counts.",

  "stockCount.offline": "Masapul ti online connection ti stock count.",

  "stockCount.actionFailed": "Could not update stock count.",

  "stockCount.invalidQuantity": "Enter a quantity of zero or greater.",

  "stockCount.allMustBeCounted": "Enter a physical count for every product before completing.",

  "stockCount.noProducts": "No matching inventory products",

  "stockCount.noProductsDetail": "Only tracked products can be counted. Try another search.",

  "stockCount.noMatchingLines": "No matching lines",

  "stockCount.noMatchingLinesDetail": "Try another search or filter.",

  "stockCount.status.draft": "Draft",

  "stockCount.status.inProgress": "Maproseso",

  "stockCount.status.completed": "Nalpas",

  "stockCount.status.cancelled": "Nakansela",

  "stockCount.filter.all": "All",

  "stockCount.filter.status": "Status",

  "stockCount.filter.lines": "Line filters",

  "stockCount.filter.notCounted": "Not counted",

  "stockCount.filter.hasDifference": "Has difference",

  "stockCount.filter.matched": "Matched",

  "stockCount.linesCount": "{count} products",

  "stockCount.productsWithDifferences": "{count} with differences",

  "stockCount.started": "Started",

  "stockCount.completed": "Completed",

  "stockCount.cancelled": "Cancelled",

  "stockCount.prevPage": "Previous",

  "stockCount.nextPage": "Next",

  "stockCount.pageOf": "Page {page} of {pages}",

  "stockCount.edit": "Edit",

  "stockCount.editProductsHint": "To change which products are on this draft, remove products below or create a new count.",

  "stockCount.start": "Rugian ti stock count",

  "stockCount.startConfirm": "Start stock count?\n\nCurrent system quantities will be captured as the reference quantities for this count.\nYou can then enter the quantities physically counted.",

  "stockCount.cancel": "Cancel stock count",

  "stockCount.cancelConfirm": "Cancel stock count?\n\nThe count will be kept in history as Cancelled and inventory will not be adjusted.",

  "stockCount.saveProgress": "Save progress",

  "stockCount.reviewComplete": "Review & complete",

  "stockCount.reviewTitle": "Stock Count Review",

  "stockCount.reviewLede": "Confirm differences before inventory is adjusted.",

  "stockCount.complete": "Kompletoen ti stock count",

  "stockCount.completing": "Completing?",

  "stockCount.completeConfirm": "Completing this stock count will adjust inventory to the physical quantities entered.",

  "stockCount.product": "Product",
  "stockCount.unit": "Unit",
  "stockCount.systemStock": "System stock",

  "stockCount.systemQuantity": "System quantity",

  "stockCount.physicalCount": "Physical a bilang",

  "stockCount.countedQuantity": "Counted quantity",

  "stockCount.difference": "Paggigiddan",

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

  "production.title": "Produksion",

  "production.lede": "Aramiden dagiti produkto manipud kadagiti material ken kitaen ti history.",

  "production.homeProduce": "Aramiden",

  "production.homeSetups": "Recipes",

  "production.homeHistory": "History",

  "production.offline": "Masapul ti online a connection ti produksion.",

  "production.onlineOnly": "Online-only ti produksion.",

  "production.errorTitle": "Produksion",

  "production.manageDenied": "Awan ti permisoyo a mangimaton iti produksion.",

  "production.loading": "Agkarga ti produksion???",

  "production.backHome": "Agsubli iti Produksion",

  "production.backSetups": "Back to Recipes",

  "production.backRuns": "Agsubli iti History",

  "production.setups.title": "Dagiti setup ti produksion",

  "production.setups.lede": "Ipakaammo no ania a material ti mangaramid iti produkto.",

  "production.setups.detailLede": "Resipe / definition ti produksion.",

  "production.setups.formLede": "Pilien ti output a produkto ken dagiti material.",

  "production.setups.empty": "Awan pay ti setup ti produksion",

  "production.setups.emptyDetail": "Mangaramid nga umuna iti setup sakbay nga agprodyus.",

  "production.setups.new": "Baro a setup",

  "production.setups.edit": "Baliwan ti setup",

  "production.setups.name": "Nagan ti setup",

  "production.setups.outputProduct": "Output a produkto",

  "production.setups.outputQuantity": "Kaadu ti output",

  "production.setups.materials": "Dagiti material",

  "production.setups.addMaterial": "Inayon ti material",

  "production.setups.addIngredient": "+ Inayon ti sangkap",
  "production.setups.closeIngredientPicker": "Irikep",
  "production.setups.tableIngredient": "Sangkap",
  "production.setups.tableQty": "Kaadu",
  "production.setups.tableUnit": "Unit",
  "production.setups.tableAvailable": "Available",
  "production.setups.tableActions": "Dagiti aksion",
  "production.setups.availableShort": "Available {qty} {uom}",

  "production.setups.removeMaterial": "Ikkaten",

  "production.setups.materialQuantity": "Kaadu ti material",

  "production.setups.search": "Biruken ti setup",

  "production.setups.searchOutput": "Biruken ti output a produkto",

  "production.setups.searchMaterial": "Biruken ti material",

  "production.setups.componentsCount": "{count} a material",

  "production.setups.revision": "Rev {revision}",

  "production.setups.revisionLabel": "Revision",

  "production.setups.setActive": "I-activate",

  "production.setups.setInactive": "I-deactivate",

  "production.setups.save": "Idulin ti setup",

  "production.setups.saving": "Agidulin???",

  "production.setups.saveFailed": "Saan a maidulin ti setup ti produksion.",

  "production.setups.loadFailed": "Saan a makarga dagiti setup ti produksion.",

  "production.setups.notFound": "Saan a nabirukan ti setup ti produksion.",

  "production.setups.invalidQuantity": "Ikabil ti kaadu a nangatngato ngem zero.",

  "production.setups.needName": "Ikabil ti nagan ti setup.",

  "production.setups.needOutput": "Pilien ti output a produkto.",

  "production.setups.needMaterials": "Inayon ti uray maysa a material.",

  "production.setups.status.active": "Aktibo",

  "production.setups.status.inactive": "Saan nga aktibo",

  "production.setups.noProducts": "Awan ti nabirukan a produkto",

  "production.setups.noProductsDetail": "Padasem ti sabali a panagbiruk.",

  "production.setups.selectProduct": "Pilien",

  "production.setups.changeProduct": "Sukatan ti produkto",

  "production.setups.draftEmpty": "Inayon dagiti material para iti output.",
  "production.setups.searchMaterialPlaceholder": "Biruken ti material, SKU wenno barcode...",
  "production.setups.selectedMaterials": "Napili a materials",
  "production.setups.selectedCount": "{count} a materials ti napili",
  "production.setups.materialSelected": "Napili",
  "production.setups.editMaterial": "Baliwan",
  "production.setups.requiredQuantity": "Masapul a kaadu",
  "production.setups.duplicateMaterial": "Napilianen dayta a material.",
  "production.setups.materialAsOutputForbidden": "Saan a mabalin a usaren ti output product kas material.",
  "production.setups.noEligibleMaterials": "Awan ti eligible a materials",
  "production.setups.noEligibleMaterialsDetail": "Markaan ti produkto kas ingredient (Can be used as ingredient) iti catalog.",
  "production.setups.noProductionIngredientsYet": "Awan pay ti production ingredients.",
  "production.setups.noProductionIngredientsDetail": "Markaan nga umuna ti produkto kas \"Can be used as production ingredient\" iti Products. Masapul ti inventory tracking para kadagiti ingredients.",
  "production.setups.manageProducts": "Manage products",
  "production.setups.materialNotEligible": "Dagiti tracked production ingredient laeng ti mabalin nga inayon. I-configure nga umuna ti produkto iti Products.",
  "production.setups.loadMoreMaterials": "Agload pay kadagiti materials",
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

  "production.produce.title": "Aramiden",

  "production.produce.lede": "Usaren ti setup tapno agbalin a stock dagiti material.",

  "production.produce.selectSetup": "Setup ti produksion",

  "production.produce.chooseSetup": "Pilien ti setup",

  "production.produce.noActiveSetups": "I-activate wenno mangaramid nga umuna iti setup.",

  "production.produce.outputQuantity": "Kaadu ti output",

  "production.produce.scaleHint": "Sumursurot ti kaadu ti material iti output. Baliwan ti aktwal no masapul.",

  "production.produce.materials": "Dagiti material a nausar",

  "production.produce.expected": "Namnamaen",

  "production.produce.actual": "Aktwal",

  "production.produce.available": "Adda",

  "production.produce.availabilityOk": "Makaanay ti stock para iti namnamaen a panagusar.",
  "production.produce.required": "Masapul",
  "production.produce.shortBy": "Kurang iti {quantity}",
  "production.produce.cannotProduce": "Saan a mabalin a produce ti {qty}.",
  "production.produce.cannotProduceShortage": "Saan a mabalin a produce ? kurang ti stock ti maysa wenno adu nga ingredient.",
  "production.produce.addIngredient": "+ Agnayon iti ingredient",
  "production.produce.extraBadge": "Extra (daytoy a run laeng)",
  "production.produce.extraExceedsAvailable": "Lumabes ti {name} iti available stock ({available}).",
  "production.produce.standardOutput": "Standard output",
  "production.produce.ingredientsCountLabel": "nga ingredients",
  "production.produce.maxProducible": "Maximum a maproduce manipud current stock: {qty}",
  "production.produce.successToast": "Napproduce: {qty} {name}.",
  "production.produce.submitWithQty": "Produce {qty}",

  "production.produce.availabilityShort": "Adda laeng ti {quantity}.",

  "production.produce.notes": "Dagiti nota",

  "production.produce.reference": "Reference",

  "production.produce.expiration": "Expiration date ti output",

  "production.produce.expirationRequired": "Masapul ti expiration date para iti daytoy a naaramid a produkto.",

  "production.produce.lotNumber": "Numero ti lot / batch",

  "production.produce.optional": "Opsional",

  "production.produce.submit": "Irekord ti produksion",

  "production.produce.submitting": "Agrekord???",

  "production.produce.saveFailed": "Saan a mairekord ti produksion.",

  "production.produce.invalidQuantity": "Ikabil ti kaadu a nangatngato ngem zero.",

  "production.runs.title": "History ti produksion",

  "production.runs.lede": "Dagiti na-post a panagtaray ti produksion.",

  "production.runs.empty": "Awan pay ti panagtaray ti produksion",

  "production.runs.emptyDetail": "Agprodyus manipud iti setup tapno makita ti history.",

  "production.runs.loadFailed": "Saan a makarga ti history ti produksion.",

  "production.runs.notFound": "Saan a nabirukan ti panagtaray ti produksion.",

  "production.runs.detailLede": "Dagiti material ken na-post nga output.",

  "production.runs.materials": "Dagiti material",

  "production.runs.output": "Output",

  "production.runs.totalMaterialCost": "Dagup a gastos ti material",

  "production.runs.outputUnitCost": "Unit cost ti output",

  "production.runs.costStatus": "Kasasaad ti gastos",

  "production.runs.costComplete": "Kompleto",

  "production.runs.costPartial": "Paset",

  "production.runs.costUnavailable": "Awan",

  "production.runs.void": "I-void",

  "production.runs.voiding": "Ag-void???",

  "production.runs.voidConfirm": "I-void daytoy a panagtaray ken isubli ti inventory?",

  "production.runs.voidFailed": "Saan a ma-void ti panagtaray ti produksion.",

  "production.runs.status.posted": "Na-post",

  "production.runs.status.voided": "Na-void",

  "production.runs.prevPage": "Napalabas a panid",

  "production.runs.nextPage": "Sumaruno a panid",

  "production.runs.pageOf": "Panid {page} iti {pages}",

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

  "incomingOrders.accept": "Awaten ti order",

  "incomingOrders.actionFailed": "Saan a ma-update daytoy nga order.",

  "incomingOrders.backList": "Agsubli kadagiti incoming orders",

  "incomingOrders.buyer": "Buyer",

  "incomingOrders.buyerUnknown": "Connected buyer",

  "incomingOrders.compact": "Incoming orders ({count})",

  "incomingOrders.decline": "Ipamaysa",

  "incomingOrders.declineNote": "Nota (opsyonal)",

  "incomingOrders.declineReason": "Rason ti panangipamaysa",

  "incomingOrders.declineReason.cannotFulfillQuantity": "Saan a matungpal ti kaadu",

  "incomingOrders.declineReason.other": "Dadduma pay",

  "incomingOrders.declineReason.outOfStock": "Awan stock",

  "incomingOrders.declineReason.priceOrOrderIssue": "Problema iti presyo wenno order",

  "incomingOrders.declineReason.unableToFulfill": "Saan a matungpal",

  "incomingOrders.declineReasonOptional": "Opsyonal",

  "incomingOrders.deliverTo": "Iyal-alias / tungpalen manipud",

  "incomingOrders.detailLede": "Kitaen ti order snapshot manipud iti buyer. Ti panangawat ket saan a mangbaliw ti inventory.",
  "incomingOrders.shortageWarning": "Requested quantity exceeds available stock.",
  "incomingOrders.shortageExample": "Requested {requested} / Available stock {atp} â confirm {confirm} or propose changes.",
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

  "incomingOrders.empty": "Awan pay ti incoming orders",

  "incomingOrders.emptyHelp": "Dagiti purchase order manipud kadagiti connected buyers agparang ditoy.",

  "incomingOrders.filterAccepted": "Naawat",

  "incomingOrders.filterAll": "Amin",

  "incomingOrders.filterCompleted": "Nalpas",

  "incomingOrders.filterDeclined": "Naipamaysa",

  "incomingOrders.filterPending": "Agur-uray",

  "incomingOrders.filterPreparing": "Maisagsagana",

  "incomingOrders.lede": "Dagiti purchase order manipud kadagiti connected buyers. Naisina manipud kadagiti connection requests.",

  "incomingOrders.loadFailed": "Saan a ma-load dagiti incoming orders.",

  "incomingOrders.markReady": "Markaan a nakasagana",
  "incomingOrders.markReadyRemaining": "Markaan ti natda a nakasagana",
  "incomingOrders.prepareRemaining": "Isagana ti natda",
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
  "incomingOrders.statusCompletedRemainingCancelled": "Completed Â· Remaining quantity cancelled",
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

  "incomingOrders.noMatch": "Awan ti agtugma nga order",

  "incomingOrders.noMatchHelp": "Padasem ti sabali a nagan ti buyer wenno PO number.",

  "incomingOrders.notFound": "Saan a nabirukan ti incoming order.",

  "incomingOrders.orderDate": "Petsa ti order",
  "incomingOrders.orderInfoTitle": "Impormasion ti order",
  "incomingOrders.orderTotal": "Order total",

  "incomingOrders.review": "Kitaen ti order",

  "incomingOrders.search": "Agbirok babaen ti buyer wenno PO number",

  "incomingOrders.startPreparing": "Rugian ti panagsagana",

  "incomingOrders.payBeforeConfirmTitle": "Confirm buyer payment",
  "incomingOrders.payBeforeConfirmBody":
    "Confirm you received the buyer's payment before starting fulfillment.",
  "incomingOrders.confirmPayBeforePayment": "Confirm payment received",
  "incomingOrders.buyerPaymentSubmitted": "Buyer submitted payment",
  "incomingOrders.waitingForBuyerPayment": "Waiting for buyer payment",
  "incomingOrders.waitingForBuyerPaymentHelp":
    "Ask the buyer to open this purchase order and submit payment proof.",

  "incomingOrders.statusAccepted": "Naawat",

  "incomingOrders.statusAwaitingReceipt": "Agur-uray ti receipt ti buyer",

  "incomingOrders.statusChangesProposed": "Adda nasingasing a panagbaliw",

  "incomingOrders.statusCompleted": "Nalpas",

  "incomingOrders.statusDeclined": "Naipamaysa",

  "incomingOrders.statusFilter": "Status ti incoming order",

  "incomingOrders.statusPartiallyReceived": "Bahagi a naawat",

  "incomingOrders.statusPending": "Agur-uray",

  "incomingOrders.statusPreparing": "Maisagsagana",

  "incomingOrders.statusReady": "Nakasagana para iti pickup",

  "incomingOrders.statusReceivedWithIssues": "Naawat nga adda problema",

  "incomingOrders.statusWithdrawn": "Nabawi",

  "incomingOrders.summary": "{products} produkto ?? {units} yunit",

  "incomingOrders.title": "Incoming orders",

  "incomingOrders.total": "Dagup",

  "incomingOrders.unnamedPo": "Purchase order",

  "incomingOrders.viewOnly": "Makita mo ti order, ngem purchasing managers laeng ti makasungbat.",

  "inventory.title": "Inventory",

  "inventory.totalOnHand": "Kinatibuk-ti adda stock",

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
  "inventory.productSummary.notSet": "â",
  "inventory.productSummary.loadingPolicy": "Loading sale policyâ¦",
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

  "inventory.untrackedHint": "Ti not tracked pasabot a naka-off ti inventory enforcement ??? saan a zero stock.",

  "inventory.windowCustom": "Custom",

  "inventory.windowDays14": "14 nga aldaw",

  "inventory.windowDays30": "30 nga aldaw",

  "inventory.windowDays7": "7 nga aldaw",

  "inventory.windowExpired": "Expired",

  "inventory.writeOffHint": "Gamita ti rason a Expired tapno i-write off ti expired stock gikan iti gipili a lot.",

  "invitations.accept": "Accept",

  "invitations.connectionRequestBody": "wants to connect with you",

  "invitations.connectionRequests": "Connection requests",

  "invitations.decline": "Decline",

  "invitations.openUtangInvites": "Open Utang invitations",

  "invitations.duplicateCount": "{count} pending from this person",

  "invitations.duplicateCountSent": "{count} pending to this person",

  "invitations.lede":

    "[ILO] Review who wants to connect with you and track requests you have sent. Connection is separate from Utang.",

  "invitations.receivedCount": "[ILO] {count} received",

  "invitations.sentCount": "[ILO] {count} sent",

  "invitations.requestedAt": "[ILO] Requested",

  "invitations.expiresAt": "[ILO] Expires",

  "invitations.utangCardTitle": "[ILO] Utang invitations",

  "invitations.utangCardHelp":

    "[ILO] Money-lending invites use a separate inbox from connection requests.",

  "invitations.sentEmptyTitle": "[ILO] No outgoing requests",

  "invitations.emptyHubTitle": "[ILO] No pending connection requests",

  "invitations.emptyHubBody":

    "[ILO] Add someone in People first, then request a connection from their profile when you are ready.",

  "invitations.openPeople": "[ILO] Open People",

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

  "loading.label": "Agkarkarga",

  "common.recordedBy": "Nairekord ni",

  "common.processedBy": "Naproseso ni",

  "common.createdBy": "Naparsua ni",

  "common.orderedBy": "Naorder ni",

  "common.receivedBy": "Nawatwat ni",

  "common.by": "ni",

  "common.openedBy": "Nalukatan ni",

  "common.closedBy": "Naserrahan ni",

  "common.cancelledBy": "Nakansela ni",

  "common.voidedBy": "Nabawi ni",

  "common.soldBy": "Nilako ni",

  "common.reversedBy": "Nabalik ni",

  "common.dispatchedBy": "Naipatulod ni",

  "common.system": "System",

  "common.formerStaff": "Dati a staff",

  "common.notAvailable": "Saan a available",

  "common.voidedAt": "Oras ti panagbawi",

  "common.reason": "Rason",

  "orders.activity": "Aktibidad",

  "orders.activityReceived": "Nawatwat ti order",

  "orders.activityAccepted": "Nawatwat",

  "orders.activityRejected": "Naituki",

  "orders.activityCancelled": "Nakansela",

  "orders.activityReady": "Nakasagana",

  "orders.activityOutForDelivery": "Mapan ihatud",

  "orders.activityDelivered": "Naihatud",

  "orders.activityCollected": "Naala",

  "orders.activityCompleted": "Nalpas",

  "purchasing.receiptHistory": "Dagiti goods receipt",

  "purchasing.receiptHistoryEmpty": "Awan pay goods receipt.",

  "purchasing.receiptStatus.posted": "Na-post",

  "purchasing.receiptStatus.voided": "Na-reverse",

  "purchasing.reverseReceipt": "I-reverse ti receipt",

  "purchasing.reverseTitle": "I-reverse daytoy a receipt?",

  "purchasing.reverseLede":

    "I-reverse ti na-post a receipt ken ikkaten ti naawat a stock. Agtalinaed ti original a receipt iti history.",

  "purchasing.reverseReason": "Rason",

  "purchasing.reverseReasonRequired": "Mangisurat iti rason tapno ma-reverse ti receipt.",

  "purchasing.reverseConfirm": "I-reverse ti receipt",

  "purchasing.reverseCancel": "Ikansela",

  "purchasing.reversing": "Ma-reverse???",

  "purchasing.reverseFailed": "Saan a ma-reverse ti receipt.",

  "purchasing.reversedBy": "In-reverse ni",

  "purchasing.unitPurchaseCost": "Unit purchase cost",

  "purchasing.lineTotal": "Dagup ti linya",

  "purchasing.orderTotal": "Dagup ti order",

  "purchasing.confirmedTotal": "Nasingkedan a dagup",

  "purchasing.proposedTotal": "Naipadawat a dagup",

  "purchasing.orderedValue": "Pateg ti order",

  "purchasing.receiptValue": "Pateg ti receipt",

  "purchasing.receivedGood": "Nasayaat a nawatwat",

  "purchasing.rejected": "Naituki",

  "purchasing.shortClosed": "Nakansela ti nabati",

  "purchasing.discrepancy": "Saan a agtunos",

  "purchasing.discrepancyNote": "Nota",

  "purchasing.purchaseInformation": "Impormasion ti gatang",

  "purchasing.totalPurchaseCost": "Dagup a gastos ti gatang",

  "purchasing.items": "Dagiti item",
  "purchasing.searchDirectLines": "Biruken dagiti items iti daytoy a receipt",
  "purchasing.directLineFilter": "Direct purchase line filter",
  "purchasing.directFilterAll": "Amin a lines",
  "purchasing.directFilterWithExpiry": "Addaan expiry",
  "purchasing.directFilterWithoutExpiry": "Awan ti expiry",
  "purchasing.directLinesNoMatch": "Awan matching items",
  "purchasing.directLinesNoMatchDetail": "Padasem ti sabali a search wenno ipakita amin a lines.",
  "purchasing.directLinesEmpty": "Awan items iti daytoy a receipt",
  "purchasing.directLinesEmptyDetail": "Awan line items daytoy a direct purchase.",
  "purchasing.directLinesTotal": "Total dagiti items",

  "inventory.movementType.openingStock": "Opening stock",

  "inventory.movementType.directBuy": "Direct buy",

  "inventory.movementType.poReceipt": "PO receipt",

  "inventory.movementType.manualIncrease": "Stock adjustment â nayon",
  "inventory.movementType.manualDecrease": "Stock adjustment â bawas",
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

  "inventory.movementType.stockCountIncrease": "Stock count â nayon",
  "inventory.movementType.stockCountDecrease": "Stock count â bawas",
  "inventory.movementType.stockUse": "Stock use",

  "inventory.movementType.stockUseVoid": "Stock use void restoration",

  "inventory.movementType.wasteLoss": "Waste / loss",

  "inventory.movementType.wasteLossVoid": "Waste / loss void restoration",

  "inventory.movementType.productionMaterial": "Material ti produksion",

  "inventory.movementType.productionMaterialVoid": "Naisubli ti material ti produksion",

  "inventory.movementType.productionOutput": "Output ti produksion",

  "inventory.movementType.productionOutputVoid": "Naisubli ti output ti produksion",

  "inventory.movementType.other": "Stock movement",

  "loading.preparingWorkspace": "[ILO] Preparing your workspace?",

  "loading.switchingWorkspace": "[ILO] Switching workspace?",

  "loading.updating": "[ILO] Updating?",

  "loading.working": "[ILO] Working?",

  "locale.cebPH": "Bisaya (Cebuano)",

  "locale.en": "English",

  "locale.filPH": "Filipino",

  "locale.hilPH": "Ilonggo (Hiligaynon)",

  "locale.iloPH": "Ilocano",

  "locale.label": "Pagsasao",

  "nav.backToManagerHome": "Agsubli iti Manager home",

  "nav.invitations": "Invitations",

  "nav.notifications": "Alerts",

  "nav.people": "People",

  "noLocation.detail": "Agdamag iti organization owner a mang-activate iti branch wenno mang-assign kenka iti accessible a location.",

  "noLocation.lede": "Awan ti active a branch para iti POS kadagiti memberships mo.",

  "noLocation.title": "Awan ti accessible a branch",

  "notFound.detail": "Saan a paset dayta a route iti daytoy a foundation.",

  "notFound.home": "Agsubli iti home",

  "notFound.title": "Saan a nabirukan ti page",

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



  "offline.blockedDiscount": "Ikkaten ti diskuento tapno malpas daytoy a panaglako nga offline.",

  "offline.blockedPriceOverride": "Usaren ti regular a presio tapno malpas daytoy a panaglako nga offline.",

  "offline.cachedBalanceNotice": "Naidulin a balanse. Ag-refresh no makakonekta manen.",

  "offline.cachedCatalogNotice": "Naidulin a produkto ti maipakita. Ag-refresh ti presio no makakonekta manen.",

  "offline.cachedCustomersNotice": "Naidulin a customer ti maipakita. Ag-refresh ti balanse no makakonekta manen.",

  "offline.cashOnlyDetail": "Mabalinmo a leppasen ti Cash a panaglako uray offline. Naidulin iti daytoy a device ken ag-sync no makakonekta manen.",

  "offline.cashOnlyTitle": "Offline ? Cash laeng",

  "offline.coldStartLocked": "Agkonekta iti internet tapno mapasingkedan daytoy a device sakbay a usaren ti offline POS data iti daytoy a browser.",

  "offline.coldStartLockedTitle": "Nakandado ti offline a data",

  "offline.coldStartReconnect": "Ag-sign in iti online maminsan tapno maisagana ti offline access, kalpasanna mabalin ti ag-restart offline iti daytoy a device.",

  "offline.customerEnqueueFailed": "Saan a naidulin ti customer iti device. Padasen manen.",

  "offline.customerNotCached": "Saan a naidulin iti daytoy a device ti customer.",

  "offline.customerQueuedDetail": "Saan pay a nairekord iti server.",

  "offline.customerQueuedTitle": "Naidulin ti customer iti daytoy a device",

  "offline.customerWillQueue": "Offline ka. Ti panagidulin agtalinaed iti device inggana a makakonekta ka manen.",

  "offline.enqueueFailed": "Saan a naidulin daytoy a panaglako iti device. Padasen manen.",

  "offline.internetRequiredDetail": "Masapul ti internet connection daytoy nga aksion.",

  "offline.internetRequiredTitle": "Masapul ti internet",

  "offline.notReady": "Masapul ti device ken nakalukat a shift a napasingkedan bayat ti online sakbay ti offline a panaglako.",

  "offline.paymentEnqueueFailed": "Saan a naidulin ti bayad iti device. Padasen manen.",

  "offline.paymentQueuedDetail": "Kompirmaren ti server maibusor iti pudno a balanse no makakonekta manen.",

  "offline.paymentQueuedTitle": "Naidulin ti bayad iti daytoy a device",

  "offline.paymentWillQueue": "Offline ka. Ti bayad agtalinaed iti device inggana a kompirmaren ti server.",

  "offline.personalCachedNotice": "Naidulin nga utang ti maipakita. Ag-refresh no makakonekta manen.",

  "offline.personalContactWillQueue": "Offline ka. Agtalinaed daytoy a tao iti device agingga a makakonekta ka.",

  "offline.personalEnqueueFailed": "Saan a naidulin iti device. Padasen manen.",

  "offline.personalEntryWillQueue": "Offline ka. Agtalinaed daytoy nga entry iti device agingga a makakonekta ka.",

  "offline.personalOwnerUnknown": "Lukatan ti Utang maminsan bayat nga online, kalpasanna mabalin nga offline.",

  "offline.personalUtangWillQueue": "Offline ka. Agtalinaed daytoy nga utang iti device agingga a makakonekta ka.",

  "offline.personalWaitingBadge": "Aguray ti sync",

  "offline.pin.confirmLabel": "Kumpirmaen ti PIN",

  "offline.pin.confirmMismatch": "Saan a magtugma dagiti PIN.",

  "offline.pin.enrollAction": "I-save ti offline PIN",

  "offline.pin.enrollMessage": "Agpili ti 6-digit a PIN tapno ma-unlock ti offline data iti daytoy a device kalpasan ti sign-out wenno restart.",

  "offline.pin.enrollTitle": "I-set ti offline PIN",

  "offline.pin.grantMissing": "Saan pay a nakasagana ti offline access iti daytoy a device.",

  "offline.pin.insecureDevWarning": "Development mode: Offline PIN protection is insecure on this HTTP connection.",

  "offline.pin.invalidFormat": "Mangikabil iti saan a basbassit ngem 6 a digit.",

  "offline.pin.label": "Offline PIN",

  "offline.pin.locked": "Adu unay a di umno. Aguray ken padasen manen.",

  "offline.pin.notSignedIn": "Ag-sign in iti online sakbay nga ag-set ti offline PIN.",

  "offline.pin.openEmulatorDevUrl": "Open http://127.0.0.1:5177",

  "offline.pin.selectIdentityHint": "Pilien ti profile-mo, kalpasanna ikabil ti offline PIN.",

  "offline.pin.selectIdentityTitle": "Asino ti agus-usar iti daytoy a POS?",

  "offline.pin.unlockAction": "I-unlock",

  "offline.pin.unlockSubtitle": "Ikkam ti offline PIN tapno malukatan ti naidulin a POS data iti daytoy a device.",

  "offline.pin.unlockTitle": "I-unlock ti offline",

  "offline.pin.webCryptoUnavailable": "Offline PIN encryption requires a secure browser context. npm run dev sets up adb reverse automatically ? open http://127.0.0.1:5177 in the emulator browser (not http://10.0.2.2).",

  "offline.pin.wrong": "Di umno a PIN. Padasen manen.",

  "offline.priceRefreshRequired": "Agkonektaka pay tapno ma-refresh dagiti presio sakbay ti panaglako.",

  "offline.priceRefreshRequiredTitle": "Masapul a ma-refresh dagiti presio",

  "offline.queuedDetail": "Saan pay a nairekord iti server.",

  "offline.queuedNewSale": "Baro a panaglako",

  "offline.queuedPending": "Awtomatiko nga ag-sync daytoy a Cash a panaglako no agsubli ti internet.",

  "offline.queuedReference": "Reperensia ti device: {reference}",

  "offline.queuedTitle": "Naidulin ti panaglako iti daytoy a device",

  "offline.requiredCatalogImport": "Masapul ti internet no ag-import manipud ti business template wenno global catalog.",

  "online_required.catalog_product_create":

    "Masapul ti internet ti pannakapartuat ti product tapno mausisa dagiti duplicate iti amin a organization.",

  "online_required.catalog_product_identity_mutation":

    "Masapul ti internet ti panagsukat ti nagan, SKU, wenno barcode tapno mausisa dagiti duplicate iti amin a organization.",

  "offline.requiredContextSwitch": "Masapul ti internet tapno agbalbaliw iti negosyo.",

  "offline.requiredCreditExtend": "Masapul ti internet no agnayon ti utang.",

  "offline.requiredCreditReverse": "Masapul ti internet no ibabawi ti entry.",

  "offline.requiredCustomerLink": "Masapul ti internet no i-link ti ExItS account.",

  "offline.requiredCustomerStatement": "Masapul ti internet ti statement.",

  "offline.requiredCustomerStatus": "Masapul ti internet no baliwan ti status ti customer.",

  "offline.requiredDeviceRegister": "Masapul ti internet ti panagrehistro daytoy a device.",

  "offline.requiredDiscount": "Masapul ti internet ti diskuento.",

  "offline.requiredGCash": "Masapul ti internet ti GCash.",

  "offline.requiredHistory": "Masapul ti internet para iti purchase history.",

  "offline.requiredOpenShift": "Masapul ti internet ti panaglukat ti shift.",

  "offline.requiredPersonalContactLink": "Masapul ti internet no i-link ti ExItS account daytoy a tao.",

  "offline.requiredPersonalTodoShare": "Masapul ti internet no i-share ti to-do.",

  "offline.requiredPersonalUtangAdjustment": "Masapul ti internet no aturen ti balanse.",

  "offline.requiredPersonalUtangSettle": "Masapul ti internet tapno i-settle daytoy nga utang.",

  "offline.requiredPersonalOwnershipTransfer":

    "Masapul ti internet tapno awaten wenno ikasta ti ownership.",

  "offline.requiredOrgOwnershipTransfer":

    "Masapul ti internet tapno mangrugi wenno ikansela ti panagbalbaliw ti ownership.",

  "offline.requiredPersonalUtangInvite": "Masapul ti internet no i-share daytoy nga utang.",

  "offline.requiredPersonalUtangReminder": "Masapul ti internet no mangipatulod ti palagip.",

  "offline.requiredPriceOverride": "Masapul ti internet ti panagbaliw ti presio.",

  "offline.requiredUtang": "Masapul ti internet ti utang.",

  "offline.shiftContinued": "Offline ? agtultuloy ti shift {shift}",

  "offline.todoCachedNotice": "Naidulin a to-do ti maipakita. Ag-refresh no makakonekta manen.",

  "offline.todoEnqueueFailed": "Saan a naidulin ti to-do iti device. Padasen manen.",

  "offline.todoNoReminders": "Ti ExItS ti mangipatulod ti palagip, isu nga sumangpet no makakonekta manen.",

  "offline.todoNotCached": "Saan a naidulin iti device daytoy a to-do.",

    "offline.requiredPersonalTodo": "To-dos need internet on this Web app.",

  "offline.requiredPersonalUtangRecord": "Recording utang needs internet on this Web app.",

  "offline.requiredPersonalPeople": "People changes need internet on this Web app.",

  "offline.todoWillQueue": "Offline ka. Agtalinaed daytoy a to-do iti device agingga a makakonekta ka.",

  "offline.tryAgain": "Padasen manen",

  "offline.unsupportedGrantSchema": "Daanen ti offline grant iti daytoy a device. Ag-sign in iti online maminsan tapno ma-refresh ti offline access.",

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

  "onboarding.ready.nextStepsTitle": "Sakbay ti umuna a panaglako",

  "onboarding.ready.nextStepsDetail": "I-register daytoy a device no masapul, lukatan ti cashier shift, naynayon ti opening stock, kalpasanna aglako.",

  "onboarding.ready.openShift": "Lukatan ti cashier shift",

  "onboarding.ready.openingStock": "Naynayon ti opening stock",

  "onboarding.ready.addStaff": "Ag-imbita ti staff",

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

  "orders.branchUnavailableTitle": "Saan a available ti branch",

  "orders.branchUnavailableDetail": "Daytoy a storefront a link ket agtudtudo iti branch a saan a available para iti panaggatang.",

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

  "orders.emptyBuyerDetail": "Agparang ditoy dagiti ordermo kadagiti naka-konekta a tendaan.",

  "orders.emptySellerDetail": "Agparang ditoy dagiti baro a customer order.",

  "orders.emptyTitle": "Awan ti order",

  "orders.error": "Error kadagiti order",

  "orders.feeServerAuthoritative": "Delivery fee is calculated by the server. The client does not invent fees.",

  "orders.filterAll": "Amin",

  "orders.filterIssues": "Isyu",

  "orders.filterLabel": "Dagiti filter ti order",

  "orders.filterNew": "Baro",

  "orders.filterPreparing": "Maisagsagana",

  "orders.filterReady": "Nalisto",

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

  "orders.openQueue": "Dagiti order ti customer",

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

  "orders.retry": "Padasen manen",

  "orders.reviewOrder": "Review order",

  "orders.searchProducts": "Search products",

  "orders.sellerLede": "Awaten ken i-fulfill dagiti online pickup ken delivery orders.",

  "orders.sellerTitle": "Dagiti order ti customer",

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

  "org.action.branchesDetail": "Address, oras, ken pickup wenno delivery",

  "org.action.businessQrDetail": "Show the public Business QR for this organization",

  "org.action.catalogDetail": "Dagiti produkto, presio, ken kategoriya",

  "org.action.devicesDetail": "Optional browser registration and authorized device management",

  "org.action.inviteDetail": "Ayaban ti staff ti organisasion babaen ti recovery email",

  "org.action.startSellingDetail": "Lukatan ti sell floor no nakasagana ti device ken shift",

  "org.action.workspaceDetail": "Piliyen ti sabali nga organisasion wenno sanga",

  "org.badge": "Admin",

  "org.body": "Ti Organization Web / admin experience naisina iti POS Manager operations. Ti Invite staff masapul ti Owner membership authority.",

  "org.branchesLink": "Branches",

  "org.businessQr.back": "Back to organization",

  "org.businessQr.connectHint": "Use this to identify or connect with this business.",

  "org.businessQr.copyBusinessId": "Kopiaen ti Business ID",

  "store.landing.lede": "You're visiting this business on ExItS.",

  "store.landing.branchLede": "Lukatanmo ti maysa a naisangsangayan a branch storefront iti ExItS.",

  "store.landing.signIn": "Ag-sign in",

  "store.landing.signInExisting": "Already have an account? Sign in",

  "store.landing.createAccount": "Agaramid ti account",

  "store.landing.newVisitorInvite":

    "{storeName} shared this QR to invite you. Create a free Personal account to connect as their customer ? you'll confirm before anything is linked.",

  "store.landing.continueStore": "Agtuloy iti tindaan",

  "store.landing.continueFailed": "Saan a malukatan ti tindaan ita. Padasem manen no online.",

  "store.landing.linkConsentHint":

    "Ti pananglukat ti tindaan ket saan nga silento a mangaramid kenka a staff wenno akinkukua. Masapul pay laeng ti customer-link a pammalubos.",

  "store.landing.unavailableTitle": "Saan a available ti tindaan",

  "store.landing.unavailableDetail": "Saan a mabirukan wenno saan a available daytoy a tindaan.",

  "store.landing.invalidId": "Saan a umiso ti link ti tindaan.",

  "store.landing.invalidBranch": "Saan a umiso dayta a branch storefront a link.",

  "store.landing.loadErrorDetail": "Saan a ma-load ti tindaan. Padasem manen no online.",

  "store.landing.offlineTitle": "Offline ka",

  "store.landing.offlineDetail": "Agkonekta iti internet tapno malukatan daytoy a tindaan.",

  "store.landing.orderingUnavailable": "Ita ket saan a available ti panag-order iti daytoy a tindaan.",

  "store.landing.staffTitle": "Usaren ti Personal account",

  "store.landing.staffDetail":

    "Saan a malukatan ti Organization staff session dagiti Personal customer stores. Ag-sign in babaen ti Personal ExItS account.",

  "store.landing.signInPersonal": "Ag-sign in kas Personal",

  "store.install.title": "I-install ti ExItS",

  "store.install.detail": "Inayon ti ExItS iti home screen para napardas. Opsional ? mabalinmo nga agtuloy iti browser.",

  "store.install.accept": "I-install ti ExItS",

  "store.install.dismiss": "Saan nga ita",

  "store.install.continueBrowser": "Agtuloy iti browser",

  "org.businessQr.copyStoreLink": "Kopiaen ti store link",

  "org.businessQr.imageAlt": "Business ExItS QR code",

  "org.businessQr.lede": "Your organization's public ExItS identity.",

  "org.businessQr.loadErrorDetail": "Try again when you are online.",

  "org.businessQr.loadErrorTitle": "Could not load Business QR",

  "org.businessQr.noOrg": "No organization is selected.",

  "org.businessQr.shareText": "Business ExItS ID:",

  "org.businessQr.title": "Business QR",

  "org.cashHandlingLink": "Cash handling",

  "org.cashHandlingLinkDetail": "Dagiti alagaden iti opening ken closing cash count ken denominations",

  "org.emptyDetail": "I-assign ti Owner, Manager, wenno Cashier POS roles para iti panagilako. Ti bug-at a administration magpabilin iti daytoy a surface.",

  "org.emptyTitle": "Admin experience",

  "org.group.administration": "Administrasion",

  "org.group.insights": "Insights",

  "org.group.operations": "Dagiti operasion",

  "org.group.today": "Ita iti maysa a kita",

  "org.group.plan": "Plan",

  "org.plan.usageTitle": "Usage",

  "org.group.workspace": "Lugar a trabaho",

  "org.lede": "Home ti Owner ken administrator ? kitaen ti aldaw ita, insights, ken organization tools.",

  "org.more.back": "Agsubli iti More",

  "org.more.customers": "Dagiti customer",

  "org.more.dashboard": "Dashboard",

  "org.more.devices": "Authorized devices",

  "org.more.finishSetup": "Finish setup",

  "org.more.group.insights": "Dagiti kita",

  "org.more.group.operations": "Operasion",

  "org.more.group.organization": "Negosio",

  "org.more.group.settings": "Dagiti setting ti app",

  "org.more.inventory": "Imbentario",

  "org.more.lede": "Dadduma a POS tool ken setting para iti daytoy nga organisasion.",

  "org.more.organization": "Organisasion",

  "org.more.preferences": "Dagiti preference",

  "org.more.purchasing": "Panaggatang",

  "org.more.reports": "Dagiti report",

  "org.more.returns": "Dagiti return",

  "org.more.shifts": "Dagiti shift",

  "org.more.staff": "Taripatoen ti staff",

  "org.more.suppliers": "Dagiti supplier",

  "org.more.expenses": "Dagiti Gastos ti Negosio",

  "org.more.receiveStock": "Awaten ti stock",

  "org.more.transfers": "Dagiti transfer",
  "org.more.awaitingInspection": "Return inspection",
  "org.more.branchRequests": "Branch requests",

  "org.more.expiringLots": "Dagiti lot / expiry",

  "org.more.stockMovements": "Dagiti gunay ti stock",

  "warehouse.title": "Bodega",

  "warehouse.lede": "Operasion para iti {branch}",

  "warehouse.ledeFallback": "Operasion ti bodega",

  "warehouse.quickActions": "Napardas nga aksion",

  "warehouse.action.receiveStock": "Awaten ti stock",

  "warehouse.action.transferStock": "I-transfer ti stock",

  "warehouse.action.inventory": "Imbentario",

  "warehouse.action.purchaseOrders": "Dagiti purchase order",

  "warehouse.action.suppliers": "Dagiti supplier",

  "warehouse.incoming": "Umay",

  "warehouse.incomingEmpty": "Awan agur-uray",

  "warehouse.incomingEmptyDetail": "Agparang ditoy dagiti umay a transfer ken purchase order a masapol ti aksion.",

  "warehouse.fromBranch": "Taudan a branch",

  "warehouse.stockAlerts": "Dagiti alerto ti stock",

  "warehouse.lowStock": "Bassit a stock",

  "warehouse.expiredLots": "Dagiti lot a na-expire",

  "warehouse.nearExpiryLots": "Asideg nga ag-expire",

  "warehouse.pendingTransfers": "{count} a pending a transfer",

  "warehouse.loading": "Agload ti bodega...",

  "warehouse.loadError": "Saan a ma-load ti overview ti bodega.",

  "expense.title": "Dagiti Gastos ti Negosio",

  "expense.orgScopeNote": "Dagiti gastos ti negosio para iti daytoy nga organisasion.",

  "expense.scope.label": "Saklaw",

  "expense.scope.allBranches": "Amin nga assigned a branch",

  "expense.scope.organization": "Dagiti gastos ti organisasion",

  "expense.scope.allExpenses": "Amin a gastos",

  "expense.scope.createLabel": "Irekord kontra iti",

  "expense.offline": "Masapul ti koneksion iti internet para kadagiti gastos.",

  "expense.recordExpense": "Irekord ti gastos",

  "expense.recordLede": "Irekord ti gastos ti negosio. Saanen a mabaliwan kalpasan a nairekord.",

  "expense.categories": "Dagiti kategoria ti gastos",

  "expense.categoriesLede": "Urnosen dagiti gastos. Ti inactive a kategoria agtalinaed iti history ngem saan a mausar para iti baro a gastos.",

  "expense.backList": "Agsubli kadagiti gastos",

  "expense.loading": "Agkarkarga kadagiti gastos???",

  "expense.loadingCategories": "Agkarkarga kadagiti kategoria???",

  "expense.errorTitle": "Dagiti Gastos",

  "expense.loadFailed": "Saan a maikarga dagiti gastos.",

  "expense.categoriesLoadFailed": "Saan a maikarga dagiti kategoria ti gastos.",

  "expense.empty": "Awan pay ti nairekord a gastos.",

  "expense.emptyDetail": "Irekord ditoy ti abang, utilities, ken dadduma pay a gastos.",

  "expense.emptyReadonly": "Awan pay ti gastos para iti daytoy nga organisasion.",

  "expense.emptyFiltered": "Awan ti gastos a maipada kadagitoy a filter.",

  "expense.emptyFilteredDetail": "Padasen ti sabali a status, wagas ti bayad, petsa, wenno numero ti gastos.",

  "expense.prevPage": "Napalabas",

  "expense.nextPage": "Sumaruno",

  "expense.pageOf": "Panid {page} iti {pages}",

  "expense.filter.status": "Kasasaad",

  "expense.filter.payment": "Wagas ti bayad",

  "expense.filter.expenseNumber": "Biruken ti numero ti gastos",

  "expense.filter.expenseNumberPlaceholder": "EXP-???",

  "expense.filter.fromDate": "Manipud petsa",

  "expense.filter.toDate": "Agingga petsa",

  "expense.filter.all": "Amin",

  "expense.status.recorded": "Nairekord",

  "expense.status.voided": "Na-void",

  "expense.status.unknown": "Di ammo",

  "expense.payment.cash": "Cash",

  "expense.payment.manualGCash": "Manual a GCash",

  "expense.payment.unknown": "Di ammo",

  "expense.category": "Kategoria",

  "expense.category.unknown": "Kategoria",

  "expense.category.active": "Aktibo",

  "expense.category.inactive": "Saan nga aktibo",

  "expense.categoryPlaceholder": "Pilien ti kategoria",

  "expense.category.creating": "Agparpartuat???",

  "expense.category.deactivateConfirm": "I-deactivate daytoy a kategoria? Agtalinaed iti history ngem saan a mapili para iti baro a gastos.",

  "expense.amount": "Kaadu",

  "expense.paymentMethod": "Wagas ti bayad",

  "expense.expenseDate": "Petsa ti gastos",

  "expense.description": "Deskripsion",

  "expense.payee": "Nakawat",

  "expense.optional": "opsional",

  "expense.gCashReference": "Reperensia ti GCash",

  "expense.recording": "Agrekrekord???",

  "expense.recordedTitle": "Nairekord ti gastos",

  "expense.recordedLede": "Ti numero ti gastos inted ti server.",

  "expense.viewExpense": "Kitaen ti gastos",

  "expense.recordAnother": "Irekord ti sabali",

  "expense.immutableHint": "Saanen a mabaliwan ti gastos kalpasan a nairekord. I-void ken irekord ti sukat no masapul ti koreksion.",

  "expense.noActiveCategories": "Masapul ti kategoria ti gastos sakbay nga irekord ti gastos.",

  "expense.noActiveCategoriesDetail": "Agaramid nga umuna ti aktibo a kategoria kas iti Abang wenno Kuryente.",

  "expense.createCategory": "Agaramid ti kategoria",

  "expense.editCategory": "Baliwan ti kategoria",

  "expense.deactivate": "I-deactivate",

  "expense.reactivate": "I-reactivate",

  "expense.save": "Idulin",

  "expense.cancel": "Ikansela",

  "expense.manageDenied": "Awan ti permiso mo a mangimaton kadagiti gastos.",

  "expense.networkError": "Biddut ti network. Kitaen ti koneksion ken padasen manen.",

  "expense.recordFailed": "Saan a mairekord ti gastos.",

  "expense.categoryCreateFailed": "Saan a mapartuat ti kategoria.",

  "expense.categoryUpdateFailed": "Saan a ma-update ti kategoria. I-refresh ken padasen manen no nabaliwan.",

  "expense.categoryDeactivateFailed": "Saan a ma-deactivate ti kategoria.",

  "expense.categoryReactivateFailed": "Saan a ma-reactivate ti kategoria.",

  "expense.categoriesEmpty": "Awan pay ti kategoria ti gastos.",

  "expense.categoriesEmptyDetail": "Agaramid ti kategoria sakbay nga irekord dagiti gastos.",

  "expense.categoriesEmptyReadonly": "Awan ti magun-od a kategoria.",

  "expense.detailLede": "Rekord ti gastos ti organisasion.",

  "expense.noEdit": "Saan a mabaliwan dagiti nairekord a gastos.",

  "expense.notFound": "Saan a nabirokan ti gastos.",

  "expense.voidExpense": "I-void ti gastos",

  "expense.voidTitle": "I-void ti gastos?",

  "expense.voidLede": "Ti panag-void agtalinaed daytoy iti history ngem maikkat kadagiti aktibo/net a total ti gastos.",

  "expense.voidReason": "Rason ti void",

  "expense.voidConfirm": "I-void ti gastos",

  "expense.voiding": "Agvo-void???",

  "expense.voidFailed": "Saan a ma-void ti gastos.",

  "expense.voidedSection": "Na-void",

  "expense.recordReplacement": "Irekord ti sukat",

  "expense.summary.net": "Net a gastos",

  "expense.summary.gross": "Nairekord a gastos",

  "expense.summary.voided": "Na-void a gastos",

  "expense.summary.recordedCount": "{count} nairekord",

  "expense.summary.voidedCount": "{count} na-void",

  "expense.summary.byCategory": "Segun iti kategoria",

  "expense.summary.byPayment": "Segun iti wagas ti bayad",
  "expense.summary.shareOfTotal": "{percent}% of recorded",

  "expense.validation.categoryRequired": "Pilien ti kategoria.",

  "expense.validation.amountInvalid": "Iserrek ti kaadu a nangatngato ngem zero.",

  "expense.validation.descriptionRequired": "Masapul ti deskripsion.",

  "expense.validation.descriptionTooLong": "Nalawa unay ti deskripsion.",

  "expense.validation.payeeTooLong": "Nalawa unay ti nakawat.",

  "expense.validation.gCashRefTooLong": "Nalawa unay ti reperensia ti GCash.",

  "expense.validation.dateRequired": "Masapul ti petsa ti gastos.",

  "expense.validation.scopeRequired": "Agpilika no sadino nga irekord ti gastos.",
  "expense.validation.voidReasonRequired": "Masapul ti rason ti void.",

  "expense.validation.categoryNameRequired": "Masapul ti nagan ti kategoria.",

  "org.more.title": "More",

  "org.nav.aria": "Nabigasion ti organisasion",

  "org.nav.catalog": "Catalog",

  "org.nav.home": "Home",

  "org.nav.more": "More",

  "org.nav.inventory": "Imbentario",
  "org.nav.stockStatus": "Stock status",
  "org.nav.awaitingInspection": "Return inspection",

  "org.nav.warehouse": "Warehouse",

  "org.nav.transfers": "Dagiti transfer",
  "org.nav.branchRequests": "Branch requests",

  "org.nav.purchasing": "Panaggalot",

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

  "orgSubscription.reviewEffectiveImmediate": "Kalpasan a makumpirma ti bayad",

  "orgSubscription.reviewEffectiveRenewal": "At next renewal ({date})",

  "orgSubscription.reviewLimitsTitle": "Capacity changes",

  "orgSubscription.reviewLimitRow": "{label}: {current} Ã¢â â {target}",

  "orgSubscription.continueToPayment": "Ituloy ti panagbayad",

  "orgSubscription.scheduleDowngrade": "Schedule downgrade",

  "orgSubscription.backToPlans": "Back to plans",

  "orgSubscription.simulatedPaymentTitle": "Simulated payment",

  "orgSubscription.simulatedPaymentDetail": "BillingMode is Simulated. This is not a real payment gateway.",

  "orgSubscription.simulatedAmountDue": "Amount due",

  "orgSubscription.simulatedMethod": "Demo payment method",

  "orgSubscription.simulatedMethodValue": "ExItS Local Validation card",

  "orgSubscription.simulateSuccess": "Simulate successful payment",

  "orgSubscription.simulateFailure": "Simulate failed payment",

  "orgSubscription.submitting": "WorkingÃ¢â¬Â¦",

  "orgSubscription.upgradeSuccess": "Plan upgraded successfully.",

  "orgSubscription.downgradeSuccess": "Downgrade scheduled successfully.",

  "orgSubscription.paymentFailedTitle": "Saan a simmangpet ti bayad",

  "orgSubscription.paymentFailedDetail": "Your plan and entitlements were not changed. You can try again or choose another plan.",

  "orgSubscription.changeError": "Could not change the plan right now.",

  "orgSubscription.billingModeLabel": "Billing mode",

  "orgSubscription.billingModeSimulated": "Secure checkout",

  "orgSubscription.invoicesTitle": "Pakasaritaan ti billing",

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
  "orgProfile.addressCountryOnly": "Country only ({country}) Ã¢â¬â add street and city.",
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
  "staffBusinessProfile.catalogSearch": "SearchÃ¢â¬Â¦",
  "staffBusinessProfile.catalogEmpty": "No matches",
  "staffBusinessProfile.createDepartment": "Add Ã¢â¬Å{value}Ã¢â¬Â",
  "staffBusinessProfile.createJobTitle": "Add Ã¢â¬Å{value}Ã¢â¬Â",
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

  "orgSubscription.lede": "Ti ExItS plan mo, panagusar maibusor iti plan limits, ken billing status.",
  "orgSubscription.openFromOverview": "Lukatan ti Subscription & Billing",
  "orgSubscription.tabsAria": "Subscription and billing sections",

  "orgSubscription.tab.overview": "Overview",

  "orgSubscription.tab.plan": "Plan & Usage",

  "orgSubscription.tab.billing": "Billing",

  "orgSubscription.tab.invoices": "Invoices",

  "orgSubscription.deniedTitle": "Owner access required",

  "orgSubscription.deniedDetail":
    "Ti organization Owner laeng ti makakita iti subscription ken billing details.",

  "orgSubscription.loading": "Maikarkarga ti subscription moÃ¢â¬Â¦",

  "orgSubscription.loadError": "Saan a nakarga ti subscription mo",

  "orgSubscription.loadErrorDetail": "Kitaen ti koneksion ken padasen manen kalpasan ti apagbiit.",

  "orgSubscription.noSubscription": "Awan pay ti subscription",

  "orgSubscription.noSubscriptionDetail":
    "Daytoy nga organization awan pay ti ExItS subscription para iti Pinoy Business POS.",

  "orgSubscription.plan": "Plan",

  "orgSubscription.status": "Status",

  "orgSubscription.billingCycle": "Billing cycle",

  "orgSubscription.nextPayment": "Sumaruno a bayad",

  "orgSubscription.amount": "Naikari a presio",

  "orgSubscription.notAvailable": "Awan",

  "orgSubscription.action.changePlan": "Balbaliwan ti plan",

  "orgSubscription.action.manageBilling": "Manage billing",

  "orgSubscription.usageTitle": "Panagusar ti plan",

  "orgSubscription.pendingChange": "Naka-schedule a panagbaliw ti plan",

  "orgSubscription.pendingChangeDetail": "Mangrugi ti {plan} iti {date}.",

  "orgSubscription.pendingChangeDetailNoDate": "Naka-schedule a mangrugi ti {plan}.",

  "orgSubscription.featuresTitle": "Ania ti nairaman iti plan mo",

  "orgSubscription.feature.customerCredit": "Customer credit (Utang)",

  "orgSubscription.feature.advancedReports": "Advanced reports",

  "orgSubscription.feature.export": "Data export",

  "orgSubscription.featureIncluded": "Nairaman",

  "orgSubscription.featureUnavailable": "Awan iti daytoy a plan",

  "orgSubscription.limitsTitle": "Panagusar maibusor iti plan limits",

  "orgSubscription.nearLimitTitle": "Ngannganin madanon ti plan limit",

  "orgSubscription.nearLimitDetail":
    "Ngannganin madanon ti plan limit. Kitaen ti plan sakbay a mangnayon.",

  "orgSubscription.atLimitTitle": "Nadanon ti plan limit",

  "orgSubscription.atLimitDetail":
    "Naupay amin a mapalubosan daytoy a plan. Idilig dagiti plan iti baba sakbay a mangnayon.",

  "orgSubscription.plansTitle": "Dagiti available a plan",

  "orgSubscription.plansEmpty": "Awan pay ti sabali a plan a naipablaak ita.",

  "orgSubscription.planUpgrade": "Nangatngato a plan",

  "orgSubscription.planDowngrade": "Nababbaba a plan",

  "orgSubscription.planLimits":
    "Branches {branches} ÃÂ· Staff {staff} ÃÂ· Devices {devices} ÃÂ· Areas {areas}",

  "orgSubscription.compare": "Kitaen ti epekto",

  "orgSubscription.comparing": "Kitkitaen ti epektoÃ¢â¬Â¦",

  "orgSubscription.previewError": "Saan a makita ti epekto daytoy a plan ita.",

  "orgSubscription.previewBlockedTitle": "Saan pay a maipakat daytoy a plan",

  "orgSubscription.previewBlockedDetail":
    "Ti panagusar mo ita ket nasursurok ngem ti palubos ti {plan}. Awan ti nabaliwan. Kissayan pay ti panagusar, wenno agtalinaed iti agdama a plan.",

  "orgSubscription.previewOkTitle": "Awan ti manglapped a conflict",

  "orgSubscription.previewOkDetail": "Umanay ti panagusar mo ita iti {plan}.",

  "orgSubscription.previewLostFeatures": "Dagiti feature a mapukaw",

  "orgSubscription.billingManagedTitle": "Secure a subscription checkout",

  "orgSubscription.billingManagedDetail":
    "Pilien ti plan, usigen ti gatad, kalpasanna ituloy iti secure a payment provider. Awan ti pudno a bayad iti test mode. Saan a subscription payment ti lako iti tienda.",

  "orgSubscription.invoicesEmptyTitle": "Awan ti invoice a maipakita",

  "orgSubscription.invoicesEmptyDetail":
    "Ditoy agparang dagiti nakumpirma a subscription payment. Saan nga invoice ti subscription ti lako iti tienda ken utang iti supplier.",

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

  "org.nav.orders": "Dagiti order",

  "org.nav.sell": "Agilako",

  "org.noPayChrome": "Saan a gipakita ditoy ti Bayad ken sell-floor checkout.",

  "org.notifications.close": "Iserra dagiti notipikasion",

  "org.notifications.emptyDetail": "Agparang ditoy dagiti baro nga alerto ti negosio.",

  "org.notifications.emptyTitle": "Awan notipikasion",

  "org.notifications.lede": "Dagiti alerto ti negosio para iti daytoy nga organisasion ? suppliers, orders, ken customer links.",

  "org.notifications.loadErrorDetail": "Padasen manen no agonlineka.",

  "org.notifications.loadErrorTitle": "Saan a maikarga dagiti notipikasion",

  "org.notifications.markRead": "Markaan a nabasa",

  "org.notifications.open": "Lukatan",

  "org.notifications.tabAll": "Amin",

  "org.notifications.tabUnread": "Di pay nabasa",

  "org.notifications.title": "Dagiti notipikasion",

  "org.notifications.unread": "Di pay nabasa",

  "org.notifications.unreadEmptyDetail": "Nakasursurotka. Agbalin iti Amin tapno kitaen dagiti napalabas a notipikasion.",

  "org.notifications.unreadEmptyTitle": "Awan di pay nabasa a notipikasion",

  "org.overviewOffline": "Kumonekta tapno ma-refresh ti overview ita.",

  "org.overviewOpenDashboard": "Lukatan ti napno a dashboard",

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

  "org.ownershipTransfer.back": "Agsubli",

  "org.ownershipTransfer.cancel": "Ikansela ti transfer",

  "org.ownershipTransfer.cancelConfirm": "Ikansela ti offer",

  "org.ownershipTransfer.cancelDetail":

    "Maikkat ti offer. Sika pay laeng ti akinkukua.",

  "org.ownershipTransfer.cancelFailed": "Saan a maikansela daytoy nga ownership transfer.",

  "org.ownershipTransfer.cancelTitle": "Ikansela ti transfer ken ni {name}?",

  "org.ownershipTransfer.changeTarget": "Sukatan",

  "org.ownershipTransfer.confirmBulletDataStays":

    "Agtalinaed iti organisasion ti profile, staff, inventory, ilako, ken suppliers.",

  "org.ownershipTransfer.confirmBulletExpires":

    "Ag-expire ti offer iti petsa a naituding ti server no saan a maawat.",

  "org.ownershipTransfer.confirmBulletLeave":

    "Pumanawka iti organisasion kalpasan a makompleto ti transfer.",

  "org.ownershipTransfer.confirmBulletNotTransferred":

    "Saan a maidanon ti Personal data, Personal Utang, wagas ti bayad, POS-local roles, ken device registrations.",

  "org.ownershipTransfer.confirmBulletOwner":

    "Kalpasan a maawat, ti umawat ti agbalin nga Organization Owner.",

  "org.ownershipTransfer.confirmBulletRecipientAccept":

    "Masapul nga awaten ti umawat ti offer iti Personal account da.",

  "org.ownershipTransfer.createdAt": "Nadawat idi {date}",

  "org.ownershipTransfer.errorDetail":

    "Saan a ma-load ti status ti ownership transfer. Kitaem ti koneksion ken padasem manen.",

  "org.ownershipTransfer.errorTitle": "Saan a ma-load ti ownership transfer",

  "org.ownershipTransfer.expiresAt": "Ag-expire iti {date}",

  "org.ownershipTransfer.initiateHint":

    "Ikabil ti Personal ExItS ID ti umawat wenno i-paste ti Personal QR payload, sa i-resolve sakbay a dumawat.",

  "org.ownershipTransfer.keepPending": "Iti pay pending",

  "org.ownershipTransfer.lede":

    "Itdem ti ownership daytoy nga organisasion iti sabali a Personal ExItS account. Masapul nga awaten ti umawat.",

  "org.ownershipTransfer.noOrg": "Awan ti napili nga organisasion.",

  "org.ownershipTransfer.pendingHint":

    "Agur-uray a maawat ti umawat. Mabalinmo nga ikansela bayat a pending pay.",

  "org.ownershipTransfer.request": "Dumawat iti transfer",

  "org.ownershipTransfer.requestConfirm": "Ipatulod ti ownership offer",

  "org.ownershipTransfer.requestFailed": "Saan a madawat daytoy nga ownership transfer.",

  "org.ownershipTransfer.requestTitle": "Ibalbaliw ti ownership ken ni {name}?",

  "org.ownershipTransfer.resolve": "I-resolve",

  "org.ownershipTransfer.resolveFailed": "Saan a ma-resolve dayta a Personal identity.",

  "org.ownershipTransfer.resolvedTitle": "Target ti transfer",

  "org.ownershipTransfer.retry": "Padasem manen",

  "org.ownershipTransfer.staleConflict":

    "Nagsukat ti transfer. Na-refresh ti page ? kitaem manen.",

  "org.ownershipTransfer.statusPending": "Pending",

  "org.ownershipTransfer.targetHint":

    "Personal account laeng ti makaawat iti ownership. Saan a valid ditoy ti organization staff login.",

  "org.ownershipTransfer.targetLabel": "Personal ExItS ID wenno QR",

  "org.ownershipTransfer.targetPlaceholder": "EX-____-____ wenno exits://qr/?",

  "org.ownershipTransfer.targetRequired": "Ikabil ti Personal ExItS ID wenno QR payload.",

  "org.ownershipTransfer.tile": "Ibalbaliw ti ownership",

  "org.ownershipTransfer.title": "Ibalbaliw ti ownership",

  "org.title": "Manage business",

  "pageHeader.infoChip": "Info",

  "pageHeader.infoToggle": "Page information",

  "people.add": "[ILO] Add",

  "people.add.cancel": "[ILO] Cancel",

  "people.add.cannotAddSelf": "[ILO] You cannot add yourself.",

  "people.add.alreadyAdded": "{name} is already in your People list.",

  "people.add.alreadyAddedTitle": "Already added",

  "people.add.openExisting": "Open person",

  "people.add.confirm": "[ILO] Add person",

  "people.add.exitsId": "[ILO] ExItS ID",

  "people.add.exitsIdPlaceholder": "[ILO] EX-____-____",

  "people.add.find": "[ILO] Find person",

  "people.add.identityFound": "[ILO] Identity found",

  "people.add.lede": "[ILO] Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.add.notFound": "[ILO] No matching ExItS identity was found.",

  "people.add.requiredId": "[ILO] Enter an exact ExItS ID.",

  "people.add.scanHint": "[ILO] Paste the QR payload into ExItS ID, then find the person.",

  "people.connectionInbox": "Connection requests",

  "people.connectionInboxBadge": "{count} pending",

  "people.connectionInboxHelp": "Review incoming and outgoing connection requests.",

  "people.add.scanQr": "[ILO] Scan QR",

  "people.addPerson": "[ILO] Add person",

  "people.newTitle": "[ILO] Add person",

  "people.backToList": "[ILO] Back to People",

  "people.createKindTitle": "[ILO] Person type",

  "people.createKindLede":

    "[ILO] Choose without ExItS ID or link a Personal ExItS identity. Requesting a connection is a separate step.",

  "people.createKindWalkIn": "[ILO] Without ExItS ID",

  "people.createKindWalkInHint": "[ILO] Name and optional contact only. No ExItS account link.",

  "people.createKindExits": "[ILO] With ExItS Personal ID",

  "people.createKindExitsHint":

    "[ILO] Scan or enter their Personal ExItS ID to add them to your list.",

  "people.createKindChange": "[ILO] Change type",

  "people.formLedeWalkIn":

    "[ILO] Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.formLedeExits":

    "[ILO] Find someone with their exact ExItS ID or QR payload. They get a connection request notification.",

  "people.sectionBasics": "[ILO] Basics",

  "people.sectionDetails": "[ILO] Contact details",

  "people.displayName": "[ILO] Name",

  "people.save": "[ILO] Add person",

  "people.saving": "[ILO] Adding?",

  "people.add.toggle": "[ILO] Add person",

  "people.add.close": "[ILO] Close add person",

  "people.identityPanel.title": "[ILO] ExItS identity",

  "people.identityPanel.lede":

    "[ILO] Scan or enter their Personal ExItS ID to confirm who you are adding.",

  "people.identityPanel.confirmHint":

    "[ILO] Review the identity above, then add them to your People list.",

  "people.listTitle": "[ILO] Your friends",
  "people.backToFriends": "[ILO] Back to friends",

  "people.filter.label": "[ILO] Filter people",

  "people.filter.all": "[ILO] All",

  "people.filter.connected": "[ILO] Connected",

  "people.filter.pending": "[ILO] Pending",

  "people.filter.local": "[ILO] Local",

  "people.filter.notConnected": "[ILO] Not connected",

  "people.noResultsTitle": "[ILO] No matches",

  "people.noResultsBody": "[ILO] Try a different name, ExItS ID, or filter.",

  "people.detail.amount": "[ILO] Amount",

  "people.detail.amountInvalid": "[ILO] Enter a valid amount.",

  "people.detail.block": "[ILO] Block friend",
  "people.detail.connectionAndSafety": "[ILO] Connection & safety",

  "people.detail.blockConfirmBody": "[ILO] This person cannot send you new connection requests until you unblock them.",

  "people.detail.blockedHelp": "[ILO] This person cannot send you new connection requests.",

  "people.detail.cancelRequest": "[ILO] Cancel request",

  "people.detail.confirmUtang": "[ILO] Continue",
  "people.detail.saveILent": "[ILO] Save I lent",
  "people.detail.saveIBorrowed": "[ILO] Save I borrowed",

  "people.detail.connectedSince": "[ILO] Connected since {date}",

  "people.detail.connection": "[ILO] Connection",

  "people.detail.connectionHelp": "[ILO] Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.iBorrowed": "[ILO] I borrowed money",

  "people.detail.iLent": "[ILO] I lent money",

  "people.detail.notConnectedHelp": "[ILO] Connecting lets both accounts recognize this Personal relationship. It does not create debt or organization access.",

  "people.detail.notFoundBody": "[ILO] This person is not in your People list.",

  "people.detail.notFoundTitle": "[ILO] Person not found",

  "people.detail.relationship": "[ILO] Relationship",

  "people.detail.requestConnection": "[ILO] Request connection",

  "people.detail.safety": "[ILO] Safety",

  "people.detail.sendAgain": "[ILO] Send again",

  "people.detail.sentOn": "[ILO] Sent {date}",

  "people.detail.unblock": "[ILO] Unblock",

  "people.detail.unlink": "[ILO] Unlink",

  "people.detail.unlinkConfirmAction": "[ILO] Unlink",

  "people.detail.unlinkConfirmBody": "[ILO] You will no longer be connected. Existing financial records will not be deleted.",

  "people.detail.unlinkConfirmTitle": "[ILO] Unlink {name}?",

  "people.detail.utang": "[ILO] Utang",

  "people.detail.waitingBody": "[ILO] Waiting for {name} to respond.",

  "people.detail.waitingTitle": "[ILO] Request pending",

  "people.emptyBody": "[ILO] Add someone you lend to, borrow from, or want to keep track of.",

  "people.emptyTitle": "[ILO] No people yet",

  "people.howToAdd.lede": "[ILO] Choose without ExItS ID or link a Personal ExItS identity.",

  "people.howToAdd.title": "[ILO] How to add",

  "people.howToAdd.withId": "[ILO] With ExItS Personal ID",

  "people.howToAdd.withIdHelp": "[ILO] Scan or enter their Personal ExItS ID to add them to your list. Requesting a connection is a separate step.",

  "people.howToAdd.withoutId": "[ILO] Without ExItS ID",

  "people.howToAdd.withoutIdHelp": "[ILO] Name and optional contact only. No ExItS account link.",

  "people.info.body1": "[ILO] People can be local contacts or identified ExItS users.",

  "people.info.body2": "[ILO] Connecting is optional and requires approval from the other person.",

  "people.info.body3": "[ILO] Connection consent and Utang records are separate.",

  "people.info.close": "[ILO] Got it",

  "people.info.open": "[ILO] About People",

  "people.info.title": "[ILO] About People",

  "people.loadError": "[ILO] Unable to load people.",

  "people.localAdd.confirm": "[ILO] Add person",

  "people.localAdd.email": "[ILO] Email (optional)",

  "people.localAdd.name": "[ILO] Name",

  "people.localAdd.nameRequired": "[ILO] Name is required.",

  "people.localAdd.phone": "[ILO] Phone (optional)",

  "people.localAdd.subtitle": "[ILO] Keep someone in People without linking an ExItS account. Connecting is optional and done separately from their profile.",

  "people.localAdd.title": "[ILO] Add local contact",

  "people.localContact": "[ILO] Local contact",

  "people.search": "[ILO] Search people",

  "people.searchPlaceholder": "[ILO] Search people...",
  "people.sort.label": "[ILO] Sort",
  "people.sort.name": "[ILO] Name",
  "people.sort.amount": "[ILO] Amount",
  "people.summaryBar.count": "[ILO] {count} People",
  "people.summaryBar.meta": "[ILO] {connected} Connected · {local} Local",
  "people.summaryBar.download": "[ILO] Download",

  "people.status.blocked": "[ILO] Blocked",

  "people.status.connected": "[ILO] Connected",

  "people.status.local": "[ILO] Local contact",

  "people.status.notConnected": "[ILO] Not connected",

  "people.status.requestPending": "[ILO] Request pending",

  "people.status.requestSent": "Request sent",

  "people.status.requestReceived": "Request received",

  "people.summary": "[ILO] {identified} with ExItS ID ? {local} local only",

  "people.title": "[ILO] People",

  "personal.backToMerchants": "Agsubli kadagiti tendaan",

  "personal.badge": "Personal",

  "personal.blockedBusinesses.blockedAt": "Blocked {date}",

  "personal.blockedBusinesses.empty": "No blocked businesses.",

  "personal.blockedBusinesses.lede": "Businesses that cannot send you customer connection requests or reminders.",

  "personal.blockedBusinesses.title": "Blocked businesses",

  "personal.blockedBusinesses.unblock": "Unblock",

  "personal.blockedBusinesses.unblockFailed": "Could not unblock this business.",

  "personal.consentAction.waitCooldown": "Please wait a moment before trying again.",

  "personal.body": "Start a Business and organization features continue on authorized surfaces.",

  "personal.customerLinks.accept": "Awaten",

  "personal.customerLinks.acceptFailed": "Saan a maawat ti kiddaw iti link.",

  "personal.customerLinks.acceptHint": "No awaten, bigbigenka ti tendaan para kadagiti order ken resibo. Saanna nga ited ti staff access.",

  "personal.customerLinks.blockBusiness": "Block this business",

  "personal.customerLinks.blockConfirm": "Blocking prevents this business from sending you future customer connection requests or reminders. It does not erase transactions held by the business.",

  "personal.customerLinks.blockFailed": "Could not block this business.",

  "personal.customerLinks.cardPrompt": "Kayat daytoy a tendaan nga i-link ti ExItS account-mo kas customerda.",

  "personal.customerLinks.decline": "Ibabawi",

  "personal.customerLinks.declineFailed": "Saan a maibabawi ti kiddaw iti link.",

  "personal.customerLinks.duplicateCount": "{count} pending from this store",

  "personal.customerLinks.emptyDetail": "No mangipatulod ti tendaan iti customer link request, agparang ditoy.",

  "personal.customerLinks.emptyTitle": "Awan ti agur-uray a kiddaw iti link",

  "personal.customerLinks.errorDetail": "Saan a ma-load dagiti customer link request. Padasen manen.",

  "personal.customerLinks.errorTitle": "Saan a ma-load dagiti kiddaw iti link",

  "personal.customerLinks.expiresAt": "Ag-expire",

  "personal.customerLinks.lede": "Awaten ti tendaan tapno i-link ti Personal account-mo kas customerda. Ibabawi no saanmo a mabigbig.",

  "personal.customerLinks.listTitle": "Agur-uray",

  "personal.customerLinks.requestedAt": "Na-request",

  "personal.customerLinks.statusAccepted": "Naawat",

  "personal.customerLinks.statusDeclined": "Nagtuki",



  "personal.customerLinks.historyTitle": "History",

  "personal.customerLinks.historyEmptyTitle": "No resolved link requests",

  "personal.customerLinks.historyEmptyDetail": "Accepted, declined, expired, and revoked requests appear here.",

  "personal.customerLinks.statusExpired": "Expired",

  "personal.customerLinks.statusRevoked": "Revoked",

  "personal.customerLinks.statusPending": "Agur-uray",

  "personal.customerLinks.title": "Dagiti kiddaw iti link ti tendaan",

  "personal.emptyDetail": "Agnayon ti tao ken irekord ti kuarta a pinalubos wenno utang.",

  "personal.emptyTitle": "Awan pay ti Utang",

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
  "personal.explore.billingBestValueSave": "Best value ÃÂ¢Ã¢âÂ¬Ã¢â¬Â Save {percent}%",
  "personal.explore.billingSavePercent": "Save {percent}%",
  "personal.explore.cycleSavings": "Save {percent}%",
  "personal.explore.cycleSavingsDetail": "Save {amount} ÃâÃÂ· {percent}%",
  "personal.explore.equivalentMonthly": "{amount}/month equivalent",
  "personal.startBusiness.baseAmount": "Base",
  "personal.startBusiness.discount": "Discount ({percent}%)",
  "personal.startBusiness.totalDueNow": "Total due now",
  "personal.startBusiness.paymentMethodsHint": "Usigen nga umuna ti total, kalpasanna ituloy iti secure a payment provider.",

  "personal.explore.billingToggleAria": "Billing period",

  "personal.explore.annualSavings": "Save {percent}% vs monthly",

  "personal.explore.capacityLine": "{branches} branch ÃâÃÂ· {staff} staff ÃâÃÂ· {devices} POS",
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
  "paymentMethods.loading": "Loading payment methodsÃÂ¢Ã¢âÂ¬ÃÂ¦",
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

  "personal.explore.localValidationNote": "Test mode: Ti Subscribe ket agtuloy iti secure a payment provider. Awan ti pudno a bayad.",
  "subscriptionCheckout.title": "Subscription checkout",
  "subscriptionCheckout.lede": "Usigen ti total ti plan, kalpasanna ituloy ti secure a panagbayad.",
  "subscriptionCheckout.loading": "Loading payment?",
  "subscriptionCheckout.retry": "Retry",
  "subscriptionCheckout.errorTitle": "Could not load payment",
  "subscriptionCheckout.errorDetail": "This subscription payment could not be loaded. Try again.",
  "subscriptionCheckout.missingOrganization": "Select your business organization to continue checkout.",
  "subscriptionCheckout.alreadyPaid": "This payment is already marked paid.",
  "subscriptionCheckout.viewReceipt": "View receipt",
  "subscriptionCheckout.testBannerTitle": "TEST PAYMENT",
  "subscriptionCheckout.testBannerBody": "Awan ti pudno a bayad. Test mode ti payment provider daytoy a checkout.",
  "subscriptionCheckout.summaryTitle": "Order summary",
  "subscriptionCheckout.plan": "Plan",
  "subscriptionCheckout.billing": "Billing",
  "subscriptionCheckout.reference": "Reference",
  "subscriptionCheckout.base": "Subtotal",
  "subscriptionCheckout.discount": "Discount",
  "subscriptionCheckout.total": "Total due",
  "subscriptionCheckout.methodTitle": "Payment method",
  "subscriptionCheckout.continueSecure": "Ituloy iti secure a panagbayad",
  "subscriptionCheckout.secureProviderHint": "Ituloyka iti secure a payment provider tapno malpas ti bayad.",
  "subscriptionCheckout.redirecting": "Luklukatan ti secure a panagbayad...",
  "subscriptionCheckout.hostedFailed": "Saan a narugian ti bayad. Padasem manen.",
  "billingPayment.verifyingTitle": "Naawat ti bayad",
  "billingPayment.verifyingBody": "Ma-verify ti bayadmo...",
  "billingPayment.paidTitle": "Aktibo ti subscription",
  "billingPayment.paidBody": "Aktibo ti subscriptionmo.",
  "billingPayment.pendingTitle": "Agur-uray ti bayad",
  "billingPayment.pendingBody": "Saan pay a kinumpirma ti payment provider daytoy a bayad.",
  "billingPayment.failedTitle": "Napaay ti bayad",
  "billingPayment.failedBody": "Awan ti nabaliw iti subscription. Mabalinmo a padasen manen.",
  "billingPayment.cancelledTitle": "Naikansela ti bayad",
  "billingPayment.cancelledBody": "Awan ti nabaliw iti subscription. Mabalinmo ti agsubli kadagiti plan ken agpadas manen.",
  "billingPayment.delayedTitle": "Ma-kumpirma pay laeng",
  "billingPayment.delayedBody": "Ma-kumpirma pay laeng ti bayadmo. Mabalinmo ti pumanaw ken kitaen manen ti Billing iti mabiit.",
  "billingPayment.tryAgain": "Padasem manen",
  "billingPayment.backToBilling": "Agsubli iti billing",
  "orgSubscription.continueSecure": "Ituloy iti secure a panagbayad",
  "orgSubscription.currency": "Kuarta",
  "orgSubscription.secureProviderHint": "Ituloyka iti secure a payment provider tapno malpas ti bayad.",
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
  "subscriptionCheckout.processing": "ProcessingÃÂ¢Ã¢âÂ¬ÃÂ¦",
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
  "subscriptionCheckout.card.scenarioSuccess": "4242ÃÂ¢Ã¢âÂ¬ÃÂ¦ success",
  "subscriptionCheckout.card.scenarioDecline": "4000ÃÂ¢Ã¢âÂ¬ÃÂ¦0002 fail",
  "subscriptionCheckout.card.scenarioProcessing": "4000ÃÂ¢Ã¢âÂ¬ÃÂ¦9995 processing",
  "subscriptionCheckout.card.ruleSuccess": "4242 4242 4242 4242 ÃÂ¢Ã¢â¬Â Ã¢â¬â¢ Paid",
  "subscriptionCheckout.card.ruleDecline": "4000 0000 0000 0002 ÃÂ¢Ã¢â¬Â Ã¢â¬â¢ Failed",
  "subscriptionCheckout.card.ruleProcessing": "4000 0000 0000 9995 ÃÂ¢Ã¢â¬Â Ã¢â¬â¢ Processing",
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

  "personal.explore.selectHint": "Mangrugi iti trial no adda. Dagiti bayad a plan ket agtuloy iti secure checkout. Awan ti pudno a bayad iti test mode.",

  "personal.explore.startTrial": "Start trial",

  "personal.explore.subscribe": "Ag-subscribe",
  "personal.subscriptions.title": "Dagiti suskripsion",
  "personal.subscriptions.lede": "Maysa laeng nga organisasion ti tunggal produkto. Dagiti nayon a tiendaan ket branch ti dayta nga organisasion.",
  "personal.subscriptions.noOrganization": "Awan ti organisasion",
  "personal.subscriptions.getStarted": "Rugian",
  "personal.subscriptions.openProduct": "Luktan",
  "personal.subscriptions.manage": "Taripatoen ti suskripsion",
  "personal.subscriptions.choosePlan": "Pilien ti plano",
  "personal.subscriptions.reactivate": "I-aktibo manen",
  "personal.subscriptions.upgrade": "I-ngato",
  "personal.subscriptions.managedByOrganization": "Ti suskripsion ket tartaripatoen ti organisasion",
  "personal.subscriptions.noActiveSubscription": "Awan ti aktibo a suskripsion",
  "personal.subscriptions.alreadyHave": "Adda kan ti organisasion para iti {product}.",
  "personal.subscriptions.trialEnds": "Agpatingga ti trial iti {date}",
  "personal.subscriptions.loadError": "Saan a maikarga dagiti suskripsion.",
  "personal.subscriptions.role": "Papel",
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

  "personal.guide.accessDeterminedOnOpen": "Makita ti pudno nga accessmo no lukatam daytoy a feature.",

  "personal.guide.availableWhenApplicable": "Available no maikari.",

  "personal.guide.availableWhenSupported": "Available no suportaran ti browser ti panag-install.",

  "personal.guide.category.account": "Account",

  "personal.guide.category.activity": "Aktibidad",

  "personal.guide.category.business": "Negosio",

  "personal.guide.category.money": "Kuarta ken Utang",

  "personal.guide.category.people": "Tattao",

  "personal.guide.category.productivity": "Produktibidad",

  "personal.guide.category.shopping": "Panaggatang",

  "personal.guide.collapse": "Ilemmeng ti detalye",

  "personal.guide.emptyFilter": "Awan feature iti daytoy a filter.",

  "personal.guide.expand": "Ipakita ti detalye",

  "personal.guide.feature.account-security.bullet1": "Piliem ti pagsasaom.",

  "personal.guide.feature.account-security.bullet2": "Isaad ti light, dark, wenno system a tema.",

  "personal.guide.feature.account-security.bullet3": "Baliwan ti density tapno komportable ti screen.",

  "personal.guide.feature.account-security.description": "Pagsasao, tema, ken langa ti app iti devicemo.",

  "personal.guide.feature.account-security.title": "Dagiti pangruna a setting",

  "personal.guide.feature.business-qr.bullet1": "I-scan ti business QR babaen ti camera ti telepono.",

  "personal.guide.feature.business-qr.bullet2": "Lukatan ti public store, sa ag-sign in wenno agrehistro no masapul.",

  "personal.guide.feature.business-qr.bullet3": "Ti business QR ket aglukat iti store. Saan a mangiyalis iti ownership.",

  "personal.guide.feature.business-qr.description": "Lukatan ti participating store manipud iti business QRna.",

  "personal.guide.feature.business-qr.title": "I-scan ti business QR",

  "personal.guide.feature.business-switching.bullet1": "Lukatan ti More tapno lumipat no adda negosiom.",

  "personal.guide.feature.business-switching.bullet2": "Masapul ti internet tapno lumipat.",

  "personal.guide.feature.business-switching.bullet3": "Ti staff account ket agtalinaed iti organisasionna.",

  "personal.guide.feature.business-switching.description": "Lumipat iti nagbaetan ti Personal ken dagiti negosio a kukuam.",

  "personal.guide.feature.business-switching.title": "Lumipat iti negosio",

  "personal.guide.feature.checkout.bullet1": "Kitaen ti checkout ti current price, stock, ken fulfillment.",

  "personal.guide.feature.checkout.bullet2": "Pickup wenno delivery ket agdasig no ania ti ipaay ti merchant.",

  "personal.guide.feature.checkout.bullet3": "Cash, GCash, wenno Utang agparang laeng no suportaran ti store.",

  "personal.guide.feature.checkout.description": "Ag-order babaen ti agdama a presio ken options ti store.",

  "personal.guide.feature.checkout.title": "Checkout",

  "personal.guide.feature.customer-links.bullet1": "Mabalin a dawaten ti store a ikonekta ti Personal accountmo.",

  "personal.guide.feature.customer-links.bullet2": "Awaten laeng dagiti store a mabigbigmo.",

  "personal.guide.feature.customer-links.bullet3": "Daytoy customer link, saan a staff access.",

  "personal.guide.feature.customer-links.description": "Awaten ti dawat ti store a i-linkka kas kustomerda.",

  "personal.guide.feature.customer-links.title": "Relasion kas kustomer",

  "personal.guide.feature.install-pwa.bullet1": "Opsional ti install ? mabalinmo nga agtuloy iti browser.",

  "personal.guide.feature.install-pwa.bullet2": "No maidatag, inayon ti ExItS kasla app iti telepono.",

  "personal.guide.feature.install-pwa.bullet3": "Agtuloy iti browser no awan install.",

  "personal.guide.feature.install-pwa.description": "Inayon ti ExItS iti home screen no palubosan ti browser.",

  "personal.guide.feature.install-pwa.title": "I-install ti ExItS",

  "personal.guide.feature.invitations.bullet1": "Awaten wenno ikkaten dagiti kayat a makikonekta.",

  "personal.guide.feature.invitations.bullet2": "Kitaen dagiti request a naipatulod ken naawatmo.",

  "personal.guide.feature.invitations.bullet3": "Ti panagkonekta ket saan nga agited iti access iti negosiom.",

  "personal.guide.feature.invitations.description": "Kitaen dagiti connection request manipud kadagiti sabali a Personal account.",

  "personal.guide.feature.invitations.title": "Dagiti imbitasion ken dawat",

  "personal.guide.feature.my-orders.bullet1": "Kitaen dagiti recent nga order ken statusda.",

  "personal.guide.feature.my-orders.bullet2": "Lukatan ti order para iti pickup, delivery, ken bayad.",

  "personal.guide.feature.my-orders.bullet3": "Adda pay status updates iti Notifications no naipatulod.",

  "personal.guide.feature.my-orders.description": "Suroten dagiti order a nainayonmo kadagiti naikonektar a store.",

  "personal.guide.feature.my-orders.title": "Dagiti orderko",

  "personal.guide.feature.notifications.bullet1": "Basaen ti order status manipud kadagiti store.",

  "personal.guide.feature.notifications.bullet2": "Kitaen dagiti imbitasion ken customer-link a dawat.",

  "personal.guide.feature.notifications.bullet3": "Lukatan ti pakaammo tapno mapanka iti related a screen.",

  "personal.guide.feature.notifications.description": "Kitaen dagiti order update, imbitasion, ken dawat iti maysa nga inbox.",

  "personal.guide.feature.notifications.title": "Dagiti pakaammo",

  "personal.guide.feature.ownership-transfer.bullet1": "Mabalin nga idatag kenka ti agdama nga owner ti ownership.",

  "personal.guide.feature.ownership-transfer.bullet2": "Kitaen ti dawat, sa awaten wenno ikkaten.",

  "personal.guide.feature.ownership-transfer.bullet3": "Ti panag-scan iti business QR ket saan a mangiyalis iti ownership.",

  "personal.guide.feature.ownership-transfer.description": "Kitaen ti dawat a maiyalis ti negosio iti Personal accountmo.",

  "personal.guide.feature.ownership-transfer.title": "Panagiyalis ti ownership",

  "personal.guide.feature.people.bullet1": "Agnayon iti tao with wenno without ExItS account.",

  "personal.guide.feature.people.bullet2": "Lukatan ti maysa a tao tapno makita ti relasionyo.",

  "personal.guide.feature.people.bullet3": "Ti People ti listaan iti likod ti Utang ken invite.",

  "personal.guide.feature.people.description": "Listaan dagiti tattao a suksukimatem para iti Utang ken koneksion.",

  "personal.guide.feature.people.title": "Tattao",

  "personal.guide.feature.personal-qr.bullet1": "Ipakita ti Personal QR iti gayyem wenno store.",

  "personal.guide.feature.personal-qr.bullet2": "Palubosam ida nga inayonka nga awan panagtype ti ID.",

  "personal.guide.feature.personal-qr.bullet3": "Daytoy Personal identity, saan a business QR.",

  "personal.guide.feature.personal-qr.description": "Ibingay ti Personal ExItS IDmo tapno masarakan daka.",

  "personal.guide.feature.personal-qr.title": "Personal QR",

  "personal.guide.feature.profile.bullet1": "Kitaen ti nagan a maipakita iti Personal accountmo.",

  "personal.guide.feature.profile.bullet2": "Updateem no kasano ka a makita dagiti tattao ken stores.",

  "personal.guide.feature.profile.bullet3": "Taripatuen a husto ti contact detailsmo.",

  "personal.guide.feature.profile.description": "Kitaen ken updateen ti nagan ken contact detailsmo.",

  "personal.guide.feature.profile.title": "Personal a profile",

  "personal.guide.feature.shopping-cart.bullet1": "Maysa laeng a merchant ti adda iti cartmo iti maysa a tiempo.",

  "personal.guide.feature.shopping-cart.bullet2": "Agtalinaed ti cart no ag-refreshka wenno pumanawka sa agsubli.",

  "personal.guide.feature.shopping-cart.bullet3": "Malpas ti cart no successful ti order.",

  "personal.guide.feature.shopping-cart.description": "Agnayon kadagiti items manipud iti maysa a store, sa ag-checkout.",

  "personal.guide.feature.shopping-cart.title": "Cart",

  "personal.guide.feature.start-business.bullet1": "Piliem ti plan, sa aramiden ti negosiom.",

  "personal.guide.feature.start-business.bullet2": "Mabalinmo a tagikuaen ti negosio nga saan a staff.",

  "personal.guide.feature.start-business.bullet3": "Ti availability ket agdasig iti account ken plan options.",

  "personal.guide.feature.start-business.description": "Agaramid iti organisasion ken lukatan ti owner workspace.",

  "personal.guide.feature.start-business.title": "Mangrugi iti Negosio",

  "personal.guide.feature.stores.bullet1": "Kitaen dagiti store a nangilink kenka kas kustomer.",

  "personal.guide.feature.stores.bullet2": "Lukatan ti store tapno aggatang no available ti order.",

  "personal.guide.feature.stores.bullet3": "Dagiti options ket agdasig iti dayta a negosio.",

  "personal.guide.feature.stores.description": "Kitaen dagiti negosio a naikonektar iti Personal accountmo.",

  "personal.guide.feature.stores.title": "Dagiti store",

  "personal.guide.feature.todo-reminders.bullet1": "Isaad ti due date no agaramidka wenno ag-edit.",

  "personal.guide.feature.todo-reminders.bullet2": "Kitaen ti Today, Upcoming, ken Overdue iti Home ken To-do.",

  "personal.guide.feature.todo-reminders.bullet3": "Pakauna laeng daytoy ? saanna a tignayen ti kuarta.",

  "personal.guide.feature.todo-reminders.description": "Usaren dagiti due dates tapno makita ti upcoming ken overdue.",

  "personal.guide.feature.todo-reminders.title": "Pakauna kadagiti aramiden",

  "personal.guide.feature.todo.bullet1": "Agnayon iti aramiden para ita wenno intono.",

  "personal.guide.feature.todo.bullet2": "Kompletoen, i-reopen, wenno ikansela no nagbaliw ti plano.",

  "personal.guide.feature.todo.bullet3": "I-link ti aramiden iti tao wenno Utang account no masapul.",

  "personal.guide.feature.todo.description": "Ilista dagiti personal nga aramiden ken due dates.",

  "personal.guide.feature.todo.title": "Aramiden",

  "personal.guide.feature.utang-settlement.bullet1": "I-settle no awanen ti mabayadan.",

  "personal.guide.feature.utang-settlement.bullet2": "Adda nalawag a record a nalpasen ti account.",

  "personal.guide.feature.utang-settlement.bullet3": "Lukatan ti Utang account tapno ag-settle sadiay.",

  "personal.guide.feature.utang-settlement.description": "Iserram ti balance no nalpasen kayo iti sabali a tao.",

  "personal.guide.feature.utang-settlement.title": "Settlement",

  "personal.guide.feature.utang.bullet1": "I-record ti kuarta a pinautangmo ken inutangmo.",

  "personal.guide.feature.utang.bullet2": "Kitaen dagiti balances ken agnayon iti bayad.",

  "personal.guide.feature.utang.bullet3": "Lukatan ti account para iti amin a history.",

  "personal.guide.feature.utang.description": "Sukimaten ti utangmo wenno utang kenka.",

  "personal.guide.feature.utang.title": "Utang",

  "personal.guide.filterAll": "Amin",

  "personal.guide.filterAria": "Filter ti progreso ti guide",

  "personal.guide.filterCompleted": "Nalpasen",

  "personal.guide.filterNotExplored": "Saan pay a nasukimat",

  "personal.guide.lede": "Ammoem no ania ti maaramidmo iti Personal accountmo.",

  "personal.guide.markLearned": "Markaan a nasursuro",

  "personal.guide.percent": "{percent}%",

  "personal.guide.progress": "{explored} iti {total} a features ti nasukimat",

  "personal.guide.showHomeCard": "Ipakita ti guide card iti Home",

  "personal.guide.stateInProgress": "Nalukatan",

  "personal.guide.stateLearned": "Nalpasen",

  "personal.guide.stateNotExplored": "Saan pay a nasukimat",

  "personal.guide.title": "Sukimaten ti ExItS",

  "personal.guide.tryIt": "Padasen",

  "personal.guide.whatYouCanDo": "Ania ti maaramidmo:",

  "personal.home.actionLent": "Kuarta a pinautangko",

  "personal.home.actionOwe": "Kuarta a utangko",

  "personal.home.actionPeople": "Add person",
  "personal.home.actionPerson": "Person",

  "personal.home.actionStartBusiness": "Start a Business",
  "personal.home.actionBusiness": "Business",

  "personal.home.actionStores": "Stores",

  "personal.home.actionTodo": "Add to-do",

  "personal.home.active": "Aktibo",

  "personal.home.activeMine": "Ti aktibok",

  "personal.home.activeShared": "Naipamigay nga info",

  "personal.home.attentionDueSoon": "{count} payments due soon",

  "personal.home.attentionDueSoonOne": "{name} ? due soon",

  "personal.home.attentionOverdue": "{count} payments overdue",

  "personal.home.attentionOverdueOne": "{name} ? payment overdue",

  "personal.home.attentionPending": "{count} entries need confirmation",

  "personal.home.guideCardContinue": "Ituloy ti guide",

  "personal.home.guideCardDismiss": "Ilemmeng ti guide card",
  "personal.home.guideCardHideNextLogin": "Saan nga ipakita iti sumaruno a panag-sign in",

  "personal.home.guideCardLede": "Ammoem dagiti features a available iti Personal accountmo.",

  "personal.home.guideCardTitle": "Sukimaten ti ExItS",

  "personal.home.iOwe": "Utangko",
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

  "personal.home.owedToMe": "Utang kaniak",

  "personal.home.people": "Tattao",

  "personal.home.personalTracker": "Personal Tracker",
  "personal.home.welcome": "Welcome,",

  "personal.home.quickActions": "Napardas a tignay",

  "personal.home.retry": "Padasen manen",

  "personal.home.stores": "Stores",

  "personal.home.storesEmptyClear": "No store balances to pay right now.",

  "personal.home.storesEmptyNone": "No connected stores yet. Link a store from More.",

  "personal.home.storesLoading": "Loading store balances?",

  "personal.home.storesToPay": "Stores to Pay",

  "personal.home.storesUnavailable": "Store balances are unavailable right now.",

  "personal.home.todoEmpty": "Awan pay ti nalukat nga aramiden. Agnayon manipud iti Aramiden.",

  "personal.home.todoSoon": "Agparang ditoy dagiti personal nga aramiden iti sumaruno a panagbalbaliw.",

  "personal.home.todoSummary": "Aramiden",
  "personal.home.viewAllTodo": "View all",

  "personal.home.todoUnavailable": "Saan a magun-od ita ti bilang dagiti aramiden.",

  "personal.home.todoCachedSummary": "Showing saved to-dos from this device.",

  "personal.home.utangSnapshot": "Personal Tracker",

  "personal.home.utangSummary": "Pakabuklan ti Utang",

  "personal.home.viewAllUtang": "View all Utang",

  "personal.lede": "Bantayan ti personal nga Utang, to-do, ken stores.",

  "personal.merchantReceipt.backToStatement": "Agsubli iti aktibidad",
  "personal.merchantReceipt.title": "Purchase summary",

  "personal.merchantReceipt.errorTitle": "Saan a ma-load ti resibo",

  "personal.merchantReceipt.lede": "Dagiti sale line manipud iti merchant ledger (read-only).",

  "personal.merchantReceipt.linesSection": "Dagiti linya",

  "personal.merchantReceipt.loadFailed": "Saan a ma-load ti receipt. Padasen manen.",

  "personal.merchantReceipt.missing": "Saan a nabirukan daytoy a receipt.",

  "personal.merchantReceipt.missingTitle": "Saan a nabirukan ti resibo",

  "personal.merchantReceipt.store": "Tindaan",

  "personal.merchantStatement.backToStores": "Agsubli kadagiti tendaan",

  "personal.merchantStatement.denied": "Saan a mautorizado a kitaen ti activity daytoy a store.",

  "personal.merchantStatement.deniedHint": "Ti naka-link a Personal account laeng ti maka-kita iti purchase history daytoy a store.",

  "personal.merchantStatement.deniedTitle": "Awan ti access",

  "personal.merchantStatement.errorTitle": "Saan a ma-load ti aktibidad",

  "personal.merchantStatement.historyLoadError": "Your store connection is still active. Try again.",

  "personal.merchantStatement.historyLoadErrorHint": "This is a temporary data problem, not a broken store connection.",

  "personal.merchantStatement.historyLoadErrorTitle": "Purchase history couldn't be loaded",

  "personal.merchantStatement.historyLocked": "Masapul ti Personal extended-history entitlement para kadagiti nadugangan a settled records.",

  "personal.merchantStatement.historyLockedTitle": "Naka-lock ti extended history",

  "personal.merchantStatement.historyNotReady": "Your store connection is active, but purchase history is still being prepared.",

  "personal.merchantStatement.historyNotReadyHint": "Try again shortly. Past seller-owned records stay with the store.",

  "personal.merchantStatement.historyNotReadyTitle": "Purchase history is not ready yet",

  "personal.merchantStatement.historyUnlock": "Lukatan ti rewards",

  "personal.merchantStatement.lede": "Outstanding balance ken recent purchases manipud iti linked store (read-only).",

  "personal.merchantStatement.loadFailed": "Saan a ma-load ti merchant activity. Padasen manen.",

  "personal.merchantStatement.loadMore": "Load more",

  "personal.merchantStatement.missing": "Saan pay a ma-load dagiti gatang para iti store link ditoy.",

  "personal.merchantStatement.missingHint": "Mabalin a pasardengen pay ti tindahan ti customer link mo, wenno awan pay na-record a sale. Padasen manen inton agangay.",

  "personal.merchantStatement.missingTitle": "Saan a magun-od ti purchase history",

  "personal.merchantStatement.noActivityDetail": "Dagiti sale, resibo, ken Utang activity manipud iti store ket agparang ditoy inton na-recorden.",

  "personal.merchantStatement.noActivityHint": "Ag-gatang iti daytoy a store wenno agsubli inton adda in-store purchase mo.",

  "personal.merchantStatement.noActivityTitle": "Awan pay dagiti gatang",

  "personal.merchantStatement.olderEmptyDetail": "Awan ti nadugangan a settled activity a naisubli para iti daytoy a store.",

  "personal.merchantStatement.olderEmptyTitle": "Awan ti nadugangan a settled rows",

  "personal.merchantStatement.olderLoad": "I-load ti nadugangan a history",

  "personal.merchantStatement.olderSection": "Nadugangan a settled history",

  "personal.merchantStatement.openDebtEmptyDetail": "Adda outstanding balance, ngem awan ti open-debt activity rows a naisubli.",

  "personal.merchantStatement.openDebtEmptyTitle": "Awan ti open-debt rows",

  "personal.merchantStatement.openDebtSection": "Nakalukat nga utang",

  "personal.merchantStatement.openPurchases": "Dagiti gatang ken aktibidad",

  "personal.merchantStatement.openReceipt": "Kitaen ti purchase summary",

  "personal.merchantStatement.outstandingLabel": "Agdama a balanse",

  "personal.merchantStatement.recentEmptyDetail": "Agparang ditoy ti recent purchases ken Utang activity no available.",

  "personal.merchantStatement.recentEmptyTitle": "Awan ti nabiit nga aktibidad",

  "personal.merchantStatement.recentSection": "Nabiit nga aktibidad",

  "personal.merchantStatement.title": "Aktibidad ti tendaan",

  "personal.merchants.listTitle": "[ILO] Your stores",

  "personal.merchants.listLede": "[ILO] Shop, review purchases, and manage store connections.",

  "personal.merchants.search": "[ILO] Search stores",

  "personal.merchants.searchPlaceholder": "[ILO] Store name",

  "personal.merchants.filter.label": "[ILO] Filter stores",

  "personal.merchants.filter.all": "[ILO] All",

  "personal.merchants.filter.canOrder": "[ILO] Can order",

  "personal.merchants.filter.unavailable": "[ILO] Unavailable",

  "personal.merchants.noResultsTitle": "[ILO] No matches",

  "personal.merchants.noResultsBody": "[ILO] Try a different store name or filter.",

  "personal.merchants.linkedAs": "[ILO] Linked as {name}",

  "personal.merchants.linkedSince": "[ILO] Linked",

  "personal.merchants.manageConnection": "[ILO] Manage connection",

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

  "personal.merchantsEmptyDetail": "No i-link ti business ti Personal account-mo kas customer, agparang ditoy tapno makapag-orderka.",

  "personal.merchantsEmptyTitle": "Awan ti naka-konekta a tendaan",

  "personal.merchantsLede": "Gumatang kadagiti tendaan a naka-linkka. Saan a mairaman iti daytoy a package ti public storefront URL.",

  "personal.merchantsLink": "Dagiti tendaan",

  "personal.merchantsTitle": "Dagiti tendaan",

  "personal.more.back": "Back to More",

  "personal.more.exploreExits": "Sukimaten ti ExItS",

  "personal.ownershipTransfers.moreTile": "Panagbalbaliw ti ownership",

  "personal.workplaces.title": "Dagiti workplace",

  "personal.workplaces.lede":

    "Dagiti negosio a pagtrabahoam kas staff. Ti Personal account mo naisina iti work login ti tunggal workplace.",

  "personal.workplaces.moreTile": "Dagiti workplace",

  "personal.workplaces.pendingSection": "Pending a invitations",

  "personal.workplaces.mineSection": "Dagiti workplace ko",

  "personal.workplaces.pendingEmpty": "Awan ti pending a staff invitation.",

  "personal.workplaces.openInvitations": "Lukatan ti staff invitations",

  "personal.workplaces.emptyTitle": "Saan ka pay a parte iti aniaman a workplace.",

  "personal.workplaces.emptyDetail":

    "No awatenmo ti staff invitation, agtalinaed ti workplace ditoy agraman ti work login mo.",

  "personal.workplaces.loadError": "Saan a ma-load dagiti workplace.",

  "personal.workplaces.statusActive": "Active a staff",

  "personal.workplaces.statusSuspended": "Nasuspinde",

  "personal.workplaces.role": "Role",

  "personal.workplaces.branch": "Branch",

  "personal.workplaces.roleUnknown": "Saan pay a na-assign",

  "personal.workplaces.branchUnknown": "Saan pay a na-assign",

  "personal.workplaces.branchPending": "Ma-assign kalpasan ti sync",

  "personal.workplaces.workLogin": "Work login",

  "personal.workplaces.personalAccount": "Personal account",

  "personal.workplaces.open": "Lukatan ti workplace",

  "personal.workplaces.openNamed": "Lukatan ti {org}",

  "personal.workplaces.copyLogin": "Kopiaen ti login",

  "personal.workplaces.copied": "Nakopia",

  "personal.workplaces.copyFailed": "Saan a makopia ti work login.",

  "personal.workplaces.acceptedTitle": "Addaka itan iti team",

  "personal.workplaces.acceptedLede": "Staffka itan iti {org}.",

  "personal.workplaces.viewMine": "Kitaen dagiti workplace ko",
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

  "personal.ownershipTransfers.moreTileCount": "Panagbalbaliw ti ownership ({count})",

  "personal.ownershipTransfers.title": "Panagbalbaliw ti ownership",

  "personal.ownershipTransfers.lede":

    "No adda mangipaay kenka ti ownership ti negosyo, kitaen ken awaten wenno ikasta ditoy.",

  "personal.ownershipTransfers.emptyTitle": "Awan ti agur-uray a panagbalbaliw ti ownership",

  "personal.ownershipTransfers.emptyDetail":

    "Makita ditoy dagiti ipaay a maibalhin kenka ti ownership ti negosyo.",

  "personal.ownershipTransfers.errorTitle": "Saan a ma-load dagiti transfer",

  "personal.ownershipTransfers.errorDetail":

    "Saan a ma-load dagiti ownership transfers. Kitaem ti koneksion ken padasem manen.",

  "personal.ownershipTransfers.retry": "Padasem manen",

  "personal.ownershipTransfers.cardHint":

    "No awaten, sika ti Organization Owner. Agtalinaed iti organisasion ti datos ti negosyo.",

  "personal.ownershipTransfers.expiresAt": "Agpatingga iti {date}",

  "personal.ownershipTransfers.statusPending": "Agur-uray",

  "personal.ownershipTransfers.statusExpired": "Nagpatingga",

  "personal.ownershipTransfers.expiredDetail":

    "Nagpatingga daytoy nga ipaay. Agkiddaw iti baro iti agdama a nagtengngel no masapul pay.",

  "personal.ownershipTransfers.accept": "Awaten",

  "personal.ownershipTransfers.decline": "Ikasta",

  "personal.ownershipTransfers.cancel": "Ikansela",

  "personal.ownershipTransfers.acceptTitle": "Agbalin a nagtengngel ti {name}?",

  "personal.ownershipTransfers.acceptBulletOwner":

    "Sika agbalin a Organization Owner daytoy a negosyo.",

  "personal.ownershipTransfers.acceptBulletLeave":

    "Pumanaw ti agdama a nagtengngel manipud iti organisasion.",

  "personal.ownershipTransfers.acceptBulletDataStays":

    "Agtalinaed iti organisasion ti profile, staff, inventory, lako, ken suppliers.",

  "personal.ownershipTransfers.acceptBulletNotTransferred":

    "Daytoy ket saan a mangibalhin ti Personal data, Personal Utang, wagas ti bayad, POS-local roles, wenno device registrations.",

  "personal.ownershipTransfers.acceptConfirm": "Awaten ti ownership",

  "personal.ownershipTransfers.declineTitle": "Ikasta ti ownership ti {name}?",

  "personal.ownershipTransfers.declineConfirm": "Ikasta ti ipaay",

  "personal.ownershipTransfers.acceptFailed": "Saan a maawatan daytoy nga ownership transfer.",

  "personal.ownershipTransfers.declineFailed": "Saan a maikasta daytoy nga ownership transfer.",

  "personal.ownershipTransfers.staleConflict":

    "Nagbaliw ti transfer. Na-refresh ti lista ? kitaem manen.",

  "personal.ownershipTransfers.successTitle": "Sika tattan ti nagtengngel ti {name}",

  "personal.ownershipTransfers.successDetail":

    "Mabalinmo a lukatan ti business workspace ita, wenno agtalinaed iti Personal.",

  "personal.ownershipTransfers.goToBusiness": "Mapan iti negosyo",

  "personal.ownershipTransfers.stayPersonal": "Agtalinaed iti Personal",

  "personal.more.group.account": "Account",

  "personal.more.group.business": "Settings & business",

  "personal.more.group.commerce": "Stores & orders",

  "personal.more.group.social": "People & alerts",

  "personal.more.lede": "Stores, preferences, and Start a Business.",

  "personal.more.startBusiness": "Start a Business",

  "personal.more.stores": "Dagiti tindaan",

  "personal.more.switchToBusiness": "Switch to business",

  "personal.more.switchingBusiness": "Switching?",

  "personal.more.title": "Ad-adu pay",
  "personal.install.title": "Inayon ti ExItS iti teleponom",
  "personal.install.detail": "Luktam ti ExItS manipud iti Home Screen iti sumaruno.",
  "personal.install.accept": "Inayon ti ExItS",
  "personal.install.later": "Inton sabali",
  "personal.install.iosTitle": "Inayon ti ExItS iti Home Screen",
  "personal.install.iosStep1": "Pindutem ti Share",
  "personal.install.iosStep2": "Pilien ti \"Add to Home Screen\"",
  "personal.install.iosStep3": "Pindutem ti \"Add\"",
  "personal.install.gotIt": "Nalpasen",
  "personal.install.more": "Inayon ti ExItS",
  "personal.install.unsupported": "Inayon ti ExItS inton kabaelan ti browser ti Home Screen icon.",
  "personal.install.accepted": "Pasingkedam ti prompt ti browser tapno malpas ti pananginayon ti ExItS.",

  "personal.myOrdersLede": "Dagiti pickup ken delivery order a naiyulogmo kadagiti naka-konekta a tendaan.",

  "personal.myOrdersLink": "Dagiti orderko",

  "personal.myOrdersTitle": "Dagiti orderko",

  "personal.nav.aria": "Personal navigation",

  "personal.nav.home": "Balay",

  "personal.nav.more": "Ad-adu pay",

  "personal.nav.orders": "Dagiti order",

  "personal.nav.todo": "Aramiden",

  "personal.nav.utang": "Utang",

  "personal.orderingAvailable": "Mabalin nga ag-order",

  "personal.orderingUnavailable": "Saan a mabalin nga ag-order",

  "personal.orderingUnavailableDetail": "Saan nga awaten daytoy a store ti online customer orders ita.",

  "personal.orderingUnavailableHint": "Agawidka manen, wenno kitaen ti purchase history mo iti daytoy a store.",

  "personal.profile.accountClass": "Account class",

  "personal.profile.cancel": "Cancel",

  "personal.profile.edit": "I-edit ti profile",

  "personal.profile.email": "Email",

  "personal.profile.lede": "Detalye ti Personal account mo.",

  "personal.profile.loadFailed": "Saan a available ti profile",

  "personal.profile.loadFailedDetail": "Saan a ma-load ti profile. Padasen manen.",

  "personal.profile.loading": "Agload ti profile?",

  "personal.profile.name": "Nagan",

  "personal.profile.save": "I-save",

  "personal.profile.saveFailed": "Saan a na-save ti profile.",

  "personal.profile.saving": "Ag-save?",

  "personal.profile.title": "Profile",

  "personal.profile.updated": "Na-update ti profile.",

  "personal.profile.username": "Username",

  "personal.rewards.comingSoon": "Um-ay iti sumaruno nga update ti reward balance ken redemption. Ditoy met ti extended history unlock.",

  "personal.rewards.lede": "Personal reward points ken feature unlocks.",

  "personal.rewards.title": "Rewards",

  "personal.shopLede": "Kitaen dagiti available a produkto para iti pickup wenno delivery.",

  "personal.shopLink": "Gumatang",

  "personal.social.accept": "Accept",

  "personal.social.acceptFailed": "Could not accept this invitation.",

  "personal.social.acceptLede": "Accept only if you recognize the person who invited you.",

  "personal.social.acceptSuccess": "Invitation accepted. Shared Utang is now linked.",

  "personal.social.acceptTitle": "Utang invitation",

  "personal.social.addReminder": "Add reminder",

  "personal.social.cancelReminder": "Cancel",

  "personal.social.customerLinkAcceptedHint": "Active ti store link iti account-mo.",

  "personal.social.customerLinkDeclinedHint": "Saanen a pending daytoy a link request.",

  "personal.social.decline": "Decline",

  "personal.social.declineFailed": "Could not decline this invitation.",

  "personal.social.declineSuccess": "Invitation declined.",

  "personal.social.invitationsEmptyDetail": "Create an invitation from a relationship detail.",

  "personal.social.invitationsEmptyTitle": "No invitations",

  "personal.social.invitationsLede": "Invite people to share a Personal Utang record.",

  "personal.social.invitationsTitle": "Dagiti imbitasion",

  "personal.social.inviteAndRemind": "Invite and reminders",

  "personal.social.inviteFailed": "Could not create invitation.",

  "personal.social.inviteNoEmail": "No email on file",

  "personal.social.inviteToExits": "Invite to ExItS",

  "personal.social.loadErrorDetail": "Check your connection and try again.",

  "personal.social.loadErrorTitle": "Could not load",

  "personal.social.markRead": "Mark read",

  "personal.social.missingTokenDetail": "Open the invitation link again.",

  "personal.social.missingTokenTitle": "Missing invitation",

  "personal.social.notif.customerLinkPreview": "Inayon ka ni {name} kas customer ken kayatna nga i-link ti ExItS account-mo.",

  "personal.social.notif.customerLinkPreviewGeneric": "Adda tendaan a nangayon kenka kas customer ken kayatna nga i-link ti ExItS account-mo.",

  "personal.social.notif.customerLinkTitle": "Kiddaw iti link ti tendaan",

  "personal.social.notif.todoReminderTitle": "Palagip iti aramiden",

  "personal.social.notif.utangReminderTitle": "Palagip iti utang",

  "personal.social.notif.ownershipTransferTitle": "Ownership transfer",

  "personal.social.notif.ownershipTransferPreview":

    "Kayat ni {name} nga i-transfer ti ownership kenka.",

  "personal.social.notif.ownershipTransferPreviewGeneric":

    "Adda negosio a kayatna nga i-transfer ti ownership kenka.",

  "personal.social.notif.orderUpdateTitle": "Update ti order",

  "personal.social.notif.orderAcceptedTitle": "Na-accept ti order",

  "personal.social.notif.orderRejectedTitle": "Na-decline ti order",

  "personal.social.notif.orderCancelledTitle": "Na-cancel ti order",

  "personal.social.notif.orderReadyTitle": "Ready para pickup",

  "personal.social.notif.orderOutForDeliveryTitle": "Out for delivery",

  "personal.social.notif.orderDeliveredTitle": "Na-deliver",

  "personal.social.notif.orderCollectedTitle": "Na-collect",

  "personal.social.notif.orderCompletedTitle": "Nalpas ti order",

  "personal.social.notificationsClose": "Irikep dagiti pakaammo",

  "personal.social.notificationsEmptyDetail": "New alerts will appear here.",

  "personal.social.notificationsEmptyTitle": "No notifications",

  "personal.social.notificationsLede": "In-app alerts for Personal Utang and reminders.",

  "personal.social.notificationsTitle": "Dagiti notipikasion",

  "personal.social.openCustomerLink": "Accept or decline",

  "personal.social.openCustomerLinkHint": "Opens the next screen where you can accept or decline this store.",

  "personal.social.openLinkedStores": "Kitaen dagiti naka-link a stores",

  "personal.social.openTodo": "Lukatan ti aramiden",

  "personal.social.openUtang": "Lukatan ti utang",

  "personal.social.qrConnectHint": "Use this to connect with me on ExItS.",

  "personal.social.qrImageAlt": "Personal ExItS QR code",

  "personal.social.qrLede": "Share this ID so others can invite you. Scanning alone does not create debt.",

  "personal.social.qrSafety": "No passwords or secrets are in this ID.",

  "personal.social.qrShareText": "Makikonekta kaniak iti ExItS",
  "personal.connect.with": "Makikonekta ken ni",
  "personal.connect.action": "Ikonekta",
  "personal.connect.cancel": "Ukasen",
  "personal.connect.continue": "Ituloy",
  "personal.connect.sent": "Naipatulod ti kiddaw",
  "personal.connect.alreadyConnected": "Nakonekta kayon",
  "personal.connect.requestSent": "Naipatulod ti kiddaw a koneksion",
  "personal.connect.requestReceived": "Imbaon nan ti kiddaw a koneksion kenka.",
  "personal.connect.viewInvitations": "Kitaen dagiti imbitasion",
  "personal.connect.self": "Daytoy ti bukodmo nga ExItS QR.",
  "personal.connect.unavailable": "Saan a magun-od daytoy nga ExItS ID.",
  "personal.connect.blocked": "Saan a magun-od ti koneksion.",
  "personal.connect.invalid": "Saan a husto daytoy a link.",

  "personal.social.qrTitle": "QR Ko",

  "personal.social.reminderDateRequired": "Choose a reminder time.",

  "personal.social.reminderFailed": "Could not create reminder.",

  "personal.social.reminderInOneHour": "Iti uneg ti 1 nga oras",

  "personal.social.reminderServerHint": "Ipaw-it ti ExItS daytoy a pannakaamang kas in-app notification iti naiskediula nga oras.",

  "personal.social.reminderTomorrow": "Inton bigat",

  "personal.social.reminderWhen": "Remind me at",

  "personal.social.resend": "Resend",

  "personal.social.revoke": "Revoke",

  "personal.social.tabAll": "Amin",

  "personal.social.tabUnread": "Saan pay a nabasa",

  "personal.social.unread": "Unread",

  "personal.social.unreadEmptyDetail": "Nakasurotka. Mapanka iti Amin tapno kitaem dagiti nasapa a pakaammo.",

  "personal.social.unreadEmptyTitle": "Awan ti saan pay a nabasa a pakaammo",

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

    "Naaramidenen ti negosyo, ngem saan a nagsukat ti session. Ag-sign in manen tapno lukatam.",

  "personal.startBusiness.slug": "Organization slug",

  "personal.startBusiness.slugHint": "Auto-filled from your business name. You cannot edit this.",

  "personal.startBusiness.slugPlaceholder": "Generated from your business name",

  "personal.startBusiness.submitting": "Creating?",

  "personal.startBusiness.title": "Start a Business",

  "personal.startBusiness.trialDays": "{days}-day trial, then the plan price.",

  "personal.startBusiness.useMyContactDetails": "Use my Personal contact details",

  "personal.startBusiness.validationRequired": "Enter a business name.",

  "personal.title": "Personal home",

  "personal.info.open": "[ILO] About Personal home",

  "personal.info.title": "[ILO] About Personal home",

  "personal.todo.add": "Agnayon ti aramiden",

  "personal.todo.back": "Agsubli kadagiti aramiden",

  "personal.todo.cancel": "Ikansela",

  "personal.todo.complete": "Markaan a nalpas",

  "personal.todo.completedToast": "Task completed",

  "personal.todo.concurrencyConflict": "Nagsukat daytoy nga aramiden. I-refresh ken padasem manen.",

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

  "personal.todo.countOpen": "Nalukat",

  "personal.todo.countOverdue": "Nalabesen",

  "personal.todo.countToday": "Ita",

  "personal.todo.countUpcoming": "Umadani",

  "personal.todo.createTitle": "Baro nga aramiden",

  "personal.todo.editTitle": "Edit to-do",

  "personal.todo.createSuccess": "To-do added",

  "personal.todo.createSuccessBody": "Your to-do was created.",

  "personal.todo.detailTitle": "Detalye ti aramiden",

  "personal.todo.dueAt": "Petsa/oras ti deadline (optional)",

  "personal.todo.dueLabel": "Deadline",

  "personal.todo.edit": "Urnosen",

  "personal.todo.emptyDetail": "Agaramid iti aramiden iti ngato wenno sukatan ti filter.",

  "personal.todo.emptyTitle": "Awan aramiden ditoy",

  "personal.todo.filterCancelled": "Naikansela",

  "personal.todo.filterCompleted": "Nalpasen",

  "personal.todo.filterOpen": "Nalukat",

  "personal.todo.filterOverdue": "Nalabesen",

  "personal.todo.filterToday": "Ita",

  "personal.todo.filterUpcoming": "Umadani",

  "personal.todo.filters": "Dagiti panagsala ti aramiden",
  "personal.todo.filterAll": "Amin nga aramid",
  "personal.todo.cardTitle": "Dagiti aramiden",
  "personal.todo.newTask": "Baro nga to-do",
  "personal.todo.railSection": "Aramid",
  "personal.todo.groupHeader": "{count} Tasks {label}",
  "personal.todo.closeDetail": "Irekep",
  "personal.todo.openFullDetail": "Lukatan ti apagisu a detalye",
  "personal.todo.emptyAllTitle": "Awan pay ti aramid",
  "personal.todo.emptyAllDetail": "Mangaramid iti aramid tapno mangrugi.",

  "personal.todo.genericError": "Adda ti biddut. Padasem manen.",

  "personal.todo.lede": "Pribadong aramiden a agtalinaed iti Personal account-mo.",

  "personal.todo.loadErrorDetail": "Kitaem ti koneksion ken padasem manen.",

  "personal.todo.loadErrorTitle": "Saan a makarga ti aramiden",

  "personal.todo.loading": "Agkarkarga ti aramiden",

  "personal.todo.noDue": "Awan deadline",

  "personal.todo.notes": "Dagiti nota (optional)",

  "personal.todo.priority": "Prioridad",

  "personal.todo.priorityHigh": "Nangato",

  "personal.todo.priorityLow": "Nababa",

  "personal.todo.priorityNone": "Awan",

  "personal.todo.priorityNormal": "Kadawyan",

  "personal.todo.reactivate": "I-reactivate",
  "personal.todo.delete": "Ikkaten",
  "personal.todo.deleteConfirmTitle": "Ikkaten daytoy a to-do?",
  "personal.todo.deleteConfirmDetail":
    "Permanente nga maikkat ti cancelled a to-do. Saanen a maisubli.",
  "personal.todo.deleteConfirm": "Permanente nga ikkaten",

  "personal.todo.relatedContact": "Tao",

  "personal.todo.relatedId": "ID a nairaman (optional)",

  "personal.todo.relatedNone": "Awan",

  "personal.todo.relatedOrder": "Order ti kostumer",

  "personal.todo.relatedOrg": "Organisasion",

  "personal.todo.relatedType": "Nairaman (optional)",

  "personal.todo.relatedUtang": "Pannakainaig iti Utang",

  "personal.todo.reminderAt": "Pannakaamang (optional)",

  "personal.todo.reminderDelivered": "Naipeyaw-it ti pannakaamang",

  "personal.todo.reminderPending": "Naiskediula ti pannakaamang",

  "personal.todo.reminderServerHint": "Mangipaw-it ti ExItS iti in-app notification iti daytoy nga oras bayat a naka-sign in ka.",

  "personal.todo.reopen": "Lukatan manen",

  "personal.todo.reopenedToast": "Task reopened",

  "personal.todo.save": "Idulin dagiti panagsukat",

  "personal.todo.saveSuccess": "Changes saved",

  "personal.todo.saveSuccessBody": "Your to-do was updated.",

  "personal.todo.status": "Kasasaad",

  "personal.todo.statusCancelled": "Naikansela",

  "personal.todo.statusCompleted": "Nalpasen",

  "personal.todo.statusOpen": "Nalukat",

  "personal.todo.statusUpdateFailed": "Could not update task status",

  "personal.todo.title": "Aramiden",

  "personal.todo.titleField": "Titulo",

  "personal.todo.undo": "Undo",

  "personal.todo.titleRequired": "Masapul ti titulo.",

  "personal.utang.accountsFilterEmptyDetail": "Try another filter or search.",

  "personal.utang.accountsFilterEmptyTitle": "No matching accounts",

  "personal.utang.accountsLoading": "Loading accounts?",

  "personal.utang.accountsUnavailable": "Accounts could not be loaded. Summary totals above are still available.",

  "personal.utang.activeAccounts": "Active accounts",

  "personal.utang.activity": "Aktibidad",

  "personal.utang.addAmount": "Agnayon ti kaadu",

  "personal.utang.addByExitsConfirmHint": "Kumpirmarem daytoy a tao sakbay nga inayon iti listaan.",

  "personal.utang.addByExitsHint": "Use a personal ExItS ID (EX-?), not an organization ID (ORG?). Resolve the person, confirm identity, then create a contact.",

  "personal.utang.addByExitsRequiresOnline": "Masapul ti internet tapno agnayon babaen ti ExItS ID.",

  "personal.utang.addByExitsTitle": "Agnayon babaen ti ExItS ID / QR",

  "personal.utang.addPerson": "Agnayon ti tao",

  "personal.utang.addPersonExits": "Agnayon ti tao babaen ti ExItS ID",

  "personal.utang.addPersonFirst": "Agnayon pay laeng ti tao",

  "personal.utang.addPersonKindChange": "Sukatan ti tipo",

  "personal.utang.addPersonKindExits": "Adda ExItS Personal ID",

  "personal.utang.addPersonKindExitsHint": "I-scan wenno i-type ti Personal ExItS ID tapno inayon da iti listaan.",

  "personal.utang.addPersonKindLede": "Pilien ti awan ExItS ID wenno i-link ti Personal ExItS identity.",

  "personal.utang.addPersonKindTitle": "Kasano agnayon",

  "personal.utang.addPersonKindWalkIn": "Awan ExItS ID",

  "personal.utang.addPersonKindWalkInHint": "Nagan ken optional contact laeng. Awan link iti ExItS account.",

  "personal.utang.addPersonManualTitle": "Agnayon nga awan ExItS ID",

  "personal.utang.adjustBalance": "Suruten ti balanse",

  "personal.utang.adjustmentDelta": "Adjustment (+/-)",

  "personal.utang.amount": "Kaadu",

  "personal.utang.amountRequired": "Ikabil ti kaadu a nangatngato ngem zero.",

  "personal.utang.back": "Agsubli iti Utang",

  "personal.utang.balanceAfter": "Balanse kalpasan",

  "personal.utang.cancelEdit": "Ikansela",

  "personal.utang.cancelPending": "Ikansela",

  "personal.utang.choosePerson": "Pilien ti tao",

  "personal.utang.coming": "Umay iti sumaruno a Personal update ti kompleto a listaan ken bayad ti Utang.",

  "personal.utang.concurrencyConflict": "Nagbaliw daytoy a rekord. I-refresh ken padasen manen.",

  "personal.utang.settle": "I-settle",

  "personal.utang.settleTitle": "I-settle daytoy nga utang?",

  "personal.utang.settleConfirm": "Kumpirmaen ti settle",

  "personal.utang.settlePrivateHint": "Daytoy ket markaanna ti balanse a kas settled iti pribado a rekordmo.",

  "personal.utang.settleSharedHint": "Masapul a kumpirmaen ti sabali a tao sakbay a ma-settle daytoy a shared utang.",

  "personal.utang.settleAmount": "Kaadu ti settlement",

  "personal.utang.settleAfter": "Balanse kalpasan ti settle",

  "personal.utang.settleAwaiting": "Agur-uray iti kumpirmasion ti sabali a tao iti settlement.",

  "personal.utang.markSettled": "Markaan a kas settled",

  "personal.utang.markSettledHint": "Zeroen ti balanse (?0). Markaan a kas settled.",

  "personal.utang.statusSettled": "Settled",

  "personal.utang.statusActive": "Aktibo",

  "personal.utang.statusClosed": "Nakaserra",

  "personal.utang.settlementEntry": "Settlement",

  "personal.utang.settleStaleConflict": "Nagbaliw ti balanse. I-refresh ken padasem manen a mag-settle.",

  "personal.utang.settlePendingBlocked": "Kumpirmaen wenno i-dispute dagiti pending entries sakbay a mag-settle.",

  "personal.utang.settleRequiresOnline": "Masapul ti internet tapno i-settle daytoy nga utang.",

  "personal.utang.confirm": "Kumpirmaen",

  "personal.utang.confirmReceived": "Kumpirmaen ti naawat",

  "personal.utang.dispute": "I-dispute",

  "personal.utang.disputeKeep": "Bay-an a pending",

  "personal.utang.disputeReason": "Rason (opsyonal)",

  "personal.utang.disputeReasonAmount": "Saan a husto ti kaadu",

  "personal.utang.disputeReasonNotReceived": "Saan a naawat",

  "personal.utang.disputeReasonOther": "Sabali",

  "personal.utang.disputeSubmit": "I-submit ti dispute",

  "personal.utang.dueDate": "Petsa ti bayad (opsyonal)",

  "personal.utang.dueOverdue": "Nalabesen",

  "personal.utang.dueSoon": "Asideg ti petsa",

  "personal.utang.dueUpcoming": "Petsa",

  "personal.utang.editPerson": "Baliwan ti tao",

  "personal.utang.editRequiresOnline": "Masapul ti internet tapno ma-edit ti tao.",

  "personal.utang.email": "Email (opsyonal)",

  "personal.utang.emailLinkedReadonly": "Email manipud iti naka-link nga ExItS account (read-only)",

  "personal.utang.entryType": "Klase",

  "personal.utang.entryTypeAdjustment": "Panagsurut ti balanse",

  "personal.utang.entryTypeLoan": "Naynayon a kaadu",

  "personal.utang.entryTypePayment": "Bayad",

  "personal.utang.filterAll": "All",

  "personal.utang.filterIOwe": "I owe",

  "personal.utang.filterLabel": "Account filter",

  "personal.utang.filterOwedToMe": "Owed to me",

  "personal.utang.genericError": "Adda ti biddut. Padasen manen.",

  "personal.utang.historyEmptyDetail": "Dagiti bayad ken panagbalbaliw agparang ditoy.",

  "personal.utang.historyEmptyTitle": "Awan pay aktibidad",

  "personal.utang.lede": "Kuarta a pinautangmo ken kuarta a utangmo.",

  "personal.utang.lent": "Kuarta a pinautangko",

  "personal.utang.lentLede": "Kuarta a utang dagiti dadduma kenka.",

  "personal.utang.linkExitsId": "Link ExItS ID",

  "personal.utang.linked": "Naka-link",

  "personal.utang.linkedBadge": "Linked",

  "personal.utang.listEmptyDetail": "Aramiden ti umuna a rekord iti ngato.",

  "personal.utang.listEmptyDetailLent": "Open Record money lent above to add your first entry.",

  "personal.utang.listEmptyDetailOwe": "Open Record money I owe above to add your first entry.",

  "personal.utang.listEmptyTitle": "Awan pay rekord",

  "personal.utang.loadErrorDetail": "Kitaen ti koneksion ken padasen manen.",

  "personal.utang.loadErrorTitle": "Saan a makarga ti Utang",

  "personal.utang.name": "Nagan",

  "personal.utang.nameRequired": "Masapul ti nagan.",

  "personal.utang.needsConfirmation": "Needs confirmation",

  "personal.utang.noBalanceChange": "Awan pay panagbaliw ti balanse",

  "personal.utang.notLinkedToExits": "Saan pay a naka-link iti ExItS",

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

  "personal.utang.owe": "Kuarta a utangko",

  "personal.utang.oweLede": "Kuarta a utangmo kadagiti dadduma.",

  "personal.utang.owesYou": "Adda utangna kenka",

  "personal.utang.pendingConfirmations": "Agur-uray kenka ({count})",

  "personal.utang.pendingConfirmationsLede": "Lukatan ti shared utang tapno kumpirmaen wenno i-dispute ti nairekord ti sabali.",

  "personal.utang.people": "Dagiti tao",

  "personal.utang.peopleEmptyDetail": "Agnayon uray saanda pay a nakaidulin iti ExItS.",

  "personal.utang.peopleEmptyTitle": "Awan pay ti tao",

  "personal.utang.peopleLede": "Dagiti tao a sipsiputenmo para iti personal nga Utang.",

  "personal.utang.peopleLinkedLabel": "naka-link iti ExItS ID",

  "personal.utang.peopleUnlinkedLabel": "awan ti ExItS ID",

  "personal.utang.person": "Tao",

  "personal.utang.personRequired": "Pilien ti tao.",

  "personal.utang.perspectiveCreditor": "Adda utangda kenka",

  "personal.utang.perspectiveDebtor": "Adda utangmo kadakuada",

  "personal.utang.phone": "Telepono (opsyonal)",

  "personal.utang.phoneLinkedReadonly": "Telepono manipud iti naka-link nga ExItS account (read-only)",

  "personal.utang.privateRecord": "Pribadong rekord",

  "personal.utang.recordLent": "Irekord ti pinautang",

  "personal.utang.recordOwe": "Irekord ti utangko",

  "personal.utang.recordPayment": "Irekord ti bayad",

  "personal.utang.resolveSelf": "Dayta ti bukodmo nga ExItS ID.",

  "personal.utang.reviewAccounts": "Review accounts",

  "personal.utang.saveEntry": "Idulin",

  "personal.utang.savePerson": "I-save dagiti panagbaliw",

  "personal.utang.searchLabel": "Search people",

  "personal.utang.searchPlaceholder": "Search by name",

  "personal.utang.sectionComing": "Sumaruno pay daytoy a bahin ti Utang. Usaren ti Balay para iti summary.",

  "personal.utang.sendForConfirmation": "Ipatulod para kumpirmaen",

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

  "personal.utang.statusConfirmed": "Nakumpirma",

  "personal.utang.statusDisputed": "Na-dispute",

  "personal.utang.statusPending": "Pending",

  "personal.utang.title": "Utang",

  "personal.utang.unlinkedContact": "Saan pay a naka-link iti ExItS account",

  "personal.utang.waitingForName": "Agur-uray ken {name}",

  "personal.utang.waitingForYou": "Agur-uray kenka",

  "personal.utang.recordedForReview": "{name} recorded an Utang entry",

  "personal.utang.workspaceEmptyDetail": "Track money you lend or owe without using paper notes.",

  "personal.utang.workspaceEmptyTitle": "No Utang yet",

  "personal.utang.workspaceLede": "Balances, people, and confirmations for money you lend or owe.",

  "personal.utang.workspaceMeta": "{active} active ? {people} people",

  "personal.utang.youOwe": "Adda utangmo",

  "preferences.appearance": "Langa",

  "preferences.close": "Irikep ti preferences",
  "preferences.menuLabel": "Dagiti section ti Preferences",
  "preferences.section.appearance": "Langaw",
  "preferences.section.languageRegion": "Pagsasao ken Rehion",
  "preferences.section.navigation": "Nabigasion",
  "preferences.section.accessibility": "Accessibility",
  "preferences.navigationEmpty": "Awan pay ti nangnayon a navigation preferences. Agparang ditoy dagiti personal a navigation options no adda daanen.",
  "preferences.accessibilityEmpty": "Awan pay ti nangnayon a accessibility preferences. Ti Motion preferences ket adda iti Appearance.",

  "preferences.lede": "I-personalize no kasano a makita ken agtagtaga ti ExItS para kenka.",

  "preferences.title": "Dagiti kaykayat",

  "prices.current": "Agdama",

  "prices.dirty": "Giilisan",

  "prices.emptyDetail": "Awan ti active a products a i-price.",

  "prices.invalidPrice": "Ikabil ti balido a price agingga iti 2 decimal places.",

  "prices.itemFailed": "Saan a ma-update daytoy a price.",

  "prices.lede": "I-update ti selling price tunggal produkto. Tunggal panagbaliw agisave a maymaysa.",

  "prices.newPrice": "Bag-ong price",

  "prices.noChanges": "Awan ti saan pay a na-save a panagbaliw",

  "prices.nothingToSave": "Awan ti price changes a i-save.",

  "prices.partialFailure": "{failed} napaay, {succeeded} nagballigi. Simpaen ti conflicts ken padasen manen.",

  "prices.pendingCount": "{count} saan pay a na-save a panagbaliw",

  "prices.resultTitle": "Resulta iti pag-save",

  "prices.save": "I-save ti {count} a price(s)",

  "prices.saveOne": "I-save",

  "prices.saveOneAria": "I-save ti price para iti {product}",
  "prices.resetOneAria": "I-reset ti price para iti {product}",
  "prices.savingOne": "Agisave???",

  "prices.staleConflict": "Nasukatan ti price iti sabali a lugar. Kitaen ti kaudian a price ken padasen manen.",

  "prices.success": "Na-save. {changed} a price(s) ti giilisan.",

  "prices.title": "Dagiti Presyo Karon",

  "prices.updatedToast": "Na-update ti price ti {product} iti {price}.",

  "purchasing.acceptChanges": "Accept changes",

  "purchasing.actionFailed": "Could not complete that action.",

  "purchasing.addLine": "Add line",

  "purchasing.addProducts": "Add products",

  "purchasing.addStockToBranch": "Add stock to {name}",

  "purchasing.orderProducts": "Dagiti produkto a ma-order",

  "purchasing.connectedOrderingHelp": "Dagiti naka-link a shared product laeng ti mabalin nga i-order ditoy.",

  "purchasing.noReadyProducts": "Awan ti produkto a nakasagana nga i-order.",

  "purchasing.noReadyProductsHelp": "I-link nga umuna dagiti shared catalog products, ket agsubli ditoy tapno ag-order.",

  "purchasing.openSharedCatalog": "Lukatan ti shared catalog",

  "purchasing.supplierSku": "SKU ti supplier",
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

  "purchasing.categoryAll": "Amin",

  "purchasing.categoryOther": "Dadduma pay",

  "purchasing.categoryFilter": "Dagiti kategoriya ti produkto",

  "purchasing.setupTabHelp": "I-link wenno resolbaren nga umuna dagitoy a produkto iti Shared catalog sakbay nga ag-order.",

  "purchasing.connectInSharedCatalog": "I-connect iti shared catalog",

  "purchasing.noSetupProducts": "Awan ti produkto iti daytoy a setup status.",

  "purchasing.noSetupProductsHelp": "Agbaliw iti Linked tapno ag-order, wenno lukatan ti Shared catalog.",

  "purchasing.increaseQty": "Paaduem ti kaadu",

  "purchasing.decreaseQty": "Pabassiten ti kaadu",

  "purchasing.draftSummary": "{products} produkto ?? {units} yunit",

  "purchasing.subtotal": "Dagup",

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
  "purchasing.remainingDecisionSummary": "{products} products Â· {units} units need a decision",
  "purchasing.remainingDecisionSummaryOne": "1 product Â· {units} units need a decision",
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

  "purchasing.open": "Panaggalot",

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
  "purchasing.categoriesTriggerCount": "Categories ÃÂ· {count}",
  "purchasing.selectAllCategories": "Pilien amin",
  "purchasing.deselectAllCategories": "Ikkaten amin",
  "purchasing.brandsPlaceholder": "Select brands",
  "purchasing.brandsSelected": "{count} selected",
  "purchasing.selectAllBrands": "Select all",
  "purchasing.deselectAllBrands": "Ikkaten amin",
  "purchasing.clearCategories": "Clear categories",
  "purchasing.removeCategory": "Remove {name}",
  "purchasing.noMatchingProducts": "No matching products",
  "purchasing.noMatchingProductsDetail": "Try changing the search or category filters.",
  "purchasing.draftEmptyDetailLeft": "Agnayon iti produkto tapno mabukel daytoy a receipt.",
  "purchasing.closeFindProducts": "Irikep",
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

  "purchasing.title": "Panaggalot",

  "purchasing.totalCost": "Total cost",

    "purchasing.payment": "Payment",
  "purchasing.prepayment": "Prepayment",
  "purchasing.amountPaid": "Amount paid",
  "purchasing.confirmedBy": "Confirmed by",
  "purchasing.confirmedAt": "Confirmed at",
  "purchasing.settlementNotes": "Settlement notes",
  "purchasing.prepaidSettlementMissing": "Prepayment settlement data is missing for this pay-in-advance order. Contact the supplier or support before receiving â do not re-enter payment details.",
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
"purchasing.paymentAtReceipt": "Bayad iti resibo",

  "purchasing.paymentStatus": "Kasasaad ti bayad",

  "purchasing.paidInFull": "Nabayadan amin",

  "purchasing.supplierCredit": "Supplier credit",

  "purchasing.purchaseTotal": "Dagup a ginatang",

  "purchasing.paidNow": "Nabayadan ita",

  "purchasing.balanceDue": "Balanse a bayadan",

  "purchasing.remainingCredit": "Balanse a bayadan",

  "purchasing.dueDateOptional": "Petsa ti bayad (opsyonal)",

  "purchasing.paymentMethodAtReceipt": "Wagas ti bayad iti resibo",

  "purchasing.paymentMethodRequired": "Agpili ti wagas ti bayad no adda nabayadan.",

  "purchasing.supplierRequiredForCredit": "Agpili ti supplier tapno marekord ti supplier credit.",

  "purchasing.invalidPaidNow": "Mangikabil ti umiso a kaadu a nabayadan.",

  "purchasing.paidNowExceedsTotal": "Ti nabayadan ket saan a mabalin a sumurok ti dagup a gastos.",

  "supplierPayables.title": "Supplier Credit",

  "supplierPayables.summaryLede": "Dagiti balanse a bayadan iti supplier manipud kadagiti naawat a ginatang.",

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

  "supplierPayables.originalAmount": "Orihinal a kaadu",

  "supplierPayables.paidAtReceipt": "Nabayadan iti resibo",

  "supplierPayables.laterPayments": "Dagiti sumaruno a bayad",

  "supplierPayables.totalPaid": "Dagup a nabayadan",

  "supplierPayables.balance": "Balanse",

  "supplierPayables.balanceDue": "Balance Due",

  "supplierPayables.dueDate": "Due Date",

  "supplierPayables.recordPayment": "Record Payment",

  "supplierPayables.payNow": "Bayadan ita",

  "supplierPayables.payNowNotReady": "Saan pay a nakasagana ti online payment initiation.",

  "supplierPayables.onlinePaymentUnavailable":
    "Saan pay a magun-od ti online supplier payment. Awan ti manual self-settlement.",

  "supplierPayables.paymentHistory": "Payment History",

  "supplierPayables.remainingBalance": "Nabati a balanse",

  "supplierPayables.viewDetails": "Kitaen ti detalye",

  "supplierPayables.detailTitle": "Detalye ti payable",

  "supplierPayables.source": "Taudan",

  "supplierPayables.receiptDate": "Petsa ti resibo",

  "supplierPayables.voidReason": "Rason ti void",

  "supplierPayables.reverseBlockedByPayments":

    "Saan a mabalik ti resibo gapu ta addan narekord a bayad iti supplier.",

  "supplierPayables.paymentMethod": "Wagas ti bayad",

  "supplierPayables.reference": "Reference",

  "supplierPayables.notes": "Dagiti nota",

  "supplierPayables.amount": "Kaadu",

  "supplierPayables.overpay": "Ti bayad ket saan a mabalin a sumurok ti balance due.",

  "supplierPayables.amountRequired": "Mangikabil ti kaadu ti bayad a nangato ngem zero.",

  "supplierPayables.recordFailed": "Saan a marekord ti bayad.",

  "supplierPayables.recording": "Agrekrekord???",

  "supplierPayables.confirmPayment": "Irekord ti bayad",

  "supplierPayables.cancel": "Cancel",

  "supplierPayables.empty": "Awan pay ti supplier payables.",
  "supplierPayables.emptyOpen": "No open payables.",

  "supplierPayables.noPayments": "Awan pay ti narekord a bayad.",

  "supplierPayables.loadFailed": "Saan a ma-load ti supplier credit.",

  "supplierPayables.status.open": "Open",

  "supplierPayables.status.partiallyPaid": "Partial a bayad",

  "supplierPayables.status.paid": "Nabayadan",

  "supplierPayables.status.voided": "Voided",

  "supplierPayables.method.cash": "Cash",

  "supplierPayables.method.bankTransfer": "Bank transfer",

  "supplierPayables.method.gcash": "GCash",

  "supplierPayables.method.other": "Sabali",

  "supplierPayables.source.goodsReceipt": "Goods receipt",

  "supplierPayables.source.directPurchase": "Direct purchase",
  "supplierPayables.source.sale": "Sale",

  "purchasing.unitCost": "Unit cost",
  "purchasing.catalogPrice": "Supplier/catalog price",

  "purchasing.unknownSupplier": "Unknown supplier",

  "purchasing.unnamedPo": "Purchase order",

  "purchasing.useAnotherSource": "Use another source",

  "purchasing.willIncreaseStock": "Confirming will increase inventory now.",

  "pwa.refresh": "I-refresh ita",
  "pwa.updateTitle": "I-refresh tapno maala ti kabarbaro a bersion",
  "pwa.updateBody":
    "Sadi na ti baro a bersion ti ExItS iti daytoy a device. I-refresh ita tapno ma-load. Agtalinaedka a naka-sign in, ken ababa laeng daytoy.",
  "pwa.updateSaleBody":
    "Adda pay nalukatan a lako iti daytoy a screen. Leppasem nga umuna dayta, kalpasanna i-refresh. No i-refresh mo ita, maiwalin dayta a lako.",
  "pwa.continueSale": "Ituloy daytoy a lako",

  "pwa.updateAvailable": "Adda ti update",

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

  "register.deniedDetail": "Saan a tugotan ti access iti register para iti daytoy a account.",

  "register.empty": "No cash registers yet. Create one before opening a shift.",

  "register.hasOpenShift": "Adda ti nakalukat a shift",

  "register.listLede": "Cash counters for opening shifts. Separate from authorized devices (browser/app installations).",

  "register.myLede": "Your operational cash register for this branch.",

  "register.listTitle": "Cash registers",

  "register.myTitle": "My cash register",

  "register.loadError": "Could not load cash registers.",

  "register.noOpenShift": "Awan ti nakalukat a shift",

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

  "reports.commercialDiscountUnavailable": "Nairamanen ti commercial discount totals kadagiti sales reports.",

  "reports.datePresets": "Date range",

  "reports.emptyDetail": "Try another date range or branch scope.",

  "reports.emptyTitle": "No report rows for this period",

  "reports.errorTitle": "Report error",

  "reports.export.csv": "I-export ti CSV",

  "reports.export.failed": "Napaay ti export. Padasen manen.",

  "reports.export.noData": "Awan ti data a ma-export",

  "reports.export.preparing": "Maisagsagana ti export???",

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

  "reports.metric.preDiscountGross": "Sales sakbay ti diskwento",

  "reports.metric.commercialDiscounts": "Commercial a diskwento",

  "reports.metric.netSubtotal": "Net a subtotal",

  "reports.metric.tax": "Buwis",

  "reports.metric.completedSales": "Nalpas a sales",

  "reports.metric.netSales": "Net a sales",

  "reports.metric.commercialDiscountNote": "Commercial a diskwento",

  "reports.metric.completedCounts": "Completed counts",

  "reports.metric.expenseCount": "Expense count",

  "reports.metric.expenses": "Expenses",

  "reports.metric.gross": "Nalpas a sales",

  "reports.metric.lowStock": "Low stock",

  "reports.metric.movements": "Movements",

  "reports.metric.net": "Net a sales",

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

    "Adda kulang wenno partial a sale costs ??? saan a maipakita ti gross profit.",

  "reports.costIncompleteUnavailable":

    "Saan a magun-od dagiti sale costs iti daytoy a period ??? saan a maipakita ti gross profit.",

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

    "I-rank dagiti produkto babaen ti gross profit, net sales, wenno margin manipud kadagiti immutable sale cost snapshots. Gross profit agparang laeng no Complete ti COGS.",

  "reports.rank.label": "I-rank babaen ti",

  "reports.rank.grossProfitDesc": "Kangatuan a gross profit",

  "reports.rank.grossProfitAsc": "Kababaan a gross profit",

  "reports.rank.netSalesDesc": "Kangatuan a net sales",

  "reports.rank.grossMarginDesc": "Kangatuan a gross margin %",

  "reports.col.product": "Produkto",

  "reports.col.qtySold": "Nabayagan a qty",

  "reports.col.returnedQty": "Naisubli a qty",

  "reports.metric.cogsStatus": "COGS status",

  "reports.salesByPayment": "Sales by payment",

  "reports.salesByProduct": "Sales by product",

  "reports.salesSummary": "Sales summary",

  "reports.shiftSummary": "Shift summary",

  "reports.stockCountVariance": "Stock-count variance",

  "reports.supplierPurchasing": "Supplier purchasing",

  "reports.supplierPayables": "Supplier credit",

  "reports.supplierPayables.lede":

    "Dagiti balanse iti organisasion a bayadan kadagiti supplier manipud kadagiti naawat a ginatang (as-of).",

  "reports.supplierPayables.outstanding": "Outstanding",

  "reports.supplierPayables.overdue": "Overdue",

  "reports.supplierPayables.open": "Open",

  "reports.supplierPayables.partiallyPaid": "Partial a bayad",

  "reports.supplierPayables.supplier": "Supplier",

  "reports.supplierPayables.source": "Taudan",

  "reports.supplierPayables.receiptDate": "Petsa ti resibo",

  "reports.supplierPayables.originalAmount": "Orihinal a kaadu",

  "reports.supplierPayables.paidAtReceipt": "Nabayadan iti resibo",

  "reports.supplierPayables.laterPayments": "Dagiti sumaruno a bayad",

  "reports.supplierPayables.totalPaid": "Dagup a nabayadan",

  "reports.supplierPayables.balance": "Balanse",

  "reports.supplierPayables.dueDate": "Petsa ti bayad",

  "reports.supplierPayables.status": "Kasasaad",

  "reports.supplierPayables.asOf": "Agingga",

  "reports.supplierPayables.supplierBalances": "Dagiti balanse ti supplier",

  "reports.supplierPayables.payableDetail": "Detalye ti payable",

  "reports.supplierPayables.oldestDue": "Kadadaan a due date",

  "reports.supplierPayables.source.goodsReceipt": "Goods Receipt",

  "reports.supplierPayables.source.directPurchase": "Direct Purchase",
  "reports.supplierPayables.source.sale": "Sale",

  "reports.switchBranch": "Switch branch",

  "reports.timezoneNote": "Dates use UTC calendar days (server ReportDateRange). Explicit fromDate/toDate are sent on every query.",

  "reports.title": "Reports",

  "reports.toDate": "To",

  "reports.unknownSupplier": "Supplier",

  "reports.utangByProduct": "Utang by product",

  "returns.alreadyReturned": "Na-return na ti aming items iti daytoy a transaction.",

  "returns.alreadyReturnedDetail": "Awan ti nabati a i-return iti daytoy a transaction.",

  "returns.back": "Agsubli iti returns",

  "returns.backToEdit": "Agsubli iti pag-edit",
  "returns.returnsPending": "Returns pending",
  "returns.returnsProcessed": "Returns processed",
  "returns.statusCompletedReturnsPending": "Completed Â· Returns pending",
  "returns.statusCompletedReturnsProcessed": "Completed Â· Returns processed",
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

  "returns.cannotReturn": "Saan a ma-return daytoy a transaction.",

  "returns.cannotReturnVoided": "Saan a ma-return ti voided transactions.",

  "returns.confirmLede": "I-review ti items sakbay a i-submit",

  "returns.confirmSubmit": "Kumpirmaen ti return",

  "returns.confirmTitle": "Kumpirmaen ti return",

  "returns.continue": "I-review ti return",

  "returns.decreaseQty": "Pabassiten ti quantity",

  "returns.detailTitle": "Detalye iti return",

  "returns.doNotRestockHint": "Gamita daytoy para iti damaged, spoiled, opened, wenno saan a na mailako a items.",

  "returns.doNotReturnToStock": "Ayaw iagsubli iti stock",

  "returns.errorDenied": "Awan ti permiso a mag-process iti returns.",

  "returns.errorGeneric": "Saan a ma-process daytoy a return. Padasen manen.",

  "returns.errorNoShift": "Lukatan ti cashier shift sakbay a maghatag iti cash refund.",

  "returns.errorNotFound": "Awan makita ti return.",

  "returns.errorOffline": "Masapul ti internet connection ti returns.",

  "returns.errorSecureId": "Saan a makahimo daytoy a browser iti secure transaction ID. I-reload ti app wenno gamita ti supported browser sakbay a mag-process iti return.",

  "returns.errorStale": "Nausab daytoy a transaction. I-review ti updated a returnable items.",

  "returns.estimateDisclaimer": "Ti final refund i-confirm iti server human nimo i-submit.",

  "returns.estimatedRefund": "Gibanabana a refund",

  "returns.increaseQty": "Paaduem ti quantity",

  "returns.lede": "Pangita iti transaction, i-return ti items, ken kitaen ti bag-ong returns.",

  "returns.linesTitle": "Na-return a items",

  "returns.loadError": "Saan a ma-load ti return details.",

  "returns.missingReturn": "Awan ti gipili a return.",

  "returns.missingSale": "Awan ti gipili a transaction.",

  "returns.notes": "Notes (opsional)",

  "returns.open": "Returns",

  "returns.processDenied": "Awan ti permiso a mag-process iti returns.",

  "returns.processLede": "Agpili unsay i-return",

  "returns.putBackHint": "Magamit pa ti item ken maagsubli iti inventory.",

  "returns.putBackInStock": "Iagsubli iti stock",

  "returns.quantity": "Quantity",

  "returns.reason": "Rason iti return",

  "returns.reasonRequired": "Isurat iti rason iti return tapno agtuloy.",

  "returns.recentEmpty": "Awan pay ti returns",

  "returns.recentEmptyDetail": "Makita ditoy ti na-process a returns.",

  "returns.recentTitle": "Bag-ong returns",

  "returns.refundAmount": "Refund amount",

  "returns.refundMethod": "Paagi iti refund",

  "returns.returnAll": "I-return amin",

  "returns.returnItems": "I-return ti items",

  "returns.returnNumber": "Numero iti return",

  "returns.returnableQty": "Maka-return pa",

  "returns.search": "Pangita",

  "returns.searchResults": "Mohaum a transactions",

  "returns.searchTransaction": "Pangita iti transaction",

  "returns.stockDisposition": "Stock",

  "returns.submitting": "Gina-submit?",

  "returns.successCash": "Cash refund",

  "returns.successGCash": "GCash refund ? kompletoen ti transfer manually ken note-i ti reference.",

  "returns.successTitle": "Nahuman ti return",

  "returns.successUtang": "Mikunhod ti Amount owed",

  "returns.title": "Returns",

  "returns.transactionNotFound": "Awan makita ti transaction.",

  "returns.transactionNumber": "Numero iti transaction",

  "returns.tryAnother": "Kitaen ti numero iti transaction ken padasen manen.",

  "returns.viewDetail": "Kitaen ti return",

  "returns.viewTransaction": "Kitaen ti transaction",

  "role.cashierBadge": "Cashier",

  "role.cashierBody": "Entry iti panagilako uban ti kaugalingong shift. Lukatan ti ti shift, dayon gamita ti sell floor.",

  "role.cashierLede": "Shift-ready a entry iti panagilako para iti checkout staff.",

  "role.cashierTitle": "Cashier home",

  "role.managerBadge": "Manager",

  "role.managerBody": "Operations lti by default. Ti Start selling moabli iti sell floor kung tugotan ti CreateSale ? saan a mausab ti ti Manager role.",

  "role.managerLede": "Adlaw-adlaw a store operations ken entry iti panagilako.",

  "role.managerTitle": "Manager home",

  "role.openSellFloor": "Lukatan ti New Sale",

  "role.ownerBadge": "Owner",

  "role.ownerBody": "Agpili iti Manage business, Operations, wenno Start selling. Saan a mausab ti ti Owner security role.",

  "role.ownerLede": "Dagiti essential iti organization ken entry iti POS operations.",

  "role.ownerTitle": "Owner home",

  "role.section.devices": "Dagiti device",

  "role.section.insights": "Insights",

  "role.section.operations": "Operations",

  "role.section.quickActions": "Napardas nga aksion",

  "role.startSelling": "Sugdi ti panagilako",

  "role.startSellingHint": "Malukatan ti sell floor no mapalubosan ti CreateSale. Saan a mausab ti Manager role.",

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

  "sell.accessDeniedDetail": "Awan ti active a Cashier, Manager, wenno Owner POS role ti account mo para iti daytoy a organization.",

  "sell.accessDeniedTitle": "Naiparit ti access iti panagilako",

  "sell.addToCart": "Inayon iti cart",

  "sell.cancel": "Ikansela",

  "sell.cartBarHint": "Kitaen ti cart",

  "sell.cartClear": "Dalusan",

  "sell.cartClearConfirm": "Dalusan ti cart",

  "sell.cartClearDetail": "Ikkaten amin a lines iti daytoy a session cart.",

  "sell.cartClearTitle": "Dalusan ti cart?",

  "sell.cartDecrease": "Pabassiten ti quantity",

  "sell.cartIncrease": "Paaduem ti quantity",

  "sell.cartItemPlural": "dagiti item",

  "sell.cartItemSingular": "item",

  "sell.cartItemsLabel": "Dagiti item",

  "sell.cartLabel": "Cart",

  "sell.cartRemove": "Ikkaten",

  "sell.cartRemoveLine": "Ikkaten ti line",

  "sell.cartSheetClose": "Irikep",

  "sell.cartSheetTitle": "Cart",

  "sell.cartSubtotalLabel": "Subtotal",

  "sell.cartTotalLabel": "Dagup",

  "sell.catalogEmpty": "Awan pay ti product a mailako.",

  "sell.catalogEmptyAddProduct": "Naynayon ti umuna a product",

  "sell.catalogLoadError": "Saan a ma-load ti catalog. Kitaen ti koneksion ken padasen manen.",

  "sell.catalogNoResults": "Awan ti agtutungpal a products.",

  "sell.categoriesLabel": "Categories",

  "sell.categoryAll": "Amin",

  "sell.changePrice": "Sukatan ti presyo",

  "sell.checkoutReadinessBlocked": "Awan ti nakalukat a shift. Lukatan ti shift tapno agtuloy iti checkout.",

  "sell.checkoutReadinessClosed": "Nairikep ti shift. Lukatan ti baro a shift tapno agtuloy.",

  "sell.checkoutReadinessDenied": "Saan a maipalubos ti access iti shift para iti daytoy a account.",

  "sell.checkoutReadinessLabel": "Panagsagana ti checkout",

  "sell.checkoutReadinessMoneyReady": "Nakalukat a shift ken authorized device ? nakasagana para iti cash checkout.",

  "sell.checkoutReadinessNeedsDevice": "Nakasagana ti nakalukat a shift. I-register ken i-authorize daytoy a browser tapno ag-post iti sales.",

  "sell.checkoutReadinessNoRegister": "Awan ti register ti nakalukat a shift. Lukatan manen iti Active register.",

  "sell.checkoutReadinessReady": "Nakalukat a shift agraman register ? nakasagana para iti sumaruno a checkout.",

  "sell.customQtyAdd": "Inayon iti cart",

  "sell.customQtyAddTitle": "Isurat ti quantity",

  "sell.customQtyEditTitle": "Sukatan ti quantity",

  "sell.customQtyErrorInvalid": "Isurat ti valid a quantity.",

  "sell.customQtyErrorPrecision": "Usaren agingga iti 3 decimal places.",

  "sell.customQtyErrorZero": "Isurat ti quantity a dakdakkel ngem zero.",

  "sell.customQtyUpdate": "I-update",

  "sell.editCustomQty": "Sukatan ti quantity",

  "sell.editWeight": "Sukatan",

  "sell.exitSelling": "Rummuar iti panagilako",

  "sell.floatingCartSummary": "{count} a banag ? ?{subtotal}",

  "sell.floatingCartView": "Kitaen ti cart",

  "sell.floatingCartViewLabel": "Kitaen",

  "sell.hideOutOfStock": "Ilemmeng ti out of stock",

  "sell.info.cartNotHeld": "Ti quantity iti cart ket saan pay a reserved. Makita pay dagiti sabali a register ti committed on-hand agingga ti checkout.",

  "sell.info.close": "Iserra",

  "sell.info.device": "Irehistro daytoy a device sakbay ti panangipost iti sales.",

  "sell.info.search": "Agbirok wenno agpili iti produkto tapno mangrugi iti sale.",

  "sell.info.shift": "Lukatan ti shift sakbay ti checkout.",

  "sell.info.weighted": "Dagiti weighted products agusarda iti naikabil a weight para iti line total.",

  "sell.infoChip": "Info",

  "sell.infoToggle": "Dagiti tip iti sale",

  "sell.lede": "Agbirok wenno agpili iti produkto tapno mangrugi iti sale.",

  "sell.linePreview": "{qty} {unit} ÃÆÃ¢â¬â {price} = {amount}",

  "sell.midSession.deviceLost": "Saanen a napalubusan ti device mo para iti panaglako.",

  "sell.midSession.fixDevice": "Irehistro daytoy a device",

  "sell.midSession.openShift": "Lukatan ti shift",

  "sell.midSession.shiftLost": "Saanen a nalukatan ti shift mo.",

  "sell.outOfStockEmpty": "Awan ti out-of-stock a products.",

  "sell.outOfStockHiddenEmpty": "Nalemmeng dagiti out-of-stock a products.",

  "sell.pay": "Bayad",

  "sell.payAddItems": "Manginayon iti items tapno ma-enable ti Bayad.",

  "sell.payDisabledEmpty": "Manginayon iti items iti cart sakbay ti checkout.",

  "sell.payDisabledNeedsDevice": "I-register ken i-authorize daytoy a browser sakbay ti checkout.",

  "sell.payDisabledNeedsShift": "Lukatan ti shift sakbay ti checkout.",

  "sell.payDisabledStock": "Simpaanen nga umuna dagiti cart quantities a nagsobra iti available stock sakbay ti checkout.",

  "sell.payDisabledTitle": "Saan a available ti checkout para iti daytoy a account.",

  "sell.payNeedsDevice": "Nakalukat ti shift. I-register daytoy a browser tapno ma-enable ti money posting.",

  "sell.payNotReady": "Open a shift before checkout.",

  "sell.payReadyHint": "Nakasagana ti cash checkout. Ti Bayad ket mangilukat iti tender screen.",

  "sell.payReadyTitle": "Agtuloy iti checkout.",

  "sell.payWithItems": "Bayad",

  "sell.continueToPayment": "Ituloy ti bayad",

  "sell.priceChanged": "Nasukatan ti presyo",

  "sell.priceOverrideAboveLimit": "Nalabsan ti maipalubos a limit dayta a presyo. Pangayo iti owner, wenno agpili iti presyo iti uneg ti 100% ti agdama a presyo.",

  "sell.priceOverrideApply": "I-apply",

  "sell.priceOverrideCurrent": "Agdama a presyo",

  "sell.priceOverrideInvalid": "Isurat iti valid a presyo agingga iti 2 decimal places.",

  "sell.priceOverrideNew": "Baro a presyo",

  "sell.priceOverrideReason": "Rason",

  "sell.priceOverrideReasonRequired": "Masapul ti rason sakbay a sukatan ti presyo.",

  "sell.priceOverrideTitle": "Sukatan ti selling price",

  "sell.priceOverrideUseRegular": "Usaren ti regular a presyo",

  "sell.priceOverrideZero": "Usaren ti diskwento no kayatmo a libre daytoy nga item.",

  "sell.pricePerKg": "/ kg",

  "sell.pricePerUnit": "/ {unit}",

  "sell.productsLabel": "Products",

  "sell.quantityDirect": "Isurat ti quantity",

  "sell.quantityLabel": "Quantity",

  "sell.readiness.deviceDetail": "Masapul a mairehistro daytoy a device sakbay a mangrugi ka nga aglako idiay {branch}.",

  "sell.readiness.deviceHelp": "Mabalinmo nga ituloy ti panangkita ken panangtaripato iti negosyom, wenno irehistro daytoy a device tapno mangrugi ka nga agilako.",

  "sell.readiness.deviceRevokedDetail": "Nabawi daytoy a device para iti {branch}, isu a naserraan ti panaglako ditoy.",

  "sell.readiness.deviceRevokedHelp": "Saan a kusto nga agsubli ti rehistro. Irehistro manen daytoy a device no adda available a device slot.",

  "sell.readiness.deviceRevokedTitle": "Nabawi daytoy a device",

  "sell.readiness.deviceTitle": "Masapul ti panagsagana ti device",

  "sell.readiness.loading": "Masuksukimat ti panagsagana iti panaglako?",

  "sell.readiness.manageDevices": "Idauluan dagiti POS device",

  "sell.readiness.openShift": "Lukatan ti shift",

  "sell.readiness.registerBrowser": "Irehistro daytoy a device",

  "sell.readiness.registerDevice": "Irehistro daytoy a device",

  "sell.readiness.shiftDetail": "Lukatan umuna ti shift sakbay a mangrugi nga aglako.",

  "sell.readiness.shiftHelp": "Masapul ti nalukatan a shift sakbay a makabangon ken makabayad iti panaglako.",

  "sell.readiness.shiftTitle": "Masapul a malukatan ti shift",

  "sell.regularPrice": "Regular a presyo",

  "sell.searchLabel": "Biruken wenno i-scan",

  "sell.searchPlaceholder": "Biruken babaen ti product name, barcode, wenno SKU",

  "sell.searchUnknownBarcode": "Awan ti product a tumutunos iti dayta a barcode.",

  "sell.sellAsTitle": "Ilako kas",

  "sell.shiftClosedBanner": "Awan ti nakalukat a shift. Lukatan ti shift sakbay ti checkout.",

  "sell.shiftClosedShort": "Awan ti nakalukat a shift",

  "sell.shiftOpenBanner": "Nakalukat a shift {shift} iti {register}.",

  "sell.showOutOfStock": "Ipakita ti out of stock",

  "sell.stockLineExceeds": "{name} exceeds available stock. Available: {available}.",

  "sell.stockLow": "Bassit ti stock",

  "sell.stockNotTracked": "Available",

  "sell.stockOnHand": "Adda: {qty} {unit}",

  "sell.stockOnlyAvailable": "Only {qty} available.",

  "sell.stockOnlyAvailableWithUnit": "Only {qty} {unit} available.",

  "sell.stockOut": "Awan stock",

  "sell.stockAvailable": "{qty} {unit} available",

  "sell.stockAvailablePlain": "{qty} available",

  "sell.stockSellable": "Mailako: {qty} {unit}",

  "sell.tileByWeight": "Isurat ti weight",

  "sell.tileChooseUnit": "Agpili iti sell unit",

  "sell.tileCustomQty": "Isurat ti quantity",

  "sell.title": "New Sale",

  "sell.unitEqualsBase": "1 {unit} = {multiplier} {base}",

  "sell.viewOnlyBanner": "View only ? Irehistro daytoy a device tapno agilako",

  "sell.viewOnlyShort": "View only",

  "sell.weightAdd": "Inayon iti cart",

  "sell.weightAddTitle": "Manginayon iti weight",

  "sell.weightEditTitle": "Sukatan ti weight",

  "sell.weightErrorInvalid": "Saan a valid dayta a weight.",

  "sell.weightErrorPrecision": "Agingga iti 3 decimal places para iti kg, wenno sibubukel a grams.",

  "sell.weightErrorZero": "Isurat ti weight a dakdakkel ngem zero.",

  "sell.weightGramsEqualsKg": "{grams} g = {kg} kg",

  "sell.weightSummaryPriceLabel": "Presyo",

  "sell.weightSummaryTotalLabel": "Dagup",

  "sell.weightSummaryWeightLabel": "Weight",

  "sell.weightQuantity": "Weight",

  "sell.weightUnit": "Unit",

  "sell.weightUnitG": "Grams (g)",

  "sell.weightUnitKg": "Kilograms (kg)",

  "sell.weightUpdate": "I-update",

  "session.loading": "Kitkitaen ti session?",

  "shell.back": "Back",

  "shell.connection.offline": "Offline",

  "shell.connection.offlineDetail": "Saan a magun-od ti dadduma nga online a feature.",

  "shell.connection.online": "Online",

  "shell.connection.onlineDetail": "Nakonekta.",

  "shell.connection.refreshData": "I-refresh ti datos",

  "shell.connection.title": "Koneksion",

  "shell.connectionSync.accessRequired": "Masapul ti access tapno malpas ti sync",

  "shell.connectionSync.allSynced": "Amin a panagbaliw naka-sync",

  "shell.connectionSync.connectionSection": "Koneksion",

  "shell.connectionSync.lastSynced": "Naudi a sync {time}",

  "shell.connectionSync.needsAttention": "{count} a panagbaliw masapul a masaludsod",

  "shell.connectionSync.offlineWaiting": "Offline ? {count} agur-uray",

  "shell.connectionSync.refreshFromServer": "I-refresh manipud iti server",

  "shell.connectionSync.retrySync": "Padasen manen ti sync",

  "shell.connectionSync.syncSection": "Synchronization",

  "shell.connectionSync.syncing": "Ag-sync?",

  "shell.connectionSync.title": "Koneksion ken Sync",

  "shell.connectionSync.waiting": "{count} a panagbaliw agur-uray",

  "shell.notifications.label": "Dagiti pakaammo",

  "shell.notifications.unreadLabel": "Dagiti pakaammo, {count} saan pay a nabasa",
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

  "shell.needsAttention.subscriptionPastDue": "Past due ti subscription",

  "shell.needsAttention.subscriptionPastDueReason": "Overdue ti bayad para iti ExItS plan mo",

  "shell.needsAttention.subscriptionSuspended": "Suspended ti subscription",

  "shell.needsAttention.subscriptionSuspendedReason": "Suspended ti ExItS plan mo",

  "shell.needsAttention.subscriptionCapacity": "Nadanon ti plan limit",

  "shell.needsAttention.subscriptionCapacityReason": "Naupay dagiti plan allowance",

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


  "shift.backToShifts": "Agsubli iti dagiti shift",

  "shift.cashCountModeOff": "Off",

  "shift.cashCountModeOptional": "Opsional",

  "shift.cashCountModeRequired": "Masapul",

  "shift.cashIn": "Cash in",

  "shift.cashOnHand": "Cash on hand",

  "shift.cashOut": "Cash out",

  "shift.cashRefunds": "Cash refunds",

  "shift.cashSales": "Cash sales",

  "shift.cashSummaryHeading": "Pakabuklan ti cash",

  "shift.cashVariance": "Paggidiatan ti cash",

  "shift.closeConfirm": "Nairikep ti shift",

  "shift.closeError": "Saan a mairikep ti shift.",

  "shift.closeTitle": "Nairikep ti shift",

  "shift.closing": "Mairikep?",

  "shift.closingCash": "Closing cash",

  "shift.closingCashCountPolicy": "Closing cash count",

  "shift.closingCashInvalid": "Isurat iti valid a closing cash amount.",

  "shift.closingCashLabel": "Closing cash",

  "shift.closingCashRequired": "Gimasapul ti closing cash.",

  "shift.closingNotesLabel": "Notes (opsional)",

  "shift.countedCash": "Nabilang a cash",

  "shift.deniedDetail": "Saan a maipalubos ti access iti shift para iti daytoy a account.",

  "shift.denomDecreaseAria": "Agkurang iti maysa a {denom}",

  "shift.denomEmpty": "Awan ti naka-configure a cash denominations",

  "shift.denomEmptyDetail": "Isurat manually ti total cash amount.",

  "shift.denomHelper": "Cash denomination helper",

  "shift.denomHelperHint": "I-tap ti bill wenno coin tapno agnayon. Usaren ti ? tapno agkurang.",

  "shift.denomIncreaseAria": "Agnayon iti maysa a {denom}",

  "shift.denomTapToAdd": "I-tap tapno agnayon",

  "shift.detailLede": "Dagiti detalye iti shift ken summary iti cash.",

  "shift.detailTitle": "Shift",

  "shift.difference": "Paggidiatan",

  "shift.expectedCashLabel": "Nanamnama a cash",

  "shift.expectedClosingCash": "Nanamnama a closing cash",

  "shift.gCashSales": "GCash sales",

  "shift.goToRegisters": "Mapan kadagiti registers",

  "shift.hubLede": "Lukatan ken nairikep ti ti cashier shift. Masapul ti nakalukat a shift ti checkout.",

  "shift.hubTitle": "Dagiti shift",

  "shift.hubDetail": "View open and previous cashier shifts",

  "shift.myHubTitle": "My shifts",

  "shift.myHubDetail": "View my shift history",

  "shift.manageDeniedDetail": "Makatan-aw a iti shifts ngem saan a maka-abli wenno maka-nairikep.",

  "shift.noRegisterMessage": "Paghimo iti Active register a awan ti nakalukat a shift sakbay a mag-abli.",

  "shift.noRegisterOnShift": "Awan ti register iti daytoy a shift",

  "shift.noRegisterTitle": "Awan ti available a register",

  "shift.nonCashInfoHint": "Saan a drawer cash ti GCash ken Utang.",

  "shift.noneMessage": "Awan ti nakalukat a shift.",

  "shift.notCounted": "Saan a nabilang",

  "shift.notFound": "Awan makita dayta a shift.",

  "shift.openConfirm": "Lukatan ti shift",

  "shift.openError": "Saan a maabli ti shift.",

  "shift.openLede": "Agpili iti register ken isurat ti opening cash kung masapul.",

  "shift.openReadyHint": "Nakasagana a lukatan ti shift.",

  "shift.openSelectRegisterHint": "Agpili iti register tapno agtultuloy.",

  "shift.registerInUseTitle": "Maus-usar ti register",

  "shift.registerInUseDetail":

    "Adda open shift ti {register} a nalukatan ni {name}.",

  "shift.registerInUseHelp":

    "Saanmo a mabaligya iti daytoy a register agingga a maiserra ti agdama a shift.",

  "shift.registerInUseUnknownOpener": "sabali a cashier",

  "shift.chooseAnotherRegister": "Agpili iti sabali a register",

  "shift.openTitle": "Lukatan ti shift",

  "shift.opening": "Malukatan?",

  "shift.openingCash": "Opening cash",

  "shift.openingCashCountPolicy": "Opening cash count",

  "shift.openingCashHelpOptional": "Opsional ti opening cash iti daytoy a store.",

  "shift.openingCashHelpRequired": "Isurat ti cash iti drawer sakbay a magsugod.",

  "shift.openingCashInvalid": "Isurat iti valid a opening cash amount.",

  "shift.openingCashLabel": "Opening cash",

  "shift.openingCashPreview": "Opening cash: {amount}",

  "shift.openingCashRequired": "Gimasapul ti opening cash.",

  "shift.openingCashSection": "Opening cash",

  "shift.pwaRegisterBusy": "All cash registers are currently in use. Close a shift or wait while another register is prepared.",

  "shift.pwaRegisterDetail": "Web POS prepares an available cash register automatically so you can open a shift without manual register setup.",

  "shift.pwaRegisterError": "Could not prepare a web cash register.",

  "shift.pwaRegisterPreparing": "Preparing another register?",

  "shift.pwaRegisterRetry": "Prepare register",

  "shift.pwaRegisterTitle": "Preparing web cash register",

  "shift.readinessBlocked": "Nablock ??? awan ti nakalukat a shift.",

  "shift.readinessClosed": "Nablock ? nairikep ti shift.",

  "shift.readinessDenied": "Nablock ? naiparit ti access iti shift.",

  "shift.readinessLabel": "Panagsagana ti checkout",

  "shift.readinessNoRegister": "Nablock ? awan ti register ti nakalukat a shift.",

  "shift.readinessReady": "Nakasagana ? nakalukat a shift uban ti register.",

  "shift.registerLabel": "Register",

  "shift.registerPlaceholder": "Agpili iti register?",

  "shift.registerSection": "Register",

  "shift.registersLoadError": "Saan a ma-load ti registers.",

  "shift.resetCount": "I-reset",

  "shift.retry": "Padasen manen",

  "shift.skipClosingCash": "Laktawi ti closing cash",

  "shift.skipOpeningCash": "Laktawi ti opening cash",

  "shift.statusOpen": "Nakalukat",

  "shift.tapDenominationHint": "I-tap para iti panagbingay ti denomination",

  "shift.useTotal": "Gamita ti total",

  "shift.utangSales": "Utang sales",

  "shift.varianceBalanced": "Balanced",

  "shift.varianceOverBy": "Sobra ti",

  "shift.varianceShortBy": "Kulang ti",

  "shift.viewCurrent": "Kitaen ti kasamtangti shift",

  "shift.viewDenominationBreakdown": "Panagbingay ti denomination ti closing cash",

  "shift.viewOpeningDenominationBreakdown": "Panagbingay ti denomination ti opening cash",

  "signIn.accountDisabled": "This account can't sign in right now.",

  "signIn.accountLocked": "This account is temporarily locked. Try again later.",

  "signIn.denied": "Sign in was denied.",

  "signIn.devTools": "Development tools",
  "signIn.portHealth": "Kasasaad ti port",
  "signIn.portHealthRefresh": "I-refresh",
  "signIn.portHealthChecking": "Siksiken dagiti port?",
  "signIn.portHealthUnavailable": "Saan a available ti port health (i-restart ti Vite).",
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

  "signIn.error": "Napaay ti panagsign in. Kitaen dagiti credentials ken padasen manen.",

  "signIn.expired": "Nag-expire ti session mo. Sumrek manen tapno agtuloy.",

  "signIn.failed": "Sign in failed.",

  "signIn.lede": "Usaren ti ExItS account mo tapno malukatan ti Pinoy Business POS.",

  "signIn.localValidation": "Local validation users",

  "signIn.localValidationHint": "Agpili iti seeded user tapno mapunno ti username. Sika ti mangisurat iti password.",

  "signIn.networkError": "Unable to reach the authentication service.",

  "signIn.passwordIncorrect": "That password isn't correct. Try again or use Forgot password.",

  "signIn.passwordLabel": "Password",

  "signIn.rateLimited": "Too many sign-in attempts. Wait a moment and try again.",

  "signIn.selectUser": "Agpili iti user?",

  "signIn.staffLoginHint": "Naduktalan ti staff login. Usaren ti organization staff password ? naisina daytoy iti ania man a Personal password.",

  "signIn.submit": "Sumrek / Sign in",

  "signIn.submitting": "Agsasarek?",

  "signIn.testUser": "Test user",

  "signIn.title": "Sumrek / Sign in",

  "signIn.userNotFound": "We couldn't find an account with that email or username.",

  "signIn.usernameHint": "Personal account: ti email mo. Organization staff: staff login (kas pagarigan local@ORG123456), saan a ti contact email.",

  "signIn.usernameLabel": "Email wenno staff login",

  "staffAccept.contactLabel": "Contact / recovery email",

  "staffAccept.error": "Saan a maawat ti invitation.",

  "staffAccept.lede": "Mangaramid iti organization staff account mo babaen ti baro a staff password.",

  "staffAccept.modeAnonymous": "Invitation accept",

  "staffAccept.modePersonal": "Personal accept",

  "staffAccept.orgLabel": "Organization",

  "staffAccept.passwordHint": "Daytoy a staff password ket naisina iti ania man a Personal password. Agserrek laeng daytoy iti generated staff login.",

  "staffAccept.passwordLabel": "Baro a staff password",

  "staffAccept.requiresPersonal": "Sumrek iti Personal account mo tapno maawat daytoy a invitation.",

  "staffAccept.requiresPersonalDetail": "Addaanen daytoy a contact email iti Personal account. Sumrek kas Personal, ket awaten manen tapno maaramid ti linked staff principal.",

  "staffAccept.separateCredentials": "Ti staff login ken password ket naisina nga account manipud iti Personal. Ti person-link ket saan a makibinning iti session wenno permiso.",

  "staffAccept.signInPersonal": "Sumrek kas Personal",

  "staffAccept.signInStaff": "Sumrek babaen ti staff login",

  "staffAccept.staffLoginLabel": "Staff login",

  "staffAccept.submit": "Awaten ti invitation",

  "staffAccept.submitting": "Umawat?",

  "staffAccept.successBadge": "Nakasagana",

  "staffAccept.successLede": "Usaren ti staff login dita baba. Saan mo nga usaren ti contact email kas login.",

  "staffAccept.successTitle": "Naaramid ti staff account",

  "staffAccept.title": "Awaten ti staff invitation",

  "staffAccept.tokenLabel": "Invitation token",

  "staffAccept.unverifiedEmail": "I-verify ti Personal email mo sakbay nga awaten daytoy a invitation.",

  "staffAssign.error": "Saan a ma-assign ti POS role.",

  "staffAssign.lede": "Agpili ti Owner, Manager, wenno Cashier para iti miembro.",

  "staffAssign.ownerConfirmAction": "I-assign ti Owner",

  "staffAssign.ownerConfirmMessage": "Ti Owner ket agited ti napno a POS control. I-assign laeng kadagiti trusted a tattao.",

  "staffAssign.ownerConfirmTitle": "I-assign ti Owner role?",

  "staffAssign.replaceHint": "Agdama a role: {role}. Ti baro nga assignment ket sukatananto.",

  "staffAssign.roleCashier": "Cashier",

  "staffAssign.roleCashierDesc": "Agilako, awaten ti bayad, ken taripatoen ti register shifts.",

  "staffAssign.roleManager": "Manager",

  "staffAssign.roleManagerDesc": "Ipataray ti operations, catalog, inventory, ken reporting.",

  "staffAssign.roleOwner": "Owner",

  "staffAssign.roleOwnerDesc": "Napno a kontrol iti business para iti daytoy a product, mairaman ti staff ken devices.",

  "staffAssign.roleSection": "POS role",

  "staffAssign.submit": "I-assign ti role",

  "staffAssign.submitting": "Ag-aassign?",

  "staffAssign.title": "I-assign ti POS role",

  "staffAssign.unknownName": "Miembro",

  "staffAssign.userSection": "Miembro",

  "staffAssign.validation": "Lukatan ti Assign manipud iti Manage staff page.",

  "staffInvite.acceptLinkLabel": "Accept path",

  "staffInvite.backOrg": "Agsubli iti organization",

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

  "staffInvite.contactEmailHint": "Saan daytoy a staff login. Ti staff login ket kasla local@ORG123456 kalpasan a maawat.",

  "staffInvite.contactEmailLabel": "Contact / recovery email",

  "staffInvite.contactIsNotLogin": "Palagipam ti naayaban: ti contact email ket saan a staff login. Mangisuratda iti naisina a staff password.",

  "staffInvite.createdBadge": "Naaramid",

  "staffInvite.createdLede": "Ibingay ti accept link iti naayaban.",

  "staffInvite.createdTitle": "Naaramid ti invitation",

  "staffInvite.displayNameLabel": "Display name (opsional)",

  "staffInvite.error": "Saan a maaramid ti invitation.",

  "staffInvite.lede": "Mangipatulod iti invitation ti organization staff. Ti contact email ket recovery laeng ? maparsua ti staff login no maawat.",

  "staffInvite.noWorkspace": "I-bind nga umuna ti organization workspace sakbay nga mangayab iti staff.",

  "staffInvite.openAccept": "Lukatan ti accept page",

  "staffInvite.roleHint": "Ti role ket Organization Staff (OrganizationMember). Saan a kastoy ti panangayab kadagiti Owners.",

  "staffInvite.submit": "Mangaramid iti invitation",

  "staffInvite.submitting": "Agaramid?",

  "staffInvite.title": "Ayaban ti staff",

  "staffManage.actionError": "Saan a matapos ti aksion iti staff.",

  "staffManage.assignRole": "I-assign ti POS role",

  "staffManage.back": "Agsubli iti staff",

  "staffManage.cancel": "Cancel",

  "staffManage.confirm": "Confirm",

  "staffManage.emptyMessage": "Agawag mona, saan ket i-assign ti Owner, Manager, wenno Cashier.",

  "staffManage.emptyTitle": "Awan pay ti staff",

  "staffManage.footnote": "Para iti advanced membership governance, usaren ti Platform Admin.",

  "staffManage.lede": "Agawag, ag-assign ti POS role, ken taripatoen ti membership.",

  "staffManage.loadError": "Saan a ma-load ti listaan ti staff.",

  "staffManage.noPosRoles": "Awan ti POS role",

  "staffManage.organizationOwnerRole": "Organization Owner",

  "staffManage.ownerProtectedNote": "Protected owner account",

  "staffManage.remove": "Ikkaten",

  "staffManage.removeConfirmDetail": "Ikkaten ni {name} iti daytoy nga organization? Saan a mabawi manipud iti POS.",

  "staffManage.removeConfirmTitle": "Ikkaten ti membership?",

  "staffManage.retry": "Padasen manen",

  "staffManage.revokeRole": "I-revoke ti role",

  "staffManage.revokeRoleConfirmDetail": "I-revoke ti {role} manipud ken ni {name}?",

  "staffManage.revokeRoleConfirmTitle": "I-revoke ti POS role?",

  "staffManage.suspend": "I-suspend",

  "staffManage.suspendConfirmDetail": "I-suspend ni {name} iti daytoy nga organization?",

  "staffManage.suspendConfirmTitle": "I-suspend ti membership?",

  "staffManage.title": "Taripatoen ti staff",

  "status.foundation": "Pundasion",

  "summary.cashReceived": "Nadawat a cash",

  "summary.change": "Sukli",

  "summary.customer": "Customer",

  "summary.dateTime": "Petsa ken oras",

  "summary.disclaimerBody": "Daytoy a dokumento para lti iti rekord iti business ken customer. Saan a daytoy BIR-registered invoice ken saan a mopuli iti bisan unsti invoice wenno dokumento a legal a masapul i-issue iti agnilako. Saan a determinahan iti ExItS ti legal a BIR invoicing obligations iti agnilako.",

  "summary.disclaimerTitle": "Disclaimer",

  "summary.gcashReference": "GCash reference",

  "summary.loadError": "Saan a ma-load daytoy a transaction summary.",

  "summary.backToSell": "Agsubli iti Sell",
  "summary.print": "I-print",
  "summary.printSummary": "I-print",
  "summary.preview": "Preview",
  "summary.closePreview": "Iserra",
  "summary.exportPdf": "PDF / Export",
  "summary.customerPurchaseSummary": "Customer Purchase Summary",
  "summary.documentPreview": "Document",
  "summary.discount": "Diskwento",
  "summary.utangBalance": "Utang / balanse",
  "summary.itemDescription": "Item",
  "summary.itemQty": "Qty",
  "summary.itemUnitPrice": "Presio ti unit",
  "summary.itemLineTotal": "Dagup ti linia",

  "summary.paidSuccess": "Nairekord ti bayad. Nalpas ti sale.",
  "summary.paidSuccessHint": "Mangrugi iti baro a sale, i-print ti summary, wenno ag-return no masapul.",
  "summary.sectionDetails": "Detalye ti transaksyon",
  "summary.sectionItems": "Dagiti item",
  "summary.sectionTotals": "Dagiti total",
  "summary.missingSale": "Awan ti gipili a sale.",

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

    "Adda kulang a line costs ??? saan a maipakita ti profit.",

  "summary.costIncompleteUnavailable":

    "Saan a magun-od dagiti line costs ??? saan a maipakita ti profit.",

  "summary.lineCost": "Line cost",

  "summary.regularPrice": "Regular a presyo",

  "summary.saleNumber": "Numero iti sale",

  "summary.sellingPrice": "Selling price",

  "summary.shift": "Shift",

  "summary.status": "Status",

  "summary.subtitle": "Rekord ti sale ken dagiti aksion",

  "summary.subtotal": "Subtotal",

  "summary.title": "Detalye ti Transaksion",

  "summary.total": "Total",

  "summary.voidConfirm": "I-void ti sale",
  "summary.voidConfirmTitle": "Void this sale?",
  "summary.voidConfirmDetail":
    "This cannot be undone from the sale screen. Inventory will be restored, and any linked Utang credit will be reversed. You will enter a void reason next.",
  "summary.voidConfirmContinue": "Continue to void",
  "summary.returnConfirmTitle": "Return items from this sale?",
  "summary.returnConfirmDetail":
    "You will choose which items to return and how to refund the customer.",

  "summary.voidDenied": "Owner wenno manager lti ti maka-void iti daytoy a sale.",

  "summary.voidLede": "Ti void moagsubli iti inventory. Ti Utti usab mo-reverse iti linked credit.",

  "summary.voidReason": "Rason iti void",

  "summary.voidReasonLabel": "Rason",

  "summary.voidReasonRequired": "Isurat iti rason sakbay a i-void.",

  "summary.voidSection": "I-void ti sale",

  "summary.voidedBanner": "Na-void daytoy a sale.",

  "summary.voiding": "Gina-void?",

  "suppliers.activate": "I-activate",

  "suppliers.add": "Manginayon iti supplier",

  "suppliers.addChooserHint": "ExItS businesses: Scan wenno search. Manual: suppliers nga awan iti ExItS.",

  "suppliers.addChooserLede": "Ikonek ti ExItS business babaen ti QR wenno ID, wenno isurat ti local contact details.",

  "suppliers.addManual": "Isurat ti details",

  "suppliers.addManualDetail": "Agaramid ti local supplier record nga addaan nagan ken contact info.",

  "suppliers.addStepChoose": "Agpili ti wagas",

  "suppliers.addStepComplete": "Kompletoen",

  "suppliers.addStepsAria": "Dagiti addang iti pananginayon iti supplier",

  "suppliers.addViaQr": "I-scan wenno biruken babaen ti ID",

  "suppliers.addViaQrDetail": "Camera, QR photo, wenno i-type ti ORG###### tapno agkiddaw ti connection.",

  "suppliers.addressLine1": "Building / House No. and Street",

  "suppliers.addressLine2": "Address line 2",

  "suppliers.back": "Agsubli iti suppliers",

  "suppliers.city": "Siudad / ili",

  "suppliers.code": "Supplier code",

  "suppliers.connectionConnected": "Naka-connect",

  "suppliers.connectionManual": "Manual",

  "suppliers.listOrgId": "Org ID: {id}",

  "suppliers.listBranch": "Branch: {name}",

  "suppliers.contactDetails": "Contact details",

  "suppliers.contactPerson": "Contact person",

  "suppliers.deactivate": "I-deactivate",

  "suppliers.detailLede": "Contact details ken status iti supplier.",
  "suppliers.detailsHeading": "Supplier details",
  "suppliers.localDetails": "Local details",
  "suppliers.noLocalDetails": "No local contact or address details saved.",

  "suppliers.edit": "Sukatan",

  "suppliers.editTitle": "Sukatan ti supplier",

  "suppliers.email": "Email",

  "suppliers.empty": "Awan ti nakitti suppliers",

  "suppliers.emptyDetail": "Manginayon iti supplier wenno sukatan ti search.",

  "suppliers.errorConcurrency": "Nasukatan ti supplier iti sabali a lugar. I-reload ken padasen manen.",

  "suppliers.errorDenied": "Awan ti permiso mo a mangimaton kadagiti suppliers.",

  "suppliers.errorEmailConflict": "Adda supplier nga addaan iti daytoy nga email.",

  "suppliers.errorGeneric": "Saan a ma-save ti supplier. Padasen manen.",

  "suppliers.errorMobileConflict": "Adda supplier nga addaan iti daytoy a mobile number.",

  "suppliers.errorNameConflict": "Adda supplier nga addaan iti daytoy a nagan.",

  "suppliers.errorNotFound": "Awan makita ti supplier para iti daytoy a business.",

  "suppliers.errorTaxConflict": "Adda supplier nga addaan iti daytoy a tax wenno registration number.",

  "suppliers.formLede": "Gimasapul ti nagan. Opsional ti dadduma a fields.",

  "suppliers.lede": "Pangita iti suppliers, kitaen ti contact details, ken i-update ti status.",

  "suppliers.mobile": "Mobile",

  "suppliers.name": "Nagan",

  "suppliers.nameRequired": "Gimasapul ti nagan.",

  "suppliers.newTitle": "Baro a supplier",

  "suppliers.nextPage": "Sumaruno",

  "suppliers.notFound": "Awan makita ti supplier.",

  "suppliers.notes": "Notes",

  "suppliers.open": "Suppliers",

  "suppliers.pageLabel": "Panid {page} iti {totalPages}",

  "suppliers.postalCode": "Postal code",

  "suppliers.prevPage": "Napalabas",

  "suppliers.province": "Probinsia",

  "suppliers.save": "I-save",

  "suppliers.saving": "Gina-save?",

  "suppliers.search": "Pangita babaen ti nagan wenno supplier code",

  "suppliers.sectionAddress": "Address",

  "suppliers.sectionBasics": "Sukaranan",

  "suppliers.sectionContact": "Contact",

  "suppliers.sectionNotes": "Notes",

  "suppliers.statusActive": "Active",

  "suppliers.statusAll": "Amin",

  "suppliers.statusFilter": "Status iti supplier",

  "suppliers.statusInactive": "Inactive",

  "suppliers.taxNumber": "Tax wenno registration number",

  "suppliers.telephone": "Telephone",

  "suppliers.title": "Dagiti supplier",

  "theme.dark": "Dark",

  "theme.label": "Tema",

  "theme.light": "Light",

  "theme.system": "System",

  "topbar.editProfile": "I-edit ti profile",

  "topbar.preferences": "Dagiti kaykayat",

  "topbar.signOut": "Rummuar / Sign out",

  "topbar.signOutFailed": "Napaay ti panag-sign out. Kitaen ti koneksion ken padasen manen.",

  "topbar.signingOut": "Rummrummuar?",

  "topbar.workspacePending": "Saan pay a na-bind ti workspace",

  "workspace.branchCountMany": "{count} a branches",

  "workspace.branchCountOne": "1 branch",

  "workspace.branches": "Branches",

  "workspace.branchesWithCount": "Branches ({count})",

  "workspace.branchActive": "Active",

  "workspace.yourRole": "Ti role mo: {role}",

  "workspace.branchesLabel": "active a branches",

  "workspace.experienceLede": "Agpili no kasano ti kayatmo a panagtrabaho.",

  "workspace.grantProbeFailedDetail": "Saan a ma-resolve ti server session grant para iti organization. Padasem manen no online kan.",

  "workspace.grantProbeFailedTitle": "Saan a ma-load ti workspace authorization",

  "workspace.grantProbeRetry": "Padasen manen ti authorization",

  "workspace.lede": "Pilien ti organization ken branch a pagtartrabahoam.",

  "workspace.loadError": "Saan a ma-load ti workspace data.",

  "workspace.loading": "Agkarkarga kadagiti workspaces?",

  "workspace.loadingDestinations": "Agkarkarga kadagiti available a experiences?",

  "workspace.management": "Management",

  "workspace.managementTeam": "Management team",

  "workspace.noActiveBranches": "Awan pay ti active a branches. Available pay laeng ti Manage business.",

  "workspace.noAuthorizedDestinationsDetail": "Makita ti account-mo daytoy nga organization, ngem awan pay ti POS experiences a na-authorize ti server.",

  "workspace.noAuthorizedDestinationsTitle": "Awan ti authorized workspace destinations",

  "workspace.opening": "Malukatan?",

  "workspace.preparingPermissions": "Preparing workspace permissions?",

  "workspace.previousBranchInaccessible": "Saanen a magun-od ti dati a napili a branch. Agpili ti active a branch.",

  "workspace.previousWorkspaceInaccessible": "Saanen a magun-od ti dati a napili a workspace. Agpili manen.",

  "workspace.switch": "Sukatan ti workspace",
  "workspace.current": "Current",
  "workspace.changeLocationAria": "Change workspace. Current location: {details}.",

  "workspace.switchExperience": "Sukatan ti experience",

  "workspace.branchRequiredTitle": "Choose a branch",

  "workspace.branchRequiredDetail": "Catalog, Sell, and Orders need a store branch. You are in Manage Business (organization only). Open Choose workspace and pick Operations for a branch.",

  "workspace.branchRequiredCta": "Choose workspace",

  "workspace.title": "Agpili iti workspace",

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

  "staffAssign.manageLede": "I-update ti POS role ken location access daytoy a miembro.",

  "staffAssign.manageConfirmAction": "I-save dagiti panagbalbaliw",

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

  "staffAssign.allBranches": "Amin nga active locations",

  "staffAssign.allBranchesHint": "Access iti amin a current ken future active locations iti daytoy nga organisasion.",

  "staffAssign.areaScope": "Area(s)",

  "staffAssign.areaScopeHint":

    "Access iti amin a locations dagiti napili nga Areas.",

  "staffAssign.areaRequired": "Agpili iti uray maysa nga area.",

  "staffAssign.selectAreas": "Agpili kadagiti areas",

  "staffAssign.areaLocationBreakdown": "{count} locations ? {retail} Retail ? {warehouse} Warehouse",

  "staffAssign.areaLocationBreakdownRetailOnly": "{count} locations ? {retail} Retail",

  "staffAssign.areaLocationBreakdownWarehouseOnly": "{count} locations ? {warehouse} Warehouse",

  "staffAssign.areaNameLabel": "{name} Area",

  "staffAssign.saveSummaryRole": "Role",

  "staffAssign.saveSummaryAccess": "Location access",

  "areas.detail.transfer": "Iyalis",

  "areas.detail.assignConfirmTitle": "I-assign daytoy a location?",

  "areas.detail.assignConfirmDetail": "I-assign ni {location} iti {area}.",

  "areas.detail.assignConfirmAction": "I-assign",

  "areas.detail.transferConfirmTitle": "Iyalis daytoy a location?",

  "areas.detail.transferConfirmDetail": "Iyalis ni {location} manipud {fromArea} agingga iti {area}.",

  "areas.detail.transferConfirmAction": "Iyalis",

  "areas.detail.removeConfirmTitle": "Ikkat daytoy a location?",

  "areas.detail.removeConfirmDetail": "Ikkat ni {location} manipud iti {area}. Agtalinaed a active ken unassigned ti location.",

  "areas.detail.removeConfirmAction": "Ikkat",

  "staffAssign.areasSummary": "Dagiti area",

  "staffAssign.specificBranches": "Espesipiko a locations",

  "staffAssign.specificBranchesHint": "Agpili kadagiti indibidual a Retail ken Warehouse locations.",

  "staffAssign.singleBranchAutomatic": "Automatiko: {branch}",

  "staffAssign.mainBranch": "Main",

  "staffAssign.branchAutomaticAll":

    "Adda metten access ti Organization Owner ken Administrator iti amin nga active locations.",

  "staffAssign.branchNoneActive": "Awan ti available nga active locations a ma-assign.",

  "staffAssign.branchRequired": "Agpili iti uray maysa a location.",

  "staffAssign.branchSaveError": "Na-save ti POS role, ngem saan a na-update ti location access.",

  "staffManage.branchAccess": "Location access",

  "staffManage.branchAccessAll": "Amin nga active locations",

  "staffManage.branchAccessAutomatic": "Amin nga active locations",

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

  "branches.storefrontQr.loading": "Agload ti storefront QR???",

  "branches.storefrontQr.loadFailed": "Saan a ma-load ti storefront QR.",

  "branches.storefrontQr.notReady": "Saan pay a nakasagana ti customer storefront. Completoen nga umuna ti branch fulfillment/public-store setup.",

  "branches.storefrontQr.setupHint":

    "Saan pay a kompleto ti storefront setup. Mabalin pay latta a malukatan ti link, ngem ti ordering mabalin a saan a available agingga a makompleto ti setup.",

  "branches.storefrontQr.completeSetup": "Completoen ti storefront setup",

  "branches.storefrontQr.scanHint": "I-scan tapno aggatang idiay {branch}",

  "branches.storefrontQr.imageAlt": "Customer storefront QR para iti {branch}",

  "branches.storefrontQr.copyLink": "Kopyaen ti link",

  "branches.storefrontQr.copied": "Nakopya ti link",

  "branches.storefrontQr.download": "I-download ti QR",

  "branches.storefrontQr.downloadFailed": "Saan a ma-download ti QR code.",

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

  "areas.title": "Dagiti Area",

  "areas.singular": "Area",

  "areas.lede": "Ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.groupingOnlyNote":

    "Inaayos ng Area ang mga retail branch at warehouse ayon sa rehiyon. Nanatili sa bawat lokasyon ang sariling inventory at operasyon.",

  "areas.add": "Agnayon ti area",

  "areas.open": "Luktan ti area",

  "areas.capacity": "Kapasidad ti area",

  "areas.capacityOf": "{used} iti {allowed} nga aktibo nga area",

  "areas.capacityLimit": "Agingga iti {allowed} nga area ti suportaran ti agdama a plano.",

  "areas.branchCount": "{count} lokasyon",

  "areas.unassigned": "Awan ti area",

  "areas.unassignedCount": "{count} lokasyon ang hindi naka-assign sa area",

  "areas.status.active": "Aktibo",

  "areas.status.archived": "Na-archive",

  "areas.emptyTitle": "Awan pay ti area",

  "areas.emptyDetail":

    "Magdagdag ng area para ayusin ang mga retail branch at warehouse ayon sa rehiyon.",

  "areas.loadError": "Saan a ma-load dagiti area.",

  "areas.createError": "Saan a naaramid ti area.",

  "areas.saveError": "Saan a naidulin ti panagbaliw.",

  "areas.archiveError": "Saan a na-archive ti area.",

  "areas.notFound": "Saan a nasarakan daytoy nga area.",

  "areas.nameRequired": "Ikabil ti nagan ti area.",

  "areas.denied": "Dagiti akinkukua ti organisasyon laeng ti makaituray kadagiti area.",

  "areas.entitlementRequired": "Area management requires Pro or Pro+. Upgrade your plan to enable areas.",

  "areas.create.title": "Magdagdag ng area",

  "areas.create.name": "Nagan ti area",

  "areas.create.code": "Code ti area (opsional)",

  "areas.create.codeHelper": "Ababa a dakkel-letra a code para iti uneg, kas pagarigan NCR-NORTH.",

  "areas.create.submit": "Agaramid ti area",

  "areas.rename": "Detalye ti area",

  "areas.save": "I-save ang mga pagbabago",

  "areas.saving": "Maidulin???",

  "areas.cancel": "Ikanselar",

  "areas.archive": "I-archive ti area",

  "areas.archiveConfirmTitle": "I-archive daytoy nga area?",

  "areas.archiveConfirmDetail":

    "Alisin muna ang lahat ng lokasyon at area access ng staff. Hindi nagbubura ng lokasyon o naglilipat ng stock ang pag-archive.",

  "areas.archiveConfirmAction": "I-archive ti area",

  "areas.detail.title": "Area",

  "areas.detail.lede":

    "Mag-assign ng retail branch at warehouse sa area na ito. Nanatili sa bawat lokasyon ang operasyon.",

  "areas.detail.branches": "Mga naka-assign na lokasyon",

  "areas.detail.noBranches": "Wala pang naka-assign na lokasyon.",

  "areas.detail.availableBranches": "Mga available na lokasyon",

  "areas.detail.assign": "I-assign",

  "areas.detail.move": "I-assign",

  "areas.detail.remove": "Ikkaten",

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

  "branches.mgmt.viewQr": "Kitaen ti QR",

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
  "inventory.openRequestStock": "Agkiddaw ti stock",
  "inventory.openIncomingStockRequests": "Dagiti umay a stock request",
  "inventory.openStockRequests": "Dagiti stock request",
  "stockRequest.title": "Agkiddaw ti stock",
  "stockRequest.lede": "Agkiddaw ti stock manipud iti supply warehouse.",
  "stockRequest.listTitle": "Dagiti stock request",
  "stockRequest.listLede": "Rummuar ken sumrek nga internal stock request.",
  "stockRequest.listLedeRetail": "Dagiti request a naipatulod ti branchmo iti supply warehouse.",
  "stockRequest.listLedeWarehouse": "Dagiti umay a request manipud iti retail branch.",
  "stockRequest.detailTitle": "Stock request",
  "stockRequest.summaryTitle": "Request summary",
  "stockRequest.needBranch": "Agpili mona ti location workspace.",
  "stockRequest.denied": "Awan ti inventory permissionmo a mangikiddaw ti stock.",
  "stockRequest.loading": "Agload ti stock request...",
  "stockRequest.loadError": "Saan a ma-load ti stock request.",
  "stockRequest.noSource": "Awan ti naka-configure a supply warehouse para iti daytoy a location.",
  "stockRequest.noSourceDetail": "Agkiddaw iti admin a mangikonekta ti warehouse iti Supply routes, wenno usaren ti purchasing no adda accessmo.",
  "stockRequest.createPo": "Agaramid ti purchase order",
  "stockRequest.receiveStock": "Awaten ti stock",
  "stockRequest.forLocation": "Para iti",
  "stockRequest.supplyFrom": "Alaen manipud iti",
  "stockRequest.preferred": "preferred",
  "stockRequest.availableHere": "Available ditoy",
  "stockRequest.notes": "Notes (opsyonal)",
  "stockRequest.submit": "Isumite ti request",
  "stockRequest.submitError": "Saan a maisumite ti stock request.",
  "stockRequest.direction": "Direksyon",
  "stockRequest.incoming": "Umay",
  "stockRequest.outgoing": "Rummuar",
  "stockRequest.empty": "Awan ti stock request",
  "stockRequest.emptyDetail": "Makita ditoy dagiti baro a request.",
  "stockRequest.emptyProducts": "Awan ti nagtugma a produkto",
  "stockRequest.emptyProductsDetail": "Padasen ti sabali a search wenno stock filter.",
  "stockRequest.items": "item",
  "stockRequest.requested": "Naikiddaw",
  "stockRequest.approved": "Naaprubahan",
  "stockRequest.goodReceived": "Good received",
  "stockRequest.approvedQty": "Naaprubahan a kaadu",
  "stockRequest.fulfilled": "Natungpal",
  "stockRequest.received": "Naawat",
  "stockRequest.stillInTransit": "Adda pay iti transit",
  "stockRequest.remainingToDispatch": "Remaining to dispatch (Committed)",
  "stockRequest.needsFulfillmentSummary": "Committed remaining: {qty}",
  "stockRequest.committedRemaining": "Committed remaining: {qty}",
  "stockRequest.colRemainingToDispatchCommitted": "Remaining to dispatch (Committed)",
  "stockRequest.unit": "Unit",
  "stockRequest.openTransferBlocksDispatch":
    "{qty} units ti outstanding pay iti Transfer {transfer}. Awaten wenno irikep nga umuna ti transfer sakbay nga agipatulod ti kapada.",
  "stockRequest.waitingForDestination":
    "Agur-uray iti destination branch. {qty} units adda pay iti transit iti Transfer {transfer}.",
  "stockRequest.viewOpenTransfer": "Kitaen ti transfer",
  "stockRequest.reviewPrepareTransfer": "Sukisoken ken isagana ti transfer",
  "stockRequest.continueTransferPreparation": "Ituloy ti panagisagana ti transfer",
  "stockRequest.fulfillRemaining": "Tungpalen ti nabati a {qty}",
  "stockRequest.readyToReceive": "Makasagana nga umawat",
  "stockRequest.linkedTransfer.sent": "Naitulod",
  "stockRequest.linkedTransfer.prepared": "Naihanda",
  "stockRequest.linkedTransfer.received": "Naawat",
  "stockRequest.linkedTransfer.closed": "Naiserra",
  "stockRequest.linkedTransfer.outstanding": "Outstanding",
  "stockRequest.inProgress": "Agdama",
  "stockRequest.fulfillQty": "Kaadu a tungpalen",
  "stockRequest.linkedTransfers": "Naka-link a transfer",
  "stockRequest.createTransfer": "Agaramid ti transfer",
  "stockRequest.reject": "Ibabawi ti request",
  "stockRequest.decline": "Ibabawi",
  "stockRequest.declineConfirmTitle": "Decline stock request",
  "stockRequest.declineConfirmDetail": "Tell the requesting branch why this request cannot be fulfilled.",
  "stockRequest.declining": "Decliningâ¦",
  "stockRequest.rejectReason": "Rason ti panangibabawi (masapul)",
  "stockRequest.rejectReasonPlaceholder": "Enter decline reason",
  "stockRequest.rejectDefault": "Naibabawi",
  "stockRequest.declineReasonRequired": "Isurat ti rason sakbay nga ibabawi.",
  "stockRequest.cancel": "Ikansela ti request",
  "stockRequest.editRequest": "Baliwan ti request",
  "stockRequest.requestStock": "Agkiddaw ti stock",
  "stockRequest.tabs": "Dagiti filter ti stock request",
  "stockRequest.tab.submitted": "Naisumite",
  "stockRequest.tab.inProgress": "Agdama",
  "stockRequest.tab.inTransit": "Mapan",
  "stockRequest.tab.completed": "Nalpas",
  "stockRequest.tab.all": "Amin",
  "stockRequest.tab.incoming": "Umay",
  "stockRequest.tab.preparing": "Maisagsagana",
  "stockRequest.tab.dispatched": "Naipatulod",
  "stockRequest.tab.history": "Pakasaritaan",
  "stockRequest.search": "Agbirok ti produkto",
  "stockRequest.filterLabel": "Stock filter",
  "stockRequest.filter.all": "Amin",
  "stockRequest.filter.lowStock": "Bassit ti stock",
  "stockRequest.filter.outOfStock": "Awan ti stock",
  "stockRequest.col.product": "Produkto",
  "stockRequest.col.branchStock": "Stock iti branch",
  "stockRequest.col.warehouseAvailable": "Available iti warehouse",
  "stockRequest.col.requestQty": "Kaadu ti request",
  "stockRequest.approve": "Aprubahan",
  "stockRequest.approveAndPrepare": "Aprubahan ken isagsagana",
  "stockRequest.approvedButPrepareFailed":
    "Naaprobaran ti request, ngem saan a maisagsagana ti transfer. Mabalinmo a saganaanen manen.",
  "stockRequest.startPreparing": "Rugian ti panagsagana",
  "stockRequest.dispatchStock": "Ipatulod ti stock",
  "stockRequest.receiveLinked": "Awaten ti stock",
  "stockRequest.timelineTitle": "Request timeline",
  "stockRequest.colNumber": "Request number",
  "stockRequest.activity": "Aktibidad",
  "stockRequest.activity.requested": "Naikiddaw",
  "stockRequest.activity.approved": "Naaprubahan",
  "stockRequest.activity.preparing": "Nagrugi ti panagsagana",
  "stockRequest.activity.dispatched": "Naipatulod",
  "stockRequest.activity.rejected": "Naibabawi",
  "stockRequest.activity.cancelled": "Naikansela",
  "stockRequest.activity.empty": "Awan pay aktibidad.",
  "stockRequest.activity.loadError": "Saan a ma-load ti aktibidad.",
  "stockRequest.activity.transferPrepared": "Naisagana ti transfer",
  "stockRequest.activity.transferDispatched": "Naipatulod ti transfer",
  "stockRequest.activity.transferReceipt": "Receipt ti transfer",
  "stockRequest.activity.transferReceiptDetail": "Receipt wave {sequence}",
  "stockRequest.activity.transferCompleted": "Nalpasen ti transfer",
  "stockRequest.activity.transferRemainderClosed": "Naiserra ti nabati a transfer",
  "stockRequest.activity.transferCancelled": "Naikansela ti transfer",
  "stockRequest.activity.requestFulfilled": "Natungpal ti request",
  "stockRequest.activity.transferRefDetail": "Transfer {transfer}",
  "stockRequest.actionError": "Saan a ma-update daytoy a stock request.",
  "stockRequest.status.pending": "Agur-uray",
  "stockRequest.status.approved": "Naaprubahan",
  "stockRequest.status.preparing": "Maisagsagana",
  "stockRequest.status.inTransit": "Mapan",
  "stockRequest.status.fulfilled": "Natungpal",
  "stockRequest.status.partiallyFulfilled": "Paset a natungpal",
  "stockRequest.status.rejected": "Naibabawi",
  "stockRequest.status.cancelled": "Naikansela",
  "retailWarehouse.title": "Warehouse",
  "retailWarehouse.lede": "Agkiddaw iti stock manipud iti supply warehouse ken suroten dagiti delivery.",
  "retailWarehouse.loading": "Agload ti warehouse?",
  "retailWarehouse.loadError": "Saan a ma-load ti warehouse workspace.",
  "retailWarehouse.navLabel": "Dagiti seksion ti warehouse",
  "retailWarehouse.nav.overview": "Overview",
  "retailWarehouse.nav.requestStock": "Agkiddaw iti stock",
  "retailWarehouse.nav.myRequests": "Dagiti kiddawko",
  "retailWarehouse.nav.incoming": "Umadanig a stock",
  "retailWarehouse.nav.history": "Pakasaritaan",
  "retailWarehouse.thisBranch": "daytoy a branch",
  "retailWarehouse.supplyCard.eyebrow": "Restock / Supply warehouse",
  "retailWarehouse.supplyCard.preferred": "Preferred",
  "retailWarehouse.supplyCard.connected": "Nakakonekta",
  "retailWarehouse.supplyCard.requestStock": "Agkiddaw iti stock",
  "retailWarehouse.needsAttention": "Masapul ti panangikankano",
  "retailWarehouse.metric.submitted": "Naisumite",
  "retailWarehouse.metric.inProgress": "Maproseso",
  "retailWarehouse.metric.inTransit": "Adda iti biyahe",
  "retailWarehouse.recentRequests": "Nabiit a dagiti kiddaw",
  "retailWarehouse.viewAll": "Kitaen amin",
  "retailWarehouse.recentEmpty": "Awan ti nabiit a kiddaw",
  "retailWarehouse.recentEmptyDetail": "Agparang ditoy dagiti naisumite a stock request.",
  "retailWarehouse.request.supplyFrom": "Manipud iti {name}",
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
  "retailWarehouse.request.submitting": "Submittingâ¦",
  "retailWarehouse.request.colWarehouseAvailable": "Warehouse available",

  "retailWarehouse.request.basket": "Basket ti kiddaw",
  "retailWarehouse.request.cartLabel": "Kiddaw",
  "retailWarehouse.request.cartEmptyDetail": "I-tap ti produkto tapno mainayon iti daytoy a kiddaw.",
  "retailWarehouse.request.addNote": "+ Agnayon iti nota",
  "retailWarehouse.request.weightAdd": "Inayon iti kiddaw",
  "retailWarehouse.request.maximumAvailable": "Maximum available: {qty} {uom}",
  "retailWarehouse.request.onlyAvailable": "Only {qty} {uom} is available.",
  "retailWarehouse.request.onlyAvailableAtWarehouse":
    "Only {qty} {uom} is currently available at {warehouse}.",
  "retailWarehouse.request.warehouseAvailableHint": "Warehouse available: {qty} {uom}",
  "retailWarehouse.request.remainingCompact": "Nabati: {qty} {uom}",
  "retailWarehouse.request.remainingTooltip": "Available kalpasan ti daytoy a request selection.",

  "retailWarehouse.request.fixAvailabilityBeforeSubmit":
    "Nagbaliw ti warehouse stock. Baliwen ti kaadu sakbay ag-submit.",
  "retailWarehouse.request.revalidateFailed": "Saan a ma-refresh ti warehouse availability. Padasen manen.",
  "retailWarehouse.request.supplyWarehouse": "ti supply warehouse",
  "retailWarehouse.request.cardBranch": "Sangay",
  "retailWarehouse.request.cardWarehouse": "Bodega",
  "retailWarehouse.request.cardCost": "Gastos",
  "retailWarehouse.request.basketSummary": "{count} a produkto",
  "retailWarehouse.request.basketEmpty": "Awan ti laman ti basket",
  "retailWarehouse.request.basketEmptyDetail": "Agnayon iti produkto manipud iti katalogo tapno agaramid iti kiddaw.",
  "retailWarehouse.request.add": "Inayon",
  "retailWarehouse.request.added": "Nainayon",
  "retailWarehouse.request.remove": "Ikkaten",
  "retailWarehouse.request.lineNotes": "Nota ti linia (opsyonal)",
  "retailWarehouse.request.category": "Kategoria",
  "retailWarehouse.request.categoryAll": "Amin a kategoria",
  "retailWarehouse.request.prev": "Napalabas",
  "retailWarehouse.request.next": "Sumaruno",
  "retailWarehouse.request.viewRequest": "Kitaen ti kiddaw ({count})",
  "retailWarehouse.request.submitted": "Naisumite ti stock request.",
  "retailWarehouse.request.increase": "Paaduem ti bilang",
  "retailWarehouse.request.decrease": "Pabassiten ti bilang",
  "retailWarehouse.request.productsCount": "{count} a produkto",
  "retailWarehouse.request.estimatedCost": "Nakarkulo a gastos",
  "retailWarehouse.request.estimatedWarehouseCost": "Nakarkulo a gastos ti bodega",
  "retailWarehouse.request.potentialRetail": "Mabalin a retail",
  "retailWarehouse.request.potentialGross": "Mabalin a kita",
  "retailWarehouse.request.warehouseCost": "Gastos ti warehouse {amount}/{uom}",
  "retailWarehouse.request.branchPrice": "Presio ti branch {amount}/{uom}",
  "retailWarehouse.request.warehouseOutOfStock": "Awan stock iti warehouse",
  "retailWarehouse.request.costPerUom": "{amount}/{uom}",
  "retailWarehouse.request.retailPerUom": "Retail {amount}/{uom}",
  "retailWarehouse.request.lineEstimatedCost": "Nakarkulo a gastos",
  "retailWarehouse.request.linePotentialRetail": "Mabalin a retail",
  "retailWarehouse.incoming.receiveHint": "Lukatan tapno awaten ti stock",
  "retailWarehouse.history.search": "Biruken ti request number",
  "warehouse.toast.noWarehouse.title": "Awan pay ti warehouse",
  "warehouse.toast.noWarehouse.description": "Agnayon nga umuna iti warehouse branch sakbay agkiddaw iti stock.",
  "warehouse.toast.noWarehouse.askAdmin": "Agkiddaw iti organization admin nga agnayon iti warehouse branch.",
  "warehouse.toast.noWarehouse.action": "Manage-en dagiti branch",
  "warehouse.toast.noAssignment.title": "Awan pay ti naka-assign a warehouse",
  "warehouse.toast.noAssignment.description":
    "Awan ti supply warehouse route ti {branch}. I-configure dagiti supply routes tapno ikonekta ti warehouse.",
  "warehouse.toast.noAssignment.askManager":
    "Awan ti supply warehouse ti {branch}. Agkiddaw iti manager nga i-configure dagiti supply routes.",
  "warehouse.toast.noAssignment.action": "I-configure ti warehouse",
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

  "catalog.cancel": "Kanselaen",
  "catalog.category.creating": "CreatingÃÂ¢Ã¢âÂ¬ÃÂ¦",
  "catalog.category.deactivateConfirm": "Deactivate this category? It will remain on historical products but cannot be assigned to new products.",
  "catalog.categoryCreateFailed": "Could not create the category.",
  "catalog.categoryDeactivateFailed": "Could not deactivate the category.",
  "catalog.categoryReactivateFailed": "Could not reactivate the category.",
  "catalog.categoryUpdateFailed": "Could not update the category.",
  "catalog.createCategory": "Agaramid ti kategoria",
  "catalog.editCategory": "I-edit ti kategoria",
  "catalog.validation.categoryNameRequired": "Category name is required.",
  "production.recipes.estimatedCostPartialManual": "Estimated cost incomplete. Selling price must be entered manually.",
  "production.recipes.estimatedGrossProfit": "Estimated gross profit",
  "production.recipes.estimatedGrossProfitValue": "{amount} / {uom}",
  "production.recipes.estimatedUnitCostLabel": "Cost / {uom}",
  "production.recipes.laborOverheadNotIncluded": "Labor and overhead are not included.",
  "production.recipes.lowMarginWarning": "Low estimated gross margin.",
  "production.recipes.sellingBelowCostDetail": "Cost: {cost} ÃâÃÂ· Selling price: {price} ÃâÃÂ· Estimated loss: {loss} / {uom}",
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
  "customers.business.actionRequired": "Action required ÃÂ¢Ã¢âÂ¬Ã¢â¬Â {name} wants to connect.",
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
  "branches.mgmt.deliveryReadyGloballyPaused": "Delivery Ready Â· Globally paused",
  "branches.poFulfillment.deliveryEffectivePaused": "Effective: Paused globally",
  "branches.poFulfillment.offerDeliveryPausedHelp": "Offer Delivery is off for the organization. Your branch configuration is preserved.",
  "customers.business.deliveryAllowanceBlockedTitle": "Not allowed for this customer"
};
import type {
  ApplianceCategory,
  DocumentKind,
} from "@turnover/core/appliance/constants/appliance.constants";
import type { HandymanTrade } from "@turnover/core/handyman/constants/handyman.constants";
import type {
  EmergencyType,
  IssueCategory,
  IssueResolution,
  IssueStatus,
  ReporterRole,
  WarrantyStatus,
} from "@turnover/core/issue/constants/issue.constants";
import type { UserErrorReason } from "@turnover/core/lib/errors";
import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

type ApplianceTextField =
  | "brand"
  | "model"
  | "serialNumber"
  | "manufactureDate"
  | "purchaseDate"
  | "purchasePriceRon"
  | "warrantyUntil"
  | "notes";

type FormErrorField =
  | ApplianceTextField
  | "name"
  | "address"
  | "contactPhone"
  | "phone"
  | "trades"
  | "email"
  | "description"
  | "photos"
  | "category"
  | "file"
  | "count"
  | "rows"
  | "scheduledFor"
  | "scheduledTime"
  | "resolution"
  | "costRon"
  | "costNote"
  | "resolvedByHandymanId";

type UnitContents = {
  applianceCount: number;
  documentCount: number;
  issueCount: number;
};

export type AiLimitTopic =
  | "chat"
  | "diagnosis"
  | "handymanDraft"
  | "handymanTranslation"
  | "documentReading";

type ManagerText = {
  locale: string;
  formErrors: Record<FormErrorField, string>;
  formInvalid: string;
  userErrors: Record<UserErrorReason, string>;
  header: {
    today: string;
    units: string;
    chat: string;
    team: string;
    handymen: string;
    settings: string;
    logOut: string;
    account: string;
    mainNavigation: string;
  };
  copyLink: string;
  copied: string;
  copyFailed: string;
  save: string;
  cancel: string;
  notFound: { title: string; body: string; action: string };
  pageError: { title: string; body: string; retry: string };
  actionFailed: string;
  chooseLanguage: string;
  changeLanguageLater: string;
  languageOption: { name: string; description: string };
  settings: {
    title: string;
    language: string;
    notifications: string;
    notificationsLabel: string;
    notificationsDescription: string;
    notificationsBlocked: string;
    notificationsUnsupported: string;
    notificationsFailed: string;
    installHintTitle: string;
    installHintSteps: ReadonlyArray<string>;
  };
  chat: {
    title: string;
    readOnly: string;
    intro: string;
    examples: ReadonlyArray<string>;
    you: string;
    assistant: string;
    messageLabel: string;
    send: string;
    thinking: string;
    failed: string;
  };
  aiLimits: Record<
    AiLimitTopic,
    { usedUp: (date: string) => string; off: string }
  >;
  home: {
    headline: string;
    tagline: string;
    buildingLabel: string;
    logIn: string;
    signUp: string;
    signedInAs: (name: string) => string;
    createOrganizationTitle: string;
    createOrganizationIntro: string;
    organizationNameLabel: string;
    organizationNamePlaceholder: string;
    contactPhoneLabel: string;
    createOrganization: string;
    logOut: string;
  };
  invitation: {
    invalid: string;
    used: string;
    expired: string;
    invitedBefore: string;
    invitedAfter: string;
    otherAccount: (invitedEmail: string, signedInEmail: string) => string;
    verifyEmail: (email: string) => string;
    accept: string;
    logOutForOtherAccount: string;
  };
  today: {
    needsManager: (count: number) => string;
    nothingNeedsManager: string;
    allQuiet: (unitCount: number) => string;
    lastFixed: (unitName: string) => string;
    lastFixedAppliance: (categoryLabel: string, unitName: string) => string;
    arrangedTitle: string;
    mostLikely: (cause: string) => string;
    handymanMessaged: (handymanName: string | null) => string;
  };
  nextStep: {
    openIssue: string;
    seeWarrantySteps: string;
    seeSteps: string;
    messageHandyman: string;
    setVisit: string;
    wasItFixed: string;
    fixed: string;
    notFixed: string;
  };
  visit: {
    yesterday: string;
    today: string;
    tomorrow: string;
    onWeekday: (weekday: string) => string;
    onDate: (date: string) => string;
    coming: (
      handymanName: string | null,
      day: string,
      time: string | null,
    ) => string;
    wasDue: (
      handymanName: string | null,
      day: string,
      time: string | null,
    ) => string;
  };
  units: {
    title: string;
    addUnitTitle: string;
    addUnitHint: string;
    emptyTitle: string;
    emptyIntro: string;
    nameLabel: string;
    namePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    addUnit: string;
    wasItFixed: (appliance: string | null) => string;
    openIssue: (appliance: string | null) => string;
    openIssues: (count: number) => string;
    visitOn: (
      appliance: string | null,
      date: string,
      time: string | null,
    ) => string;
    allQuiet: string;
  };
  unit: {
    openIssuesCount: (count: number) => string;
    seeAllOpenIssues: (count: number) => string;
    reportIssue: string;
    appliancesTitle: string;
    waitingForReviewTitle: string;
    detailsTitle: string;
    deleteUnit: string;
    deleteConfirm: (unitName: string, contents: UnitContents) => string;
    repairsThisYear: string;
    repairsAllTime: string;
  };
  reportLink: {
    title: string;
    share: string;
    intro: string;
    qrAlt: (unitName: string) => string;
    qrFileName: (unitName: string) => string;
    downloadQr: string;
    newLink: string;
    newLinkConfirm: string;
  };
  issues: {
    title: string;
    empty: string;
    unitFilter: (unitName: string) => string;
    showAllUnits: string;
    emergency: (type: string) => string;
    reporterRoles: Record<ReporterRole, string>;
    emergencyTypes: Record<EmergencyType, string>;
    statuses: Record<IssueStatus, string>;
    openTab: string;
    closedTab: string;
    visitOn: (date: string, time: string | null) => string;
    visitWasDue: (date: string, time: string | null) => string;
    summaryTitle: string;
    summaryLoading: string;
  };
  issue: {
    mostLikely: string;
    progressLabel: string;
    progressReported: string;
    progressDiagnosed: string;
    progressRepair: string;
    progressFixed: string;
    estimatedRepair: string;
    similarNew: (range: string) => string;
    stepsTitle: string;
    stepCount: (count: number) => string;
    reportTitle: string;
    photoCount: (count: number) => string;
    photosTitle: string;
    photoAlt: (index: number) => string;
    followUpsTitle: string;
    noAnswer: string;
    tipsTitle: string;
    fixedByReporter: string;
    diagnosisTitle: string;
    notDiagnosed: string;
    diagnose: string;
    diagnoseAgain: string;
    diagnosing: string;
    diagnoseFailed: string;
    applianceLabel: string;
    noAppliance: string;
    warranty: Record<WarrantyStatus, (date: string) => string>;
    categories: Record<IssueCategory, string>;
    likelyCauseTitle: string;
    nextStepsTitle: string;
    tradeLabel: string;
    trades: Record<HandymanTrade, string>;
    estimateTitle: string;
    estimateIntro: string;
    partCost: string;
    labourCost: string;
    newApplianceCost: string;
    costRange: (minRon: string, maxRon: string) => string;
  };
  repair: {
    historyTitle: string;
    historyEmpty: string;
    visitTitle: string;
    visitNotSet: string;
    visitDateLabel: string;
    visitTimeLabel: string;
    saveVisit: string;
    closeTitle: string;
    resolutionLabel: string;
    resolutions: Record<IssueResolution, string>;
    costLabel: string;
    repairEstimateLabel: string;
    newApplianceEstimateLabel: string;
    costNoteLabel: string;
    handymanLabel: string;
    noHandyman: string;
    retireAppliance: (appliance: string) => string;
    closeIssue: string;
    closedOn: (date: string) => string;
    finalCostLabel: string;
    fixedByLabel: string;
    noteLabel: string;
    reopen: string;
    reopenConfirm: string;
    addNewAppliance: string;
    amountRon: (amount: string) => string;
  };
  handymen: {
    title: string;
    emptyTitle: string;
    emptyIntro: string;
    call: string;
    callHandyman: (name: string) => string;
    whatsApp: string;
    whatsAppHandyman: (name: string) => string;
    addTitle: string;
    nameLabel: string;
    phoneLabel: string;
    phonePlaceholder: string;
    tradesLabel: string;
    notesLabel: string;
    addHandyman: string;
    detailsTitle: string;
    saved: string;
    deleteHandyman: string;
    deleteConfirm: (name: string) => string;
  };
  handymanContact: {
    title: string;
    warrantyHint: string;
    yourHandymenTitle: string;
    noHandymen: string;
    matchesTrade: string;
    someoneElseTitle: string;
    phoneLabel: string;
    nameLabel: string;
    writeMessage: string;
    chooseChatInWhatsApp: string;
    drafting: string;
    draftFailed: string;
    messageTitle: (recipient: string | null) => string;
    messageToChosenChat: string;
    messageRoLabel: string;
    messageEnLabel: string;
    messageEnReadOnlyLabel: string;
    romanianPreviewLabel: (recipientName: string | null) => string;
    updateRomanian: string;
    updatingRomanian: string;
    romanianOutdated: string;
    openInWhatsApp: string;
    savedInHistoryHint: string;
    sharePhotos: string;
    changeRecipient: string;
    change: string;
    saveAsHandymanTitle: string;
    saveAsHandyman: string;
    notNow: string;
    savedAsHandyman: string;
    historyTitle: string;
    chosenInWhatsApp: string;
    openedOn: (date: string) => string;
  };
  newIssue: {
    title: string;
    intro: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    photosLabel: string;
    applianceLabel: string;
    noAppliance: string;
    submit: string;
    submitting: string;
  };
  appliance: {
    categories: Record<ApplianceCategory, string>;
    categoryLabel: string;
    chooseCategory: string;
    fieldLabels: Record<ApplianceTextField, string>;
    fieldPlaceholders: Partial<Record<ApplianceTextField, string>>;
    hasOpenIssue: string;
    noBrandOrModel: string;
    addAppliance: string;
    addFromPhoto: string;
    reportProblem: string;
    detailsTitle: string;
    documentsTitle: string;
    documentKinds: Record<DocumentKind, string>;
    uploaded: (kind: string, date: string) => string;
    deleteAppliance: string;
    deleteConfirm: string;
    retiredOn: (date: string) => string;
    repairsTotal: (amount: string) => string;
    purchasePrice: (amount: string, month: string | null) => string;
    purchasePriceUnknown: string;
  };
  newAppliance: {
    title: string;
    labelPhotoTitle: string;
    labelPhotoIntro: string;
    readLabel: string;
    readingLabel: string;
    invoiceTitle: string;
    invoiceIntro: string;
    readInvoice: string;
    readingInvoice: string;
    manualTitle: string;
    fileTooLarge: string;
    addMethodLabel: string;
    labelTab: string;
    invoiceTab: string;
    manualTab: string;
    choosePhoto: string;
    choosePhotoOrPdf: string;
  };
  documentReview: {
    titleInvoice: string;
    titleLabel: string;
    uploadedFileAlt: string;
    openFile: string;
    alreadyReviewed: string;
    checkFields: string;
    couldNotRead: string;
    addThisAppliance: string;
    howManyToAdd: (quantity: number) => string;
    review: string;
    uploadedOn: (date: string) => string;
    discard: string;
    discardConfirm: string;
    readFromPhoto: string;
    readFromInvoice: string;
    fillIn: string;
    rowPosition: (position: number, total: number) => string;
  };
  team: {
    title: string;
    owner: string;
    manager: string;
    remove: string;
    emergencyContactIntro: string;
    contactPhoneLabel: string;
    saved: string;
    inviteTitle: string;
    managerEmailLabel: string;
    createInvite: string;
    sendLink: (email: string) => string;
    shareOnWhatsApp: string;
    whatsAppMessage: (
      organizationName: string,
      invitationUrl: string,
    ) => string;
    pendingTitle: string;
    noPending: string;
    withdrawInvite: string;
    withdrawInviteConfirm: (email: string) => string;
    expires: (date: string) => string;
  };
};

export const MANAGER_TEXT: Record<UserLanguage, ManagerText> = {
  EN: {
    locale: "en-GB",
    formErrors: {
      name: "Enter a name (up to 100 characters).",
      address: "Enter an address (up to 300 characters).",
      contactPhone: "Enter a phone number, e.g. +40 712 345 678.",
      phone: "Enter a valid phone number, e.g. 0712 345 678.",
      trades: "Choose at least one trade.",
      email: "Enter a valid email.",
      description: "Describe the problem (up to 2000 characters).",
      photos: "Add up to 3 photos, each under 10 MB.",
      category: "Choose a category.",
      brand: "Keep the brand under 100 characters.",
      model: "Keep the model under 100 characters.",
      serialNumber: "Keep the serial number under 100 characters.",
      manufactureDate: "Use YYYY, YYYY-MM or YYYY-MM-DD.",
      purchaseDate: "Enter a valid purchase date.",
      purchasePriceRon: "Enter a valid price.",
      warrantyUntil: "Enter a valid warranty date.",
      notes: "Keep the notes under 1000 characters.",
      scheduledFor: "Choose the day of the visit, today or later.",
      scheduledTime: "Enter a valid time, e.g. 14:30.",
      resolution: "Choose how it ended.",
      costRon: "Enter a valid cost.",
      costNote: "Keep the note under 1000 characters.",
      resolvedByHandymanId: "Choose a handyman from the list.",
      file: "Choose a supported file of up to 10 MB.",
      count: "Add between 1 and 20.",
      rows: "Choose at least one appliance, or discard the upload.",
    },
    formInvalid: "Something went wrong. Reload the page and try again.",
    userErrors: {
      ALREADY_IN_ORGANIZATION: "You already belong to an organization.",
      ALREADY_IN_TEAM: "This person is already in your team.",
      INVITATION_NOT_FOUND: "This invite link is not valid.",
      INVITATION_USED: "This invite link was already used.",
      INVITATION_EXPIRED: "This invite link has expired. Ask for a new one.",
      EMAIL_NOT_VERIFIED: "Verify your email address first.",
      INVITATION_EMAIL_MISMATCH:
        "This invite is for a different email address than the one you are signed in with.",
      DOCUMENT_ALREADY_REVIEWED: "This upload was already reviewed.",
      HANDYMAN_PHONE_TAKEN:
        "A handyman with this phone number is already saved.",
    },
    header: {
      today: "Today",
      units: "Properties",
      chat: "Chat",
      team: "Team",
      handymen: "Handymen",
      settings: "Settings",
      logOut: "Log out",
      account: "Account and settings",
      mainNavigation: "Main navigation",
    },
    copyLink: "Copy link",
    copied: "Copied",
    copyFailed: "Copy failed",
    save: "Save",
    cancel: "Cancel",
    notFound: {
      title: "Page not found",
      body: "This page does not exist or was deleted, or the link is not for your team.",
      action: "Go to Today",
    },
    pageError: {
      title: "Something went wrong",
      body: "This page could not load. Try again in a moment.",
      retry: "Try again",
    },
    actionFailed: "That did not work. Please try again.",
    chooseLanguage: "Choose your language",
    changeLanguageLater: "You can change it anytime in Settings.",
    languageOption: {
      name: "English",
      description: "App in English, messages sent in Romanian",
    },
    settings: {
      title: "Settings",
      language: "Language",
      notifications: "Notifications",
      notificationsLabel: "Notifications on this device",
      notificationsDescription: "A notification for every new issue.",
      notificationsBlocked:
        "Notifications are blocked for this site. Allow them in the browser settings, then try again.",
      notificationsUnsupported: "This browser cannot show notifications.",
      notificationsFailed: "Notifications could not be turned on. Try again.",
      installHintTitle:
        "On iPhone, notifications need the app on your Home Screen",
      installHintSteps: [
        "In Safari, tap Share (the square with an arrow). If you don't see it, tap the menu button next to the address bar (••• or ≡) and then Share.",
        "Tap Add to Home Screen. If you don't see it, tap View More first.",
        "Open Turnover from the Home Screen and come back to Settings.",
      ],
    },
    chat: {
      title: "Ask about your properties",
      readOnly: "It only reads, so nothing gets changed.",
      intro:
        "Ask about issues, appliances, handymen and repair costs. The chat is gone when you leave the page.",
      examples: [
        "How much did I spend on repairs this year?",
        "Which issues have been waiting more than a week?",
        "How many jobs did each handyman do, and what did they cost?",
      ],
      you: "You",
      assistant: "Turnover",
      messageLabel: "Your question",
      send: "Send",
      thinking: "Looking it up…",
      failed: "The chat could not answer. Try again.",
    },
    aiLimits: {
      chat: {
        usedUp: (date) =>
          `You've used this month's chat. It's back on ${date}.`,
        off: "The chat is not available right now.",
      },
      diagnosis: {
        usedUp: (date) =>
          `You've used this month's diagnoses. They're back on ${date}.`,
        off: "Diagnoses are not available right now.",
      },
      handymanDraft: {
        usedUp: (date) =>
          `You've used this month's automatic help. It's back on ${date}. Until then, write the message yourself, in Romanian.`,
        off: "Automatic messages are not available right now. Write the message yourself, in Romanian.",
      },
      handymanTranslation: {
        usedUp: (date) =>
          `You've used this month's automatic help, so the translation is back on ${date}. Until then, change the Romanian text yourself.`,
        off: "The translation is not available right now. Change the Romanian text yourself.",
      },
      documentReading: {
        usedUp: (date) =>
          `This file was not read because you've used this month's automatic help. It's back on ${date}. Fill in the fields yourself.`,
        off: "This file was not read because automatic reading is not available right now. Fill in the fields yourself.",
      },
    },
    home: {
      headline: "Every property, looked after",
      tagline:
        "Appliances, guest reports and handyman messages for your short-term rentals, in one place.",
      buildingLabel: "An apartment building in the evening, some windows lit",
      logIn: "Log in",
      signUp: "Sign up",
      signedInAs: (name) => `Signed in as ${name}`,
      createOrganizationTitle: "Create your organization",
      createOrganizationIntro:
        "Your properties and team live in one organization. To join an existing one, open the invite link you received.",
      organizationNameLabel: "Organization name",
      organizationNamePlaceholder: "e.g. Cluj Stays",
      contactPhoneLabel: "Contact phone (shown to guests in an emergency)",
      createOrganization: "Create organization",
      logOut: "Log out",
    },
    invitation: {
      invalid: "This invite link is not valid.",
      used: "This invite link was already used.",
      expired: "This invite link has expired. Ask for a new one.",
      invitedBefore: "You are invited to join",
      invitedAfter: "as a manager.",
      otherAccount: (invitedEmail, signedInEmail) =>
        `This invite is for ${invitedEmail}, but you are signed in as ${signedInEmail}. Log out and sign in as ${invitedEmail} to accept it.`,
      verifyEmail: (email) =>
        `Confirm your email address first: open the confirmation email sent to ${email} when you signed up, then log out and sign in again.`,
      accept: "Accept invitation",
      logOutForOtherAccount: "Log out to use a different account",
    },
    today: {
      needsManager: (count) =>
        count === 1
          ? "One thing needs you"
          : `${ENGLISH_NUMBERS[count] ?? count} things need you`,
      nothingNeedsManager: "Nothing needs you now",
      allQuiet: (unitCount) =>
        unitCount === 1
          ? "All quiet in your property"
          : `All quiet in your ${ENGLISH_NUMBERS[unitCount]?.toLowerCase() ?? unitCount} properties`,
      lastFixed: (unitName) => `Last fixed in ${unitName}`,
      lastFixedAppliance: (categoryLabel, unitName) =>
        `Last fixed: ${toMidSentence(categoryLabel)}, ${unitName}`,
      arrangedTitle: "Already arranged",
      mostLikely: (cause) => `Most likely: ${cause}`,
      handymanMessaged: (handymanName) =>
        `${handymanName ?? "A handyman"} was messaged`,
    },
    nextStep: {
      openIssue: "Open the issue",
      seeWarrantySteps: "See the warranty steps",
      seeSteps: "See the steps",
      messageHandyman: "Message a handyman",
      setVisit: "Set the visit",
      wasItFixed: "Was it fixed?",
      fixed: "Yes, close it",
      notFixed: "No, set a new visit",
    },
    visit: {
      yesterday: "yesterday",
      today: "today",
      tomorrow: "tomorrow",
      onWeekday: (weekday) => `on ${weekday}`,
      onDate: (date) => `on ${date}`,
      coming: (handymanName, day, time) =>
        `${handymanName ? `${handymanName} comes` : "Visit"} ${day}${time ? ` at ${time}` : ""}`,
      wasDue: (handymanName, day, time) =>
        `${handymanName ? `${handymanName} was due` : "The visit was due"} ${day}${time ? ` at ${time}` : ""}`,
    },
    units: {
      title: "Properties",
      addUnitTitle: "Add a property",
      addUnitHint: "Add each apartment or house you rent out separately.",
      emptyTitle: "Add your first property",
      emptyIntro:
        "Then add its appliances from a photo and share its link with guests and cleaners.",
      nameLabel: "Name",
      namePlaceholder: "e.g. Old Town studio",
      addressLabel: "Address",
      addressPlaceholder: "Street, number, apartment, city",
      addUnit: "Add property",
      wasItFixed: (appliance) =>
        appliance ? `${appliance}: was it fixed?` : "Was it fixed?",
      openIssue: (appliance) =>
        appliance ? `${appliance}: open issue` : "1 open issue",
      openIssues: (count) => countEnglish(count, "open issue"),
      visitOn: (appliance, date, time) =>
        `${appliance ? `${appliance}: visit` : "Visit"} on ${date}${time ? ` at ${time}` : ""}`,
      allQuiet: "All quiet",
    },
    unit: {
      openIssuesCount: (count) =>
        count === 0 ? "No open issues" : countEnglish(count, "open issue"),
      seeAllOpenIssues: (count) => `See all open issues (${count})`,
      reportIssue: "Report an issue",
      appliancesTitle: "Appliances",
      waitingForReviewTitle: "Waiting for review",
      detailsTitle: "Details",
      deleteUnit: "Delete property",
      deleteConfirm: (unitName, contents) => {
        const { applianceCount, documentCount, issueCount } = contents;
        const deletedContents =
          applianceCount + documentCount + issueCount > 0
            ? ` This also deletes ${countEnglish(applianceCount, "appliance")}, ${countEnglish(documentCount, "document")} and ${countEnglish(issueCount, "issue")}.`
            : "";
        return `Delete ${unitName}?${deletedContents} This cannot be undone.`;
      },
      repairsThisYear: "Repairs this year",
      repairsAllTime: "Repairs in total",
    },
    reportLink: {
      title: "Guest link and QR code",
      share: "Share",
      intro:
        "Guests and cleaners open this link (or scan the QR code) to report a problem. No login needed.",
      qrAlt: (unitName) => `QR code for ${unitName}`,
      qrFileName: (unitName) => `${unitName} QR code.svg`,
      downloadQr: "Download QR",
      newLink: "New link",
      newLinkConfirm:
        "The current link and QR code will stop working at once. Continue?",
    },
    issues: {
      title: "All issues",
      empty: "No open issues.",
      unitFilter: (unitName) => `Open issues in ${unitName}`,
      showAllUnits: "Show all properties",
      emergency: (type) => `Emergency: ${type}`,
      reporterRoles: { GUEST: "Guest", CLEANER: "Cleaner", MANAGER: "Manager" },
      emergencyTypes: {
        GAS_SMELL: "Gas smell",
        WATER_LEAK: "Water leak",
        ELECTRICAL_BURNING: "Electrical burning",
      },
      statuses: {
        NEW: "New",
        DIAGNOSED: "Diagnosed",
        CONTACTED: "Handyman contacted",
        SCHEDULED: "Scheduled",
        RESOLVED: "Resolved",
      },
      openTab: "Open",
      closedTab: "Closed",
      visitOn: (date, time) =>
        time ? `Visit on ${date} at ${time}` : `Visit on ${date}`,
      visitWasDue: (date, time) =>
        time
          ? `Visit was due on ${date} at ${time}`
          : `Visit was due on ${date}`,
      summaryTitle: "Summary",
      summaryLoading: "Preparing the summary…",
    },
    issue: {
      mostLikely: "Most likely",
      progressLabel: "Progress",
      progressReported: "Reported",
      progressDiagnosed: "Diagnosed",
      progressRepair: "Repair",
      progressFixed: "Fixed",
      estimatedRepair: "Estimated repair.",
      similarNew: (range) => `A similar new appliance costs ${range}.`,
      stepsTitle: "What to do",
      stepCount: (count) => countEnglish(count, "step"),
      reportTitle: "Report, photos and answers",
      photoCount: (count) => countEnglish(count, "photo"),
      photosTitle: "Photos",
      photoAlt: (index) => `Photo ${index}`,
      followUpsTitle: "Follow-up questions",
      noAnswer: "No answer",
      tipsTitle: "Tips shown to the reporter",
      fixedByReporter: "The reporter said the tips fixed it.",
      diagnosisTitle: "Diagnosis",
      notDiagnosed: "Not diagnosed yet.",
      diagnose: "Diagnose",
      diagnoseAgain: "Diagnose again",
      diagnosing: "Diagnosing…",
      diagnoseFailed: "The diagnosis failed. Try again.",
      applianceLabel: "Appliance",
      noAppliance: "None of the appliances",
      warranty: {
        UNDER_WARRANTY: (date) => `Under warranty until ${date}`,
        EXPIRED: (date) => `Warranty ended ${date}`,
        UNKNOWN: () => "Warranty unknown",
      },
      categories: {
        SELF_FIX: "Fix without a handyman",
        PART: "Replace a part",
        REPAIR: "Repair",
        REPLACE: "Replace the appliance",
      },
      likelyCauseTitle: "Likely cause",
      nextStepsTitle: "Next steps",
      tradeLabel: "Who to call",
      trades: {
        PLUMBER: "Plumber",
        ELECTRICIAN: "Electrician",
        APPLIANCE_TECHNICIAN: "Appliance technician",
        AC_TECHNICIAN: "AC technician",
        LOCKSMITH: "Locksmith",
        GENERAL_HANDYMAN: "General handyman",
      },
      estimateTitle: "Estimate, not a quote",
      estimateIntro:
        "Typical Romanian prices estimated by AI. Ask your handyman for a quote.",
      partCost: "Part",
      labourCost: "Labour",
      newApplianceCost: "Comparable new appliance",
      costRange: (minRon, maxRon) => `${minRon} to ${maxRon} RON`,
    },
    repair: {
      historyTitle: "Repair history",
      historyEmpty: "No closed issues yet.",
      visitTitle: "Visit",
      visitNotSet: "Not set",
      visitDateLabel: "Day of the visit",
      visitTimeLabel: "Time (optional)",
      saveVisit: "Save visit",
      closeTitle: "Close issue",
      resolutionLabel: "How it ended",
      resolutions: {
        REPAIRED: "Repaired",
        REPLACED: "Replaced",
        FIXED_WITHOUT_HANDYMAN: "Fixed without a handyman",
        FIXED_BY_REPORTER: "Fixed by the reporter",
        NOT_NEEDED: "Not needed",
      },
      costLabel: "Final cost (RON)",
      repairEstimateLabel: "Repair estimate",
      newApplianceEstimateLabel: "New appliance estimate",
      costNoteLabel: "Note (optional)",
      handymanLabel: "Who fixed it (optional)",
      noHandyman: "None of my handymen",
      retireAppliance: (appliance) =>
        `Retire the old ${appliance}. It keeps its repair history.`,
      closeIssue: "Close issue",
      closedOn: (date) => `Closed on ${date}`,
      finalCostLabel: "Final cost",
      fixedByLabel: "Fixed by",
      noteLabel: "Note",
      reopen: "Reopen",
      reopenConfirm:
        "Reopen this issue? How it ended, the final cost, the note and who fixed it are cleared.",
      addNewAppliance: "Add the new appliance",
      amountRon: (amount) => `${amount} RON`,
    },
    handymen: {
      title: "Handymen",
      emptyTitle: "Add your first handyman",
      emptyIntro:
        "Save the people you trust. The app suggests them when an issue needs their trade.",
      call: "Call",
      callHandyman: (name) => `Call ${name}`,
      whatsApp: "WhatsApp",
      whatsAppHandyman: (name) => `WhatsApp ${name}`,
      addTitle: "Add a handyman",
      nameLabel: "Name",
      phoneLabel: "Phone",
      phonePlaceholder: "e.g. 0712 345 678",
      tradesLabel: "Trades",
      notesLabel: "Notes (optional)",
      addHandyman: "Add handyman",
      detailsTitle: "Details",
      saved: "Saved.",
      deleteHandyman: "Delete handyman",
      deleteConfirm: (name) =>
        `Delete ${name}? Messages already sent stay in the issues' history.`,
    },
    handymanContact: {
      title: "Contact a handyman",
      warrantyHint:
        "This appliance is under warranty. Contact the shop or the brand's service first.",
      yourHandymenTitle: "Your handymen",
      noHandymen: "No saved handymen yet.",
      matchesTrade: "matches",
      someoneElseTitle: "Someone else",
      phoneLabel: "Phone",
      nameLabel: "Name (optional)",
      writeMessage: "Write message",
      chooseChatInWhatsApp: "Choose the chat in WhatsApp",
      drafting: "Writing the message…",
      draftFailed: "Could not write the message. Try again.",
      messageTitle: (recipient) =>
        recipient ? `Your message to ${recipient}` : "Your message",
      messageToChosenChat: "Message for a chat you choose in WhatsApp",
      messageRoLabel: "Message (Romanian)",
      messageEnLabel: "Write in English",
      messageEnReadOnlyLabel: "Your message in English",
      romanianPreviewLabel: (recipientName) =>
        recipientName
          ? `${recipientName} gets it in Romanian`
          : "Sent in Romanian",
      updateRomanian: "Update Romanian text",
      updatingRomanian: "Updating…",
      romanianOutdated:
        "You changed the English. Update the Romanian text before sending.",
      openInWhatsApp: "Open in WhatsApp",
      savedInHistoryHint: "The message stays saved in the issue history.",
      sharePhotos: "Share photos",
      changeRecipient: "Choose someone else",
      change: "Change",
      saveAsHandymanTitle: "Save as a handyman for next time?",
      saveAsHandyman: "Save handyman",
      notNow: "Not now",
      savedAsHandyman: "Saved to your handymen.",
      historyTitle: "Messages sent",
      chosenInWhatsApp: "Chat chosen in WhatsApp",
      openedOn: (date) => `Opened in WhatsApp ${date}`,
    },
    newIssue: {
      title: "Report an issue",
      intro: "The issue is diagnosed as soon as you send it.",
      descriptionLabel: "What is wrong?",
      descriptionPlaceholder: "e.g. The washing machine does not drain",
      photosLabel: "Photos (up to 3)",
      applianceLabel: "Appliance (optional)",
      noAppliance: "Not sure, or none of these",
      submit: "Report and diagnose",
      submitting: "Diagnosing…",
    },
    appliance: {
      categories: {
        FRIDGE: "Fridge",
        FREEZER: "Freezer",
        OVEN: "Oven",
        HOB: "Hob",
        MICROWAVE: "Microwave",
        DISHWASHER: "Dishwasher",
        WASHING_MACHINE: "Washing machine",
        DRYER: "Dryer",
        WASHER_DRYER: "Washer-dryer",
        AIR_CONDITIONER: "Air conditioner",
        WATER_HEATER: "Water heater",
        EXTRACTOR_HOOD: "Extractor hood",
        TV: "TV",
        COFFEE_MACHINE: "Coffee machine",
        OTHER: "Other",
      },
      categoryLabel: "Category",
      chooseCategory: "Choose a category",
      fieldLabels: {
        brand: "Brand",
        model: "Model",
        serialNumber: "Serial number",
        manufactureDate: "Manufacture date",
        purchaseDate: "Purchase date",
        purchasePriceRon: "Purchase price (RON)",
        warrantyUntil: "Warranty until",
        notes: "Notes",
      },
      fieldPlaceholders: {
        brand: "e.g. Bosch",
        model: "e.g. WAN28262BY",
        manufactureDate: "YYYY, YYYY-MM or YYYY-MM-DD",
      },
      hasOpenIssue: "open issue",
      noBrandOrModel: "No brand or model",
      addAppliance: "Add appliance",
      addFromPhoto: "Add from a photo",
      reportProblem: "Report a problem",
      detailsTitle: "Details and documents",
      documentsTitle: "Documents",
      documentKinds: {
        LABEL_PHOTO: "Label photo",
        INVOICE: "Invoice",
        PHOTO: "Photo",
      },
      uploaded: (kind, date) => `${kind}, uploaded ${date}`,
      deleteAppliance: "Delete appliance",
      deleteConfirm:
        "Delete this appliance? Its label photo and invoice are deleted too unless another appliance uses them.",
      retiredOn: (date) =>
        `Retired on ${date}. It no longer shows in the property's appliances.`,
      repairsTotal: (amount) => `${amount} in repairs`,
      purchasePrice: (amount, month) =>
        month ? `It cost ${amount} in ${month}.` : `It cost ${amount}.`,
      purchasePriceUnknown: "Purchase price unknown.",
    },
    newAppliance: {
      title: "Add appliance",
      labelPhotoTitle: "Photo of the label",
      labelPhotoIntro:
        "The rating plate, usually inside the door or on the back.",
      readLabel: "Read label",
      readingLabel: "Reading the label…",
      invoiceTitle: "Invoice",
      invoiceIntro:
        "Photo or PDF. Every appliance on it becomes a row to review.",
      readInvoice: "Read invoice",
      readingInvoice: "Reading the invoice…",
      manualTitle: "Enter by hand",
      fileTooLarge: "The file is over 10 MB.",
      addMethodLabel: "How to add the appliance",
      labelTab: "Label",
      invoiceTab: "Invoice",
      manualTab: "By hand",
      choosePhoto: "Take or choose a photo",
      choosePhotoOrPdf: "Choose a photo or PDF",
    },
    documentReview: {
      titleInvoice: "Review invoice",
      titleLabel: "Review label",
      uploadedFileAlt: "Uploaded file",
      openFile: "Open the uploaded file",
      alreadyReviewed: "This upload was already reviewed.",
      checkFields: "Check every field. Highlighted fields could not be read.",
      couldNotRead: "We could not read this file. Fill in the fields yourself.",
      addThisAppliance: "Add this appliance",
      howManyToAdd: (quantity) =>
        `${quantity} on this invoice. How many to add?`,
      review: "Review",
      uploadedOn: (date) => `Uploaded ${date}`,
      discard: "Discard",
      discardConfirm: "Discard this upload? The file is deleted.",
      readFromPhoto: "Read from photo",
      readFromInvoice: "From invoice",
      fillIn: "Fill in",
      rowPosition: (position, total) => `${position} of ${total}`,
    },
    team: {
      title: "Team",
      owner: "Owner",
      manager: "Manager",
      remove: "Remove",
      emergencyContactIntro:
        "Guests and cleaners see this number when they report an emergency.",
      contactPhoneLabel: "Contact phone",
      saved: "Saved.",
      inviteTitle: "Invite a manager",
      managerEmailLabel: "Manager email",
      createInvite: "Create invite link",
      sendLink: (email) =>
        `Send this link to ${email}. It works for 7 days and only for that email.`,
      shareOnWhatsApp: "Share on WhatsApp",
      whatsAppMessage: (organizationName, invitationUrl) =>
        `Join ${organizationName} on Turnover: ${invitationUrl}`,
      pendingTitle: "Pending invites",
      noPending: "No pending invites.",
      withdrawInvite: "Withdraw",
      withdrawInviteConfirm: (email) =>
        `Withdraw the invite for ${email}? Its link stops working.`,
      expires: (date) => `Expires ${date}`,
    },
  },
  RO: {
    locale: "ro-RO",
    formErrors: {
      name: "Introdu un nume (cel mult 100 de caractere).",
      address: "Introdu o adresă (cel mult 300 de caractere).",
      contactPhone: "Introdu un număr de telefon, de ex. +40 712 345 678.",
      phone: "Introdu un număr de telefon valid, de ex. 0712 345 678.",
      trades: "Alege cel puțin o meserie.",
      email: "Introdu o adresă de email validă.",
      description: "Descrie problema (cel mult 2000 de caractere).",
      photos: "Adaugă cel mult 3 fotografii, fiecare sub 10 MB.",
      category: "Alege o categorie.",
      brand: "Marca poate avea cel mult 100 de caractere.",
      model: "Modelul poate avea cel mult 100 de caractere.",
      serialNumber: "Numărul de serie poate avea cel mult 100 de caractere.",
      manufactureDate: "Folosește AAAA, AAAA-LL sau AAAA-LL-ZZ.",
      purchaseDate: "Introdu o dată de cumpărare validă.",
      purchasePriceRon: "Introdu un preț valid.",
      warrantyUntil: "Introdu o dată validă pentru garanție.",
      notes: "Notițele pot avea cel mult 1000 de caractere.",
      scheduledFor: "Alege ziua vizitei, azi sau mai târziu.",
      scheduledTime: "Introdu o oră validă, de exemplu 14:30.",
      resolution: "Alege cum s-a rezolvat.",
      costRon: "Introdu un cost valid.",
      costNote: "Nota poate avea cel mult 1000 de caractere.",
      resolvedByHandymanId: "Alege un meșter din listă.",
      file: "Alege un fișier acceptat, de cel mult 10 MB.",
      count: "Adaugă între 1 și 20.",
      rows: "Alege cel puțin un aparat sau renunță la fișier.",
    },
    formInvalid: "A apărut o eroare. Reîncarcă pagina și încearcă din nou.",
    userErrors: {
      ALREADY_IN_ORGANIZATION: "Faci deja parte dintr-o organizație.",
      ALREADY_IN_TEAM: "Această persoană face deja parte din echipă.",
      INVITATION_NOT_FOUND: "Acest link de invitație nu este valid.",
      INVITATION_USED: "Acest link de invitație a fost deja folosit.",
      INVITATION_EXPIRED: "Acest link de invitație a expirat. Cere unul nou.",
      EMAIL_NOT_VERIFIED: "Confirmă mai întâi adresa de email.",
      INVITATION_EMAIL_MISMATCH:
        "Invitația este pentru altă adresă de email decât cea cu care ești conectat.",
      DOCUMENT_ALREADY_REVIEWED: "Acest fișier a fost deja verificat.",
      HANDYMAN_PHONE_TAKEN:
        "Un meșter cu acest număr de telefon este deja salvat.",
    },
    header: {
      today: "Azi",
      units: "Proprietăți",
      chat: "Chat",
      team: "Echipă",
      handymen: "Meșteri",
      settings: "Setări",
      logOut: "Deconectare",
      account: "Cont și setări",
      mainNavigation: "Navigare principală",
    },
    copyLink: "Copiază linkul",
    copied: "Copiat",
    copyFailed: "Nu s-a copiat",
    save: "Salvează",
    cancel: "Anulează",
    notFound: {
      title: "Pagina nu a fost găsită",
      body: "Această pagină nu există sau a fost ștearsă, ori linkul nu este pentru echipa ta.",
      action: "Mergi la Azi",
    },
    pageError: {
      title: "A apărut o eroare",
      body: "Pagina nu s-a putut încărca. Încearcă din nou peste câteva momente.",
      retry: "Încearcă din nou",
    },
    actionFailed: "Nu a funcționat. Încearcă din nou.",
    chooseLanguage: "Alege limba",
    changeLanguageLater: "O poți schimba oricând din Setări.",
    languageOption: {
      name: "Română",
      description: "Aplicația și mesajele către meșteri",
    },
    settings: {
      title: "Setări",
      language: "Limba",
      notifications: "Notificări",
      notificationsLabel: "Notificări pe acest dispozitiv",
      notificationsDescription: "O notificare pentru fiecare problemă nouă.",
      notificationsBlocked:
        "Notificările sunt blocate pentru acest site. Permite-le din setările browserului, apoi încearcă din nou.",
      notificationsUnsupported: "Acest browser nu poate afișa notificări.",
      notificationsFailed:
        "Notificările nu au putut fi activate. Încearcă din nou.",
      installHintTitle:
        "Pe iPhone, notificările cer aplicația pe ecranul principal",
      installHintSteps: [
        "În Safari, apasă Partajează (pătratul cu săgeată). Dacă nu îl vezi, apasă butonul de meniu de lângă bara de adrese (••• sau ≡), apoi Partajează.",
        "Apasă Adaugă pe ecranul principal. Dacă nu apare, apasă întâi Vezi mai multe.",
        "Deschide Turnover de pe ecranul principal și revino în Setări.",
      ],
    },
    chat: {
      title: "Întreabă despre proprietăți",
      readOnly: "Doar citește, deci nu schimbă nimic.",
      intro:
        "Întreabă despre probleme, aparate, meșteri și costurile reparațiilor. Chatul dispare când părăsești pagina.",
      examples: [
        "Cât am cheltuit pe reparații anul acesta?",
        "Ce probleme așteaptă de mai mult de o săptămână?",
        "Câte lucrări a făcut fiecare meșter și cât au costat?",
      ],
      you: "Tu",
      assistant: "Turnover",
      messageLabel: "Întrebarea ta",
      send: "Trimite",
      thinking: "Caut…",
      failed: "Chatul nu a putut răspunde. Încearcă din nou.",
    },
    aiLimits: {
      chat: {
        usedUp: (date) =>
          `Ai folosit tot chatul din luna aceasta. Revine pe ${date}.`,
        off: "Chatul nu este disponibil momentan.",
      },
      diagnosis: {
        usedUp: (date) =>
          `Ai folosit toate diagnosticele din luna aceasta. Revin pe ${date}.`,
        off: "Diagnosticele nu sunt disponibile momentan.",
      },
      handymanDraft: {
        usedUp: (date) =>
          `Ai folosit tot ajutorul automat din luna aceasta. Revine pe ${date}. Până atunci, scrie tu mesajul.`,
        off: "Mesajele automate nu sunt disponibile momentan. Scrie tu mesajul.",
      },
      handymanTranslation: {
        usedUp: (date) =>
          `Ai folosit tot ajutorul automat din luna aceasta, așa că traducerea revine pe ${date}. Până atunci, modifică tu textul în română.`,
        off: "Traducerea nu este disponibilă momentan. Modifică tu textul în română.",
      },
      documentReading: {
        usedUp: (date) =>
          `Fișierul nu a fost citit pentru că ai folosit tot ajutorul automat din luna aceasta. Revine pe ${date}. Completează câmpurile tu.`,
        off: "Fișierul nu a fost citit pentru că citirea automată nu este disponibilă momentan. Completează câmpurile tu.",
      },
    },
    home: {
      headline: "Fiecare proprietate, pe mâini bune",
      tagline:
        "Aparatele, sesizările oaspeților și mesajele către meșteri pentru proprietățile tale în regim hotelier, într-un singur loc.",
      buildingLabel:
        "Un bloc de apartamente seara, cu câteva ferestre luminate",
      logIn: "Conectează-te",
      signUp: "Creează cont",
      signedInAs: (name) => `Conectat ca ${name}`,
      createOrganizationTitle: "Creează organizația",
      createOrganizationIntro:
        "Proprietățile și echipa ta sunt într-o singură organizație. Ca să te alături uneia existente, deschide linkul de invitație primit.",
      organizationNameLabel: "Numele organizației",
      organizationNamePlaceholder: "ex. Cazări Cluj",
      contactPhoneLabel:
        "Telefon de contact (afișat oaspeților în caz de urgență)",
      createOrganization: "Creează organizația",
      logOut: "Deconectare",
    },
    invitation: {
      invalid: "Acest link de invitație nu este valid.",
      used: "Acest link de invitație a fost deja folosit.",
      expired: "Acest link de invitație a expirat. Cere unul nou.",
      invitedBefore: "Ești invitat să te alături organizației",
      invitedAfter: "ca manager.",
      otherAccount: (invitedEmail, signedInEmail) =>
        `Invitația este pentru ${invitedEmail}, dar ești conectat ca ${signedInEmail}. Deconectează-te și conectează-te ca ${invitedEmail} ca să o accepți.`,
      verifyEmail: (email) =>
        `Confirmă mai întâi adresa de email: deschide emailul de confirmare trimis la ${email} când ți-ai creat contul, apoi deconectează-te și conectează-te din nou.`,
      accept: "Acceptă invitația",
      logOutForOtherAccount: "Deconectează-te ca să folosești alt cont",
    },
    today: {
      needsManager: (count) =>
        count === 1
          ? "Un lucru te așteaptă"
          : `${spellRomanianCount(count, "lucruri")} te așteaptă`,
      nothingNeedsManager: "Nimic nu te așteaptă acum",
      allQuiet: (unitCount) =>
        unitCount === 1
          ? "Totul e în regulă în proprietatea ta"
          : `Totul e în regulă în cele ${spellRomanianCount(unitCount, "proprietăți").toLowerCase()}`,
      lastFixed: (unitName) => `Ultima problemă rezolvată în ${unitName}`,
      lastFixedAppliance: (categoryLabel, unitName) =>
        `Ultima problemă rezolvată: ${toMidSentence(categoryLabel)}, ${unitName}`,
      arrangedTitle: "Deja stabilite",
      mostLikely: (cause) => `Cel mai probabil: ${cause}`,
      handymanMessaged: (handymanName) =>
        handymanName
          ? `I-ai scris lui ${handymanName}`
          : "Ai scris unui meșter",
    },
    nextStep: {
      openIssue: "Deschide problema",
      seeWarrantySteps: "Vezi pașii pentru garanție",
      seeSteps: "Vezi pașii",
      messageHandyman: "Scrie unui meșter",
      setVisit: "Stabilește vizita",
      wasItFixed: "S-a rezolvat?",
      fixed: "Da, închide problema",
      notFixed: "Nu, stabilește altă vizită",
    },
    visit: {
      yesterday: "ieri",
      today: "azi",
      tomorrow: "mâine",
      onWeekday: (weekday) => weekday,
      onDate: (date) => `pe ${date}`,
      coming: (handymanName, day, time) =>
        `${handymanName ? `${handymanName} vine` : "Vizită"} ${day}${time ? `, la ora ${time}` : ""}`,
      wasDue: (handymanName, day, time) =>
        `${handymanName ? `${handymanName} trebuia să vină` : "Vizita era programată"} ${day}${time ? `, la ora ${time}` : ""}`,
    },
    units: {
      title: "Proprietăți",
      addUnitTitle: "Adaugă o proprietate",
      addUnitHint:
        "Adaugă separat fiecare apartament sau casă pe care o închiriezi.",
      emptyTitle: "Adaugă prima proprietate",
      emptyIntro:
        "Apoi adaugă aparatele dintr-o poză și trimite linkul oaspeților și personalului de curățenie.",
      nameLabel: "Nume",
      namePlaceholder: "ex. Garsonieră în centrul vechi",
      addressLabel: "Adresă",
      addressPlaceholder: "Stradă, număr, apartament, oraș",
      addUnit: "Adaugă proprietatea",
      wasItFixed: (appliance) =>
        appliance ? `${appliance}: s-a rezolvat?` : "S-a rezolvat problema?",
      openIssue: (appliance) =>
        appliance ? `${appliance}: problemă deschisă` : "O problemă deschisă",
      openIssues: (count) =>
        countRomanian(count, "o problemă deschisă", "probleme deschise"),
      visitOn: (appliance, date, time) =>
        `${appliance ? `${appliance}: vizită` : "Vizită"} pe ${date}${time ? `, la ora ${time}` : ""}`,
      allQuiet: "Totul e în regulă",
    },
    unit: {
      openIssuesCount: (count) =>
        count === 0
          ? "Nicio problemă deschisă"
          : countRomanian(count, "O problemă deschisă", "probleme deschise"),
      seeAllOpenIssues: (count) => `Vezi toate problemele deschise (${count})`,
      reportIssue: "Raportează o problemă",
      appliancesTitle: "Aparate",
      waitingForReviewTitle: "De verificat",
      detailsTitle: "Detalii",
      deleteUnit: "Șterge proprietatea",
      deleteConfirm: (unitName, contents) => {
        const { applianceCount, documentCount, issueCount } = contents;
        const deletedContents =
          applianceCount + documentCount + issueCount > 0
            ? ` Se șterg și ${countRomanian(applianceCount, "un aparat", "aparate")}, ${countRomanian(documentCount, "un document", "documente")} și ${countRomanian(issueCount, "o problemă", "probleme")}.`
            : "";
        return `Ștergi ${unitName}?${deletedContents} Acțiunea nu poate fi anulată.`;
      },
      repairsThisYear: "Reparații anul acesta",
      repairsAllTime: "Reparații în total",
    },
    reportLink: {
      title: "Link și cod QR pentru oaspeți",
      share: "Trimite",
      intro:
        "Oaspeții și personalul de curățenie deschid acest link (sau scanează codul QR) ca să raporteze o problemă. Nu e nevoie de cont.",
      qrAlt: (unitName) => `Cod QR pentru ${unitName}`,
      qrFileName: (unitName) => `Cod QR ${unitName}.svg`,
      downloadQr: "Descarcă codul QR",
      newLink: "Link nou",
      newLinkConfirm:
        "Linkul și codul QR actuale nu vor mai funcționa imediat. Continui?",
    },
    issues: {
      title: "Toate problemele",
      empty: "Nicio problemă deschisă.",
      unitFilter: (unitName) => `Probleme deschise în ${unitName}`,
      showAllUnits: "Arată toate proprietățile",
      emergency: (type) => `Urgență: ${type}`,
      reporterRoles: {
        GUEST: "Oaspete",
        CLEANER: "Personal de curățenie",
        MANAGER: "Manager",
      },
      emergencyTypes: {
        GAS_SMELL: "Miros de gaz",
        WATER_LEAK: "Scurgere de apă",
        ELECTRICAL_BURNING: "Miros de ars de la instalația electrică",
      },
      statuses: {
        NEW: "Nouă",
        DIAGNOSED: "Diagnosticată",
        CONTACTED: "Meșter contactat",
        SCHEDULED: "Programată",
        RESOLVED: "Rezolvată",
      },
      openTab: "Deschise",
      closedTab: "Închise",
      visitOn: (date, time) =>
        time ? `Vizită pe ${date}, la ora ${time}` : `Vizită pe ${date}`,
      visitWasDue: (date, time) =>
        time
          ? `Vizita era programată pe ${date}, la ora ${time}`
          : `Vizita era programată pe ${date}`,
      summaryTitle: "Rezumat",
      summaryLoading: "Se pregătește rezumatul…",
    },
    issue: {
      mostLikely: "Cel mai probabil",
      progressLabel: "Progres",
      progressReported: "Raportată",
      progressDiagnosed: "Diagnosticată",
      progressRepair: "Reparație",
      progressFixed: "Rezolvată",
      estimatedRepair: "Reparație estimată.",
      similarNew: (range) => `Un aparat nou similar costă ${range}.`,
      stepsTitle: "Ce ai de făcut",
      stepCount: (count) => countRomanian(count, "un pas", "pași"),
      reportTitle: "Raport, fotografii și răspunsuri",
      photoCount: (count) => countRomanian(count, "o fotografie", "fotografii"),
      photosTitle: "Fotografii",
      photoAlt: (index) => `Fotografia ${index}`,
      followUpsTitle: "Întrebări suplimentare",
      noAnswer: "Fără răspuns",
      tipsTitle: "Sfaturi afișate celui care a raportat",
      fixedByReporter:
        "Cel care a raportat a spus că sfaturile au rezolvat problema.",
      diagnosisTitle: "Diagnostic",
      notDiagnosed: "Nu a fost diagnosticată încă.",
      diagnose: "Diagnostichează",
      diagnoseAgain: "Diagnostichează din nou",
      diagnosing: "Se diagnostichează…",
      diagnoseFailed: "Diagnosticul a eșuat. Încearcă din nou.",
      applianceLabel: "Aparat",
      noAppliance: "Niciunul dintre aparate",
      warranty: {
        UNDER_WARRANTY: (date) => `În garanție până la ${date}`,
        EXPIRED: (date) => `Garanția a expirat pe ${date}`,
        UNKNOWN: () => "Garanție necunoscută",
      },
      categories: {
        SELF_FIX: "Se rezolvă fără meșter",
        PART: "Înlocuirea unei piese",
        REPAIR: "Reparație",
        REPLACE: "Înlocuirea aparatului",
      },
      likelyCauseTitle: "Cauza probabilă",
      nextStepsTitle: "Pașii următori",
      tradeLabel: "Pe cine chemi",
      trades: {
        PLUMBER: "Instalator",
        ELECTRICIAN: "Electrician",
        APPLIANCE_TECHNICIAN: "Tehnician electrocasnice",
        AC_TECHNICIAN: "Tehnician aer condiționat",
        LOCKSMITH: "Lăcătuș",
        GENERAL_HANDYMAN: "Meșter general",
      },
      estimateTitle: "Estimare, nu ofertă",
      estimateIntro:
        "Prețuri obișnuite în România, estimate de AI. Cere o ofertă de la meșterul tău.",
      partCost: "Piesă",
      labourCost: "Manoperă",
      newApplianceCost: "Aparat nou comparabil",
      costRange: (minRon, maxRon) => `între ${minRon} și ${maxRon} lei`,
    },
    repair: {
      historyTitle: "Istoricul reparațiilor",
      historyEmpty: "Nicio problemă închisă încă.",
      visitTitle: "Vizită",
      visitNotSet: "Nestabilită",
      visitDateLabel: "Ziua vizitei",
      visitTimeLabel: "Ora (opțional)",
      saveVisit: "Salvează vizita",
      closeTitle: "Închide problema",
      resolutionLabel: "Cum s-a încheiat",
      resolutions: {
        REPAIRED: "Reparat",
        REPLACED: "Înlocuit",
        FIXED_WITHOUT_HANDYMAN: "Rezolvat fără meșter",
        FIXED_BY_REPORTER: "Rezolvat de cel care a raportat",
        NOT_NEEDED: "Nu a fost nevoie",
      },
      costLabel: "Cost final (lei)",
      repairEstimateLabel: "Reparație estimată",
      newApplianceEstimateLabel: "Aparat nou estimat",
      costNoteLabel: "Notă (opțional)",
      handymanLabel: "Cine a rezolvat (opțional)",
      noHandyman: "Niciunul dintre meșterii mei",
      retireAppliance: (appliance) =>
        `Scoate din uz vechiul aparat (${appliance}). Istoricul reparațiilor rămâne.`,
      closeIssue: "Închide problema",
      closedOn: (date) => `Închisă pe ${date}`,
      finalCostLabel: "Cost final",
      fixedByLabel: "Rezolvat de",
      noteLabel: "Notă",
      reopen: "Redeschide",
      reopenConfirm:
        "Redeschizi problema? Se șterg modul în care s-a încheiat, costul final, nota și cine a rezolvat-o.",
      addNewAppliance: "Adaugă aparatul nou",
      amountRon: (amount) => `${amount} lei`,
    },
    handymen: {
      title: "Meșteri",
      emptyTitle: "Adaugă primul meșter",
      emptyIntro:
        "Salvează oamenii în care ai încredere. Aplicația ți-i propune când o problemă are nevoie de meseria lor.",
      call: "Sună",
      callHandyman: (name) => `Sună pe ${name}`,
      whatsApp: "WhatsApp",
      whatsAppHandyman: (name) => `WhatsApp ${name}`,
      addTitle: "Adaugă un meșter",
      nameLabel: "Nume",
      phoneLabel: "Telefon",
      phonePlaceholder: "ex. 0712 345 678",
      tradesLabel: "Meserii",
      notesLabel: "Notițe (opțional)",
      addHandyman: "Adaugă meșterul",
      detailsTitle: "Detalii",
      saved: "Salvat.",
      deleteHandyman: "Șterge meșterul",
      deleteConfirm: (name) =>
        `Ștergi pe ${name}? Mesajele deja trimise rămân în istoricul problemelor.`,
    },
    handymanContact: {
      title: "Contactează un meșter",
      warrantyHint:
        "Aparatul este în garanție. Contactează întâi magazinul sau service-ul mărcii.",
      yourHandymenTitle: "Meșterii tăi",
      noHandymen: "Niciun meșter salvat încă.",
      matchesTrade: "potrivit",
      someoneElseTitle: "Altcineva",
      phoneLabel: "Telefon",
      nameLabel: "Nume (opțional)",
      writeMessage: "Scrie mesajul",
      chooseChatInWhatsApp: "Alege conversația în WhatsApp",
      drafting: "Se scrie mesajul…",
      draftFailed: "Mesajul nu a putut fi scris. Încearcă din nou.",
      messageTitle: (recipient) =>
        recipient ? `Mesajul tău pentru ${recipient}` : "Mesajul tău",
      messageToChosenChat: "Mesaj pentru o conversație aleasă în WhatsApp",
      messageRoLabel: "Mesaj",
      messageEnLabel: "Mesaj (engleză)",
      messageEnReadOnlyLabel: "Mesajul tău în engleză",
      romanianPreviewLabel: (recipientName) =>
        recipientName
          ? `${recipientName} primește mesajul în română`
          : "Se trimite în română",
      updateRomanian: "Actualizează textul în română",
      updatingRomanian: "Se actualizează…",
      romanianOutdated:
        "Ai modificat textul în engleză. Actualizează textul în română înainte de trimitere.",
      openInWhatsApp: "Deschide în WhatsApp",
      savedInHistoryHint: "Mesajul rămâne salvat în istoricul problemei.",
      sharePhotos: "Trimite fotografiile",
      changeRecipient: "Alege pe altcineva",
      change: "Schimbă",
      saveAsHandymanTitle: "Îl salvezi ca meșter pentru data viitoare?",
      saveAsHandyman: "Salvează meșterul",
      notNow: "Nu acum",
      savedAsHandyman: "Salvat la meșterii tăi.",
      historyTitle: "Mesaje trimise",
      chosenInWhatsApp: "Conversație aleasă în WhatsApp",
      openedOn: (date) => `Deschis în WhatsApp ${date}`,
    },
    newIssue: {
      title: "Raportează o problemă",
      intro: "Problema este diagnosticată imediat ce o trimiți.",
      descriptionLabel: "Ce nu funcționează?",
      descriptionPlaceholder: "ex. Mașina de spălat nu evacuează apa",
      photosLabel: "Fotografii (maximum 3)",
      applianceLabel: "Aparat (opțional)",
      noAppliance: "Nu știu sau niciunul dintre acestea",
      submit: "Raportează și diagnostichează",
      submitting: "Se diagnostichează…",
    },
    appliance: {
      categories: {
        FRIDGE: "Frigider",
        FREEZER: "Congelator",
        OVEN: "Cuptor",
        HOB: "Plită",
        MICROWAVE: "Cuptor cu microunde",
        DISHWASHER: "Mașină de spălat vase",
        WASHING_MACHINE: "Mașină de spălat rufe",
        DRYER: "Uscător de rufe",
        WASHER_DRYER: "Mașină de spălat cu uscător",
        AIR_CONDITIONER: "Aer condiționat",
        WATER_HEATER: "Boiler",
        EXTRACTOR_HOOD: "Hotă",
        TV: "Televizor",
        COFFEE_MACHINE: "Espressor",
        OTHER: "Altele",
      },
      categoryLabel: "Categorie",
      chooseCategory: "Alege o categorie",
      fieldLabels: {
        brand: "Marcă",
        model: "Model",
        serialNumber: "Număr de serie",
        manufactureDate: "Data fabricației",
        purchaseDate: "Data cumpărării",
        purchasePriceRon: "Preț de cumpărare (RON)",
        warrantyUntil: "Garanție până la",
        notes: "Notițe",
      },
      fieldPlaceholders: {
        brand: "ex. Bosch",
        model: "ex. WAN28262BY",
        manufactureDate: "AAAA, AAAA-LL sau AAAA-LL-ZZ",
      },
      hasOpenIssue: "problemă deschisă",
      noBrandOrModel: "Fără marcă sau model",
      addAppliance: "Adaugă aparatul",
      addFromPhoto: "Adaugă din poză",
      reportProblem: "Raportează o problemă",
      detailsTitle: "Detalii și documente",
      documentsTitle: "Documente",
      documentKinds: {
        LABEL_PHOTO: "Poza etichetei",
        INVOICE: "Factură",
        PHOTO: "Poză",
      },
      uploaded: (kind, date) => `${kind}, încărcată pe ${date}`,
      deleteAppliance: "Șterge aparatul",
      deleteConfirm:
        "Ștergi acest aparat? Poza etichetei și factura se șterg și ele, dacă nu le folosește alt aparat.",
      retiredOn: (date) =>
        `Scos din uz pe ${date}. Nu mai apare printre aparatele proprietății.`,
      repairsTotal: (amount) => `Reparații de ${amount}`,
      purchasePrice: (amount, month) =>
        month ? `A costat ${amount} în ${month}.` : `A costat ${amount}.`,
      purchasePriceUnknown: "Prețul de cumpărare nu este cunoscut.",
    },
    newAppliance: {
      title: "Adaugă un aparat",
      labelPhotoTitle: "Poza etichetei",
      labelPhotoIntro:
        "Plăcuța cu date tehnice, de obicei în interiorul ușii sau pe spate.",
      readLabel: "Citește eticheta",
      readingLabel: "Se citește eticheta…",
      invoiceTitle: "Factură",
      invoiceIntro:
        "Poză sau PDF. Fiecare aparat de pe factură devine un rând de verificat.",
      readInvoice: "Citește factura",
      readingInvoice: "Se citește factura…",
      manualTitle: "Introdu manual",
      fileTooLarge: "Fișierul are peste 10 MB.",
      addMethodLabel: "Cum adaugi aparatul",
      labelTab: "Etichetă",
      invoiceTab: "Factură",
      manualTab: "Manual",
      choosePhoto: "Fă sau alege o poză",
      choosePhotoOrPdf: "Alege o poză sau un PDF",
    },
    documentReview: {
      titleInvoice: "Verifică factura",
      titleLabel: "Verifică eticheta",
      uploadedFileAlt: "Fișierul încărcat",
      openFile: "Deschide fișierul încărcat",
      alreadyReviewed: "Acest fișier a fost deja verificat.",
      checkFields:
        "Verifică fiecare câmp. Câmpurile evidențiate nu au putut fi citite.",
      couldNotRead: "Nu am putut citi acest fișier. Completează câmpurile tu.",
      addThisAppliance: "Adaugă acest aparat",
      howManyToAdd: (quantity) =>
        `${quantity} pe această factură. Câte adaugi?`,
      review: "Verifică",
      uploadedOn: (date) => `Încărcat pe ${date}`,
      discard: "Renunță",
      discardConfirm: "Renunți la acest fișier? Fișierul se șterge.",
      readFromPhoto: "Citit din poză",
      readFromInvoice: "Din factură",
      fillIn: "Completează",
      rowPosition: (position, total) => `${position} din ${total}`,
    },
    team: {
      title: "Echipă",
      owner: "Proprietar",
      manager: "Manager",
      remove: "Elimină",
      emergencyContactIntro:
        "Oaspeții și personalul de curățenie văd acest număr când raportează o urgență.",
      contactPhoneLabel: "Telefon de contact",
      saved: "Salvat.",
      inviteTitle: "Invită un manager",
      managerEmailLabel: "Emailul managerului",
      createInvite: "Creează linkul de invitație",
      sendLink: (email) =>
        `Trimite acest link către ${email}. Funcționează 7 zile și doar pentru acest email.`,
      shareOnWhatsApp: "Trimite pe WhatsApp",
      whatsAppMessage: (organizationName, invitationUrl) =>
        `Alătură-te organizației ${organizationName} în Turnover: ${invitationUrl}`,
      pendingTitle: "Invitații în așteptare",
      noPending: "Nicio invitație în așteptare.",
      withdrawInvite: "Retrage",
      withdrawInviteConfirm: (email) =>
        `Retragi invitația pentru ${email}? Linkul nu va mai funcționa.`,
      expires: (date) => `Expiră pe ${date}`,
    },
  },
};

const ENGLISH_NUMBERS: ReadonlyArray<string> = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

const ROMANIAN_NUMBERS: ReadonlyArray<string> = [
  "Zero",
  "Un",
  "Două",
  "Trei",
  "Patru",
  "Cinci",
  "Șase",
  "Șapte",
  "Opt",
  "Nouă",
  "Zece",
];

const countEnglish = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

// Romanian puts "de" before a plural noun when the number's last two digits are 00 or 20 and above.
const countRomanian = (count: number, one: string, plural: string) => {
  if (count === 1) return one;
  const lastTwoDigits = count % 100;
  const takesDe = count !== 0 && (lastTwoDigits === 0 || lastTwoDigits >= 20);
  return `${count} ${takesDe ? "de " : ""}${plural}`;
};

const spellRomanianCount = (count: number, plural: string) =>
  ROMANIAN_NUMBERS[count]
    ? `${ROMANIAN_NUMBERS[count]} ${plural}`
    : countRomanian(count, "", plural);

const toMidSentence = (label: string) =>
  label === label.toUpperCase()
    ? label
    : label.charAt(0).toLowerCase() + label.slice(1);

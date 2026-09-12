/* InstaBooster — web i18n. 15 locales, 177 keys each.
   Generated from mobile/src/i18n/locales — the two surfaces share one key contract.
   PARITY RULE: change a string in mobile, change it here (and vice versa).
   Buildless by design: plain <script> before app.js, no npm, no bundler. */
(function (global) {
  "use strict";

  var LANGS = {
    en: { name: "English", nativeName: "English", rtl: false, flag: "🇬🇧" },
    ar: { name: "Arabic", nativeName: "العربية", rtl: true, flag: "🇸🇦" },
    fr: { name: "French", nativeName: "Français", rtl: false, flag: "🇫🇷" },
    es: { name: "Spanish", nativeName: "Español", rtl: false, flag: "🇪🇸" },
    pt: { name: "Portuguese", nativeName: "Português", rtl: false, flag: "🇧🇷" },
    tr: { name: "Turkish", nativeName: "Türkçe", rtl: false, flag: "🇹🇷" },
    id: { name: "Indonesian", nativeName: "Bahasa Indonesia", rtl: false, flag: "🇮🇩" },
    hi: { name: "Hindi", nativeName: "हिन्दी", rtl: false, flag: "🇮🇳" },
    ru: { name: "Russian", nativeName: "Русский", rtl: false, flag: "🇷🇺" },
    de: { name: "German", nativeName: "Deutsch", rtl: false, flag: "🇩🇪" },
    "zh-CN": { name: "Chinese (Simplified)", nativeName: "简体中文", rtl: false, flag: "🇨🇳" },
    "zh-TW": { name: "Chinese (Traditional)", nativeName: "繁體中文", rtl: false, flag: "🇹🇼" },
    bn: { name: "Bengali", nativeName: "বাংলা", rtl: false, flag: "🇧🇩" },
    ja: { name: "Japanese", nativeName: "日本語", rtl: false, flag: "🇯🇵" },
    ko: { name: "Korean", nativeName: "한국어", rtl: false, flag: "🇰🇷" },
  };

  var T = {
    "en": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Skip",
        "next": "Next",
        "getStarted": "🚀 Get Started — It's Free",
        "slide1": {
          "title": "Grow Your Instagram",
          "subtitle": "Follow, like, and comment to earn coins and boost your account."
        },
        "slide2": {
          "title": "Earn Coins",
          "subtitle": "Complete tasks from other users and get rewarded instantly."
        },
        "slide3": {
          "title": "Launch Campaigns",
          "subtitle": "Spend coins to get real followers, likes, and comments."
        },
        "slide4": {
          "title": "50 Coins on Us",
          "subtitle": "Sign up now and receive 50 free coins to kickstart your growth!"
        }
      },
      "common": {
        "loading": "Loading...",
        "error": "Error",
        "success": "Success",
        "cancel": "Cancel",
        "delete": "Delete",
        "save": "Save",
        "back": "Back",
        "confirm": "Confirm",
        "done": "Done",
        "ok": "OK",
        "retry": "Retry",
        "coins": "coins"
      },
      "tabs": {
        "home": "Tasks",
        "grow": "Grow",
        "profile": "Profile",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Grow your community together",
        "signIn": "Sign in with Instagram",
        "disclaimer": "Connect your Instagram account to start earning and growing",
        "failed": "Login Failed"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Follow",
        "like": "Like",
        "comment": "Comment",
        "createCampaign": "Create Campaign",
        "myCampaigns": "My Campaigns",
        "empty": "No tasks available\nPull to refresh",
        "slots": "slots left"
      },
      "postDetail": {
        "howToComplete": "How to Complete",
        "followSteps": "1. Open the profile\n2. Tap Follow\n3. Return and tap Verify",
        "likeSteps": "1. Open the post\n2. Tap the heart\n3. Return and tap Verify",
        "commentSteps": "1. Open the post\n2. Leave a comment\n3. Return and tap Verify",
        "openInstagram": "Open in Instagram",
        "verify": "Verify & Earn",
        "verifying": "Verifying...",
        "verified": "Verified!",
        "earned": "You earned {reward} coins.",
        "notDetected": "Not Detected",
        "reward": "coins"
      },
      "createCampaign": {
        "title": "New Campaign",
        "campaignType": "Campaign Type",
        "getFollowers": "Get Followers",
        "getLikes": "Get Likes",
        "getComments": "Get Comments",
        "slots": "Number of Slots",
        "selectPost": "Select Post",
        "loadingPosts": "Loading your posts...",
        "noPosts": "No posts found",
        "create": "Create Campaign",
        "created": "Campaign Created!",
        "spent": "You spent {cost} coins.",
        "error": "Error",
        "noSlots": "Enter a valid slot count",
        "insufficientCoins": "Not Enough Coins",
        "needCoins": "You need {cost} coins but have {balance}.",
        "coins": "coins",
        "perSlot": "/slot"
      },
      "myCampaigns": {
        "title": "My Campaigns",
        "followers": "Followers",
        "likes": "Likes",
        "comments": "Comments",
        "slots": "Slots",
        "done": "Done",
        "reward": "Reward",
        "pause": "Pause",
        "resume": "Resume",
        "cancel": "Cancel",
        "paused": "paused",
        "completed": "completed",
        "cancelled": "cancelled",
        "empty": "No campaigns yet",
        "actionDone": "{action} successful"
      },
      "profile": {
        "title": "Profile",
        "tasks": "Tasks Done",
        "campaigns": "Campaigns",
        "myCampaigns": "My Campaigns",
        "adminPanel": "Admin Panel",
        "disconnect": "Disconnect Instagram",
        "signOut": "Sign Out",
        "deleteAccount": "Delete Account",
        "deleteConfirm": "This cannot be undone.",
        "deleteTitle": "Delete Account",
        "transactions": "Transactions"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "API Mode",
        "settings": "Settings",
        "save": "Save Settings",
        "saved": "Saved",
        "users": "Users",
        "active": "Active",
        "today": "Today",
        "revenue": "Revenue",
        "dailyLimitUser": "Daily Limit (User)",
        "dailyLimitPremium": "Daily Limit (Premium)",
        "coinsFollow": "Coins/Follow",
        "coinsLike": "Coins/Like",
        "coinsComment": "Coins/Comment",
        "coinsPerSlot": "Coins Per Slot",
        "completionDelay": "Completion Delay (s)",
        "maxCampaigns": "Max Campaigns/User"
      },
      "auth": {
        "signOut": "Sign Out",
        "deleteAccount": "Delete Account"
      },
      "language": {
        "title": "Language",
        "select": "Select Language",
        "changed": "Language Changed",
        "changedMsg": "The app language has been updated."
      },
      "web": {
        "nav": {
          "tasks": "Tasks",
          "grow": "Grow",
          "profile": "Profile",
          "admin": "Admin",
          "wallet": "Wallet"
        },
        "session": {
          "expired": "Session expired — please sign in again.",
          "timedOut": "Request timed out",
          "signInTimedOut": "Sign-in timed out. Please try again.",
          "signInFailed": "Sign-in failed"
        },
        "task": {
          "howItWorks": "How it works",
          "backBtn": "← Back",
          "openInstagram": "Open in Instagram",
          "verify": "Verify",
          "verifyIn": "Verify ({seconds}s)",
          "verifying": "Verifying…",
          "waiting": "Waiting for your action…",
          "baselineHint": "Open the post first — the server records a baseline at that moment, and verification is measured against it.",
          "notDetected": "Action not detected yet.",
          "waitMore": "Wait {seconds}s",
          "followSteps": [
            "Open the profile in Instagram",
            "Tap Follow",
            "Come back and tap Verify"
          ],
          "likeSteps": [
            "Open the post in Instagram",
            "Like the post",
            "Come back and tap Verify"
          ],
          "commentSteps": [
            "Open the post in Instagram",
            "Leave a genuine comment",
            "Come back and tap Verify"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Pricing not loaded yet.",
          "enterCount": "Enter how many people you want.",
          "selectPost": "Select one of your posts.",
          "created": "Campaign created — {cost} coins spent",
          "cancelTitle": "Cancel campaign?",
          "cancelConfirm": "Cancel campaign",
          "cancelKeep": "Keep it",
          "cancelled": "Cancelled — {refund} coins refunded",
          "actionOk": "Campaign {action}"
        },
        "admin": {
          "followReward": "Follow reward",
          "likeReward": "Like reward",
          "commentReward": "Comment reward",
          "houseMargin": "House margin",
          "verifyDelay": "Verify delay (s)",
          "dailyLimitUser": "Daily limit — user",
          "dailyLimitPremium": "Daily limit — premium",
          "maxCampaigns": "Max campaigns",
          "descEarnerReward": "Coins paid to the earner",
          "descHouseMargin": "Added on top of each reward to get the slot cost",
          "descVerifyDelay": "Wait after opening a post before verify is allowed",
          "descDailyUser": "Max tasks per day, standard account",
          "descDailyPremium": "Max tasks per day, premium account",
          "descMaxCampaigns": "Concurrent campaigns per user",
          "findUser": "Find user",
          "search": "Search",
          "grant": "Grant",
          "promote": "Promote",
          "ban": "Ban",
          "unban": "Unban",
          "modeLive": "Live",
          "modeDegraded": "Degraded",
          "settingSaved": "Setting saved"
        },
        "empty": {
          "tasks": "No tasks available",
          "refresh": "Refresh to check again"
        },
        "misc": {
          "creator": "creator",
          "slotsLeft": "slots left",
          "you": "You"
        },
        "labels": {
          "accountType": "Account type",
          "instagramId": "Instagram ID",
          "costPer": "Cost per person",
          "earnerGets": "Earner receives",
          "yourBalance": "Your balance",
          "current": "Current"
        },
        "tasks": {
          "like_comment": "Like + Comment",
          "full": "Follow + Like + Comment",
          "verified": "Verified",
          "bestValue": "Best value",
          "notVerified": "Best-effort",
          "verifiedHint": "The comment proves exactly who engaged — and can be re-checked later.",
          "notVerifiedHint": "Instagram gives no list of who followed or liked, so this is counted, not proven."
        }
      }
    },
    "ar": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "تخطي",
        "next": "التالي",
        "getStarted": "🚀 ابدأ الآن — مجاناً",
        "slide1": {
          "title": "طوّر حسابك",
          "subtitle": "تابع وأعجب وعلّق لتكسب عملات وتعزز حسابك."
        },
        "slide2": {
          "title": "اكسب عملات",
          "subtitle": "أنجز مهام المستخدمين الآخرين واحصل على مكافآت فورية."
        },
        "slide3": {
          "title": "أطلق حملات",
          "subtitle": "أنفق عملاتك للحصول على متابعين وإعجابات وتعليقات."
        },
        "slide4": {
          "title": "50 عملة هدية",
          "subtitle": "سجّل الآن واحصل على 50 عملة مجانية!"
        }
      },
      "common": {
        "loading": "جارٍ التحميل...",
        "error": "خطأ",
        "success": "نجاح",
        "cancel": "إلغاء",
        "delete": "حذف",
        "save": "حفظ",
        "back": "رجوع",
        "confirm": "تأكيد",
        "done": "تم",
        "ok": "موافق",
        "retry": "إعادة",
        "coins": "عملات"
      },
      "tabs": {
        "home": "المهام",
        "grow": "نمو",
        "profile": "الملف",
        "admin": "الإدارة"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "طوّر مجتمعك معاً",
        "signIn": "تسجيل الدخول بـ Instagram",
        "disclaimer": "ربط حساب إنستجرام لبدء الكسب والنمو",
        "failed": "فشل تسجيل الدخول"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "متابعة",
        "like": "إعجاب",
        "comment": "تعليق",
        "createCampaign": "إنشاء حملة",
        "myCampaigns": "حملاتي",
        "empty": "لا توجد مهام\nاسحب للتحديث",
        "slots": "مقاعد متبقية"
      },
      "postDetail": {
        "howToComplete": "كيفية الإنجاز",
        "followSteps": "١. افتح الملف الشخصي\n٢. اضغط متابعة\n٣. عد واضغط تحقق",
        "likeSteps": "١. افتح المنشور\n٢. اضغط القلب\n٣. عد واضغط تحقق",
        "commentSteps": "١. افتح المنشور\n٢. اترك تعليقاً\n٣. عد واضغط تحقق",
        "openInstagram": "فتح في إنستجرام",
        "verify": "تحقق واكسب",
        "verifying": "جارٍ التحقق...",
        "verified": "تم التحقق!",
        "earned": "ربحت {reward} عملة.",
        "notDetected": "لم يُكتشف",
        "reward": "عملات"
      },
      "createCampaign": {
        "title": "حملة جديدة",
        "campaignType": "نوع الحملة",
        "getFollowers": "متابعون",
        "getLikes": "إعجابات",
        "getComments": "تعليقات",
        "slots": "عدد المقاعد",
        "selectPost": "اختر منشوراً",
        "loadingPosts": "تحميل المنشورات...",
        "noPosts": "لا توجد منشورات",
        "create": "إنشاء الحملة",
        "created": "تم إنشاء الحملة!",
        "spent": "أنفقت {cost} عملة.",
        "error": "خطأ",
        "noSlots": "أدخل عدداً صحيحاً",
        "insufficientCoins": "عملات غير كافية",
        "needCoins": "تحتاج {cost} عملة ولديك {balance}.",
        "coins": "عملات",
        "perSlot": "/مقعد"
      },
      "myCampaigns": {
        "title": "حملاتي",
        "followers": "متابعون",
        "likes": "إعجابات",
        "comments": "تعليقات",
        "slots": "مقاعد",
        "done": "تم",
        "reward": "مكافأة",
        "pause": "إيقاف",
        "resume": "استئناف",
        "cancel": "إلغاء",
        "paused": "موقوفة",
        "completed": "مكتملة",
        "cancelled": "ملغاة",
        "empty": "لا توجد حملات بعد",
        "actionDone": "{action} تم بنجاح"
      },
      "profile": {
        "title": "الملف",
        "tasks": "المهام المنجزة",
        "campaigns": "الحملات",
        "myCampaigns": "حملاتي",
        "adminPanel": "لوحة الإدارة",
        "disconnect": "قطع اتصال إنستجرام",
        "signOut": "تسجيل الخروج",
        "deleteAccount": "حذف الحساب",
        "deleteConfirm": "لا يمكن التراجع عن هذا.",
        "deleteTitle": "حذف الحساب",
        "transactions": "المعاملات"
      },
      "admin": {
        "title": "الإدارة",
        "apiMode": "وضع API",
        "settings": "الإعدادات",
        "save": "حفظ",
        "saved": "تم الحفظ",
        "users": "المستخدمون",
        "active": "نشط",
        "today": "اليوم",
        "revenue": "الإيرادات",
        "dailyLimitUser": "الحد اليومي (مستخدم)",
        "dailyLimitPremium": "الحد اليومي (مميز)",
        "coinsFollow": "عملات/متابعة",
        "coinsLike": "عملات/إعجاب",
        "coinsComment": "عملات/تعليق",
        "coinsPerSlot": "عملات/مقعد",
        "completionDelay": "تأخير الإنجاز (ث)",
        "maxCampaigns": "أقصى حملات/مستخدم"
      },
      "auth": {
        "signOut": "تسجيل الخروج",
        "deleteAccount": "حذف الحساب"
      },
      "language": {
        "title": "اللغة",
        "select": "اختر اللغة",
        "changed": "تم تغيير اللغة",
        "changedMsg": "تم تحديث لغة التطبيق."
      },
      "web": {
        "nav": {
          "tasks": "المهام",
          "grow": "النمو",
          "profile": "الملف الشخصي",
          "admin": "الإدارة",
          "wallet": "المحفظة"
        },
        "session": {
          "expired": "انتهت الجلسة — يرجى تسجيل الدخول مرة أخرى.",
          "timedOut": "انتهت مهلة الطلب",
          "signInTimedOut": "انتهت مهلة تسجيل الدخول. حاول مرة أخرى.",
          "signInFailed": "فشل تسجيل الدخول"
        },
        "task": {
          "howItWorks": "كيف تعمل",
          "backBtn": "← رجوع",
          "openInstagram": "افتح في إنستغرام",
          "verify": "تحقق",
          "verifyIn": "تحقق ({seconds}ث)",
          "verifying": "جارٍ التحقق…",
          "waiting": "في انتظار إجرائك…",
          "baselineHint": "افتح المنشور أولاً — يسجّل الخادم قيمة مرجعية في تلك اللحظة، ويتم قياس التحقق بناءً عليها.",
          "notDetected": "لم يتم رصد الإجراء بعد.",
          "waitMore": "انتظر {seconds}ث",
          "followSteps": [
            "افتح الملف الشخصي في إنستغرام",
            "اضغط متابعة",
            "ارجع واضغط تحقق"
          ],
          "likeSteps": [
            "افتح المنشور في إنستغرام",
            "أعجب بالمنشور",
            "ارجع واضغط تحقق"
          ],
          "commentSteps": [
            "افتح المنشور في إنستغرام",
            "اترك تعليقاً حقيقياً",
            "ارجع واضغط تحقق"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "لم يتم تحميل الأسعار بعد.",
          "enterCount": "أدخل عدد الأشخاص المطلوب.",
          "selectPost": "اختر أحد منشوراتك.",
          "created": "تم إنشاء الحملة — تم إنفاق {cost} عملة",
          "cancelTitle": "إلغاء الحملة؟",
          "cancelConfirm": "إلغاء الحملة",
          "cancelKeep": "الاحتفاظ بها",
          "cancelled": "تم الإلغاء — تم استرداد {refund} عملة",
          "actionOk": "تم {action} الحملة"
        },
        "admin": {
          "followReward": "مكافأة المتابعة",
          "likeReward": "مكافأة الإعجاب",
          "commentReward": "مكافأة التعليق",
          "houseMargin": "هامش المنصة",
          "verifyDelay": "تأخير التحقق (ث)",
          "dailyLimitUser": "الحد اليومي — عادي",
          "dailyLimitPremium": "الحد اليومي — مميز",
          "maxCampaigns": "أقصى عدد حملات",
          "descEarnerReward": "العملات المدفوعة للمنفّذ",
          "descHouseMargin": "تُضاف فوق كل مكافأة لتحديد تكلفة الخانة",
          "descVerifyDelay": "مدة الانتظار بعد فتح المنشور قبل السماح بالتحقق",
          "descDailyUser": "أقصى عدد مهام يومياً للحساب العادي",
          "descDailyPremium": "أقصى عدد مهام يومياً للحساب المميز",
          "descMaxCampaigns": "الحملات المتزامنة لكل مستخدم",
          "findUser": "البحث عن مستخدم",
          "search": "بحث",
          "grant": "منح",
          "promote": "ترقية",
          "ban": "حظر",
          "unban": "رفع الحظر",
          "modeLive": "مباشر",
          "modeDegraded": "وضع مخفّض",
          "settingSaved": "تم حفظ الإعداد"
        },
        "empty": {
          "tasks": "لا توجد مهام متاحة",
          "refresh": "حدّث للتحقق مرة أخرى"
        },
        "misc": {
          "creator": "منشئ محتوى",
          "slotsLeft": "خانة متبقية",
          "you": "أنت"
        },
        "labels": {
          "accountType": "نوع الحساب",
          "instagramId": "معرّف إنستغرام",
          "costPer": "التكلفة للشخص",
          "earnerGets": "يحصل المنفّذ على",
          "yourBalance": "رصيدك",
          "current": "الحالي"
        },
        "tasks": {
          "like_comment": "إعجاب + تعليق",
          "full": "متابعة + إعجاب + تعليق",
          "verified": "موثّق",
          "bestValue": "الأفضل قيمة",
          "notVerified": "أفضل جهد",
          "verifiedHint": "التعليق يثبت بدقة من تفاعل — ويمكن التحقق منه لاحقاً.",
          "notVerifiedHint": "إنستغرام لا يوفّر قائمة بمن تابع أو أعجب، لذا يتم العدّ لا الإثبات."
        }
      }
    },
    "fr": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Ignorer",
        "next": "Suivant",
        "getStarted": "🚀 Commencer — C'est gratuit",
        "slide1": {
          "title": "Développez Instagram",
          "subtitle": "Suivez, aimez et commentez pour gagner des pièces."
        },
        "slide2": {
          "title": "Gagnez des pièces",
          "subtitle": "Complétez des tâches et soyez récompensé instantanément."
        },
        "slide3": {
          "title": "Lancez des campagnes",
          "subtitle": "Dépensez vos pièces pour obtenir de vrais abonnés."
        },
        "slide4": {
          "title": "50 pièces offertes",
          "subtitle": "Inscrivez-vous et recevez 50 pièces gratuites!"
        }
      },
      "common": {
        "loading": "Chargement...",
        "error": "Erreur",
        "success": "Succès",
        "cancel": "Annuler",
        "delete": "Supprimer",
        "save": "Enregistrer",
        "back": "Retour",
        "confirm": "Confirmer",
        "done": "Terminé",
        "ok": "OK",
        "retry": "Réessayer",
        "coins": "pièces"
      },
      "tabs": {
        "home": "Tâches",
        "grow": "Booster",
        "profile": "Profil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Faites grandir votre communauté ensemble",
        "signIn": "Se connecter avec Instagram",
        "disclaimer": "Connectez votre compte Instagram pour commencer",
        "failed": "Échec de connexion"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Suivre",
        "like": "Aimer",
        "comment": "Commenter",
        "createCampaign": "Créer une campagne",
        "myCampaigns": "Mes campagnes",
        "empty": "Aucune tâche disponible\nTirer pour actualiser",
        "slots": "places restantes"
      },
      "postDetail": {
        "howToComplete": "Comment compléter",
        "followSteps": "1. Ouvrez le profil\n2. Appuyez sur Suivre\n3. Revenez et vérifiez",
        "likeSteps": "1. Ouvrez la publication\n2. Appuyez sur le cœur\n3. Revenez et vérifiez",
        "commentSteps": "1. Ouvrez la publication\n2. Laissez un commentaire\n3. Revenez et vérifiez",
        "openInstagram": "Ouvrir dans Instagram",
        "verify": "Vérifier et gagner",
        "verifying": "Vérification...",
        "verified": "Vérifié!",
        "earned": "Vous avez gagné {reward} pièces.",
        "notDetected": "Non détecté",
        "reward": "pièces"
      },
      "createCampaign": {
        "title": "Nouvelle campagne",
        "campaignType": "Type de campagne",
        "getFollowers": "Abonnés",
        "getLikes": "J'aime",
        "getComments": "Commentaires",
        "slots": "Nombre de places",
        "selectPost": "Sélectionner une publication",
        "loadingPosts": "Chargement...",
        "noPosts": "Aucune publication",
        "create": "Créer la campagne",
        "created": "Campagne créée!",
        "spent": "Vous avez dépensé {cost} pièces.",
        "error": "Erreur",
        "noSlots": "Entrez un nombre valide",
        "insufficientCoins": "Pièces insuffisantes",
        "needCoins": "Vous avez besoin de {cost} pièces mais avez {balance}.",
        "coins": "pièces",
        "perSlot": "/place"
      },
      "myCampaigns": {
        "title": "Mes campagnes",
        "followers": "Abonnés",
        "likes": "J'aime",
        "comments": "Commentaires",
        "slots": "Places",
        "done": "Terminé",
        "reward": "Récompense",
        "pause": "Pause",
        "resume": "Reprendre",
        "cancel": "Annuler",
        "paused": "en pause",
        "completed": "terminée",
        "cancelled": "annulée",
        "empty": "Aucune campagne",
        "actionDone": "{action} réussi"
      },
      "profile": {
        "title": "Profil",
        "tasks": "Tâches effectuées",
        "campaigns": "Campagnes",
        "myCampaigns": "Mes campagnes",
        "adminPanel": "Panneau admin",
        "disconnect": "Déconnecter Instagram",
        "signOut": "Se déconnecter",
        "deleteAccount": "Supprimer le compte",
        "deleteConfirm": "Cette action est irréversible.",
        "deleteTitle": "Supprimer le compte",
        "transactions": "Transactions"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "Mode API",
        "settings": "Paramètres",
        "save": "Enregistrer",
        "saved": "Enregistré",
        "users": "Utilisateurs",
        "active": "Actif",
        "today": "Aujourd'hui",
        "revenue": "Revenus",
        "dailyLimitUser": "Limite quotidienne (user)",
        "dailyLimitPremium": "Limite quotidienne (premium)",
        "coinsFollow": "Pièces/Suivi",
        "coinsLike": "Pièces/J'aime",
        "coinsComment": "Pièces/Commentaire",
        "coinsPerSlot": "Pièces/place",
        "completionDelay": "Délai (s)",
        "maxCampaigns": "Max campagnes/user"
      },
      "auth": {
        "signOut": "Se déconnecter",
        "deleteAccount": "Supprimer le compte"
      },
      "language": {
        "title": "Langue",
        "select": "Choisir la langue",
        "changed": "Langue modifiée",
        "changedMsg": "La langue de l'application a été mise à jour."
      },
      "web": {
        "nav": {
          "tasks": "Tâches",
          "grow": "Booster",
          "profile": "Profil",
          "admin": "Admin",
          "wallet": "Portefeuille"
        },
        "session": {
          "expired": "Session expirée — veuillez vous reconnecter.",
          "timedOut": "Délai de la requête dépassé",
          "signInTimedOut": "Connexion expirée. Veuillez réessayer.",
          "signInFailed": "Échec de la connexion"
        },
        "task": {
          "howItWorks": "Comment ça marche",
          "backBtn": "← Retour",
          "openInstagram": "Ouvrir dans Instagram",
          "verify": "Vérifier",
          "verifyIn": "Vérifier ({seconds}s)",
          "verifying": "Vérification…",
          "waiting": "En attente de votre action…",
          "baselineHint": "Ouvrez d'abord la publication — le serveur enregistre une valeur de référence à ce moment-là, et la vérification est mesurée par rapport à celle-ci.",
          "notDetected": "Action pas encore détectée.",
          "waitMore": "Attendez {seconds}s",
          "followSteps": [
            "Ouvrez le profil dans Instagram",
            "Appuyez sur Suivre",
            "Revenez et appuyez sur Vérifier"
          ],
          "likeSteps": [
            "Ouvrez la publication dans Instagram",
            "Aimez la publication",
            "Revenez et appuyez sur Vérifier"
          ],
          "commentSteps": [
            "Ouvrez la publication dans Instagram",
            "Laissez un commentaire authentique",
            "Revenez et appuyez sur Vérifier"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Tarifs pas encore chargés.",
          "enterCount": "Indiquez combien de personnes vous souhaitez.",
          "selectPost": "Sélectionnez une de vos publications.",
          "created": "Campagne créée — {cost} pièces dépensées",
          "cancelTitle": "Annuler la campagne ?",
          "cancelConfirm": "Annuler la campagne",
          "cancelKeep": "La garder",
          "cancelled": "Annulée — {refund} pièces remboursées",
          "actionOk": "Campagne {action}"
        },
        "admin": {
          "followReward": "Récompense abonnement",
          "likeReward": "Récompense j'aime",
          "commentReward": "Récompense commentaire",
          "houseMargin": "Marge de la plateforme",
          "verifyDelay": "Délai de vérification (s)",
          "dailyLimitUser": "Limite quotidienne — standard",
          "dailyLimitPremium": "Limite quotidienne — premium",
          "maxCampaigns": "Campagnes max",
          "descEarnerReward": "Pièces versées à l'exécutant",
          "descHouseMargin": "Ajoutée à chaque récompense pour obtenir le coût par place",
          "descVerifyDelay": "Attente après l'ouverture d'une publication avant d'autoriser la vérification",
          "descDailyUser": "Tâches max par jour, compte standard",
          "descDailyPremium": "Tâches max par jour, compte premium",
          "descMaxCampaigns": "Campagnes simultanées par utilisateur",
          "findUser": "Rechercher un utilisateur",
          "search": "Rechercher",
          "grant": "Attribuer",
          "promote": "Promouvoir",
          "ban": "Bannir",
          "unban": "Débannir",
          "modeLive": "En direct",
          "modeDegraded": "Mode dégradé",
          "settingSaved": "Paramètre enregistré"
        },
        "empty": {
          "tasks": "Aucune tâche disponible",
          "refresh": "Actualisez pour réessayer"
        },
        "misc": {
          "creator": "créateur",
          "slotsLeft": "places restantes",
          "you": "Vous"
        },
        "labels": {
          "accountType": "Type de compte",
          "instagramId": "Identifiant Instagram",
          "costPer": "Coût par personne",
          "earnerGets": "L'exécutant reçoit",
          "yourBalance": "Votre solde",
          "current": "Actuel"
        },
        "tasks": {
          "like_comment": "J'aime + Commentaire",
          "full": "Abonnement + J'aime + Commentaire",
          "verified": "Vérifié",
          "bestValue": "Meilleur rapport",
          "notVerified": "Au mieux",
          "verifiedHint": "Le commentaire prouve exactement qui a interagi — et peut être revérifié.",
          "notVerifiedHint": "Instagram ne fournit aucune liste des abonnés ou des j'aime : c'est compté, pas prouvé."
        }
      }
    },
    "es": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Omitir",
        "next": "Siguiente",
        "getStarted": "🚀 Comenzar — Es gratis",
        "slide1": {
          "title": "Haz crecer Instagram",
          "subtitle": "Sigue, da like y comenta para ganar monedas."
        },
        "slide2": {
          "title": "Gana monedas",
          "subtitle": "Completa tareas de otros usuarios y gana recompensas."
        },
        "slide3": {
          "title": "Lanza campañas",
          "subtitle": "Gasta monedas para conseguir seguidores reales."
        },
        "slide4": {
          "title": "50 monedas de regalo",
          "subtitle": "¡Regístrate y recibe 50 monedas gratis!"
        }
      },
      "common": {
        "loading": "Cargando...",
        "error": "Error",
        "success": "Éxito",
        "cancel": "Cancelar",
        "delete": "Eliminar",
        "save": "Guardar",
        "back": "Atrás",
        "confirm": "Confirmar",
        "done": "Hecho",
        "ok": "OK",
        "retry": "Reintentar",
        "coins": "monedas"
      },
      "tabs": {
        "home": "Tareas",
        "grow": "Crecer",
        "profile": "Perfil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Haz crecer tu comunidad juntos",
        "signIn": "Iniciar sesión con Instagram",
        "disclaimer": "Conecta tu cuenta de Instagram para empezar",
        "failed": "Error al iniciar sesión"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Seguir",
        "like": "Me gusta",
        "comment": "Comentar",
        "createCampaign": "Crear campaña",
        "myCampaigns": "Mis campañas",
        "empty": "No hay tareas disponibles\nDesliza para actualizar",
        "slots": "plazas restantes"
      },
      "postDetail": {
        "howToComplete": "Cómo completar",
        "followSteps": "1. Abre el perfil\n2. Toca Seguir\n3. Regresa y verifica",
        "likeSteps": "1. Abre la publicación\n2. Toca el corazón\n3. Regresa y verifica",
        "commentSteps": "1. Abre la publicación\n2. Deja un comentario\n3. Regresa y verifica",
        "openInstagram": "Abrir en Instagram",
        "verify": "Verificar y ganar",
        "verifying": "Verificando...",
        "verified": "¡Verificado!",
        "earned": "Ganaste {reward} monedas.",
        "notDetected": "No detectado",
        "reward": "monedas"
      },
      "createCampaign": {
        "title": "Nueva campaña",
        "campaignType": "Tipo de campaña",
        "getFollowers": "Conseguir seguidores",
        "getLikes": "Conseguir likes",
        "getComments": "Conseguir comentarios",
        "slots": "Número de plazas",
        "selectPost": "Seleccionar publicación",
        "loadingPosts": "Cargando...",
        "noPosts": "Sin publicaciones",
        "create": "Crear campaña",
        "created": "¡Campaña creada!",
        "spent": "Gastaste {cost} monedas.",
        "error": "Error",
        "noSlots": "Ingresa un número válido",
        "insufficientCoins": "Monedas insuficientes",
        "needCoins": "Necesitas {cost} pero tienes {balance}.",
        "coins": "monedas",
        "perSlot": "/plaza"
      },
      "myCampaigns": {
        "title": "Mis campañas",
        "followers": "Seguidores",
        "likes": "Likes",
        "comments": "Comentarios",
        "slots": "Plazas",
        "done": "Hecho",
        "reward": "Recompensa",
        "pause": "Pausar",
        "resume": "Reanudar",
        "cancel": "Cancelar",
        "paused": "pausada",
        "completed": "completada",
        "cancelled": "cancelada",
        "empty": "Sin campañas aún",
        "actionDone": "{action} exitoso"
      },
      "profile": {
        "title": "Perfil",
        "tasks": "Tareas completadas",
        "campaigns": "Campañas",
        "myCampaigns": "Mis campañas",
        "adminPanel": "Panel admin",
        "disconnect": "Desconectar Instagram",
        "signOut": "Cerrar sesión",
        "deleteAccount": "Eliminar cuenta",
        "deleteConfirm": "Esta acción no se puede deshacer.",
        "deleteTitle": "Eliminar cuenta",
        "transactions": "Transacciones"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "Modo API",
        "settings": "Configuración",
        "save": "Guardar",
        "saved": "Guardado",
        "users": "Usuarios",
        "active": "Activo",
        "today": "Hoy",
        "revenue": "Ingresos",
        "dailyLimitUser": "Límite diario (user)",
        "dailyLimitPremium": "Límite diario (premium)",
        "coinsFollow": "Monedas/Seguir",
        "coinsLike": "Monedas/Like",
        "coinsComment": "Monedas/Comentario",
        "coinsPerSlot": "Monedas/plaza",
        "completionDelay": "Retraso (s)",
        "maxCampaigns": "Máx campañas/user"
      },
      "auth": {
        "signOut": "Cerrar sesión",
        "deleteAccount": "Eliminar cuenta"
      },
      "language": {
        "title": "Idioma",
        "select": "Seleccionar idioma",
        "changed": "Idioma cambiado",
        "changedMsg": "El idioma de la app ha sido actualizado."
      },
      "web": {
        "nav": {
          "tasks": "Tareas",
          "grow": "Crecer",
          "profile": "Perfil",
          "admin": "Admin",
          "wallet": "Cartera"
        },
        "session": {
          "expired": "Sesión caducada — inicia sesión de nuevo.",
          "timedOut": "Se agotó el tiempo de la solicitud",
          "signInTimedOut": "Se agotó el tiempo de inicio de sesión. Inténtalo de nuevo.",
          "signInFailed": "Error al iniciar sesión"
        },
        "task": {
          "howItWorks": "Cómo funciona",
          "backBtn": "← Atrás",
          "openInstagram": "Abrir en Instagram",
          "verify": "Verificar",
          "verifyIn": "Verificar ({seconds}s)",
          "verifying": "Verificando…",
          "waiting": "Esperando tu acción…",
          "baselineHint": "Abre primero la publicación — el servidor registra un valor de referencia en ese momento y la verificación se mide con respecto a él.",
          "notDetected": "Acción aún no detectada.",
          "waitMore": "Espera {seconds}s",
          "followSteps": [
            "Abre el perfil en Instagram",
            "Pulsa Seguir",
            "Vuelve y pulsa Verificar"
          ],
          "likeSteps": [
            "Abre la publicación en Instagram",
            "Dale me gusta",
            "Vuelve y pulsa Verificar"
          ],
          "commentSteps": [
            "Abre la publicación en Instagram",
            "Deja un comentario auténtico",
            "Vuelve y pulsa Verificar"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Precios aún no cargados.",
          "enterCount": "Indica cuántas personas quieres.",
          "selectPost": "Selecciona una de tus publicaciones.",
          "created": "Campaña creada — {cost} monedas gastadas",
          "cancelTitle": "¿Cancelar campaña?",
          "cancelConfirm": "Cancelar campaña",
          "cancelKeep": "Mantenerla",
          "cancelled": "Cancelada — {refund} monedas reembolsadas",
          "actionOk": "Campaña {action}"
        },
        "admin": {
          "followReward": "Recompensa por seguir",
          "likeReward": "Recompensa por me gusta",
          "commentReward": "Recompensa por comentario",
          "houseMargin": "Margen de la plataforma",
          "verifyDelay": "Retraso de verificación (s)",
          "dailyLimitUser": "Límite diario — estándar",
          "dailyLimitPremium": "Límite diario — premium",
          "maxCampaigns": "Campañas máx.",
          "descEarnerReward": "Monedas pagadas a quien completa",
          "descHouseMargin": "Se añade a cada recompensa para obtener el coste por plaza",
          "descVerifyDelay": "Espera tras abrir una publicación antes de permitir la verificación",
          "descDailyUser": "Tareas máx. por día, cuenta estándar",
          "descDailyPremium": "Tareas máx. por día, cuenta premium",
          "descMaxCampaigns": "Campañas simultáneas por usuario",
          "findUser": "Buscar usuario",
          "search": "Buscar",
          "grant": "Conceder",
          "promote": "Promover",
          "ban": "Bloquear",
          "unban": "Desbloquear",
          "modeLive": "En vivo",
          "modeDegraded": "Modo degradado",
          "settingSaved": "Ajuste guardado"
        },
        "empty": {
          "tasks": "No hay tareas disponibles",
          "refresh": "Actualiza para comprobar de nuevo"
        },
        "misc": {
          "creator": "creador",
          "slotsLeft": "plazas restantes",
          "you": "Tú"
        },
        "labels": {
          "accountType": "Tipo de cuenta",
          "instagramId": "ID de Instagram",
          "costPer": "Coste por persona",
          "earnerGets": "Quien completa recibe",
          "yourBalance": "Tu saldo",
          "current": "Actual"
        },
        "tasks": {
          "like_comment": "Me gusta + Comentario",
          "full": "Seguir + Me gusta + Comentario",
          "verified": "Verificado",
          "bestValue": "Mejor valor",
          "notVerified": "Mejor esfuerzo",
          "verifiedHint": "El comentario prueba exactamente quién interactuó — y puede reverificarse.",
          "notVerifiedHint": "Instagram no da una lista de quién siguió o dio me gusta: se cuenta, no se prueba."
        }
      }
    },
    "pt": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Pular",
        "next": "Próximo",
        "getStarted": "🚀 Começar — É grátis",
        "slide1": {
          "title": "Cresça no Instagram",
          "subtitle": "Siga, curta e comente para ganhar moedas."
        },
        "slide2": {
          "title": "Ganhe moedas",
          "subtitle": "Complete tarefas e receba recompensas instantâneas."
        },
        "slide3": {
          "title": "Lance campanhas",
          "subtitle": "Gaste moedas para conseguir seguidores reais."
        },
        "slide4": {
          "title": "50 moedas de presente",
          "subtitle": "Cadastre-se e receba 50 moedas grátis!"
        }
      },
      "common": {
        "loading": "Carregando...",
        "error": "Erro",
        "success": "Sucesso",
        "cancel": "Cancelar",
        "delete": "Excluir",
        "save": "Salvar",
        "back": "Voltar",
        "confirm": "Confirmar",
        "done": "Feito",
        "ok": "OK",
        "retry": "Tentar novamente",
        "coins": "moedas"
      },
      "tabs": {
        "home": "Tarefas",
        "grow": "Crescer",
        "profile": "Perfil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Cresça sua comunidade juntos",
        "signIn": "Entrar com Instagram",
        "disclaimer": "Conecte sua conta do Instagram para começar",
        "failed": "Falha no login"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Seguir",
        "like": "Curtir",
        "comment": "Comentar",
        "createCampaign": "Criar campanha",
        "myCampaigns": "Minhas campanhas",
        "empty": "Nenhuma tarefa disponível\nPuxe para atualizar",
        "slots": "vagas restantes"
      },
      "postDetail": {
        "howToComplete": "Como completar",
        "followSteps": "1. Abra o perfil\n2. Toque em Seguir\n3. Volte e verifique",
        "likeSteps": "1. Abra a publicação\n2. Toque no coração\n3. Volte e verifique",
        "commentSteps": "1. Abra a publicação\n2. Deixe um comentário\n3. Volte e verifique",
        "openInstagram": "Abrir no Instagram",
        "verify": "Verificar e ganhar",
        "verifying": "Verificando...",
        "verified": "Verificado!",
        "earned": "Você ganhou {reward} moedas.",
        "notDetected": "Não detectado",
        "reward": "moedas"
      },
      "createCampaign": {
        "title": "Nova campanha",
        "campaignType": "Tipo de campanha",
        "getFollowers": "Conseguir seguidores",
        "getLikes": "Conseguir curtidas",
        "getComments": "Conseguir comentários",
        "slots": "Número de vagas",
        "selectPost": "Selecionar publicação",
        "loadingPosts": "Carregando...",
        "noPosts": "Nenhuma publicação",
        "create": "Criar campanha",
        "created": "Campanha criada!",
        "spent": "Você gastou {cost} moedas.",
        "error": "Erro",
        "noSlots": "Digite um número válido",
        "insufficientCoins": "Moedas insuficientes",
        "needCoins": "Você precisa de {cost} mas tem {balance}.",
        "coins": "moedas",
        "perSlot": "/vaga"
      },
      "myCampaigns": {
        "title": "Minhas campanhas",
        "followers": "Seguidores",
        "likes": "Curtidas",
        "comments": "Comentários",
        "slots": "Vagas",
        "done": "Feito",
        "reward": "Recompensa",
        "pause": "Pausar",
        "resume": "Retomar",
        "cancel": "Cancelar",
        "paused": "pausada",
        "completed": "concluída",
        "cancelled": "cancelada",
        "empty": "Nenhuma campanha ainda",
        "actionDone": "{action} realizado"
      },
      "profile": {
        "title": "Perfil",
        "tasks": "Tarefas feitas",
        "campaigns": "Campanhas",
        "myCampaigns": "Minhas campanhas",
        "adminPanel": "Painel admin",
        "disconnect": "Desconectar Instagram",
        "signOut": "Sair",
        "deleteAccount": "Excluir conta",
        "deleteConfirm": "Isso não pode ser desfeito.",
        "deleteTitle": "Excluir conta",
        "transactions": "Transações"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "Modo API",
        "settings": "Configurações",
        "save": "Salvar",
        "saved": "Salvo",
        "users": "Usuários",
        "active": "Ativo",
        "today": "Hoje",
        "revenue": "Receita",
        "dailyLimitUser": "Limite diário (user)",
        "dailyLimitPremium": "Limite diário (premium)",
        "coinsFollow": "Moedas/Seguir",
        "coinsLike": "Moedas/Curtida",
        "coinsComment": "Moedas/Comentário",
        "coinsPerSlot": "Moedas/vaga",
        "completionDelay": "Atraso (s)",
        "maxCampaigns": "Máx campanhas/user"
      },
      "auth": {
        "signOut": "Sair",
        "deleteAccount": "Excluir conta"
      },
      "language": {
        "title": "Idioma",
        "select": "Selecionar idioma",
        "changed": "Idioma alterado",
        "changedMsg": "O idioma do aplicativo foi atualizado."
      },
      "web": {
        "nav": {
          "tasks": "Tarefas",
          "grow": "Crescer",
          "profile": "Perfil",
          "admin": "Admin",
          "wallet": "Carteira"
        },
        "session": {
          "expired": "Sessão expirada — entre novamente.",
          "timedOut": "Tempo da solicitação esgotado",
          "signInTimedOut": "Tempo de login esgotado. Tente novamente.",
          "signInFailed": "Falha no login"
        },
        "task": {
          "howItWorks": "Como funciona",
          "backBtn": "← Voltar",
          "openInstagram": "Abrir no Instagram",
          "verify": "Verificar",
          "verifyIn": "Verificar ({seconds}s)",
          "verifying": "Verificando…",
          "waiting": "Aguardando sua ação…",
          "baselineHint": "Abra a publicação primeiro — o servidor registra um valor de referência nesse momento, e a verificação é medida em relação a ele.",
          "notDetected": "Ação ainda não detectada.",
          "waitMore": "Aguarde {seconds}s",
          "followSteps": [
            "Abra o perfil no Instagram",
            "Toque em Seguir",
            "Volte e toque em Verificar"
          ],
          "likeSteps": [
            "Abra a publicação no Instagram",
            "Curta a publicação",
            "Volte e toque em Verificar"
          ],
          "commentSteps": [
            "Abra a publicação no Instagram",
            "Deixe um comentário genuíno",
            "Volte e toque em Verificar"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Preços ainda não carregados.",
          "enterCount": "Informe quantas pessoas você quer.",
          "selectPost": "Selecione uma das suas publicações.",
          "created": "Campanha criada — {cost} moedas gastas",
          "cancelTitle": "Cancelar campanha?",
          "cancelConfirm": "Cancelar campanha",
          "cancelKeep": "Manter",
          "cancelled": "Cancelada — {refund} moedas reembolsadas",
          "actionOk": "Campanha {action}"
        },
        "admin": {
          "followReward": "Recompensa por seguir",
          "likeReward": "Recompensa por curtida",
          "commentReward": "Recompensa por comentário",
          "houseMargin": "Margem da plataforma",
          "verifyDelay": "Atraso de verificação (s)",
          "dailyLimitUser": "Limite diário — padrão",
          "dailyLimitPremium": "Limite diário — premium",
          "maxCampaigns": "Máx. de campanhas",
          "descEarnerReward": "Moedas pagas a quem executa",
          "descHouseMargin": "Somada a cada recompensa para obter o custo por vaga",
          "descVerifyDelay": "Espera após abrir uma publicação antes de permitir a verificação",
          "descDailyUser": "Máx. de tarefas por dia, conta padrão",
          "descDailyPremium": "Máx. de tarefas por dia, conta premium",
          "descMaxCampaigns": "Campanhas simultâneas por usuário",
          "findUser": "Buscar usuário",
          "search": "Buscar",
          "grant": "Conceder",
          "promote": "Promover",
          "ban": "Banir",
          "unban": "Desbanir",
          "modeLive": "Ao vivo",
          "modeDegraded": "Modo degradado",
          "settingSaved": "Configuração salva"
        },
        "empty": {
          "tasks": "Nenhuma tarefa disponível",
          "refresh": "Atualize para verificar novamente"
        },
        "misc": {
          "creator": "criador",
          "slotsLeft": "vagas restantes",
          "you": "Você"
        },
        "labels": {
          "accountType": "Tipo de conta",
          "instagramId": "ID do Instagram",
          "costPer": "Custo por pessoa",
          "earnerGets": "Quem executa recebe",
          "yourBalance": "Seu saldo",
          "current": "Atual"
        },
        "tasks": {
          "like_comment": "Curtida + Comentário",
          "full": "Seguir + Curtida + Comentário",
          "verified": "Verificado",
          "bestValue": "Melhor custo",
          "notVerified": "Melhor esforço",
          "verifiedHint": "O comentário prova exatamente quem interagiu — e pode ser reverificado.",
          "notVerifiedHint": "O Instagram não fornece lista de quem seguiu ou curtiu: é contado, não provado."
        }
      }
    },
    "tr": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Atla",
        "next": "İleri",
        "getStarted": "🚀 Başla — Ücretsiz",
        "slide1": {
          "title": "Instagram'ı Büyüt",
          "subtitle": "Takip et, beğen ve yorum yap, jeton kazan."
        },
        "slide2": {
          "title": "Jeton Kazan",
          "subtitle": "Görevleri tamamla ve anında ödüllerini al."
        },
        "slide3": {
          "title": "Kampanya Başlat",
          "subtitle": "Gerçek takipçiler ve beğeniler için jeton harca."
        },
        "slide4": {
          "title": "50 Jeton Hediye",
          "subtitle": "Şimdi kayıt ol ve 50 ücretsiz jeton kazan!"
        }
      },
      "common": {
        "loading": "Yükleniyor...",
        "error": "Hata",
        "success": "Başarı",
        "cancel": "İptal",
        "delete": "Sil",
        "save": "Kaydet",
        "back": "Geri",
        "confirm": "Onayla",
        "done": "Tamam",
        "ok": "Tamam",
        "retry": "Tekrar Dene",
        "coins": "jeton"
      },
      "tabs": {
        "home": "Görevler",
        "grow": "Büyüt",
        "profile": "Profil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Topluluğunu birlikte büyüt",
        "signIn": "Instagram ile Giriş Yap",
        "disclaimer": "Kazanmak ve büyümek için Instagram hesabını bağla",
        "failed": "Giriş Başarısız"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Takip Et",
        "like": "Beğen",
        "comment": "Yorum Yap",
        "createCampaign": "Kampanya Oluştur",
        "myCampaigns": "Kampanyalarım",
        "empty": "Görev yok\nYenilemek için çek",
        "slots": "yer kaldı"
      },
      "postDetail": {
        "howToComplete": "Nasıl Tamamlanır",
        "followSteps": "1. Profili aç\n2. Takip Et'e dokun\n3. Geri dön ve doğrula",
        "likeSteps": "1. Gönderiyi aç\n2. Kalbe dokun\n3. Geri dön ve doğrula",
        "commentSteps": "1. Gönderiyi aç\n2. Yorum bırak\n3. Geri dön ve doğrula",
        "openInstagram": "Instagram'da Aç",
        "verify": "Doğrula ve Kazan",
        "verifying": "Doğrulanıyor...",
        "verified": "Doğrulandı!",
        "earned": "{reward} jeton kazandın.",
        "notDetected": "Tespit Edilmedi",
        "reward": "jeton"
      },
      "createCampaign": {
        "title": "Yeni Kampanya",
        "campaignType": "Kampanya Türü",
        "getFollowers": "Takipçi Al",
        "getLikes": "Beğeni Al",
        "getComments": "Yorum Al",
        "slots": "Yer Sayısı",
        "selectPost": "Gönderi Seç",
        "loadingPosts": "Yükleniyor...",
        "noPosts": "Gönderi yok",
        "create": "Kampanya Oluştur",
        "created": "Kampanya Oluşturuldu!",
        "spent": "{cost} jeton harcadın.",
        "error": "Hata",
        "noSlots": "Geçerli bir sayı girin",
        "insufficientCoins": "Yetersiz Jeton",
        "needCoins": "{cost} jetona ihtiyacın var, {balance} jetonun var.",
        "coins": "jeton",
        "perSlot": "/yer"
      },
      "myCampaigns": {
        "title": "Kampanyalarım",
        "followers": "Takipçiler",
        "likes": "Beğeniler",
        "comments": "Yorumlar",
        "slots": "Yerler",
        "done": "Tamam",
        "reward": "Ödül",
        "pause": "Duraklat",
        "resume": "Devam Et",
        "cancel": "İptal",
        "paused": "duraklatıldı",
        "completed": "tamamlandı",
        "cancelled": "iptal edildi",
        "empty": "Henüz kampanya yok",
        "actionDone": "{action} başarılı"
      },
      "profile": {
        "title": "Profil",
        "tasks": "Tamamlanan Görevler",
        "campaigns": "Kampanyalar",
        "myCampaigns": "Kampanyalarım",
        "adminPanel": "Yönetici Paneli",
        "disconnect": "Instagram Bağlantısını Kes",
        "signOut": "Çıkış Yap",
        "deleteAccount": "Hesabı Sil",
        "deleteConfirm": "Bu işlem geri alınamaz.",
        "deleteTitle": "Hesabı Sil",
        "transactions": "İşlemler"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "API Modu",
        "settings": "Ayarlar",
        "save": "Kaydet",
        "saved": "Kaydedildi",
        "users": "Kullanıcılar",
        "active": "Aktif",
        "today": "Bugün",
        "revenue": "Gelir",
        "dailyLimitUser": "Günlük Limit (user)",
        "dailyLimitPremium": "Günlük Limit (premium)",
        "coinsFollow": "Jeton/Takip",
        "coinsLike": "Jeton/Beğeni",
        "coinsComment": "Jeton/Yorum",
        "coinsPerSlot": "Jeton/yer",
        "completionDelay": "Gecikme (s)",
        "maxCampaigns": "Maks kampanya/user"
      },
      "auth": {
        "signOut": "Çıkış Yap",
        "deleteAccount": "Hesabı Sil"
      },
      "language": {
        "title": "Dil",
        "select": "Dil Seç",
        "changed": "Dil Değiştirildi",
        "changedMsg": "Uygulama dili güncellendi."
      },
      "web": {
        "nav": {
          "tasks": "Görevler",
          "grow": "Büyüt",
          "profile": "Profil",
          "admin": "Yönetim",
          "wallet": "Cüzdan"
        },
        "session": {
          "expired": "Oturum sona erdi — lütfen tekrar giriş yapın.",
          "timedOut": "İstek zaman aşımına uğradı",
          "signInTimedOut": "Giriş zaman aşımına uğradı. Lütfen tekrar deneyin.",
          "signInFailed": "Giriş başarısız"
        },
        "task": {
          "howItWorks": "Nasıl çalışır",
          "backBtn": "← Geri",
          "openInstagram": "Instagram'da aç",
          "verify": "Doğrula",
          "verifyIn": "Doğrula ({seconds}sn)",
          "verifying": "Doğrulanıyor…",
          "waiting": "İşleminiz bekleniyor…",
          "baselineHint": "Önce gönderiyi açın — sunucu o anda bir başlangıç değeri kaydeder ve doğrulama buna göre ölçülür.",
          "notDetected": "İşlem henüz algılanmadı.",
          "waitMore": "{seconds}sn bekleyin",
          "followSteps": [
            "Profili Instagram'da açın",
            "Takip Et'e dokunun",
            "Geri dönüp Doğrula'ya dokunun"
          ],
          "likeSteps": [
            "Gönderiyi Instagram'da açın",
            "Gönderiyi beğenin",
            "Geri dönüp Doğrula'ya dokunun"
          ],
          "commentSteps": [
            "Gönderiyi Instagram'da açın",
            "Gerçek bir yorum bırakın",
            "Geri dönüp Doğrula'ya dokunun"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Fiyatlandırma henüz yüklenmedi.",
          "enterCount": "Kaç kişi istediğinizi girin.",
          "selectPost": "Gönderilerinizden birini seçin.",
          "created": "Kampanya oluşturuldu — {cost} jeton harcandı",
          "cancelTitle": "Kampanya iptal edilsin mi?",
          "cancelConfirm": "Kampanyayı iptal et",
          "cancelKeep": "Devam etsin",
          "cancelled": "İptal edildi — {refund} jeton iade edildi",
          "actionOk": "Kampanya {action}"
        },
        "admin": {
          "followReward": "Takip ödülü",
          "likeReward": "Beğeni ödülü",
          "commentReward": "Yorum ödülü",
          "houseMargin": "Platform payı",
          "verifyDelay": "Doğrulama gecikmesi (sn)",
          "dailyLimitUser": "Günlük limit — standart",
          "dailyLimitPremium": "Günlük limit — premium",
          "maxCampaigns": "Maks. kampanya",
          "descEarnerReward": "Görevi yapana ödenen jetonlar",
          "descHouseMargin": "Kontenjan maliyetini bulmak için her ödülün üzerine eklenir",
          "descVerifyDelay": "Gönderi açıldıktan sonra doğrulamaya izin verilene kadar bekleme",
          "descDailyUser": "Standart hesap için günlük maks. görev",
          "descDailyPremium": "Premium hesap için günlük maks. görev",
          "descMaxCampaigns": "Kullanıcı başına eşzamanlı kampanya",
          "findUser": "Kullanıcı bul",
          "search": "Ara",
          "grant": "Ver",
          "promote": "Yükselt",
          "ban": "Yasakla",
          "unban": "Yasağı kaldır",
          "modeLive": "Canlı",
          "modeDegraded": "Düşük mod",
          "settingSaved": "Ayar kaydedildi"
        },
        "empty": {
          "tasks": "Kullanılabilir görev yok",
          "refresh": "Tekrar kontrol etmek için yenileyin"
        },
        "misc": {
          "creator": "içerik üreticisi",
          "slotsLeft": "kontenjan kaldı",
          "you": "Siz"
        },
        "labels": {
          "accountType": "Hesap türü",
          "instagramId": "Instagram kimliği",
          "costPer": "Kişi başı maliyet",
          "earnerGets": "Görevi yapan alır",
          "yourBalance": "Bakiyeniz",
          "current": "Mevcut"
        },
        "tasks": {
          "like_comment": "Beğeni + Yorum",
          "full": "Takip + Beğeni + Yorum",
          "verified": "Doğrulanmış",
          "bestValue": "En iyi değer",
          "notVerified": "Tahmini",
          "verifiedHint": "Yorum kimin etkileşime girdiğini kesin kanıtlar — sonradan da denetlenebilir.",
          "notVerifiedHint": "Instagram kimin takip ettiğini veya beğendiğini listelemez; sayılır, kanıtlanmaz."
        }
      }
    },
    "id": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Lewati",
        "next": "Berikutnya",
        "getStarted": "🚀 Mulai — Gratis",
        "slide1": {
          "title": "Kembangkan Instagram",
          "subtitle": "Ikuti, sukai, dan komentari untuk mendapatkan koin."
        },
        "slide2": {
          "title": "Dapatkan Koin",
          "subtitle": "Selesaikan tugas dan dapatkan hadiah seketika."
        },
        "slide3": {
          "title": "Luncurkan Kampanye",
          "subtitle": "Gunakan koin untuk mendapatkan pengikut nyata."
        },
        "slide4": {
          "title": "50 Koin Gratis",
          "subtitle": "Daftar sekarang dan dapatkan 50 koin gratis!"
        }
      },
      "common": {
        "loading": "Memuat...",
        "error": "Kesalahan",
        "success": "Berhasil",
        "cancel": "Batal",
        "delete": "Hapus",
        "save": "Simpan",
        "back": "Kembali",
        "confirm": "Konfirmasi",
        "done": "Selesai",
        "ok": "OK",
        "retry": "Coba Lagi",
        "coins": "koin"
      },
      "tabs": {
        "home": "Tugas",
        "grow": "Tumbuh",
        "profile": "Profil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Kembangkan komunitas bersama",
        "signIn": "Masuk dengan Instagram",
        "disclaimer": "Hubungkan akun Instagram untuk mulai mendapatkan koin",
        "failed": "Login Gagal"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Ikuti",
        "like": "Suka",
        "comment": "Komentar",
        "createCampaign": "Buat Kampanye",
        "myCampaigns": "Kampanye Saya",
        "empty": "Tidak ada tugas\nTarik untuk muat ulang",
        "slots": "slot tersisa"
      },
      "postDetail": {
        "howToComplete": "Cara Menyelesaikan",
        "followSteps": "1. Buka profil\n2. Ketuk Ikuti\n3. Kembali dan verifikasi",
        "likeSteps": "1. Buka postingan\n2. Ketuk hati\n3. Kembali dan verifikasi",
        "commentSteps": "1. Buka postingan\n2. Tinggalkan komentar\n3. Kembali dan verifikasi",
        "openInstagram": "Buka di Instagram",
        "verify": "Verifikasi & Dapatkan",
        "verifying": "Memverifikasi...",
        "verified": "Terverifikasi!",
        "earned": "Anda mendapat {reward} koin.",
        "notDetected": "Tidak Terdeteksi",
        "reward": "koin"
      },
      "createCampaign": {
        "title": "Kampanye Baru",
        "campaignType": "Jenis Kampanye",
        "getFollowers": "Dapatkan Pengikut",
        "getLikes": "Dapatkan Suka",
        "getComments": "Dapatkan Komentar",
        "slots": "Jumlah Slot",
        "selectPost": "Pilih Postingan",
        "loadingPosts": "Memuat...",
        "noPosts": "Tidak ada postingan",
        "create": "Buat Kampanye",
        "created": "Kampanye Dibuat!",
        "spent": "Anda menghabiskan {cost} koin.",
        "error": "Kesalahan",
        "noSlots": "Masukkan jumlah yang valid",
        "insufficientCoins": "Koin Tidak Cukup",
        "needCoins": "Anda perlu {cost} koin, memiliki {balance}.",
        "coins": "koin",
        "perSlot": "/slot"
      },
      "myCampaigns": {
        "title": "Kampanye Saya",
        "followers": "Pengikut",
        "likes": "Suka",
        "comments": "Komentar",
        "slots": "Slot",
        "done": "Selesai",
        "reward": "Hadiah",
        "pause": "Jeda",
        "resume": "Lanjutkan",
        "cancel": "Batal",
        "paused": "dijeda",
        "completed": "selesai",
        "cancelled": "dibatalkan",
        "empty": "Belum ada kampanye",
        "actionDone": "{action} berhasil"
      },
      "profile": {
        "title": "Profil",
        "tasks": "Tugas Selesai",
        "campaigns": "Kampanye",
        "myCampaigns": "Kampanye Saya",
        "adminPanel": "Panel Admin",
        "disconnect": "Putuskan Instagram",
        "signOut": "Keluar",
        "deleteAccount": "Hapus Akun",
        "deleteConfirm": "Ini tidak bisa dibatalkan.",
        "deleteTitle": "Hapus Akun",
        "transactions": "Transaksi"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "Mode API",
        "settings": "Pengaturan",
        "save": "Simpan",
        "saved": "Disimpan",
        "users": "Pengguna",
        "active": "Aktif",
        "today": "Hari ini",
        "revenue": "Pendapatan",
        "dailyLimitUser": "Batas Harian (user)",
        "dailyLimitPremium": "Batas Harian (premium)",
        "coinsFollow": "Koin/Ikut",
        "coinsLike": "Koin/Suka",
        "coinsComment": "Koin/Komentar",
        "coinsPerSlot": "Koin/slot",
        "completionDelay": "Penundaan (s)",
        "maxCampaigns": "Maks kampanye/user"
      },
      "auth": {
        "signOut": "Keluar",
        "deleteAccount": "Hapus Akun"
      },
      "language": {
        "title": "Bahasa",
        "select": "Pilih Bahasa",
        "changed": "Bahasa Diubah",
        "changedMsg": "Bahasa aplikasi telah diperbarui."
      },
      "web": {
        "nav": {
          "tasks": "Tugas",
          "grow": "Kembangkan",
          "profile": "Profil",
          "admin": "Admin",
          "wallet": "Dompet"
        },
        "session": {
          "expired": "Sesi berakhir — silakan masuk lagi.",
          "timedOut": "Permintaan melebihi batas waktu",
          "signInTimedOut": "Waktu masuk habis. Silakan coba lagi.",
          "signInFailed": "Gagal masuk"
        },
        "task": {
          "howItWorks": "Cara kerjanya",
          "backBtn": "← Kembali",
          "openInstagram": "Buka di Instagram",
          "verify": "Verifikasi",
          "verifyIn": "Verifikasi ({seconds}d)",
          "verifying": "Memverifikasi…",
          "waiting": "Menunggu tindakan Anda…",
          "baselineHint": "Buka postingan terlebih dahulu — server mencatat nilai dasar pada saat itu, dan verifikasi diukur terhadapnya.",
          "notDetected": "Tindakan belum terdeteksi.",
          "waitMore": "Tunggu {seconds}d",
          "followSteps": [
            "Buka profil di Instagram",
            "Ketuk Ikuti",
            "Kembali dan ketuk Verifikasi"
          ],
          "likeSteps": [
            "Buka postingan di Instagram",
            "Sukai postingan",
            "Kembali dan ketuk Verifikasi"
          ],
          "commentSteps": [
            "Buka postingan di Instagram",
            "Tinggalkan komentar yang tulus",
            "Kembali dan ketuk Verifikasi"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Harga belum dimuat.",
          "enterCount": "Masukkan berapa orang yang Anda inginkan.",
          "selectPost": "Pilih salah satu postingan Anda.",
          "created": "Kampanye dibuat — {cost} koin terpakai",
          "cancelTitle": "Batalkan kampanye?",
          "cancelConfirm": "Batalkan kampanye",
          "cancelKeep": "Pertahankan",
          "cancelled": "Dibatalkan — {refund} koin dikembalikan",
          "actionOk": "Kampanye {action}"
        },
        "admin": {
          "followReward": "Imbalan ikuti",
          "likeReward": "Imbalan suka",
          "commentReward": "Imbalan komentar",
          "houseMargin": "Margin platform",
          "verifyDelay": "Jeda verifikasi (d)",
          "dailyLimitUser": "Batas harian — standar",
          "dailyLimitPremium": "Batas harian — premium",
          "maxCampaigns": "Maks. kampanye",
          "descEarnerReward": "Koin yang dibayarkan kepada pelaksana",
          "descHouseMargin": "Ditambahkan ke setiap imbalan untuk mendapatkan biaya per slot",
          "descVerifyDelay": "Waktu tunggu setelah membuka postingan sebelum verifikasi diizinkan",
          "descDailyUser": "Maks. tugas per hari, akun standar",
          "descDailyPremium": "Maks. tugas per hari, akun premium",
          "descMaxCampaigns": "Kampanye bersamaan per pengguna",
          "findUser": "Cari pengguna",
          "search": "Cari",
          "grant": "Berikan",
          "promote": "Naikkan",
          "ban": "Blokir",
          "unban": "Buka blokir",
          "modeLive": "Langsung",
          "modeDegraded": "Mode terbatas",
          "settingSaved": "Pengaturan disimpan"
        },
        "empty": {
          "tasks": "Tidak ada tugas tersedia",
          "refresh": "Segarkan untuk memeriksa lagi"
        },
        "misc": {
          "creator": "kreator",
          "slotsLeft": "slot tersisa",
          "you": "Anda"
        },
        "labels": {
          "accountType": "Jenis akun",
          "instagramId": "ID Instagram",
          "costPer": "Biaya per orang",
          "earnerGets": "Pelaksana menerima",
          "yourBalance": "Saldo Anda",
          "current": "Saat ini"
        },
        "tasks": {
          "like_comment": "Suka + Komentar",
          "full": "Ikuti + Suka + Komentar",
          "verified": "Terverifikasi",
          "bestValue": "Nilai terbaik",
          "notVerified": "Upaya terbaik",
          "verifiedHint": "Komentar membuktikan siapa yang terlibat — dan bisa diperiksa ulang.",
          "notVerifiedHint": "Instagram tidak memberi daftar siapa yang mengikuti atau menyukai: dihitung, bukan dibuktikan."
        }
      }
    },
    "hi": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "छोड़ें",
        "next": "आगे",
        "getStarted": "🚀 शुरू करें — मुफ़्त",
        "slide1": {
          "title": "Instagram बढ़ाएं",
          "subtitle": "फॉलो करें, लाइक करें, कमेंट करें और कॉइन कमाएं।"
        },
        "slide2": {
          "title": "कॉइन कमाएं",
          "subtitle": "टास्क पूरे करें और तुरंत रिवॉर्ड पाएं।"
        },
        "slide3": {
          "title": "कैंपेन शुरू करें",
          "subtitle": "असली फॉलोअर्स पाने के लिए कॉइन खर्च करें।"
        },
        "slide4": {
          "title": "50 कॉइन मुफ़्त",
          "subtitle": "अभी साइन अप करें और 50 मुफ़्त कॉइन पाएं!"
        }
      },
      "common": {
        "loading": "लोड हो रहा है...",
        "error": "त्रुटि",
        "success": "सफलता",
        "cancel": "रद्द करें",
        "delete": "हटाएं",
        "save": "सहेजें",
        "back": "वापस",
        "confirm": "पुष्टि करें",
        "done": "हो गया",
        "ok": "ठीक है",
        "retry": "फिर कोशिश करें",
        "coins": "कॉइन"
      },
      "tabs": {
        "home": "टास्क",
        "grow": "बढ़ाएं",
        "profile": "प्रोफ़ाइल",
        "admin": "एडमिन"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "मिलकर अपना समुदाय बढ़ाएं",
        "signIn": "Instagram से साइन इन करें",
        "disclaimer": "कमाई शुरू करने के लिए Instagram अकाउंट कनेक्ट करें",
        "failed": "लॉगिन विफल"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "फॉलो",
        "like": "लाइक",
        "comment": "कमेंट",
        "createCampaign": "कैंपेन बनाएं",
        "myCampaigns": "मेरे कैंपेन",
        "empty": "कोई टास्क नहीं\nरिफ्रेश करने के लिए खींचें",
        "slots": "स्लॉट बचे"
      },
      "postDetail": {
        "howToComplete": "कैसे पूरा करें",
        "followSteps": "1. प्रोफ़ाइल खोलें\n2. फॉलो करें\n3. वापस आएं और वेरिफाई करें",
        "likeSteps": "1. पोस्ट खोलें\n2. दिल पर टैप करें\n3. वापस आएं और वेरिफाई करें",
        "commentSteps": "1. पोस्ट खोलें\n2. कमेंट लिखें\n3. वापस आएं और वेरिफाई करें",
        "openInstagram": "Instagram में खोलें",
        "verify": "वेरिफाई करें और कमाएं",
        "verifying": "वेरिफाई हो रहा है...",
        "verified": "वेरिफाई हो गया!",
        "earned": "आपने {reward} कॉइन कमाए।",
        "notDetected": "नहीं मिला",
        "reward": "कॉइन"
      },
      "createCampaign": {
        "title": "नया कैंपेन",
        "campaignType": "कैंपेन का प्रकार",
        "getFollowers": "फॉलोअर्स पाएं",
        "getLikes": "लाइक्स पाएं",
        "getComments": "कमेंट पाएं",
        "slots": "स्लॉट की संख्या",
        "selectPost": "पोस्ट चुनें",
        "loadingPosts": "लोड हो रहा है...",
        "noPosts": "कोई पोस्ट नहीं",
        "create": "कैंपेन बनाएं",
        "created": "कैंपेन बन गया!",
        "spent": "आपने {cost} कॉइन खर्च किए।",
        "error": "त्रुटि",
        "noSlots": "मान्य संख्या दर्ज करें",
        "insufficientCoins": "कॉइन कम हैं",
        "needCoins": "आपको {cost} कॉइन चाहिए, आपके पास {balance} हैं।",
        "coins": "कॉइन",
        "perSlot": "/स्लॉट"
      },
      "myCampaigns": {
        "title": "मेरे कैंपेन",
        "followers": "फॉलोअर्स",
        "likes": "लाइक्स",
        "comments": "कमेंट",
        "slots": "स्लॉट",
        "done": "हो गया",
        "reward": "रिवॉर्ड",
        "pause": "रोकें",
        "resume": "फिर शुरू करें",
        "cancel": "रद्द करें",
        "paused": "रुका",
        "completed": "पूरा",
        "cancelled": "रद्द",
        "empty": "अभी कोई कैंपेन नहीं",
        "actionDone": "{action} सफल"
      },
      "profile": {
        "title": "प्रोफ़ाइल",
        "tasks": "पूरे किए टास्क",
        "campaigns": "कैंपेन",
        "myCampaigns": "मेरे कैंपेन",
        "adminPanel": "एडमिन पैनल",
        "disconnect": "Instagram डिस्कनेक्ट करें",
        "signOut": "साइन आउट",
        "deleteAccount": "अकाउंट हटाएं",
        "deleteConfirm": "यह पूर्ववत नहीं किया जा सकता।",
        "deleteTitle": "अकाउंट हटाएं",
        "transactions": "लेन-देन"
      },
      "admin": {
        "title": "एडमिन",
        "apiMode": "API मोड",
        "settings": "सेटिंग्स",
        "save": "सहेजें",
        "saved": "सहेजा गया",
        "users": "उपयोगकर्ता",
        "active": "सक्रिय",
        "today": "आज",
        "revenue": "आय",
        "dailyLimitUser": "दैनिक सीमा (user)",
        "dailyLimitPremium": "दैनिक सीमा (premium)",
        "coinsFollow": "कॉइन/फॉलो",
        "coinsLike": "कॉइन/लाइक",
        "coinsComment": "कॉइन/कमेंट",
        "coinsPerSlot": "कॉइन/स्लॉट",
        "completionDelay": "विलंब (s)",
        "maxCampaigns": "अधिकतम कैंपेन/user"
      },
      "auth": {
        "signOut": "साइन आउट",
        "deleteAccount": "अकाउंट हटाएं"
      },
      "language": {
        "title": "भाषा",
        "select": "भाषा चुनें",
        "changed": "भाषा बदली गई",
        "changedMsg": "ऐप की भाषा अपडेट हो गई।"
      },
      "web": {
        "nav": {
          "tasks": "कार्य",
          "grow": "बढ़ाएँ",
          "profile": "प्रोफ़ाइल",
          "admin": "एडमिन",
          "wallet": "वॉलेट"
        },
        "session": {
          "expired": "सत्र समाप्त — कृपया फिर से साइन इन करें।",
          "timedOut": "अनुरोध का समय समाप्त",
          "signInTimedOut": "साइन इन का समय समाप्त। कृपया पुनः प्रयास करें।",
          "signInFailed": "साइन इन विफल"
        },
        "task": {
          "howItWorks": "यह कैसे काम करता है",
          "backBtn": "← वापस",
          "openInstagram": "Instagram में खोलें",
          "verify": "सत्यापित करें",
          "verifyIn": "सत्यापित करें ({seconds}से)",
          "verifying": "सत्यापित हो रहा है…",
          "waiting": "आपकी कार्रवाई की प्रतीक्षा…",
          "baselineHint": "पहले पोस्ट खोलें — सर्वर उसी समय एक आधार मान दर्ज करता है, और सत्यापन उसी के आधार पर मापा जाता है।",
          "notDetected": "कार्रवाई अभी तक नहीं मिली।",
          "waitMore": "{seconds}से प्रतीक्षा करें",
          "followSteps": [
            "Instagram में प्रोफ़ाइल खोलें",
            "फ़ॉलो पर टैप करें",
            "वापस आकर सत्यापित करें पर टैप करें"
          ],
          "likeSteps": [
            "Instagram में पोस्ट खोलें",
            "पोस्ट को लाइक करें",
            "वापस आकर सत्यापित करें पर टैप करें"
          ],
          "commentSteps": [
            "Instagram में पोस्ट खोलें",
            "एक वास्तविक टिप्पणी करें",
            "वापस आकर सत्यापित करें पर टैप करें"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "मूल्य अभी लोड नहीं हुए।",
          "enterCount": "बताएं कि आपको कितने लोग चाहिए।",
          "selectPost": "अपनी एक पोस्ट चुनें।",
          "created": "अभियान बनाया गया — {cost} सिक्के खर्च हुए",
          "cancelTitle": "अभियान रद्द करें?",
          "cancelConfirm": "अभियान रद्द करें",
          "cancelKeep": "इसे रखें",
          "cancelled": "रद्द — {refund} सिक्के वापस किए गए",
          "actionOk": "अभियान {action}"
        },
        "admin": {
          "followReward": "फ़ॉलो इनाम",
          "likeReward": "लाइक इनाम",
          "commentReward": "टिप्पणी इनाम",
          "houseMargin": "प्लेटफ़ॉर्म मार्जिन",
          "verifyDelay": "सत्यापन विलंब (से)",
          "dailyLimitUser": "दैनिक सीमा — सामान्य",
          "dailyLimitPremium": "दैनिक सीमा — प्रीमियम",
          "maxCampaigns": "अधिकतम अभियान",
          "descEarnerReward": "कार्य करने वाले को दिए गए सिक्के",
          "descHouseMargin": "स्लॉट लागत पाने के लिए हर इनाम के ऊपर जोड़ा जाता है",
          "descVerifyDelay": "पोस्ट खोलने के बाद सत्यापन की अनुमति से पहले प्रतीक्षा",
          "descDailyUser": "प्रति दिन अधिकतम कार्य, सामान्य खाता",
          "descDailyPremium": "प्रति दिन अधिकतम कार्य, प्रीमियम खाता",
          "descMaxCampaigns": "प्रति उपयोगकर्ता एक साथ चलने वाले अभियान",
          "findUser": "उपयोगकर्ता खोजें",
          "search": "खोजें",
          "grant": "प्रदान करें",
          "promote": "पदोन्नत करें",
          "ban": "प्रतिबंधित करें",
          "unban": "प्रतिबंध हटाएँ",
          "modeLive": "लाइव",
          "modeDegraded": "सीमित मोड",
          "settingSaved": "सेटिंग सहेजी गई"
        },
        "empty": {
          "tasks": "कोई कार्य उपलब्ध नहीं",
          "refresh": "फिर से जाँचने के लिए रिफ़्रेश करें"
        },
        "misc": {
          "creator": "क्रिएटर",
          "slotsLeft": "स्लॉट शेष",
          "you": "आप"
        },
        "labels": {
          "accountType": "खाता प्रकार",
          "instagramId": "Instagram आईडी",
          "costPer": "प्रति व्यक्ति लागत",
          "earnerGets": "करने वाले को मिलते हैं",
          "yourBalance": "आपका बैलेंस",
          "current": "वर्तमान"
        },
        "tasks": {
          "like_comment": "लाइक + टिप्पणी",
          "full": "फ़ॉलो + लाइक + टिप्पणी",
          "verified": "सत्यापित",
          "bestValue": "सर्वोत्तम मूल्य",
          "notVerified": "अनुमानित",
          "verifiedHint": "टिप्पणी ठीक-ठीक साबित करती है कि किसने भाग लिया — और बाद में जाँची जा सकती है।",
          "notVerifiedHint": "Instagram यह सूची नहीं देता कि किसने फ़ॉलो या लाइक किया — यह गिना जाता है, सिद्ध नहीं।"
        }
      }
    },
    "ru": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Пропустить",
        "next": "Далее",
        "getStarted": "🚀 Начать — Бесплатно",
        "slide1": {
          "title": "Развивайте Instagram",
          "subtitle": "Подписывайтесь, лайкайте и комментируйте, чтобы зарабатывать монеты."
        },
        "slide2": {
          "title": "Зарабатывайте монеты",
          "subtitle": "Выполняйте задания и получайте награды мгновенно."
        },
        "slide3": {
          "title": "Запускайте кампании",
          "subtitle": "Тратьте монеты на настоящих подписчиков и лайки."
        },
        "slide4": {
          "title": "50 монет в подарок",
          "subtitle": "Зарегистрируйтесь и получите 50 бесплатных монет!"
        }
      },
      "common": {
        "loading": "Загрузка...",
        "error": "Ошибка",
        "success": "Успех",
        "cancel": "Отмена",
        "delete": "Удалить",
        "save": "Сохранить",
        "back": "Назад",
        "confirm": "Подтвердить",
        "done": "Готово",
        "ok": "ОК",
        "retry": "Повторить",
        "coins": "монет"
      },
      "tabs": {
        "home": "Задания",
        "grow": "Рост",
        "profile": "Профиль",
        "admin": "Админ"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Развивайте сообщество вместе",
        "signIn": "Войти через Instagram",
        "disclaimer": "Подключите аккаунт Instagram чтобы начать",
        "failed": "Ошибка входа"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Подписаться",
        "like": "Лайк",
        "comment": "Комментарий",
        "createCampaign": "Создать кампанию",
        "myCampaigns": "Мои кампании",
        "empty": "Нет заданий\nПотяните для обновления",
        "slots": "мест осталось"
      },
      "postDetail": {
        "howToComplete": "Как выполнить",
        "followSteps": "1. Откройте профиль\n2. Нажмите Подписаться\n3. Вернитесь и подтвердите",
        "likeSteps": "1. Откройте публикацию\n2. Нажмите на сердечко\n3. Вернитесь и подтвердите",
        "commentSteps": "1. Откройте публикацию\n2. Оставьте комментарий\n3. Вернитесь и подтвердите",
        "openInstagram": "Открыть в Instagram",
        "verify": "Подтвердить и заработать",
        "verifying": "Проверка...",
        "verified": "Подтверждено!",
        "earned": "Вы заработали {reward} монет.",
        "notDetected": "Не обнаружено",
        "reward": "монет"
      },
      "createCampaign": {
        "title": "Новая кампания",
        "campaignType": "Тип кампании",
        "getFollowers": "Подписчики",
        "getLikes": "Лайки",
        "getComments": "Комментарии",
        "slots": "Количество мест",
        "selectPost": "Выбрать публикацию",
        "loadingPosts": "Загрузка...",
        "noPosts": "Нет публикаций",
        "create": "Создать кампанию",
        "created": "Кампания создана!",
        "spent": "Вы потратили {cost} монет.",
        "error": "Ошибка",
        "noSlots": "Введите корректное число",
        "insufficientCoins": "Недостаточно монет",
        "needCoins": "Нужно {cost} монет, у вас {balance}.",
        "coins": "монет",
        "perSlot": "/место"
      },
      "myCampaigns": {
        "title": "Мои кампании",
        "followers": "Подписчики",
        "likes": "Лайки",
        "comments": "Комментарии",
        "slots": "Места",
        "done": "Готово",
        "reward": "Награда",
        "pause": "Пауза",
        "resume": "Продолжить",
        "cancel": "Отменить",
        "paused": "на паузе",
        "completed": "завершена",
        "cancelled": "отменена",
        "empty": "Нет кампаний",
        "actionDone": "{action} выполнено"
      },
      "profile": {
        "title": "Профиль",
        "tasks": "Выполнено заданий",
        "campaigns": "Кампании",
        "myCampaigns": "Мои кампании",
        "adminPanel": "Панель admin",
        "disconnect": "Отключить Instagram",
        "signOut": "Выйти",
        "deleteAccount": "Удалить аккаунт",
        "deleteConfirm": "Это действие нельзя отменить.",
        "deleteTitle": "Удалить аккаунт",
        "transactions": "Транзакции"
      },
      "admin": {
        "title": "Админ",
        "apiMode": "Режим API",
        "settings": "Настройки",
        "save": "Сохранить",
        "saved": "Сохранено",
        "users": "Пользователи",
        "active": "Активные",
        "today": "Сегодня",
        "revenue": "Доход",
        "dailyLimitUser": "Дневной лимит (user)",
        "dailyLimitPremium": "Дневной лимит (premium)",
        "coinsFollow": "Монет/Подписка",
        "coinsLike": "Монет/Лайк",
        "coinsComment": "Монет/Коммент",
        "coinsPerSlot": "Монет/место",
        "completionDelay": "Задержка (с)",
        "maxCampaigns": "Макс кампаний/user"
      },
      "auth": {
        "signOut": "Выйти",
        "deleteAccount": "Удалить аккаунт"
      },
      "language": {
        "title": "Язык",
        "select": "Выбрать язык",
        "changed": "Язык изменён",
        "changedMsg": "Язык приложения обновлён."
      },
      "web": {
        "nav": {
          "tasks": "Задания",
          "grow": "Продвижение",
          "profile": "Профиль",
          "admin": "Админ",
          "wallet": "Кошелёк"
        },
        "session": {
          "expired": "Сессия истекла — войдите снова.",
          "timedOut": "Время запроса истекло",
          "signInTimedOut": "Время входа истекло. Попробуйте ещё раз.",
          "signInFailed": "Не удалось войти"
        },
        "task": {
          "howItWorks": "Как это работает",
          "backBtn": "← Назад",
          "openInstagram": "Открыть в Instagram",
          "verify": "Проверить",
          "verifyIn": "Проверить ({seconds}с)",
          "verifying": "Проверка…",
          "waiting": "Ожидание вашего действия…",
          "baselineHint": "Сначала откройте публикацию — сервер записывает базовое значение в этот момент, и проверка измеряется относительно него.",
          "notDetected": "Действие пока не обнаружено.",
          "waitMore": "Подождите {seconds}с",
          "followSteps": [
            "Откройте профиль в Instagram",
            "Нажмите «Подписаться»",
            "Вернитесь и нажмите «Проверить»"
          ],
          "likeSteps": [
            "Откройте публикацию в Instagram",
            "Поставьте лайк",
            "Вернитесь и нажмите «Проверить»"
          ],
          "commentSteps": [
            "Откройте публикацию в Instagram",
            "Оставьте искренний комментарий",
            "Вернитесь и нажмите «Проверить»"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Цены ещё не загружены.",
          "enterCount": "Укажите, сколько человек вам нужно.",
          "selectPost": "Выберите одну из своих публикаций.",
          "created": "Кампания создана — потрачено {cost} монет",
          "cancelTitle": "Отменить кампанию?",
          "cancelConfirm": "Отменить кампанию",
          "cancelKeep": "Оставить",
          "cancelled": "Отменено — возвращено {refund} монет",
          "actionOk": "Кампания: {action}"
        },
        "admin": {
          "followReward": "Награда за подписку",
          "likeReward": "Награда за лайк",
          "commentReward": "Награда за комментарий",
          "houseMargin": "Комиссия платформы",
          "verifyDelay": "Задержка проверки (с)",
          "dailyLimitUser": "Дневной лимит — обычный",
          "dailyLimitPremium": "Дневной лимит — премиум",
          "maxCampaigns": "Макс. кампаний",
          "descEarnerReward": "Монеты, выплачиваемые исполнителю",
          "descHouseMargin": "Добавляется к каждой награде для расчёта стоимости слота",
          "descVerifyDelay": "Ожидание после открытия публикации до разрешения проверки",
          "descDailyUser": "Макс. заданий в день, обычный аккаунт",
          "descDailyPremium": "Макс. заданий в день, премиум-аккаунт",
          "descMaxCampaigns": "Одновременных кампаний на пользователя",
          "findUser": "Найти пользователя",
          "search": "Поиск",
          "grant": "Начислить",
          "promote": "Повысить",
          "ban": "Заблокировать",
          "unban": "Разблокировать",
          "modeLive": "Онлайн",
          "modeDegraded": "Ограниченный режим",
          "settingSaved": "Настройка сохранена"
        },
        "empty": {
          "tasks": "Нет доступных заданий",
          "refresh": "Обновите, чтобы проверить снова"
        },
        "misc": {
          "creator": "автор",
          "slotsLeft": "мест осталось",
          "you": "Вы"
        },
        "labels": {
          "accountType": "Тип аккаунта",
          "instagramId": "ID Instagram",
          "costPer": "Стоимость за человека",
          "earnerGets": "Исполнитель получает",
          "yourBalance": "Ваш баланс",
          "current": "Текущее"
        },
        "tasks": {
          "like_comment": "Лайк + Комментарий",
          "full": "Подписка + Лайк + Комментарий",
          "verified": "Подтверждено",
          "bestValue": "Лучшая цена",
          "notVerified": "Приблизительно",
          "verifiedHint": "Комментарий точно доказывает, кто взаимодействовал — и его можно перепроверить.",
          "notVerifiedHint": "Instagram не даёт список подписавшихся или лайкнувших: это подсчёт, а не доказательство."
        }
      }
    },
    "de": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "Überspringen",
        "next": "Weiter",
        "getStarted": "🚀 Loslegen — Kostenlos",
        "slide1": {
          "title": "Instagram wachsen lassen",
          "subtitle": "Folge, like und kommentiere, um Münzen zu verdienen."
        },
        "slide2": {
          "title": "Münzen verdienen",
          "subtitle": "Erledige Aufgaben und erhalte sofort Belohnungen."
        },
        "slide3": {
          "title": "Kampagnen starten",
          "subtitle": "Gib Münzen aus für echte Follower und Likes."
        },
        "slide4": {
          "title": "50 Münzen geschenkt",
          "subtitle": "Registriere dich und erhalte 50 kostenlose Münzen!"
        }
      },
      "common": {
        "loading": "Laden...",
        "error": "Fehler",
        "success": "Erfolg",
        "cancel": "Abbrechen",
        "delete": "Löschen",
        "save": "Speichern",
        "back": "Zurück",
        "confirm": "Bestätigen",
        "done": "Fertig",
        "ok": "OK",
        "retry": "Erneut versuchen",
        "coins": "Münzen"
      },
      "tabs": {
        "home": "Aufgaben",
        "grow": "Wachsen",
        "profile": "Profil",
        "admin": "Admin"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "Wachse gemeinsam mit deiner Community",
        "signIn": "Mit Instagram anmelden",
        "disclaimer": "Verbinde dein Instagram-Konto um zu starten",
        "failed": "Anmeldung fehlgeschlagen"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "Folgen",
        "like": "Liken",
        "comment": "Kommentieren",
        "createCampaign": "Kampagne erstellen",
        "myCampaigns": "Meine Kampagnen",
        "empty": "Keine Aufgaben verfügbar\nZiehen zum Aktualisieren",
        "slots": "Plätze übrig"
      },
      "postDetail": {
        "howToComplete": "So wird es erledigt",
        "followSteps": "1. Profil öffnen\n2. Auf Folgen tippen\n3. Zurückkehren und verifizieren",
        "likeSteps": "1. Beitrag öffnen\n2. Auf das Herz tippen\n3. Zurückkehren und verifizieren",
        "commentSteps": "1. Beitrag öffnen\n2. Kommentar hinterlassen\n3. Zurückkehren und verifizieren",
        "openInstagram": "In Instagram öffnen",
        "verify": "Verifizieren & Verdienen",
        "verifying": "Wird verifiziert...",
        "verified": "Verifiziert!",
        "earned": "Du hast {reward} Münzen verdient.",
        "notDetected": "Nicht erkannt",
        "reward": "Münzen"
      },
      "createCampaign": {
        "title": "Neue Kampagne",
        "campaignType": "Kampagnentyp",
        "getFollowers": "Follower gewinnen",
        "getLikes": "Likes gewinnen",
        "getComments": "Kommentare gewinnen",
        "slots": "Anzahl der Plätze",
        "selectPost": "Beitrag auswählen",
        "loadingPosts": "Lädt...",
        "noPosts": "Keine Beiträge",
        "create": "Kampagne erstellen",
        "created": "Kampagne erstellt!",
        "spent": "Du hast {cost} Münzen ausgegeben.",
        "error": "Fehler",
        "noSlots": "Gültige Anzahl eingeben",
        "insufficientCoins": "Nicht genug Münzen",
        "needCoins": "Du brauchst {cost} Münzen, hast aber {balance}.",
        "coins": "Münzen",
        "perSlot": "/Platz"
      },
      "myCampaigns": {
        "title": "Meine Kampagnen",
        "followers": "Follower",
        "likes": "Likes",
        "comments": "Kommentare",
        "slots": "Plätze",
        "done": "Fertig",
        "reward": "Belohnung",
        "pause": "Pause",
        "resume": "Fortsetzen",
        "cancel": "Abbrechen",
        "paused": "pausiert",
        "completed": "abgeschlossen",
        "cancelled": "abgebrochen",
        "empty": "Noch keine Kampagnen",
        "actionDone": "{action} erfolgreich"
      },
      "profile": {
        "title": "Profil",
        "tasks": "Abgeschlossene Aufgaben",
        "campaigns": "Kampagnen",
        "myCampaigns": "Meine Kampagnen",
        "adminPanel": "Admin-Panel",
        "disconnect": "Instagram trennen",
        "signOut": "Abmelden",
        "deleteAccount": "Konto löschen",
        "deleteConfirm": "Dies kann nicht rückgängig gemacht werden.",
        "deleteTitle": "Konto löschen",
        "transactions": "Transaktionen"
      },
      "admin": {
        "title": "Admin",
        "apiMode": "API-Modus",
        "settings": "Einstellungen",
        "save": "Speichern",
        "saved": "Gespeichert",
        "users": "Benutzer",
        "active": "Aktiv",
        "today": "Heute",
        "revenue": "Einnahmen",
        "dailyLimitUser": "Tageslimit (user)",
        "dailyLimitPremium": "Tageslimit (premium)",
        "coinsFollow": "Münzen/Folgen",
        "coinsLike": "Münzen/Like",
        "coinsComment": "Münzen/Kommentar",
        "coinsPerSlot": "Münzen/Platz",
        "completionDelay": "Verzögerung (s)",
        "maxCampaigns": "Max Kampagnen/user"
      },
      "auth": {
        "signOut": "Abmelden",
        "deleteAccount": "Konto löschen"
      },
      "language": {
        "title": "Sprache",
        "select": "Sprache auswählen",
        "changed": "Sprache geändert",
        "changedMsg": "Die App-Sprache wurde aktualisiert."
      },
      "web": {
        "nav": {
          "tasks": "Aufgaben",
          "grow": "Wachsen",
          "profile": "Profil",
          "admin": "Admin",
          "wallet": "Guthaben"
        },
        "session": {
          "expired": "Sitzung abgelaufen — bitte erneut anmelden.",
          "timedOut": "Zeitüberschreitung der Anfrage",
          "signInTimedOut": "Zeitüberschreitung bei der Anmeldung. Bitte erneut versuchen.",
          "signInFailed": "Anmeldung fehlgeschlagen"
        },
        "task": {
          "howItWorks": "So funktioniert's",
          "backBtn": "← Zurück",
          "openInstagram": "In Instagram öffnen",
          "verify": "Überprüfen",
          "verifyIn": "Überprüfen ({seconds}s)",
          "verifying": "Wird überprüft…",
          "waiting": "Warte auf deine Aktion…",
          "baselineHint": "Öffne zuerst den Beitrag — der Server erfasst in diesem Moment einen Ausgangswert, und die Überprüfung wird daran gemessen.",
          "notDetected": "Aktion noch nicht erkannt.",
          "waitMore": "Noch {seconds}s warten",
          "followSteps": [
            "Profil in Instagram öffnen",
            "Auf Folgen tippen",
            "Zurückkehren und auf Überprüfen tippen"
          ],
          "likeSteps": [
            "Beitrag in Instagram öffnen",
            "Beitrag liken",
            "Zurückkehren und auf Überprüfen tippen"
          ],
          "commentSteps": [
            "Beitrag in Instagram öffnen",
            "Einen echten Kommentar hinterlassen",
            "Zurückkehren und auf Überprüfen tippen"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "Preise noch nicht geladen.",
          "enterCount": "Gib an, wie viele Personen du möchtest.",
          "selectPost": "Wähle einen deiner Beiträge aus.",
          "created": "Kampagne erstellt — {cost} Münzen ausgegeben",
          "cancelTitle": "Kampagne abbrechen?",
          "cancelConfirm": "Kampagne abbrechen",
          "cancelKeep": "Behalten",
          "cancelled": "Abgebrochen — {refund} Münzen erstattet",
          "actionOk": "Kampagne {action}"
        },
        "admin": {
          "followReward": "Belohnung fürs Folgen",
          "likeReward": "Belohnung für Likes",
          "commentReward": "Belohnung für Kommentare",
          "houseMargin": "Plattform-Marge",
          "verifyDelay": "Prüfverzögerung (s)",
          "dailyLimitUser": "Tageslimit — Standard",
          "dailyLimitPremium": "Tageslimit — Premium",
          "maxCampaigns": "Max. Kampagnen",
          "descEarnerReward": "Münzen für die ausführende Person",
          "descHouseMargin": "Wird auf jede Belohnung aufgeschlagen, um die Slot-Kosten zu ergeben",
          "descVerifyDelay": "Wartezeit nach dem Öffnen eines Beitrags, bevor die Überprüfung erlaubt ist",
          "descDailyUser": "Max. Aufgaben pro Tag, Standardkonto",
          "descDailyPremium": "Max. Aufgaben pro Tag, Premiumkonto",
          "descMaxCampaigns": "Gleichzeitige Kampagnen pro Nutzer",
          "findUser": "Nutzer suchen",
          "search": "Suchen",
          "grant": "Gutschreiben",
          "promote": "Befördern",
          "ban": "Sperren",
          "unban": "Entsperren",
          "modeLive": "Live",
          "modeDegraded": "Eingeschränkter Modus",
          "settingSaved": "Einstellung gespeichert"
        },
        "empty": {
          "tasks": "Keine Aufgaben verfügbar",
          "refresh": "Aktualisieren, um erneut zu prüfen"
        },
        "misc": {
          "creator": "Creator",
          "slotsLeft": "Plätze übrig",
          "you": "Du"
        },
        "labels": {
          "accountType": "Kontotyp",
          "instagramId": "Instagram-ID",
          "costPer": "Kosten pro Person",
          "earnerGets": "Ausführender erhält",
          "yourBalance": "Dein Guthaben",
          "current": "Aktuell"
        },
        "tasks": {
          "like_comment": "Like + Kommentar",
          "full": "Folgen + Like + Kommentar",
          "verified": "Verifiziert",
          "bestValue": "Bester Wert",
          "notVerified": "Nach bestem Bemühen",
          "verifiedHint": "Der Kommentar beweist genau, wer interagiert hat — und ist später überprüfbar.",
          "notVerifiedHint": "Instagram liefert keine Liste der Follower oder Likes: gezählt, nicht bewiesen."
        }
      }
    },
    "zh-CN": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "跳过",
        "next": "下一步",
        "getStarted": "🚀 开始 — 免费",
        "slide1": {
          "title": "发展Instagram",
          "subtitle": "关注、点赞和评论来赚取金币。"
        },
        "slide2": {
          "title": "赚取金币",
          "subtitle": "完成任务立即获得奖励。"
        },
        "slide3": {
          "title": "发起活动",
          "subtitle": "花费金币获得真实粉丝和点赞。"
        },
        "slide4": {
          "title": "免费获得50金币",
          "subtitle": "立即注册获得50枚免费金币！"
        }
      },
      "common": {
        "loading": "加载中...",
        "error": "错误",
        "success": "成功",
        "cancel": "取消",
        "delete": "删除",
        "save": "保存",
        "back": "返回",
        "confirm": "确认",
        "done": "完成",
        "ok": "好的",
        "retry": "重试",
        "coins": "金币"
      },
      "tabs": {
        "home": "任务",
        "grow": "成长",
        "profile": "个人",
        "admin": "管理"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "一起发展你的社区",
        "signIn": "用Instagram登录",
        "disclaimer": "连接Instagram账号开始赚取金币",
        "failed": "登录失败"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "关注",
        "like": "点赞",
        "comment": "评论",
        "createCampaign": "创建活动",
        "myCampaigns": "我的活动",
        "empty": "没有任务\n下拉刷新",
        "slots": "剩余名额"
      },
      "postDetail": {
        "howToComplete": "如何完成",
        "followSteps": "1. 打开主页\n2. 点击关注\n3. 返回并验证",
        "likeSteps": "1. 打开帖子\n2. 点击心形\n3. 返回并验证",
        "commentSteps": "1. 打开帖子\n2. 留下评论\n3. 返回并验证",
        "openInstagram": "在Instagram中打开",
        "verify": "验证并赚取",
        "verifying": "验证中...",
        "verified": "已验证！",
        "earned": "你赚到了{reward}金币。",
        "notDetected": "未检测到",
        "reward": "金币"
      },
      "createCampaign": {
        "title": "新活动",
        "campaignType": "活动类型",
        "getFollowers": "获取粉丝",
        "getLikes": "获取点赞",
        "getComments": "获取评论",
        "slots": "名额数量",
        "selectPost": "选择帖子",
        "loadingPosts": "加载中...",
        "noPosts": "没有帖子",
        "create": "创建活动",
        "created": "活动已创建！",
        "spent": "你花了{cost}金币。",
        "error": "错误",
        "noSlots": "请输入有效数量",
        "insufficientCoins": "金币不足",
        "needCoins": "需要{cost}金币，你有{balance}。",
        "coins": "金币",
        "perSlot": "/名额"
      },
      "myCampaigns": {
        "title": "我的活动",
        "followers": "粉丝",
        "likes": "点赞",
        "comments": "评论",
        "slots": "名额",
        "done": "完成",
        "reward": "奖励",
        "pause": "暂停",
        "resume": "恢复",
        "cancel": "取消",
        "paused": "已暂停",
        "completed": "已完成",
        "cancelled": "已取消",
        "empty": "暂无活动",
        "actionDone": "{action}成功"
      },
      "profile": {
        "title": "个人资料",
        "tasks": "已完成任务",
        "campaigns": "活动",
        "myCampaigns": "我的活动",
        "adminPanel": "管理面板",
        "disconnect": "断开Instagram",
        "signOut": "退出登录",
        "deleteAccount": "删除账号",
        "deleteConfirm": "此操作无法撤销。",
        "deleteTitle": "删除账号",
        "transactions": "交易记录"
      },
      "admin": {
        "title": "管理",
        "apiMode": "API模式",
        "settings": "设置",
        "save": "保存",
        "saved": "已保存",
        "users": "用户",
        "active": "活跃",
        "today": "今天",
        "revenue": "收入",
        "dailyLimitUser": "每日限制（用户）",
        "dailyLimitPremium": "每日限制（高级）",
        "coinsFollow": "金币/关注",
        "coinsLike": "金币/点赞",
        "coinsComment": "金币/评论",
        "coinsPerSlot": "金币/名额",
        "completionDelay": "延迟（秒）",
        "maxCampaigns": "最大活动/用户"
      },
      "auth": {
        "signOut": "退出登录",
        "deleteAccount": "删除账号"
      },
      "language": {
        "title": "语言",
        "select": "选择语言",
        "changed": "语言已更改",
        "changedMsg": "应用语言已更新。"
      },
      "web": {
        "nav": {
          "tasks": "任务",
          "grow": "推广",
          "profile": "我的",
          "admin": "管理",
          "wallet": "钱包"
        },
        "session": {
          "expired": "会话已过期 — 请重新登录。",
          "timedOut": "请求超时",
          "signInTimedOut": "登录超时，请重试。",
          "signInFailed": "登录失败"
        },
        "task": {
          "howItWorks": "操作说明",
          "backBtn": "← 返回",
          "openInstagram": "在 Instagram 中打开",
          "verify": "验证",
          "verifyIn": "验证（{seconds}秒）",
          "verifying": "验证中…",
          "waiting": "等待你的操作…",
          "baselineHint": "请先打开帖子 — 服务器会在那一刻记录基准值，验证将以此为准进行比对。",
          "notDetected": "尚未检测到操作。",
          "waitMore": "请等待 {seconds} 秒",
          "followSteps": [
            "在 Instagram 中打开主页",
            "点击关注",
            "返回并点击验证"
          ],
          "likeSteps": [
            "在 Instagram 中打开帖子",
            "为帖子点赞",
            "返回并点击验证"
          ],
          "commentSteps": [
            "在 Instagram 中打开帖子",
            "留下真实的评论",
            "返回并点击验证"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "价格尚未加载。",
          "enterCount": "请输入你需要的人数。",
          "selectPost": "请选择你的一个帖子。",
          "created": "活动已创建 — 花费 {cost} 金币",
          "cancelTitle": "取消活动？",
          "cancelConfirm": "取消活动",
          "cancelKeep": "保留",
          "cancelled": "已取消 — 退回 {refund} 金币",
          "actionOk": "活动已{action}"
        },
        "admin": {
          "followReward": "关注奖励",
          "likeReward": "点赞奖励",
          "commentReward": "评论奖励",
          "houseMargin": "平台抽成",
          "verifyDelay": "验证延迟（秒）",
          "dailyLimitUser": "每日上限 — 普通",
          "dailyLimitPremium": "每日上限 — 高级",
          "maxCampaigns": "最大活动数",
          "descEarnerReward": "支付给完成者的金币",
          "descHouseMargin": "在每份奖励之上加收，用于计算名额成本",
          "descVerifyDelay": "打开帖子后到允许验证之间的等待时间",
          "descDailyUser": "普通账户每日最多任务数",
          "descDailyPremium": "高级账户每日最多任务数",
          "descMaxCampaigns": "每位用户可同时进行的活动数",
          "findUser": "查找用户",
          "search": "搜索",
          "grant": "发放",
          "promote": "提升",
          "ban": "封禁",
          "unban": "解封",
          "modeLive": "在线",
          "modeDegraded": "降级模式",
          "settingSaved": "设置已保存"
        },
        "empty": {
          "tasks": "暂无可用任务",
          "refresh": "刷新以重新查看"
        },
        "misc": {
          "creator": "创作者",
          "slotsLeft": "剩余名额",
          "you": "你"
        },
        "labels": {
          "accountType": "账号类型",
          "instagramId": "Instagram ID",
          "costPer": "每人费用",
          "earnerGets": "完成者获得",
          "yourBalance": "你的余额",
          "current": "当前"
        },
        "tasks": {
          "like_comment": "点赞 + 评论",
          "full": "关注 + 点赞 + 评论",
          "verified": "已验证",
          "bestValue": "最超值",
          "notVerified": "尽力而为",
          "verifiedHint": "评论能准确证明是谁参与的——并且可以事后复查。",
          "notVerifiedHint": "Instagram 不提供关注者或点赞者名单，因此只能计数，无法证明。"
        }
      }
    },
    "zh-TW": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "跳過",
        "next": "下一步",
        "getStarted": "🚀 開始 — 免費",
        "slide1": {
          "title": "發展Instagram",
          "subtitle": "追蹤、按讚和留言來賺取金幣。"
        },
        "slide2": {
          "title": "賺取金幣",
          "subtitle": "完成任務立即獲得獎勵。"
        },
        "slide3": {
          "title": "發起活動",
          "subtitle": "花費金幣獲得真實粉絲和按讚。"
        },
        "slide4": {
          "title": "免費獲得50金幣",
          "subtitle": "立即註冊獲得50枚免費金幣！"
        }
      },
      "common": {
        "loading": "載入中...",
        "error": "錯誤",
        "success": "成功",
        "cancel": "取消",
        "delete": "刪除",
        "save": "儲存",
        "back": "返回",
        "confirm": "確認",
        "done": "完成",
        "ok": "好的",
        "retry": "重試",
        "coins": "金幣"
      },
      "tabs": {
        "home": "任務",
        "grow": "成長",
        "profile": "個人",
        "admin": "管理"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "一起發展你的社群",
        "signIn": "用Instagram登入",
        "disclaimer": "連接Instagram帳號開始賺取金幣",
        "failed": "登入失敗"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "追蹤",
        "like": "按讚",
        "comment": "留言",
        "createCampaign": "建立活動",
        "myCampaigns": "我的活動",
        "empty": "沒有任務\n下拉更新",
        "slots": "剩餘名額"
      },
      "postDetail": {
        "howToComplete": "如何完成",
        "followSteps": "1. 開啟主頁\n2. 點擊追蹤\n3. 返回並驗證",
        "likeSteps": "1. 開啟貼文\n2. 點擊愛心\n3. 返回並驗證",
        "commentSteps": "1. 開啟貼文\n2. 留下留言\n3. 返回並驗證",
        "openInstagram": "在Instagram中開啟",
        "verify": "驗證並賺取",
        "verifying": "驗證中...",
        "verified": "已驗證！",
        "earned": "你賺到了{reward}金幣。",
        "notDetected": "未偵測到",
        "reward": "金幣"
      },
      "createCampaign": {
        "title": "新活動",
        "campaignType": "活動類型",
        "getFollowers": "獲取粉絲",
        "getLikes": "獲取按讚",
        "getComments": "獲取留言",
        "slots": "名額數量",
        "selectPost": "選擇貼文",
        "loadingPosts": "載入中...",
        "noPosts": "沒有貼文",
        "create": "建立活動",
        "created": "活動已建立！",
        "spent": "你花了{cost}金幣。",
        "error": "錯誤",
        "noSlots": "請輸入有效數量",
        "insufficientCoins": "金幣不足",
        "needCoins": "需要{cost}金幣，你有{balance}。",
        "coins": "金幣",
        "perSlot": "/名額"
      },
      "myCampaigns": {
        "title": "我的活動",
        "followers": "粉絲",
        "likes": "按讚",
        "comments": "留言",
        "slots": "名額",
        "done": "完成",
        "reward": "獎勵",
        "pause": "暫停",
        "resume": "恢復",
        "cancel": "取消",
        "paused": "已暫停",
        "completed": "已完成",
        "cancelled": "已取消",
        "empty": "暫無活動",
        "actionDone": "{action}成功"
      },
      "profile": {
        "title": "個人資料",
        "tasks": "已完成任務",
        "campaigns": "活動",
        "myCampaigns": "我的活動",
        "adminPanel": "管理面板",
        "disconnect": "中斷Instagram",
        "signOut": "登出",
        "deleteAccount": "刪除帳號",
        "deleteConfirm": "此操作無法撤銷。",
        "deleteTitle": "刪除帳號",
        "transactions": "交易紀錄"
      },
      "admin": {
        "title": "管理",
        "apiMode": "API模式",
        "settings": "設定",
        "save": "儲存",
        "saved": "已儲存",
        "users": "用戶",
        "active": "活躍",
        "today": "今天",
        "revenue": "收入",
        "dailyLimitUser": "每日限制（用戶）",
        "dailyLimitPremium": "每日限制（進階）",
        "coinsFollow": "金幣/追蹤",
        "coinsLike": "金幣/按讚",
        "coinsComment": "金幣/留言",
        "coinsPerSlot": "金幣/名額",
        "completionDelay": "延遲（秒）",
        "maxCampaigns": "最大活動/用戶"
      },
      "auth": {
        "signOut": "登出",
        "deleteAccount": "刪除帳號"
      },
      "language": {
        "title": "語言",
        "select": "選擇語言",
        "changed": "語言已變更",
        "changedMsg": "應用程式語言已更新。"
      },
      "web": {
        "nav": {
          "tasks": "任務",
          "grow": "推廣",
          "profile": "個人",
          "admin": "管理",
          "wallet": "錢包"
        },
        "session": {
          "expired": "工作階段已過期 — 請重新登入。",
          "timedOut": "請求逾時",
          "signInTimedOut": "登入逾時，請再試一次。",
          "signInFailed": "登入失敗"
        },
        "task": {
          "howItWorks": "操作說明",
          "backBtn": "← 返回",
          "openInstagram": "在 Instagram 中開啟",
          "verify": "驗證",
          "verifyIn": "驗證（{seconds}秒）",
          "verifying": "驗證中…",
          "waiting": "等待你的操作…",
          "baselineHint": "請先開啟貼文 — 伺服器會在那一刻記錄基準值，驗證將以此為準進行比對。",
          "notDetected": "尚未偵測到操作。",
          "waitMore": "請等待 {seconds} 秒",
          "followSteps": [
            "在 Instagram 中開啟個人檔案",
            "點擊追蹤",
            "返回並點擊驗證"
          ],
          "likeSteps": [
            "在 Instagram 中開啟貼文",
            "為貼文按讚",
            "返回並點擊驗證"
          ],
          "commentSteps": [
            "在 Instagram 中開啟貼文",
            "留下真誠的留言",
            "返回並點擊驗證"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "價格尚未載入。",
          "enterCount": "請輸入你需要的人數。",
          "selectPost": "請選擇你的一則貼文。",
          "created": "活動已建立 — 花費 {cost} 金幣",
          "cancelTitle": "取消活動？",
          "cancelConfirm": "取消活動",
          "cancelKeep": "保留",
          "cancelled": "已取消 — 退回 {refund} 金幣",
          "actionOk": "活動已{action}"
        },
        "admin": {
          "followReward": "追蹤獎勵",
          "likeReward": "按讚獎勵",
          "commentReward": "留言獎勵",
          "houseMargin": "平台抽成",
          "verifyDelay": "驗證延遲（秒）",
          "dailyLimitUser": "每日上限 — 一般",
          "dailyLimitPremium": "每日上限 — 進階",
          "maxCampaigns": "最大活動數",
          "descEarnerReward": "支付給完成者的金幣",
          "descHouseMargin": "在每份獎勵之上加收，用於計算名額成本",
          "descVerifyDelay": "開啟貼文後到允許驗證之間的等待時間",
          "descDailyUser": "一般帳戶每日最多任務數",
          "descDailyPremium": "進階帳戶每日最多任務數",
          "descMaxCampaigns": "每位使用者可同時進行的活動數",
          "findUser": "尋找使用者",
          "search": "搜尋",
          "grant": "發放",
          "promote": "提升",
          "ban": "封鎖",
          "unban": "解除封鎖",
          "modeLive": "線上",
          "modeDegraded": "降級模式",
          "settingSaved": "設定已儲存"
        },
        "empty": {
          "tasks": "目前沒有可用任務",
          "refresh": "重新整理以再次查看"
        },
        "misc": {
          "creator": "創作者",
          "slotsLeft": "剩餘名額",
          "you": "你"
        },
        "labels": {
          "accountType": "帳號類型",
          "instagramId": "Instagram ID",
          "costPer": "每人費用",
          "earnerGets": "完成者獲得",
          "yourBalance": "你的餘額",
          "current": "目前"
        },
        "tasks": {
          "like_comment": "按讚 + 留言",
          "full": "追蹤 + 按讚 + 留言",
          "verified": "已驗證",
          "bestValue": "最超值",
          "notVerified": "盡力而為",
          "verifiedHint": "留言能準確證明是誰參與的——並且可以事後複查。",
          "notVerifiedHint": "Instagram 不提供追蹤者或按讚者名單，因此只能計數，無法證明。"
        }
      }
    },
    "bn": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "এড়িয়ে যান",
        "next": "পরবর্তী",
        "getStarted": "🚀 শুরু করুন — বিনামূল্যে",
        "slide1": {
          "title": "Instagram বাড়ান",
          "subtitle": "ফলো করুন, লাইক দিন, মন্তব্য করুন এবং কয়েন উপার্জন করুন।"
        },
        "slide2": {
          "title": "কয়েন উপার্জন করুন",
          "subtitle": "টাস্ক সম্পন্ন করুন এবং তাৎক্ষণিক পুরস্কার পান।"
        },
        "slide3": {
          "title": "ক্যাম্পেইন শুরু করুন",
          "subtitle": "আসল ফলোয়ার পেতে কয়েন খরচ করুন।"
        },
        "slide4": {
          "title": "৫০টি বিনামূল্যে কয়েন",
          "subtitle": "এখনই সাইন আপ করুন এবং ৫০টি বিনামূল্যে কয়েন পান!"
        }
      },
      "common": {
        "loading": "লোড হচ্ছে...",
        "error": "ত্রুটি",
        "success": "সফল",
        "cancel": "বাতিল",
        "delete": "মুছুন",
        "save": "সংরক্ষণ",
        "back": "ফিরে যান",
        "confirm": "নিশ্চিত করুন",
        "done": "সম্পন্ন",
        "ok": "ঠিক আছে",
        "retry": "আবার চেষ্টা করুন",
        "coins": "কয়েন"
      },
      "tabs": {
        "home": "টাস্ক",
        "grow": "বাড়ান",
        "profile": "প্রোফাইল",
        "admin": "অ্যাডমিন"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "একসাথে আপনার সম্প্রদায় বাড়ান",
        "signIn": "Instagram দিয়ে সাইন ইন করুন",
        "disclaimer": "উপার্জন শুরু করতে Instagram অ্যাকাউন্ট সংযুক্ত করুন",
        "failed": "লগইন ব্যর্থ"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "ফলো",
        "like": "লাইক",
        "comment": "মন্তব্য",
        "createCampaign": "ক্যাম্পেইন তৈরি করুন",
        "myCampaigns": "আমার ক্যাম্পেইন",
        "empty": "কোনো টাস্ক নেই\nরিফ্রেশ করতে টানুন",
        "slots": "স্লট বাকি"
      },
      "postDetail": {
        "howToComplete": "কীভাবে সম্পন্ন করবেন",
        "followSteps": "১. প্রোফাইল খুলুন\n২. ফলো করুন\n৩. ফিরে এসে যাচাই করুন",
        "likeSteps": "১. পোস্ট খুলুন\n২. হার্টে ট্যাপ করুন\n৩. ফিরে এসে যাচাই করুন",
        "commentSteps": "১. পোস্ট খুলুন\n২. মন্তব্য করুন\n৩. ফিরে এসে যাচাই করুন",
        "openInstagram": "Instagram-এ খুলুন",
        "verify": "যাচাই করুন এবং উপার্জন করুন",
        "verifying": "যাচাই হচ্ছে...",
        "verified": "যাচাই হয়েছে!",
        "earned": "আপনি {reward} কয়েন উপার্জন করেছেন।",
        "notDetected": "শনাক্ত হয়নি",
        "reward": "কয়েন"
      },
      "createCampaign": {
        "title": "নতুন ক্যাম্পেইন",
        "campaignType": "ক্যাম্পেইনের ধরন",
        "getFollowers": "ফলোয়ার পান",
        "getLikes": "লাইক পান",
        "getComments": "মন্তব্য পান",
        "slots": "স্লট সংখ্যা",
        "selectPost": "পোস্ট নির্বাচন করুন",
        "loadingPosts": "লোড হচ্ছে...",
        "noPosts": "কোনো পোস্ট নেই",
        "create": "ক্যাম্পেইন তৈরি করুন",
        "created": "ক্যাম্পেইন তৈরি হয়েছে!",
        "spent": "আপনি {cost} কয়েন খরচ করেছেন।",
        "error": "ত্রুটি",
        "noSlots": "বৈধ সংখ্যা লিখুন",
        "insufficientCoins": "পর্যাপ্ত কয়েন নেই",
        "needCoins": "আপনার {cost} কয়েন দরকার, আপনার কাছে {balance} আছে।",
        "coins": "কয়েন",
        "perSlot": "/স্লট"
      },
      "myCampaigns": {
        "title": "আমার ক্যাম্পেইন",
        "followers": "ফলোয়ার",
        "likes": "লাইক",
        "comments": "মন্তব্য",
        "slots": "স্লট",
        "done": "সম্পন্ন",
        "reward": "পুরস্কার",
        "pause": "বিরতি",
        "resume": "আবার শুরু",
        "cancel": "বাতিল",
        "paused": "বিরতি",
        "completed": "সম্পন্ন",
        "cancelled": "বাতিল",
        "empty": "এখনো কোনো ক্যাম্পেইন নেই",
        "actionDone": "{action} সফল"
      },
      "profile": {
        "title": "প্রোফাইল",
        "tasks": "সম্পন্ন টাস্ক",
        "campaigns": "ক্যাম্পেইন",
        "myCampaigns": "আমার ক্যাম্পেইন",
        "adminPanel": "অ্যাডমিন প্যানেল",
        "disconnect": "Instagram সংযোগ বিচ্ছিন্ন করুন",
        "signOut": "সাইন আউট",
        "deleteAccount": "অ্যাকাউন্ট মুছুন",
        "deleteConfirm": "এটি পূর্বাবস্থায় ফেরানো যাবে না।",
        "deleteTitle": "অ্যাকাউন্ট মুছুন",
        "transactions": "লেনদেন"
      },
      "admin": {
        "title": "অ্যাডমিন",
        "apiMode": "API মোড",
        "settings": "সেটিংস",
        "save": "সংরক্ষণ",
        "saved": "সংরক্ষিত",
        "users": "ব্যবহারকারী",
        "active": "সক্রিয়",
        "today": "আজ",
        "revenue": "আয়",
        "dailyLimitUser": "দৈনিক সীমা (user)",
        "dailyLimitPremium": "দৈনিক সীমা (premium)",
        "coinsFollow": "কয়েন/ফলো",
        "coinsLike": "কয়েন/লাইক",
        "coinsComment": "কয়েন/মন্তব্য",
        "coinsPerSlot": "কয়েন/স্লট",
        "completionDelay": "বিলম্ব (s)",
        "maxCampaigns": "সর্বোচ্চ ক্যাম্পেইন/user"
      },
      "auth": {
        "signOut": "সাইন আউট",
        "deleteAccount": "অ্যাকাউন্ট মুছুন"
      },
      "language": {
        "title": "ভাষা",
        "select": "ভাষা নির্বাচন করুন",
        "changed": "ভাষা পরিবর্তিত হয়েছে",
        "changedMsg": "অ্যাপের ভাষা আপডেট হয়েছে।"
      },
      "web": {
        "nav": {
          "tasks": "কাজ",
          "grow": "বৃদ্ধি",
          "profile": "প্রোফাইল",
          "admin": "অ্যাডমিন",
          "wallet": "ওয়ালেট"
        },
        "session": {
          "expired": "সেশন শেষ হয়েছে — অনুগ্রহ করে আবার সাইন ইন করুন।",
          "timedOut": "অনুরোধের সময় শেষ",
          "signInTimedOut": "সাইন ইনের সময় শেষ। আবার চেষ্টা করুন।",
          "signInFailed": "সাইন ইন ব্যর্থ"
        },
        "task": {
          "howItWorks": "কীভাবে কাজ করে",
          "backBtn": "← ফিরে যান",
          "openInstagram": "Instagram-এ খুলুন",
          "verify": "যাচাই করুন",
          "verifyIn": "যাচাই করুন ({seconds}সে)",
          "verifying": "যাচাই করা হচ্ছে…",
          "waiting": "আপনার পদক্ষেপের অপেক্ষায়…",
          "baselineHint": "আগে পোস্টটি খুলুন — সার্ভার সেই মুহূর্তে একটি ভিত্তিমান রেকর্ড করে, এবং তার সাপেক্ষেই যাচাই পরিমাপ করা হয়।",
          "notDetected": "পদক্ষেপ এখনও শনাক্ত হয়নি।",
          "waitMore": "{seconds}সে অপেক্ষা করুন",
          "followSteps": [
            "Instagram-এ প্রোফাইল খুলুন",
            "ফলো ট্যাপ করুন",
            "ফিরে এসে যাচাই ট্যাপ করুন"
          ],
          "likeSteps": [
            "Instagram-এ পোস্ট খুলুন",
            "পোস্টে লাইক দিন",
            "ফিরে এসে যাচাই ট্যাপ করুন"
          ],
          "commentSteps": [
            "Instagram-এ পোস্ট খুলুন",
            "একটি প্রকৃত মন্তব্য করুন",
            "ফিরে এসে যাচাই ট্যাপ করুন"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "মূল্য এখনও লোড হয়নি।",
          "enterCount": "আপনি কতজন চান তা লিখুন।",
          "selectPost": "আপনার একটি পোস্ট নির্বাচন করুন।",
          "created": "ক্যাম্পেইন তৈরি হয়েছে — {cost} কয়েন খরচ হয়েছে",
          "cancelTitle": "ক্যাম্পেইন বাতিল করবেন?",
          "cancelConfirm": "ক্যাম্পেইন বাতিল করুন",
          "cancelKeep": "রেখে দিন",
          "cancelled": "বাতিল — {refund} কয়েন ফেরত দেওয়া হয়েছে",
          "actionOk": "ক্যাম্পেইন {action}"
        },
        "admin": {
          "followReward": "ফলো পুরস্কার",
          "likeReward": "লাইক পুরস্কার",
          "commentReward": "মন্তব্য পুরস্কার",
          "houseMargin": "প্ল্যাটফর্ম মার্জিন",
          "verifyDelay": "যাচাই বিলম্ব (সে)",
          "dailyLimitUser": "দৈনিক সীমা — সাধারণ",
          "dailyLimitPremium": "দৈনিক সীমা — প্রিমিয়াম",
          "maxCampaigns": "সর্বোচ্চ ক্যাম্পেইন",
          "descEarnerReward": "যিনি কাজ করেন তাকে দেওয়া কয়েন",
          "descHouseMargin": "স্লট খরচ পেতে প্রতিটি পুরস্কারের উপর যোগ করা হয়",
          "descVerifyDelay": "পোস্ট খোলার পর যাচাইয়ের অনুমতির আগে অপেক্ষা",
          "descDailyUser": "সাধারণ অ্যাকাউন্টে দৈনিক সর্বোচ্চ কাজ",
          "descDailyPremium": "প্রিমিয়াম অ্যাকাউন্টে দৈনিক সর্বোচ্চ কাজ",
          "descMaxCampaigns": "প্রতি ব্যবহারকারীর একসাথে চলা ক্যাম্পেইন",
          "findUser": "ব্যবহারকারী খুঁজুন",
          "search": "খুঁজুন",
          "grant": "প্রদান করুন",
          "promote": "উন্নীত করুন",
          "ban": "নিষিদ্ধ করুন",
          "unban": "নিষেধাজ্ঞা তুলুন",
          "modeLive": "লাইভ",
          "modeDegraded": "সীমিত মোড",
          "settingSaved": "সেটিং সংরক্ষিত"
        },
        "empty": {
          "tasks": "কোনো কাজ উপলব্ধ নেই",
          "refresh": "আবার দেখতে রিফ্রেশ করুন"
        },
        "misc": {
          "creator": "নির্মাতা",
          "slotsLeft": "স্লট বাকি",
          "you": "আপনি"
        },
        "labels": {
          "accountType": "অ্যাকাউন্টের ধরন",
          "instagramId": "Instagram আইডি",
          "costPer": "জনপ্রতি খরচ",
          "earnerGets": "যিনি করেন তিনি পান",
          "yourBalance": "আপনার ব্যালেন্স",
          "current": "বর্তমান"
        },
        "tasks": {
          "like_comment": "লাইক + মন্তব্য",
          "full": "ফলো + লাইক + মন্তব্য",
          "verified": "যাচাইকৃত",
          "bestValue": "সেরা মূল্য",
          "notVerified": "সর্বোত্তম চেষ্টা",
          "verifiedHint": "মন্তব্য ঠিক কে অংশ নিয়েছে তা প্রমাণ করে — এবং পরে যাচাই করা যায়।",
          "notVerifiedHint": "Instagram কে ফলো বা লাইক করেছে তার তালিকা দেয় না: এটি গোনা হয়, প্রমাণ নয়।"
        }
      }
    },
    "ja": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "スキップ",
        "next": "次へ",
        "getStarted": "🚀 始める — 無料",
        "slide1": {
          "title": "Instagramを成長させる",
          "subtitle": "フォロー、いいね、コメントでコインを稼ごう。"
        },
        "slide2": {
          "title": "コインを稼ぐ",
          "subtitle": "タスクをこなして即座に報酬をゲット。"
        },
        "slide3": {
          "title": "キャンペーンを開始",
          "subtitle": "コインを使って本物のフォロワーといいねを獲得。"
        },
        "slide4": {
          "title": "50コイン無料プレゼント",
          "subtitle": "今すぐ登録して50コインを無料でゲット！"
        }
      },
      "common": {
        "loading": "読み込み中...",
        "error": "エラー",
        "success": "成功",
        "cancel": "キャンセル",
        "delete": "削除",
        "save": "保存",
        "back": "戻る",
        "confirm": "確認",
        "done": "完了",
        "ok": "OK",
        "retry": "再試行",
        "coins": "コイン"
      },
      "tabs": {
        "home": "タスク",
        "grow": "成長",
        "profile": "プロフィール",
        "admin": "管理"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "一緒にコミュニティを成長させよう",
        "signIn": "Instagramでサインイン",
        "disclaimer": "コインを稼ぐためInstagramアカウントを連携してください",
        "failed": "ログイン失敗"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "フォロー",
        "like": "いいね",
        "comment": "コメント",
        "createCampaign": "キャンペーン作成",
        "myCampaigns": "マイキャンペーン",
        "empty": "タスクなし\n引っ張って更新",
        "slots": "残りスロット"
      },
      "postDetail": {
        "howToComplete": "完了方法",
        "followSteps": "1. プロフィールを開く\n2. フォローをタップ\n3. 戻って確認",
        "likeSteps": "1. 投稿を開く\n2. ハートをタップ\n3. 戻って確認",
        "commentSteps": "1. 投稿を開く\n2. コメントを残す\n3. 戻って確認",
        "openInstagram": "Instagramで開く",
        "verify": "確認して稼ぐ",
        "verifying": "確認中...",
        "verified": "確認完了！",
        "earned": "{reward}コインを獲得しました。",
        "notDetected": "未検出",
        "reward": "コイン"
      },
      "createCampaign": {
        "title": "新規キャンペーン",
        "campaignType": "キャンペーンタイプ",
        "getFollowers": "フォロワー獲得",
        "getLikes": "いいね獲得",
        "getComments": "コメント獲得",
        "slots": "スロット数",
        "selectPost": "投稿を選択",
        "loadingPosts": "読み込み中...",
        "noPosts": "投稿なし",
        "create": "キャンペーン作成",
        "created": "キャンペーン作成完了！",
        "spent": "{cost}コインを使いました。",
        "error": "エラー",
        "noSlots": "有効な数値を入力",
        "insufficientCoins": "コイン不足",
        "needCoins": "{cost}コインが必要ですが、{balance}しかありません。",
        "coins": "コイン",
        "perSlot": "/スロット"
      },
      "myCampaigns": {
        "title": "マイキャンペーン",
        "followers": "フォロワー",
        "likes": "いいね",
        "comments": "コメント",
        "slots": "スロット",
        "done": "完了",
        "reward": "報酬",
        "pause": "一時停止",
        "resume": "再開",
        "cancel": "キャンセル",
        "paused": "一時停止中",
        "completed": "完了",
        "cancelled": "キャンセル済み",
        "empty": "キャンペーンなし",
        "actionDone": "{action}完了"
      },
      "profile": {
        "title": "プロフィール",
        "tasks": "完了タスク",
        "campaigns": "キャンペーン",
        "myCampaigns": "マイキャンペーン",
        "adminPanel": "管理パネル",
        "disconnect": "Instagram接続を解除",
        "signOut": "サインアウト",
        "deleteAccount": "アカウント削除",
        "deleteConfirm": "この操作は元に戻せません。",
        "deleteTitle": "アカウント削除",
        "transactions": "取引履歴"
      },
      "admin": {
        "title": "管理",
        "apiMode": "APIモード",
        "settings": "設定",
        "save": "保存",
        "saved": "保存しました",
        "users": "ユーザー",
        "active": "アクティブ",
        "today": "本日",
        "revenue": "収益",
        "dailyLimitUser": "1日の上限（ユーザー）",
        "dailyLimitPremium": "1日の上限（プレミアム）",
        "coinsFollow": "コイン/フォロー",
        "coinsLike": "コイン/いいね",
        "coinsComment": "コイン/コメント",
        "coinsPerSlot": "コイン/スロット",
        "completionDelay": "遅延（秒）",
        "maxCampaigns": "最大キャンペーン/ユーザー"
      },
      "auth": {
        "signOut": "サインアウト",
        "deleteAccount": "アカウント削除"
      },
      "language": {
        "title": "言語",
        "select": "言語を選択",
        "changed": "言語が変更されました",
        "changedMsg": "アプリの言語が更新されました。"
      },
      "web": {
        "nav": {
          "tasks": "タスク",
          "grow": "成長",
          "profile": "プロフィール",
          "admin": "管理",
          "wallet": "ウォレット"
        },
        "session": {
          "expired": "セッションの有効期限が切れました — もう一度サインインしてください。",
          "timedOut": "リクエストがタイムアウトしました",
          "signInTimedOut": "サインインがタイムアウトしました。もう一度お試しください。",
          "signInFailed": "サインインに失敗しました"
        },
        "task": {
          "howItWorks": "手順",
          "backBtn": "← 戻る",
          "openInstagram": "Instagram で開く",
          "verify": "確認",
          "verifyIn": "確認（{seconds}秒）",
          "verifying": "確認中…",
          "waiting": "操作をお待ちしています…",
          "baselineHint": "先に投稿を開いてください — サーバーはその時点の基準値を記録し、確認はその基準と比較して行われます。",
          "notDetected": "まだ操作が検出されていません。",
          "waitMore": "あと {seconds} 秒お待ちください",
          "followSteps": [
            "Instagram でプロフィールを開く",
            "フォローをタップ",
            "戻って確認をタップ"
          ],
          "likeSteps": [
            "Instagram で投稿を開く",
            "投稿にいいねする",
            "戻って確認をタップ"
          ],
          "commentSteps": [
            "Instagram で投稿を開く",
            "誠実なコメントを残す",
            "戻って確認をタップ"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "料金がまだ読み込まれていません。",
          "enterCount": "希望する人数を入力してください。",
          "selectPost": "自分の投稿を 1 つ選んでください。",
          "created": "キャンペーンを作成しました — {cost} コイン消費",
          "cancelTitle": "キャンペーンをキャンセルしますか？",
          "cancelConfirm": "キャンペーンをキャンセル",
          "cancelKeep": "続ける",
          "cancelled": "キャンセルしました — {refund} コイン返金",
          "actionOk": "キャンペーンを{action}しました"
        },
        "admin": {
          "followReward": "フォロー報酬",
          "likeReward": "いいね報酬",
          "commentReward": "コメント報酬",
          "houseMargin": "プラットフォーム手数料",
          "verifyDelay": "確認までの待機（秒）",
          "dailyLimitUser": "1日の上限 — 通常",
          "dailyLimitPremium": "1日の上限 — プレミアム",
          "maxCampaigns": "最大キャンペーン数",
          "descEarnerReward": "実行者に支払われるコイン",
          "descHouseMargin": "各報酬に上乗せしてスロット費用を算出します",
          "descVerifyDelay": "投稿を開いてから確認が許可されるまでの待機時間",
          "descDailyUser": "通常アカウントの1日あたり最大タスク数",
          "descDailyPremium": "プレミアムアカウントの1日あたり最大タスク数",
          "descMaxCampaigns": "ユーザーごとの同時キャンペーン数",
          "findUser": "ユーザーを検索",
          "search": "検索",
          "grant": "付与",
          "promote": "昇格",
          "ban": "禁止",
          "unban": "禁止解除",
          "modeLive": "ライブ",
          "modeDegraded": "縮退モード",
          "settingSaved": "設定を保存しました"
        },
        "empty": {
          "tasks": "利用可能なタスクがありません",
          "refresh": "更新して再確認"
        },
        "misc": {
          "creator": "クリエイター",
          "slotsLeft": "残り枠",
          "you": "あなた"
        },
        "labels": {
          "accountType": "アカウント種別",
          "instagramId": "Instagram ID",
          "costPer": "1人あたりの費用",
          "earnerGets": "実行者の受取",
          "yourBalance": "残高",
          "current": "現在"
        },
        "tasks": {
          "like_comment": "いいね + コメント",
          "full": "フォロー + いいね + コメント",
          "verified": "検証済み",
          "bestValue": "一番お得",
          "notVerified": "ベストエフォート",
          "verifiedHint": "コメントは誰が関わったかを正確に証明し、後から再確認もできます。",
          "notVerifiedHint": "Instagram はフォローやいいねをした人の一覧を提供しないため、証明ではなく集計です。"
        }
      }
    },
    "ko": {
      "appName": "InstaBooster",
      "onboarding": {
        "skip": "건너뛰기",
        "next": "다음",
        "getStarted": "🚀 시작하기 — 무료",
        "slide1": {
          "title": "Instagram 성장시키기",
          "subtitle": "팔로우, 좋아요, 댓글로 코인을 벌어보세요."
        },
        "slide2": {
          "title": "코인 획득",
          "subtitle": "작업을 완료하고 즉시 보상을 받으세요."
        },
        "slide3": {
          "title": "캠페인 시작",
          "subtitle": "진짜 팔로워와 좋아요를 위해 코인을 사용하세요."
        },
        "slide4": {
          "title": "50코인 무료 지급",
          "subtitle": "지금 가입하고 50코인을 무료로 받으세요!"
        }
      },
      "common": {
        "loading": "로딩 중...",
        "error": "오류",
        "success": "성공",
        "cancel": "취소",
        "delete": "삭제",
        "save": "저장",
        "back": "뒤로",
        "confirm": "확인",
        "done": "완료",
        "ok": "확인",
        "retry": "다시 시도",
        "coins": "코인"
      },
      "tabs": {
        "home": "작업",
        "grow": "성장",
        "profile": "프로필",
        "admin": "관리"
      },
      "login": {
        "title": "InstaBooster",
        "subtitle": "함께 커뮤니티를 성장시켜요",
        "signIn": "Instagram으로 로그인",
        "disclaimer": "코인을 벌기 위해 Instagram 계정을 연결하세요",
        "failed": "로그인 실패"
      },
      "feed": {
        "title": "InstaBooster",
        "follow": "팔로우",
        "like": "좋아요",
        "comment": "댓글",
        "createCampaign": "캠페인 만들기",
        "myCampaigns": "내 캠페인",
        "empty": "작업 없음\n당겨서 새로고침",
        "slots": "남은 슬롯"
      },
      "postDetail": {
        "howToComplete": "완료 방법",
        "followSteps": "1. 프로필 열기\n2. 팔로우 탭하기\n3. 돌아와서 확인",
        "likeSteps": "1. 게시물 열기\n2. 하트 탭하기\n3. 돌아와서 확인",
        "commentSteps": "1. 게시물 열기\n2. 댓글 남기기\n3. 돌아와서 확인",
        "openInstagram": "Instagram에서 열기",
        "verify": "확인하고 획득",
        "verifying": "확인 중...",
        "verified": "확인 완료!",
        "earned": "{reward}코인을 획득했습니다.",
        "notDetected": "감지되지 않음",
        "reward": "코인"
      },
      "createCampaign": {
        "title": "새 캠페인",
        "campaignType": "캠페인 유형",
        "getFollowers": "팔로워 얻기",
        "getLikes": "좋아요 얻기",
        "getComments": "댓글 얻기",
        "slots": "슬롯 수",
        "selectPost": "게시물 선택",
        "loadingPosts": "로딩 중...",
        "noPosts": "게시물 없음",
        "create": "캠페인 만들기",
        "created": "캠페인이 생성되었습니다!",
        "spent": "{cost}코인을 사용했습니다.",
        "error": "오류",
        "noSlots": "유효한 숫자를 입력하세요",
        "insufficientCoins": "코인 부족",
        "needCoins": "{cost}코인이 필요하지만 {balance}코인만 있습니다.",
        "coins": "코인",
        "perSlot": "/슬롯"
      },
      "myCampaigns": {
        "title": "내 캠페인",
        "followers": "팔로워",
        "likes": "좋아요",
        "comments": "댓글",
        "slots": "슬롯",
        "done": "완료",
        "reward": "보상",
        "pause": "일시정지",
        "resume": "재개",
        "cancel": "취소",
        "paused": "일시정지됨",
        "completed": "완료됨",
        "cancelled": "취소됨",
        "empty": "캠페인 없음",
        "actionDone": "{action} 성공"
      },
      "profile": {
        "title": "프로필",
        "tasks": "완료한 작업",
        "campaigns": "캠페인",
        "myCampaigns": "내 캠페인",
        "adminPanel": "관리자 패널",
        "disconnect": "Instagram 연결 해제",
        "signOut": "로그아웃",
        "deleteAccount": "계정 삭제",
        "deleteConfirm": "이 작업은 되돌릴 수 없습니다.",
        "deleteTitle": "계정 삭제",
        "transactions": "거래 내역"
      },
      "admin": {
        "title": "관리",
        "apiMode": "API 모드",
        "settings": "설정",
        "save": "저장",
        "saved": "저장됨",
        "users": "사용자",
        "active": "활성",
        "today": "오늘",
        "revenue": "수익",
        "dailyLimitUser": "일일 한도 (사용자)",
        "dailyLimitPremium": "일일 한도 (프리미엄)",
        "coinsFollow": "코인/팔로우",
        "coinsLike": "코인/좋아요",
        "coinsComment": "코인/댓글",
        "coinsPerSlot": "코인/슬롯",
        "completionDelay": "지연 (초)",
        "maxCampaigns": "최대 캠페인/사용자"
      },
      "auth": {
        "signOut": "로그아웃",
        "deleteAccount": "계정 삭제"
      },
      "language": {
        "title": "언어",
        "select": "언어 선택",
        "changed": "언어가 변경되었습니다",
        "changedMsg": "앱 언어가 업데이트되었습니다."
      },
      "web": {
        "nav": {
          "tasks": "작업",
          "grow": "성장",
          "profile": "프로필",
          "admin": "관리자",
          "wallet": "지갑"
        },
        "session": {
          "expired": "세션이 만료되었습니다 — 다시 로그인해 주세요.",
          "timedOut": "요청 시간이 초과되었습니다",
          "signInTimedOut": "로그인 시간이 초과되었습니다. 다시 시도해 주세요.",
          "signInFailed": "로그인 실패"
        },
        "task": {
          "howItWorks": "진행 방법",
          "backBtn": "← 뒤로",
          "openInstagram": "Instagram에서 열기",
          "verify": "확인",
          "verifyIn": "확인 ({seconds}초)",
          "verifying": "확인 중…",
          "waiting": "동작을 기다리는 중…",
          "baselineHint": "먼저 게시물을 여세요 — 서버가 그 시점의 기준값을 기록하고, 확인은 그 기준과 비교하여 측정됩니다.",
          "notDetected": "아직 동작이 감지되지 않았습니다.",
          "waitMore": "{seconds}초 기다려 주세요",
          "followSteps": [
            "Instagram에서 프로필 열기",
            "팔로우 누르기",
            "돌아와서 확인 누르기"
          ],
          "likeSteps": [
            "Instagram에서 게시물 열기",
            "게시물에 좋아요 누르기",
            "돌아와서 확인 누르기"
          ],
          "commentSteps": [
            "Instagram에서 게시물 열기",
            "진심 어린 댓글 남기기",
            "돌아와서 확인 누르기"
          ]
        },
        "campaign": {
          "pricingNotLoaded": "가격이 아직 로드되지 않았습니다.",
          "enterCount": "원하는 인원 수를 입력하세요.",
          "selectPost": "게시물 중 하나를 선택하세요.",
          "created": "캠페인 생성됨 — {cost} 코인 사용",
          "cancelTitle": "캠페인을 취소할까요?",
          "cancelConfirm": "캠페인 취소",
          "cancelKeep": "유지하기",
          "cancelled": "취소됨 — {refund} 코인 환불",
          "actionOk": "캠페인 {action}"
        },
        "admin": {
          "followReward": "팔로우 보상",
          "likeReward": "좋아요 보상",
          "commentReward": "댓글 보상",
          "houseMargin": "플랫폼 수수료",
          "verifyDelay": "확인 지연 (초)",
          "dailyLimitUser": "일일 한도 — 일반",
          "dailyLimitPremium": "일일 한도 — 프리미엄",
          "maxCampaigns": "최대 캠페인 수",
          "descEarnerReward": "수행자에게 지급되는 코인",
          "descHouseMargin": "슬롯 비용을 계산하기 위해 각 보상에 더해집니다",
          "descVerifyDelay": "게시물을 연 후 확인이 허용되기까지의 대기 시간",
          "descDailyUser": "일반 계정의 하루 최대 작업 수",
          "descDailyPremium": "프리미엄 계정의 하루 최대 작업 수",
          "descMaxCampaigns": "사용자당 동시 진행 캠페인 수",
          "findUser": "사용자 찾기",
          "search": "검색",
          "grant": "지급",
          "promote": "승격",
          "ban": "차단",
          "unban": "차단 해제",
          "modeLive": "실시간",
          "modeDegraded": "축소 모드",
          "settingSaved": "설정이 저장되었습니다"
        },
        "empty": {
          "tasks": "사용 가능한 작업이 없습니다",
          "refresh": "새로고침하여 다시 확인"
        },
        "misc": {
          "creator": "크리에이터",
          "slotsLeft": "남은 자리",
          "you": "나"
        },
        "labels": {
          "accountType": "계정 유형",
          "instagramId": "Instagram ID",
          "costPer": "1인당 비용",
          "earnerGets": "수행자 지급",
          "yourBalance": "내 잔액",
          "current": "현재"
        },
        "tasks": {
          "like_comment": "좋아요 + 댓글",
          "full": "팔로우 + 좋아요 + 댓글",
          "verified": "검증됨",
          "bestValue": "최고의 가치",
          "notVerified": "최선 노력",
          "verifiedHint": "댓글은 누가 참여했는지 정확히 증명하며 나중에 다시 확인할 수 있습니다.",
          "notVerifiedHint": "Instagram은 팔로우하거나 좋아요를 누른 사람의 목록을 제공하지 않아 집계일 뿐 증명이 아닙니다."
        }
      }
    }
  };

  var STORAGE_KEY = '_lang';

  function detect() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && T[saved]) return saved;
    } catch (e) {}
    var navs = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || 'en'];
    for (var i = 0; i < navs.length; i++) {
      var tag = String(navs[i] || '');
      if (T[tag]) return tag;
      var lo = tag.toLowerCase();
      // Chinese needs script-aware mapping: zh-Hant/zh-TW/zh-HK -> Traditional, everything else Simplified.
      if (lo.indexOf('zh-tw') === 0 || lo.indexOf('zh-hant') === 0 || lo.indexOf('zh-hk') === 0) return 'zh-TW';
      if (lo.indexOf('zh') === 0) return 'zh-CN';
      var base = tag.split('-')[0];
      if (T[base]) return base;
    }
    return 'en';
  }

  var current = detect();

  function get(lang, path) {
    var node = T[lang];
    var parts = path.split('.');
    for (var i = 0; i < parts.length; i++) {
      if (node === null || node === undefined || typeof node !== 'object') return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  // t('a.b.c', { name: 'x' }) — falls back to English, then to the key itself, so a missing
  // string can never surface as "undefined" in the UI. Returns arrays as-is (step lists).
  function t(path, vars) {
    var v = get(current, path);
    if (v === undefined) v = get('en', path);
    if (v === undefined) return path;
    if (Array.isArray(v)) return v;
    if (typeof v !== 'string') return v;
    if (vars) {
      v = v.replace(/\{(\w+)\}/g, function (m, k) {
        return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m;
      });
    }
    return v;
  }

  function setLang(lang) {
    if (!T[lang]) return false;
    current = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyDir();
    return true;
  }

  // Arabic needs dir="rtl" on <html>. lang is set too so the browser picks correct fonts.
  // Called on boot and on every language change.
  function applyDir() {
    var meta = LANGS[current] || LANGS.en;
    try {
      document.documentElement.setAttribute('lang', current);
      document.documentElement.setAttribute('dir', meta.rtl ? 'rtl' : 'ltr');
    } catch (e) {}
  }

  applyDir();

  global.I18N = {
    t: t,
    setLang: setLang,
    getLang: function () { return current; },
    isRTL: function () { return !!(LANGS[current] && LANGS[current].rtl); },
    languages: LANGS,
    applyDir: applyDir
  };
  global.t = t;
})(window);

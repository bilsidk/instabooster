export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Ignorer", next: "Suivant", getStarted: "🚀 Commencer — C'est gratuit",
    slide1: { title: "Développez Instagram", subtitle: "Suivez, aimez et commentez pour gagner des pièces." },
    slide2: { title: "Gagnez des pièces", subtitle: "Complétez des tâches et soyez récompensé instantanément." },
    slide3: { title: "Lancez des campagnes", subtitle: "Dépensez vos pièces pour obtenir de vrais abonnés." },
    slide4: { title: "50 pièces offertes", subtitle: "Inscrivez-vous et recevez 50 pièces gratuites!" }
  },
  common: {
    loading: "Chargement...", error: "Erreur", success: "Succès",
    cancel: "Annuler", delete: "Supprimer", save: "Enregistrer", back: "Retour",
    confirm: "Confirmer", done: "Terminé", ok: "OK", retry: "Réessayer", coins: "pièces"
  },
  tabs: { home: "Tâches", grow: "Booster", profile: "Profil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Faites grandir votre communauté ensemble",
    signIn: "Réessayer",
    disclaimer: "Impossible de joindre le serveur. Vérifiez votre connexion.",
    failed: "Échec de connexion"
  },
  feed: {
    title: "InstaBooster", follow: "Suivre", like: "Aimer", comment: "Commenter",
    createCampaign: "Créer une campagne", myCampaigns: "Mes campagnes",
    empty: "Aucune tâche disponible\nTirer pour actualiser", slots: "places restantes"
  },
  postDetail: {
    autoPayHint: "Faites-le dans l'appli qui s'ouvre — vous serez payé automatiquement dès que c'est fait.",
    howToComplete: "Comment compléter",
    followSteps: "1. Ouvrez le profil\n2. Appuyez sur Suivre\n3. Revenez et vérifiez",
    likeSteps: "1. Ouvrez la publication\n2. Appuyez sur le cœur\n3. Revenez et vérifiez",
    commentSteps: "1. Ouvrez la publication\n2. Laissez un commentaire\n3. Revenez et vérifiez",
    openInstagram: "Ouvrir dans Instagram", verify: "Vérifier et gagner",
    verifying: "Vérification...", verified: "Vérifié!",
    earned: "Vous avez gagné {reward} pièces.", notDetected: "Non détecté", reward: "pièces"
  },
  createCampaign: {
    growAccount: "Quel compte faire croître ?", addAccount: "Ajouter un compte", addAccountHint: "Saisissez le nom d'utilisateur Instagram", pickAccount: "Choisissez un compte", you: "vous",
    pastePost: "Collez le lien de votre publication", pastePostHint: "Ouvrez votre publication sur Instagram, appuyez sur ⋯ → Copier le lien, puis collez-le ici.",
    title: "Nouvelle campagne", campaignType: "Type de campagne",
    getFollowers: "Abonnés", getLikes: "J'aime", getComments: "Commentaires",
    likeComment: "J'aime + Commentaire",
    full: "Abonnement + J'aime + Commentaire",
    verified: "Vérifié",
    bestEffort: "Au mieux",
    verifiedHint: "Le commentaire prouve exactement qui a interagi — et peut être revérifié.",
    bestEffortHint: "Instagram ne fournit aucune liste des abonnés ou des j'aime : c'est compté, pas prouvé.",
    slots: "Nombre de places", selectPost: "Sélectionner une publication",
    loadingPosts: "Chargement...", noPosts: "Aucune publication",
    create: "Créer la campagne", created: "Campagne créée!",
    spent: "Vous avez dépensé {cost} pièces.", error: "Erreur",
    noSlots: "Entrez un nombre valide", insufficientCoins: "Pièces insuffisantes",
    needCoins: "Vous avez besoin de {cost} pièces mais avez {balance}.", coins: "pièces", perSlot: "/place"
  },
  myCampaigns: {
    newCampaign: "Nouvelle campagne",
    title: "Mes campagnes", followers: "Abonnés", likes: "J'aime", comments: "Commentaires",
    slots: "Places", done: "Terminé", reward: "Récompense", pause: "Pause", resume: "Reprendre",
    cancel: "Annuler", paused: "en pause", completed: "terminée", cancelled: "annulée",
    empty: "Aucune campagne", actionDone: "{action} réussi"
  },
  profile: {
    report: "Signaler un problème",
    title: "Profil", tasks: "Tâches effectuées", campaigns: "Campagnes",
    myCampaigns: "Mes campagnes", adminPanel: "Panneau admin",
    disconnect: "Déconnecter Instagram", signOut: "Se déconnecter",
    deleteAccount: "Supprimer le compte", deleteConfirm: "Cette action est irréversible.",
    deleteTitle: "Supprimer le compte"
  },
  admin: {
    title: "Admin", apiMode: "Mode API", settings: "Paramètres", save: "Enregistrer",
    saved: "Enregistré", users: "Utilisateurs", active: "Actif", today: "Aujourd'hui", revenue: "Revenus",
    dailyLimitUser: "Limite quotidienne (user)", dailyLimitPremium: "Limite quotidienne (premium)",
    coinsFollow: "Pièces/Suivi", coinsLike: "Pièces/J'aime", coinsComment: "Pièces/Commentaire",
    coinsPerSlot: "Pièces/place", completionDelay: "Délai (s)", maxCampaigns: "Max campagnes/user"
  },
  auth: { signOut: "Se déconnecter", deleteAccount: "Supprimer le compte" },
  language: {
    title: "Langue", select: "Choisir la langue",
    changed: "Langue modifiée", changedMsg: "La langue de l'application a été mise à jour."
  },
  webview: {
    paid: "+{coins} pièces gagnées !",
    step_follow: "S’abonner", step_like: "J’aime", step_comment: "Commenter",
    stepDone: "fait", stepWaiting: "en attente",
    waiting: "En attente de l’action…", detected: "Action détectée ✓",
    done: "Terminé", openHere: "Faites-le ici"
  }
};

export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Überspringen", next: "Weiter", getStarted: "🚀 Loslegen — Kostenlos",
    slide1: { title: "Instagram wachsen lassen", subtitle: "Folge, like und kommentiere, um Münzen zu verdienen." },
    slide2: { title: "Münzen verdienen", subtitle: "Erledige Aufgaben und erhalte sofort Belohnungen." },
    slide3: { title: "Kampagnen starten", subtitle: "Gib Münzen aus für echte Follower und Likes." },
    slide4: { title: "50 Münzen geschenkt", subtitle: "Registriere dich und erhalte 50 kostenlose Münzen!" }
  },
  common: {
    loading: "Laden...", error: "Fehler", success: "Erfolg",
    cancel: "Abbrechen", delete: "Löschen", save: "Speichern", back: "Zurück",
    confirm: "Bestätigen", done: "Fertig", ok: "OK", retry: "Erneut versuchen", coins: "Münzen"
  },
  tabs: { home: "Aufgaben", grow: "Wachsen", profile: "Profil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Wachse gemeinsam mit deiner Community",
    signIn: "Erneut versuchen",
    disclaimer: "Server nicht erreichbar. Prüfe deine Verbindung.",
    failed: "Anmeldung fehlgeschlagen"
  },
  feed: {
    title: "InstaBooster", follow: "Folgen", like: "Liken", comment: "Kommentieren",
    createCampaign: "Kampagne erstellen", myCampaigns: "Meine Kampagnen",
    empty: "Keine Aufgaben verfügbar\nZiehen zum Aktualisieren", slots: "Plätze übrig"
  },
  postDetail: {
    autoPayHint: "Erledige es in der App, die sich öffnet — du wirst automatisch bezahlt, sobald es fertig ist.",
    howToComplete: "So wird es erledigt",
    followSteps: "1. Profil öffnen\n2. Auf Folgen tippen\n3. Zurückkehren und verifizieren",
    likeSteps: "1. Beitrag öffnen\n2. Auf das Herz tippen\n3. Zurückkehren und verifizieren",
    commentSteps: "1. Beitrag öffnen\n2. Kommentar hinterlassen\n3. Zurückkehren und verifizieren",
    openInstagram: "In Instagram öffnen", verify: "Verifizieren & Verdienen",
    verifying: "Wird verifiziert...", verified: "Verifiziert!",
    earned: "Du hast {reward} Münzen verdient.", notDetected: "Nicht erkannt", reward: "Münzen"
  },
  createCampaign: {
    growAccount: "Welches Konto wachsen lassen?", addAccount: "Konto hinzufügen", addAccountHint: "Instagram-Benutzernamen eingeben", pickAccount: "Wähle ein Konto", you: "du",
    pastePost: "Füge den Link deines Beitrags ein", pastePostHint: "Öffne deinen Beitrag in Instagram, tippe auf ⋯ → Link kopieren und füge ihn hier ein.",
    title: "Neue Kampagne", campaignType: "Kampagnentyp",
    getFollowers: "Follower gewinnen", getLikes: "Likes gewinnen", getComments: "Kommentare gewinnen",
    likeComment: "Like + Kommentar",
    full: "Folgen + Like + Kommentar",
    verified: "Verifiziert",
    bestEffort: "Nach bestem Bemühen",
    verifiedHint: "Der Kommentar beweist genau, wer interagiert hat — und ist später überprüfbar.",
    bestEffortHint: "Instagram liefert keine Liste der Follower oder Likes: gezählt, nicht bewiesen.",
    slots: "Anzahl der Plätze", selectPost: "Beitrag auswählen",
    loadingPosts: "Lädt...", noPosts: "Keine Beiträge",
    create: "Kampagne erstellen", created: "Kampagne erstellt!",
    spent: "Du hast {cost} Münzen ausgegeben.", error: "Fehler",
    noSlots: "Gültige Anzahl eingeben", insufficientCoins: "Nicht genug Münzen",
    needCoins: "Du brauchst {cost} Münzen, hast aber {balance}.", coins: "Münzen", perSlot: "/Platz"
  },
  myCampaigns: {
    newCampaign: "Neue Kampagne",
    title: "Meine Kampagnen", followers: "Follower", likes: "Likes", comments: "Kommentare",
    slots: "Plätze", done: "Fertig", reward: "Belohnung", pause: "Pause", resume: "Fortsetzen",
    cancel: "Abbrechen", paused: "pausiert", completed: "abgeschlossen", cancelled: "abgebrochen",
    empty: "Noch keine Kampagnen", actionDone: "{action} erfolgreich"
  },
  profile: {
    report: "Ein Problem melden",
    title: "Profil", tasks: "Abgeschlossene Aufgaben", campaigns: "Kampagnen",
    myCampaigns: "Meine Kampagnen", adminPanel: "Admin-Panel",
    disconnect: "Instagram trennen", signOut: "Abmelden",
    deleteAccount: "Konto löschen", deleteConfirm: "Dies kann nicht rückgängig gemacht werden.",
    deleteTitle: "Konto löschen"
  },
  admin: {
    title: "Admin", apiMode: "API-Modus", settings: "Einstellungen", save: "Speichern",
    saved: "Gespeichert", users: "Benutzer", active: "Aktiv", today: "Heute", revenue: "Einnahmen",
    dailyLimitUser: "Tageslimit (user)", dailyLimitPremium: "Tageslimit (premium)",
    coinsFollow: "Münzen/Folgen", coinsLike: "Münzen/Like", coinsComment: "Münzen/Kommentar",
    coinsPerSlot: "Münzen/Platz", completionDelay: "Verzögerung (s)", maxCampaigns: "Max Kampagnen/user"
  },
  auth: { signOut: "Abmelden", deleteAccount: "Konto löschen" },
  language: {
    title: "Sprache", select: "Sprache auswählen",
    changed: "Sprache geändert", changedMsg: "Die App-Sprache wurde aktualisiert."
  },
  webview: {
    paid: "+{coins} Münzen verdient!",
    step_follow: "Folgen", step_like: "Gefällt mir", step_comment: "Kommentieren",
    stepDone: "erledigt", stepWaiting: "wartet",
    waiting: "Warte auf die Aktion…", detected: "Aktion erkannt ✓",
    done: "Fertig", openHere: "Hier erledigen"
  }
};

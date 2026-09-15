export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Atla", next: "İleri", getStarted: "🚀 Başla — Ücretsiz",
    slide1: { title: "Instagram'ı Büyüt", subtitle: "Takip et, beğen ve yorum yap, jeton kazan." },
    slide2: { title: "Jeton Kazan", subtitle: "Görevleri tamamla ve anında ödüllerini al." },
    slide3: { title: "Kampanya Başlat", subtitle: "Gerçek takipçiler ve beğeniler için jeton harca." },
    slide4: { title: "50 Jeton Hediye", subtitle: "Şimdi kayıt ol ve 50 ücretsiz jeton kazan!" }
  },
  common: {
    loading: "Yükleniyor...", error: "Hata", success: "Başarı",
    cancel: "İptal", delete: "Sil", save: "Kaydet", back: "Geri",
    confirm: "Onayla", done: "Tamam", ok: "Tamam", retry: "Tekrar Dene", coins: "jeton"
  },
  tabs: { home: "Görevler", grow: "Büyüt", profile: "Profil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Topluluğunu birlikte büyüt",
    signIn: "Tekrar dene",
    disclaimer: "Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.",
    failed: "Giriş Başarısız"
  },
  feed: {
    title: "InstaBooster", follow: "Takip Et", like: "Beğen", comment: "Yorum Yap",
    createCampaign: "Kampanya Oluştur", myCampaigns: "Kampanyalarım",
    empty: "Görev yok\nYenilemek için çek", slots: "yer kaldı"
  },
  postDetail: {
    autoPayHint: "Açılan uygulamada yap — tamamlanır tamamlanmaz otomatik ödenir.",
    howToComplete: "Nasıl Tamamlanır",
    followSteps: "1. Profili aç\n2. Takip Et'e dokun\n3. Geri dön ve doğrula",
    likeSteps: "1. Gönderiyi aç\n2. Kalbe dokun\n3. Geri dön ve doğrula",
    commentSteps: "1. Gönderiyi aç\n2. Yorum bırak\n3. Geri dön ve doğrula",
    openInstagram: "Instagram'da Aç", verify: "Doğrula ve Kazan",
    verifying: "Doğrulanıyor...", verified: "Doğrulandı!",
    earned: "{reward} jeton kazandın.", notDetected: "Tespit Edilmedi", reward: "jeton"
  },
  createCampaign: {
    growAccount: "Hangi hesap büyüsün?", addAccount: "Hesap ekle", addAccountHint: "Instagram kullanıcı adını girin", pickAccount: "Bir hesap seç", you: "sen",
    pastePost: "Gönderi bağlantını yapıştır", pastePostHint: "Gönderini Instagram'da aç, ⋯ → Bağlantıyı kopyala'ya dokun ve buraya yapıştır.",
    title: "Yeni Kampanya", campaignType: "Kampanya Türü",
    getFollowers: "Takipçi Al", getLikes: "Beğeni Al", getComments: "Yorum Al",
    likeComment: "Beğeni + Yorum",
    full: "Takip + Beğeni + Yorum",
    verified: "Doğrulanmış",
    bestEffort: "Tahmini",
    verifiedHint: "Yorum kimin etkileşime girdiğini kesin kanıtlar — sonradan da denetlenebilir.",
    bestEffortHint: "Instagram kimin takip ettiğini veya beğendiğini listelemez; sayılır, kanıtlanmaz.",
    slots: "Yer Sayısı", selectPost: "Gönderi Seç",
    loadingPosts: "Yükleniyor...", noPosts: "Gönderi yok",
    create: "Kampanya Oluştur", created: "Kampanya Oluşturuldu!",
    spent: "{cost} jeton harcadın.", error: "Hata",
    noSlots: "Geçerli bir sayı girin", insufficientCoins: "Yetersiz Jeton",
    needCoins: "{cost} jetona ihtiyacın var, {balance} jetonun var.", coins: "jeton", perSlot: "/yer"
  },
  myCampaigns: {
    newCampaign: "Yeni Kampanya",
    title: "Kampanyalarım", followers: "Takipçiler", likes: "Beğeniler", comments: "Yorumlar",
    slots: "Yerler", done: "Tamam", reward: "Ödül", pause: "Duraklat", resume: "Devam Et",
    cancel: "İptal", paused: "duraklatıldı", completed: "tamamlandı", cancelled: "iptal edildi",
    empty: "Henüz kampanya yok", actionDone: "{action} başarılı"
  },
  profile: {
    report: "Bir sorunu bildir",
    title: "Profil", tasks: "Tamamlanan Görevler", campaigns: "Kampanyalar",
    myCampaigns: "Kampanyalarım", adminPanel: "Yönetici Paneli",
    disconnect: "Instagram Bağlantısını Kes", signOut: "Çıkış Yap",
    deleteAccount: "Hesabı Sil", deleteConfirm: "Bu işlem geri alınamaz.",
    deleteTitle: "Hesabı Sil"
  },
  admin: {
    title: "Admin", apiMode: "API Modu", settings: "Ayarlar", save: "Kaydet",
    saved: "Kaydedildi", users: "Kullanıcılar", active: "Aktif", today: "Bugün", revenue: "Gelir",
    dailyLimitUser: "Günlük Limit (user)", dailyLimitPremium: "Günlük Limit (premium)",
    coinsFollow: "Jeton/Takip", coinsLike: "Jeton/Beğeni", coinsComment: "Jeton/Yorum",
    coinsPerSlot: "Jeton/yer", completionDelay: "Gecikme (s)", maxCampaigns: "Maks kampanya/user"
  },
  auth: { signOut: "Çıkış Yap", deleteAccount: "Hesabı Sil" },
  language: {
    title: "Dil", select: "Dil Seç",
    changed: "Dil Değiştirildi", changedMsg: "Uygulama dili güncellendi."
  },
  webview: {
    paid: "+{coins} coşun kazanıldı!",
    step_follow: "Takip et", step_like: "Beğen", step_comment: "Yorum yap",
    stepDone: "tamam", stepWaiting: "bekleniyor",
    waiting: "İşlem bekleniyor…", detected: "İşlem algılandı ✓",
    done: "Tamam", openHere: "Burada yap"
  }
};

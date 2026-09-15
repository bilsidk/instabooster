export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Lewati", next: "Berikutnya", getStarted: "🚀 Mulai — Gratis",
    slide1: { title: "Kembangkan Instagram", subtitle: "Ikuti, sukai, dan komentari untuk mendapatkan koin." },
    slide2: { title: "Dapatkan Koin", subtitle: "Selesaikan tugas dan dapatkan hadiah seketika." },
    slide3: { title: "Luncurkan Kampanye", subtitle: "Gunakan koin untuk mendapatkan pengikut nyata." },
    slide4: { title: "50 Koin Gratis", subtitle: "Daftar sekarang dan dapatkan 50 koin gratis!" }
  },
  common: {
    loading: "Memuat...", error: "Kesalahan", success: "Berhasil",
    cancel: "Batal", delete: "Hapus", save: "Simpan", back: "Kembali",
    confirm: "Konfirmasi", done: "Selesai", ok: "OK", retry: "Coba Lagi", coins: "koin"
  },
  tabs: { home: "Tugas", grow: "Tumbuh", profile: "Profil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Kembangkan komunitas bersama",
    signIn: "Coba lagi",
    disclaimer: "Tidak dapat menghubungi server. Periksa koneksi Anda.",
    failed: "Login Gagal"
  },
  feed: {
    title: "InstaBooster", follow: "Ikuti", like: "Suka", comment: "Komentar",
    createCampaign: "Buat Kampanye", myCampaigns: "Kampanye Saya",
    empty: "Tidak ada tugas\nTarik untuk muat ulang", slots: "slot tersisa"
  },
  postDetail: {
    autoPayHint: "Lakukan di aplikasi yang terbuka — kamu dibayar otomatis begitu selesai.",
    howToComplete: "Cara Menyelesaikan",
    followSteps: "1. Buka profil\n2. Ketuk Ikuti\n3. Kembali dan verifikasi",
    likeSteps: "1. Buka postingan\n2. Ketuk hati\n3. Kembali dan verifikasi",
    commentSteps: "1. Buka postingan\n2. Tinggalkan komentar\n3. Kembali dan verifikasi",
    openInstagram: "Buka di Instagram", verify: "Verifikasi & Dapatkan",
    verifying: "Memverifikasi...", verified: "Terverifikasi!",
    earned: "Anda mendapat {reward} koin.", notDetected: "Tidak Terdeteksi", reward: "koin"
  },
  createCampaign: {
    growAccount: "Kembangkan akun mana?", addAccount: "Tambah akun", addAccountHint: "Masukkan username Instagram", pickAccount: "Pilih akun", you: "kamu",
    pastePost: "Tempel tautan postingan", pastePostHint: "Buka postinganmu di Instagram, ketuk ⋯ → Salin tautan, lalu tempel di sini.",
    title: "Kampanye Baru", campaignType: "Jenis Kampanye",
    getFollowers: "Dapatkan Pengikut", getLikes: "Dapatkan Suka", getComments: "Dapatkan Komentar",
    likeComment: "Suka + Komentar",
    full: "Ikuti + Suka + Komentar",
    verified: "Terverifikasi",
    bestEffort: "Upaya terbaik",
    verifiedHint: "Komentar membuktikan siapa yang terlibat — dan bisa diperiksa ulang.",
    bestEffortHint: "Instagram tidak memberi daftar siapa yang mengikuti atau menyukai: dihitung, bukan dibuktikan.",
    slots: "Jumlah Slot", selectPost: "Pilih Postingan",
    loadingPosts: "Memuat...", noPosts: "Tidak ada postingan",
    create: "Buat Kampanye", created: "Kampanye Dibuat!",
    spent: "Anda menghabiskan {cost} koin.", error: "Kesalahan",
    noSlots: "Masukkan jumlah yang valid", insufficientCoins: "Koin Tidak Cukup",
    needCoins: "Anda perlu {cost} koin, memiliki {balance}.", coins: "koin", perSlot: "/slot"
  },
  myCampaigns: {
    newCampaign: "Kampanye Baru",
    title: "Kampanye Saya", followers: "Pengikut", likes: "Suka", comments: "Komentar",
    slots: "Slot", done: "Selesai", reward: "Hadiah", pause: "Jeda", resume: "Lanjutkan",
    cancel: "Batal", paused: "dijeda", completed: "selesai", cancelled: "dibatalkan",
    empty: "Belum ada kampanye", actionDone: "{action} berhasil"
  },
  profile: {
    report: "Laporkan masalah",
    title: "Profil", tasks: "Tugas Selesai", campaigns: "Kampanye",
    myCampaigns: "Kampanye Saya", adminPanel: "Panel Admin",
    disconnect: "Putuskan Instagram", signOut: "Keluar",
    deleteAccount: "Hapus Akun", deleteConfirm: "Ini tidak bisa dibatalkan.",
    deleteTitle: "Hapus Akun"
  },
  admin: {
    title: "Admin", apiMode: "Mode API", settings: "Pengaturan", save: "Simpan",
    saved: "Disimpan", users: "Pengguna", active: "Aktif", today: "Hari ini", revenue: "Pendapatan",
    dailyLimitUser: "Batas Harian (user)", dailyLimitPremium: "Batas Harian (premium)",
    coinsFollow: "Koin/Ikut", coinsLike: "Koin/Suka", coinsComment: "Koin/Komentar",
    coinsPerSlot: "Koin/slot", completionDelay: "Penundaan (s)", maxCampaigns: "Maks kampanye/user"
  },
  auth: { signOut: "Keluar", deleteAccount: "Hapus Akun" },
  language: {
    title: "Bahasa", select: "Pilih Bahasa",
    changed: "Bahasa Diubah", changedMsg: "Bahasa aplikasi telah diperbarui."
  },
  webview: {
    paid: "+{coins} koin diperoleh!",
    step_follow: "Ikuti", step_like: "Suka", step_comment: "Komentar",
    stepDone: "selesai", stepWaiting: "menunggu",
    waiting: "Menunggu tindakan…", detected: "Tindakan terdeteksi ✓",
    done: "Selesai", openHere: "Lakukan di sini"
  }
};

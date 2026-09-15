export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "跳過", next: "下一步", getStarted: "🚀 開始 — 免費",
    slide1: { title: "發展Instagram", subtitle: "追蹤、按讚和留言來賺取金幣。" },
    slide2: { title: "賺取金幣", subtitle: "完成任務立即獲得獎勵。" },
    slide3: { title: "發起活動", subtitle: "花費金幣獲得真實粉絲和按讚。" },
    slide4: { title: "免費獲得50金幣", subtitle: "立即註冊獲得50枚免費金幣！" }
  },
  common: {
    loading: "載入中...", error: "錯誤", success: "成功",
    cancel: "取消", delete: "刪除", save: "儲存", back: "返回",
    confirm: "確認", done: "完成", ok: "好的", retry: "重試", coins: "金幣"
  },
  tabs: { home: "任務", grow: "成長", profile: "個人", admin: "管理" },
  login: {
    title: "InstaBooster", subtitle: "一起發展你的社群",
    signIn: "重試",
    disclaimer: "無法連接伺服器。請檢查網路。",
    failed: "登入失敗"
  },
  feed: {
    title: "InstaBooster", follow: "追蹤", like: "按讚", comment: "留言",
    createCampaign: "建立活動", myCampaigns: "我的活動",
    empty: "沒有任務\n下拉更新", slots: "剩餘名額"
  },
  postDetail: {
    autoPayHint: "在開啟的頁面中完成 — 完成後會自動發放獎勵。",
    howToComplete: "如何完成",
    followSteps: "1. 開啟主頁\n2. 點擊追蹤\n3. 返回並驗證",
    likeSteps: "1. 開啟貼文\n2. 點擊愛心\n3. 返回並驗證",
    commentSteps: "1. 開啟貼文\n2. 留下留言\n3. 返回並驗證",
    openInstagram: "在Instagram中開啟", verify: "驗證並賺取",
    verifying: "驗證中...", verified: "已驗證！",
    earned: "你賺到了{reward}金幣。", notDetected: "未偵測到", reward: "金幣"
  },
  createCampaign: {
    growAccount: "要增長哪個帳號？", addAccount: "新增帳號", addAccountHint: "輸入 Instagram 用戶名", pickAccount: "選擇一個帳號", you: "你",
    pastePost: "貼上你的貼文連結", pastePostHint: "在 Instagram 中開啟你的貼文，點擊 ⋯ → 複製連結，然後貼上這裡。",
    title: "新活動", campaignType: "活動類型",
    getFollowers: "獲取粉絲", getLikes: "獲取按讚", getComments: "獲取留言",
    likeComment: "按讚 + 留言",
    full: "追蹤 + 按讚 + 留言",
    verified: "已驗證",
    bestEffort: "盡力而為",
    verifiedHint: "留言能準確證明是誰參與的——並且可以事後複查。",
    bestEffortHint: "Instagram 不提供追蹤者或按讚者名單，因此只能計數，無法證明。",
    slots: "名額數量", selectPost: "選擇貼文",
    loadingPosts: "載入中...", noPosts: "沒有貼文",
    create: "建立活動", created: "活動已建立！",
    spent: "你花了{cost}金幣。", error: "錯誤",
    noSlots: "請輸入有效數量", insufficientCoins: "金幣不足",
    needCoins: "需要{cost}金幣，你有{balance}。", coins: "金幣", perSlot: "/名額"
  },
  myCampaigns: {
    newCampaign: "新增活動",
    title: "我的活動", followers: "粉絲", likes: "按讚", comments: "留言",
    slots: "名額", done: "完成", reward: "獎勵", pause: "暫停", resume: "恢復",
    cancel: "取消", paused: "已暫停", completed: "已完成", cancelled: "已取消",
    empty: "暫無活動", actionDone: "{action}成功"
  },
  profile: {
    report: "檢舉問題",
    title: "個人資料", tasks: "已完成任務", campaigns: "活動",
    myCampaigns: "我的活動", adminPanel: "管理面板",
    disconnect: "中斷Instagram", signOut: "登出",
    deleteAccount: "刪除帳號", deleteConfirm: "此操作無法撤銷。",
    deleteTitle: "刪除帳號"
  },
  admin: {
    title: "管理", apiMode: "API模式", settings: "設定", save: "儲存",
    saved: "已儲存", users: "用戶", active: "活躍", today: "今天", revenue: "收入",
    dailyLimitUser: "每日限制（用戶）", dailyLimitPremium: "每日限制（進階）",
    coinsFollow: "金幣/追蹤", coinsLike: "金幣/按讚", coinsComment: "金幣/留言",
    coinsPerSlot: "金幣/名額", completionDelay: "延遲（秒）", maxCampaigns: "最大活動/用戶"
  },
  auth: { signOut: "登出", deleteAccount: "刪除帳號" },
  language: {
    title: "語言", select: "選擇語言",
    changed: "語言已變更", changedMsg: "應用程式語言已更新。"
  },
  webview: {
    paid: "獲得 +{coins} 金幣！",
    step_follow: "追蹤", step_like: "按贊", step_comment: "留言",
    stepDone: "完成", stepWaiting: "等待中",
    waiting: "等待操作…", detected: "已偵測到操作 ✓",
    done: "完成", openHere: "在此操作"
  }
};

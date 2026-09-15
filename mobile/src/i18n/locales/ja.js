export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "スキップ", next: "次へ", getStarted: "🚀 始める — 無料",
    slide1: { title: "Instagramを成長させる", subtitle: "フォロー、いいね、コメントでコインを稼ごう。" },
    slide2: { title: "コインを稼ぐ", subtitle: "タスクをこなして即座に報酬をゲット。" },
    slide3: { title: "キャンペーンを開始", subtitle: "コインを使って本物のフォロワーといいねを獲得。" },
    slide4: { title: "50コイン無料プレゼント", subtitle: "今すぐ登録して50コインを無料でゲット！" }
  },
  common: {
    loading: "読み込み中...", error: "エラー", success: "成功",
    cancel: "キャンセル", delete: "削除", save: "保存", back: "戻る",
    confirm: "確認", done: "完了", ok: "OK", retry: "再試行", coins: "コイン"
  },
  tabs: { home: "タスク", grow: "成長", profile: "プロフィール", admin: "管理" },
  login: {
    title: "InstaBooster", subtitle: "一緒にコミュニティを成長させよう",
    signIn: "再試行",
    disclaimer: "サーバーに接続できません。",
    failed: "ログイン失敗"
  },
  feed: {
    title: "InstaBooster", follow: "フォロー", like: "いいね", comment: "コメント",
    createCampaign: "キャンペーン作成", myCampaigns: "マイキャンペーン",
    empty: "タスクなし\n引っ張って更新", slots: "残りスロット"
  },
  postDetail: {
    autoPayHint: "開いたアプリで実行してください — 完了すると自動で報酬が支払われます。",
    howToComplete: "完了方法",
    followSteps: "1. プロフィールを開く\n2. フォローをタップ\n3. 戻って確認",
    likeSteps: "1. 投稿を開く\n2. ハートをタップ\n3. 戻って確認",
    commentSteps: "1. 投稿を開く\n2. コメントを残す\n3. 戻って確認",
    openInstagram: "Instagramで開く", verify: "確認して稼ぐ",
    verifying: "確認中...", verified: "確認完了！",
    earned: "{reward}コインを獲得しました。", notDetected: "未検出", reward: "コイン"
  },
  createCampaign: {
    growAccount: "どのアカウントを伸ばす？", addAccount: "アカウントを追加", addAccountHint: "Instagram ユーザー名を入力", pickAccount: "アカウントを選択", you: "あなた",
    pastePost: "投稿のリンクを貼り付け", pastePostHint: "Instagram で投稿を開き、⋯ → リンクをコピーをタップして、ここに貼り付けます。",
    title: "新規キャンペーン", campaignType: "キャンペーンタイプ",
    getFollowers: "フォロワー獲得", getLikes: "いいね獲得", getComments: "コメント獲得",
    likeComment: "いいね + コメント",
    full: "フォロー + いいね + コメント",
    verified: "検証済み",
    bestEffort: "ベストエフォート",
    verifiedHint: "コメントは誰が関わったかを正確に証明し、後から再確認もできます。",
    bestEffortHint: "Instagram はフォローやいいねをした人の一覧を提供しないため、証明ではなく集計です。",
    slots: "スロット数", selectPost: "投稿を選択",
    loadingPosts: "読み込み中...", noPosts: "投稿なし",
    create: "キャンペーン作成", created: "キャンペーン作成完了！",
    spent: "{cost}コインを使いました。", error: "エラー",
    noSlots: "有効な数値を入力", insufficientCoins: "コイン不足",
    needCoins: "{cost}コインが必要ですが、{balance}しかありません。", coins: "コイン", perSlot: "/スロット"
  },
  myCampaigns: {
    newCampaign: "新しいキャンペーン",
    title: "マイキャンペーン", followers: "フォロワー", likes: "いいね", comments: "コメント",
    slots: "スロット", done: "完了", reward: "報酬", pause: "一時停止", resume: "再開",
    cancel: "キャンセル", paused: "一時停止中", completed: "完了", cancelled: "キャンセル済み",
    empty: "キャンペーンなし", actionDone: "{action}完了"
  },
  profile: {
    report: "問題を報告",
    title: "プロフィール", tasks: "完了タスク", campaigns: "キャンペーン",
    myCampaigns: "マイキャンペーン", adminPanel: "管理パネル",
    disconnect: "Instagram接続を解除", signOut: "サインアウト",
    deleteAccount: "アカウント削除", deleteConfirm: "この操作は元に戻せません。",
    deleteTitle: "アカウント削除"
  },
  admin: {
    title: "管理", apiMode: "APIモード", settings: "設定", save: "保存",
    saved: "保存しました", users: "ユーザー", active: "アクティブ", today: "本日", revenue: "収益",
    dailyLimitUser: "1日の上限（ユーザー）", dailyLimitPremium: "1日の上限（プレミアム）",
    coinsFollow: "コイン/フォロー", coinsLike: "コイン/いいね", coinsComment: "コイン/コメント",
    coinsPerSlot: "コイン/スロット", completionDelay: "遅延（秒）", maxCampaigns: "最大キャンペーン/ユーザー"
  },
  auth: { signOut: "サインアウト", deleteAccount: "アカウント削除" },
  language: {
    title: "言語", select: "言語を選択",
    changed: "言語が変更されました", changedMsg: "アプリの言語が更新されました。"
  },
  webview: {
    paid: "+{coins} コイン獲得！",
    step_follow: "フォロー", step_like: "いいね", step_comment: "コメント",
    stepDone: "完了", stepWaiting: "待機中",
    waiting: "操作を待機中…", detected: "操作を検出しました ✓",
    done: "完了", openHere: "ここで実行"
  }
};

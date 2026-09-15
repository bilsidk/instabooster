export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "跳过", next: "下一步", getStarted: "🚀 开始 — 免费",
    slide1: { title: "发展Instagram", subtitle: "关注、点赞和评论来赚取金币。" },
    slide2: { title: "赚取金币", subtitle: "完成任务立即获得奖励。" },
    slide3: { title: "发起活动", subtitle: "花费金币获得真实粉丝和点赞。" },
    slide4: { title: "免费获得50金币", subtitle: "立即注册获得50枚免费金币！" }
  },
  common: {
    loading: "加载中...", error: "错误", success: "成功",
    cancel: "取消", delete: "删除", save: "保存", back: "返回",
    confirm: "确认", done: "完成", ok: "好的", retry: "重试", coins: "金币"
  },
  tabs: { home: "任务", grow: "成长", profile: "个人", admin: "管理" },
  login: {
    title: "InstaBooster", subtitle: "一起发展你的社区",
    signIn: "重试",
    disclaimer: "无法连接服务器。请检查网络。",
    failed: "登录失败"
  },
  feed: {
    title: "InstaBooster", follow: "关注", like: "点赞", comment: "评论",
    createCampaign: "创建活动", myCampaigns: "我的活动",
    empty: "没有任务\n下拉刷新", slots: "剩余名额"
  },
  postDetail: {
    autoPayHint: "在打开的页面中完成 — 完成后会自动发放奖励。",
    howToComplete: "如何完成",
    followSteps: "1. 打开主页\n2. 点击关注\n3. 返回并验证",
    likeSteps: "1. 打开帖子\n2. 点击心形\n3. 返回并验证",
    commentSteps: "1. 打开帖子\n2. 留下评论\n3. 返回并验证",
    openInstagram: "在Instagram中打开", verify: "验证并赚取",
    verifying: "验证中...", verified: "已验证！",
    earned: "你赚到了{reward}金币。", notDetected: "未检测到", reward: "金币"
  },
  createCampaign: {
    growAccount: "要增长哪个账号？", addAccount: "添加账号", addAccountHint: "输入 Instagram 用户名", pickAccount: "选择一个账号", you: "你",
    pastePost: "粘贴你的帖子链接", pastePostHint: "在 Instagram 中打开你的帖子，点击 ⋯ → 复制链接，然后粘贴到这里。",
    title: "新活动", campaignType: "活动类型",
    getFollowers: "获取粉丝", getLikes: "获取点赞", getComments: "获取评论",
    likeComment: "点赞 + 评论",
    full: "关注 + 点赞 + 评论",
    verified: "已验证",
    bestEffort: "尽力而为",
    verifiedHint: "评论能准确证明是谁参与的——并且可以事后复查。",
    bestEffortHint: "Instagram 不提供关注者或点赞者名单，因此只能计数，无法证明。",
    slots: "名额数量", selectPost: "选择帖子",
    loadingPosts: "加载中...", noPosts: "没有帖子",
    create: "创建活动", created: "活动已创建！",
    spent: "你花了{cost}金币。", error: "错误",
    noSlots: "请输入有效数量", insufficientCoins: "金币不足",
    needCoins: "需要{cost}金币，你有{balance}。", coins: "金币", perSlot: "/名额"
  },
  myCampaigns: {
    newCampaign: "新建活动",
    title: "我的活动", followers: "粉丝", likes: "点赞", comments: "评论",
    slots: "名额", done: "完成", reward: "奖励", pause: "暂停", resume: "恢复",
    cancel: "取消", paused: "已暂停", completed: "已完成", cancelled: "已取消",
    empty: "暂无活动", actionDone: "{action}成功"
  },
  profile: {
    report: "举报问题",
    title: "个人资料", tasks: "已完成任务", campaigns: "活动",
    myCampaigns: "我的活动", adminPanel: "管理面板",
    disconnect: "断开Instagram", signOut: "退出登录",
    deleteAccount: "删除账号", deleteConfirm: "此操作无法撤销。",
    deleteTitle: "删除账号"
  },
  admin: {
    title: "管理", apiMode: "API模式", settings: "设置", save: "保存",
    saved: "已保存", users: "用户", active: "活跃", today: "今天", revenue: "收入",
    dailyLimitUser: "每日限制（用户）", dailyLimitPremium: "每日限制（高级）",
    coinsFollow: "金币/关注", coinsLike: "金币/点赞", coinsComment: "金币/评论",
    coinsPerSlot: "金币/名额", completionDelay: "延迟（秒）", maxCampaigns: "最大活动/用户"
  },
  auth: { signOut: "退出登录", deleteAccount: "删除账号" },
  language: {
    title: "语言", select: "选择语言",
    changed: "语言已更改", changedMsg: "应用语言已更新。"
  },
  webview: {
    paid: "获得 +{coins} 金币！",
    step_follow: "关注", step_like: "点赞", step_comment: "评论",
    stepDone: "完成", stepWaiting: "等待中",
    waiting: "等待操作…", detected: "已检测到操作 ✓",
    done: "完成", openHere: "在此操作"
  }
};

export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Skip", next: "Next", getStarted: "🚀 Get Started — It's Free",
    slide1: { title: "Grow Your Instagram", subtitle: "Follow, like, and comment to earn coins and boost your account." },
    slide2: { title: "Earn Coins", subtitle: "Complete tasks from other users and get rewarded instantly." },
    slide3: { title: "Launch Campaigns", subtitle: "Spend coins to get real followers, likes, and comments." },
    slide4: { title: "50 Coins on Us", subtitle: "Sign up now and receive 50 free coins to kickstart your growth!" }
  },
  common: {
    loading: "Loading...", error: "Error", success: "Success",
    cancel: "Cancel", delete: "Delete", save: "Save", back: "Back",
    confirm: "Confirm", done: "Done", ok: "OK", retry: "Retry", coins: "coins"
  },
  tabs: { home: "Tasks", grow: "Grow", profile: "Profile", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Grow your community together",
    signIn: "Try again",
    disclaimer: "Couldn't reach the server. Check your connection and try again.",
    failed: "Login Failed"
  },
  feed: {
    title: "InstaBooster", follow: "Follow", like: "Like", comment: "Comment",
    createCampaign: "Create Campaign", myCampaigns: "My Campaigns",
    empty: "No tasks available\nPull to refresh", slots: "slots left"
  },
  postDetail: {
    autoPayHint: "Do it in the app that opens — you'll be paid automatically the moment it's done.",
    howToComplete: "How to Complete",
    followSteps: "1. Open the profile\n2. Tap Follow\n3. Return and tap Verify",
    likeSteps: "1. Open the post\n2. Tap the heart\n3. Return and tap Verify",
    commentSteps: "1. Open the post\n2. Leave a comment\n3. Return and tap Verify",
    openInstagram: "Open in Instagram", verify: "Verify & Earn",
    verifying: "Verifying...", verified: "Verified!",
    earned: "You earned {reward} coins.", notDetected: "Not Detected", reward: "coins"
  },
  createCampaign: {
    growAccount: "Grow which account?", addAccount: "Add account", addAccountHint: "Enter the Instagram username to grow", pickAccount: "Pick an account to grow", you: "you",
    pastePost: "Paste your post link", pastePostHint: "Open your post in Instagram, tap ⋯ → Copy link, and paste it here.",
    title: "New Campaign", campaignType: "Campaign Type",
    getFollowers: "Get Followers", getLikes: "Get Likes", getComments: "Get Comments",
    likeComment: "Like + Comment",
    full: "Follow + Like + Comment",
    verified: "Verified",
    bestEffort: "Best-effort",
    verifiedHint: "The comment proves exactly who engaged — and can be re-checked later.",
    bestEffortHint: "Instagram gives no list of who followed or liked, so this is counted, not proven.",
    slots: "Number of Slots", selectPost: "Select Post",
    loadingPosts: "Loading your posts...", noPosts: "No posts found",
    create: "Create Campaign", created: "Campaign Created!",
    spent: "You spent {cost} coins.", error: "Error",
    noSlots: "Enter a valid slot count", insufficientCoins: "Not Enough Coins",
    needCoins: "You need {cost} coins but have {balance}.", coins: "coins", perSlot: "/slot"
  },
  myCampaigns: {
    newCampaign: "New Campaign",
    title: "My Campaigns", followers: "Followers", likes: "Likes", comments: "Comments",
    slots: "Slots", done: "Done", reward: "Reward", pause: "Pause", resume: "Resume",
    cancel: "Cancel", paused: "paused", completed: "completed", cancelled: "cancelled",
    empty: "No campaigns yet", actionDone: "{action} successful"
  },
  profile: {
    report: "Report a concern",
    title: "Profile", tasks: "Tasks Done", campaigns: "Campaigns",
    myCampaigns: "My Campaigns", adminPanel: "Admin Panel",
    disconnect: "Disconnect Instagram", signOut: "Sign Out",
    deleteAccount: "Delete Account", deleteConfirm: "This cannot be undone.",
    deleteTitle: "Delete Account"
  },
  admin: {
    title: "Admin", apiMode: "API Mode", settings: "Settings", save: "Save Settings",
    saved: "Saved", users: "Users", active: "Active", today: "Today", revenue: "Revenue",
    dailyLimitUser: "Daily Limit (User)", dailyLimitPremium: "Daily Limit (Premium)",
    coinsFollow: "Coins/Follow", coinsLike: "Coins/Like", coinsComment: "Coins/Comment",
    coinsPerSlot: "Coins Per Slot", completionDelay: "Completion Delay (s)",
    maxCampaigns: "Max Campaigns/User"
  },
  auth: { signOut: "Sign Out", deleteAccount: "Delete Account" },
  language: {
    title: "Language", select: "Select Language",
    changed: "Language Changed", changedMsg: "The app language has been updated."
  },
  webview: {
    paid: "+{coins} coins earned!",
    step_follow: "Follow", step_like: "Like", step_comment: "Comment",
    stepDone: "done", stepWaiting: "waiting",
    waiting: "Waiting for the action…", detected: "Action detected ✓",
    done: "Done", openHere: "Do it here"
  }
};

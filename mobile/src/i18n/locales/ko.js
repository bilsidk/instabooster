export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "건너뛰기", next: "다음", getStarted: "🚀 시작하기 — 무료",
    slide1: { title: "Instagram 성장시키기", subtitle: "팔로우, 좋아요, 댓글로 코인을 벌어보세요." },
    slide2: { title: "코인 획득", subtitle: "작업을 완료하고 즉시 보상을 받으세요." },
    slide3: { title: "캠페인 시작", subtitle: "진짜 팔로워와 좋아요를 위해 코인을 사용하세요." },
    slide4: { title: "50코인 무료 지급", subtitle: "지금 가입하고 50코인을 무료로 받으세요!" }
  },
  common: {
    loading: "로딩 중...", error: "오류", success: "성공",
    cancel: "취소", delete: "삭제", save: "저장", back: "뒤로",
    confirm: "확인", done: "완료", ok: "확인", retry: "다시 시도", coins: "코인"
  },
  tabs: { home: "작업", grow: "성장", profile: "프로필", admin: "관리" },
  login: {
    title: "InstaBooster", subtitle: "함께 커뮤니티를 성장시켜요",
    signIn: "다시 시도",
    disclaimer: "서버에 연결할 수 없습니다.",
    failed: "로그인 실패"
  },
  feed: {
    title: "InstaBooster", follow: "팔로우", like: "좋아요", comment: "댓글",
    createCampaign: "캠페인 만들기", myCampaigns: "내 캠페인",
    empty: "작업 없음\n당겨서 새로고침", slots: "남은 슬롯"
  },
  postDetail: {
    autoPayHint: "열리는 앱에서 수행하세요 — 완료 즉시 자동으로 지급됩니다.",
    howToComplete: "완료 방법",
    followSteps: "1. 프로필 열기\n2. 팔로우 탭하기\n3. 돌아와서 확인",
    likeSteps: "1. 게시물 열기\n2. 하트 탭하기\n3. 돌아와서 확인",
    commentSteps: "1. 게시물 열기\n2. 댓글 남기기\n3. 돌아와서 확인",
    openInstagram: "Instagram에서 열기", verify: "확인하고 획득",
    verifying: "확인 중...", verified: "확인 완료!",
    earned: "{reward}코인을 획득했습니다.", notDetected: "감지되지 않음", reward: "코인"
  },
  createCampaign: {
    growAccount: "어느 계정을 성장시킬까요?", addAccount: "계정 추가", addAccountHint: "Instagram 사용자 이름 입력", pickAccount: "계정을 선택하세요", you: "나",
    pastePost: "게시물 링크 붙여넣기", pastePostHint: "Instagram에서 게시물을 열고 ⋯ → 링크 복사를 누른 뒤 여기에 붙여넣으세요.",
    title: "새 캠페인", campaignType: "캠페인 유형",
    getFollowers: "팔로워 얻기", getLikes: "좋아요 얻기", getComments: "댓글 얻기",
    likeComment: "좋아요 + 댓글",
    full: "팔로우 + 좋아요 + 댓글",
    verified: "검증됨",
    bestEffort: "최선 노력",
    verifiedHint: "댓글은 누가 참여했는지 정확히 증명하며 나중에 다시 확인할 수 있습니다.",
    bestEffortHint: "Instagram은 팔로우하거나 좋아요를 누른 사람의 목록을 제공하지 않아 집계일 뿐 증명이 아닙니다.",
    slots: "슬롯 수", selectPost: "게시물 선택",
    loadingPosts: "로딩 중...", noPosts: "게시물 없음",
    create: "캠페인 만들기", created: "캠페인이 생성되었습니다!",
    spent: "{cost}코인을 사용했습니다.", error: "오류",
    noSlots: "유효한 숫자를 입력하세요", insufficientCoins: "코인 부족",
    needCoins: "{cost}코인이 필요하지만 {balance}코인만 있습니다.", coins: "코인", perSlot: "/슬롯"
  },
  myCampaigns: {
    newCampaign: "새 캠페인",
    title: "내 캠페인", followers: "팔로워", likes: "좋아요", comments: "댓글",
    slots: "슬롯", done: "완료", reward: "보상", pause: "일시정지", resume: "재개",
    cancel: "취소", paused: "일시정지됨", completed: "완료됨", cancelled: "취소됨",
    empty: "캠페인 없음", actionDone: "{action} 성공"
  },
  profile: {
    report: "신고하기",
    title: "프로필", tasks: "완료한 작업", campaigns: "캠페인",
    myCampaigns: "내 캠페인", adminPanel: "관리자 패널",
    disconnect: "Instagram 연결 해제", signOut: "로그아웃",
    deleteAccount: "계정 삭제", deleteConfirm: "이 작업은 되돌릴 수 없습니다.",
    deleteTitle: "계정 삭제"
  },
  admin: {
    title: "관리", apiMode: "API 모드", settings: "설정", save: "저장",
    saved: "저장됨", users: "사용자", active: "활성", today: "오늘", revenue: "수익",
    dailyLimitUser: "일일 한도 (사용자)", dailyLimitPremium: "일일 한도 (프리미엄)",
    coinsFollow: "코인/팔로우", coinsLike: "코인/좋아요", coinsComment: "코인/댓글",
    coinsPerSlot: "코인/슬롯", completionDelay: "지연 (초)", maxCampaigns: "최대 캠페인/사용자"
  },
  auth: { signOut: "로그아웃", deleteAccount: "계정 삭제" },
  language: {
    title: "언어", select: "언어 선택",
    changed: "언어가 변경되었습니다", changedMsg: "앱 언어가 업데이트되었습니다."
  },
  webview: {
    paid: "+{coins} 코인 획득!",
    step_follow: "팔로우", step_like: "좋아요", step_comment: "댓글",
    stepDone: "완료", stepWaiting: "대기 중",
    waiting: "작업을 기다리는 중…", detected: "작업 감지됨 ✓",
    done: "완료", openHere: "여기서 수행"
  }
};

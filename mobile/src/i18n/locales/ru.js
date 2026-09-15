export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Пропустить", next: "Далее", getStarted: "🚀 Начать — Бесплатно",
    slide1: { title: "Развивайте Instagram", subtitle: "Подписывайтесь, лайкайте и комментируйте, чтобы зарабатывать монеты." },
    slide2: { title: "Зарабатывайте монеты", subtitle: "Выполняйте задания и получайте награды мгновенно." },
    slide3: { title: "Запускайте кампании", subtitle: "Тратьте монеты на настоящих подписчиков и лайки." },
    slide4: { title: "50 монет в подарок", subtitle: "Зарегистрируйтесь и получите 50 бесплатных монет!" }
  },
  common: {
    loading: "Загрузка...", error: "Ошибка", success: "Успех",
    cancel: "Отмена", delete: "Удалить", save: "Сохранить", back: "Назад",
    confirm: "Подтвердить", done: "Готово", ok: "ОК", retry: "Повторить", coins: "монет"
  },
  tabs: { home: "Задания", grow: "Рост", profile: "Профиль", admin: "Админ" },
  login: {
    title: "InstaBooster", subtitle: "Развивайте сообщество вместе",
    signIn: "Повторить",
    disclaimer: "Не удалось связаться с сервером.",
    failed: "Ошибка входа"
  },
  feed: {
    title: "InstaBooster", follow: "Подписаться", like: "Лайк", comment: "Комментарий",
    createCampaign: "Создать кампанию", myCampaigns: "Мои кампании",
    empty: "Нет заданий\nПотяните для обновления", slots: "мест осталось"
  },
  postDetail: {
    autoPayHint: "Сделайте это в открывшемся окне — оплата придёт автоматически, как только вы закончите.",
    howToComplete: "Как выполнить",
    followSteps: "1. Откройте профиль\n2. Нажмите Подписаться\n3. Вернитесь и подтвердите",
    likeSteps: "1. Откройте публикацию\n2. Нажмите на сердечко\n3. Вернитесь и подтвердите",
    commentSteps: "1. Откройте публикацию\n2. Оставьте комментарий\n3. Вернитесь и подтвердите",
    openInstagram: "Открыть в Instagram", verify: "Подтвердить и заработать",
    verifying: "Проверка...", verified: "Подтверждено!",
    earned: "Вы заработали {reward} монет.", notDetected: "Не обнаружено", reward: "монет"
  },
  createCampaign: {
    growAccount: "Какой аккаунт развивать?", addAccount: "Добавить аккаунт", addAccountHint: "Введите имя пользователя Instagram", pickAccount: "Выберите аккаунт", you: "вы",
    pastePost: "Вставьте ссылку на публикацию", pastePostHint: "Откройте публикацию в Instagram, нажмите ⋯ → Копировать ссылку и вставьте сюда.",
    title: "Новая кампания", campaignType: "Тип кампании",
    getFollowers: "Подписчики", getLikes: "Лайки", getComments: "Комментарии",
    likeComment: "Лайк + Комментарий",
    full: "Подписка + Лайк + Комментарий",
    verified: "Подтверждено",
    bestEffort: "Приблизительно",
    verifiedHint: "Комментарий точно доказывает, кто взаимодействовал — и его можно перепроверить.",
    bestEffortHint: "Instagram не даёт список подписавшихся или лайкнувших: это подсчёт, а не доказательство.",
    slots: "Количество мест", selectPost: "Выбрать публикацию",
    loadingPosts: "Загрузка...", noPosts: "Нет публикаций",
    create: "Создать кампанию", created: "Кампания создана!",
    spent: "Вы потратили {cost} монет.", error: "Ошибка",
    noSlots: "Введите корректное число", insufficientCoins: "Недостаточно монет",
    needCoins: "Нужно {cost} монет, у вас {balance}.", coins: "монет", perSlot: "/место"
  },
  myCampaigns: {
    newCampaign: "Новая кампания",
    title: "Мои кампании", followers: "Подписчики", likes: "Лайки", comments: "Комментарии",
    slots: "Места", done: "Готово", reward: "Награда", pause: "Пауза", resume: "Продолжить",
    cancel: "Отменить", paused: "на паузе", completed: "завершена", cancelled: "отменена",
    empty: "Нет кампаний", actionDone: "{action} выполнено"
  },
  profile: {
    report: "Сообщить о проблеме",
    title: "Профиль", tasks: "Выполнено заданий", campaigns: "Кампании",
    myCampaigns: "Мои кампании", adminPanel: "Панель admin",
    disconnect: "Отключить Instagram", signOut: "Выйти",
    deleteAccount: "Удалить аккаунт", deleteConfirm: "Это действие нельзя отменить.",
    deleteTitle: "Удалить аккаунт"
  },
  admin: {
    title: "Админ", apiMode: "Режим API", settings: "Настройки", save: "Сохранить",
    saved: "Сохранено", users: "Пользователи", active: "Активные", today: "Сегодня", revenue: "Доход",
    dailyLimitUser: "Дневной лимит (user)", dailyLimitPremium: "Дневной лимит (premium)",
    coinsFollow: "Монет/Подписка", coinsLike: "Монет/Лайк", coinsComment: "Монет/Коммент",
    coinsPerSlot: "Монет/место", completionDelay: "Задержка (с)", maxCampaigns: "Макс кампаний/user"
  },
  auth: { signOut: "Выйти", deleteAccount: "Удалить аккаунт" },
  language: {
    title: "Язык", select: "Выбрать язык",
    changed: "Язык изменён", changedMsg: "Язык приложения обновлён."
  },
  webview: {
    paid: "+{coins} монет получено!",
    step_follow: "Подписаться", step_like: "Нравится", step_comment: "Комментарий",
    stepDone: "готово", stepWaiting: "ожидание",
    waiting: "Ожидание действия…", detected: "Действие обнаружено ✓",
    done: "Готово", openHere: "Сделать здесь"
  }
};

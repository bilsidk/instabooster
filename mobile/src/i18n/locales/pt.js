export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Pular", next: "Próximo", getStarted: "🚀 Começar — É grátis",
    slide1: { title: "Cresça no Instagram", subtitle: "Siga, curta e comente para ganhar moedas." },
    slide2: { title: "Ganhe moedas", subtitle: "Complete tarefas e receba recompensas instantâneas." },
    slide3: { title: "Lance campanhas", subtitle: "Gaste moedas para conseguir seguidores reais." },
    slide4: { title: "50 moedas de presente", subtitle: "Cadastre-se e receba 50 moedas grátis!" }
  },
  common: {
    loading: "Carregando...", error: "Erro", success: "Sucesso",
    cancel: "Cancelar", delete: "Excluir", save: "Salvar", back: "Voltar",
    confirm: "Confirmar", done: "Feito", ok: "OK", retry: "Tentar novamente", coins: "moedas"
  },
  tabs: { home: "Tarefas", grow: "Crescer", profile: "Perfil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Cresça sua comunidade juntos",
    signIn: "Tentar novamente",
    disclaimer: "Não foi possível conectar ao servidor. Verifique sua conexão.",
    failed: "Falha no login"
  },
  feed: {
    title: "InstaBooster", follow: "Seguir", like: "Curtir", comment: "Comentar",
    createCampaign: "Criar campanha", myCampaigns: "Minhas campanhas",
    empty: "Nenhuma tarefa disponível\nPuxe para atualizar", slots: "vagas restantes"
  },
  postDetail: {
    autoPayHint: "Faça na aba que abrir — você será pago automaticamente assim que terminar.",
    howToComplete: "Como completar",
    followSteps: "1. Abra o perfil\n2. Toque em Seguir\n3. Volte e verifique",
    likeSteps: "1. Abra a publicação\n2. Toque no coração\n3. Volte e verifique",
    commentSteps: "1. Abra a publicação\n2. Deixe um comentário\n3. Volte e verifique",
    openInstagram: "Abrir no Instagram", verify: "Verificar e ganhar",
    verifying: "Verificando...", verified: "Verificado!",
    earned: "Você ganhou {reward} moedas.", notDetected: "Não detectado", reward: "moedas"
  },
  createCampaign: {
    growAccount: "Qual conta crescer?", addAccount: "Adicionar conta", addAccountHint: "Digite o nome de usuário do Instagram", pickAccount: "Escolha uma conta", you: "você",
    pastePost: "Cole o link da sua publicação", pastePostHint: "Abra sua publicação no Instagram, toque em ⋯ → Copiar link e cole aqui.",
    title: "Nova campanha", campaignType: "Tipo de campanha",
    getFollowers: "Conseguir seguidores", getLikes: "Conseguir curtidas", getComments: "Conseguir comentários",
    likeComment: "Curtida + Comentário",
    full: "Seguir + Curtida + Comentário",
    verified: "Verificado",
    bestEffort: "Melhor esforço",
    verifiedHint: "O comentário prova exatamente quem interagiu — e pode ser reverificado.",
    bestEffortHint: "O Instagram não fornece lista de quem seguiu ou curtiu: é contado, não provado.",
    slots: "Número de vagas", selectPost: "Selecionar publicação",
    loadingPosts: "Carregando...", noPosts: "Nenhuma publicação",
    create: "Criar campanha", created: "Campanha criada!",
    spent: "Você gastou {cost} moedas.", error: "Erro",
    noSlots: "Digite um número válido", insufficientCoins: "Moedas insuficientes",
    needCoins: "Você precisa de {cost} mas tem {balance}.", coins: "moedas", perSlot: "/vaga"
  },
  myCampaigns: {
    newCampaign: "Nova campanha",
    title: "Minhas campanhas", followers: "Seguidores", likes: "Curtidas", comments: "Comentários",
    slots: "Vagas", done: "Feito", reward: "Recompensa", pause: "Pausar", resume: "Retomar",
    cancel: "Cancelar", paused: "pausada", completed: "concluída", cancelled: "cancelada",
    empty: "Nenhuma campanha ainda", actionDone: "{action} realizado"
  },
  profile: {
    report: "Denunciar um problema",
    title: "Perfil", tasks: "Tarefas feitas", campaigns: "Campanhas",
    myCampaigns: "Minhas campanhas", adminPanel: "Painel admin",
    disconnect: "Desconectar Instagram", signOut: "Sair",
    deleteAccount: "Excluir conta", deleteConfirm: "Isso não pode ser desfeito.",
    deleteTitle: "Excluir conta"
  },
  admin: {
    title: "Admin", apiMode: "Modo API", settings: "Configurações", save: "Salvar",
    saved: "Salvo", users: "Usuários", active: "Ativo", today: "Hoje", revenue: "Receita",
    dailyLimitUser: "Limite diário (user)", dailyLimitPremium: "Limite diário (premium)",
    coinsFollow: "Moedas/Seguir", coinsLike: "Moedas/Curtida", coinsComment: "Moedas/Comentário",
    coinsPerSlot: "Moedas/vaga", completionDelay: "Atraso (s)", maxCampaigns: "Máx campanhas/user"
  },
  auth: { signOut: "Sair", deleteAccount: "Excluir conta" },
  language: {
    title: "Idioma", select: "Selecionar idioma",
    changed: "Idioma alterado", changedMsg: "O idioma do aplicativo foi atualizado."
  },
  webview: {
    paid: "+{coins} moedas ganhas!",
    step_follow: "Seguir", step_like: "Curtir", step_comment: "Comentar",
    stepDone: "feito", stepWaiting: "aguardando",
    waiting: "Aguardando a ação…", detected: "Ação detectada ✓",
    done: "Concluído", openHere: "Faça aqui"
  }
};

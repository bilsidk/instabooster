export default {
  appName: "InstaBooster",
  onboarding: {
    skip: "Omitir", next: "Siguiente", getStarted: "🚀 Comenzar — Es gratis",
    slide1: { title: "Haz crecer Instagram", subtitle: "Sigue, da like y comenta para ganar monedas." },
    slide2: { title: "Gana monedas", subtitle: "Completa tareas de otros usuarios y gana recompensas." },
    slide3: { title: "Lanza campañas", subtitle: "Gasta monedas para conseguir seguidores reales." },
    slide4: { title: "50 monedas de regalo", subtitle: "¡Regístrate y recibe 50 monedas gratis!" }
  },
  common: {
    loading: "Cargando...", error: "Error", success: "Éxito",
    cancel: "Cancelar", delete: "Eliminar", save: "Guardar", back: "Atrás",
    confirm: "Confirmar", done: "Hecho", ok: "OK", retry: "Reintentar", coins: "monedas"
  },
  tabs: { home: "Tareas", grow: "Crecer", profile: "Perfil", admin: "Admin" },
  login: {
    title: "InstaBooster", subtitle: "Haz crecer tu comunidad juntos",
    signIn: "Reintentar",
    disclaimer: "No se pudo conectar al servidor. Comprueba tu conexión.",
    failed: "Error al iniciar sesión"
  },
  feed: {
    title: "InstaBooster", follow: "Seguir", like: "Me gusta", comment: "Comentar",
    createCampaign: "Crear campaña", myCampaigns: "Mis campañas",
    empty: "No hay tareas disponibles\nDesliza para actualizar", slots: "plazas restantes"
  },
  postDetail: {
    autoPayHint: "Házlo en la app que se abre: se te pagará automáticamente en cuanto termines.",
    howToComplete: "Cómo completar",
    followSteps: "1. Abre el perfil\n2. Toca Seguir\n3. Regresa y verifica",
    likeSteps: "1. Abre la publicación\n2. Toca el corazón\n3. Regresa y verifica",
    commentSteps: "1. Abre la publicación\n2. Deja un comentario\n3. Regresa y verifica",
    openInstagram: "Abrir en Instagram", verify: "Verificar y ganar",
    verifying: "Verificando...", verified: "¡Verificado!",
    earned: "Ganaste {reward} monedas.", notDetected: "No detectado", reward: "monedas"
  },
  createCampaign: {
    growAccount: "¿Qué cuenta hacer crecer?", addAccount: "Añadir cuenta", addAccountHint: "Introduce el usuario de Instagram", pickAccount: "Elige una cuenta", you: "tú",
    pastePost: "Pega el enlace de tu publicación", pastePostHint: "Abre tu publicación en Instagram, toca ⋯ → Copiar enlace y pégalo aquí.",
    title: "Nueva campaña", campaignType: "Tipo de campaña",
    getFollowers: "Conseguir seguidores", getLikes: "Conseguir likes", getComments: "Conseguir comentarios",
    likeComment: "Me gusta + Comentario",
    full: "Seguir + Me gusta + Comentario",
    verified: "Verificado",
    bestEffort: "Mejor esfuerzo",
    verifiedHint: "El comentario prueba exactamente quién interactuó — y puede reverificarse.",
    bestEffortHint: "Instagram no da una lista de quién siguió o dio me gusta: se cuenta, no se prueba.",
    slots: "Número de plazas", selectPost: "Seleccionar publicación",
    loadingPosts: "Cargando...", noPosts: "Sin publicaciones",
    create: "Crear campaña", created: "¡Campaña creada!",
    spent: "Gastaste {cost} monedas.", error: "Error",
    noSlots: "Ingresa un número válido", insufficientCoins: "Monedas insuficientes",
    needCoins: "Necesitas {cost} pero tienes {balance}.", coins: "monedas", perSlot: "/plaza"
  },
  myCampaigns: {
    newCampaign: "Nueva campaña",
    title: "Mis campañas", followers: "Seguidores", likes: "Likes", comments: "Comentarios",
    slots: "Plazas", done: "Hecho", reward: "Recompensa", pause: "Pausar", resume: "Reanudar",
    cancel: "Cancelar", paused: "pausada", completed: "completada", cancelled: "cancelada",
    empty: "Sin campañas aún", actionDone: "{action} exitoso"
  },
  profile: {
    report: "Informar de un problema",
    title: "Perfil", tasks: "Tareas completadas", campaigns: "Campañas",
    myCampaigns: "Mis campañas", adminPanel: "Panel admin",
    disconnect: "Desconectar Instagram", signOut: "Cerrar sesión",
    deleteAccount: "Eliminar cuenta", deleteConfirm: "Esta acción no se puede deshacer.",
    deleteTitle: "Eliminar cuenta"
  },
  admin: {
    title: "Admin", apiMode: "Modo API", settings: "Configuración", save: "Guardar",
    saved: "Guardado", users: "Usuarios", active: "Activo", today: "Hoy", revenue: "Ingresos",
    dailyLimitUser: "Límite diario (user)", dailyLimitPremium: "Límite diario (premium)",
    coinsFollow: "Monedas/Seguir", coinsLike: "Monedas/Like", coinsComment: "Monedas/Comentario",
    coinsPerSlot: "Monedas/plaza", completionDelay: "Retraso (s)", maxCampaigns: "Máx campañas/user"
  },
  auth: { signOut: "Cerrar sesión", deleteAccount: "Eliminar cuenta" },
  language: {
    title: "Idioma", select: "Seleccionar idioma",
    changed: "Idioma cambiado", changedMsg: "El idioma de la app ha sido actualizado."
  },
  webview: {
    paid: "¡+{coins} monedas ganadas!",
    step_follow: "Seguir", step_like: "Me gusta", step_comment: "Comentar",
    stepDone: "hecho", stepWaiting: "esperando",
    waiting: "Esperando la acción…", detected: "Acción detectada ✓",
    done: "Listo", openHere: "Házlo aquí"
  }
};

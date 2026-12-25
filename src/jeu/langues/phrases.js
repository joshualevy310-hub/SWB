/* Phrases à trous (nombres, noms) dans les quatre langues */

const TRANSLATION_PATTERNS = [
  [/^depuis le (.+)$/, { en: "since $1", es: "desde el $1", pt: "desde $1" }],
  [/^Coffres · ([\d,]+) %$/, { en: "Chests · $1%", es: "Cofres · $1 %", pt: "Baús · $1 %" }],
  [
    new RegExp("^Doublon · \\+(\\d+) pièces \\(50 % de sa valeur\\)$"),
    {
      en: "Duplicate · +$1 coins (50% of its value)",
      es: "Repetido · +$1 monedas (50 % de su valor)",
      pt: "Repetido · +$1 moedas (50 % do valor)",
    },
  ],
  [
    new RegExp("^Termine le pass Halloween pour l'ouvrir · palier (\\d+)/30$"),
    {
      en: "Finish the Halloween pass to open it · tier $1/30",
      es: "Termina el pase Halloween para abrirlo · nivel $1/30",
      pt: "Acaba o passe Halloween para o abrir · nível $1/30",
    },
  ],
  [
    new RegExp("^Battre (.+) \\(boss de la semaine\\)$"),
    { en: "Beat $1 (weekly boss)", es: "Vencer a $1 (jefe de la semana)", pt: "Vencer $1 (chefe da semana)" },
  ],
  [new RegExp("^Compte (.+) créé$"), { en: "Account $1 created", es: "Cuenta $1 creada", pt: "Conta $1 criada" }],
  [new RegExp("^(.+) · Arène$"), { en: "$1 · Arena", es: "$1 · Arena", pt: "$1 · Arena" }],
  [new RegExp("^ÂME \\+1 · (\\d+)/12$"), { en: "SOUL +1 · $1/12", es: "ALMA +1 · $1/12", pt: "ALMA +1 · $1/12" }],
  [
    new RegExp("^Toute la saison · (\\d+)/(\\d+) XP gagnés$"),
    {
      en: "Whole season · $1/$2 XP earned",
      es: "Toda la temporada · $1/$2 XP ganados",
      pt: "Toda a temporada · $1/$2 XP ganhos",
    },
  ],
  [
    new RegExp("^Nouveaux défis dans (\\d+) h (\\d+)$"),
    { en: "New challenges in $1h $2", es: "Nuevos retos en $1 h $2", pt: "Novos desafios em $1 h $2" },
  ],
  [new RegExp("^Fin dans (\\d+) jours$"), { en: "Ends in $1 days", es: "Termina en $1 días", pt: "Acaba em $1 dias" }],
  [
    new RegExp("^Atteins le palier (\\d+) pour la révéler$"),
    {
      en: "Reach tier $1 to reveal it",
      es: "Llega al nivel $1 para revelarla",
      pt: "Chega ao nível $1 para a revelar",
    },
  ],
  [new RegExp("^il y a (\\d+) min$"), { en: "$1 min ago", es: "hace $1 min", pt: "há $1 min" }],
  [new RegExp("^il y a (\\d+) j$"), { en: "$1 d ago", es: "hace $1 d", pt: "há $1 d" }],
  [new RegExp("^−(.+) % / j$"), { en: "−$1 % / day", es: "−$1 % / día", pt: "−$1 % / dia" }],
  [
    new RegExp("^Salaire de tes (.+) fans$"),
    { en: "Salary from your $1 fans", es: "Sueldo de tus $1 fans", pt: "Salário dos teus $1 fãs" },
  ],
  [
    new RegExp("^Tes fans s'impatientent : (\\d+) jours? sans combattre$"),
    {
      en: "Your fans are getting impatient: $1 day(s) without a fight",
      es: "Tus fans se impacientan: $1 día(s) sin combatir",
      pt: "Os teus fãs impacientam-se: $1 dia(s) sem combater",
    },
  ],
  [new RegExp("^(.+) pièces / h$"), { en: "$1 coins / h", es: "$1 monedas / h", pt: "$1 moedas / h" }],
  [new RegExp("^il y a (\\d+) h$"), { en: "$1 h ago", es: "hace $1 h", pt: "há $1 h" }],
  [new RegExp("^il y a (\\d+) jours$"), { en: "$1 days ago", es: "hace $1 días", pt: "há $1 dias" }],
  [
    new RegExp("^Vague (\\d+) · (\\d+) points$"),
    { en: "Wave $1 · $2 points", es: "Oleada $1 · $2 puntos", pt: "Onda $1 · $2 pontos" },
  ],
  [new RegExp("^(.+) ajouté\\.$"), { en: "$1 added.", es: "$1 añadido.", pt: "$1 adicionado." }],
  [
    new RegExp("^Défi envoyé à (.+) : il doit accepter \\(45 s\\)\\.$"),
    {
      en: "Challenge sent to $1: they must accept (45 s).",
      es: "Reto enviado a $1: debe aceptar (45 s).",
      pt: "Desafio enviado a $1: tem de aceitar (45 s).",
    },
  ],
  [
    new RegExp("^Trop d'essais\\. Réessaie dans (\\d+) s\\.$"),
    {
      en: "Too many tries. Try again in $1 s.",
      es: "Demasiados intentos. Reintenta en $1 s.",
      pt: "Demasiadas tentativas. Tenta de novo em $1 s.",
    },
  ],
  [
    new RegExp("^Vol de fans : le public t'a préféré · \\+(\\d+) fans$"),
    {
      en: "Fan steal: the crowd preferred you · +$1 fans",
      es: "Robo de fans: el público te prefirió · +$1 fans",
      pt: "Roubo de fãs: o público preferiu-te · +$1 fãs",
    },
  ],
  [
    new RegExp("^Vol de fans : le public a préféré (.+) · −(\\d+) fans$"),
    {
      en: "Fan steal: the crowd preferred $1 · −$2 fans",
      es: "Robo de fans: el público prefirió a $1 · −$2 fans",
      pt: "Roubo de fãs: o público preferiu $1 · −$2 fãs",
    },
  ],
  [new RegExp("^Défaite : −(\\d+) fans$"), { en: "Defeat: −$1 fans", es: "Derrota: −$1 fans", pt: "Derrota: −$1 fãs" }],
  [
    new RegExp("^Victoire serrée, des fans doutent · −(\\d+) fans$"),
    {
      en: "Close win, some fans doubt you · −$1 fans",
      es: "Victoria ajustada, algunos fans dudan · −$1 fans",
      pt: "Vitória apertada, alguns fãs duvidam · −$1 fãs",
    },
  ],
  [new RegExp("^MOMENTUM ! (.+)$"), { en: "MOMENTUM! $1", es: "¡MOMENTUM! $1", pt: "MOMENTUM! $1" }],
  [new RegExp("^LE FLOW · (\\d+)$"), { en: "LE FLOW · $1", es: "LE FLOW · $1", pt: "LE FLOW · $1" }],
  [
    new RegExp("^LE FLOW · (\\d+) ESQUIVES AUTO$"),
    { en: "LE FLOW · $1 AUTO DODGES", es: "LE FLOW · $1 ESQUIVAS AUTO", pt: "LE FLOW · $1 ESQUIVAS AUTO" },
  ],
  [
    new RegExp("^BOUCLIER ! · (\\d+) restants?$"),
    { en: "SHIELD! · $1 left", es: "¡ESCUDO! · quedan $1", pt: "ESCUDO! · restam $1" },
  ],
  [
    new RegExp("^INVERSION · (\\d+) s · GLISSE OU TAPE POUR FRAPPER · \\+(\\d+)$"),
    {
      en: "SWITCH · $1 s · SWIPE OR TAP TO PUNCH · +$2",
      es: "INVERSIÓN · $1 s · DESLIZA O TOCA PARA GOLPEAR · +$2",
      pt: "INVERSÃO · $1 s · DESLIZA OU TOCA PARA BATER · +$2",
    },
  ],
  [new RegExp("^COMBO ×(\\d+)$"), { en: "COMBO ×$1", es: "COMBO ×$1", pt: "COMBO ×$1" }],
  [new RegExp("^FLOW ×2$"), { en: "FLOW ×2", es: "FLOW ×2", pt: "FLOW ×2" }],
  [
    new RegExp("^Exotique · (\\d+)/(\\d+) pièces$"),
    { en: "Exotic · $1/$2 pieces", es: "Exótico · $1/$2 piezas", pt: "Exótico · $1/$2 peças" },
  ],
  [
    new RegExp("^Exotique : chaque pièce se gagne\\. (.+)$"),
    {
      en: "Exotic: each piece is earned. $1",
      es: "Exótico: cada pieza se gana. $1",
      pt: "Exótico: cada peça é conquistada. $1",
    },
  ],
  [new RegExp("^(ESQUIVÉ|PARFAIT|JUSTESSE) \\+(\\d+)$"), { en: "$1 +$2", es: "$1 +$2", pt: "$1 +$2" }],
  [new RegExp("^VAGUE (\\d+) NETTOYÉE$"), { en: "WAVE $1 CLEARED", es: "OLEADA $1 SUPERADA", pt: "ONDA $1 LIMPA" }],
  [
    new RegExp("^SÉRIE (\\d+) · \\+2 pièces$"),
    { en: "STREAK $1 · +2 coins", es: "RACHA $1 · +2 monedas", pt: "SEQUÊNCIA $1 · +2 moedas" },
  ],
  [new RegExp("^SESSION (\\d+)/(\\d+)$"), { en: "SESSION $1/$2", es: "SESIÓN $1/$2", pt: "SESSÃO $1/$2" }],
  [new RegExp("^TOUCHÉ \\+(\\d+)$"), { en: "HIT +$1", es: "GOLPE +$1", pt: "ACERTO +$1" }],
  [new RegExp("^COMBO ×(\\d+)$"), { en: "COMBO ×$1", es: "COMBO ×$1", pt: "COMBO ×$1" }],
  [new RegExp("^MISE : (\\d+) PIÈCES$"), { en: "BET: $1 COINS", es: "APUESTA: $1 MONEDAS", pt: "APOSTA: $1 MOEDAS" }],
  [new RegExp("^Vise : (.+)$"), { en: "Aim for: $1", es: "Apunta a: $1", pt: "Mire em: $1" }],
  [new RegExp("^TOI  VS  (.+)$"), { en: "YOU  VS  $1", es: "TÚ  VS  $1", pt: "VOCÊ  VS  $1" }],
  [new RegExp("^Record (\\d+)$"), { en: "Best $1", es: "Récord $1", pt: "Recorde $1" }],
  [new RegExp("^Palier (\\d+)$"), { en: "Tier $1", es: "Nivel $1", pt: "Nível $1" }],
  [new RegExp("^(\\d+) pièces$"), { en: "$1 coins", es: "$1 monedas", pt: "$1 moedas" }],
  [new RegExp("^\\+(\\d+) pièces$"), { en: "+$1 coins", es: "+$1 monedas", pt: "+$1 moedas" }],
  [new RegExp("^ROUND (\\d+)$"), { en: "ROUND $1", es: "ASALTO $1", pt: "ROUND $1" }],
  [new RegExp("^Round (\\d+)$"), { en: "Round $1", es: "Asalto $1", pt: "Round $1" }],
  [new RegExp("^VAGUE (\\d+)$"), { en: "WAVE $1", es: "OLEADA $1", pt: "ONDA $1" }],
  [new RegExp("^Vague (\\d+)$"), { en: "Wave $1", es: "Oleada $1", pt: "Onda $1" }],
  [new RegExp("^(\\d+) CONTRE 1$"), { en: "$1 VS 1", es: "$1 CONTRA 1", pt: "$1 CONTRA 1" }],
  [new RegExp("^(\\d+) en face$"), { en: "$1 in front", es: "$1 delante", pt: "$1 na frente" }],
  [new RegExp("^Combo (\\d+)(.*)$"), { en: "Combo $1$2", es: "Combo $1$2", pt: "Combo $1$2" }],
  [new RegExp("^COMBO x(\\d+)$"), { en: "COMBO x$1", es: "COMBO x$1", pt: "COMBO x$1" }],
  [
    new RegExp("^Connexion : jour (\\d+)/7 · 250 pièces au 7e jour$"),
    {
      en: "Login: day $1/7 · 250 coins on day 7",
      es: "Conexión: día $1/7 · 250 monedas el 7.º día",
      pt: "Login: dia $1/7 · 250 moedas no 7º dia",
    },
  ],
  [
    new RegExp("^Connexion : jour (\\d+)/7 · ensemble exclusif au 7e jour$"),
    {
      en: "Login: day $1/7 · exclusive set on day 7",
      es: "Conexión: día $1/7 · conjunto exclusivo el 7.º día",
      pt: "Login: dia $1/7 · conjunto exclusivo no 7º dia",
    },
  ],
  [
    new RegExp("^(\\d+) cosmétiques? à toi$"),
    { en: "$1 cosmetics owned", es: "$1 cosméticos tuyos", pt: "$1 cosméticos seus" },
  ],
  [
    new RegExp("^Fin dans (\\d+) jours · palier (\\d+)/(\\d+)$"),
    {
      en: "Ends in $1 days · tier $2/$3",
      es: "Termina en $1 días · nivel $2/$3",
      pt: "Termina em $1 dias · nível $2/$3",
    },
  ],
  [new RegExp("^Elo (\\d+) · (.+?)( · hors ligne)?$"), { en: "Elo $1 · $2", es: "Elo $1 · $2", pt: "Elo $1 · $2" }],
  [
    new RegExp("^(\\d+) victoires? · (\\d+) défaites? · record Elo (\\d+)$"),
    { en: "$1 W · $2 L · best Elo $3", es: "$1 V · $2 D · récord Elo $3", pt: "$1 V · $2 D · recorde Elo $3" },
  ],
  [
    new RegExp("^Nouvelle boutique dans (.+) · la vedette ne se trouve qu'ici$"),
    {
      en: "New shop in $1 · the featured item is only here",
      es: "Nueva tienda en $1 · el destacado solo está aquí",
      pt: "Nova loja em $1 · o destaque só está aqui",
    },
  ],
  [
    new RegExp("^8 articles pour toute la semaine · nouvelle sélection dans (.+)$"),
    {
      en: "8 items for the whole week · new picks in $1",
      es: "8 artículos para toda la semana · nueva selección en $1",
      pt: "8 itens para a semana toda · nova seleção em $1",
    },
  ],
  [new RegExp("^Essai : (.+)$"), { en: "Trying: $1", es: "Probando: $1", pt: "Testando: $1" }],
  [
    new RegExp("^(\\d+)/(\\d+) XP vers le palier (\\d+) · XP : chaque partie, chaque victoire, chaque défi du jour$"),
    {
      en: "$1/$2 XP to tier $3 · XP: every game, every win, every daily challenge",
      es: "$1/$2 XP hasta el nivel $3 · XP: cada partida, cada victoria, cada reto del día",
      pt: "$1/$2 XP até o nível $3 · XP: cada partida, cada vitória, cada desafio do dia",
    },
  ],
  [
    new RegExp("^Activé · (\\d+) aides?(.*)$"),
    { en: "On · $1 aids$2", es: "Activado · $1 ayudas$2", pt: "Ativado · $1 ajudas$2" },
  ],
  [
    new RegExp("^\\+(\\d+) pièces(.*) · \\+(\\d+) XP de pass · total (\\d+)$"),
    {
      en: "+$1 coins$2 · +$3 pass XP · total $4",
      es: "+$1 monedas$2 · +$3 XP de pase · total $4",
      pt: "+$1 moedas$2 · +$3 XP de passe · total $4",
    },
  ],
  [new RegExp("^-(\\d+)$"), { en: "-$1", es: "-$1", pt: "-$1" }],
  [
    new RegExp("^PALIER (\\d+) · SOUFFLE$"),
    { en: "LEVEL $1 · BREATHE", es: "NIVEL $1 · RESPIRA", pt: "NÍVEL $1 · RESPIRE" },
  ],
  [
    new RegExp("^(\\d+)(er|e) de ton top 5$"),
    { en: "#$1 in your top 5", es: "N.º $1 de tu top 5", pt: "Nº $1 do seu top 5" },
  ],
  [new RegExp("^(\\d+) victoires?$"), { en: "$1 win(s)", es: "$1 victoria(s)", pt: "$1 vitória(s)" }],
  [new RegExp("^Record (.+)$"), { en: "$1 record", es: "Récord $1", pt: "Recorde $1" }],
  [
    new RegExp("^Recherche d'un adversaire… (\\d+) s(.*) · STIA dans (\\d+) s$"),
    {
      en: "Looking for an opponent… $1 s$2 · STIA in $3 s",
      es: "Buscando rival… $1 s$2 · STIA en $3 s",
      pt: "Procurando adversário… $1 s$2 · STIA em $3 s",
    },
  ],
  [new RegExp("^Niveau (\\d+)$"), { en: "Level $1", es: "Nivel $1", pt: "Nível $1" }],
  [new RegExp("^Niv\\. (\\d+)$"), { en: "Lv. $1", es: "Nv. $1", pt: "Nv. $1" }],
  [
    new RegExp("^(\\d+)/(\\d+) vers le niveau (\\d+)$"),
    { en: "$1/$2 to level $3", es: "$1/$2 hasta el nivel $3", pt: "$1/$2 até o nível $3" },
  ],
  [new RegExp("^([\\d,. k]+) fans$"), { en: "$1 fans", es: "$1 fans", pt: "$1 fãs" }],
  [
    new RegExp("^Influence niveau (\\d+)$"),
    { en: "Influence level $1", es: "Influencia nivel $1", pt: "Influência nível $1" },
  ],
  [
    new RegExp("^Récompense exclusive : (.+)$"),
    { en: "Exclusive reward: $1", es: "Recompensa exclusiva: $1", pt: "Recompensa exclusiva: $1" },
  ],
  [
    new RegExp("^Ou gratuit si tu réussis : (.+)$"),
    { en: "Or free if you manage: $1", es: "O gratis si logras: $1", pt: "Ou grátis se você conseguir: $1" },
  ],
  [new RegExp("^\uE100 (.+)$"), { en: "\uE100 $1", es: "\uE100 $1", pt: "\uE100 $1" }],
  [
    new RegExp("^(.+) · sorti du coffre$"),
    { en: "$1 · from the chest", es: "$1 · sacado del cofre", pt: "$1 · saiu do baú" },
  ],
  [new RegExp("^(\\d+) V – (\\d+) D$"), { en: "$1 W – $2 L", es: "$1 V – $2 D", pt: "$1 V – $2 D" }],
  [
    new RegExp("^(\\d+) victoires? · \\+(\\d+) pièces$"),
    { en: "$1 win(s) · +$2 coins", es: "$1 victoria(s) · +$2 monedas", pt: "$1 vitória(s) · +$2 moedas" },
  ],
  [
    new RegExp("^Nouveau boss dans (\\d+) jours?\\.$"),
    { en: "New boss in $1 day(s).", es: "Nuevo jefe en $1 día(s).", pt: "Novo chefe em $1 dia(s)." },
  ],
  [
    new RegExp("^Un article des boutiques que tu n'as pas encore\\. (\\d+)/(\\d+)$"),
    {
      en: "A shop item you don't have yet. $1/$2",
      es: "Un artículo de las tiendas que aún no tienes. $1/$2",
      pt: "Um item das lojas que você ainda não tem. $1/$2",
    },
  ],
  [
    new RegExp("^(\\d+) fantômes? de potes · le tien : (.+)$"),
    {
      en: "$1 friends' ghost(s) · yours: $2",
      es: "$1 fantasma(s) de amigos · el tuyo: $2",
      pt: "$1 fantasma(s) de amigos · o seu: $2",
    },
  ],
  [new RegExp("^(\\d+) replays?$"), { en: "$1 replay(s)", es: "$1 repetición(es)", pt: "$1 replay(s)" }],
  [new RegExp("^Chapitre (\\d+)$"), { en: "Chapter $1", es: "Capítulo $1", pt: "Capítulo $1" }],
  [
    new RegExp("^Il te faut (\\d+) pièces$"),
    { en: "You need $1 coins", es: "Necesitas $1 monedas", pt: "Você precisa de $1 moedas" },
  ],
  [new RegExp("^Confirmer · (\\d+)$"), { en: "Confirm · $1", es: "Confirmar · $1", pt: "Confirmar · $1" }],
  [new RegExp("^Essai · (.+)$"), { en: "Trying · $1", es: "Probando · $1", pt: "Testando · $1" }],
  [new RegExp("^Record (.+)$"), { en: "$1 record", es: "Récord $1", pt: "Recorde $1" }],
];

const TRANSLATIONS = {};

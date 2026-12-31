/* Textes ajoutés depuis la 6.0 */

for (const extraTranslation of EXTRA_TRANSLATIONS)
  TRANSLATIONS[extraTranslation[0]] = { en: extraTranslation[1], es: extraTranslation[2], pt: extraTranslation[3] };

/* Traductions ajoutées en 5.9 : français | anglais | espagnol | portugais. {n} = un nombre quelconque. */
for (const part of `
Duel classé|Ranked duel|Duelo clasificatorio|Duelo ranqueado
Combattre|Fight|Pelear|Lutar
Vrais joueurs|Real players|Jugadores reales|Jogadores reais
Sangsue|Leech|Sanguijuela|Sanguessuga
Tiens la table|Hold the table|Aguanta la mesa|Segura a mesa
Sans enjeu|No stakes|Sin presión|Sem pressão
{n}/{n} leçons|{n}/{n} lessons|{n}/{n} lecciones|{n}/{n} lições
Records|Records|Récords|Recordes
Record {n}|Best {n}|Récord {n}|Recorde {n}
Connexion {n}/{n}|Login {n}/{n}|Conexión {n}/{n}|Login {n}/{n}
Coffres de duel|Duel chests|Cofres de duelo|Baús de duelo
Luxe|Luxury|Lujo|Luxo
Gros|Big|Grande|Grande
Classé solo|Solo ranked|Clasificatoria individual|Ranqueada solo
Elo solo|Solo Elo|Elo individual|Elo solo
{n} V|{n} W|{n} V|{n} V
{n} D|{n} L|{n} D|{n} D
pic Elo {n}|peak Elo {n}|máximo Elo {n}|pico de Elo {n}
Combats|Fights|Combates|Lutas
Un objet qu’on ne trouve que dans les coffres|An item only found in chests|Un objeto que solo sale en cofres|Um item que só vem em baús
Un objet qu’on ne trouve que dans les coffres. {n}/{n} à toi|An item only found in chests. {n}/{n} yours|Un objeto que solo sale en cofres. {n}/{n} tuyos|Um item que só vem em baús. {n}/{n} seus
Bon|Voucher|Vale|Vale
Bon épique|Epic voucher|Vale épico|Vale épico
Bon légendaire|Legendary voucher|Vale legendario|Vale lendário
Utiliser mon bon|Use my voucher|Usar mi vale|Usar meu vale
Choisis n’importe quel article de la boutique.|Pick any item in the shop.|Elige cualquier artículo de la tienda.|Escolha qualquer item da loja.
Choisis un article rare ou épique.|Pick a rare or epic item.|Elige un artículo raro o épico.|Escolha um item raro ou épico.
Choisis ton article en boutique|Pick your item in the shop|Elige tu artículo en la tienda|Escolha seu item na loja
Fidélité|Loyalty|Fidelidad|Fidelidade
Carte de fidélité remplie|Loyalty card filled|Tarjeta de fidelidad completa|Cartão fidelidade completo
{n} / {n} pièces dépensées|{n} / {n} coins spent|{n} / {n} monedas gastadas|{n} / {n} moedas gastas
Promos du jour|Today’s deals|Ofertas del día|Ofertas do dia
Tous les rayons|All sections|Todas las secciones|Todas as seções
{n} ensembles|{n} sets|{n} conjuntos|{n} conjuntos
{n} ensemble|{n} set|{n} conjunto|{n} conjunto
{n} articles|{n} items|{n} artículos|{n} itens
{n} article|{n} item|{n} artículo|{n} item
Complet ✓|Complete ✓|Completo ✓|Completo ✓
Tenues|Outfits|Atuendos|Trajes
Gants et shorts|Gloves and shorts|Guantes y pantalones|Luvas e shorts
Tête et corps|Head and body|Cabeza y cuerpo|Cabeça e corpo
Auras et capes|Auras and capes|Auras y capas|Auras e capas
Danses et gardes|Dances and guards|Bailes y guardias|Danças e guardas
À ma portée|I can afford|A mi alcance|Ao meu alcance
Rien à ta portée ici pour l’instant. Encore quelques combats !|Nothing you can afford here yet. A few more fights!|Nada a tu alcance aquí por ahora. ¡Unos combates más!|Nada ao seu alcance aqui por enquanto. Mais algumas lutas!
Ici tu choisis : un article de la boutique ne tombe jamais d’un coffre.|Here you choose: a shop item never drops from a chest.|Aquí eliges tú: un artículo de la tienda nunca sale de un cofre.|Aqui você escolhe: um item da loja nunca sai de um baú.
−{n} % sur ce qui te manque|−{n}% on what you’re missing|−{n} % en lo que te falta|−{n}% no que falta
Carton|Cardboard|Cartón|Papelão
Dino|Dino|Dino|Dino
Pirate|Pirate|Pirata|Pirata
Dojo|Dojo|Dojo|Dojo
Quartier|Street|Barrio|Quebrada
Gala|Gala|Gala|Gala
Vacances|Holidays|Vacaciones|Férias
Cimetière|Graveyard|Cementerio|Cemitério
Mariage|Wedding|Boda|Casamento
Tribune|Stands|Grada|Arquibancada
Musculation|Weight room|Musculación|Musculação
Royaume|Kingdom|Reino|Reino
Tonnerre|Thunder|Trueno|Trovão
Espace|Space|Espacio|Espaço
Jogging rouge|Red joggers|Jogging rojo|Moletom vermelho
Jogging noir|Black joggers|Jogging negro|Moletom preto
Sortie du trône|Throne exit|Salida del trono|Saída do trono
Paradis|Heaven|Paraíso|Paraíso
Enfer|Hell|Infierno|Inferno
Avec les gemmes : le Pass+, des pièces, ou n’importe quel article.|With gems: the Pass+, coins, or any item.|Con gemas: el Pase+, monedas o cualquier artículo.|Com gemas: o Passe+, moedas ou qualquer item.
Fidélité, toutes les {n} pièces dépensées|Loyalty, every {n} coins spent|Fidelidad, cada {n} monedas gastadas|Fidelidade, a cada {n} moedas gastas
Change tes gemmes en pièces. Plus tu en changes, plus tu en reçois.|Turn your gems into coins. The more you swap, the more you get.|Cambia tus gemas por monedas. Cuantas más cambies, más recibes.|Troque suas gemas por moedas. Quanto mais trocar, mais recebe.
Une heure de combat|One hour of fights|Una hora de combate|Uma hora de luta
Un doublon|A duplicate|Un repetido|Um repetido
Échange|Swap|Cambio|Troca
Échange de gemmes|Gem swap|Cambio de gemas|Troca de gemas
L’échange est définitif.|The swap is final.|El cambio es definitivo.|A troca é definitiva.
Il te manque {n} gemmes.|You need {n} more gems.|Te faltan {n} gemas.|Faltam {n} gemas.
Comment avoir des gemmes|How to get gems|Cómo conseguir gemas|Como conseguir gemas
Pour le Pass+, des pièces ou un article|For the Pass+, coins or an item|Para el Pase+, monedas o un artículo|Para o Passe+, moedas ou um item
Pass gratuit|Free pass|Pase gratis|Passe grátis
cosmétiques|cosmetics|cosméticos|cosméticos
bons à dépenser en boutique|vouchers to spend in the shop|vales para gastar en la tienda|vales para gastar na loja
coffres ouverts tout de suite|chests opened right away|cofres abiertos al instante|baús abertos na hora
clés de coffre|chest keys|llaves de cofre|chaves de baú
Coffres {n} % plus rapides|Chests {n}% faster|Cofres {n} % más rápidos|Baús {n}% mais rápidos
récompenses dorées déjà gagnées t’attendent|golden rewards you already earned are waiting|recompensas doradas ya ganadas te esperan|recompensas douradas já ganhas esperam por você
récompense dorée déjà gagnée t’attend|golden reward you already earned is waiting|recompensa dorada ya ganada te espera|recompensa dourada já ganha espera por você
Tout ce qui est déjà atteint se récupère aussitôt.|Everything already reached is yours at once.|Todo lo ya alcanzado se recoge al instante.|Tudo o que já foi alcançado é seu na hora.
Pass+ actif · ligne dorée débloquée|Pass+ active · golden line unlocked|Pase+ activo · línea dorada desbloqueada|Passe+ ativo · linha dourada liberada
{n} gemmes|{n} gems|{n} gemas|{n} gemas
· {n} clé|· {n} key|· {n} llave|· {n} chave
· {n} clés|· {n} keys|· {n} llaves|· {n} chaves
En boutique|In the shop|En la tienda|Na loja
Hors boutique|Not in the shop|Fuera de la tienda|Fora da loja
Seulement dans les coffres|Only in chests|Solo en cofres|Só em baús
Objet déjà à toi ? Tu reçois des pièces à la place.|Already own it? You get coins instead.|¿Ya lo tienes? Recibes monedas a cambio.|Já é seu? Você recebe moedas no lugar.
Retour à la boutique|Back to the shop|Volver a la tienda|Voltar à loja
Noël sur le ring|Christmas in the ring|Navidad en el ring|Natal no ringue
‹ Retour au ring|‹ Back to the ring|‹ Volver al ring|‹ Voltar ao ringue
ROUTE DES FANS|FAN ROAD|RUTA DE FANS|ROTA DOS FÃS
Palier majeur|Major tier|Nivel importante|Nível importante
Collection complète|Collection complete|Colección completa|Coleção completa
{n} pièces si le tirage est épuisé.|{n} coins if the draw is exhausted.|{n} monedas si el sorteo está agotado.|{n} moedas se o sorteio estiver esgotado.
Combat actif|Active fighting|Combate activo|Luta ativa
Exploit en duel|Duel feat|Hazaña en duelo|Feito em duelo
jusqu’à {n} / h|up to {n} / h|hasta {n} / h|até {n} / h
Ta statue|Your statue|Tu estatua|A tua estátua
Pose|Pose|Pose|Pose
Tenue actuelle|Current outfit|Atuendo actual|Traje atual
Plaque|Plate|Placa|Placa
Titre|Title|Título|Título
Colonnes|Columns|Columnas|Colunas
Projecteur|Spotlight|Foco|Holofote
Taille {n}|Size {n}|Tamaño {n}|Tamanho {n}
Hype · Circuit hebdomadaire|Hype · Weekly circuit|Hype · Circuito semanal|Hype · Circuito semanal
Ta hype cette semaine|Your hype this week|Tu hype esta semana|O teu hype esta semana
À portée|Within reach|A tu alcance|Ao alcance
Suivis|Tracked|Seguidos|Seguidos
Suivis {n}/{n}|Tracked {n}/{n}|Seguidos {n}/{n}|Seguidos {n}/{n}
Obtenus|Earned|Obtenidos|Obtidos
Découverte|Discovery|Descubrimiento|Descoberta
Intermédiaire|Intermediate|Intermedio|Intermédio
Maîtrise|Mastery|Maestría|Mestria
Facile|Easy|Fácil|Fácil
Difficile|Hard|Difícil|Difícil
Obtenir un premier cosmétique hors équipement de base|Get a first cosmetic beyond the starter gear|Consigue un primer cosmético fuera del equipo básico|Obtém um primeiro cosmético fora do equipamento base
Obtenir {n} cosmétiques hors équipement de base|Get {n} cosmetics beyond the starter gear|Consigue {n} cosméticos fuera del equipo básico|Obtém {n} cosméticos fora do equipamento base
Fashion week|Fashion week|Semana de la moda|Semana da moda
Statistiques|Statistics|Estadísticas|Estatísticas
Combat actif · {n} min {n} s|Active fighting · {n} min {n} s|Combate activo · {n} min {n} s|Luta ativa · {n} min {n} s
{n} combats terminés|{n} fights finished|{n} combates terminados|{n} lutas terminadas
{n}/{n} victoires en face-à-face|{n}/{n} head-to-head wins|{n}/{n} victorias cara a cara|{n}/{n} vitórias frente a frente
Précision en duel|Duel accuracy|Precisión en duelo|Precisão em duelo
{n} cosmétique|{n} cosmetic|{n} cosmético|{n} cosmético
{n} cosmétiques|{n} cosmetics|{n} cosméticos|{n} cosméticos
Voir les miens|My items|Mis objetos|Meus itens
+{n} cosmétiques|+{n} cosmetics|+{n} cosméticos|+{n} cosméticos
Pass actif · palier {n}/{n}|Active pass · tier {n}/{n}|Pase activo · nivel {n}/{n}|Passe ativo · nível {n}/{n}
Prochaine pièce de combat|Next fight coin|Próxima moneda de combate|Próxima moeda de luta
Paquet|Bundle|Paquete|Pacote
Session en cours|Current session|Sesión actual|Sessão atual
Créer un paquet|Create a bundle|Crear un paquete|Criar um pacote
Créer un paquet et recommencer à zéro|Create a bundle and start over|Crear un paquete y empezar de cero|Criar um pacote e recomeçar do zero
Journal|Log|Registro|Registo
{n} dernières opérations|last {n} operations|últimas {n} operaciones|últimas {n} operações
Durée des rounds|Round length|Duración de los asaltos|Duração dos rounds
classé solo|solo ranked|clasificatoria individual|ranqueada solo
{n} duels chronométrés|{n} timed duels|{n} duelos cronometrados|{n} duelos cronometrados
hors pauses et abandons|excluding breaks and forfeits|sin pausas ni abandonos|sem pausas nem desistências
Round {n}|Round {n}|Asalto {n}|Round {n}
si atteint|if reached|si se alcanza|se alcançado
K.O. uniquement|K.O. only|Solo K.O.|Só K.O.
{n} sur {n} au round {n}|{n} of {n} in round {n}|{n} de {n} en el asalto {n}|{n} de {n} no round {n}
{n} K.O. techniques|{n} technical K.O.s|{n} K.O. técnicos|{n} K.O. técnicos
{n} aux points|{n} on points|{n} a los puntos|{n} por pontos
Télécharger mes données|Download my data|Descargar mis datos|Descarregar os meus dados
Coffres manqués faute de place|Chests missed for lack of room|Cofres perdidos por falta de espacio|Baús perdidos por falta de espaço
Maîtrise du marteau|Hammer mastery|Maestría del martillo|Mestria do martelo
{n}/{n} victoires|{n}/{n} wins|{n}/{n} victorias|{n}/{n} vitórias
{n}/{n} techniques réussies|{n}/{n} techniques landed|{n}/{n} técnicas logradas|{n}/{n} técnicas conseguidas
Période de suivi|Tracking period|Periodo de seguimiento|Período de acompanhamento
pièces par heure|coins per hour|monedas por hora|moedas por hora
Combat seul|Fighting only|Solo combate|Só luta
Hors palmarès / temps actif|Without honours / active time|Sin palmarés / tiempo activo|Sem palmarés / tempo ativo
Tous gains / temps actif|All earnings / active time|Todas las ganancias / tiempo activo|Todos os ganhos / tempo ativo
Tous gains / temps visible|All earnings / visible time|Todas las ganancias / tiempo visible|Todos os ganhos / tempo visível
Toutes les statistiques|All statistics|Todas las estadísticas|Todas as estatísticas
Victoires|Wins|Victorias|Vitórias
{n} DERNIERS JOURS|LAST {n} DAYS|ÚLTIMOS {n} DÍAS|ÚLTIMOS {n} DIAS
{n} jour de jeu|{n} day played|{n} día de juego|{n} dia de jogo
{n} jours de jeu|{n} days played|{n} días de juego|{n} dias de jogo
Bilan des combats|Fight summary|Balance de combates|Balanço das lutas
Dont parfaites|Of which perfect|De ellas, perfectas|Das quais perfeitas
{n} contres|{n} counters|{n} contras|{n} contras
Mes records de période|My records for the period|Mis récords del periodo|Os meus recordes do período
Mes records|My records|Mis récords|Os meus recordes
{n} pts|{n} pts|{n} pts|{n} pts
{n} de suite|{n} in a row|{n} seguidas|{n} seguidas
pièces / h|coins / h|monedas / h|moedas / h
bonus inclus|bonuses included|bonos incluidos|bónus incluídos
temps de jeu total|total play time|tiempo total de juego|tempo total de jogo
victoires|wins|victorias|vitórias
connexions|logins|conexiones|logins
Pièces par mode|Coins by mode|Monedas por modo|Moedas por modo
Mode|Mode|Modo|Modo
Par heure|Per hour|Por hora|Por hora
Hors parties (pass, défis, connexion, palmarès…) :|Outside games (pass, challenges, login, honours…):|Fuera de partidas (pase, desafíos, conexión, palmarés…):|Fora das partidas (passe, desafios, login, palmarés…):
· solde :|· balance:|· saldo:|· saldo:
Temps par mode|Time by mode|Tiempo por modo|Tempo por modo
Temps|Time|Tiempo|Tempo
Parties|Games|Partidas|Partidas
Durée moy.|Avg. length|Duración media|Duração média
Victoires et défaites|Wins and losses|Victorias y derrotas|Vitórias e derrotas
Aucune partie sur cette période.|No games in this period.|Ninguna partida en este periodo.|Nenhuma partida neste período.
K.O. subis|K.O.s taken|K.O. recibidos|K.O. sofridos
contre-attaques|counter-attacks|contraataques|contra-ataques
K.O. sur la période|K.O.s in the period|K.O. en el periodo|K.O. no período
record|record|récord|recorde
parfaites|perfect|perfectas|perfeitas
de justesse|last-second|por los pelos|à justa
normales|normal|normales|normais
Activité sur {n} jours|Activity over {n} days|Actividad en {n} días|Atividade em {n} dias
Divers|Misc|Varios|Diversos
feintes lues|feints read|fintas leídas|fintas lidas
Elo en ligne|Online Elo|Elo en línea|Elo online
Elo hors ligne|Offline Elo|Elo sin conexión|Elo offline
Le jeu redémarre pour tout traduire.|The game restarts to translate everything.|El juego se reinicia para traducirlo todo.|O jogo reinicia para traduzir tudo.
Volumes, musique, mode silencieux|Volume, music, silent mode|Volumen, música, modo silencioso|Volume, música, modo silencioso
Musique|Music|Música|Música
Public (ring, stade)|Crowd (ring, stadium)|Público (ring, estadio)|Público (ringue, estádio)
Commandes|Controls|Controles|Controlos
Boutons, joystick, contre-attaque, difficulté|Buttons, joystick, counter-attack, difficulty|Botones, joystick, contraataque, dificultad|Botões, joystick, contra-ataque, dificuldade
Affichage du combat|Fight display|Pantalla de combate|Ecrã de luta
Textes, repères, effets|Texts, markers, effects|Textos, guías, efectos|Textos, marcadores, efeitos
Cercles LCA|LCA rings|Círculos LCA|Círculos LCA
Taille du texte, contraste, animations, qualité|Text size, contrast, animations, quality|Tamaño del texto, contraste, animaciones, calidad|Tamanho do texto, contraste, animações, qualidade
Animations|Animations|Animaciones|Animações
Qualité graphique|Graphics quality|Calidad gráfica|Qualidade gráfica
Pays et offres|Country and offers|País y ofertas|País e ofertas
Masquer les offres de trésorerie|Hide vault offers|Ocultar las ofertas de tesorería|Esconder as ofertas de tesouraria
Probabilités des coffres|Chest odds|Probabilidades de los cofres|Probabilidades dos baús
Coffre de rang|Rank chest|Cofre de rango|Baú de rank
Coffre d’or|Gold chest|Cofre de oro|Baú de ouro
Coffret perdu|Lost box|Cofrecito perdido|Caixinha perdida
Gros coffre|Big chest|Cofre grande|Baú grande
Coffre de luxe|Luxury chest|Cofre de lujo|Baú de luxo
Coffre intelligent|Smart chest|Cofre inteligente|Baú inteligente
Coffre interdit|Forbidden chest|Cofre prohibido|Baú proibido
Coffre d’obsidienne|Obsidian chest|Cofre de obsidiana|Baú de obsidiana
Pièces de base du coffre de rang|Base coins of the rank chest|Monedas base del cofre de rango|Moedas base do baú de rank
Table {n}|Table {n}|Mesa {n}|Mesa {n}
BÊTA • {n}|BETA • {n}|BETA • {n}|BETA • {n}
Donner mon avis|Give feedback|Dar mi opinión|Dar a minha opinião
Partager mes statistiques de bêta|Share my beta statistics|Compartir mis estadísticas de beta|Partilhar as minhas estatísticas da beta
Connecte-toi sur le site pour participer.|Sign in on the site to take part.|Inicia sesión en el sitio para participar.|Inicia sessão no site para participar.
Version {n} bêta · en ligne|Version {n} beta · online|Versión {n} beta · en línea|Versão {n} beta · online
← Accueil|← Home|← Inicio|← Início
Salle de boxe|Boxing gym|Gimnasio de boxeo|Ginásio de boxe
Match sans Elo|Match without Elo|Combate sin Elo|Luta sem Elo
Partenaire|Partner|Compañero|Parceiro
Duel complet|Full duel|Duelo completo|Duelo completo
Impossible|Impossible|Imposible|Impossível
Travaille attaque et défense.|Work on attack and defence.|Trabaja ataque y defensa.|Treina ataque e defesa.
Les quatre feintes avancées|The four advanced feints|Las cuatro fintas avanzadas|As quatro fintas avançadas
Pendant l’armé, tape deux fois la zone associée.|During the wind-up, double-tap the matching zone.|Durante la carga, toca dos veces la zona asociada.|Durante a preparação, toca duas vezes na zona associada.
Crochet gauche ↔ Direct|Left hook ↔ Straight|Gancho izquierdo ↔ Directo|Gancho esquerdo ↔ Direto
Crochet droit ↔ Uppercut|Right hook ↔ Uppercut|Gancho derecho ↔ Uppercut|Gancho direito ↔ Uppercut
Personnalité|Personality|Personalidad|Personalidade
Une personnalité tirée à chaque duel.|A personality drawn for each duel.|Una personalidad al azar en cada duelo.|Uma personalidade sorteada em cada duelo.
Vie des deux|Health for both|Vida de ambos|Vida dos dois
Ton endurance|Your stamina|Tu resistencia|A tua resistência
gains actifs|earnings on|ganancias activas|ganhos ativos
Mes duels par personnalité|My duels by personality|Mis duelos por personalidad|Os meus duelos por personalidade
Technicien|Technician|Técnico|Técnico
Punisseur|Punisher|Castigador|Castigador
Calculateur|Calculator|Calculador|Calculista
Provocateur|Taunter|Provocador|Provocador
Caméléon|Chameleon|Camaleón|Camaleão
Droitier|Right-handed|Diestro|Destro
Victoires · Nuls · Défaites. Hors abandons et classé.|Wins · Draws · Losses. Excluding forfeits and ranked.|Victorias · Empates · Derrotas. Sin abandonos ni clasificatorias.|Vitórias · Empates · Derrotas. Sem desistências nem ranqueadas.
✓ Fans niveau {n} ({n}/{n})|✓ Fans level {n} ({n}/{n})|✓ Fans nivel {n} ({n}/{n})|✓ Fãs nível {n} ({n}/{n})
✗ Fans niveau {n} ({n}/{n})|✗ Fans level {n} ({n}/{n})|✗ Fans nivel {n} ({n}/{n})|✗ Fãs nível {n} ({n}/{n})
✗ Elo Champion hors ligne (record {n}/{n})|✗ Offline Champion Elo (best {n}/{n})|✗ Elo Campeón sin conexión (récord {n}/{n})|✗ Elo Campeão offline (recorde {n}/{n})
✓ Elo Champion hors ligne (record {n}/{n})|✓ Offline Champion Elo (best {n}/{n})|✓ Elo Campeón sin conexión (récord {n}/{n})|✓ Elo Campeão offline (recorde {n}/{n})
✗ Battre {n} fois le Champion du monde ({n}/{n})|✗ Beat the World Champion {n} times ({n}/{n})|✗ Vence {n} veces al Campeón del mundo ({n}/{n})|✗ Vence {n} vezes o Campeão do mundo ({n}/{n})
✓ Battre {n} fois le Champion du monde ({n}/{n})|✓ Beat the World Champion {n} times ({n}/{n})|✓ Vence {n} veces al Campeón del mundo ({n}/{n})|✓ Vence {n} vezes o Campeão do mundo ({n}/{n})
Attaquer|Attack|Atacar|Atacar
Les {n} coups|The {n} punches|Los {n} golpes|Os {n} golpes
Chaque coup a son esquive|Every punch has its dodge|Cada golpe tiene su esquiva|Cada golpe tem a sua esquiva
Normale, parfaite, justesse|Normal, perfect, last-second|Normal, perfecta, por los pelos|Normal, perfeita, à justa
L’endurance|Stamina|La resistencia|A resistência
{n} barres, et un souffle à ne pas gâcher|{n} bars, and breath you can’t waste|{n} barras y un aliento que no debes malgastar|{n} barras e um fôlego que não podes desperdiçar
Tromper|Deceive|Engañar|Enganar
Lire|Read|Leer|Ler
Jusqu’à {n} coups, et il est sonné|Up to {n} punches, and he’s stunned|Hasta {n} golpes, y queda aturdido|Até {n} golpes, e fica atordoado
Absorber une partie des dégâts|Absorb part of the damage|Absorber parte del daño|Absorver parte do dano
Battre sa garde|Beat his guard|Romper su guardia|Bater a guarda dele
L’interruption|The interruption|La interrupción|A interrupção
Varier|Mix it up|Variar|Variar
Les dégâts fixes|Fixed damage|El daño fijo|O dano fixo
Trois frappes différentes|Three different strikes|Tres golpes distintos|Três golpes diferentes
L’examen final|The final exam|El examen final|O exame final
Provoquer|Taunt|Provocar|Provocar
Danser puis frapper|Dance, then strike|Bailar y luego golpear|Dançar e depois golpear
Reprendre après une emote|Recover after an emote|Retomar tras un emote|Retomar após um emote
Punir|Punish|Castigar|Punir
Repérer une ouverture|Spot an opening|Detectar una apertura|Detetar uma abertura
Il arme vite : anticipe|He winds up fast: anticipate|Carga rápido: anticípate|Prepara rápido: antecipa
Esquiver un combo ×{n}|Dodge a ×{n} combo|Esquivar un combo ×{n}|Esquivar um combo ×{n}
Trois coups, trois esquives|Three punches, three dodges|Tres golpes, tres esquivas|Três golpes, três esquivas
L’examen {n}|Exam {n}|El examen {n}|O exame {n}
Bot à {n} PV, plus rapide|{n} HP bot, faster|Bot de {n} PV, más rápido|Bot com {n} PV, mais rápido
Frapper|Strike|Golpear|Golpear
Feinte · F|Feint · F|Finta · F|Finta · F
Endurance|Stamina|Resistencia|Resistência
Décision des juges|Judges’ decision|Decisión de los jueces|Decisão dos juízes
Comment contrer ?|How to counter?|¿Cómo contrarrestar?|Como contra-atacar?
Duel contre un bot et classé solo|Duel vs a bot and solo ranked|Duelo contra un bot y clasificatoria individual|Duelo contra um bot e ranqueada solo
Direct ↓|Straight ↓|Directo ↓|Direto ↓
Crochet gauche →|Left hook →|Gancho izquierdo →|Gancho esquerdo →
Crochet droit ←|Right hook ←|Gancho derecho ←|Gancho direito ←
Je reconnais mal le coup|I can’t tell which punch it is|No reconozco bien el golpe|Não reconheço bem o golpe
Il reste en garde|He stays in guard|Se queda en guardia|Ele fica em guarda
Il anticipe mes gestes|He anticipates my moves|Anticipa mis gestos|Antecipa os meus gestos
Il change de bras · FA|He switches arms · AF|Cambia de brazo · FA|Troca de braço · FA
Il enchaîne|He chains punches|Encadena golpes|Encadeia golpes
Il prépare un coup|He’s winding up|Prepara un golpe|Prepara um golpe
Il insiste|He keeps going|Insiste|Insiste
Les séries et les coffres.|Streaks and chests.|Las rachas y los cofres.|As séries e os baús.
Règles communes|Shared rules|Reglas comunes|Regras comuns
Trésorerie|Vault|Tesorería|Tesouraria
Bouclier|Shield|Escudo|Escudo
Préparation|Wind-up|Preparación|Preparação
Exercices|Drills|Ejercicios|Exercícios
Mon compte|My account|Mi cuenta|A minha conta
E-mail|Email|Correo electrónico|E-mail
Mot de passe|Password|Contraseña|Palavra-passe
Mot de passe oublié|Forgot password|He olvidado la contraseña|Esqueci-me da palavra-passe
Importer ou exporter un fichier|Import or export a file|Importar o exportar un archivo|Importar ou exportar um ficheiro
Mot de passe du fichier|File password|Contraseña del archivo|Palavra-passe do ficheiro
Exporter|Export|Exportar|Exportar
Importer|Import|Importar|Importar
Suivi de la bêta|Beta tracking|Seguimiento de la beta|Acompanhamento da beta
FEINTES|FEINTS|FINTAS|FINTAS
PV|HP|PV|PV
Dégâts|Damage|Daño|Dano
Série max.|Max streak|Racha máx.|Série máx.
Gemmes|Gems|Gemas|Gemas
gemmes|gems|gemas|gemas
LA SÉLECTION DU JOUR|TODAY’S SELECTION|LA SELECCIÓN DEL DÍA|A SELEÇÃO DO DIA
↻ Relancer · gratuit|↻ Reroll · free|↻ Renovar · gratis|↻ Renovar · grátis
ENSEMBLE DU JOUR|SET OF THE DAY|CONJUNTO DEL DÍA|CONJUNTO DO DIA
· {n} à réunir|· {n} to collect|· {n} por reunir|· {n} por reunir
{n} à réunir|{n} to collect|{n} por reunir|{n} por reunir
Essayer au miroir →|Try it in the mirror →|Probar en el espejo →|Experimentar ao espelho →
Chances de tirage et doublons|Draw odds and duplicates|Probabilidades y repetidos|Probabilidades e repetidos
Coffre de la boutique · {n} objet|Shop chest · {n} item|Cofre de la tienda · {n} objeto|Baú da loja · {n} objeto
{n} objet|{n} item|{n} objeto|{n} objeto
{n} objets|{n} items|{n} objetos|{n} objetos
Sangsue · coffre hémorragique|Leech · hemorrhagic chest|Sanguijuela · cofre hemorrágico|Sanguessuga · baú hemorrágico
Jogging cargo|Cargo joggers|Chándal cargo|Calças cargo
Bas|Bottoms|Parte inferior|Parte de baixo
Large, poches cargo, kaki.|Loose, cargo pockets, khaki.|Ancho, bolsillos cargo, caqui.|Largo, bolsos cargo, caqui.
Le Flow|The Flow|El Flow|O Flow
Tourner|Turn|Girar|Rodar
Comparer|Compare|Comparar|Comparar
Coups|Punches|Golpes|Golpes
Danse|Dance|Baile|Dança
−{n} % sur les objets manquants|−{n}% on missing items|−{n} % en las piezas que faltan|−{n} % nas peças em falta
Hors exotiques|Exotics excluded|Exóticos excluidos|Exóticos excluídos
Essayer|Try on|Probar|Experimentar
Détail de l’ensemble|Set details|Detalle del conjunto|Detalhe do conjunto
Au prochain combat|Next fight|Próximo combate|Próxima luta
Voir les conditions|See conditions|Ver las condiciones|Ver as condições
Hémorragique|Hemorrhagic|Hemorrágico|Hemorrágico
Le verdict|The Verdict|El veredicto|O veredito
Switch de marteau|Hammer Switch|Cambio de martillo|Troca de martelo
Trou rouge|Red Hole|Agujero rojo|Buraco vermelho
FIN|FINISHER|FINAL|FINAL
1 gemme = {n} pièces, partout dans le jeu.|1 gem = {n} coins, everywhere in the game.|1 gema = {n} monedas, en todo el juego.|1 gema = {n} moedas, em todo o jogo.
Packs de gemmes|Gem packs|Paquetes de gemas|Pacotes de gemas
= {n} pièces|= {n} coins|= {n} monedas|= {n} moedas
En gagner en jouant|Earn them by playing|Gánalas jugando|Ganha a jogar
Paliers du Pass+|Pass+ tiers|Niveles del Pass+|Níveis do Pass+
Tous les {n} paliers du Pass+|Every {n} Pass+ tiers|Cada {n} niveles del Pass+|A cada {n} níveis do Pass+
Tous les {n} niveaux de fans|Every {n} fan levels|Cada {n} niveles de fans|A cada {n} níveis de fãs
À quoi elles servent|What they are for|Para qué sirven|Para que servem
Ouvrir un coffre|Open a chest|Abrir un cofre|Abrir um baú
Palier de pass|Pass tier|Nivel del pase|Nível do passe
Bientôt|Soon|Pronto|Em breve
Boutique|Shop|Tienda|Loja
Ensembles|Sets|Conjuntos|Conjuntos
Ensemble|Set|Conjunto|Conjunto
Coffres|Chests|Cofres|Baús
Coffre mystère|Mystery chest|Cofre misterioso|Baú mistério
Sélection mystère|Mystery selection|Selección misteriosa|Seleção mistério
Touche pour ouvrir|Tap to open|Toca para abrir|Toca para abrir
COLLECTION DE DÉFIS|CHALLENGE COLLECTION|COLECCIÓN DE DESAFÍOS|COLEÇÃO DE DESAFIOS
À gagner|To win|Por ganar|Por ganhar
À gagner · {n}|To win · {n}|Por ganar · {n}|Por ganhar · {n}
Obtenus · {n}|Earned · {n}|Obtenidos · {n}|Obtidos · {n}
À réaliser|To do|Por hacer|Por fazer
Remporter {n} victoires classées à {n} Elo ou plus|Win {n} ranked fights at {n} Elo or more|Consigue {n} victorias clasificatorias con {n} Elo o más|Consegue {n} vitórias ranqueadas com {n} Elo ou mais
Gagner {n} combats 1v1|Win {n} 1v1 fights|Gana {n} combates 1v1|Vence {n} combates 1v1
{n} parties distinctes|{n} separate games|{n} partidas distintas|{n} partidas distintas
palier|tier|nivel|nível
Palier {n}|Tier {n}|Nivel {n}|Nível {n}
Saison {n}|Season {n}|Temporada {n}|Temporada {n}
● Saison {n}|● Season {n}|● Temporada {n}|● Temporada {n}
✓ Pass actif : ton XP va ici|✓ Active pass: your XP goes here|✓ Pase activo: tu XP va aquí|✓ Passe ativo: o teu XP vem para aqui
+{n} niveau|+{n} level|+{n} nivel|+{n} nível
Les récompenses déjà atteintes sont récupérables.|Rewards already reached can be claimed.|Puedes reclamar las recompensas ya alcanzadas.|As recompensas já alcançadas podem ser recolhidas.
Récompense à récupérer tout de suite|Reward ready to claim right away|Recompensa lista para reclamar|Recompensa pronta a recolher
{n}e emplacement de coffre|{n}th chest slot|{n}.º espacio de cofre|{n}.º espaço de baú
{n} coffres en ouverture|{n} chests opening|{n} cofres abriéndose|{n} baús a abrir
en même temps, des coffres|at once, chests|a la vez, cofres|ao mesmo tempo, baús
{n} % plus rapides|{n}% faster|{n} % más rápidos|{n} % mais rápidos
et des|and|y|e
à chaque palier premium ({n} ou {n} tous les {n} paliers) · Solde|on each premium tier ({n} or {n} every {n} tiers) · Balance|en cada nivel premium ({n} o {n} cada {n} niveles) · Saldo|em cada nível premium ({n} ou {n} a cada {n} níveis) · Saldo
Gratuit|Free|Gratis|Grátis
▶ Manque|▶ Missing|▶ Faltan|▶ Faltam
Manque|Missing|Faltan|Faltam
· {n} niveaux|· {n} levels|· {n} niveles|· {n} níveis
· {n} niveau|· {n} level|· {n} nivel|· {n} nível
{n} clé de coffre|{n} chest key|{n} llave de cofre|{n} chave de baú
{n} clés de coffre|{n} chest keys|{n} llaves de cofre|{n} chaves de baú
{n} clé|{n} key|{n} llave|{n} chave
{n} clés|{n} keys|{n} llaves|{n} chaves
Voir|View|Ver|Ver
Boost XP|XP boost|Impulso de XP|Bónus de XP
Sur soi|Worn|Puesto|Vestido
Style|Style|Estilo|Estilo
Cuir ivoire, cheville haute et liseré vermillon.|Ivory leather, high ankle and vermilion trim.|Cuero marfil, tobillo alto y ribete bermellón.|Couro marfim, cano alto e debrum vermelhão.
Daim bleu nuit et contrefort doré.|Midnight blue suede with a gold heel counter.|Ante azul noche y contrafuerte dorado.|Camurça azul-noite e contraforte dourado.
Pieds de stickman, tout simplement|Just stickman feet|Simplemente pies de stickman|Simplesmente pés de stickman
Tige graphite, empiècements menthe et semelle bicolore.|Graphite upper, mint panels and two-tone sole.|Corte grafito, paneles menta y suela bicolor.|Gáspea grafite, painéis menta e sola bicolor.
Un coffre est prêt|A chest is ready|Un cofre está listo|Um baú está pronto
{n} victoires de suite|{n} wins in a row|{n} victorias seguidas|{n} vitórias seguidas
{n} récompenses du pass à récupérer|{n} pass rewards to claim|{n} recompensas del pase por reclamar|{n} recompensas do passe por recolher
{n} récompense du pass à récupérer|{n} pass reward to claim|{n} recompensa del pase por reclamar|{n} recompensa do passe por recolher
{n} paliers de fans à récupérer|{n} fan tiers to claim|{n} niveles de fans por reclamar|{n} níveis de fãs por recolher
{n} palier de fans à récupérer|{n} fan tier to claim|{n} nivel de fans por reclamar|{n} nível de fãs por recolher
Défi|Challenge|Desafío|Desafio
Boss de la semaine|Boss of the week|Jefe de la semana|Boss da semana
Vedette du jour|Today’s highlight|Destacado del día|Destaque do dia
Urbain : bats ton record de {n}|Street: beat your best of {n}|Urbano: supera tu récord de {n}|Urbano: bate o teu recorde de {n}
Lis le coup. Esquive. Riposte.|Read the punch. Dodge. Strike back.|Lee el golpe. Esquiva. Responde.|Lê o golpe. Esquiva. Riposta.
en ligne|online|en línea|online
Reconnaissance|Scouting|Reconocimiento|Reconhecimento
Victoire : Elo et coffre|Win: Elo and chest|Victoria: Elo y cofre|Vitória: Elo e baú
Évolution de ton Elo|Your Elo over time|Evolución de tu Elo|Evolução do teu Elo
Touche une étoile pour suivre jusqu’à trois objectifs.|Tap a star to track up to three goals.|Toca una estrella para seguir hasta tres objetivos.|Toca numa estrela para seguir até três objetivos.
Trois objectifs suivis|Three goals tracked|Tres objetivos seguidos|Três objetivos seguidos
Retire un objectif dans Suivis.|Remove a goal in Tracked.|Quita un objetivo en Seguidos.|Retira um objetivo em Seguidos.
Palmarès|Honours|Palmarés|Palmarés
Payer|Pay|Pagar|Pagar
Achat|Purchase|Compra|Compra
Payer en pièces|Pay with coins|Pagar con monedas|Pagar com moedas
Payer en gemmes|Pay with gems|Pagar con gemas|Pagar com gemas
Compléter en gemmes|Top up with gems|Completar con gemas|Completar com gemas
Solde insuffisant|Not enough funds|Saldo insuficiente|Saldo insuficiente
Ton solde|Your balance|Tu saldo|O teu saldo
Gagne des combats, ouvre tes coffres et finis tes défis du jour pour compléter.|Win fights, open your chests and finish your daily challenges to top up.|Gana combates, abre tus cofres y termina tus desafíos del día para completar.|Vence lutas, abre os teus baús e termina os desafios do dia para completar.
Annuler|Cancel|Cancelar|Cancelar
Ouvrir maintenant|Open now|Abrir ahora|Abrir agora
Gratuit si tu attends la fin du délai.|Free if you wait for the timer.|Gratis si esperas al final del plazo.|Grátis se esperares pelo fim do tempo.
Un article au hasard des boutiques|A random item from the shops|Un artículo al azar de las tiendas|Um artigo aleatório das lojas
Nouvelle soirée|New night|Nueva velada|Nova noite
Ta soirée gratuite du jour est passée.|Your free night for today is used up.|Ya has usado tu velada gratuita de hoy.|Já usaste a tua noite grátis de hoje.
Reprendre avec {n} PV|Resume with {n} HP|Continuar con {n} PV|Retomar com {n} PV
Type révélé après achat|Type revealed after purchase|Tipo revelado tras la compra|Tipo revelado após a compra
Encore {n} Elo avant Platine|{n} Elo to Platinum|{n} Elo para Platino|{n} Elo para Platina
Visage de verre noir|Black Glass Face|Rostro de cristal negro|Rosto de vidro negro
Poings de verre noir|Black Glass Fists|Puños de cristal negro|Punhos de vidro negro
Cuirasse de verre noir|Black Glass Cuirass|Coraza de cristal negro|Couraça de vidro negro
Un crâne taillé dans le verre volcanique. Yeux et fêlures s’embrasent selon ce qu’il ressent : rage, joie, choc, K.O.|A skull carved from volcanic glass. Eyes and cracks flare with what it feels: rage, joy, shock, K.O.|Un cráneo tallado en vidrio volcánico. Ojos y grietas arden según lo que siente: rabia, alegría, impacto, K.O.|Um crânio talhado em vidro vulcânico. Olhos e fendas acendem-se conforme o que sente: raiva, alegria, choque, K.O.
Chaque coup fêle et chauffe le verre. Au cinquième, le gant éclate en lames, dévoile son cœur en fusion, puis les éclats reviennent et le poing se reforge.|Every punch cracks and heats the glass. On the fifth, the glove shatters into blades, bares its molten core, then the shards return and the fist is reforged.|Cada golpe agrieta y calienta el cristal. Al quinto, el guante estalla en cuchillas, muestra su núcleo fundido y luego los fragmentos vuelven y el puño se forja de nuevo.|Cada golpe racha e aquece o vidro. Ao quinto, a luva estilhaça-se em lâminas, revela o núcleo em fusão, depois os fragmentos voltam e o punho é reforjado.
Plaques d’obsidienne tranchantes, épaules en lames et cœur de cristal. Ses veines brûlent au rythme des Poings de verre noir et éclatent quand tu encaisses.|Razor-sharp obsidian plates, bladed shoulders and a crystal heart. Its veins burn in time with the Black Glass Fists and burst when you take a hit.|Placas de obsidiana afiladas, hombros de cuchillas y corazón de cristal. Sus venas arden al ritmo de los Puños de cristal negro y estallan cuando recibes.|Placas de obsidiana cortantes, ombros em lâminas e coração de cristal. As veias ardem ao ritmo dos Punhos de vidro negro e rebentam quando levas um golpe.
{n} à {n} points selon l’adversaire. Une victoire rapporte un coffre.|{n} to {n} points depending on the opponent. A win earns a chest.|{n} a {n} puntos según el rival. Una victoria da un cofre.|{n} a {n} pontos conforme o adversário. Uma vitória dá um baú.
Pas encore de combat 1v1. Lance un duel : tes {n} derniers combats apparaîtront ici.|No 1v1 fight yet. Start a duel: your last {n} fights will show up here.|Aún no hay combates 1v1. Lanza un duelo: tus últimos {n} combates aparecerán aquí.|Ainda não há lutas 1v1. Lança um duelo: as tuas últimas {n} lutas vão aparecer aqui.
Chaque combat terminé compte. Ni achat ni perte pendant tes absences. Gagne des duels classés pour monter dans le classement Hype.|Every finished fight counts. No buying, no loss while you’re away. Win ranked duels to climb the Hype leaderboard.|Cada combate terminado cuenta. Sin compras ni pérdidas durante tus ausencias. Gana duelos clasificatorios para subir en la clasificación Hype.|Cada luta terminada conta. Sem compras nem perdas quando estás ausente. Vence duelos ranqueados para subir na classificação Hype.
Matière selon ton meilleur rang solo. Socle toutes les {n} victoires classées, lumière et taille toutes les {n}. Maximum {n} améliorations par élément et {n} pour la taille.|Material follows your best solo rank. Base every {n} ranked wins, light and size every {n}. At most {n} upgrades per part and {n} for size.|Material según tu mejor rango individual. Base cada {n} victorias clasificatorias, luz y tamaño cada {n}. Máximo {n} mejoras por elemento y {n} de tamaño.|Material conforme o teu melhor rank solo. Base a cada {n} vitórias ranqueadas, luz e tamanho a cada {n}. Máximo de {n} melhorias por elemento e {n} no tamanho.
Victoire classée +{n}|Ranked win +{n}|Victoria clasificatoria +{n}|Vitória ranqueada +{n}
adversaire à plus de {n} Elo au-dessus +{n}|opponent more than {n} Elo above +{n}|rival con más de {n} Elo por encima +{n}|adversário mais de {n} Elo acima +{n}
combat attendu +{n}. Top {n} dès {n} points pour gagner un titre. Fin dans {n} j {n} h.|anticipated fight +{n}. Top {n} from {n} points to win a title. Ends in {n} d {n} h.|combate esperado +{n}. Top {n} desde {n} puntos para ganar un título. Termina en {n} d {n} h.|luta esperada +{n}. Top {n} a partir de {n} pontos para ganhar um título. Termina em {n} d {n} h.
Format actuel|Current format|Formato actual|Formato atual
{n} × {n} s. Les anciens formats restent inclus jusqu’au prochain paquet avec remise à zéro.|{n} × {n} s. Older formats stay included until the next bundle with a reset.|{n} × {n} s. Los formatos antiguos siguen incluidos hasta el próximo paquete con reinicio.|{n} × {n} s. Os formatos antigos continuam incluídos até ao próximo pacote com reposição.
{n} derniers combats et {n} dernières opérations au maximum. Aucun identifiant de compte.|Last {n} fights and last {n} operations at most. No account identifier.|Últimos {n} combates y {n} operaciones como máximo. Ningún identificador de cuenta.|Últimas {n} lutas e {n} operações no máximo. Nenhum identificador de conta.
{n} jour joué sur {n}|{n} day played out of {n}|{n} día jugado de {n}|{n} dia jogado em {n}
{n} jours joués sur {n}|{n} days played out of {n}|{n} días jugados de {n}|{n} dias jogados em {n}
moyenne {n} pièces et {n} s de jeu par jour joué|average {n} coins and {n} s of play per day played|media de {n} monedas y {n} s de juego por día jugado|média de {n} moedas e {n} s de jogo por dia jogado
Crochet G, crochet D, direct, uppercut au début du combat. Se coupe seule après {n} combats.|Left hook, right hook, straight, uppercut at the start of the fight. Turns off by itself after {n} fights.|Gancho I, gancho D, directo, uppercut al inicio del combate. Se apaga sola tras {n} combates.|Gancho E, gancho D, direto, uppercut no início da luta. Desliga-se sozinha após {n} lutas.
Victoire éligible en duel avec une place libre · 100 %. Entraînement et amical · 0 %. Places pleines : tu peux garder le coffre en trésorerie, au prix de sa valeur moyenne. Contre un smurf, on garde le plus rare de deux tirages. Les taux ci-dessous sont ceux d’un tirage.|Eligible duel win with a free slot · 100%. Training and friendly · 0%. Slots full: you can keep the chest in the vault for its average value. Against a smurf, the rarer of two draws is kept. The rates below are for one draw.|Victoria válida en duelo con un espacio libre · 100 %. Entrenamiento y amistoso · 0 %. Espacios llenos: puedes guardar el cofre en tesorería por su valor medio. Contra un smurf, se guarda el más raro de dos sorteos. Las tasas de abajo son las de un sorteo.|Vitória válida em duelo com um espaço livre · 100 %. Treino e amigável · 0 %. Espaços cheios: podes guardar o baú na tesouraria pelo seu valor médio. Contra um smurf, fica o mais raro de dois sorteios. As taxas abaixo são as de um sorteio.
Sangsue · conversion en coffre hémorragique puis chance d’objet hémorragique par coffre converti, hors garantie.|Leech · conversion into a hemorrhagic chest, then chance of a hemorrhagic item per converted chest, guarantee aside.|Sanguijuela · conversión en cofre hemorrágico y luego probabilidad de objeto hemorrágico por cofre convertido, sin contar la garantía.|Sanguessuga · conversão em baú hemorrágico e depois probabilidade de objeto hemorrágico por baú convertido, sem contar a garantia.
Facultatif, sur ce navigateur et ce compte. Combats, progression, économie, coffres et diagnostics techniques sont consultables avec ton profil sur 90 jours. Décoche pour arrêter les envois. La sauvegarde et ses contrôles restent actifs.|Optional, on this browser and this account. Fights, progress, economy, chests and technical diagnostics can be viewed with your profile for 90 days. Untick to stop sending. Saving and its checks stay active.|Opcional, en este navegador y esta cuenta. Combates, progreso, economía, cofres y diagnósticos técnicos se pueden consultar con tu perfil durante 90 días. Desmarca para detener los envíos. El guardado y sus controles siguen activos.|Facultativo, neste navegador e nesta conta. Lutas, progresso, economia, baús e diagnósticos técnicos podem ser consultados com o teu perfil durante 90 dias. Desmarca para parar os envios. A gravação e os seus controlos continuam ativos.
Récompense : palmarès « Jusqu’où tu peux aller ? » + 2 coffres hémorragiques niv. 23, et l’ensemble démoniaque devient obtenable|Reward: “How far can you go?” honour + 2 lvl. 23 hemorrhagic chests, and the demonic set becomes obtainable|Recompensa: palmarés «¿Hasta dónde puedes llegar?» + 2 cofres hemorrágicos niv. 23, y el conjunto demoníaco pasa a ser obtenible|Recompensa: palmarés «Até onde consegues ir?» + 2 baús hemorrágicos nív. 23, e o conjunto demoníaco passa a poder ser obtido
Maintiens le doigt pour garder. Relâche la garde juste avant l’impact pour parer, puis riposte. À pleine jauge, la garde absorbe 63 % pendant 550 ms, puis 50 %. Si tu retentes vite une parade, sa fenêtre se réduit de 21 % et tu dépenses 4 points de garde. Attends 2,3 s après une tentative ou 3,1 s après une réussite.|Hold your finger to guard. Release just before impact to parry, then strike back. At full gauge, the guard absorbs 63% for 550 ms, then 50%. If you retry a parry quickly, its window shrinks by 21% and costs 4 guard points. Wait 2.3 s after an attempt or 3.1 s after a success.|Mantén el dedo para cubrirte. Suelta justo antes del impacto para parar y luego responde. Con la barra llena, la guardia absorbe el 63 % durante 550 ms y después el 50 %. Si repites rápido una parada, su ventana se reduce un 21 % y gastas 4 puntos de guardia. Espera 2,3 s tras un intento o 3,1 s tras un acierto.|Mantém o dedo para defender. Solta mesmo antes do impacto para aparar e depois riposta. Com a barra cheia, a guarda absorve 63 % durante 550 ms e depois 50 %. Se repetires depressa um aparar, a janela encolhe 21 % e gastas 4 pontos de guarda. Espera 2,3 s após uma tentativa ou 3,1 s após um sucesso.
Contre le bot, tape deux fois la zone associée pendant l’armé. Crochet gauche ↔ direct. Crochet droit ↔ uppercut. Une seule substitution. Le coup final inflige 2 dégâts de moins.|Against the bot, double-tap the matching zone during the wind-up. Left hook ↔ straight. Right hook ↔ uppercut. One switch only. The final punch deals 2 less damage.|Contra el bot, toca dos veces la zona asociada durante la carga. Gancho izquierdo ↔ directo. Gancho derecho ↔ uppercut. Un solo cambio. El golpe final hace 2 de daño menos.|Contra o bot, toca duas vezes na zona associada durante a preparação. Gancho esquerdo ↔ direto. Gancho direito ↔ uppercut. Só uma troca. O golpe final causa menos 2 de dano.
Contre un bot, chaque round dure 35 secondes. À la pause, chacun récupère 20 PV, sans dépasser sa vie maximale. Sans K.O., trois juges départagent les frappes efficaces, la défense et la tactique. Ouvre le détail des votes après le combat.|Against a bot, each round lasts 35 seconds. At the break, both recover 20 HP, never above maximum. Without a K.O., three judges weigh effective strikes, defence and tactics. Open the vote details after the fight.|Contra un bot, cada asalto dura 35 segundos. En la pausa, ambos recuperan 20 PV sin superar su vida máxima. Sin K.O., tres jueces valoran los golpes efectivos, la defensa y la táctica. Abre el detalle de los votos tras el combate.|Contra um bot, cada round dura 35 segundos. Na pausa, ambos recuperam 20 PV, sem ultrapassar a vida máxima. Sem K.O., três juízes avaliam os golpes eficazes, a defesa e a tática. Abre o detalhe dos votos após a luta.
99 secondes en continu. Attaque et défends-toi à tout moment. Aucune récupération de mi-combat.|99 seconds straight. Attack and defend at any time. No mid-fight recovery.|99 segundos seguidos. Ataca y defiéndete en cualquier momento. Sin recuperación a mitad del combate.|99 segundos seguidos. Ataca e defende a qualquer momento. Sem recuperação a meio da luta.
Maintiens pour bloquer une partie des dégâts. Si tu lis le contact, relâche juste avant pour parer. Une parade coupe toujours la série.|Hold to block part of the damage. If you read the contact, release just before to parry. A parry always breaks the streak.|Mantén para bloquear parte del daño. Si lees el contacto, suelta justo antes para parar. Una parada siempre corta la serie.|Mantém para bloquear parte do dano. Se leres o contacto, solta mesmo antes para aparar. Um aparar corta sempre a série.
L’uppercut enlève 18 points de garde, les autres frappes 12. Une feinte simple retire 10 points sans infliger de dégâts.|The uppercut removes 18 guard points, other strikes 12. A simple feint removes 10 points without dealing damage.|El uppercut quita 18 puntos de guardia, los demás golpes 12. Una finta simple quita 10 puntos sin hacer daño.|O uppercut tira 18 pontos de guarda, os outros golpes 12. Uma finta simples tira 10 pontos sem causar dano.
Fais une feinte simple. Une esquive engagée en fin d’armement ou une parade dans le vide expose pendant 0,65 s. En défense, reste au centre si le poing ne part pas.|Throw a simple feint. A dodge started late in the wind-up or a parry on nothing leaves you open for 0.65 s. On defence, stay centred if the fist doesn’t leave.|Haz una finta simple. Una esquiva iniciada al final de la carga o una parada al vacío te deja expuesto 0,65 s. En defensa, quédate en el centro si el puño no sale.|Faz uma finta simples. Uma esquiva no fim da preparação ou um aparar no vazio deixa-te exposto 0,65 s. Na defesa, fica ao centro se o punho não sair.
Attends le dernier geste. Direct ↔ crochet gauche. Uppercut ↔ crochet droit. Une fois le poing lancé, la direction est fixe.|Wait for the last move. Straight ↔ left hook. Uppercut ↔ right hook. Once the fist is thrown, the direction is set.|Espera al último gesto. Directo ↔ gancho izquierdo. Uppercut ↔ gancho derecho. Una vez lanzado el puño, la dirección es fija.|Espera pelo último gesto. Direto ↔ gancho esquerdo. Uppercut ↔ gancho direito. Depois de lançado o punho, a direção é fixa.
Dans les 40 dernières ms, esquive de justesse. De 41 à 110 ms, esquive parfaite. Pour couper la série, esquive de justesse au 1er coup, parfaitement ou de justesse au 2e. Au 3e, toute esquive suffit.|In the last 40 ms, last-second dodge. From 41 to 110 ms, perfect dodge. To break the streak, dodge last-second on the 1st punch, perfect or last-second on the 2nd. On the 3rd, any dodge will do.|En los últimos 40 ms, esquiva por los pelos. De 41 a 110 ms, esquiva perfecta. Para cortar la serie, esquiva por los pelos el 1.er golpe, perfecta o por los pelos el 2.º. En el 3.º basta cualquier esquiva.|Nos últimos 40 ms, esquiva à justa. De 41 a 110 ms, esquiva perfeita. Para cortar a série, esquiva à justa no 1.º golpe, perfeita ou à justa no 2.º. No 3.º, qualquer esquiva serve.
Chaque combattant commence à 100 PV et 10 barres de souffle, même face à un smurf. Les sept profils partagent les mêmes gestes. Le rang joue sur leur timing, leur gestion de la garde et leur lecture de tes habitudes.|Each fighter starts with 100 HP and 10 stamina bars, even against a smurf. All seven profiles share the same moves. Rank affects their timing, guard management and how they read your habits.|Cada luchador empieza con 100 PV y 10 barras de aliento, incluso ante un smurf. Los siete perfiles comparten los mismos gestos. El rango influye en su ritmo, su gestión de la guardia y su lectura de tus hábitos.|Cada lutador começa com 100 PV e 10 barras de fôlego, mesmo contra um smurf. Os sete perfis partilham os mesmos gestos. O rank influencia o timing, a gestão da guarda e a leitura dos teus hábitos.
Il peut arriver à tous les rangs, Royale compris. Chance de 3 % par duel, puis 8, 14, 20 et 28 % après 2, 3, 4 et 5 victoires de suite. Un ou deux rangs au-dessus, jamais deux fois de suite. Même barème Elo, série protégée et meilleur de deux tirages de coffre.|It can happen at every rank, Royale included. 3% chance per duel, then 8, 14, 20 and 28% after 2, 3, 4 and 5 wins in a row. One or two ranks above, never twice in a row. Same Elo scale, protected streak and the better of two chest draws.|Puede aparecer en todos los rangos, Royale incluido. 3 % de probabilidad por duelo, luego 8, 14, 20 y 28 % tras 2, 3, 4 y 5 victorias seguidas. Uno o dos rangos por encima, nunca dos veces seguidas. Misma escala Elo, racha protegida y el mejor de dos sorteos de cofre.|Pode surgir em todos os ranks, Royale incluído. 3 % de probabilidade por duelo, depois 8, 14, 20 e 28 % após 2, 3, 4 e 5 vitórias seguidas. Um ou dois ranks acima, nunca duas vezes seguidas. Mesma escala Elo, série protegida e o melhor de dois sorteios de baú.
Si toutes les places sont occupées, garde un coffre mystère au prix de sa valeur moyenne ou refuse sans frais. Quatre places de réserve. Le coffre le plus ancien rejoint automatiquement la première place libre.|If every slot is taken, keep a mystery chest for its average value or decline for free. Four reserve slots. The oldest chest moves automatically to the first free slot.|Si todos los espacios están ocupados, guarda un cofre misterioso por su valor medio o recházalo sin coste. Cuatro espacios de reserva. El cofre más antiguo pasa automáticamente al primer espacio libre.|Se todos os espaços estiverem ocupados, guarda um baú mistério pelo seu valor médio ou recusa sem custos. Quatro espaços de reserva. O baú mais antigo passa automaticamente para o primeiro espaço livre.
Deux minuteurs démarrent ensemble. Les suivants se lancent dès qu’un minuteur se termine, même si tu fermes le jeu. Récupère les récompenses en ouvrant tes coffres prêts.|Two timers start together. The next ones start as soon as a timer ends, even if you close the game. Claim the rewards by opening your ready chests.|Dos temporizadores empiezan juntos. Los siguientes arrancan en cuanto termina uno, aunque cierres el juego. Recoge las recompensas abriendo tus cofres listos.|Dois temporizadores começam juntos. Os seguintes arrancam assim que um termina, mesmo que feches o jogo. Recolhe as recompensas abrindo os baús prontos.
Connecte-toi {n} jours d'affilée pour débloquer l'Ensemble Aube (cheveux, gants et aura exclusifs). Un jour manqué remet la série à zéro.|Log in {n} days in a row to unlock the Dawn Set (exclusive hair, gloves and aura). A missed day resets the streak.|Conéctate {n} días seguidos para desbloquear el Conjunto Alba (pelo, guantes y aura exclusivos). Un día perdido reinicia la racha.|Entra {n} dias seguidos para desbloquear o Conjunto Aurora (cabelo, luvas e aura exclusivos). Um dia falhado repõe a série a zero.
Connecte-toi avec ton e-mail pour retrouver ta progression. Ton pseudo est visible en ligne.|Sign in with your email to get your progress back. Your nickname is visible online.|Inicia sesión con tu correo para recuperar tu progreso. Tu apodo es visible en línea.|Inicia sessão com o teu e-mail para recuperar o teu progresso. O teu nome é visível online.
Choisis un mot de passe de fichier distinct. Pour un ancien fichier, saisis son keypass.|Choose a separate file password. For an old file, enter its keypass.|Elige una contraseña de archivo distinta. Para un archivo antiguo, introduce su keypass.|Escolhe uma palavra-passe de ficheiro diferente. Para um ficheiro antigo, introduz a keypass.
Supabase Auth gère ton e-mail et ton mot de passe. La sauvegarde en ligne est privée entre joueurs. Les administrateurs du projet peuvent la lire. Seuls les fichiers exportés sont chiffrés avec ton mot de passe de fichier.|Supabase Auth handles your email and password. Online saves are private between players. The project’s administrators can read them. Only exported files are encrypted with your file password.|Supabase Auth gestiona tu correo y tu contraseña. El guardado en línea es privado entre jugadores. Los administradores del proyecto pueden leerlo. Solo los archivos exportados se cifran con tu contraseña de archivo.|O Supabase Auth gere o teu e-mail e a tua palavra-passe. A gravação online é privada entre jogadores. Os administradores do projeto podem lê-la. Só os ficheiros exportados são cifrados com a tua palavra-passe de ficheiro.
Dans Réglages, tu peux autoriser ou arrêter le partage des statistiques de combat, de progression, d’économie, de coffres et d’incidents. Les administrateurs peuvent les consulter avec ton pseudo sur 90 jours. Les avis envoyés volontairement sont séparés. Les contrôles de solde et identifiants de transactions sont conservés avec le compte pour éviter les doubles crédits.|In Settings, you can allow or stop sharing fight, progress, economy, chest and incident statistics. Administrators can view them with your nickname for 90 days. Feedback you send voluntarily is separate. Balance checks and transaction identifiers are kept with the account to avoid double credits.|En Ajustes puedes permitir o detener el envío de estadísticas de combate, progreso, economía, cofres e incidencias. Los administradores pueden consultarlas con tu apodo durante 90 días. Las opiniones enviadas voluntariamente van aparte. Los controles de saldo e identificadores de transacciones se conservan con la cuenta para evitar abonos dobles.|Nas Definições, podes permitir ou parar a partilha de estatísticas de luta, progresso, economia, baús e incidentes. Os administradores podem consultá-las com o teu nome durante 90 dias. As opiniões enviadas voluntariamente são separadas. Os controlos de saldo e identificadores de transações são guardados com a conta para evitar créditos duplos.
Pas de publicité, pas de traceur, pas de revente de données. Aucun achat en argent réel n'est possible pour l'instant. Des packs de gemmes payants sont prévus ; les gemmes se gagnent aussi en jouant. Les chances des coffres sont affichées avant chaque ouverture.|No ads, no trackers, no selling of data. No real-money purchase is possible for now. Paid gem packs are planned; gems can also be earned by playing. Chest odds are shown before every opening.|Sin publicidad, sin rastreadores, sin venta de datos. Por ahora no es posible comprar con dinero real. Están previstos paquetes de gemas de pago; las gemas también se ganan jugando. Las probabilidades de los cofres se muestran antes de cada apertura.|Sem publicidade, sem rastreadores, sem venda de dados. Por agora não é possível comprar com dinheiro real. Estão previstos pacotes de gemas pagos; as gemas também se ganham a jogar. As probabilidades dos baús são mostradas antes de cada abertura.
Ce bouton efface les données locales de SWB. Pour supprimer aussi ton compte distant, contacte le responsable du jeu. La suppression du compte Auth supprime les sauvegardes liées.|This button erases SWB’s local data. To delete your remote account too, contact the person in charge of the game. Deleting the Auth account deletes the linked saves.|Este botón borra los datos locales de SWB. Para eliminar también tu cuenta remota, contacta con el responsable del juego. Al eliminar la cuenta Auth se eliminan los guardados asociados.|Este botão apaga os dados locais do SWB. Para eliminar também a tua conta remota, contacta o responsável pelo jogo. A eliminação da conta Auth elimina as gravações associadas.
1 étoile = 1 niveau. {n} niveaux max par stat. En carrière, tu portes la tenue de base : les skins se méritent ailleurs.|1 star = 1 level. {n} levels max per stat. In career you wear the basic outfit: skins are earned elsewhere.|1 estrella = 1 nivel. Máximo {n} niveles por estadística. En carrera llevas el atuendo básico: los aspectos se ganan en otra parte.|1 estrela = 1 nível. Máximo de {n} níveis por estatística. Na carreira usas o traje base: os visuais ganham-se noutro lado.
Un article au hasard des boutiques. Doublon : la moitié de son prix. {n}/{n}|A random item from the shops. Duplicate: half its price. {n}/{n}|Un artículo al azar de las tiendas. Repetido: la mitad de su precio. {n}/{n}|Um artigo aleatório das lojas. Repetido: metade do preço. {n}/{n}
Un doublon rend la moitié de son prix en pièces, quelle que soit sa rareté.|A duplicate returns half its price in coins, whatever its rarity.|Un repetido devuelve la mitad de su precio en monedas, sea cual sea su rareza.|Um repetido devolve metade do preço em moedas, seja qual for a raridade.
Chance de tirer un objet hémorragique selon la table atteinte.|Chance of drawing a hemorrhagic item depending on the table reached.|Probabilidad de sacar un objeto hemorrágico según la mesa alcanzada.|Probabilidade de sair um objeto hemorrágico conforme a mesa alcançada.
Bats Carmoniaque pour obtenir {n} points de pourcentage de plus et une garantie après {n} échecs. Seuls les coffres hémorragiques de table {n} et plus comptent après sa défaite.|Beat Carmoniaque for {n} extra percentage points and a guarantee after {n} misses. Only hemorrhagic chests from table {n} up count after his defeat.|Vence a Carmoniaque para obtener {n} puntos porcentuales más y una garantía tras {n} fallos. Solo cuentan los cofres hemorrágicos de mesa {n} o más tras su derrota.|Vence o Carmoniaque para ganhares mais {n} pontos percentuais e uma garantia após {n} falhas. Só contam os baús hemorrágicos da mesa {n} ou superior depois da sua derrota.
Bats Carmoniaque. Tirage en coffre hémorragique de niveau {n} ou plus.|Beat Carmoniaque. Drawn from level {n}+ hemorrhagic chests.|Vence a Carmoniaque. Sorteo en cofre hemorrágico de nivel {n} o más.|Vence o Carmoniaque. Sorteio em baú hemorrágico de nível {n} ou superior.
Emote de fin : un minuscule trou rouge aspire le perdant, puis l’arène entière se déchire comme du papier mouillé. Toi, tu restes là… à flotter dans l’espace.|Finisher: a tiny red hole swallows the loser, then the whole arena tears like wet paper. You just stay there… floating in space.|Emote final: un minúsculo agujero rojo absorbe al perdedor y luego toda la arena se rasga como papel mojado. Tú te quedas ahí… flotando en el espacio.|Emote final: um minúsculo buraco vermelho suga o derrotado e depois a arena inteira rasga-se como papel molhado. Tu ficas ali… a flutuar no espaço.
La première garde dynamique : mains au menton, elle sautille sans arrêt quand elle ne bouge pas|The first dynamic guard: hands at the chin, it never stops bouncing when idle|La primera guardia dinámica: manos en la barbilla, no para de botar cuando no se mueve|A primeira guarda dinâmica: mãos no queixo, não para de saltitar quando está parada
: {n} pièces en plus des {n} gratuites · une clé tous les {n} paliers + {n} clés en finale · un|: {n} coins on top of the {n} free ones · a key every {n} tiers + {n} keys at the end · a|: {n} monedas además de las {n} gratis · una llave cada {n} niveles + {n} llaves al final · un|: {n} moedas além das {n} grátis · uma chave a cada {n} níveis + {n} chaves no fim · um
Récompenses reçues|Rewards received|Recompensas recibidas|Recompensas recebidas
Voir le palmarès|See trophies|Ver los trofeos|Ver os troféus
XP du pass|Pass XP|XP del pase|XP do passe
Prochaine pièce|Next coin|Próxima moneda|Próxima moeda
{n} %|{n}%|{n} %|{n} %
Boss vaincu|Boss defeated|Jefe derrotado|Boss derrotado
Cadeau surprise|Surprise gift|Regalo sorpresa|Presente surpresa`
  .trim()
  .split("\n")) {
  /* un texte à trous dont une partie des nombres est fixe (« 1v1 ») : tout devient un trou, dans le même ordre */
  const [e, t, s, n] = (/\{n\}/.test(part) ? part.replace(/\d+(?:[.,]\d+)?/g, "{n}") : part).split("|");
  if (n && !TRANSLATIONS[e]) {
    TRANSLATIONS[e] = { en: t, es: s, pt: n };
  }
}

/* noms de rang déjà traduits dans la phrase : motifs */
TRANSLATION_PATTERNS.unshift(
  [/^Encore (.+) Elo avant (.+)$/, { en: "$1 Elo to $2", es: "$1 Elo para $2", pt: "$1 Elo para $2" }],
  [/^Rang (.+)$/, { en: "$1 rank", es: "Rango $1", pt: "Rank $1" }],
  [/^encore (.+) fans$/, { en: "$1 fans to go", es: "faltan $1 fans", pt: "faltam $1 fãs" }],
  [
    /^([\d ]+)\/([\d ]+) XP vers le palier (\d+)$/,
    { en: "$1/$2 XP to tier $3", es: "$1/$2 XP hacia el nivel $3", pt: "$1/$2 XP para o nível $3" },
  ],
  [/^([\d ]+) XP = 1 niveau$/, { en: "$1 XP = 1 tier", es: "$1 XP = 1 nivel", pt: "$1 XP = 1 nível" }],
);

/* Traductions 5.9, suite : textes de combat, leçons de l'Académie, messages. */
for (const part of `
TOI|YOU|TÚ|TU
PRÊTS|READY|LISTOS|PRONTOS
RECONNEXION…|RECONNECTING…|RECONECTANDO…|A RECONECTAR…
PIÉGÉ · +{n} ADV.|BAITED · +{n} OPP.|PICASTE · +{n} RIVAL|MORDESTE · +{n} ADV.
FEINTE LUE +{n}|FEINT READ +{n}|FINTA LEÍDA +{n}|FINTA LIDA +{n}
PIÉGÉ +{n}|BAITED +{n}|PICÓ +{n}|MORDEU +{n}
CHARGE RENDUE|CHARGE RETURNED|CARGA DEVUELTA|CARGA DEVOLVIDA
SESSION {n}/{n}|SESSION {n}/{n}|SESIÓN {n}/{n}|SESSÃO {n}/{n}
TU ATTAQUES|YOU ATTACK|TÚ ATACAS|TU ATACAS
TU DÉFENDS|YOU DEFEND|TÚ DEFIENDES|TU DEFENDES
BOSS VAINCU|BOSS DEFEATED|JEFE DERROTADO|BOSS DERROTADO
RAGE|RAGE|FURIA|FÚRIA
{n}/{n} PV|{n}/{n} HP|{n}/{n} PV|{n}/{n} PV
{n} PV|{n} HP|{n} PV|{n} PV
+{n} PV|+{n} HP|+{n} PV|+{n} PV
PV AU MAX|FULL HP|PV AL MÁXIMO|PV NO MÁXIMO
GARDE BRISÉE|GUARD BROKEN|GUARDIA ROTA|GUARDA QUEBRADA
PLUS D’ENDURANCE|NO STAMINA|SIN RESISTENCIA|SEM RESISTÊNCIA
GARDE|GUARD|GUARDIA|GUARDA
GARDE {n} %|GUARD {n}%|GUARDIA {n} %|GUARDA {n} %
GARDE −{n}|GUARD −{n}|GUARDIA −{n}|GUARDA −{n}
GARDE TRAVERSÉE|GUARD PIERCED|GUARDIA ATRAVESADA|GUARDA FURADA
LÂCHE UN PEU AVANT L’IMPACT|RELEASE JUST BEFORE IMPACT|SUELTA JUSTO ANTES DEL IMPACTO|SOLTA MESMO ANTES DO IMPACTO
SOUFFLE COURT|SHORT OF BREATH|SIN ALIENTO|FÔLEGO CURTO
SOUFFLE|BREATH|ALIENTO|FÔLEGO
SOUFFLE INSUFFISANT|NOT ENOUGH BREATH|ALIENTO INSUFICIENTE|FÔLEGO INSUFICIENTE
ESSOUFFLÉ|WINDED|SIN ALIENTO|SEM FÔLEGO
TABLE {n} GAGNÉE|TABLE {n} WON|MESA {n} GANADA|MESA {n} GANHA
NOUVEAU RECORD|NEW RECORD|NUEVO RÉCORD|NOVO RECORDE
LE COFFRE GROSSIT|THE CHEST GROWS|EL COFRE CRECE|O BAÚ CRESCE
AU SUIVANT…|NEXT ONE…|EL SIGUIENTE…|O PRÓXIMO…
NIV. {n}|LVL. {n}|NIV. {n}|NÍV. {n}
COFFRE|CHEST|COFRE|BAÚ
HÉMO {n} %|HEMO {n}%|HEMO {n} %|HEMO {n} %
COMBO : CHANGE DE ZONE|COMBO: CHANGE ZONE|COMBO: CAMBIA DE ZONA|COMBO: MUDA DE ZONA
PAS DE COMBO SUR UNE FEINTE|NO COMBO OFF A FEINT|SIN COMBO TRAS UNA FINTA|SEM COMBO NUMA FINTA
FA INDISPONIBLE|FA UNAVAILABLE|FA NO DISPONIBLE|FA INDISPONÍVEL
ATTENDS LE 2e COUP|WAIT FOR PUNCH 2|ESPERA EL 2.º GOLPE|ESPERA O 2.º GOLPE
ENTRAÎNEUR ACTIF|COACH ACTIVE|ENTRENADOR ACTIVO|TREINADOR ATIVO
SANS RECORD NI PALMARÈS|NO RECORDS OR TROPHIES|SIN RÉCORDS NI TROFEOS|SEM RECORDES NEM TROFÉUS
{n} ESQUIVES|{n} DODGES|{n} ESQUIVAS|{n} ESQUIVAS
ROUND PROPRE|CLEAN ROUND|ASALTO LIMPIO|ROUND LIMPO
EN GARDE|ON GUARD|EN GUARDIA|EM GUARDA
MODE LIBRE|FREE MODE|MODO LIBRE|MODO LIVRE
FAUCHÉ !|SWEPT!|¡BARRIDO!|VARRIDO!
{n} COUPS|{n} PUNCHES|{n} GOLPES|{n} GOLPES
{n} TOUCHÉ|{n} LANDED|{n} ACERTADOS|{n} ACERTADOS
ENDURANCE|STAMINA|RESISTENCIA|RESISTÊNCIA
ESQUIVES|DODGES|ESQUIVAS|ESQUIVAS
CONTRE|COUNTER|CONTRA|CONTRA
PARÉ|PARRIED|PARADO|APARADO
PARÉ !|PARRIED!|¡PARADO!|APARADO!
PARADE !|PARRY!|¡PARADA!|APARADA!
PARADE TROP TÔT|PARRY TOO EARLY|PARADA MUY PRONTO|APARADA CEDO DEMAIS
PARADE DANS LE VIDE|PARRIED NOTHING|PARADA AL VACÍO|APARADA NO VAZIO
IL A PARÉ DANS LE VIDE|THEY PARRIED NOTHING|PARÓ AL VACÍO|APAROU NO VAZIO
TU ES DÉSÉQUILIBRÉ|YOU’RE OFF BALANCE|ESTÁS DESEQUILIBRADO|ESTÁS DESEQUILIBRADO
FEINTE AVANCÉE|ADVANCED FEINT|FINTA AVANZADA|FINTA AVANÇADA
FEINTE LUE|FEINT READ|FINTA LEÍDA|FINTA LIDA
DOUBLE ESQUIVE|DOUBLE DODGE|DOBLE ESQUIVA|DUPLA ESQUIVA
RÉPÉTÉ|REPEATED|REPETIDO|REPETIDO
PLUS LENT|SLOWER|MÁS LENTO|MAIS LENTO
+{n} SOUFFLE|+{n} BREATH|+{n} ALIENTO|+{n} FÔLEGO
INTERROMPU|INTERRUPTED|INTERRUMPIDO|INTERROMPIDO
INTERROMPU -{n}|INTERRUPTED -{n}|INTERRUMPIDO -{n}|INTERROMPIDO -{n}
Interrompu|Interrupted|Interrumpido|Interrompido
Trop lent|Too slow|Muy lento|Lento demais
Esq.|Dodge|Esq.|Esq.
A calé ton rythme|Has read your rhythm|Ha pillado tu ritmo|Apanhou o teu ritmo
PRIS EN PLEINE DANSE|CAUGHT DANCING|PILLADO BAILANDO|APANHADO A DANÇAR
ÉGALITÉ|DRAW|EMPATE|EMPATE
VUE DU BOT|BOT VIEW|VISTA DEL BOT|VISTA DO BOT
LEÇON RÉUSSIE !|LESSON PASSED!|¡LECCIÓN SUPERADA!|LIÇÃO CONCLUÍDA!
DIPLÔMÉ !|GRADUATED!|¡DIPLOMADO!|DIPLOMADO!
EXAMEN RATÉ|EXAM FAILED|EXAMEN SUSPENDIDO|EXAME FALHADO
RÉESSAIE|TRY AGAIN|REINTENTA|TENTA DE NOVO
ON SE RELÈVE|GET BACK UP|ARRIBA|LEVANTA-TE
CONTINUE|KEEP GOING|SIGUE|CONTINUA
Reprise|Resuming|Reanudación|Recomeço
POUR TOI|FOR YOU|PARA TI|PARA TI
POUR LUI|FOR THEM|PARA EL RIVAL|PARA O RIVAL
TEST {n}/{n}|TEST {n}/{n}|PRUEBA {n}/{n}|TESTE {n}/{n}
METS-LE K.O.|KNOCK THEM OUT|DÉJALO K.O.|PÕE-NO K.O.
TEST RÉUSSI !|TEST PASSED!|¡PRUEBA SUPERADA!|TESTE SUPERADO!
ON RECOMMENCE|START AGAIN|OTRA VEZ|OUTRA VEZ
FACE|FRONT|FRENTE|FRENTE
DOS|BACK|ESPALDA|COSTAS
PRESSION|PRESSURE|PRESIÓN|PRESSÃO
ACTUEL|CURRENT|ACTUAL|ATUAL
ESSAI|TRYING|PRUEBA|TESTE
DUEL CLASSÉ|RANKED DUEL|DUELO CLASIFICATORIO|DUELO RANQUEADO
TA STATUE ICI|YOUR STATUE HERE|TU ESTATUA AQUÍ|A TUA ESTÁTUA AQUI
CEINTURE CLASSÉE|RANKED BELT|CINTURÓN CLASIFICATORIO|CINTURÃO RANQUEADO
SMURF DÉTECTÉ|SMURF DETECTED|SMURF DETECTADO|SMURF DETETADO
Série protégée|Streak protected|Racha protegida|Série protegida
série protégée|streak protected|racha protegida|série protegida
Meilleur de {n} tirages|Best of {n} draws|El mejor de {n} sorteos|Melhor de {n} sorteios
Adversaire trouvé, connexion…|Opponent found, connecting…|Rival encontrado, conectando…|Adversário encontrado, a ligar…
Adversaire parti|Opponent left|El rival se fue|O adversário saiu
Il a quitté avant le combat|They left before the fight|Se fue antes del combate|Saiu antes da luta
Duel interrompu|Duel interrupted|Duelo interrumpido|Duelo interrompido
Impossible de joindre le ring. Réessaie.|Can’t reach the ring. Try again.|No se puede llegar al ring. Reintenta.|Não foi possível chegar ao ringue. Tenta de novo.
Égalité|Draw|Empate|Empate
Nul|Draw|Empate|Empate
Rejouer contre le bot|Play the bot again|Jugar otra vez contra el bot|Jogar outra vez contra o bot
Chercher un nouveau duel|Find a new duel|Buscar otro duelo|Procurar novo duelo
Nouveau record|New record|Nuevo récord|Novo recorde
{n} % de dégâts|{n}% damage|{n} % de daño|{n} % de dano
Série de {n}|Streak of {n}|Racha de {n}|Série de {n}
Défi de la semaine réussi.|Weekly challenge complete.|Reto semanal superado.|Desafio da semana concluído.
Garde les yeux sur le gant et esquive au départ du coup.|Keep your eyes on the glove and dodge as the punch starts.|No pierdas de vista el guante y esquiva cuando salga el golpe.|Mantém os olhos na luva e esquiva quando o golpe sair.
Garde un œil sur le prochain attaquant pendant tes contres.|Keep an eye on the next attacker while you counter.|Vigila al próximo atacante mientras contraatacas.|Fica de olho no próximo atacante enquanto contra-atacas.
Après une esquive, contre dès que le cercle doré apparaît.|After a dodge, counter as soon as the golden circle appears.|Tras esquivar, contraataca cuando aparezca el círculo dorado.|Depois de esquivar, contra-ataca assim que o círculo dourado aparecer.
Observe le départ du gant avant de bouger.|Watch the glove leave before you move.|Mira cómo sale el guante antes de moverte.|Vê a luva sair antes de te mexeres.
Attends le départ du gant pour esquiver.|Wait for the glove to leave before dodging.|Espera a que salga el guante para esquivar.|Espera que a luva saia para esquivar.
Défi du boss réussi|Boss challenge complete|Reto del jefe superado|Desafio do boss concluído
Rejouer|Play again|Jugar otra vez|Jogar de novo
Réessayer|Try again|Reintentar|Tentar de novo
Libre|Free|Libre|Livre
Table {n} perdue|Table {n} lost|Mesa {n} perdida|Mesa {n} perdida
coffre niv. {n}|lvl. {n} chest|cofre niv. {n}|baú nív. {n}
Coffre conservé|Chest kept|Cofre conservado|Baú guardado
Une seule fois par soirée : tu remontes sur la même table avec {n} PV et ton coffre garde son niveau.|Once per night only: you return to the same table with {n} HP and your chest keeps its level.|Solo una vez por noche: vuelves a la misma mesa con {n} PV y tu cofre conserva su nivel.|Só uma vez por noite: voltas à mesma mesa com {n} PV e o teu baú mantém o nível.
COFFRE HÉMORRAGIQUE !|HEMORRHAGIC CHEST!|¡COFRE HEMORRÁGICO!|BAÚ HEMORRÁGICO!
Abandon|Forfeit|Abandono|Desistência
abandon|forfeit|abandono|desistência
Détrôné|Dethroned|Destronado|Destronado
Reprendre une table|Take a table again|Volver a una mesa|Voltar a uma mesa
Mauvaise passe|Rough patch|Mala racha|Má fase
{n} de ton top {n}|{n} of your top {n}|{n} de tu top {n}|{n} do teu top {n}
1er|1st|1.º|1.º
Démarrer la séance|Start the session|Empezar la sesión|Começar a sessão
sans chrono ni gains|no timer, no rewards|sin tiempo ni ganancias|sem cronómetro nem ganhos
PV fixes|Fixed HP|PV fijos|PV fixos
Fin au premier K.O.|Ends at the first K.O.|Termina en el primer K.O.|Termina no primeiro K.O.
{n} emotes maximum|{n} emotes maximum|{n} emotes como máximo|Máximo de {n} emotes
Retire une emote de ta sélection pour en mettre une autre|Remove an emote from your selection to add another|Quita un emote de tu selección para poner otro|Retira um emote da tua seleção para pôr outro
Connexion au ring…|Connecting to the ring…|Conectando al ring…|A ligar ao ringue…
Connexion au salon…|Connecting to the lobby…|Conectando a la sala…|A ligar à sala…
Connexion au compte requise|Account sign-in required|Hay que iniciar sesión|É preciso iniciar sessão
Défi envoyé|Challenge sent|Reto enviado|Desafio enviado
Recherche|Searching|Buscando|A procurar
{n} s|{n} s|{n} s|{n} s
{n} en file|{n} in queue|{n} en cola|{n} na fila
{n} en ligne|{n} online|{n} en línea|{n} online
Annuler le défi|Cancel challenge|Cancelar el reto|Cancelar o desafio
Annuler la recherche|Cancel search|Cancelar la búsqueda|Cancelar a procura
Réessayer la connexion|Retry connection|Reintentar la conexión|Tentar ligar de novo
{n} secondes. Adversaires à {n} Elo maximum. Défis amicaux sans limite.|{n} seconds. Opponents within {n} Elo. Friendly challenges have no limit.|{n} segundos. Rivales a {n} Elo como máximo. Retos amistosos sin límite.|{n} segundos. Adversários até {n} Elo. Desafios amigáveis sem limite.
Connecte-toi pour jouer en ligne.|Sign in to play online.|Inicia sesión para jugar en línea.|Inicia sessão para jogar online.
Personne n'est encore classé. Joue un match pour ouvrir le classement.|Nobody is ranked yet. Play a match to open the leaderboard.|Aún no hay nadie clasificado. Juega un combate para abrir la clasificación.|Ainda ninguém está classificado. Joga uma partida para abrir a classificação.
Envoie une demande avec le pseudo de ton ami.|Send a request with your friend’s nickname.|Envía una solicitud con el apodo de tu amigo.|Envia um pedido com o nome do teu amigo.
Demande d’amitié|Friend request|Solicitud de amistad|Pedido de amizade
Ouvre Duel puis Amis pour répondre.|Open Duel, then Friends to answer.|Abre Duelo y luego Amigos para responder.|Abre Duelo e depois Amigos para responder.
Coffre gagné|Chest won|Cofre ganado|Baú ganho
onglet Duel|Duel tab|pestaña Duelo|separador Duelo
{n} coffres hémorragiques niv. {n}|{n} lvl. {n} hemorrhagic chests|{n} cofres hemorrágicos niv. {n}|{n} baús hemorrágicos nív. {n}
L’ensemble démoniaque peut maintenant sortir des coffres hémorragiques|The demonic set can now drop from hemorrhagic chests|El conjunto demoníaco ya puede salir de los cofres hemorrágicos|O conjunto demoníaco já pode sair dos baús hemorrágicos
K.O. technique|Technical K.O.|K.O. técnico|K.O. técnico
K.O. technique au round {n}|Technical K.O. in round {n}|K.O. técnico en el asalto {n}|K.O. técnico no round {n}
K.O. au round {n}|K.O. in round {n}|K.O. en el asalto {n}|K.O. no round {n}
Revanche amicale|Friendly rematch|Revancha amistosa|Desforra amigável
Revanche amicale ↗|Friendly rematch ↗|Revancha amistosa ↗|Desforra amigável ↗
Coups placés|Punches landed|Golpes acertados|Golpes acertados
encaissés|taken|recibidos|sofridos
Charger la sauvegarde en ligne|Load the online save|Cargar el guardado en línea|Carregar a gravação online
Reconnexion…|Reconnecting…|Reconectando…|A reconectar…
Connexion…|Connecting…|Conectando…|A ligar…
Connexion perdue. Aucun résultat classé.|Connection lost. No ranked result.|Conexión perdida. Ningún resultado clasificatorio.|Ligação perdida. Nenhum resultado ranqueado.
Cosmétique exclusif débloqué|Exclusive cosmetic unlocked|Cosmético exclusivo desbloqueado|Cosmético exclusivo desbloqueado
Changement de rôle|Role switch|Cambio de papel|Troca de papel
Feinte armée|Feint loaded|Finta lista|Finta preparada
Tu attaques|You attack|Tú atacas|Tu atacas
Tu défends|You defend|Tú defiendes|Tu defendes
Touche pour la suite|Tap to continue|Toca para seguir|Toca para continuar
Touche pour le résumé|Tap for the summary|Toca para ver el resumen|Toca para ver o resumo
Touche pour passer|Tap to skip|Toca para saltar|Toca para saltar
Deux coffres s’ouvrent déjà|Two chests are already opening|Ya se están abriendo dos cofres|Já há dois baús a abrir
Un coffre s’ouvre déjà|A chest is already opening|Ya se está abriendo un cofre|Já há um baú a abrir
Un autre coffre s’ouvre|Another chest is opening|Se está abriendo otro cofre|Outro baú está a abrir
Pass+ : deux déverrouillages à la fois|Pass+: two unlocks at once|Pass+: dos aperturas a la vez|Pass+: duas aberturas ao mesmo tempo
Un seul déverrouillage à la fois (deux avec le Pass+)|One unlock at a time (two with Pass+)|Una sola apertura a la vez (dos con el Pass+)|Uma abertura de cada vez (duas com o Pass+)
Entrée débloquée : ensemble démoniaque complet|Entrance unlocked: full demonic set|Entrada desbloqueada: conjunto demoníaco completo|Entrada desbloqueada: conjunto demoníaco completo
Défi XP Pass+|Pass+ XP challenge|Reto XP Pass+|Desafio XP Pass+
Défi XP de la semaine|Weekly XP challenge|Reto XP semanal|Desafio XP da semana
Duel annulé|Duel cancelled|Duelo cancelado|Duelo cancelado
La préparation n’a pas été confirmée.|Preparation wasn’t confirmed.|No se confirmó la preparación.|A preparação não foi confirmada.
Ta tenue|Your outfit|Tu atuendo|O teu traje
Ton arène|Your arena|Tu arena|A tua arena
En attente de l'adversaire…|Waiting for the opponent…|Esperando al rival…|À espera do adversário…
Prêt|Ready|Listo|Pronto
Prêt ✓|Ready ✓|Listo ✓|Pronto ✓
Prêt !|Ready!|¡Listo!|Pronto!
choisir l'arène|choose the arena|elegir la arena|escolher a arena
Valider cette arène|Confirm this arena|Confirmar esta arena|Confirmar esta arena
Choisis ton arène|Choose your arena|Elige tu arena|Escolhe a tua arena
Au hasard|Random|Al azar|Ao acaso
Rue (de base)|Street (basic)|Calle (básica)|Rua (básica)
Ring (de base)|Ring (basic)|Ring (básico)|Ringue (básico)
activé|on|activado|ativado
coupé|off|desactivado|desligado
Le combat continue : pas de pause ici|The fight goes on: no pausing here|El combate sigue: aquí no hay pausa|A luta continua: aqui não há pausa
vague {n}|wave {n}|oleada {n}|vaga {n}
{n} récompenses prêtes|{n} rewards ready|{n} recompensas listas|{n} recompensas prontas
{n} récompense prête|{n} reward ready|{n} recompensa lista|{n} recompensa pronta
Survie|Survival|Supervivencia|Sobrevivência
Mort subite|Sudden death|Muerte súbita|Morte súbita
Seul contre tous|Alone against all|Solo contra todos|Sozinho contra todos
Terminés, bravo !|All done, well played!|¡Terminados, bravo!|Concluídos, bravo!
Diplômé ★★|Graduated ★★|Diplomado ★★|Diplomado ★★
Avancé {n}/{n}|Advanced {n}/{n}|Avanzado {n}/{n}|Avançado {n}/{n}
Palier {n} atteint|Tier {n} reached|Nivel {n} alcanzado|Nível {n} alcançado
Récompense à récupérer : touche Pass sur l’accueil|Reward to claim: tap Pass on the home screen|Recompensa por recoger: toca Pase en el inicio|Recompensa por recolher: toca em Passe no início
Obsidienne !|Obsidian!|¡Obsidiana!|Obsidiana!
Récompense disponible dans Fans|Reward available in Fans|Recompensa disponible en Fans|Recompensa disponível em Fãs
Influence|Influence|Influencia|Influência
Défi du jour réussi|Daily challenge complete|Reto diario superado|Desafio diário concluído
Bon retour|Welcome back|Bienvenido de nuevo|Bem-vindo de volta
Connexion du jour|Daily login|Conexión diaria|Login diário
Jour {n}/{n}|Day {n}/{n}|Día {n}/{n}|Dia {n}/{n}
Examen verrouillé|Exam locked|Examen bloqueado|Exame bloqueado
Diplômé de l’Académie : il t’attend au vestiaire|Academy graduate: it’s waiting in your locker room|Diplomado de la Academia: te espera en el vestuario|Diplomado da Academia: está à tua espera no vestiário
Récompense|Reward|Recompensa|Recompensa
Voir le dos|See the back|Ver la espalda|Ver as costas
Voir de dos|From behind|Ver de espaldas|Ver de costas
Voir de face|From the front|Ver de frente|Ver de frente
Essayer sur moi|Try it on me|Probármelo|Experimentar em mim
Voir l’adversaire|See the opponent|Ver al rival|Ver o adversário
Ton fantôme est prêt : il attaque avec tes coups préférés, feinte autant que toi, enchaîne à ton rythme et esquive comme toi.|Your ghost is ready: it attacks with your favourite punches, feints as much as you, combos at your pace and dodges like you.|Tu fantasma está listo: ataca con tus golpes favoritos, finta tanto como tú, encadena a tu ritmo y esquiva como tú.|O teu fantasma está pronto: ataca com os teus golpes preferidos, finta tanto como tu, encadeia ao teu ritmo e esquiva como tu.
Passer aux tests →|Skip to tests →|Ir a las pruebas →|Ir para os testes →
Passer l’intro →|Skip intro →|Saltar la intro →|Saltar a intro →
Tu es en flow !|You’re in the flow!|¡Estás en flow!|Estás em flow!
Esquives d'affilée {n}/{n}|Dodges in a row {n}/{n}|Esquivas seguidas {n}/{n}|Esquivas seguidas {n}/{n}
Tutoriel|Tutorial|Tutorial|Tutorial
Intro passée|Intro skipped|Intro saltada|Intro saltada
Tutoriel terminé|Tutorial complete|Tutorial terminado|Tutorial concluído
Difficulté Débutant (modifiable dans Réglages)|Beginner difficulty (change it in Settings)|Dificultad Principiante (se cambia en Ajustes)|Dificuldade Iniciante (podes mudar nas Definições)
tu peux refaire le tutoriel dans Réglages|you can replay the tutorial in Settings|puedes repetir el tutorial en Ajustes|podes repetir o tutorial nas Definições
Bon combat|Good fight|Buen combate|Boa luta
Bravo|Well done|Bravo|Bravo
Réussi|Done|Superado|Concluído
Récompense : {n} pièces en bonus|Reward: {n} bonus coins|Recompensa: {n} monedas extra|Recompensa: {n} moedas de bónus
(obtenue)|(claimed)|(obtenida)|(obtida)
Nouveau boss dans {n} jour.|New boss in {n} day.|Nuevo jefe en {n} día.|Novo boss em {n} dia.
Nouveau boss dans {n} jours.|New boss in {n} days.|Nuevo jefe en {n} días.|Novo boss em {n} dias.
gains au temps de jeu|rewards based on play time|ganancias según el tiempo de juego|ganhos conforme o tempo de jogo
Sommet atteint|Summit reached|Cima alcanzada|Topo alcançado
Compare ta tenue en mouvement.|Compare your outfit in motion.|Compara tu atuendo en movimiento.|Compara o teu traje em movimento.
Expressions|Expressions|Expresiones|Expressões
Équiper|Equip|Equipar|Equipar
Essayer {n} jours|Try for {n} days|Probar {n} días|Experimentar {n} dias
Essayer {n} h|Try for {n} h|Probar {n} h|Experimentar {n} h
Équiper le trio|Equip the trio|Equipar el trío|Equipar o trio
Trio acquis|Trio owned|Trío conseguido|Trio obtido
Trio requis|Trio required|Trío necesario|Trio necessário
Équipe les trois pièces pour les {n} techniques|Equip all three items for the {n} techniques|Equipa los tres objetos para las {n} técnicas|Equipa os três objetos para as {n} técnicas
Techniques du marteau|Hammer techniques|Técnicas del martillo|Técnicas do martelo
Partage activé sur cet appareil.|Sharing on for this device.|Compartir activado en este dispositivo.|Partilha ativada neste dispositivo.
Partage désactivé.|Sharing off.|Compartir desactivado.|Partilha desativada.
Statistiques en attente. Nouvelle tentative automatique.|Stats pending. Retrying automatically.|Estadísticas pendientes. Se reintentará solo.|Estatísticas pendentes. Nova tentativa automática.
Offre refusée|Offer declined|Oferta rechazada|Oferta recusada
Offre indisponible|Offer unavailable|Oferta no disponible|Oferta indisponível
aucun débit|no charge|sin cargo|sem custo
en réserve|in reserve|en reserva|em reserva
Connecte-toi sur le site pour envoyer ton avis.|Sign in on the site to send your feedback.|Inicia sesión en el sitio para enviar tu opinión.|Inicia sessão no site para enviares a tua opinião.
Merci, ton avis a été reçu.|Thanks, your feedback was received.|Gracias, hemos recibido tu opinión.|Obrigado, recebemos a tua opinião.
Échec de l’envoi. Ton message reste ici.|Sending failed. Your message stays here.|Error al enviar. Tu mensaje sigue aquí.|Falha no envio. A tua mensagem fica aqui.
Classement mondial|World ranking|Clasificación mundial|Classificação mundial
{n} joueurs classés|{n} ranked players|{n} jugadores clasificados|{n} jogadores classificados
Classement indisponible. Réessaie plus tard.|Leaderboard unavailable. Try again later.|Clasificación no disponible. Reintenta más tarde.|Classificação indisponível. Tenta mais tarde.
Essai indisponible|Trial unavailable|Prueba no disponible|Teste indisponível
Sauvegarde verrouillée|Save locked|Guardado bloqueado|Gravação bloqueada
Abandonner ? (défaite)|Forfeit? (loss)|¿Abandonar? (derrota)|Desistir? (derrota)
Quitter ?|Quit?|¿Salir?|Sair?
Sûr ?|Sure?|¿Seguro?|Tens a certeza?
Remettre à zéro|Reset|Reiniciar|Repor
Prêt à ouvrir (double-tape)|Ready to open (double-tap)|Listo para abrir (doble toque)|Pronto a abrir (toque duplo)
Test en cours, {n} secondes…|Testing, {n} seconds…|Prueba en curso, {n} segundos…|Teste a decorrer, {n} segundos…
Sûr ? Touche encore pour remettre la tenue de base|Sure? Tap again to go back to the basic outfit|¿Seguro? Toca otra vez para volver al atuendo básico|Tens a certeza? Toca outra vez para voltar ao traje base
Tenue enfilée|Outfit on|Atuendo puesto|Traje vestido
Pass activé : toute ton XP va maintenant ici|Pass active: all your XP now goes here|Pase activado: toda tu XP va ahora aquí|Passe ativado: toda a tua XP vai agora para aqui
Récompense à récupérer|Reward to claim|Recompensa por recoger|Recompensa por recolher
Équipe le Marteau de la sentence pour cette emote.|Equip the Sentence Hammer for this emote.|Equipa el Martillo de la sentencia para este emote.|Equipa o Martelo da sentença para este emote.
Vidéo terminée|Video finished|Vídeo terminado|Vídeo terminado
Vidéo indisponible|Video unavailable|Vídeo no disponible|Vídeo indisponível
Tu peux continuer à jouer.|You can keep playing.|Puedes seguir jugando.|Podes continuar a jogar.
Appliquée en box to box (duels et bots)|Applied in box to box (duels and bots)|Aplicada en box to box (duelos y bots)|Aplicada em box to box (duelos e bots)
Téléchargement impossible|Download failed|Descarga imposible|Transferência impossível
Sauvegarde importée|Save imported|Guardado importado|Gravação importada
Se débloque au niveau {n} de fans|Unlocks at fan level {n}|Se desbloquea en el nivel {n} de fans|Desbloqueia no nível {n} de fãs
Les sept adversaires repartent sans souvenir de tes duels.|All seven opponents forget your past duels.|Los siete rivales olvidan tus duelos.|Os sete adversários esquecem os teus duelos.
Places pleines|Slots full|Espacios llenos|Espaços cheios
type révélé après achat|type revealed after purchase|tipo revelado tras la compra|tipo revelado após a compra
Type révélé après achat|Type revealed after purchase|Tipo revelado tras la compra|Tipo revelado após a compra
{n} places de réserve|{n} reserve slots|{n} espacios de reserva|{n} espaços de reserva
Trésorerie|Vault|Tesorería|Tesouraria
coffre mystère|mystery chest|cofre misterioso|baú mistério
Garder|Keep|Guardar|Guardar
Refuser|Decline|Rechazar|Recusar
Coffres pleins|Chests full|Cofres llenos|Baús cheios
libère une place avant le prochain gain|free a slot before your next win|libera un espacio antes de la próxima ganancia|liberta um espaço antes do próximo ganho
hors ligne|offline|sin conexión|offline
Meilleure série|Best streak|Mejor racha|Melhor série
XP de pass|pass XP|XP de pase|XP de passe
soirée|night|noche|noite
Bilan du duel|Duel report|Informe del duelo|Balanço do duelo
Bilan complet|Full report|Informe completo|Balanço completo
Ton efficacité|Your efficiency|Tu eficacia|A tua eficácia
Conseil du coin|Corner advice|Consejo de la esquina|Conselho do canto
Coups et endurance|Punches and stamina|Golpes y resistencia|Golpes e resistência
Technique|Technique|Técnica|Técnica
Touchés|Landed|Acertados|Acertados
Tentés|Thrown|Lanzados|Lançados
Analyse du duel|Duel analysis|Análisis del duelo|Análise do duelo
Déroulé du combat|Fight timeline|Desarrollo del combate|Desenrolar da luta
Les clés du combat|Keys to the fight|Las claves del combate|As chaves da luta
Comparatif|Comparison|Comparativa|Comparação
Équipement porté|Gear worn|Equipamiento usado|Equipamento usado
tes coups|your punches|tus golpes|os teus golpes
ses coups|their punches|sus golpes|os golpes dele
esquive|dodge|esquiva|esquiva
audace|boldness|audacia|audácia
prétention|swagger|arrogancia|arrogância
pour toi|for you|para ti|para ti
pour lui|for them|para el rival|para o rival
(interrompu par K.O.)|(stopped by K.O.)|(detenido por K.O.)|(interrompido por K.O.)
Décision finale des juges|Judges’ final decision|Decisión final de los jueces|Decisão final dos juízes
Comprendre les trois votes|Understand the three votes|Entender los tres votos|Perceber os três votos
Smurf · adversaire simulé|Smurf · simulated opponent|Smurf · rival simulado|Smurf · adversário simulado
Tenue non enregistrée|Outfit not saved|Atuendo no guardado|Traje não guardado
Pic Elo au jour du duel ·|Peak Elo on duel day ·|Elo máximo el día del duelo ·|Pico de Elo no dia do duelo ·
tables gagnées|tables won|mesas ganadas|mesas ganhas
table gagnée|table won|mesa ganada|mesa ganha
Tous les rangs|All ranks|Todos los rangos|Todos os ranks
Classement établi.|Ranking set.|Clasificación establecida.|Classificação definida.
Prochain rang :|Next rank:|Próximo rango:|Próximo rank:
à {n} Elo (encore {n}).|at {n} Elo ({n} to go).|a {n} Elo (faltan {n}).|a {n} Elo (faltam {n}).
Rang maximum atteint.|Top rank reached.|Rango máximo alcanzado.|Rank máximo alcançado.
Joue un premier duel pour voir ta courbe.|Play a first duel to see your curve.|Juega un primer duelo para ver tu curva.|Joga um primeiro duelo para veres a tua curva.
Cristal d’obsidienne|Obsidian crystal|Cristal de obsidiana|Cristal de obsidiana
cristal d’obsidienne|obsidian crystal|cristal de obsidiana|cristal de obsidiana
cristaux|crystals|cristales|cristais
{n}/{n} · à {n}, une obsidienne garantie|{n}/{n} · at {n}, one obsidian guaranteed|{n}/{n} · con {n}, una obsidiana garantizada|{n}/{n} · com {n}, uma obsidiana garantida
Peut contenir un|May contain an|Puede contener un|Pode conter um
· tu en as|· you have|· tienes|· tens
, à {n} une obsidienne est garantie|, at {n} an obsidian is guaranteed|, con {n} se garantiza una obsidiana|, com {n} há uma obsidiana garantida
NOUVEAU|NEW|NUEVO|NOVO
nouveau|new|nuevo|novo
nouveaux|new|nuevos|novos
Super !|Great!|¡Genial!|Boa!
doublon|duplicate|repetido|repetido
(dont {n} de doublons)|({n} from duplicates)|({n} de repetidos)|({n} de repetidos)
Ouvrir|Open|Abrir|Abrir
il est prêt|it’s ready|está listo|está pronto
Ouverture en cours|Opening|Abriéndose|A abrir
encore {n}|{n} left|faltan {n}|faltam {n}
En attente|Waiting|En espera|Em espera
Départ automatique dans {n}|Starts automatically in {n}|Empieza solo en {n}|Começa sozinho em {n}
Lancer l’ouverture|Start opening|Empezar la apertura|Começar a abertura
un seul à la fois|one at a time|solo uno a la vez|um de cada vez
Ouvrir avec une clé|Open with a key|Abrir con una llave|Abrir com uma chave
Ouvrir maintenant|Open now|Abrir ahora|Abrir agora
Changer|Change|Cambiar|Mudar
ouverture|opening|apertura|abertura
Valeur moyenne|Average value|Valor medio|Valor médio
par victoire|per win|por victoria|por vitória
choisir|choose|elegir|escolher
Pass + · deux ouvertures automatiques|Pass + · two automatic openings|Pass + · dos aperturas automáticas|Pass + · duas aberturas automáticas
Les coffres prêts restent à récupérer.|Ready chests still need to be claimed.|Los cofres listos quedan por recoger.|Os baús prontos ficam por recolher.
Transfert automatique dès qu’une place se libère.|Moves automatically as soon as a slot is free.|Pasa solo en cuanto se libera un espacio.|Passa sozinho assim que um espaço fica livre.
Heure de combat actif|Hour of active fighting|Hora de combate activo|Hora de luta ativa
Objectifs de saison|Season objectives|Objetivos de temporada|Objetivos da temporada
{n} XP par heure de combat, en plus des objectifs.|{n} XP per hour of fighting, on top of objectives.|{n} XP por hora de combate, además de los objetivos.|{n} XP por hora de luta, além dos objetivos.
· réservés au Pass+|· Pass+ only|· solo con Pass+|· só com Pass+
Activer ce pass|Activate this pass|Activar este pase|Ativar este passe
Pass terminé, bravo !|Pass complete, well done!|¡Pase terminado, bravo!|Passe concluído, bravo!
Pass+ actif|Pass+ active|Pass+ activo|Pass+ ativo
ligne dorée débloquée|golden line unlocked|línea dorada desbloqueada|linha dourada desbloqueada
Choisis un décor disponible pour ce duel. Aucun effet sur les dégâts.|Pick an available setting for this duel. No effect on damage.|Elige un escenario disponible para este duelo. No afecta al daño.|Escolhe um cenário disponível para este duelo. Não afeta o dano.
Ou gratuit si tu réussis :|Or free if you achieve:|O gratis si logras:|Ou grátis se conseguires:
pas d’emote de fin : ton stickman ne fera rien à la victoire|no finisher: your stickman will do nothing on a win|sin emote final: tu stickman no hará nada al ganar|sem emote final: o teu stickman não fará nada ao vencer
Jusqu'à {n} tenues. En duel en ligne, une tenue enregistrée se met en une touche.|Up to {n} outfits. In online duels, a saved outfit goes on in one tap.|Hasta {n} atuendos. En duelo en línea, un atuendo guardado se pone con un toque.|Até {n} trajes. Em duelo online, um traje guardado veste-se com um toque.
Enregistrer la tenue actuelle|Save current outfit|Guardar el atuendo actual|Guardar o traje atual
Aucun résultat. Change les filtres ou touche Tout.|No results. Change the filters or tap All.|Sin resultados. Cambia los filtros o toca Todo.|Sem resultados. Muda os filtros ou toca em Tudo.
Arrive bientôt|Coming soon|Muy pronto|Em breve
Obtenu|Obtained|Obtenido|Obtido
Terminé|Finished|Terminado|Concluído
Validé|Validated|Validado|Validado
Chargement du classement…|Loading leaderboard…|Cargando la clasificación…|A carregar a classificação…
Aucun point cette semaine.|No points this week.|Ningún punto esta semana.|Nenhum ponto esta semana.
Classement indisponible pour l’instant.|Leaderboard unavailable for now.|Clasificación no disponible por ahora.|Classificação indisponível por agora.
Parfaites|Perfect|Perfectas|Perfeitas
Justesse|Last-second|Por los pelos|À justa
Normales|Normal|Normales|Normais
Coups reçus|Punches taken|Golpes recibidos|Golpes sofridos
Une parfaite = zone dorée, une de justesse = zone rouge au tout dernier moment.|Perfect = golden zone, last-second = red zone at the very last moment.|Perfecta = zona dorada, por los pelos = zona roja en el último momento.|Perfeita = zona dourada, à justa = zona vermelha no último momento.
Mise en pratique|Practice|Práctica|Prática
Vie normale|Normal health|Vida normal|Vida normal
pas d’Elo|no Elo|sin Elo|sem Elo
Vie illimitée|Unlimited health|Vida ilimitada|Vida ilimitada
pas de chrono|no timer|sin cronómetro|sem cronómetro
+{n} pièces la première fois|+{n} coins the first time|+{n} monedas la primera vez|+{n} moedas na primeira vez
Repasser l’examen|Retake the exam|Repetir el examen|Repetir o exame
Passer l’examen|Take the exam|Hacer el examen|Fazer o exame
Refaire l’exercice|Redo the drill|Repetir el ejercicio|Repetir o exercício
S’entraîner|Train|Entrenar|Treinar
✓ Réussie|✓ Passed|✓ Superada|✓ Concluída
Difficulté du bot|Bot difficulty|Dificultad del bot|Dificuldade do bot
Survêtement SWB|SWB tracksuit|Chándal SWB|Fato de treino SWB
T-shirt SWB|SWB T-shirt|Camiseta SWB|T-shirt SWB
Se baisser|Duck|Agacharse|Baixar
Recul|Step back|Atrás|Recuar
Esquive gauche|Dodge left|Esquiva izquierda|Esquiva esquerda
Esquive droite|Dodge right|Esquiva derecha|Esquiva direita
Mannequin|Mannequin|Maniquí|Manequim
Collection exotique|Exotic collection|Colección exótica|Coleção exótica
Seuls les coffres hémorragiques de table {n} et plus comptent après sa défaite.|Only hemorrhagic chests from table {n} up count after his defeat.|Solo cuentan los cofres hemorrágicos de mesa {n} o más tras su derrota.|Só contam os baús hemorrágicos da mesa {n} ou superior após a sua derrota.
Niv.|Lvl.|Niv.|Nív.
Équilibrage|Balance|Equilibrio|Equilíbrio
Amélioration|Improvement|Mejora|Melhoria
Avis|Feedback|Opinión|Opinião
Envoi avec ton compte et le dernier mode joué. Fenêtre de consultation de {n} jours.|Sent with your account and the last mode played. Viewable for {n} days.|Se envía con tu cuenta y el último modo jugado. Consultable durante {n} días.|Enviado com a tua conta e o último modo jogado. Consultável durante {n} dias.
Joindre les trois derniers codes d’erreur|Attach the last three error codes|Adjuntar los tres últimos códigos de error|Anexar os três últimos códigos de erro
Envoyer|Send|Enviar|Enviar
Suivre|Track|Seguir|Seguir
Tape au centre en haut pour un|Tap the top centre for a|Toca arriba en el centro para un|Toca ao centro em cima para um
direct|straight|directo|direto
({n}) et en bas pour un|({n}) and the bottom for an|({n}) y abajo para un|({n}) e em baixo para um
uppercut|uppercut|uppercut|uppercut
({n}). Tape à gauche ou à droite pour un crochet ({n} ou {n} avec ta main dominante).|({n}). Tap left or right for a hook ({n}, or {n} with your dominant hand).|({n}). Toca a la izquierda o a la derecha para un gancho ({n}, o {n} con tu mano dominante).|({n}). Toca à esquerda ou à direita para um gancho ({n}, ou {n} com a tua mão dominante).
Pose le doigt,|Put your finger down,|Pon el dedo,|Pousa o dedo,
garde-le appuyé|keep it pressed|mantenlo pulsado|mantém-no premido
et glisse dans une direction. Lève le doigt pour revenir au centre. Chaque esquive coûte|and slide in a direction. Lift your finger to return to the centre. Each dodge costs|y desliza en una dirección. Levanta el dedo para volver al centro. Cada esquiva cuesta|e desliza numa direção. Levanta o dedo para voltar ao centro. Cada esquiva custa
{n} barre|{n} bar|{n} barra|{n} barra
d'endurance.|of stamina.|de resistencia.|de resistência.
→ glisse vers le|→ slide|→ desliza hacia|→ desliza para
bas|down|abajo|baixo
haut|up|arriba|cima
droite|right|la derecha|a direita
gauche|left|la izquierda|a esquerda
(baisse-toi)|(duck)|(agáchate)|(baixa-te)
(recule)|(step back)|(retrocede)|(recua)
→ penche à|→ lean|→ inclínate a|→ inclina-te para
Mauvaise direction = tu prends le coup en entier. Regarde son bras pendant l'armé : il te dit quel coup arrive.|Wrong direction = you take the full hit. Watch their arm during the wind-up: it tells you which punch is coming.|Dirección equivocada = te comes el golpe entero. Mira su brazo durante la carga: te dice qué golpe viene.|Direção errada = levas o golpe inteiro. Olha para o braço dele na preparação: diz-te que golpe vem.
Une esquive normale rend {n} barre. Une parfaite en rend {n} dans les {n} dernières ms. Dans les {n} dernières ms, c’est une esquive de justesse, +{n}. Une esquive réussie efface la répétition.|A normal dodge gives back {n} bar. A perfect one gives {n} in the last {n} ms. In the last {n} ms it’s a last-second dodge, +{n}. A successful dodge clears repetition.|Una esquiva normal devuelve {n} barra. Una perfecta devuelve {n} en los últimos {n} ms. En los últimos {n} ms es una esquiva por los pelos, +{n}. Una esquiva lograda borra la repetición.|Uma esquiva normal devolve {n} barra. Uma perfeita devolve {n} nos últimos {n} ms. Nos últimos {n} ms é uma esquiva à justa, +{n}. Uma esquiva conseguida apaga a repetição.
Tu as {n} barres. Direct {n}, crochet {n}, uppercut {n}, esquive {n}. La première touche rend {n}. Sans assez de souffle, tu peux encore frapper et esquiver plus lentement. Repose-toi au centre pour récupérer.|You have {n} bars. Straight {n}, hook {n}, uppercut {n}, dodge {n}. The first hit gives back {n}. Without enough breath you can still punch and dodge, but slower. Rest in the centre to recover.|Tienes {n} barras. Directo {n}, gancho {n}, uppercut {n}, esquiva {n}. El primer acierto devuelve {n}. Sin aliento suficiente aún puedes golpear y esquivar, más lento. Descansa en el centro para recuperarte.|Tens {n} barras. Direto {n}, gancho {n}, uppercut {n}, esquiva {n}. O primeiro acerto devolve {n}. Sem fôlego suficiente ainda podes bater e esquivar, mais devagar. Descansa ao centro para recuperar.
Tape deux fois rapidement dans la même zone. Si le bot esquive ta feinte, frappe dès qu’il est piégé. S’il reste immobile, il récupère {n} barre et tu perds {n} supplémentaire.|Double-tap the same zone quickly. If the bot dodges your feint, strike while it’s trapped. If it stays still, it recovers {n} bar and you lose {n} more.|Toca dos veces rápido en la misma zona. Si el bot esquiva tu finta, golpea en cuanto quede atrapado. Si no se mueve, recupera {n} barra y tú pierdes {n} más.|Toca duas vezes depressa na mesma zona. Se o bot esquivar a tua finta, bate assim que ficar preso. Se ficar parado, recupera {n} barra e tu perdes mais {n}.
Attends que le poing parte. Si tu reconnais une feinte, reste au centre. Une parade dans le vide ou une esquive précipitée te rendent vulnérable.|Wait for the fist to leave. If you spot a feint, stay in the centre. Parrying nothing or dodging too soon leaves you open.|Espera a que salga el puño. Si reconoces una finta, quédate en el centro. Una parada al vacío o una esquiva precipitada te dejan vulnerable.|Espera que o punho saia. Se reconheceres uma finta, fica ao centro. Uma aparada no vazio ou uma esquiva apressada deixam-te vulnerável.
Tape une autre zone pour enchaîner. Dès le départ du deuxième coup, confirme le troisième dans une zone différente. Il coûte {n} de plus et ne s’annule pas. Trois touches nettes sonnent pendant {n} s.|Tap another zone to combo. As the second punch leaves, confirm the third in a different zone. It costs {n} more and can’t be cancelled. Three clean hits stun for {n} s.|Toca otra zona para encadenar. En cuanto salga el segundo golpe, confirma el tercero en una zona distinta. Cuesta {n} más y no se cancela. Tres aciertos limpios aturden {n} s.|Toca noutra zona para encadear. Assim que o segundo golpe sair, confirma o terceiro numa zona diferente. Custa mais {n} e não se cancela. Três acertos limpos atordoam {n} s.
Lance un coup puis|Throw a punch, then|Lanza un golpe y luego|Lança um golpe e depois
tape deux fois la zone associée|double-tap the matching zone|toca dos veces la zona asociada|toca duas vezes na zona associada
pendant l’armé.|during the wind-up.|durante la carga.|durante a preparação.
Crochet gauche ↔ direct|Left hook ↔ straight|Gancho izquierdo ↔ directo|Gancho esquerdo ↔ direto
Crochet droit ↔ uppercut|Right hook ↔ uppercut|Gancho derecho ↔ uppercut|Gancho direito ↔ uppercut
Tu as {n} s pour les trois appuis. Le second coup remplace le premier et part environ {n} s après. Une seule substitution par attaque. Tu paies {n} barre et le second coup : le premier est remboursé.|You have {n} s for all three taps. The second punch replaces the first and goes off about {n} s later. One switch per attack. You pay {n} bar plus the second punch: the first one is refunded.|Tienes {n} s para los tres toques. El segundo golpe sustituye al primero y sale unos {n} s después. Una sola sustitución por ataque. Pagas {n} barra y el segundo golpe: el primero se devuelve.|Tens {n} s para os três toques. O segundo golpe substitui o primeiro e sai cerca de {n} s depois. Uma só substituição por ataque. Pagas {n} barra e o segundo golpe: o primeiro é devolvido.
Pose le doigt sans glisser|Put your finger down without sliding|Pon el dedo sin deslizar|Pousa o dedo sem deslizar
et garde-le appuyé ({n} s) : tu te mets en garde. Au clavier : G ou Maj.|and hold it ({n} s): you raise your guard. On keyboard: G or Shift.|y mantenlo pulsado ({n} s): te pones en guardia. En teclado: G o Mayús.|e mantém-no premido ({n} s): pões-te em guarda. No teclado: G ou Shift.
Ta garde a un|Your guard has a|Tu guardia tiene una|A tua guarda tem uma
À pleine jauge, la garde absorbe|At full gauge, the guard absorbs|Con la barra llena, la guardia absorbe|Com a barra cheia, a guarda absorve
{n} % pendant {n} s|{n}% for {n} s|el {n} % durante {n} s|{n} % durante {n} s
Elle coûte aussi|It also costs|También cuesta|Também custa
Utile quand tu ne sais pas d'où vient le coup (feinte avancée, adversaire très rapide).|Useful when you can’t tell where the punch comes from (advanced feint, very fast opponent).|Útil cuando no sabes de dónde viene el golpe (finta avanzada, rival muy rápido).|Útil quando não sabes de onde vem o golpe (finta avançada, adversário muito rápido).
parade|parry|parada|aparada
est dure à placer|is hard to land|es difícil de colocar|é difícil de acertar
, tu es sonné et sans garde pendant plus d'{n} s|, you’re stunned with no guard for over {n} s|, quedas aturdido y sin guardia más de {n} s|, ficas atordoado e sem guarda mais de {n} s
Tiens ta garde {n} ms au moins, puis lâche juste avant le contact. Une parade annule le combo et déséquilibre pendant {n}, {n} ou {n} ms selon la frappe.|Hold your guard at least {n} ms, then release just before contact. A parry cancels the combo and unbalances for {n}, {n} or {n} ms depending on the punch.|Mantén la guardia al menos {n} ms y suelta justo antes del contacto. Una parada anula el combo y desequilibra {n}, {n} o {n} ms según el golpe.|Mantém a guarda pelo menos {n} ms e solta mesmo antes do contacto. Uma aparada anula o combo e desequilibra {n}, {n} ou {n} ms conforme o golpe.
bulle bleue|blue bubble|burbuja azul|bolha azul
autour de lui = il est en garde. Il ne peut parer que dans ce cas.|around them = they’re on guard. They can only parry then.|a su alrededor = está en guardia. Solo puede parar en ese caso.|à volta dele = está em guarda. Só pode aparar nesse caso.
Feinte simple|Simple feint|Finta simple|Finta simples
: il lâche sa garde pour rien et|: they drop their guard for nothing and|: suelta la guardia para nada y|: larga a guarda para nada e
mord|bite|pica|morde
Attendre|Wait|Esperar|Esperar
: il finit par la lâcher|: they end up dropping it|: acaba soltándola|: acaba por a largar
Pierre-feuille-ciseaux : la parade bat le coup, la feinte bat la parade.|Rock-paper-scissors: the parry beats the punch, the feint beats the parry.|Piedra, papel o tijera: la parada gana al golpe, la finta gana a la parada.|Pedra, papel ou tesoura: a aparada vence o golpe, a finta vence a aparada.
Touche pendant son armement pour annuler son attaque. Anticipe avec un direct. Une interruption ne change pas les dégâts.|Hit during their wind-up to cancel the attack. Anticipate with a straight. An interrupt doesn’t change the damage.|Golpea durante su carga para anular el ataque. Anticípate con un directo. Una interrupción no cambia el daño.|Acerta durante a preparação dele para anular o ataque. Antecipa com um direto. Uma interrupção não muda o dano.
Tout ce que tu as appris, contre un|Everything you’ve learned, against a|Todo lo que has aprendido, contra un|Tudo o que aprendeste, contra um
bot Normal|Normal bot|bot Normal|bot Normal
qui attaque, esquive, feinte et se met en garde.|that attacks, dodges, feints and guards.|que ataca, esquiva, finta y se pone en guardia.|que ataca, esquiva, finta e se põe em guarda.
: un K.O. et c'est raté, tu pourras réessayer.|: one K.O. and it’s over, you can try again.|: un K.O. y fallas, podrás reintentarlo.|: um K.O. e falhas, podes tentar de novo.
Récompense : le|Reward: the|Recompensa: el|Recompensa: o
, réservé aux diplômés|, for graduates only|, solo para diplomados|, só para diplomados
Disponible une fois les {n} leçons réussies|Available once you pass the {n} lessons|Disponible al superar las {n} lecciones|Disponível depois de concluíres as {n} lições
Lance une emote en combat pendant au moins {n} s, puis touche dans les deux secondes qui suivent. La danse ne modifie pas les dégâts.|Use an emote in a fight for at least {n} s, then land a hit within two seconds. Dancing doesn’t change damage.|Usa un emote en combate al menos {n} s y acierta en los dos segundos siguientes. El baile no cambia el daño.|Usa um emote na luta pelo menos {n} s e acerta nos dois segundos seguintes. A dança não muda o dano.
Laisse l’adversaire danser puis touche pendant son emote. Vise l’ouverture sans te précipiter.|Let the opponent dance, then hit during their emote. Aim for the opening without rushing.|Deja que el rival baile y golpea durante su emote. Busca el hueco sin precipitarte.|Deixa o adversário dançar e acerta durante o emote dele. Procura a abertura sem pressa.
Le bot lance un coup puis|The bot throws a punch, then|El bot lanza un golpe y luego|O bot lança um golpe e depois
le change au dernier moment|switches it at the last moment|lo cambia en el último momento|muda-o no último momento
, elle, ne dépend que du moment.|only depends on timing.|solo depende del momento.|só depende do momento.
Tiens ta garde pendant son armé|Hold your guard during the wind-up|Mantén la guardia durante su carga|Mantém a guarda durante a preparação
Lâche-la juste avant l'impact du|Release it just before the impact of the|Suéltala justo antes del impacto del|Larga-a mesmo antes do impacto do
second|second|segundo|segundo
coup (au moins {n} ms pour lire la nouvelle direction)|punch (at least {n} ms to read the new direction)|golpe (al menos {n} ms para leer la nueva dirección)|golpe (pelo menos {n} ms para ler a nova direção)
Même bot, mais cette fois tu dois|Same bot, but this time you must|El mismo bot, pero esta vez tienes que|O mesmo bot, mas desta vez tens de
esquiver|dodge|esquivar|esquivar
le coup final. Ne bouge pas sur le premier coup : attends que « FEINTE AVANCÉE » apparaisse, lis le|the final punch. Don’t move on the first one: wait for “ADVANCED FEINT” to appear, read the|el golpe final. No te muevas con el primero: espera a que aparezca «FINTA AVANZADA», lee el|o golpe final. Não te mexas no primeiro: espera que apareça «FINTA AVANÇADA», lê o
bras, et esquive celui-là.|arm, and dodge that one.|brazo y esquiva ese.|braço e esquiva esse.
Si tu esquives trop tôt, tu pars du côté du premier coup|If you dodge too early, you move for the first punch|Si esquivas demasiado pronto, te vas por el primer golpe|Se esquivares cedo demais, vais pelo primeiro golpe
Après la conversion, tu as au moins {n} ms avant le départ du coup|After the switch, you have at least {n} ms before the punch leaves|Tras el cambio, tienes al menos {n} ms antes de que salga el golpe|Depois da troca, tens pelo menos {n} ms antes de o golpe sair
Tu as mordu une feinte : tu es|You bit on a feint: you’re|Has picado en una finta: quedas|Mordeste uma finta: ficas
paralysé|frozen|paralizado|paralisado
un instant, et il enchaîne aussitôt. Il faut|for a moment, and they follow up at once. You must|un instante, y él encadena enseguida. Hay que|um instante, e ele encadeia logo. É preciso
esquiver le coup qui suit|dodge the next punch|esquivar el golpe siguiente|esquivar o golpe seguinte
Ne panique pas pendant la paralysie : tes gestes ne passent pas|Don’t panic while frozen: your moves won’t register|No te agobies durante la parálisis: tus gestos no cuentan|Não entres em pânico durante a paralisia: os teus gestos não contam
Dès qu'elle finit, lis son bras et esquive|As soon as it ends, read their arm and dodge|En cuanto acabe, lee su brazo y esquiva|Assim que acabar, lê o braço dele e esquiva
Le bot arme vite. Observe son rythme et lance ton direct avant le début prévu du prochain coup pour interrompre sa préparation.|The bot winds up fast. Watch its rhythm and throw your straight before its next punch starts to interrupt it.|El bot carga rápido. Observa su ritmo y lanza tu directo antes del próximo golpe para interrumpir su preparación.|O bot prepara depressa. Observa o ritmo e lança o teu direto antes do próximo golpe para interromper a preparação.
Le bot enchaîne|The bot throws|El bot encadena|O bot encadeia
{n} coups d'affilée|{n} punches in a row|{n} golpes seguidos|{n} golpes seguidos
. Esquive-les|. Dodge|. Esquívalos|. Esquiva-os
tous les trois|all three|los tres|os três
: change de direction à chaque frappe. Même une esquive parfaite laisse la série continuer dans cet exercice.|: change direction on every punch. Even a perfect dodge lets the streak continue in this drill.|: cambia de dirección en cada golpe. Incluso una esquiva perfecta deja seguir la serie en este ejercicio.|: muda de direção em cada golpe. Mesmo uma esquiva perfeita deixa a série continuar neste exercício.
Lève le doigt entre deux esquives (ou glisse directement dans la nouvelle direction)|Lift your finger between dodges (or slide straight to the new direction)|Levanta el dedo entre esquivas (o desliza directamente en la nueva dirección)|Levanta o dedo entre esquivas (ou desliza logo na nova direção)
Chaque esquive coûte {n} endurance : garde au moins {n} barres|Each dodge costs {n} stamina: keep at least {n} bars|Cada esquiva cuesta {n} de resistencia: guarda al menos {n} barras|Cada esquiva custa {n} de resistência: guarda pelo menos {n} barras
Le combat final : un bot Normal à|The final fight: a Normal bot with|El combate final: un bot Normal con|A luta final: um bot Normal com
qui attaque|that attacks|que ataca|que ataca
plus vite|faster|más rápido|mais depressa
, feinte et se met en garde. Vie normale.|, feints and guards. Normal health.|, finta y se pone en guardia. Vida normal.|, finta e põe-se em guarda. Vida normal.
Disponible une fois l'examen {n} et les {n} leçons avancées réussis|Available once you pass exam {n} and the {n} advanced lessons|Disponible al superar el examen {n} y las {n} lecciones avanzadas|Disponível depois do exame {n} e das {n} lições avançadas
Place trois types de frappes différents. Un direct inflige {n} dégâts, un crochet {n} ou {n} selon la main, un uppercut {n}. La garde réduit les dégâts.|Land three different types of punch. A straight deals {n} damage, a hook {n} or {n} depending on the hand, an uppercut {n}. The guard reduces damage.|Acierta tres tipos de golpe distintos. Un directo hace {n} de daño, un gancho {n} o {n} según la mano, un uppercut {n}. La guardia reduce el daño.|Acerta três tipos de golpe diferentes. Um direto causa {n} de dano, um gancho {n} ou {n} conforme a mão, um uppercut {n}. A guarda reduz o dano.
Paré · Sonné|Parried · Stunned|Parado · Aturdido|Aparado · Atordoado
Paré|Parried|Parado|Aparado
Sonné|Stunned|Aturdido|Atordoado
SONNÉ|STUNNED|ATURDIDO|ATORDOADO
F lue|F read|F leída|F lida
Éclair +{n}|Flash +{n}|Rayo +{n}|Raio +{n}
Parfait +{n}|Perfect +{n}|Perfecto +{n}|Perfeito +{n}
Trop tôt|Too early|Muy pronto|Cedo demais
Ouvert|Open|Abierto|Aberto
P trop tôt|P too early|P muy pronto|P cedo demais
P ratée|P missed|P fallida|P falhada
LU !|READ!|¡LEÍDO!|LIDO!
trop de feintes : elle ne mord plus|too many feints: it won’t bite anymore|demasiadas fintas: ya no pica|fintas a mais: já não morde
a calé ton rythme, elle va t'interrompre|has read your rhythm and will interrupt you|ha pillado tu ritmo, te va a interrumpir|apanhou o teu ritmo, vai interromper-te
lit tes coups : varie !|reads your punches: mix it up!|lee tus golpes: ¡varía!|lê os teus golpes: varia!
te copie : ton style, ton rythme|copies you: your style, your rhythm|te copia: tu estilo, tu ritmo|copia-te: o teu estilo, o teu ritmo
tu es passif : elle prend la possession|you’re passive: it takes control|estás pasivo: toma el control|estás passivo: toma o controlo
tu presses : elle attend ton erreur pour contrer|you’re pressing: it waits for a mistake to counter|presionas: espera tu error para contraatacar|estás a pressionar: espera o teu erro para contra-atacar
tu mènes la possession : elle accélère les combos|you’re in control: it speeds up its combos|llevas el control: acelera los combos|tens o controlo: acelera os combos
tu mords aux feintes : elle va en abuser|you bite on feints: it will abuse them|picas en las fintas: va a abusar|mordes as fintas: vai abusar
tu lis ses feintes : elle arrête|you read its feints: it stops|lees sus fintas: deja de hacerlas|lês as fintas dela: deixa de as fazer
tu esquives trop bien : elle casse le tempo|you dodge too well: it breaks the tempo|esquivas demasiado bien: rompe el ritmo|esquivas bem demais: quebra o ritmo
retient ses coups pour te faire bouger trop tôt|holds its punches to make you move too early|retiene sus golpes para que te muevas antes de tiempo|segura os golpes para te fazer mexer cedo demais
punit tes temps morts|punishes your idle time|castiga tus tiempos muertos|castiga os teus tempos mortos
Mémoire active|Memory active|Memoria activa|Memória ativa
Prend l’initiative|Takes the initiative|Toma la iniciativa|Toma a iniciativa
Attend le contre|Waits to counter|Espera el contraataque|Espera o contra-ataque
Prépare une série|Sets up a combo|Prepara una serie|Prepara uma série
Repère tes feintes|Spots your feints|Detecta tus fintas|Deteta as tuas fintas
Anticipe tes coups|Anticipates your punches|Anticipa tus golpes|Antecipa os teus golpes
Imite ton style|Mimics your style|Imita tu estilo|Imita o teu estilo
Teste tes réflexes|Tests your reflexes|Prueba tus reflejos|Testa os teus reflexos
Réduit ses feintes|Cuts down on feints|Reduce sus fintas|Reduz as fintas
Change de tempo|Changes tempo|Cambia de ritmo|Muda de ritmo
Retarde sa frappe|Delays its punch|Retrasa su golpe|Atrasa o golpe
Saisit l’ouverture|Takes the opening|Aprovecha el hueco|Aproveita a abertura
le direct|the straight|el directo|o direto
le crochet gauche|the left hook|el gancho izquierdo|o gancho esquerdo
le crochet droit|the right hook|el gancho derecho|o gancho direito
l'uppercut|the uppercut|el uppercut|o uppercut
{n} feintes subies. Attends que le gant reparte vers toi avant de bouger.|You bit on {n} feints. Wait for the glove to come at you before moving.|Picaste en {n} fintas. Espera a que el guante vaya hacia ti antes de moverte.|Mordeste {n} fintas. Espera que a luva venha na tua direção antes de te mexeres.
Tu as rapproché {n} tentatives de parade. Alterne avec une esquive pour retrouver la fenêtre complète.|You chained {n} parry attempts. Mix in a dodge to get the full window back.|Encadenaste {n} intentos de parada. Alterna con una esquiva para recuperar la ventana completa.|Encadeaste {n} tentativas de aparar. Alterna com uma esquiva para recuperar a janela completa.
Ta garde a cédé. Sur le prochain direct, baisse-toi pour la laisser récupérer.|Your guard broke. On the next straight, duck to let it recover.|Tu guardia cedió. En el próximo directo, agáchate para que se recupere.|A tua guarda cedeu. No próximo direto, baixa-te para a deixares recuperar.
Moins d’un coup sur deux touche. Provoque une esquive avec une feinte avant ton crochet.|Less than half your punches land. Draw a dodge with a feint before your hook.|Menos de la mitad de tus golpes aciertan. Provoca una esquiva con una finta antes del gancho.|Menos de metade dos teus golpes acerta. Provoca uma esquiva com uma finta antes do gancho.
Après un direct réussi, enchaîne crochet puis uppercut pour tenter de le sonner.|After a clean straight, follow with hook then uppercut to try to stun them.|Tras un directo acertado, encadena gancho y uppercut para intentar aturdirlo.|Depois de um direto certeiro, encadeia gancho e uppercut para tentares atordoá-lo.
Tu as placé un combo complet. Sur la revanche, varie le premier coup pour rester imprévisible.|You landed a full combo. In the rematch, vary the first punch to stay unpredictable.|Colocaste un combo completo. En la revancha, varía el primer golpe para ser imprevisible.|Acertaste um combo completo. Na desforra, varia o primeiro golpe para seres imprevisível.
Teste sa réaction avec un direct puis garde une barre pour esquiver la réponse.|Test their reaction with a straight, then keep a bar to dodge the reply.|Prueba su reacción con un directo y guarda una barra para esquivar la respuesta.|Testa a reação dele com um direto e guarda uma barra para esquivar a resposta.
Onglet Fans → Statue|Fans tab → Statue|Pestaña Fans → Estatua|Separador Fãs → Estátua
vise ton point faible|targets your weak spot|apunta a tu punto débil|aponta ao teu ponto fraco
Imprévisibilité|Unpredictability|Imprevisibilidad|Imprevisibilidade
Fin de combat|End of fight|Fin del combate|Fim da luta
Réglage|Setting|Ajuste|Definição
Afficher mon pays|Show my country|Mostrar mi país|Mostrar o meu país
Connecte-toi et choisis ton pays dans ton profil.|Sign in and pick your country in your profile.|Inicia sesión y elige tu país en tu perfil.|Inicia sessão e escolhe o teu país no teu perfil.
Écriture impossible. Libère de l’espace pour sauvegarder.|Can’t write. Free up space to save.|No se puede escribir. Libera espacio para guardar.|Não é possível gravar. Liberta espaço para guardar.
Télécharger|Download|Descargar|Transferir
Supprimer|Delete|Eliminar|Eliminar
✓ Activé|✓ On|✓ Activado|✓ Ativado
Données effacées. Le jeu va redémarrer.|Data erased. The game will restart.|Datos borrados. El juego se reiniciará.|Dados apagados. O jogo vai reiniciar.
Reconnaissance {n}/{n}|Placement {n}/{n}|Clasificación inicial {n}/{n}|Colocação {n}/{n}
Connecte-toi {n} jours d'affilée : {n} pièces à la clé. Un jour manqué remet la série à zéro.|Log in {n} days in a row for {n} coins. A missed day resets the streak.|Conéctate {n} días seguidos y gana {n} monedas. Un día perdido reinicia la racha.|Entra {n} dias seguidos e ganha {n} moedas. Um dia falhado repõe a série a zero.
Reprendre|Resume|Reanudar|Retomar
Modes|Modes|Modos|Modos
Choisis ton mode|Choose your mode|Elige tu modo|Escolhe o teu modo
Choisir un mode|Choose a mode|Elegir un modo|Escolher um modo
Progresser|Improve|Mejorar|Evoluir
Combattre|Fight|Combatir|Combater
Duel classé|Ranked duel|Duelo clasificatorio|Duelo classificado
En ligne|Online|En línea|Online
Classique|Classic|Clásico|Clássico
Urbain|Urban|Urbano|Urbano
Ultime|Ultimate|Definitivo|Supremo
Sangsue|Leech|Sanguijuela|Sanguessuga
Un adversaire de ton niveau. Gagne : ton rang monte et tu reçois un coffre.|An opponent at your level. Win: your rank goes up and you get a chest.|Un rival de tu nivel. Gana: sube tu rango y recibes un cofre.|Um adversário do teu nível. Ganha: o teu rank sobe e recebes um baú.
Les mêmes duels, contre de vrais joueurs.|The same duels, against real players.|Los mismos duelos, contra jugadores reales.|Os mesmos duelos, contra jogadores reais.
Esquive le plus longtemps possible. Un coffre dès le round 5.|Dodge for as long as you can. A chest from round 5.|Esquiva todo el tiempo que puedas. Un cofre desde el asalto 5.|Esquiva-te o máximo de tempo possível. Um baú a partir do round 5.
Seul contre tous dans la rue. Un coffre dès la vague 5.|Alone against everyone in the street. A chest from wave 5.|Solo contra todos en la calle. Un cofre desde la oleada 5.|Sozinho contra todos na rua. Um baú a partir da vaga 5.
Un géant différent chaque semaine, avec sa récompense.|A different giant every week, with its own reward.|Un gigante distinto cada semana, con su recompensa.|Um gigante diferente todas as semanas, com a sua recompensa.
De plus en plus vite, un coup et c’est fini. Un coffre dès 25 esquives.|Faster and faster, one hit and it’s over. A chest from 25 dodges.|Cada vez más rápido, un golpe y se acabó. Un cofre desde 25 esquivas.|Cada vez mais rápido, um golpe e acabou. Um baú a partir de 25 esquivas.
Enchaîne les adversaires avec les mêmes PV. Ton coffre grossit à chaque table.|Face opponent after opponent on the same HP. Your chest grows at every table.|Encadena rivales con los mismos PV. Tu cofre crece en cada mesa.|Enfrenta adversários seguidos com os mesmos PV. O teu baú cresce a cada mesa.
Victoire : Elo et coffre|Win: Elo and chest|Victoria: Elo y cofre|Vitória: Elo e baú
{n} victoires de suite|{n} wins in a row|{n} victorias seguidas|{n} vitórias seguidas
victoires de suite|wins in a row|victorias seguidas|vitórias seguidas
Reconnaissance {n}/5|Placement {n}/5|Clasificación inicial {n}/5|Colocação {n}/5
Vrais joueurs|Real players|Jugadores reales|Jogadores reais
{n} en ligne|{n} online|{n} en línea|{n} online
Survie|Survival|Supervivencia|Sobrevivência
Seul contre tous|One against all|Solo contra todos|Um contra todos
Mort subite|Sudden death|Muerte súbita|Morte súbita
Tiens la table|Hold the table|Aguanta en la mesa|Aguenta a mesa
Record {n}|Best {n}|Récord {n}|Recorde {n}
Record vague {n}|Best wave {n}|Récord oleada {n}|Recorde vaga {n}
Record table {n}|Best table {n}|Récord mesa {n}|Recorde mesa {n}
Fans niv. 5|Fans lv. 5|Fans niv. 5|Fãs nív. 5
Ton record|Your best|Tu récord|O teu recorde
Aucun record|No record|Sin récord|Sem recorde
Dernier cap atteint|Last milestone reached|Último hito alcanzado|Último marco atingido
Prochain cap : {n} esquives|Next milestone: {n} dodges|Próximo hito: {n} esquivas|Próximo marco: {n} esquivas
Prochain cap : {n} vagues|Next milestone: {n} waves|Próximo hito: {n} oleadas|Próximo marco: {n} vagas
Prochain cap : {n} table|Next milestone: {n} table|Próximo hito: {n} mesa|Próximo marco: {n} mesa
Prochain cap : {n} tables|Next milestone: {n} tables|Próximo hito: {n} mesas|Próximo marco: {n} mesas
{n} esquives|{n} dodges|{n} esquivas|{n} esquivas
{n} vagues|{n} waves|{n} oleadas|{n} vagas
{n} tables|{n} tables|{n} mesas|{n} mesas
{n}/{n} défis|{n}/{n} challenges|{n}/{n} desafíos|{n}/{n} desafios
Nouveau boss dans {n} jours|New boss in {n} days|Nuevo jefe en {n} días|Novo boss em {n} dias
Nouveau boss dans 1 jour|New boss in 1 day|Nuevo jefe en 1 día|Novo boss em 1 dia
Tenir jusqu’à la table {n}|Make it to table {n}|Llegar a la mesa {n}|Chegar à mesa {n}
Gagner ta première table|Win your first table|Ganar tu primera mesa|Ganhar a tua primeira mesa
Coffre niv. {n}|Chest lv. {n}|Cofre niv. {n}|Baú nív. {n}
Soirée gratuite : reviens demain|Free night: come back tomorrow|Noche gratis: vuelve mañana|Noite grátis: volta amanhã
Ta soirée gratuite t’attend|Your free night is waiting|Tu noche gratis te espera|A tua noite grátis espera por ti
Gratuit|Free|Gratis|Grátis
Objectifs · Duel classé|Goals · Ranked duel|Objetivos · Duelo clasificatorio|Objetivos · Duelo classificado
Objectifs · En ligne|Goals · Online|Objetivos · En línea|Objetivos · Online
Objectifs · Classique|Goals · Classic|Objetivos · Clásico|Objetivos · Clássico
Objectifs · Urbain|Goals · Urban|Objetivos · Urbano|Objetivos · Urbano
Objectifs · Boss|Goals · Boss|Objetivos · Jefe|Objetivos · Boss
Objectifs · Ultime|Goals · Ultimate|Objetivos · Definitivo|Objetivos · Supremo
Objectifs · Sangsue|Goals · Leech|Objetivos · Sanguijuela|Objetivos · Sanguessuga
{n}/{n} · Défi du jour|{n}/{n} · Daily challenge|{n}/{n} · Desafío del día|{n}/{n} · Desafio do dia
Défi du jour|Daily challenge|Desafío del día|Desafio do dia
Se débloque au niveau 5 de fans|Unlocks at fan level 5|Se desbloquea en el nivel 5 de fans|Desbloqueia no nível 5 de fãs
La STIA prend le relais|STIA takes over|STIA toma el relevo|A STIA assume
Duel en ligne|Online duel|Duelo en línea|Duelo online
Table {n}|Table {n}|Mesa {n}|Mesa {n}
SMURF DÉTECTÉ · Série protégée|SMURF DETECTED · Streak protected|SMURF DETECTADO · Racha protegida|SMURF DETETADO · Série protegida
Combat attendu : {n} victoires de suite contre {n}|Awaited fight: {n} wins in a row against {n}|Combate esperado: {n} victorias seguidas contra {n}|Combate esperado: {n} vitórias seguidas contra {n}
Adversaire|Opponent|Rival|Adversário
Tes cinq premiers combats se jouent dans la salle Rookie. Aucun point ne bouge avant la fin. Ton Elo de départ dépend ensuite de tes victoires, de ta vitesse, des coups évités ou pris, de ta précision et du niveau de tes rivaux.|Your first five fights take place in the Rookie hall. No points move before the end. Your starting Elo then depends on your wins, your speed, hits avoided or taken, your accuracy and the level of your rivals.|Tus cinco primeros combates se juegan en la sala Rookie. Ningún punto se mueve antes del final. Tu Elo inicial depende luego de tus victorias, tu velocidad, los golpes evitados o recibidos, tu precisión y el nivel de tus rivales.|Os teus cinco primeiros combates são na sala Rookie. Nenhum ponto muda antes do fim. O teu Elo inicial depende depois das vitórias, da velocidade, dos golpes evitados ou sofridos, da precisão e do nível dos teus rivais.
Il lit ton jeu|He reads your game|Lee tu juego|Ele lê o teu jogo
Dès Diamant, tous les bots retiennent tes habitudes, puis les oublient si tu changes. Diamant pare et esquive ton coup préféré, Champion te coupe, Légendaire te ment, Royale répond à tout. Varie tes frappes, ton rythme et tes feintes.|From Diamond up, every bot remembers your habits, then forgets them if you change. Diamond parries and dodges your favourite punch, Champion cuts you off, Legendary lies to you, Royale answers everything. Vary your punches, your rhythm and your feints.|Desde Diamante, todos los bots recuerdan tus costumbres y las olvidan si cambias. Diamante para y esquiva tu golpe favorito, Campeón te corta, Legendario te miente, Royale responde a todo. Varía tus golpes, tu ritmo y tus fintas.|A partir de Diamante, todos os bots recordam os teus hábitos e esquecem-nos se mudares. Diamante apara e esquiva o teu golpe favorito, Campeão corta-te, Lendário mente-te, Royale responde a tudo. Varia os golpes, o ritmo e as fintas.
Fausse ouverture|False opening|Falsa apertura|Falsa abertura
S’il baisse les bras alors que sa jauge de souffle est pleine, c’est une fausse ouverture. S’il est vraiment vidé, sa jauge l’est aussi.|If he drops his arms while his stamina bar is full, it is a false opening. If he is truly drained, his bar is too.|Si baja los brazos con la barra de aliento llena, es una falsa apertura. Si está realmente agotado, su barra también lo está.|Se baixar os braços com a barra de fôlego cheia, é uma falsa abertura. Se estiver mesmo esgotado, a barra também está.
PIÈGE !|TRAP!|¡TRAMPA!|ARMADILHA!
Appuyez pour passer|Tap to skip|Toca para saltar|Toca para saltar
Il débute : coups simples, longues pauses.|Just starting: simple punches, long pauses.|Empieza: golpes simples, pausas largas.|Está a começar: golpes simples, pausas longas.
Il fonce : beaucoup de coups, peu de défense.|He charges: many punches, little defence.|Va a lo loco: muchos golpes, poca defensa.|Avança: muitos golpes, pouca defesa.
Il se protège : sa garde est souvent levée.|He covers up: his guard is often raised.|Se protege: su guardia suele estar alta.|Protege-se: a guarda está quase sempre alta.
Il enchaîne : ses coups arrivent en série.|He chains: his punches come in series.|Encadena: sus golpes llegan en serie.|Encadeia: os golpes vêm em série.
Il contre : chaque coup raté se paie.|He counters: every missed punch costs you.|Contraataca: cada golpe fallado se paga.|Contra-ataca: cada golpe falhado paga-se.
Il retient tes habitudes : il pare et esquive ton coup préféré.|He remembers your habits: he parries and dodges your favourite punch.|Recuerda tus costumbres: para y esquiva tu golpe favorito.|Recorda os teus hábitos: apara e esquiva o teu golpe favorito.
Il connaît ton rythme : il te coupe avant ton coup.|He knows your rhythm: he cuts you off before your punch.|Conoce tu ritmo: te corta antes de tu golpe.|Conhece o teu ritmo: corta-te antes do golpe.
Il ment : feintes avancées vers ton point faible.|He lies: advanced feints to your weak spot.|Miente: fintas avanzadas a tu punto débil.|Mente: fintas avançadas ao teu ponto fraco.
Il lit tout : pièges, chrono, et une réponse à chacun de tes gestes.|He reads everything: traps, clock, and an answer to each of your moves.|Lo lee todo: trampas, reloj y una respuesta a cada uno de tus gestos.|Lê tudo: armadilhas, relógio e uma resposta a cada gesto teu.
Reconnaissance terminée|Placement complete|Clasificación inicial terminada|Colocação concluída
Coups évités|Hits avoided|Golpes evitados|Golpes evitados
Niveau des rivaux|Rival level|Nivel de los rivales|Nível dos rivais
Elo à découvrir|Elo to be revealed|Elo por descubrir|Elo por descobrir
Elo donné après 5 combats|Elo given after 5 fights|Elo tras 5 combates|Elo após 5 combates
Encore {n} combats|{n} fights to go|Faltan {n} combates|Faltam {n} combates
Encore {n} combat|{n} fight to go|Falta {n} combate|Falta {n} combate
Ton Elo tombe d’un coup après le cinquième combat.|Your Elo is revealed all at once after the fifth fight.|Tu Elo se revela de golpe tras el quinto combate.|O teu Elo é revelado de uma vez após o quinto combate.
Cinq combats dans la salle Rookie. Aucun point ne bouge avant la fin : ton Elo tombe d’un coup après le cinquième.|Five fights in the Rookie hall. No points move before the end: your Elo is revealed after the fifth.|Cinco combates en la sala Rookie. Ningún punto se mueve antes del final: tu Elo se revela tras el quinto.|Cinco combates na sala Rookie. Nenhum ponto muda antes do fim: o teu Elo é revelado após o quinto.
Tout compte : tes victoires, ta vitesse, les coups que tu évites ou que tu prends, ta précision et le niveau de tes rivaux.|Everything counts: your wins, your speed, the hits you avoid or take, your accuracy and the level of your rivals.|Todo cuenta: tus victorias, tu velocidad, los golpes que evitas o recibes, tu precisión y el nivel de tus rivales.|Tudo conta: as vitórias, a velocidade, os golpes que evitas ou sofres, a precisão e o nível dos rivais.
Récompense à récupérer dans Palmarès|Reward to claim in Trophies|Recompensa por recoger en Trofeos|Recompensa por resgatar em Troféus
Cosmétique exclusif à récupérer dans Palmarès|Exclusive cosmetic to claim in Trophies|Cosmético exclusivo por recoger en Trofeos|Cosmético exclusivo por resgatar em Troféus
Récompense à récupérer dans Fans|Reward to claim in Fans|Recompensa por recoger en Fans|Recompensa por resgatar em Fãs
Récompenses à récupérer|Rewards to claim|Recompensas por recoger|Recompensas por resgatar
À récupérer dans Trophées|Claim it in Trophies|Por recoger en Trofeos|Por resgatar em Troféus
Tout récupérer|Claim all|Recoger todo|Resgatar tudo
Trophées gagnés|Trophies won|Trofeos ganados|Troféus ganhos
Coffre des fans|Fans’ chest|Cofre de los fans|Baú dos fãs
Bien mérité|Well earned|Bien merecido|Bem merecido
Rang|Rank|Rango|Rank
Style :|Style:|Estilo:|Estilo:
PV|HP|PV|PV
À toi de jouer|Your move|Te toca|É a tua vez
Prépare-toi|Get ready|Prepárate|Prepara-te
Touche pour passer|Tap to skip|Toca para saltar|Toca para saltar
Tape une zone pour frapper|Tap a zone to punch|Toca una zona para golpear|Toca numa zona para bater
Même zone 2× : feinte · zones différentes : combo|Same zone twice: feint · different zones: combo|Misma zona 2×: finta · zonas distintas: combo|Mesma zona 2×: finta · zonas diferentes: combo
Cristal d’obsidienne|Obsidian crystal|Cristal de obsidiana|Cristal de obsidiana
Pièces|Coins|Monedas|Moedas
pièces|coins|monedas|moedas
cristal|crystal|cristal|cristal
cristaux|crystals|cristales|cristais
Doublon|Duplicate|Repetido|Repetido
Nouveau|New|Nuevo|Novo
nouveau|new|nuevo|novo
nouveaux|new|nuevos|novos
à 4, une obsidienne garantie|at 4, a guaranteed obsidian|con 4, una obsidiana garantizada|com 4, uma obsidiana garantida
pièces (dont {n} de doublons)|coins ({n} from duplicates)|monedas ({n} por repetidos)|moedas ({n} de repetidos)
Équipé|Equipped|Equipado|Equipado
Équiper|Equip|Equipar|Equipar
Suivant|Next|Siguiente|Seguinte
Voir le résumé|See the summary|Ver el resumen|Ver o resumo
Continuer|Continue|Continuar|Continuar
Super !|Great!|¡Genial!|Boa!
Touche pour ouvrir|Tap to open|Toca para abrir|Toca para abrir
Tout voir ›|See all ›|Ver todo ›|Ver tudo ›
Sélection mystère|Mystery pick|Selección misteriosa|Seleção mistério
Toi|You|Tú|Tu
Tes chiffres|Your stats|Tus cifras|Os teus números
{n} trophées débloqués|{n} trophies unlocked|{n} trofeos desbloqueados|{n} troféus desbloqueados
Niveau (Sangsue et Hémorragique)|Level (Leech and Hemorrhagic)|Nivel (Sanguijuela y Hemorrágico)|Nível (Sanguessuga e Hemorrágico)
{n} à {n}|{n} to {n}|{n} a {n}|{n} a {n}
Le duel démarre dès que vous êtes prêts tous les deux.|The duel starts as soon as you’re both ready.|El duelo empieza en cuanto los dos estéis listos.|O duelo começa assim que estiverem os dois prontos.
Ta tenue|Your outfit|Tu atuendo|O teu traje
En attente de l'adversaire…|Waiting for the opponent…|Esperando al rival…|À espera do adversário…
Prêt|Ready|Listo|Pronto
Prêt ✓|Ready ✓|Listo ✓|Pronto ✓
Auras et effets|Auras and effects|Auras y efectos|Auras e efeitos
File d’attente|Queue|En cola|Fila de espera
Looks|Looks|Looks|Looks
Mon corps|My body|Mi cuerpo|Meu corpo
Corpulence|Build|Complexión|Constituição
Dos|Back|Espalda|Costas
Haut|Top|Parte de arriba|Parte de cima
Teinte|Hair color|Tinte|Tom
Chapeau|Hat|Sombrero|Chapéu
Masque|Mask|Máscara|Máscara
Coiffure|Hairstyle|Peinado|Penteado
Tout voir · {n}|See all · {n}|Ver todo · {n}|Ver tudo · {n}
Voir aussi ceux à débloquer|Also show the ones to unlock|Ver también los que faltan|Ver também os que faltam
Voir seulement les miens|Only show mine|Ver solo los míos|Ver só os meus
Afficher|Show|Mostrar|Mostrar
Les miens|Mine|Los míos|Os meus
Tout le catalogue|Full catalogue|Todo el catálogo|Todo o catálogo
Ce que je porte|What I'm wearing|Lo que llevo|O que estou usando
Sur moi|On me|Puesto|Em uso
Effacer les filtres|Clear filters|Quitar filtros|Limpar filtros
Filtres|Filters|Filtros|Filtros
Aucun résultat.|No results.|Sin resultados.|Nenhum resultado.
Mains nues|Bare hands|Manos desnudas|Mãos nuas
Créer mon emote|Create my emote|Crear mi emote|Criar meu emote
En duel : bouton Emote ou touches 1 à 5. La dernière case joue après ta victoire.|In a duel: Emote button or keys 1 to 5. The last slot plays after your win.|En duelo: botón Emote o teclas 1 a 5. La última casilla se usa tras tu victoria.|No duelo: botão Emote ou teclas 1 a 5. A última casa toca após sua vitória.
Jusqu'à 10 tenues, à remettre en une touche.|Up to 10 outfits, back on in one tap.|Hasta 10 looks, listos con un toque.|Até 10 looks, prontos com um toque.
Partager ma carte de boxeur|Share my boxer card|Compartir mi carta de boxeador|Partilhar meu cartão de boxeador
Ma carte|My card|Mi carta|Meu cartão
Ma carte de boxeur|My boxer card|Mi carta de boxeador|Meu cartão de boxeador
Changer la pose|Change pose|Cambiar la pose|Mudar a pose
Enregistrer|Save|Guardar|Salvar
Partager|Share|Compartir|Partilhar
Boxeur SWB|SWB boxer|Boxeador SWB|Boxeador SWB
Trophées|Trophies|Trofeos|Troféus
Cosmétiques|Cosmetics|Cosméticos|Cosméticos
Cosmétiques à gagner|Cosmetics to earn|Cosméticos por ganar|Cosméticos a ganhar
Gardes|Guards|Guardias|Guardas
Danses|Dances|Bailes|Danças
Coffre hémo|Hemo chest|Cofre hemo|Baú hemo
Examen|Exam|Examen|Exame
Événement|Event|Evento|Evento
−20 % sur les pièces qui te manquent.|−20% on the pieces you are missing.|−20 % en las piezas que te faltan.|−20 % nas peças que faltam.
La sélection du jour|Today's selection|La selección del día|A seleção do dia
La sélection de la semaine|This week's selection|La selección de la semana|A seleção da semana
↻ Changer · gratuit|↻ Change · free|↻ Cambiar · gratis|↻ Trocar · grátis
Vedette|Featured|Destacado|Destaque
Porté ✓|Worn ✓|Puesto ✓|Em uso ✓
En ligne · classé|Online · ranked|En línea · clasificado|Online · ranqueado
Recherche en cours|Searching|Buscando|Procurando
Connexion interrompue|Connection lost|Conexión interrumpida|Conexão interrompida
Se connecter|Sign in|Iniciar sesión|Entrar
Affronte de vrais joueurs|Fight real players|Enfréntate a jugadores reales|Enfrente jogadores reais
Un joueur de ton niveau · 70 Elo d’écart maximum|A player at your level · 70 Elo apart at most|Un jugador de tu nivel · 70 Elo de diferencia máxima|Um jogador do seu nível · até 70 Elo de diferença
Pas connecté|Not signed in|Sin conexión|Sem conta
Main forte|Strong hand|Mano fuerte|Mão forte
Crochet fort : 8 dégâts, l’autre : 7.|Strong hook: 8 damage, the other: 7.|Gancho fuerte: 8 de daño, el otro: 7.|Gancho forte: 8 de dano, o outro: 7.
En attendant, les duels classés solo se lancent depuis l’accueil.|Meanwhile, start solo ranked duels from the home screen.|Mientras tanto, los duelos clasificados solo se lanzan desde el inicio.|Enquanto isso, os duelos ranqueados solo começam na tela inicial.
Classement Elo, rangs de Bronze à Champion… En attendant, les duels classés solo se lancent depuis l’accueil.|Elo leaderboard, ranks from Bronze to Champion… Meanwhile, start solo ranked duels from the home screen.|Clasificación Elo, rangos de Bronce a Campeón… Mientras tanto, los duelos clasificados solo se lanzan desde el inicio.|Classificação Elo, ranks de Bronze a Campeão… Enquanto isso, os duelos ranqueados solo começam na tela inicial.
Parade|Parry|Parada|Parada
Feinte avancée|Advanced feint|Finta avanzada|Finta avançada
Garde brisée|Guard broken|Guardia rota|Guarda quebrada
Esquivé|Dodged|Esquivado|Esquivado
Esquivé +{n}|Dodged +{n}|Esquivado +{n}|Esquivado +{n}
Feinte lue|Feint read|Finta leída|Finta lida
Feinte lue · −{n}|Feint read · −{n}|Finta leída · −{n}|Finta lida · −{n}
Parade ratée|Missed parry|Parada fallida|Parada falhada
Partager ma carte|Share my card|Compartir mi carta|Partilhar meu cartão
Face et dos|Front and back|Frente y espalda|Frente e costas
Acheter|Buy|Comprar|Comprar
Demander|Send|Enviar|Pedir
Défi amical · sans Elo, pièces ni coffre|Friendly challenge · no Elo, coins or chest|Desafío amistoso · sin Elo, monedas ni cofre|Desafio amistoso · sem Elo, moedas nem baú
Pseudo d'un ami|A friend's name|Nombre de un amigo|Nome de um amigo
Normal|Normal|Normal|Normal
Fermer|Close|Cerrar|Fechar
Rechercher|Search|Buscar|Buscar
Navigation|Navigation|Navegación|Navegação
Chaussures|Shoes|Zapatillas|Tênis
Pompons|Pompoms|Pompones|Pompons
Agitation|Agitation|Agitación|Agitação
Aperçu de ton stickman|Preview of your stickman|Vista de tu stickman|Prévia do seu stickman
Zone de combat : glisse le doigt pour esquiver|Fight area: swipe to dodge|Zona de combate: desliza el dedo para esquivar|Zona de combate: deslize o dedo para esquivar
Panyta hémorragique|Hemorrhagic Panyta|Panyta hemorrágica|Panyta hemorrágica
Jogging néon|Neon joggers|Pantalón neón|Calça neon
Jogging SWB|SWB joggers|Pantalón SWB|Calça SWB
Fourrure des abysses|Abyss fur|Piel del abismo|Pele do abismo
Étape|Step|Paso|Passo
Tenue Légendaire|Legendary Kit|Equipación Legendaria|Equipamento Lendário
Manteau Royal|Royal Robe|Manto Real|Manto Real
Un ciel de nuit : ta constellation sur le torse, des ailes d’or aux épaules|A night sky: your constellation on the chest, golden wings on the shoulders|Un cielo nocturno: tu constelación en el pecho, alas de oro en los hombros|Um céu noturno: a tua constelação no peito, asas de ouro nos ombros
Velours, hermine et chaîne d’or : la tenue du sacre, il n’y a rien au-dessus|Velvet, ermine and a gold chain: the coronation outfit, nothing stands above it|Terciopelo, armiño y cadena de oro: el traje de la coronación, no hay nada por encima|Veludo, arminho e corrente de ouro: o traje da coroação, não há nada acima
Nouvelle tenue de rang, déjà dans ton vestiaire|New rank outfit, already in your locker room|Nueva equipación de rango, ya está en tu vestuario|Novo equipamento de rank, já está no teu balneário
Coffre classique|Classic chest|Cofre clásico|Baú clássico
Coffre urbain|Street chest|Cofre urbano|Baú urbano
Coffre ultime|Ultimate chest|Cofre definitivo|Baú supremo
coffre classique|classic chest|cofre clásico|baú clássico
coffre urbain|street chest|cofre urbano|baú urbano
coffre ultime|ultimate chest|cofre definitivo|baú supremo
coffre plus gros|bigger chest|cofre más grande|baú maior
Gants ou short|Gloves or shorts|Guantes o pantalón|Luvas ou calções
Le style de la rue|Street style|El estilo de la calle|O estilo da rua
À pleine vitesse|At full speed|A toda velocidad|A toda a velocidade
Le coin du boxeur : une paire de gants ou un short.|The boxer’s corner: a pair of gloves or shorts.|El rincón del boxeador: unos guantes o un pantalón.|O canto do pugilista: um par de luvas ou uns calções.
Le style de la rue : une tenue ou de quoi changer de tête.|Street style: an outfit or something to change your head.|El estilo de la calle: un traje o algo para cambiar de cabeza.|O estilo da rua: um traje ou algo para mudar de cabeça.
De l’énergie pure : aura, traînée, emote, entrée ou couleur.|Pure energy: aura, trail, emote, entrance or colour.|Energía pura: aura, estela, emote, entrada o color.|Energia pura: aura, rasto, emote, entrada ou cor.
Atteins le round|Reach round|Llega al asalto|Chega ao round
Atteins la vague|Reach wave|Llega a la oleada|Chega à vaga
Atteins une série de|Reach a streak of|Llega a una racha de|Chega a uma série de
Atteins le round {n}|Reach round {n}|Llega al asalto {n}|Chega ao round {n}
Atteins la vague {n}|Reach wave {n}|Llega a la oleada {n}|Chega à vaga {n}
Atteins une série de {n}|Reach a streak of {n}|Llega a una racha de {n}|Chega a uma série de {n}
Chances par tirage avant minimum garanti et bonus|Odds per draw, before guaranteed minimum and bonuses|Probabilidades por sorteo, antes del mínimo garantizado y los bonus|Hipóteses por sorteio, antes do mínimo garantido e dos bónus
{n}–{n} pièces|{n}–{n} coins|{n}–{n} monedas|{n}–{n} moedas
+{n} XP de pass|+{n} pass XP|+{n} XP del pase|+{n} XP do passe
Palier maximum|Highest tier|Nivel máximo|Nível máximo
Libère une place avant ta prochaine partie|Free up a slot before your next game|Libera un espacio antes de tu próxima partida|Liberta um espaço antes da próxima partida
Gagné|Won|Ganado|Ganho
ouverture en|opens in|se abre en|abre em
GAGNÉ !|WON!|¡GANADO!|GANHO!
IL GROSSIT !|IT’S GROWING!|¡CRECE!|ESTÁ A CRESCER!
Gardé en réserve|Kept in reserve|Guardado en reserva|Guardado na reserva
Coffres de mode · un par partie, au meilleur palier atteint. Chances commun / rare / épique / légendaire.|Mode chests · one per game, at the best tier reached. Odds common / rare / epic / legendary.|Cofres de modo · uno por partida, al mejor nivel alcanzado. Probabilidades común / raro / épico / legendario.|Baús de modo · um por partida, ao melhor nível alcançado. Hipóteses comum / raro / épico / lendário.
Atteins le round 5, 10 ou 15 : un coffre par partie, au meilleur palier. Dedans, toujours des gants ou un short.|Reach round 5, 10 or 15: one chest per game, at the best tier. Inside, always gloves or shorts.|Llega al asalto 5, 10 o 15: un cofre por partida, al mejor nivel. Dentro, siempre unos guantes o un pantalón.|Chega ao round 5, 10 ou 15: um baú por partida, ao melhor nível. Lá dentro, sempre luvas ou calções.
Atteins la vague 5, 10 ou 15 : un coffre par partie, au meilleur palier. Dedans, une tenue ou de quoi changer de tête.|Reach wave 5, 10 or 15: one chest per game, at the best tier. Inside, an outfit or something to change your head.|Llega a la oleada 5, 10 o 15: un cofre por partida, al mejor nivel. Dentro, un traje o algo para cambiar de cabeza.|Chega à vaga 5, 10 ou 15: um baú por partida, ao melhor nível. Lá dentro, um traje ou algo para mudar de cabeça.
Atteins 25, 50 ou 75 esquives : un coffre par partie, au meilleur palier. Dedans, une aura, une traînée, une emote, une entrée ou une couleur.|Reach 25, 50 or 75 dodges: one chest per game, at the best tier. Inside, an aura, a trail, an emote, an entrance or a colour.|Llega a 25, 50 o 75 esquivas: un cofre por partida, al mejor nivel. Dentro, un aura, una estela, un emote, una entrada o un color.|Chega a 25, 50 ou 75 esquivas: um baú por partida, ao melhor nível. Lá dentro, uma aura, um rasto, um emote, uma entrada ou uma cor.
Palier|Tier|Nivel|Nível`
  .trim()
  .split("\n")) {
  const parts = (/\{n\}/.test(part) ? part.replace(/\d+(?:[.,]\d+)?/g, "{n}") : part).split("|");
  if (parts.length !== 4) continue;
  /* apostrophe droite ou courbe : même traduction */
  for (const e of new Set([parts[0], parts[0].replace(/'/g, "’"), parts[0].replace(/\u2019/g, "'")])) {
    if (!TRANSLATIONS[e]) {
      TRANSLATIONS[e] = { en: parts[1], es: parts[2], pt: parts[3] };
    }
  }
}

TRANSLATION_PATTERNS.unshift(
  /* coffres de mode et leur palier : « Coffre urbain II », « Urbain II », « Palier II » */
  [
    /^(Coffre classique|Coffre urbain|Coffre ultime|Classique|Urbain|Ultime|Coffre|Palier) (I{1,3})$/,
    { en: "$1 $2", es: "$1 $2", pt: "$1 $2" },
  ],
  [/^Coffre de rang (.+)$/, { en: "$1 rank chest", es: "Cofre de rango $1", pt: "Baú de rank $1" }],
  [
    /^a repéré ton coup préféré : (.+)$/,
    {
      en: "spotted your favourite punch: $1",
      es: "ha visto tu golpe favorito: $1",
      pt: "viu o teu golpe preferido: $1",
    },
  ],
  [
    /^se souvient de toi \((\d+) combats?\)$/,
    { en: "remembers you ($1)", es: "se acuerda de ti ($1)", pt: "lembra-se de ti ($1)" },
  ],
  [
    /^(\d+) PV perdus sur (.+?)\. .*$/,
    {
      en: "$1 HP lost to $2. Move as the punch leaves.",
      es: "$1 PV perdidos por $2. Muévete cuando salga el golpe.",
      pt: "$1 PV perdidos com $2. Mexe-te quando o golpe sair.",
    },
  ],
  [/^(.+) te défie$/, { en: "$1 challenges you", es: "$1 te desafía", pt: "$1 desafia-te" }],
);

/* Boutique du jour, clés, Éclipse et pass bêta (6.7) */
for (const part of `
Avec les gemmes : n’importe quel article, des clés ou des pièces.|With gems: any item, keys or coins.|Con gemas: cualquier artículo, llaves o monedas.|Com gemas: qualquer item, chaves ou moedas.
Ta boutique du jour|Your shop today|Tu tienda de hoy|Sua loja de hoje
Change dans {n} h {n}|Changes in {n} h {n}|Cambia en {n} h {n}|Muda em {n} h {n}
Change dans {n} h|Changes in {n} h|Cambia en {n} h|Muda em {n} h
Change dans {n} min|Changes in {n} min|Cambia en {n} min|Muda em {n} min
Clés|Keys|Llaves|Chaves
Clés de coffre|Chest keys|Llaves de cofre|Chaves de baú
clé de coffre|chest key|llave de cofre|chave de baú
clés de coffre|chest keys|llaves de cofre|chaves de baú
{n} clé de coffre|{n} chest key|{n} llave de cofre|{n} chave de baú
{n} clés de coffre|{n} chest keys|{n} llaves de cofre|{n} chaves de baú
Une clé avance un coffre de {n} min.|A key speeds up a chest by {n} min.|Una llave adelanta un cofre {n} min.|Uma chave adianta um baú em {n} min.
Chaque clé avance un coffre de {n} min.|Each key speeds up a chest by {n} min.|Cada llave adelanta un cofre {n} min.|Cada chave adianta um baú em {n} min.
Utilise-les sur tes coffres|Use them on your chests|Úsalas en tus cofres|Use nos seus baús
{n} à toi|{n} owned|Tienes {n}|Você tem {n}
À toi|Owned|Ya es tuyo|Já é seu
Tu en as {n}|You have {n}|Tienes {n}|Você tem {n}
Il t’en manque {n} :|You need {n} more:|Te faltan {n}:|Faltam {n}:
Ouvrir maintenant|Open now|Abrir ahora|Abrir agora
{n} clé|{n} key|{n} llave|{n} chave
{n} clés|{n} keys|{n} llaves|{n} chaves
prêt dans {n} h {n}|ready in {n} h {n}|listo en {n} h {n}|pronto em {n} h {n}
prêt dans {n} h|ready in {n} h|listo en {n} h|pronto em {n} h
prêt dans {n} min|ready in {n} min|listo en {n} min|pronto em {n} min
encore {n} h {n}|{n} h {n} left|quedan {n} h {n}|faltam {n} h {n}
encore {n} h|{n} h left|quedan {n} h|faltam {n} h
encore {n} min|{n} min left|quedan {n} min|faltam {n} min
cosm.|items|cosm.|itens
Un cosmétique au hasard|A random cosmetic|Un cosmético al azar|Um cosmético aleatório
Un cosmétique au hasard, souvent commun.|A random cosmetic, often common.|Un cosmético al azar, a menudo común.|Um cosmético aleatório, muitas vezes comum.
Un cosmétique au hasard, souvent commun. {n}/{n} à toi|A random cosmetic, often common. {n}/{n} owned|Un cosmético al azar, a menudo común. Tienes {n}/{n}|Um cosmético aleatório, muitas vezes comum. Você tem {n}/{n}
Un cosmétique au hasard, le plus souvent commun|A random cosmetic, most often common|Un cosmético al azar, casi siempre común|Um cosmético aleatório, quase sempre comum
Un cosmétique, avec de bonnes chances d’être rare.|One cosmetic, with a good chance of a rare.|Un cosmético, con buenas opciones de que sea raro.|Um cosmético, com boas chances de ser raro.
Ouvrir ×{n}|Open ×{n}|Abrir ×{n}|Abrir ×{n}
Les surprises|Surprises|Las sorpresas|As surpresas
L’ensemble du jour|Set of the day|El conjunto del día|O conjunto do dia
Emotes|Emotes|Gestos|Emotes
{n} × Bon épique|{n} × Epic voucher|{n} × Vale épico|{n} × Vale épico
{n} × Bon légendaire|{n} × Legendary voucher|{n} × Vale legendario|{n} × Vale lendário
Choisis un article rare ou épique du jour.|Pick one of today’s rare or epic items.|Elige un artículo raro o épico de hoy.|Escolha um item raro ou épico de hoje.
Choisis un article rare, épique ou légendaire du jour.|Pick one of today’s rare, epic or legendary items.|Elige un artículo raro, épico o legendario de hoy.|Escolha um item raro, épico ou lendário de hoje.
Boutique, en vedette|Shop, as the highlight|Tienda, como destacado|Loja, como destaque
Coffre ou boutique|Chest or shop|Cofre o tienda|Baú ou loja
Coffre ou vedette|Chest or highlight|Cofre o destacado|Baú ou destaque
Coffre hémo ou vedette|Hemo chest or highlight|Cofre hemo o destacado|Baú hemo ou destaque
En boutique aujourd’hui|In the shop today|En la tienda hoy|Na loja hoje
Pas en boutique aujourd’hui|Not in the shop today|Hoy no está en la tienda|Fora da loja hoje
Seulement dans les coffres|Only in chests|Solo en cofres|Só nos baús
Jamais en boutique|Never in the shop|Nunca en la tienda|Nunca na loja
Sans date de fin|No end date|Sin fecha de fin|Sem data de fim
Sans date de fin · {n}/{n} XP gagnés|No end date · {n}/{n} XP earned|Sin fecha de fin · {n}/{n} XP ganados|Sem data de fim · {n}/{n} XP ganhos
bêta|beta|beta|beta
Pass bêta|Beta pass|Pase beta|Passe beta
Pass gratuit|Free pass|Pase gratis|Passe grátis
Le pass bêta arrive|The beta pass is coming|Llega el pase beta|O passe beta está chegando
Un seul pass, ouvert jusqu’à la sortie officielle du jeu.|A single pass, open until the game’s official release.|Un solo pase, abierto hasta el lanzamiento oficial del juego.|Um único passe, aberto até o lançamento oficial do jogo.
Ses cosmétiques ne seront jamais en boutique.|Its cosmetics will never be in the shop.|Sus cosméticos nunca estarán en la tienda.|Seus cosméticos nunca estarão na loja.
Ils ne tomberont jamais d’un coffre.|They will never drop from a chest.|Nunca saldrán de un cofre.|Nunca sairão de um baú.
Ton XP compte déjà : tes paliers seront gardés.|Your XP already counts: you’ll keep your tiers.|Tu XP ya cuenta: conservarás tus niveles.|Seu XP já conta: você manterá seus níveis.
Ton avance est gardée pour l’ouverture du pass|Your progress is saved for when the pass opens|Tu avance se guarda para la apertura del pase|Seu progresso fica guardado para a abertura do passe
Objectif du pass|Pass objective|Objetivo del pase|Objetivo do passe
Objectifs du pass|Pass objectives|Objetivos del pase|Objetivos do passe
Premier gong|First bell|Primera campana|Primeiro gongo
Jouer 3 parties|Play 3 games|Juega 3 partidas|Jogue 3 partidas
Jeu de jambes|Footwork|Juego de piernas|Jogo de pernas
Esquiver 50 coups|Dodge 50 punches|Esquiva 50 golpes|Esquive 50 golpes
Au contact|Up close|Cuerpo a cuerpo|Corpo a corpo
Placer 40 coups en 1v1|Land 40 punches in 1v1|Conecta 40 golpes en 1v1|Acerte 40 golpes em 1v1
Main levée|Raised hand|Mano en alto|Mão erguida
Gagner 10 combats 1v1|Win 10 1v1 fights|Gana 10 combates 1v1|Vença 10 lutas 1v1
Pas dupe|Not fooled|A mí no me engañas|Não me engana
Timing parfait|Perfect timing|Ritmo perfecto|Tempo perfeito
Dernier debout|Last one standing|El último en pie|Último de pé
Mettre 100 adversaires K.O.|Knock out 100 opponents|Noquea a 100 rivales|Nocauteie 100 adversários
Chasseur de boss|Boss hunter|Cazajefes|Caçador de chefes
Seigneur du ring|Lord of the ring|Señor del ring|Senhor do ringue
Gagner 250 combats 1v1|Win 250 1v1 fights|Gana 250 combates 1v1|Vença 250 lutas 1v1
Battre le Champion du monde|Beat the World Champion|Vence al Campeón del mundo|Vença o Campeão mundial
+{n} pièces en plus|+{n} extra coins|+{n} monedas extra|+{n} moedas extras
Maître du bluff|Bluff master|Maestro del farol|Mestre do blefe
Lire 1 000 feintes au total|Read 1,000 feints in total|Lee 1000 fintas en total|Leia 1.000 fintas no total
La Faucheuse|The Reaper|La Parca|A Ceifadora
Mettre 1 000 adversaires K.O. au total|Knock out 1,000 opponents in total|Noquea a 1000 rivales en total|Nocauteie 1.000 adversários no total
Le dernier gong|The final bell|La última campana|O último gongo
Poings de brume|Fists of mist|Puños de niebla|Punhos de névoa
Placer 3 000 coups en 1v1 au total|Land 3,000 punches in 1v1 in total|Conecta 3000 golpes en 1v1 en total|Acerte 3.000 golpes em 1v1 no total
Horloge parfaite|Perfect clock|Reloj perfecto|Relógio perfeito
Réussir 1 500 esquives parfaites au total|Land 1,500 perfect dodges in total|Logra 1500 esquivas perfectas en total|Consiga 1.500 esquivas perfeitas no total
Réussir 1 000 contres en Urbain au total|Land 1,000 counters in Street mode in total|Logra 1000 contras en Urbano en total|Consiga 1.000 contra-ataques no Urbano no total
Feu d’artifice|Fireworks|Fuegos artificiales|Fogos de artifício
Éclipse|Eclipse|Eclipse|Eclipse
Rareté Éclipse découverte|Eclipse rarity discovered|Rareza Eclipse descubierta|Raridade Eclipse descoberta
Réservée aux boxeurs d’exception|Reserved for exceptional boxers|Reservada a boxeadores excepcionales|Reservada a boxeadores excepcionais
Le soleil s’éteint pour toi. Presque personne ne la portera.|The sun goes dark for you. Almost no one will wear it.|El sol se apaga por ti. Casi nadie la llevará.|O sol se apaga por você. Quase ninguém vai usá-la.
Couronne de l’Éclipse|Crown of the Eclipse|Corona del Eclipse|Coroa do Eclipse
Une couronne noire cerclée d’or solaire. Réservée aux boxeurs d’exception.|A black crown ringed with solar gold. Reserved for exceptional boxers.|Una corona negra ceñida de oro solar. Reservada a boxeadores excepcionales.|Uma coroa negra cercada de ouro solar. Reservada a boxeadores excepcionais.
Silhouette de l’Éclipse|Silhouette of the Eclipse|Silueta del Eclipse|Silhueta do Eclipse
Un corps d’ombre que seule la lumière dessine. Une éclipse brûle au cœur, une autre dans le dos.|A body of shadow drawn only by light. One eclipse burns at the heart, another on the back.|Un cuerpo de sombra que solo la luz dibuja. Un eclipse arde en el corazón y otro en la espalda.|Um corpo de sombra que só a luz desenha. Um eclipse arde no coração, outro nas costas.
Poings de l’Éclipse|Fists of the Eclipse|Puños del Eclipse|Punhos do Eclipse
Cuir noir, deux cercles d’or au poignet, un croissant de soleil sur les phalanges.|Black leather, two gold rings at the wrist, a crescent of sun on the knuckles.|Cuero negro, dos aros de oro en la muñeca y una media luna de sol en los nudillos.|Couro preto, dois anéis de ouro no pulso, um crescente de sol nos nós dos dedos.
Visage de l’Éclipse|Face of the Eclipse|Rostro del Eclipse|Rosto do Eclipse
Une tête noire, un croissant de lumière sur le bord et deux fentes d’or pour regard.|A black head, a crescent of light on the edge and two slits of gold for eyes.|Una cabeza negra, una media luna de luz en el borde y dos rendijas de oro por mirada.|Uma cabeça preta, um crescente de luz na borda e duas fendas de ouro como olhar.
Cape de la Totalité|Cape of Totality|Capa de la Totalidad|Capa da Totalidade
La nuit en plein jour : un pan noir, un liseré de feu et l’éclipse au milieu du dos.|Night in broad daylight: a black drape, a trim of fire and the eclipse in the middle of the back.|La noche en pleno día: un paño negro, un ribete de fuego y el eclipse en mitad de la espalda.|A noite em pleno dia: um pano preto, uma borda de fogo e o eclipse no meio das costas.
Cinq coups, et le gant vole en éclats avant de se reforger autour du poing.|Five punches, and the glove shatters before reforging around the fist.|Cinco golpes y el guante estalla en pedazos antes de reforjarse alrededor del puño.|Cinco golpes, e a luva se estilhaça antes de se reforjar em volta do punho.
Ancienne survivante d’un trou d’obsidienne : t-shirt violet luisant déchiré au ventre, cristal barré, pantalon slim violet|A survivor of an obsidian pit: glossy purple T-shirt torn at the belly, crossed-out crystal, slim purple trousers|Antigua superviviente de un pozo de obsidiana: camiseta violeta brillante rasgada en el vientre, cristal tachado, pantalón ajustado violeta|Antiga sobrevivente de um buraco de obsidiana: camiseta roxa brilhante rasgada na barriga, cristal riscado, calça justa roxa
Chaussures du survivant|Survivor’s Shoes|Zapatillas del superviviente|Tênis do sobrevivente
Violettes, un peu montantes, marquées par l’épreuve du tourbillon d’obsidienne|Purple, slightly high-cut, scarred by the obsidian whirlwind|Violetas, algo altas, marcadas por la prueba del torbellino de obsidiana|Roxos, um pouco altos, marcados pela prova do redemoinho de obsidiana
Ineffrayable|Fearless|Inquebrantable|Destemida
Le ring reste vide… et elle apparaît à la dernière seconde, téléportée par l’obsidienne|The ring stays empty… and she appears at the last second, teleported by the obsidian|El ring queda vacío… y ella aparece en el último segundo, teletransportada por la obsidiana|O ringue fica vazio… e ela aparece no último segundo, teletransportada pela obsidiana
Queue d’obsidienne|Obsidian Ponytail|Coleta de obsidiana|Rabo de cavalo de obsidiana
Queue haute violette et luisante, mèche balayée, attache en éclat d’obsidienne (couleur fixe)|High glossy purple ponytail, swept strand, obsidian-shard tie (fixed colour)|Coleta alta violeta y brillante, mechón ladeado, goma de esquirla de obsidiana (color fijo)|Rabo de cavalo alto roxo e brilhante, mecha de lado, presilha de lasca de obsidiana (cor fixa)
Rictus d’obsidienne|Obsidian Grin|Mueca de obsidiana|Sorriso de obsidiana
Masque taillé à facettes dans l’obsidienne : fêlures violettes qui pulsent, sourire figé gravé, yeux en fentes lumineuses, quatre éclats en orbite|A mask cut in facets from obsidian: pulsing purple cracks, a frozen engraved smile, glowing slit eyes, four shards in orbit|Máscara tallada en facetas de obsidiana: grietas violetas que laten, sonrisa grabada, ojos como rendijas de luz, cuatro esquirlas en órbita|Máscara lapidada em obsidiana: rachaduras roxas que pulsam, sorriso gravado, olhos em fendas luminosas, quatro lascas em órbita
Gueule de la Sangsue|Maw of the Leech|Fauces de la Sanguijuela|Boca da Sanguessuga
Masque lisse rouge sang aux veines qui battent : deux fentes rouges et une bouche ronde de sangsue à trois rangées de dents qui tournent. Il goutte.|A smooth blood-red mask with beating veins: two red slits and a round leech mouth with three rows of turning teeth. It drips.|Máscara lisa rojo sangre con venas que laten: dos rendijas rojas y una boca redonda de sanguijuela con tres filas de dientes que giran. Gotea.|Máscara lisa vermelho-sangue com veias que pulsam: duas fendas vermelhas e uma boca redonda de sanguessuga com três fileiras de dentes que giram. Ela pinga.
Queue hémorragique|Hemorrhagic Ponytail|Coleta hemorrágica|Rabo de cavalo hemorrágico
La queue de Panyta, rouge sang et luisante, parcourue de veines qui battent. Attache en goutte de sang.|Panyta’s ponytail, blood red and glossy, run through with beating veins. Blood-drop tie.|La coleta de Panyta, rojo sangre y brillante, recorrida por venas que laten. Goma en gota de sangre.|O rabo de cavalo da Panyta, vermelho-sangue e brilhante, percorrido por veias que pulsam. Presilha em gota de sangue.
Panyta hémorragique|Hemorrhagic Panyta|Panyta hemorrágica|Panyta hemorrágica
Elle est revenue de la Sangsue : tenue noire et rouge, fissures de lave, sang qui coule du cristal.|She came back from the Leech: black and red outfit, lava cracks, blood running from the crystal.|Volvió de la Sanguijuela: traje negro y rojo, grietas de lava, sangre que cae del cristal.|Ela voltou da Sanguessuga: roupa preta e vermelha, rachaduras de lava, sangue escorrendo do cristal.
Gants farceurs hémorragiques|Hemorrhagic Trickster Gloves|Guantes bromistas hemorrágicos|Luvas brincalhonas hemorrágicas
Les gants farceurs, version sang : le poing plonge dans un portail rouge et ressort devant l’adversaire.|The trickster gloves, blood version: the fist dives into a red portal and comes out in front of the opponent.|Los guantes bromistas, versión sangre: el puño se hunde en un portal rojo y sale frente al rival.|As luvas brincalhonas, versão sangue: o punho mergulha num portal vermelho e sai na frente do adversário.
Vapeur hémorragique|Hemorrhagic Vapour|Vapor hemorrágico|Vapor hemorrágico
Des flammes rouge sang s’échappent de ton corps comme de la vapeur et flottent tout autour de toi, avec des braises.|Blood-red flames pour off your body like steam and float all around you, with embers.|Llamas rojo sangre escapan de tu cuerpo como vapor y flotan a tu alrededor, con brasas.|Chamas vermelho-sangue escapam do seu corpo como vapor e flutuam ao seu redor, com brasas.
Fusion d’obsidienne|Obsidian Fusion|Fusión de obsidiana|Fusão de obsidiana
Un noir obscur au cœur, et sur les bords une brillance inconnue : l’obsidienne en fusion|Pitch black at the core, and an unknown shine at the edges: molten obsidian|Negro profundo en el centro y, en los bordes, un brillo desconocido: obsidiana fundida|Preto profundo no centro e, nas bordas, um brilho desconhecido: obsidiana em fusão
Tourbillon d’obsidienne|Obsidian Whirlwind|Torbellino de obsidiana|Redemoinho de obsidiana
Emote de fin : un tourbillon d’obsidienne s’ouvre et aspire le perdant|Finishing emote: an obsidian whirlwind opens and swallows the loser|Gesto final: se abre un torbellino de obsidiana y se traga al perdedor|Emote final: um redemoinho de obsidiana se abre e engole o perdedor
Ensemble Éclipse|Eclipse Set|Conjunto Eclipse|Conjunto Eclipse
Ensemble Vampire|Vampire Set|Conjunto Vampiro|Conjunto Vampiro
Ensemble Sorcellerie|Witchcraft Set|Conjunto Brujería|Conjunto Bruxaria
Ensemble Citrouille|Pumpkin Set|Conjunto Calabaza|Conjunto Abóbora
Ensemble Père Noël|Santa Set|Conjunto Papá Noel|Conjunto Papai Noel
Ensemble Traîneau|Sleigh Set|Conjunto Trineo|Conjunto Trenó
Ensemble Réveillon|New Year’s Eve Set|Conjunto Nochevieja|Conjunto Réveillon
Ensemble Lapin|Rabbit Set|Conjunto Conejo|Conjunto Coelho
Ensemble Caserne|Fire Station Set|Conjunto Cuartel|Conjunto Quartel
Ensemble Gregorious|Gregorious Set|Conjunto Gregorious|Conjunto Gregorious
Ensemble Carton|Cardboard Set|Conjunto Cartón|Conjunto Papelão
Ensemble Chien|Dog Set|Conjunto Perro|Conjunto Cachorro
Ensemble Cimetière|Graveyard Set|Conjunto Cementerio|Conjunto Cemitério
Ensemble Mariage|Wedding Set|Conjunto Boda|Conjunto Casamento
Ensemble Royaume|Kingdom Set|Conjunto Reino|Conjunto Reino
Ensemble Tonnerre|Thunder Set|Conjunto Trueno|Conjunto Trovão
Ensemble Espace|Space Set|Conjunto Espacio|Conjunto Espaço
Ensemble Enfer|Inferno Set|Conjunto Infierno|Conjunto Inferno
Hyper rare : une obsidienne garantie.|Hyper rare: a guaranteed obsidian.|Hiperraro: una obsidiana garantizada.|Hiper-raro: uma obsidiana garantida.
Un légendaire inédit ou une compensation si ta collection est complète.|A new legendary, or compensation if your collection is complete.|Un legendario nuevo o una compensación si tu colección está completa.|Um lendário inédito ou uma compensação se sua coleção estiver completa.
Un légendaire inédit. Collection complète · compensation en pièces.|A new legendary. Complete collection · compensation in coins.|Un legendario nuevo. Colección completa · compensación en monedas.|Um lendário inédito. Coleção completa · compensação em moedas.
Un cosmétique que tu n’as pas encore. Collection complète · compensation en pièces.|A cosmetic you don’t have yet. Complete collection · compensation in coins.|Un cosmético que aún no tienes. Colección completa · compensación en monedas.|Um cosmético que você ainda não tem. Coleção completa · compensação em moedas.
Un cosmétique rare, épique ou légendaire.|A rare, epic or legendary cosmetic.|Un cosmético raro, épico o legendario.|Um cosmético raro, épico ou lendário.
{n} cosmétiques d’un coup.|{n} cosmetics at once.|{n} cosméticos de una vez.|{n} cosméticos de uma vez.
Un cosmétique et des pièces. Plus ton Elo est haut, plus le coffre vaut cher.|A cosmetic and coins. The higher your Elo, the more the chest is worth.|Un cosmético y monedas. Cuanto más alto es tu Elo, más vale el cofre.|Um cosmético e moedas. Quanto maior seu Elo, mais vale o baú.
Les plus chanceux repartent avec le gros lot.|The luckiest walk away with the jackpot.|Los más afortunados se llevan el premio gordo.|Os mais sortudos levam a bolada.
Une pluie d’or|A rain of gold|Una lluvia de oro|Uma chuva de ouro
Oublié depuis longtemps…|Long forgotten…|Olvidado hace mucho…|Esquecido há muito tempo…
Brise les chaînes|Break the chains|Rompe las cadenas|Quebre as correntes
Analyse de ta collection…|Analysing your collection…|Analizando tu colección…|Analisando sua coleção…
Intelligent|Smart|Inteligente|Inteligente
Interdit|Forbidden|Prohibido|Proibido
Perdu|Lost|Perdido|Perdido
Coffre de la Sangsue|Leech Chest|Cofre de la Sanguijuela|Baú da Sanguessuga
Coffre hémorragique|Hemorrhagic Chest|Cofre hemorrágico|Baú hemorrágico
Sangsue {n}|Leech {n}|Sanguijuela {n}|Sanguessuga {n}
Hémo {n}|Hemo {n}|Hemo {n}|Hemo {n}
La qualité progresse à chaque table.|Quality improves with every table.|La calidad mejora en cada mesa.|A qualidade melhora a cada mesa.
Bonus hémorragique {n} %.|Hemorrhagic bonus {n}%.|Bono hemorrágico {n} %.|Bônus hemorrágico {n}%.
`
  .trim()
  .split("\n")) {
  const [french, en, es, pt] = part.split("|");
  TRANSLATIONS[french] = { en, es, pt };
}

/* Pass bêta « De la rue au ring » et coffre épique (6.8) */
for (const part of `
De la rue au ring|From the Street to the Ring|De la calle al ring|Da rua ao ringue
Gratuit pour tout le monde. Ses cosmétiques sont exclusifs : jamais en boutique, jamais dans un coffre.|Free for everyone. Its cosmetics are exclusive: never in the shop, never in a chest.|Gratis para todos. Sus cosméticos son exclusivos: nunca en la tienda, nunca en un cofre.|Grátis para todos. Seus cosméticos são exclusivos: nunca na loja, nunca em um baú.
Encore {n} XP|{n} XP to go|Faltan {n} XP|Faltam {n} XP
+{n} palier|+{n} tier|+{n} nivel|+{n} nível
+{n} paliers|+{n} tiers|+{n} niveles|+{n} níveis
Pass bêta, palier {n}|Beta pass, tier {n}|Pase beta, nivel {n}|Passe beta, nível {n}
Bon rare|Rare voucher|Vale raro|Vale raro
{n} × Bon rare|{n} × Rare voucher|{n} × Vale raro|{n} × Vale raro
Choisis un article rare du jour.|Pick one of today’s rare items.|Elige un artículo raro de hoy.|Escolha um item raro de hoje.
Coffre épique|Epic chest|Cofre épico|Baú épico
Coffre épique du pass|Pass epic chest|Cofre épico del pase|Baú épico do passe
Coffre légendaire du pass|Pass legendary chest|Cofre legendario del pase|Baú lendário do passe
ouvert tout de suite|opened right away|se abre al momento|aberto na hora
Un épique que tu n’as pas|An epic you don’t have|Un épico que no tienes|Um épico que você não tem
Pour un article, des clés ou des pièces|For an item, keys or coins|Para un artículo, llaves o monedas|Para um item, chaves ou moedas
Survêt bêta|Beta Tracksuit|Chándal beta|Agasalho beta
Le survêt gris de ceux qui étaient là au début. « BÊTA » taguée dans le dos.|The grey tracksuit of those who were there at the start. “BÊTA” tagged on the back.|El chándal gris de quienes estaban al principio. «BÊTA» pintado en la espalda.|O agasalho cinza de quem estava lá no começo. “BÊTA” pichado nas costas.
Bandes de rue|Street Wraps|Vendas callejeras|Bandagens de rua
Pas de gants, juste des bandes usées et la poussière du bitume.|No gloves, just worn wraps and street dust.|Sin guantes, solo vendas gastadas y polvo del asfalto.|Sem luvas, só bandagens gastas e poeira do asfalto.
Chaussures usées|Worn Shoes|Zapatillas gastadas|Tênis gastos
Des kilomètres de footing. Semelle jaunie, un lacet défait.|Miles of running. Yellowed sole, one lace undone.|Kilómetros de carrera. Suela amarillenta y un cordón suelto.|Quilômetros de corrida. Sola amarelada, um cadarço solto.
Bitume|Asphalt|Asfalto|Asfalto
Noir mat de la tête aux pieds. Sous la capuche, on ne voit que tes yeux.|Matte black from head to toe. Under the hood, only your eyes show.|Negro mate de pies a cabeza. Bajo la capucha solo se ven tus ojos.|Preto fosco da cabeça aos pés. Sob o capuz, só se veem seus olhos.
Capuche|Hood Up|Capucha|Capuz
Il relève sa capuche. Puis ses yeux s’allument.|He pulls up his hood. Then his eyes light up.|Se sube la capucha. Luego se le encienden los ojos.|Ele levanta o capuz. Depois seus olhos se acendem.
Cape taguée|Tagged Cape|Capa grafiteada|Capa pichada
Une cape noire déchirée, signée à la bombe en plein dos.|A torn black cape, spray-signed across the back.|Una capa negra rasgada, firmada con espray en plena espalda.|Uma capa preta rasgada, assinada com spray nas costas.
Bandana|Bandana|Bandana|Bandana
Le bas du visage caché. Le regard fait le reste.|The lower face hidden. The stare does the rest.|La parte baja de la cara oculta. La mirada hace el resto.|A parte de baixo do rosto escondida. O olhar faz o resto.
Gants Néon|Neon Gloves|Guantes Neón|Luvas Néon
Des tubes de néon sur du cuir noir. Ils flashent à chaque coup.|Neon tubes on black leather. They flash with every punch.|Tubos de neón sobre cuero negro. Destellan con cada golpe.|Tubos de néon sobre couro preto. Piscam a cada golpe.
Enseigne|Neon Sign|Letrero|Letreiro
Un visage en néon. Il sourit quand tu touches et vire au rouge quand tu vas perdre.|A neon face. It smiles when you land a hit and turns red when you’re about to lose.|Una cara de neón. Sonríe cuando aciertas y se pone roja cuando vas a perder.|Um rosto de néon. Sorri quando você acerta e fica vermelho quando você vai perder.
Treillis camouflage|Camo Fatigues|Uniforme de camuflaje|Farda camuflada
Gants camouflage|Camo Gloves|Guantes de camuflaje|Luvas camufladas
`
  .trim()
  .split("\n")) {
  const [french, en, es, pt] = part.split("|");
  TRANSLATIONS[french] = { en, es, pt };
}
/* le lien « Voir … » d'un palier du pass, lu par les lecteurs d'écran */
for (const { name } of ITEMS.filter((item) => item.src === "pass")) {
  const known = TRANSLATIONS[name];
  if (known) TRANSLATIONS[`Voir ${name}`] = { en: `See ${known.en}`, es: `Ver ${known.es}`, pt: `Ver ${known.pt}` };
}

/* Qualité graphique à quatre niveaux et replays (6.9) */
for (const part of `
Image et confort|Picture and comfort|Imagen y comodidad|Imagem e conforto
Qualité graphique, taille du texte, contraste, animations|Graphics quality, text size, contrast, animations|Calidad gráfica, tamaño del texto, contraste, animaciones|Qualidade gráfica, tamanho do texto, contraste, animações
Qualité graphique|Graphics quality|Calidad gráfica|Qualidade gráfica
Faible|Low|Baja|Baixa
Normale|Normal|Normal|Normal
Élevée|High|Alta|Alta
Ultra|Ultra|Ultra|Ultra
Tout pour le combat : auras très discrètes, décor posé, menus sans animations. Pour les téléphones qui rament.|All about the fight: very faint auras, still scenery, menus without animations. For phones that struggle.|Todo para el combate: auras muy discretas, decorado fijo, menús sin animaciones. Para teléfonos que van lentos.|Tudo pela luta: auras bem discretas, cenário parado, menus sem animações. Para celulares que travam.
Le bon équilibre pour la plupart des téléphones.|The right balance for most phones.|El equilibrio justo para la mayoría de los teléfonos.|O equilíbrio certo para a maioria dos celulares.
Image plus nette. Pour les bons téléphones.|Sharper picture. For good phones.|Imagen más nítida. Para buenos teléfonos.|Imagem mais nítida. Para bons celulares.
La netteté maximale de ton écran, tous les effets. Pour les téléphones récents.|Your screen’s full sharpness, every effect. For recent phones.|La máxima nitidez de tu pantalla y todos los efectos. Para teléfonos recientes.|A nitidez máxima da sua tela, todos os efeitos. Para celulares recentes.
Tes 3 derniers combats, gardés sur cet appareil. Rien n'est envoyé sur internet : enregistre dans ton téléphone ceux que tu veux poster.|Your last 3 fights, kept on this device. Nothing is sent online: save the ones you want to post to your phone.|Tus 3 últimos combates, guardados en este dispositivo. No se envía nada a internet: guarda en tu teléfono los que quieras publicar.|Suas 3 últimas lutas, guardadas neste aparelho. Nada é enviado para a internet: salve no celular as que quiser postar.
Seulement ton combat et le son : ni barres, ni textes, ni boutons.|Only your fight and the sound: no bars, no text, no buttons.|Solo tu combate y el sonido: sin barras, ni textos, ni botones.|Só a sua luta e o som: sem barras, sem textos, sem botões.
{n} images par seconde|{n} frames per second|{n} imágenes por segundo|{n} quadros por segundo
aucune image perdue|no lost frames|ninguna imagen perdida|nenhum quadro perdido
{n} image perdue|{n} lost frame|{n} imagen perdida|{n} quadro perdido
{n} images perdues|{n} lost frames|{n} imágenes perdidas|{n} quadros perdidos
{n} replay sur {n}|{n} replay of {n}|{n} repetición de {n}|{n} replay de {n}
{n} replays sur {n}|{n} replays of {n}|{n} repeticiones de {n}|{n} replays de {n}
Aucun replay pour l'instant. Lance une partie : elle sera enregistrée automatiquement.|No replays yet. Start a game: it will be recorded automatically.|Aún no hay repeticiones. Empieza una partida: se grabará automáticamente.|Nenhum replay ainda. Comece uma partida: ela será gravada automaticamente.
Aperçu impossible sur cet appareil, mais le fichier existe : enregistre-le pour le lire dans ta galerie.|No preview on this device, but the file exists: save it to watch it in your gallery.|No se puede previsualizar en este dispositivo, pero el archivo existe: guárdalo para verlo en tu galería.|Sem prévia neste aparelho, mas o arquivo existe: salve-o para ver na sua galeria.
Enregistrer mes parties|Record my games|Grabar mis partidas|Gravar minhas partidas
Tester l'enregistrement ({n} s)|Test the recording ({n} s)|Probar la grabación ({n} s)|Testar a gravação ({n} s)
Vidéo enregistrée.|Video saved.|Vídeo guardado.|Vídeo salvo.
Vidéo partagée.|Video shared.|Vídeo compartido.|Vídeo compartilhado.
Enregistrer la vidéo|Save video|Guardar el vídeo|Salvar vídeo
Enregistrement impossible|Couldn’t save|No se pudo guardar|Não foi possível salvar
Enregistreur|Recorder|Grabador|Gravador
Replay non enregistré|Replay not recorded|Repetición no grabada|Replay não gravado
Impossible de filmer|Couldn’t record|No se pudo grabar|Não foi possível gravar
Son non enregistré sur cet appareil.|Sound isn’t recorded on this device.|El sonido no se graba en este dispositivo.|O som não é gravado neste aparelho.
vidéos gardées jusqu'à la fermeture du jeu seulement|videos kept only until the game closes|vídeos guardados solo hasta cerrar el juego|vídeos guardados só até fechar o jogo
Ce navigateur ne permet pas de filmer le jeu.|This browser can’t record the game.|Este navegador no permite grabar el juego.|Este navegador não permite gravar o jogo.
L’Impulsif enchaîne 2 ou 3 coups.|The Hothead throws 2 or 3 punches in a row.|El Impulsivo encadena 2 o 3 golpes.|O Impulsivo emenda 2 ou 3 golpes.
Malfrat|Thug|Maleante|Malandro
Bandit|Bandit|Bandido|Bandido
Voleur|Thief|Ladrón|Ladrão
Brute|Brute|Bruto|Brutamontes
Impulsif|Hothead|Impulsivo|Impulsivo
Peureux|Coward|Cobarde|Medroso
Indécis|Waverer|Indeciso|Indeciso
Profiteur|Opportunist|Oportunista|Oportunista
L’IMPULSIF|THE HOTHEAD|EL IMPULSIVO|O IMPULSIVO
LE PEUREUX|THE COWARD|EL COBARDE|O MEDROSO
L’INDÉCIS|THE WAVERER|EL INDECISO|O INDECISO
LE PROFITEUR|THE OPPORTUNIST|EL OPORTUNISTA|O OPORTUNISTA
Il enchaîne les coups|He throws combos|Encadena golpes|Ele emenda golpes
Il se cache derrière les autres|He hides behind the others|Se esconde detrás de los demás|Ele se esconde atrás dos outros
Il fait semblant de frapper|He fakes his punches|Finge que va a golpear|Ele finge que vai bater
Il attend ton esquive pour frapper|He strikes right after you dodge|Espera tu esquiva para golpear|Ele espera sua esquiva para bater
PLUS OÙ SE CACHER|NOWHERE TO HIDE|SIN ESCONDITE|SEM ESCONDERIJO
Frappe plus vite et encaisse un coup de plus.|Hits faster and takes one more punch.|Golpea más rápido y aguanta un golpe más.|Bate mais rápido e aguenta um golpe a mais.
Arme très vite. Garde les yeux sur ses gants.|Very fast windup. Keep your eyes on his gloves.|Prepara muy rápido. No pierdas de vista sus guantes.|Prepara muito rápido. Fique de olho nas luvas dele.
Le seul qui enchaîne : jusqu’à trois coups d’affilée. Contre-le après le dernier.|The only one who throws combos: up to three punches in a row. Counter after the last one.|El único que encadena: hasta tres golpes seguidos. Contraataca después del último.|O único que emenda: até três golpes seguidos. Contra-ataque depois do último.
Il se cache derrière les autres et esquive tout. Fais-le tomber en dernier.|He hides behind the others and dodges everything. Take him down last.|Se esconde detrás de los demás y lo esquiva todo. Túmbalo el último.|Ele se esconde atrás dos outros e esquiva tudo. Derrube-o por último.
Le seul qui feinte. Ne pars pas au premier mouvement.|The only one who feints. Don’t react to the first move.|El único que hace fintas. No reacciones al primer movimiento.|O único que finge. Não reaja ao primeiro movimento.
Son bras traîne, puis part d’un coup, souvent juste après ton esquive. Attends l’accélération.|His arm lingers, then snaps, often right after you dodge. Wait for the burst.|Su brazo se demora y sale de golpe, a menudo justo tras tu esquiva. Espera la aceleración.|O braço demora e sai de repente, muitas vezes logo após sua esquiva. Espere a aceleração.
Relâché|Relaxed|Relajado|Relaxado
Pose|Pose|Pose|Pose
Corps entier|Full body|Cuerpo entero|Corpo inteiro
Rapprocher|Zoom in|Acercar|Aproximar
`
  .trim()
  .split("\n")) {
  const [french, en, es, pt] = part.split("|");
  TRANSLATIONS[french] = { en, es, pt };
}

/* Looks de l'Urbain et emote de fin (6.13) */
for (const part of `
Tenue de Malfrat|Thug Outfit|Atuendo de Maleante|Roupa de Malandro
Tête de Malfrat|Thug Head|Cabeza de Maleante|Cabeça de Malandro
Tenue de Bandit|Bandit Outfit|Atuendo de Bandido|Roupa de Bandido
Tête de Bandit|Bandit Head|Cabeza de Bandido|Cabeça de Bandido
Tenue de Voleur|Thief Outfit|Atuendo de Ladrón|Roupa de Ladrão
Tête de Voleur|Thief Head|Cabeza de Ladrón|Cabeça de Ladrão
Tenue de Brute|Brute Outfit|Atuendo de Bruto|Roupa de Brutamontes
Tête de Brute|Brute Head|Cabeza de Bruto|Cabeça de Brutamontes
Tenue d’Impulsif|Hothead Outfit|Atuendo de Impulsivo|Roupa de Impulsivo
Tête d’Impulsif|Hothead Head|Cabeza de Impulsivo|Cabeça de Impulsivo
Tenue de Peureux|Coward Outfit|Atuendo de Cobarde|Roupa de Medroso
Tête de Peureux|Coward Head|Cabeza de Cobarde|Cabeça de Medroso
Tenue d’Indécis|Waverer Outfit|Atuendo de Indeciso|Roupa de Indeciso
Tête d’Indécis|Waverer Head|Cabeza de Indeciso|Cabeça de Indeciso
Tenue de Profiteur|Opportunist Outfit|Atuendo de Oportunista|Roupa de Oportunista
Tête de Profiteur|Opportunist Head|Cabeza de Oportunista|Cabeça de Oportunista
Débardeur, chaîne et une seule jambe retroussée.|Tank top, chain and just one leg rolled up.|Camiseta de tirantes, cadena y una sola pierna remangada.|Regata, corrente e uma perna só dobrada.
Casquette à l’envers. Le début des ennuis.|Cap on backwards. That’s how trouble starts.|Gorra al revés. Así empiezan los problemas.|Boné para trás. É aí que começa a confusão.
Chemise à carreaux ouverte, pantalon large à poches.|Open plaid shirt, baggy cargo pants.|Camisa de cuadros abierta, pantalón ancho con bolsillos.|Camisa xadrez aberta, calça larga com bolsos.
Un bandana, une balafre, aucune explication.|A bandana, a scar, no explanation.|Un pañuelo, una cicatriz, ninguna explicación.|Uma bandana, uma cicatriz, nenhuma explicação.
Tout noir, sacoche en travers. Tu ne l’as pas vu partir.|All black, bag across the chest. You didn’t see him leave.|Todo de negro, bandolera cruzada. No lo viste irse.|Todo de preto, bolsa atravessada. Você nem viu ele sair.
Une capuche, deux yeux. C’est tout ce que tu sauras.|A hood, two eyes. That’s all you’ll ever know.|Una capucha, dos ojos. Es todo lo que sabrás.|Um capuz, dois olhos. É tudo o que você vai saber.
Long manteau, col en fourrure. Il fait froid, pas lui.|Long coat, fur collar. It’s cold out. Not for him.|Abrigo largo, cuello de piel. Hace frío, él no lo nota.|Casaco longo, gola de pele. Está frio, ele nem sente.
Une cagoule de laine. Pas besoin de se présenter.|A wool balaclava. No introduction needed.|Un pasamontañas de lana. No hacen falta presentaciones.|Uma balaclava de lã. Dispensa apresentações.
Teddy rose vif, RAGE écrit en grand dans le dos.|Hot pink varsity jacket, RAGE in big letters on the back.|Chaqueta universitaria rosa vivo, RAGE en grande en la espalda.|Jaqueta college rosa vivo, RAGE em letras grandes nas costas.
Rouge de colère. La fumée sort des oreilles.|Red with anger. Smoke coming out of the ears.|Rojo de ira. Le sale humo por las orejas.|Vermelho de raiva. Sai fumaça das orelhas.
Sweat trop grand. On lui a collé une cible dans le dos.|Oversized hoodie. Someone stuck a target on the back.|Sudadera enorme. Alguien le pegó una diana en la espalda.|Moletom enorme. Alguém colou um alvo nas costas.
Bonnet à pompon, grands yeux, bouche qui tremble.|Pom-pom beanie, big eyes, trembling mouth.|Gorro con pompón, ojos enormes, boca temblorosa.|Gorro com pompom, olhos enormes, boca tremendo.
Moitié bleu, moitié blanc. Un « ? » devant, un « ! » derrière.|Half blue, half white. A “?” on the front, a “!” on the back.|Mitad azul, mitad blanco. Un «?» delante, un «!» detrás.|Metade azul, metade branco. Um “?” na frente, um “!” atrás.
Aucun visage. Ton adversaire n’a rien à lire.|No face. Your opponent has nothing to read.|Sin cara. Tu rival no tiene nada que leer.|Sem rosto. O adversário não tem nada para ler.
Survêtement satiné, grosse chaîne, couronne dans le dos.|Satin tracksuit, thick chain, crown on the back.|Chándal satinado, cadena gruesa, corona en la espalda.|Agasalho acetinado, corrente grossa, coroa nas costas.
Bob, lunettes fumées, dent en or.|Bucket hat, tinted shades, gold tooth.|Gorro de pescador, gafas ahumadas, diente de oro.|Chapéu bucket, óculos escuros, dente de ouro.
Jouer {n} parties d’Urbain|Play {n} Street games|Juega {n} partidas de Urbano|Jogue {n} partidas de Urbano
Parties d’Urbain|Street games|Partidas de Urbano|Partidas de Urbano
{n}/{n} parties|{n}/{n} games|{n}/{n} partidas|{n}/{n} partidas
Débloquée, avec sa tête|Unlocked, head included|Desbloqueado, con su cabeza|Desbloqueada, com a cabeça
Débloquée avec sa tête|Unlocked with its head|Desbloqueado con su cabeza|Desbloqueada com a cabeça
à essayer au vestiaire|try it on in the locker room|pruébatelo en el vestuario|experimente no vestiário
{n} looks de l’Urbain débloqués|{n} Street looks unlocked|{n} looks de Urbano desbloqueados|{n} looks do Urbano desbloqueados
Tenues et têtes à essayer au vestiaire|Outfits and heads to try on in the locker room|Atuendos y cabezas para probar en el vestuario|Roupas e cabeças para experimentar no vestiário
Look de l’Urbain|Street look|Look de Urbano|Look do Urbano
Même sans gants|Even Without Gloves|Incluso sin guantes|Mesmo sem luvas
Même sans gants.|Even without gloves.|Incluso sin guantes.|Mesmo sem luvas.
Emote de fin : il jette ses gants, déchire son haut, contracte tout… et son aura éclate.|Finishing emote: he tosses his gloves, rips his top off, flexes everything… and his aura erupts.|Emote final: tira los guantes, se arranca la camiseta, saca músculo… y su aura estalla.|Emote final: ele joga as luvas, rasga a camisa, contrai tudo… e a aura explode.
Prépare ta défaite|Cooking Your Defeat|Cocinando tu derrota|A Cozinhar a Tua Derrota
Emote de fin : une cuisine tombe sur le ring, et le gâteau finit sur la caméra.|Finisher emote: a kitchen drops onto the ring, and the cake ends up on the camera.|Gesto final: una cocina cae sobre el ring y el pastel acaba en la cámara.|Emote final: uma cozinha cai no ringue e o bolo acaba na câmara.
Cœur|Heart|Corazón|Coração
Il fouille sa poche, retrouve son cœur… et te le donne.|He digs through his pocket, finds his heart… and gives it to you.|Rebusca en su bolsillo, encuentra su corazón… y te lo da.|Remexe no bolso, encontra o coração… e dá-to.
Attends…|Wait…|Espera…|Espera…
1 minute.|1 minute.|1 minuto.|1 minuto.
mdr|lol|jaja|kkk
Je suis occupé là.|I'm busy right now.|Estoy ocupado.|Tô ocupado agora.
PLAT DU JOUR|TODAY’S SPECIAL|PLATO DEL DÍA|PRATO DO DIA
TA DÉFAITE|YOUR DEFEAT|TU DERROTA|A TUA DERROTA
FARINE|FLOUR|HARINA|FARINHA
LARMES|TEARS|LÁGRIMAS|LÁGRIMAS
SAUCE K.O.|K.O. SAUCE|SALSA K.O.|MOLHO K.O.
SEL|SALT|SAL|SAL
CLAC !|SNAP!|¡CLAC!|CLAC!
BAM !|BAM!|¡PAM!|PAM!
DRIIING !|DIIING!|¡RIIIN!|TRIIIM!
AÏE !|OUCH!|¡AY!|AI!
CHAUD !|HOT!|¡QUEMA!|QUENTE!
OUÏE !|OWW!|¡UY!|UI!
AÏE AÏE AÏE !|OW OW OW!|¡AY AY AY!|AI AI AI!
DÉFAITE SERVIE !|DEFEAT SERVED!|¡DERROTA SERVIDA!|DERROTA SERVIDA!
Autographe|Autograph|Autógrafo|Autógrafo
Emote de fin : il prend l’adversaire en photo, la signe… et la lui jette à la figure. De rien !|Finisher emote: he snaps his opponent’s picture, signs it… and throws it in his face. You’re welcome!|Gesto final: le saca una foto al rival, la firma… y se la tira a la cara. ¡De nada!|Emote final: tira uma foto ao adversário, assina-a… e atira-lha à cara. De nada!
OUISTITI !|SAY CHEESE!|¡PATATA!|OLHA O PASSARINHO!
CLIC !|CLICK!|¡CLIC!|CLIC!
PAF !|SMACK!|¡PLAF!|PAF!
À MON FAN N°1|TO MY NO. 1 FAN|PARA MI FAN N.º 1|PARA O MEU FÃ N.º 1
DE RIEN !|YOU’RE WELCOME!|¡DE NADA!|DE NADA!
`
  .trim()
  .split("\n")) {
  const [french, en, es, pt] = part.split("|");
  TRANSLATIONS[french] = { en, es, pt };
}

/* Les bulles des emotes (6.17). Le test des emotes vérifie qu'il n'en manque aucune. */
for (const part of `
Ah, c'est à moi ?|Oh, my turn?|Ah, ¿me toca?|Ah, é a minha vez?
HAHAHA|HAHAHA|JAJAJA|HAHAHA
Trop lent.|Too slow.|Muy lento.|Lento demais.
Raté !|Missed!|¡Fallaste!|Errou!
Encore raté.|Missed again.|Otra vez no.|Errou de novo.
Ton niveau :|Your level:|Tu nivel:|Seu nível:
ça.|this.|esto.|isto.
Tu me cherches ?|You want some?|¿Me buscas?|Tá me procurando?
Bravo…|Bravo…|Bravo…|Bravo…
Nul.|Weak.|Malo.|Fraco.
Nul. Nul. Nul.|Weak. Weak. Weak.|Malo. Malo. Malo.|Fraco. Fraco. Fraco.
Même pas transpiré.|Didn’t even sweat.|Ni he sudado.|Nem suei.
Suivant.|Next.|Siguiente.|Próximo.
COIN !|QUACK!|¡CUAC!|QUÁ!
Coin coin…|Quack quack…|Cuac cuac…|Quá quá…
Hmmm…|Hmmm…|Hmmm…|Hmmm…
Hmmmm…|Hmmmm…|Hmmmm…|Hmmmm…
HAAAAAAA !|HAAAAAAA!|¡HAAAAAAA!|HAAAAAAA!
Tadaa.|Ta-da.|Tachán.|Tchã-rã.
Regarde bien|Watch closely|Mira bien|Olha bem
SHOWTIME !|SHOWTIME!|¡SHOWTIME!|SHOWTIME!
Aaah…|Aaah…|Aaah…|Aaah…
Aaah !|Aaah!|¡Aaah!|Aaah!
Prêt.|Ready.|Listo.|Pronto.
BONNE ANNÉE !|HAPPY NEW YEAR!|¡FELIZ AÑO!|FELIZ ANO NOVO!
Joyeuses Pâques !|Happy Easter!|¡Felices Pascuas!|Feliz Páscoa!
Jingle bells !|Jingle bells!|¡Jingle bells!|Jingle bells!
B-boy !|B-boy!|¡B-boy!|B-boy!
Ouaaah…|Yaaawn…|Uaaah…|Uaaah…
Areuh !|Goo goo!|¡Agú!|Gugu!
Bye maman !|Bye mommy!|¡Adiós, mami!|Tchau, mamãe!
Sois sage, mon bébé !|Be good, baby!|¡Pórtate bien, bebé!|Comporte-se, bebê!
Garde à vous !|Attention!|¡Firmes!|Sentido!
Sergent !|Sergeant!|¡Sargento!|Sargento!
Rétractation !|Fall back!|¡Retirada!|Recuar!
Au sol.|Get down.|Al suelo.|No chão.
Le spectacle…|The show…|El espectáculo…|O espetáculo…
Même pas peur.|Not even scared.|Ni miedo.|Nem medo.
Euh…|Uh…|Eh…|Hã…
Heuuu… quelqu’un ?|Uhhh… anyone?|Ehhh… ¿alguien?|Hããã… alguém?
Je contrôle plus rien !|I’ve lost control!|¡No controlo nada!|Perdi o controle!
Oups…|Oops…|Uy…|Ops…
Même pas touché !|Didn’t touch me!|¡Ni me tocó!|Nem encostou!
Grrraaah…|Grrraaah…|Grrraaah…|Grrraaah…
HA HA HA !|HA HA HA!|¡JA JA JA!|HA HA HA!
HA HA HA HA !|HA HA HA HA!|¡JA JA JA JA!|HA HA HA HA!
La mort a sonné.|Death has tolled.|La muerte ha llamado.|A morte chegou.
Mecca-2099 Obsidienne|Mecca-2099 Obsidian|Mecca-2099 Obsidiana|Mecca-2099 Obsidiana
Mecca-2099 Éclipse|Mecca-2099 Eclipse|Mecca-2099 Eclipse|Mecca-2099 Eclipse
Mecca-2099 Hémorragique|Mecca-2099 Hemorrhagic|Mecca-2099 Hemorrágico|Mecca-2099 Hemorrágico
Noir comme un soleil éteint, une galaxie d’or tourne autour de l’éclipse de sa poitrine. Poings-fusées, gant droit bouclier. Il se porte seul.|Black as a dead sun, a golden galaxy spins around the eclipse in its chest. Rocket fists, right glove turns into a shield. Worn on its own.|Negro como un sol apagado, una galaxia dorada gira alrededor del eclipse de su pecho. Puños cohete, guante derecho escudo. Se lleva solo.|Preto como um sol apagado, uma galáxia dourada gira em volta do eclipse no peito. Punhos-foguete, luva direita escudo. Usa-se sozinho.
Le robot de 2099 noyé de violet : une lueur va et vient sous ses étoiles. Poings-fusées, gant droit bouclier. Il se porte seul.|The robot from 2099 drowned in violet: a glow comes and goes beneath its stars. Rocket fists, right glove turns into a shield. Worn on its own.|El robot de 2099 bañado en violeta: un resplandor va y viene bajo sus estrellas. Puños cohete, guante derecho escudo. Se lleva solo.|O robô de 2099 banhado em violeta: um brilho vai e vem sob as estrelas. Punhos-foguete, luva direita escudo. Usa-se sozinho.
Carrosserie noire, une galaxie rouge tourne dedans et bat comme un cœur. Poings-fusées, gant droit bouclier. Il se porte seul.|Black armor, a red galaxy spins inside it and beats like a heart. Rocket fists, right glove turns into a shield. Worn on its own.|Carrocería negra, una galaxia roja gira dentro y late como un corazón. Puños cohete, guante derecho escudo. Se lleva solo.|Carroceria preta, uma galáxia vermelha gira por dentro e bate como um coração. Punhos-foguete, luva direita escudo. Usa-se sozinho.
Le robot de 2099, noyé de violet. Poings-fusées, bouclier. Il se porte seul.|The robot from 2099, drowned in violet. Rocket fists, shield. Worn on its own.|El robot de 2099, bañado en violeta. Puños cohete, escudo. Se lleva solo.|O robô de 2099, banhado em violeta. Punhos-foguete, escudo. Usa-se sozinho.
Le robot de 2099, noir et or. Poings-fusées, bouclier. Il se porte seul.|The robot from 2099, black and gold. Rocket fists, shield. Worn on its own.|El robot de 2099, negro y dorado. Puños cohete, escudo. Se lleva solo.|O robô de 2099, preto e dourado. Punhos-foguete, escudo. Usa-se sozinho.
Le robot de 2099, noir et galaxie rouge. Poings-fusées, bouclier. Il se porte seul.|The robot from 2099, black with a red galaxy. Rocket fists, shield. Worn on its own.|El robot de 2099, negro con galaxia roja. Puños cohete, escudo. Se lleva solo.|O robô de 2099, preto com galáxia vermelha. Punhos-foguete, escudo. Usa-se sozinho.
Il se porte seul : ton look d’avant est revenu|Worn on its own: your previous look is back|Se lleva solo: tu look anterior ha vuelto|Usa-se sozinho: seu look anterior voltou
`
  .trim()
  .split("\n")) {
  const [french, en, es, pt] = part.split("|");
  TRANSLATIONS[french] = { en, es, pt };
}

/* textes dessinés sur le ring : traduits au moment du tracé (rien ne change en français) */
{
  const prototype = CanvasRenderingContext2D.prototype;
  const known = new Map();
  const t = (s) => {
    if (lang === "fr" || typeof s !== "string" || s.length < 2) return s;
    let n = known.get(s);
    if (n === undefined) {
      if (known.size > 1500) {
        known.clear();
      }
      n = SWB.catalog.translate(s);
      known.set(s, n);
    }
    return n;
  };
  if (save.settings.lang && save.settings.lang !== "fr")
    for (const s of ["fillText", "strokeText", "measureText"]) {
      const n = prototype[s];
      prototype[s] = function (a, ...l) {
        return n.call(this, t(a), ...l);
      };
    }
}

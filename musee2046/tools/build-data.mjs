// Generates ../data/eras.json and ../data/events.json from compact tuples.
// Run: node tools/build-data.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')

const eras = [
  { id: '2006', appName: 'Facelook', yearRange: '2006', isFuture: false },
  { id: '2016', appName: 'Instapound', yearRange: '2016', isFuture: false },
  { id: '2026', appName: 'Z (ex-Twitteur)', yearRange: '2026', isFuture: true },
  { id: '2036', appName: 'HoloFeed', yearRange: '2036', isFuture: true },
  { id: '2046', appName: 'MindShare', yearRange: '2046', isFuture: true },
]

const A = (n, h, e) => ({ name: n, handle: h, avatarEmoji: e })
const authors = {
  '2006': [A('Julien', 'julien_xx', '😎'), A('Kévin', 'kevin92', '🤘'), A('Sarah', 'sarah_x3', '💖'), A('Mathieu', 'matdu78', '🎧'), A('Lola', 'lolita_06', '🌸'), A('Thomas', 'tomtom_56', '⚽')],
  '2016': [A('Chloé', 'chloe.vibes', '🌴'), A('Maxime', 'max_wanderlust', '📷'), A('Inès', 'ines.dailyy', '🦄'), A('Lucas', 'lucas.fit', '🏄'), A('Emma', 'emma_in_wonder', '🌈'), A('Hugo', 'hugo.shots', '🎸')],
  '2026': [A('Camille Dubois', 'camille_d', '🧑‍🎤'), A('Le Veilleur Tech', 'veilleur_tech', '🤖'), A('Nadia', 'nadia_en_vrai', '☕'), A('Yanis', 'yanis_thread', '🧵'), A('Léa Marin', 'lea_marin', '🌊'), A('Marc le Sage', 'marc_lesage', '🦉')],
  '2036': [A('Zoé-7', 'zoe_seven', '🪐'), A('Kaïro', 'kairo_holo', '🔮'), A('Maëlys', 'maelys.neuro', '🧬'), A('Orion', 'orion_lumi', '🚀'), A('Sola', 'sola_synchro', '🌞'), A('Nym', 'nym_zenmax', '🦋')],
  '2046': [A('Aurèle', 'aurele', '🕊️'), A('Mireille', 'mireille', '🌾'), A('Soren', 'soren', '🍃'), A('Éloïse', 'eloise', '🌙'), A('Tobie', 'tobie', '🐚'), A('Ysée', 'ysee', '🪻')],
}
const grads = [
  'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#84fab0,#8fd3f4)', 'linear-gradient(135deg,#a18cd1,#fbc2eb)',
  'linear-gradient(135deg,#667eea,#764ba2)', 'linear-gradient(135deg,#fa709a,#fee140)', 'linear-gradient(135deg,#30cfd0,#330867)',
  'linear-gradient(135deg,#ff9a9e,#fecfef)', 'linear-gradient(135deg,#43e97b,#38f9d7)',
]
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const LIKES = { '2006': [3, 40], '2016': [120, 4000], '2026': [200, 9000], '2036': [800, 30000], '2046': [20, 400] }

// post tuple: [authorIdx, clueLevel, content, "emoji|alt" | null, timeLabel]
function buildPosts(eraId, evId, tuples) {
  return tuples.map(([ai, clue, content, media, time], i) => {
    const h = hash(content)
    const [lo, hi] = LIKES[eraId]
    const m = media ? media.split('|') : null
    return {
      id: `${evId}-p${i + 1}`,
      type: m ? 'photo' : 'text',
      author: authors[eraId][ai],
      content,
      ...(m ? { media: { emoji: m[0], gradient: grads[h % grads.length], alt: m[1] } } : {}),
      likes: lo + (h % (hi - lo)),
      comments: 1 + (h % 40),
      timeLabel: time,
      clueLevel: clue,
    }
  })
}

const E = (eraId, slug, year, answer, decoys, posts, exhibit) => {
  const id = `${eraId}-${slug}`
  return { id, eraId, year, answer, decoys, posts: buildPosts(eraId, id, posts), exhibit: { title: exhibit[0], year, room: exhibit[1], description: exhibit[2], descriptionFacile: exhibit[3], impact: exhibit[4] } }
}
const COS = 'Salle du Cosmos', MAC = 'Salle des Machines', VIV = 'Salle du Vivant'

const events = [
  // ---------- 2006 : Facelook (le contenu commence par un verbe : "Julien est trop content...")
  E('2006', 'higgs', 2012, 'La découverte du boson de Higgs',
    ['La détection des ondes gravitationnelles', 'Le démarrage du grand collisionneur LHC', "La découverte d'une exoplanète habitable"],
    [
      [0, 1, "se demande pourquoi son prof de physique parle d'une « particule qui donne la masse à tout ». kikoo les atomes lol", null, 'il y a 3 heures'],
      [3, 1, "a regardé un docu sur des physiciens qui font se rentrer dedans des trucs à la vitesse de la lumière. MDR trop bien", null, 'hier à 22:41'],
      [4, 2, "est devant le JT : des chercheurs annoncent une « trace » attendue depuis 40 ans, depuis un tunnel de 27 km à Genève !!", null, 'hier à 19:05'],
      [1, 2, "dit que son oncle physicien n'a pas dormi de la nuit, grosse annonce au CERN (il a pas voulu dire laquelle) lol", null, 'il y a 2 heures'],
      [2, 3, "a vu Peter Higgs pleurer à la télé !!! Le fameux boson a été trouvé, 48 ans après sa théorie ❤", null, 'il y a 1 heure'],
      [5, 3, "est trop fier de la science : le LHC a confirmé la particule de Higgs, le « boson de Dieu » MDR", null, 'il y a 20 minutes'],
    ],
    ['Le boson de Higgs découvert', COS, "Le 4 juillet 2012, le CERN annonce l'observation d'une particule compatible avec le boson de Higgs, dernière pièce manquante du Modèle standard de la physique des particules. Elle explique comment les particules acquièrent leur masse.", "Des physiciens ont trouvé une toute petite particule que l'on cherchait depuis 40 ans. Grâce à elle, on comprend pourquoi les choses ont un poids.", "Une preuve que l'on peut prédire l'invisible avec des idées, puis le vérifier avec la plus grande machine jamais construite."]),
  E('2006', 'curiosity', 2012, 'Curiosity se pose sur Mars',
    ["L'eau confirmée sur la Lune par la sonde LCROSS", 'Le premier rover chinois sur la Lune', 'Le lancement du télescope Kepler'],
    [
      [1, 1, "kikoo, mon frère suit un truc de la NASA : « 7 minutes de terreur » apparemment lol, il a pas dormi", null, 'il y a 5 heures'],
      [4, 1, "a un voisin qui regarde le ciel avec des jumelles en criant « il est en route ! » MDR", null, 'hier à 23:10'],
      [3, 2, "a veillé toute la nuit pour un atterrissage avec une grue volante suspendue à un parachute, trop chelou MDR", null, 'il y a 3 heures'],
      [0, 2, "dit que le robot à six roues fait la taille d'une voiture. 2,5 milliards de dollars !! la classe", null, 'il y a 2 heures'],
      [2, 3, "est trop contente : Curiosity a posé ses six roues sur Mars !!! Il vient d'envoyer ses premières photos 🔴", '🔴|Paysage rouge de Mars', 'il y a 45 minutes'],
      [5, 3, "regarde les images du rover Curiosity sur la planète Mars, on dirait un désert d'Arizona MDR", '🤖|Rover à six roues sur sol rouge', 'il y a 10 minutes'],
    ],
    ['Curiosity foule le sol de Mars', COS, "Le 6 août 2012, le rover Curiosity de la NASA se pose dans le cratère Gale grâce à une manœuvre inédite de « grue volante ». Il y prouve que Mars a un jour abrité des conditions favorables à la vie.", "Un robot de la taille d'une voiture a atterri sur Mars. Il a trouvé que cette planète avait de l'eau il y a très longtemps.", "Il ouvre la voie aux futures missions habitées et nourrit notre rêve de devenir une espèce multi-planétaire."]),
  E('2006', 'philae', 2014, 'Philae se pose sur une comète',
    ["L'atterrissage de la sonde Huygens sur Titan", "L'arrivée de New Horizons près de Pluton", 'Le retour sur Terre de la sonde Stardust'],
    [
      [4, 1, "a vu une photo d'un truc qui ressemble à un canard en caoutchouc... c'est pas un jouet MDR", null, 'il y a 4 heures'],
      [1, 1, "kikoo, dix ans de voyage pour un seul rendez-vous, c'est long non ?", null, 'hier à 14:12'],
      [0, 2, "pense à un petit robot qui a rebondi 2 fois avant de s'arrêter dans l'ombre... le pauvre ❤", null, 'il y a 3 heures'],
      [3, 2, "regarde le live de l'ESA, tout le monde pleure dans la salle de contrôle de Darmstadt !!", null, 'il y a 2 heures'],
      [2, 3, "est trop émue : Philae s'est posé sur la comète Tchouri !!! 🌠", '🌠|Comète en forme de canard', 'il y a 30 minutes'],
      [5, 3, "dit que Rosetta a largué Philae sur la comète 67P, une première mondiale pour l'humanité ! MDR 🚀", "🛰️|Sonde spatiale près d'une comète", 'il y a 5 minutes'],
    ],
    ['Philae sur la comète Tchouri', COS, "Le 12 novembre 2014, l'atterrisseur Philae de la mission Rosetta de l'ESA se pose sur la comète 67P/Tchouri-Gerassimenko, après un voyage de dix ans. C'est la première fois qu'un engin se pose sur un tel objet.", "Un petit robot est descendu sur une comète, un gros caillou de glace qui voyage dans l'espace. C'était une première.", "Les comètes gardent la mémoire du début du système solaire : Philae nous aide à comprendre d'où vient l'eau de la Terre."]),

  // ---------- 2016 : Instapound
  E('2016', 'alphago', 2016, "AlphaGo bat le champion du monde de go",
    ['Watson gagne à Jeopardy!', 'Une IA bat des pros de poker', 'Une IA bat des champions de StarCraft'],
    [
      [0, 1, "Mon cousin dit qu'une machine a battu un champion à un jeu vieux de 2500 ans 😳 #wtf #tech", '🖥️|Ordinateur devant un plateau de jeu', '3 h'],
      [3, 1, "Partie avec des pierres noires et blanches. Je comprends rien 😂 #chill #sunday", '⚫|Pierres noires et blanches sur un plateau', '5 h'],
      [1, 2, "Séoul en direct. Match suivi par 200 millions de spectateurs ! #séoul #live", '🇰🇷|Salle de compétition à Séoul', '2 h'],
      [2, 2, "Le champion Lee Sedol a l'air stressé face à... un ordinateur de Google 😮 #IA #deepmind", '🧠|Cerveau stylisé en circuits', '1 h'],
      [4, 3, "4-1 pour l'IA ! AlphaGo a battu Lee Sedol au jeu de go !!! #AlphaGo #historique", '🏆|Trophée doré', '40 min'],
      [5, 3, "Le coup 37, personne n'avait jamais vu ça. AlphaGo est un génie 🤯 #DeepMind #go", '🤖|Robot concentré sur un plateau', '10 min'],
    ],
    ["AlphaGo bat Lee Sedol", MAC, "En mars 2016, le programme AlphaGo de DeepMind bat le champion Lee Sedol par 4 victoires à 1 au jeu de go, réputé hors de portée des machines. Le fameux « coup 37 » surprend tous les experts.", "Un programme d'ordinateur a battu un grand champion du jeu de go. On pensait que c'était impossible, car ce jeu est très, très compliqué.", "L'IA devient créative : elle ne copie plus les humains, elle invente des stratégies que personne n'avait imaginées."]),
  E('2016', 'trounoir', 2019, "La première image d'un trou noir",
    ['La détection des ondes gravitationnelles', 'Le premier atterrissage sur la face cachée de la Lune', 'La découverte des sept planètes de TRAPPIST-1'],
    [
      [0, 1, "Un donut bien orange, avec un trou au milieu. Miam ! #foodporn #sunday 🍩", '🍩|Anneau orange sur fond noir', '4 h'],
      [3, 1, "Des disques durs envoyés par avion : 5 pétaoctets de données ?! 😳 #bigdata", '💾|Pile de disques durs', '6 h'],
      [1, 2, "8 télescopes aux 4 coins du monde, synchronisés comme un seul gros œil 👀 #science", '🌐|Globe terrestre et télescopes', '3 h'],
      [2, 2, "La galaxie M87, à 55 millions d'années-lumière. Vertigineux 😵 #espace", '🌌|Galaxie spirale', '2 h'],
      [4, 3, "ENFIN ! La toute première photo d'un trou noir 🕳️🧡 #EHT #blackhole", "🕳️|Anneau lumineux autour d'un trou noir", '50 min'],
      [5, 3, "Merci à toute l'équipe de l'Event Horizon Telescope ! Un monstre cosmique pris en photo #trounoir", '📸|Appareil photo cosmique', '15 min'],
    ],
    ["Le premier portrait d'un trou noir", COS, "Le 10 avril 2019, la collaboration Event Horizon Telescope dévoile l'image du trou noir supermassif au centre de la galaxie M87. Huit radiotélescopes ont été synchronisés pour former un instrument grand comme la Terre.", "Des scientifiques ont pris la première photo d'un trou noir. On y voit un anneau de lumière autour d'un cercle tout noir.", "Elle confirme les théories d'Einstein et montre que la coopération mondiale peut photographier l'invisible."]),
  E('2016', 'webb', 2022, 'Les premières images du télescope James Webb',
    ["Le lancement du télescope Hubble", 'La mission DART qui dévie un astéroïde', "Le premier vol d'hélicoptère sur Mars"],
    [
      [0, 1, "18 miroirs hexagonaux dorés comme un nid d'abeilles, c'est beau #design #or ✨", '🪞|Miroirs hexagonaux dorés', '4 h'],
      [3, 1, "Lancé le jour de Noël, 1,5 million de km de voyage 🎄 #noël #voyage", '🚀|Fusée au décollage', '8 h'],
      [1, 2, "Il doit rester à -230 °C, avec un parasol grand comme un court de tennis #science 🥶", '❄️|Flocon de neige géant', '3 h'],
      [4, 2, "Un petit bout de ciel, minuscule comme un grain de sable au bout du bras, rempli de galaxies 😍", '🌌|Champ de galaxies', '2 h'],
      [2, 3, "Les premières images du télescope James Webb sont là !!! #JWST #espace", '🔭|Télescope pointé vers les étoiles', '45 min'],
      [5, 3, "SMACS 0723, la plus profonde image de l'univers jamais prise 🤯 #JamesWebb", '✨|Galaxies lointaines scintillantes', '10 min'],
    ],
    ['James Webb ouvre les yeux', COS, "Le 12 juillet 2022, la NASA, l'ESA et la CSA publient les premières images du télescope spatial James Webb. Observant l'infrarouge, il révèle des galaxies vieilles de plus de 13 milliards d'années.", "Un énorme télescope dans l'espace a envoyé ses premières photos. On y voit des galaxies très, très lointaines.", "Nous regardons presque jusqu'au début de l'univers, et chaque image redessine nos livres d'astronomie."]),

  // ---------- 2026 : Z
  E('2026', 'earbuds', 2028, 'Les écouteurs de traduction universelle',
    ['Les lunettes à réalité augmentée grand public', 'Le premier taxi volant commercial', "L'écran de smartphone enroulable"],
    [
      [3, 1, "Thread 🧵 mon voyage au Japon s'est fini en fou rire avec un vendeur de ramen. On s'est TOUT dit. Je ne parle pas un mot de japonais.", null, '3h'],
      [5, 1, "Pourquoi mon grand-père dit que dans 10 ans les cours d'anglais « ça servira plus à rien » ? 😭", null, '5h'],
      [2, 2, "Les écoles de langues en PLS depuis la sortie des petites oreillettes à 99 €. Franchement, ça se comprend", null, '2h'],
      [1, 2, "Un interprète de l'ONU : « On est contents, on va pouvoir s'occuper des poèmes. » 🥲 ratio si t'as pas d'oreillettes", null, '1h'],
      [0, 3, "Les oreillettes de traduction universelle sont officiellement en vente ! 40 langues en temps réel, 0,2 s de latence.", '🎧|Écouteurs sans fil', '40min'],
      [4, 3, "J'ai testé les écouteurs traducteurs universels : j'ai parlé avec ma grand-mère kabyle... en direct. Je pleure 🥹", '🥹|Visage ému', '12min'],
    ],
    ['Les écouteurs universels', MAC, "En 2028, les premiers écouteurs de traduction simultanée capables de gérer quarante langues avec une latence quasi nulle arrivent sur le marché grand public. Ils préservent même la voix et l'intonation de l'interlocuteur.", "Des petits écouteurs traduisent ce que dit une personne, en direct, dans ta langue. Tu peux parler avec presque tout le monde.", "La barrière de la langue s'efface : voyages, amitiés et commerce changent d'échelle."]),
  E('2026', 'algues', 2031, 'Des algues mangeuses de plastique nettoient les océans',
    ['La première ville zéro déchet', 'Des drones qui nettoient le vortex du Pacifique', 'Des bactéries qui dépolluent les sols pétroliers'],
    [
      [4, 1, "Thread 🧵 des plongeurs à Marseille ont trouvé une eau plus limpide que jamais. Vous le croyez ?", null, '4h'],
      [5, 1, "Mon voisin pêcheur dit que ses filets reviennent presque sans bouteilles. Étrange.", null, '7h'],
      [2, 2, "Des chercheurs ont modifié une micro-algue : elle mange le truc dont on a tous marre dans l'océan 🌊", '🔬|Boîte de Petri verte', '3h'],
      [1, 2, "Le grand vortex de déchets du Pacifique rétrécit de 20 % cette année. Info sourcée, on est tous bluffés", null, '2h'],
      [0, 3, "Algue mangeuse de plastique : premier bilan, les océans comptent 40 % de microplastiques en moins.", '🌿|Algue verte lumineuse', '1h'],
      [3, 3, "Je suis fan de cette algue qui digère le plastique et le transforme en biomasse inoffensive. Merci la science 🌿", '🌊|Vague turquoise', '15min'],
    ],
    ['Les algues qui mangent le plastique', VIV, "En 2031, une micro-algue marine modifiée pour digérer le PET est déployée à grande échelle. En trois ans, les concentrations de microplastiques dans les océans chutent de 40 %.", "Une petite algue spéciale mange le plastique qui flotte dans la mer. Les océans redeviennent plus propres.", "L'humanité répare ce qu'elle avait abîmé, avec le vivant comme allié plutôt que comme victime."]),
  E('2026', 'fusion', 2034, 'La première centrale à fusion commerciale',
    ['La première centrale solaire spatiale', 'Les batteries à état solide dans un foyer sur deux', 'Le plus grand parc éolien flottant'],
    [
      [2, 1, "Facture d'électricité de février : -40 %. Je vérifie 3 fois, c'est pas une erreur 😂", null, '3h'],
      [3, 1, "Thread 🧵 les soleils en bouteille, c'est pas que de la sci-fi. On en parle ?", null, '6h'],
      [5, 2, "100 millions de degrés dans un anneau et personne ne s'est brûlé. Merci les aimants supraconducteurs.", null, '2h'],
      [1, 2, "Ce soir : inauguration de la centrale qui fonctionne comme les étoiles. Rien à voir avec le nucléaire classique ✨", '⚡|Éclair lumineux', '1h'],
      [4, 3, "La première centrale à fusion commerciale injecte ses premiers mégawatts sur le réseau !!", '☀️|Soleil artificiel', '35min'],
      [0, 3, "Fusion nucléaire : 500 000 foyers alimentés, zéro déchet à vie longue. On y est 🔥", '🔥|Flamme énergique', '8min'],
    ],
    ['La première centrale à fusion', MAC, "En 2034, la première centrale à fusion nucléaire commerciale est raccordée au réseau électrique. Elle reproduit la réaction qui alimente le Soleil, sans émissions de CO₂ ni déchets à vie longue.", "Une centrale électrique utilise la même énergie que le Soleil. Elle donne beaucoup d'électricité sans polluer.", "Une énergie propre et presque illimitée change l'économie, les transports et le climat."]),

  // ---------- 2036 : HoloFeed
  E('2036', 'lune', 2038, 'Un village lunaire permanent',
    ['Le premier hôtel orbital ouvert au public', "Le premier câble d'ascenseur spatial", 'Le premier vol habité autour de Mars'],
    [
      [2, 1, "Première fois que ma grand-mère fait du sport... et elle a sauté 6 mètres. Poids plume 🪶 trop lumi", null, '3 h'],
      [3, 1, "Mon cousin a changé d'adresse : son code postal est un peu... loin ✨ zen-max", null, '5 h'],
      [4, 2, "Vue depuis la fenêtre du salon : la Terre en bleu, grosse comme une orange. Neuro-vibe à fond 🌍", '🌍|La Terre vue depuis une fenêtre', '2 h'],
      [1, 2, "Les premiers habitants ont planté une serre sous dôme dans de la poussière grise. Oufre !", '🌱|Serre sous dôme', '1 h'],
      [0, 3, "Le village lunaire permanent est ouvert : 120 habitants et première rentrée des classes !!", '🏘️|Village sous dôme', '40 min'],
      [5, 3, "Je vis à Selene Base, premier village permanent de la Lune. Gravité 1/6, un rêve 🌙", '🌙|Lune et dôme', '9 min'],
    ],
    ['Selene Base, village lunaire', COS, "En 2038, Selene Base accueille ses 120 premiers habitants permanents au pôle sud lunaire. Eau extraite de la glace, serres sous dôme et école : l'humanité a désormais une seconde adresse.", "Des gens habitent maintenant sur la Lune dans un vrai village, avec une école et des plantes.", "Vivre ailleurs que sur Terre devient normal : un pas vers les étoiles et une assurance pour notre espèce."]),
  E('2036', 'palu', 2040, "L'éradication du paludisme",
    ['Le vaccin universel contre la grippe', "L'éradication de la polio dans le monde", 'Un traitement qui répare les neurones abîmés'],
    [
      [3, 1, "Mon oncle vient de rentrer de safari et n'a même plus eu besoin de son sac de comprimés. Trop zen-max", null, '4 h'],
      [4, 1, "Plus personne ne s'en va avec une moustiquaire à l'aéroport. Fin d'une époque ? 🦟", '🦟|Moustique sur fond holographique', '6 h'],
      [2, 2, "Les moustiques génétiquement « doux » ont fait chuter la population de 99 %, les bio-ingés pleurent de joie", '🧬|Hélice ADN', '2 h'],
      [1, 2, "Une docteure de Lagos : « Je n'ai pas vu un seul cas de fièvre des marais depuis 3 ans » 💙", null, '1 h'],
      [0, 3, "L'OMS déclare l'éradication du paludisme : plus un seul cas dans le monde !!", '🎉|Confettis holographiques', '30 min'],
      [5, 3, "Fin du paludisme, annoncée en direct holo : le plus vieux fléau de l'humanité est vaincu 🎉", '💙|Cœur bleu', '6 min'],
    ],
    ['Adieu au paludisme', VIV, "En 2040, l'OMS certifie l'éradication mondiale du paludisme, maladie qui a tué des centaines de millions de personnes. Moustiques génétiquement modifiés, vaccins et dépistage ont eu raison du parasite.", "Une maladie transmise par les moustiques a complètement disparu. Plus personne ne l'attrape dans le monde.", "Des millions d'enfants sauvés chaque année : la preuve qu'un fléau millénaire peut être vaincu."]),
  E('2036', 'desert', 2043, 'Le reverdissement du désert',
    ['La restauration complète des récifs coralliens', "Les villes flottantes autonomes en eau", 'La résurrection du lac Tchad'],
    [
      [2, 1, "Le vent d'aujourd'hui sentait la pluie... chez nous, c'est trop oufre 🌧️", null, '5 h'],
      [4, 1, "Mes parents disaient que ma région n'avait que du sable. Mon holo-album prouve le contraire 🌴", '🌴|Palmier dans le sable', '8 h'],
      [3, 2, "Des drones-semeurs : 10 000 arbres plantés par jour, la grande muraille verte prend forme ✨", '🚁|Drone survolant des dunes', '3 h'],
      [1, 2, "On a vu un renard des sables sous un acacia où il n'y avait rien l'an dernier. Neuro-vibe", '🦊|Renard des sables', '2 h'],
      [0, 3, "Le Sahara reverdit : le programme de reforestation du désert a planté 1 milliard d'arbres !!", '🌳|Forêt dans le désert', '50 min'],
      [5, 3, "Reboisement du désert : 12 % du Sahara est devenu forêt vivante 🌳 zen-max", '🏜️|Désert reverdi', '12 min'],
    ],
    ['Le désert qui reverdit', VIV, "En 2043, un milliard d'arbres plantés par des essaims de drones et de la microbiologie des sols ont transformé 12 % du Sahara en forêt. Les pluies sont revenues et la faune avec elles.", "Des drones ont planté des milliards d'arbres dans le désert. Il est devenu en partie une forêt.", "Un désert devient une forêt : on peut réparer la Terre à grande échelle."]),

  // ---------- 2046 : MindShare
  E('2046', 'mars', 2046, 'La première récolte dans une serre sur Mars',
    ['Le premier vol retour Mars-Terre habité', 'La première ville souterraine sur Mars', "La découverte d'un lac d'eau liquide sur Mars"],
    [
      [0, 1, "Je me souviens d'une odeur de terre mouillée... là où il n'y avait pas de terre. Quelqu'un d'autre l'a sentie ?", null, "souvenir d'hier"],
      [3, 1, "Un souvenir de ma tante : une table dressée, un goût sucré, un rouge inattendu.", null, 'souvenir de ce matin'],
      [1, 2, "Souvenir partagé : des mains gantées, une toute petite tomate, la poussière rouge au-dehors", '🍅|Petite tomate rouge', "souvenir d'hier"],
      [2, 2, "Ce jour-là tout le monde a pleuré devant un petit légume, à 225 millions de km de chez nous", '🥬|Feuille de laitue', 'souvenir de la veille'],
      [4, 3, "La première récolte de la serre martienne : tomates et laitues, goûtées sur Mars !", '🌱|Pousse verte sous dôme', 'souvenir récent'],
      [5, 3, "Je me souviens du premier repas cultivé sur Mars. Un vrai goût de maison 🍅", '🔴|Planète rouge', 'souvenir très récent'],
    ],
    ['La serre martienne donne ses fruits', COS, "En 2046, les premières tomates et laitues sont récoltées dans une serre pressurisée sur Mars, cultivées dans un sol martien enrichi. L'équipage les goûte en direct devant la Terre entière.", "Sur Mars, des astronautes ont fait pousser des légumes et les ont mangés. C'était une première.", "Manger sur place, c'est pouvoir rester : Mars devient un lieu où l'on peut vivre."]),
  E('2046', 'climat', 2046, 'La stabilisation du climat de la Terre',
    ['La reconstitution de la banquise arctique', 'La fin des énergies fossiles dans le monde', 'Le premier été sans événement météo extrême'],
    [
      [0, 1, "Souvenir : un thermomètre qui ne bouge plus depuis cinq ans. Étrangement reposant.", null, "souvenir d'hier"],
      [3, 1, "J'ai ressenti la même saison trois fois de suite, comme un balancier qui se calme", null, 'souvenir de ce matin'],
      [1, 2, "Les glaciers ont arrêté de reculer. Mes grands-parents n'y croient pas", '🏔️|Glacier au soleil', "souvenir d'hier"],
      [2, 2, "Mémoire d'un ciel : des étés doux, plus de canicule. Les enfants ne savent plus ce que c'était", '☀️|Soleil doux', 'souvenir de la veille'],
      [4, 3, "Le climat est officiellement stabilisé : CO₂ en baisse, +1,2 °C maintenu. On l'a fait.", '🌍|La Terre en bonne santé', 'souvenir récent'],
      [5, 3, "Souvenir partagé de la cérémonie : la planète a retrouvé son équilibre climatique 🕊️", '🕊️|Colombe', 'souvenir très récent'],
    ],
    ['Un climat retrouvé', VIV, "En 2046, les relevés confirment que la température moyenne mondiale est stabilisée à +1,2 °C et que le CO₂ atmosphérique décroît. Des décennies de coopération et de technologies propres portent leurs fruits.", "Le climat de la Terre ne se réchauffe plus. Les gens du monde entier ont travaillé ensemble pour y arriver.", "La preuve que l'humanité peut corriger sa trajectoire, ensemble et à temps."]),
  E('2046', 'memoire', 2046, "L'interface d'apprentissage par mémoire partagée",
    ['La bibliothèque universelle pensée en ligne', "L'implant de vision artificielle totale", "L'ordinateur quantique domestique"],
    [
      [0, 1, "Souvenir : j'ai appris la guitare le temps d'un café. Mes doigts le savent encore.", null, "souvenir d'hier"],
      [3, 1, "Mon petit-fils a « reçu » le latin pendant la sieste. Pas de cahier !", null, 'souvenir de ce matin'],
      [1, 2, "Un casque léger, une connexion douce, et le savoir d'un autre qui coule en moi", '🎧|Casque léger lumineux', "souvenir d'hier"],
      [2, 2, "Les profs se reconvertissent en « guides de mémoire » : l'école, ça n'est plus pareil", null, 'souvenir de la veille'],
      [4, 3, "L'interface de mémoire partagée est disponible : on transmet un savoir directement d'un esprit à l'autre.", '🧠|Deux esprits reliés', 'souvenir récent'],
      [5, 3, "J'ai appris le japonais en une nuit grâce à l'interface de mémoire partagée de ma voisine", '💭|Bulle de pensée', 'souvenir très récent'],
    ],
    ['La mémoire partagée', MAC, "En 2046, l'interface d'apprentissage par mémoire partagée permet à une personne de transmettre un savoir-faire ou une langue à une autre, de façon consentie, en quelques heures de connexion douce.", "Avec un casque léger, une personne peut donner ce qu'elle sait à une autre. On apprend vite, ensemble.", "Le savoir circule d'esprit en esprit : apprendre devient un acte de partage plutôt qu'un effort solitaire."]),
]

for (const e of events) {
  if (e.posts.length < 6 || e.posts.length > 8 || e.decoys.length !== 3) throw new Error('bad ' + e.id)
}
writeFileSync(join(out, 'eras.json'), JSON.stringify(eras, null, 2))
writeFileSync(join(out, 'events.json'), JSON.stringify(events, null, 2))
console.log(events.length, 'events written')

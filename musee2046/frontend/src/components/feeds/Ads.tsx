interface Ad {
  emoji: string
  title: string
  text: string
  cta: string
}

const ADS: Record<string, { left: Ad[]; right: Ad[] }> = {
  '2006': {
    left: [
      { emoji: '📱', title: 'Nokia 3310', text: "Le téléphone indestructible. Deux semaines sans recharger.", cta: 'Découvrir' },
      { emoji: '💿', title: 'MSN Messenger 8', text: 'Tes amis sont connectés. Wizz garanti.', cta: 'Télécharger' },
      { emoji: '🎮', title: 'Nintendo Wii', text: 'Joue, bouge, ris. En famille.', cta: 'Voir la démo' },
    ],
    right: [
      { emoji: '🎧', title: 'iPod nano', text: '2 000 chansons. Dans ta poche.', cta: 'Acheter' },
      { emoji: '🚗', title: 'Nouvelle Twingo', text: 'Maligne, séduisante, citadine.', cta: 'Essai gratuit' },
      { emoji: '🌐', title: 'ADSL 2+ illimité', text: '29,90 €/mois, modem offert.', cta: "S'abonner" },
      { emoji: '💘', title: 'Skylove', text: 'Rencontres près de chez toi. Chat gratuit.', cta: "S'inscrire" },
    ],
  },
  '2016': {
    left: [
      { emoji: '⌚', title: 'Daniel Wellington', text: 'Élégance minimaliste. -15% avec le code VIBES.', cta: 'Acheter' },
      { emoji: '🎧', title: 'Spotify Premium', text: 'Trois mois pour 0,99 €. Sans pub.', cta: 'Essayer' },
      { emoji: '🚗', title: 'Uber', text: 'Ta course en trois minutes. Code INSTA10.', cta: 'Télécharger' },
    ],
    right: [
      { emoji: '📱', title: 'iPhone 7', text: "C'est courageux. Sans prise jack.", cta: 'Précommander' },
      { emoji: '🏠', title: 'Airbnb', text: 'Des logements uniques, partout.', cta: 'Découvrir' },
      { emoji: '🍵', title: 'FitTea', text: 'Le thé détox de tes influenceuses préférées.', cta: 'Commander' },
      { emoji: '🌀', title: 'Fidget Spinner Pro', text: 'Anti-stress n°1. Livraison 24 h.', cta: "J'en veux un" },
    ],
  },
  '2026': {
    left: [
      { emoji: '🎧', title: 'Traducteur Universel', text: '40 langues, 0,2 s de latence. 99 €.', cta: 'Acheter' },
      { emoji: '🚕', title: 'Volt Taxis', text: '100% électrique. À ta porte en 2 minutes.', cta: 'Commander' },
      { emoji: '🧠', title: 'NeuroBoost', text: 'Calibre ta concentration sur mesure.', cta: 'Tester 7 jours' },
    ],
    right: [
      { emoji: '🌱', title: "Snack'Algue", text: 'La protéine du futur, croquante.', cta: 'Goûter' },
      { emoji: '⚡', title: 'FusionDirect', text: 'Électricité verte, garantie dès 2034.', cta: 'Souscrire' },
      { emoji: '🕶️', title: 'HoloCasque X', text: 'Tes écrans flottent enfin.', cta: 'Précommander' },
      { emoji: '🛰️', title: 'OrbitalNet', text: 'Fibre satellite. 2 Gbit/s partout.', cta: 'Vérifier mon adresse' },
    ],
  },
  '2036': {
    left: [
      { emoji: '🧘', title: 'Zen-Max Retreats', text: 'Détox neuronale au sommet des cimes.', cta: 'Réserver' },
      { emoji: '💾', title: 'Mémoire Nuagique+', text: 'Un Po de souvenirs, sauvegardés pour toujours.', cta: 'Sauvegarder' },
      { emoji: '🌐', title: 'Sphère Familiale', text: 'Partage tes souvenirs en holo direct.', cta: 'Installer' },
    ],
    right: [
      { emoji: '🚀', title: 'Selene Tours', text: 'Week-end lunaire dès 12 000 €. Gravité 1/6 incluse.', cta: 'Réserver' },
      { emoji: '🧬', title: 'Bio-Ingé Santé', text: 'Micelles intelligentes, glycémie zen.', cta: 'Consulter' },
      { emoji: '🛰️', title: 'HoloNet Orbital', text: 'Stream holographique, zéro latence orbitale.', cta: "S'abonner" },
      { emoji: '🏙️', title: 'DômeCity', text: 'Appartements sous dôme, climat maîtrisé.', cta: 'Visiter' },
    ],
  },
  '2046': {
    left: [
      { emoji: '🕊️', title: 'Le Conservatoire', text: 'Nous gardons ce que tu ne veux pas oublier.', cta: 'Confier un souvenir' },
      { emoji: '🌾', title: 'Jardins de Mémoire', text: 'Plante un souvenir, récolte une émotion.', cta: 'Visiter' },
      { emoji: '📖', title: 'Scribe-7', text: 'Transforme tes rêves en récits apaisés.', cta: 'Écouter' },
    ],
    right: [
      { emoji: '🕯️', title: 'Le Veilleur', text: 'Une veille douce sur tes échos les plus fragiles.', cta: 'Se confier' },
      { emoji: '🧠', title: 'Harmonia', text: 'Un esprit apaisé, chaque matin, en douceur.', cta: 'Commencer' },
      { emoji: '🪻', title: "Herboristerie d'Ysée", text: 'Sérénité en infusion, récolte de 2046.', cta: 'Découvrir' },
      { emoji: '🌫️', title: 'Brume Douce', text: 'Parfum de pluie et de terre mouillée.', cta: 'Sentir' },
    ],
  },
}

function AdCard({ ad, eraId }: { ad: Ad; eraId: string }) {
  if (eraId === '2006') {
    return (
      <div className="border border-[#ccc] bg-[#fdf9e3]">
        <div className="bg-[#f90] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white">Publicité</div>
        <div className="p-2 text-[11px] leading-snug text-[#333]" style={{ fontFamily: 'Tahoma, Verdana, sans-serif' }}>
          <p className="text-2xl">{ad.emoji}</p>
          <p className="mt-0.5 font-bold text-[#3b5998] underline">{ad.title}</p>
          <p className="mt-0.5">{ad.text}</p>
          <p className="mt-1 inline-block border border-[#999] bg-gradient-to-b from-white to-[#ddd] px-2 py-0.5 font-bold text-[#222]">
            {ad.cta}
          </p>
        </div>
      </div>
    )
  }

  if (eraId === '2016') {
    return (
      <div className="rounded-sm border border-[#dbdbdb] bg-white p-3 text-sm text-[#262626]">
        <p className="text-[11px] uppercase tracking-wide text-[#8e8e8e]">Sponsorisé</p>
        <p className="mt-1 text-2xl">{ad.emoji}</p>
        <p className="mt-1 font-bold">{ad.title}</p>
        <p className="mt-0.5 leading-snug text-[#555]">{ad.text}</p>
        <p className="mt-1.5 font-semibold text-[#3897f0]">{ad.cta}</p>
      </div>
    )
  }

  if (eraId === '2026') {
    return (
      <div className="rounded-2xl border border-[#2f3336] bg-[#16181c] p-3 text-sm text-[#e7e9ea]">
        <p className="text-[11px] font-bold text-[#1d9bf0]">Promu</p>
        <p className="mt-1 text-2xl">{ad.emoji}</p>
        <p className="mt-1 font-bold">{ad.title}</p>
        <p className="mt-0.5 leading-snug text-[#71767b]">{ad.text}</p>
        <p className="mt-2 inline-block rounded-full bg-[#1d9bf0] px-3 py-1 text-xs font-bold text-white">{ad.cta}</p>
      </div>
    )
  }

  if (eraId === '2036') {
    return (
      <div className="holo-border rounded-2xl p-3 text-sm text-white/90">
        <p className="text-[11px] text-cyan-200/80">✦ holo-pub</p>
        <p className="mt-1 text-2xl drop-shadow-[0_0_10px_rgba(125,249,255,0.6)]">{ad.emoji}</p>
        <p className="mt-1 font-bold">{ad.title}</p>
        <p className="mt-0.5 leading-snug text-white/60">{ad.text}</p>
        <p className="mt-2 inline-block rounded-full bg-fuchsia-400/20 px-3 py-1 text-xs font-bold text-fuchsia-200 ring-1 ring-fuchsia-300/40">
          {ad.cta}
        </p>
      </div>
    )
  }

  return (
    <div
      className="rounded-[1.5rem] bg-[#fffaf0] p-4 text-[#3d3326] shadow-[0_6px_24px_rgba(120,95,50,0.12)]"
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <p className="text-[11px] italic text-[#8a7a62]">offrande choisie pour toi</p>
      <p className="mt-1 text-2xl">{ad.emoji}</p>
      <p className="mt-1 text-lg font-bold">{ad.title}</p>
      <p className="mt-0.5 text-[15px] italic leading-snug text-[#6b5d45]">{ad.text}</p>
      <p className="mt-2 inline-block rounded-full border border-[#d9c9a3] px-3 py-1 text-xs font-bold text-[#8a7a62]">
        {ad.cta}
      </p>
    </div>
  )
}

export function EraAds({ eraId, side }: { eraId: string; side: 'left' | 'right' }) {
  const ads = ADS[eraId]?.[side] ?? []
  return (
    <div className="space-y-4">
      {ads.map((a) => (
        <AdCard key={a.title} ad={a} eraId={eraId} />
      ))}
    </div>
  )
}

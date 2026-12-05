/* ============================================================
   CONTENU DU SITE — c'est le SEUL fichier à modifier au quotidien
   ============================================================ */
const SITE = {
  nom: "Mamouth",
  slogan: "La fanfare des Bois",
  email: "contact@fanfaremamouth.fr",
  facebook: "https://www.facebook.com/FanfareMamouth",
  instagram: "https://www.instagram.com/fanfaremamouth/",

  /* ÉVÉNEMENTS — générés depuis mamouth.ics : lancer  python sync-calendrier.py  */
  evenements: (typeof EVENEMENTS !== 'undefined') ? EVENEMENTS : [],

  /* SONS DES MUSICIENS — déposez les fichiers dans /sons puis déclarez-les ici.
     Tant qu'un musicien n'a pas de fichier, un son de synthèse est joué à la place.
     Exemple :  "tuba": "sons/tuba.mp3"
     Noms : tuba, trompette-1, flute-1, batterie, trompette-2, flute-2,
            saxo-bari, clairon, saxhorn, saxo-alto, trompette-3 */
  sons: {
    // "tuba": "sons/tuba.mp3",
  },

  /* FLUX INSTAGRAM — colle ici l'adresse JSON de ton flux (ex. donnée par Behold).
     Tant qu'elle est vide, la galerie ci-dessous (dossier /photos) est utilisée.
     Si le flux répond, il remplace la galerie ; s'il tombe en panne, la galerie locale reprend. */
  fluxInstagram: "",

  /* PHOTOS — mettez vos images dans le dossier /photos puis ajoutez une ligne.
     cat : un mot pour filtrer (concert, défilé, coulisses...) */
  photos: [
    { src: "photos/01.jpg", titre: "Octobre rose",   cat: "instagram", lien: "https://www.instagram.com/fanfaremamouth/p/DeWclUniB69/" },
    { src: "photos/02.jpg", titre: "Melun fête son Brie", cat: "instagram", lien: "https://www.instagram.com/fanfaremamouth/p/Dd6q5JsCPtO/" },
    { src: "photos/03.jpg", titre: "Août 2026",      cat: "instagram", lien: "https://www.instagram.com/fanfaremamouth/p/Dca8kgdiBR4/" }
  ],

  /* VIDÉOS YouTube — id = la partie après v= dans l'adresse (ex: dQw4w9WgXcQ) */
  videos: [
    { id: "", titre: "Concert d'été — extrait" },
    { id: "", titre: "Défilé du carnaval" },
    { id: "", titre: "Répétition (version bordélique)" }
  ],

  /* LES AMIS — fanfares, assos, lieux qui nous font vibrer */
  amis: [
    { nom: "La Fanfare des Copains", desc: "Nos voisins qui sonnent trop fort.", url: "#", emoji: "🎺" },
    { nom: "Brass Band du Coin",     desc: "Du cuivre, du groove, du pastis.",  url: "#", emoji: "🎷" },
    { nom: "Le Bar de la Gare",       desc: "Notre QG d'après-répète.",         url: "#", emoji: "🍻" },
    { nom: "Association Tape-Tambour",desc: "Percussions et folie douce.",      url: "#", emoji: "🥁" }
  ]
};

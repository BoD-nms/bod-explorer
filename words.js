"use strict";
/* The page in French. English is what is written in the page and the scripts; French is looked up
   here from that English. Names from the map and the game (systems, items, resources, weather)
   stay as they are. Loaded before the other scripts. */
window.BoDWords = (function () {
  var FR = {
    // the menu and the fixed text of the page
    "Home": "Accueil", "Systems": "Systèmes", "Items": "Objets", "Passport": "Passeport", "About": "À propos",
    "Menu": "Menu", "Open the menu": "Ouvrir le menu", "Chat with BIA": "Discuter avec BIA",
    "Made possible by": "Rendu possible par", "· thank you": "· merci",
    "This page needs JavaScript to show the map.": "Cette page a besoin de JavaScript pour afficher la carte.",
    "Worlds mapped by the Brothers of Destruction": "Les mondes cartographiés par les Brothers of Destruction",
    "Browse systems": "Voir les systèmes", "Surprise me": "Surprends-moi",
    "World types": "Types de mondes", "Looking for something?": "Tu cherches quelque chose ?",
    "Newest discoveries": "Dernières découvertes",
    "System, planet or region": "Système, planète ou région", "System, planet or region name": "Nom de système, planète ou région",
    "Galaxy": "Galaxie", "Any galaxy": "Toutes les galaxies", "Biome": "Biome", "Any biome": "Tous les biomes",
    "Feature": "Particularité", "Any feature": "Toutes les particularités",
    "Resource": "Ressource", "Any resource": "Toutes les ressources",
    "Order": "Ordre", "By name": "Par nom", "Newest first": "Plus récents", "Most worlds first": "Plus de mondes",
    "Show more": "Voir plus", "Search an item, for example glass": "Chercher un objet, par exemple glass",
    "Item name": "Nom de l'objet", "Your card": "Ta carte", "Favourites": "Favoris",
    "The star systems, planets and moons mapped by the Brothers of Destruction in No Man's Sky, and the game's items with their recipes.":
      "Les systèmes, planètes et lunes cartographiés par les Brothers of Destruction dans No Man's Sky, et les objets du jeu avec leurs recettes.",
    "Item information comes from game files and is not confirmed in game.":
      "Les informations sur les objets viennent des fichiers du jeu et ne sont pas confirmées en jeu.",
    "It shows the map as it was on": "La carte est celle du",
    "To talk with BIA, our Discord bot, press": "Pour parler avec BIA, notre bot Discord, appuie sur",
    "and join our server.": "et rejoins notre serveur.",
    "Thank you, Haven": "Merci, Haven",
    "BoD Explorer would not exist without": "BoD Explorer n'existerait pas sans",
    ". Every system, planet and moon you see here comes from it.": ". Chaque système, planète et lune que tu vois ici en vient.",
    "Our thanks to": "Merci à", ", who leads Haven and Haven Map, to": ", qui dirige Haven et Haven Map, à",
    "and": "et", ", and to everyone in Haven who helps keep the map alive.": ", et à tous ceux de Haven qui gardent la carte vivante.",
    "Visit Haven Map": "Visiter Haven Map", "Join Haven's Discord": "Rejoindre le Discord de Haven",
    "Community stats": "Statistiques des communautés",
    "The map is stored inside this app, so it works without internet.":
      "La carte est dans l'application : elle fonctionne sans internet.",
    "Your favourites and passport stay on this phone.": "Tes favoris et ton passeport restent sur ce téléphone.",
    "This is the web version: open it in any browser, nothing to install.":
      "Ceci est la version web : elle s'ouvre dans n'importe quel navigateur, rien à installer.",
    "Your favourites and passport stay in this browser. Clearing its data erases them.":
      "Tes favoris et ton passeport restent dans ce navigateur. Effacer ses données les supprime.",

    // systems and planets
    "Copied": "Copié", "Share": "Partager", "★ Saved": "★ Enregistré", "☆ Favourite": "☆ Favori",
    "moon": "lune", "planet": "planète", "system": "système", "Moon": "Lune", "Planet": "Planète", "System": "Système",
    "System: {0}": "Système : {0}", "Resources: {0}": "Ressources : {0}", "Features: {0}": "Particularités : {0}",
    "Portal address": "Adresse de portail", "Portal address of the system": "Adresse de portail du système",
    "No portal address recorded.": "Aucune adresse de portail notée.", "Grade {0}": "Classe {0}", "Matches: {0}": "Trouvé : {0}",
    "Nothing found. Try another name, or set the filters back to Any.": "Rien trouvé. Essaie un autre nom, ou remets les filtres à zéro.",
    "‹ Back": "‹ Retour", "Region": "Région", "Star": "Étoile", "Lifeform": "Espèce", "Economy": "Économie", "Conflict": "Conflit",
    "Discovered by": "Découvert par", "Discovered": "Découvert", "Discovered {0}": "Découvert le {0}",
    "Copy glyphs": "Copier les glyphes", "No planets recorded for this system.": "Aucune planète notée pour ce système.",
    "Type": "Type", "Weather": "Météo", "Sentinels": "Sentinelles", "Fauna": "Faune", "Flora": "Flore", "Size": "Taille",
    "Resources": "Ressources", "Features": "Particularités",
    "Yellow": "Jaune", "Green": "Verte", "Blue": "Bleue", "Red": "Rouge", "Purple": "Violette",
    "Yellow star": "Étoile jaune", "Green star": "Étoile verte", "Blue star": "Étoile bleue", "Red star": "Étoile rouge",
    "Purple star": "Étoile violette",
    "Low": "Faible", "Medium": "Moyen", "High": "Élevé", "Pirate": "Pirate", "Small": "Petite", "Large": "Grande", "Giant": "Géante",
    "Lush": "Luxuriant", "Exotic": "Exotique", "Barren": "Désertique", "Scorched": "Brûlé", "Radioactive": "Radioactif",
    "Frozen": "Gelé", "Toxic": "Toxique", "Dead": "Mort", "Chromatic Red": "Chromatique rouge",
    "Chromatic Green": "Chromatique vert", "Chromatic Blue": "Chromatique bleu", "Volcanic": "Volcanique", "Marsh": "Marécageux",
    "Gas Giant": "Géante gazeuse", "Waterworld": "Monde océan",
    "rings": "anneaux", "ancient bones": "os anciens", "salvageable scrap": "ferraille récupérable", "water": "eau",
    "storm crystals": "cristaux d'orage", "gravitino balls": "boules de gravitino", "infested": "infesté", "dissonant": "dissonant",
    "Has {0}": "Avec : {0}", "Worlds with {0}": "Mondes avec : {0}",

    // items
    "‹ All kinds": "‹ Toutes les sortes", "{0}. Type a name, or pick a kind.": "{0}. Écris un nom, ou choisis une sorte.",
    "Nothing found. Try another name.": "Rien trouvé. Essaie un autre nom.", "{0} units": "{0} unités",
    "Craft it, way {0}": "Fabrication, méthode {0}", "Craft it from": "Se fabrique avec",
    "Or put in a Refiner": "Ou au raffineur", "Used to craft": "Sert à fabriquer", "Shopping list": "Liste de courses",
    "How many": "Combien", "Make list": "Faire la liste", "Choose a number from 1 to 9999.": "Choisis un nombre de 1 à 9999.",
    "Shopping list for {0} × {1}": "Liste de courses pour {0} × {1}", "Gather:": "À ramasser :",
    "Craft along the way, in this order:": "À fabriquer en chemin, dans cet ordre :",
    "{0} has another recipe too; this uses the first.": "{0} a aussi une autre recette ; celle-ci est la première.",
    "From game-file data, not confirmed in game.": "D'après les fichiers du jeu, non confirmé en jeu.",
    "Where to find it in BoD space": "Où le trouver chez BoD", "Find it on our planets": "Le trouver sur nos planètes",

    // the passport
    "Explorer Passport": "Passeport d'explorateur", "✓ Visited {0}": "✓ Visité {0}", "I've been there": "J'y suis allé",
    "New rank: {0}": "Nouveau rang : {0}", "New badge: {0}": "Nouveau badge : {0}", "Stamped in your passport.": "Tamponné dans ton passeport.",
    "I've visited {0} — rank {1}.": "J'ai visité {0} — rang {1}.",
    "Where next?": "Prochaine destination ?", "You have visited every system on the map.": "Tu as visité tous les systèmes de la carte.",
    "a region you know": "une région que tu connais", "Open": "Ouvrir", "Another": "Un autre",
    "{0} of {1} visited": "{0} sur {1} visités", "{0} to reach {1}.": "Encore {0} pour devenir {1}.",
    "Open a system you have been to in game and tap “I've been there”.":
      "Ouvre un système où tu es allé en jeu et touche « J'y suis allé ».",
    "The highest rank. Well travelled!": "Le plus haut rang. Quel voyage !", "Make my card": "Faire ma carte",
    "Badges · {0} of {1}": "Badges · {0} sur {1}", "Regions · {0} of {1}": "Régions · {0} sur {1}",
    "{0} · {1} of {2}": "{0} · {1} sur {2}", "Visited systems · {0}": "Systèmes visités · {0}",
    "Nothing saved yet. Open a system and tap Favourite.": "Rien d'enregistré. Ouvre un système et touche Favori.",
    "No longer on the map": "N'est plus sur la carte", "In {0}": "Dans {0}",
    "New arrival": "Nouvel arrivant", "Scout": "Éclaireur", "Wanderer": "Vagabond", "Pathfinder": "Pisteur",
    "Surveyor": "Arpenteur", "Voyager": "Voyageur", "Cartographer": "Cartographe",
    "Legend of the Brothers": "Légende des Brothers", "Master of Destruction": "Maître de la destruction",
    "First landing": "Premier atterrissage", "Visit your first system": "Visite ton premier système",
    "Home of the Brothers": "Chez les Brothers", "Visit the system of our capital": "Visite le système de notre capitale",
    "Paradise found": "Paradis trouvé", "Visit a system with a paradise planet": "Visite un système avec une planète paradis",
    "Cold feet": "Pieds gelés", "Visit a system with a frozen world": "Visite un système avec un monde gelé",
    "Heat proof": "À l'épreuve du feu", "Visit a system with a scorched or volcanic world": "Visite un système avec un monde brûlé ou volcanique",
    "Night glow": "Lueur dans la nuit", "Visit a system with a radioactive world": "Visite un système avec un monde radioactif",
    "Strange skies": "Ciels étranges", "Visit a system with an exotic world": "Visite un système avec un monde exotique",
    "Bone hunter": "Chasseur d'os", "Visit a system with ancient bones": "Visite un système avec des os anciens",
    "Storm chaser": "Chasseur d'orages", "Visit a system with storm crystals": "Visite un système avec des cristaux d'orage",
    "Region runner": "Coureur de régions", "Visit systems in 5 regions": "Visite des systèmes dans 5 régions",
    "Ten systems": "Dix systèmes", "Visit 10 systems": "Visite 10 systèmes",
    "Half a hundred": "La cinquantaine", "Visit 50 systems": "Visite 50 systèmes",

    // the front page
    "Our capital": "Notre capitale", "in {0}": "dans {0}", "Visit": "Visiter",
    "Your passport: {0} of {1} visited · {2} ›": "Ton passeport : {0} sur {1} visités · {2} ›",
    "Start your Explorer Passport ›": "Commence ton passeport d'explorateur ›",
    "{0} in {1}, and counting.": "{0} en {1}, et ce n'est pas fini.", "{0} across {1}, and counting.": "{0} dans {1}, et ce n'est pas fini.",
    "Planets": "Planètes", "Moons": "Lunes",

    // the card's form
    "NMS username": "Pseudo NMS", "Friend code": "Code ami", "Platform": "Plateforme",
    "Save picture": "Enregistrer l'image", "Share picture": "Partager l'image",
    "Saved to your downloads.": "Enregistrée dans tes téléchargements.",
    "Copy picture": "Copier l'image", "Copied. Paste it in Discord with Ctrl+V.": "Copiée. Colle-la dans Discord avec Ctrl+V.",
    "This browser could not copy the picture. Use Save picture.": "Ce navigateur n'a pas pu copier l'image. Utilise Enregistrer l'image.",
    "This browser could not make the picture. Take a screenshot instead.": "Ce navigateur n'a pas pu créer l'image. Fais une capture d'écran.",
    "Take a screenshot to keep your card.": "Fais une capture d'écran pour garder ta carte.",
    "Made on your device; nothing is sent. Anyone you give the picture to can see your friend code.":
      "Créée sur ton appareil ; rien n'est envoyé. Toute personne à qui tu donnes l'image peut voir ton code ami."
  };
  /* [one, many] */
  var COUNTED = {
    en: { system: ["system", "systems"], planet: ["planet", "planets"], moon: ["moon", "moons"], world: ["world", "worlds"],
          item: ["item", "items"], favourite: ["favourite", "favourites"], galaxy: ["galaxy", "galaxies"],
          "more system": ["more system", "more systems"], "new badge": ["new badge", "new badges"],
          "BoD system": ["BoD system", "BoD systems"] },
    fr: { system: ["système", "systèmes"], planet: ["planète", "planètes"], moon: ["lune", "lunes"], world: ["monde", "mondes"],
          item: ["objet", "objets"], favourite: ["favori", "favoris"], galaxy: ["galaxie", "galaxies"],
          "more system": ["système de plus", "systèmes de plus"], "new badge": ["nouveau badge", "nouveaux badges"],
          "BoD system": ["système BoD", "systèmes BoD"] }
  };

  var chosen = null;
  try { chosen = localStorage.getItem("lang"); } catch (error) { /* not kept */ }
  var lang = chosen === "fr" || chosen === "en" ? chosen : /^fr/i.test(navigator.language || "") ? "fr" : "en";

  function t(text) {
    var out = lang === "fr" && Object.prototype.hasOwnProperty.call(FR, text) ? FR[text] : text;
    var given = arguments;
    return String(out).replace(/\{(\d)\}/g, function (whole, at) { return given[+at + 1]; });
  }

  function number(value) { return value.toLocaleString(lang === "fr" ? "fr-CA" : "en-US"); }

  function count(value, word) { return number(value) + " " + COUNTED[lang][word][value === 1 ? 0 : 1]; }

  /* The text already on the page, swapped for French where there is some. */
  function translate(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) { nodes.push(walker.currentNode); }
    nodes.forEach(function (node) {
      var plain = node.nodeValue.replace(/\s+/g, " ").trim();
      if (!plain || !Object.prototype.hasOwnProperty.call(FR, plain)) { return; }
      var before = /^\s/.test(node.nodeValue) ? " " : "", after = /\s$/.test(node.nodeValue) ? " " : "";
      node.nodeValue = before + FR[plain] + after;
    });
    Array.prototype.forEach.call(root.querySelectorAll("[placeholder], [aria-label]"), function (node) {
      ["placeholder", "aria-label"].forEach(function (name) {
        if (node.hasAttribute(name)) { node.setAttribute(name, t(node.getAttribute(name))); }
      });
    });
  }

  document.documentElement.lang = lang;
  if (lang === "fr") { translate(document.body); }

  Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (node) {
    node.classList.toggle("active", node.dataset.lang === lang);
    node.setAttribute("aria-pressed", node.dataset.lang === lang ? "true" : "false");
    node.addEventListener("click", function () {
      if (node.dataset.lang === lang) { return; }
      try { localStorage.setItem("lang", node.dataset.lang); } catch (error) { return; }
      window.location.reload();               // everything is written again, in the chosen language
    });
  });

  return { lang: lang, t: t, number: number, count: count };
})();

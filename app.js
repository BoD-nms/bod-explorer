"use strict";
/* BoD Explorer. The whole map is in data.js (window.BOD_MAP); nothing is fetched from anywhere.
   Names on the map were typed by people: they are only ever put on the page as text. */
(function () {
  var INVITE = "https://discord.gg/V59mFMezjx";
  var PAGE = 60;
  var HAVEN = { map: "https://havenmap.online", stats: "https://havenmap.online/haven-ui/community-stats",
                discord: "https://discord.gg/9bcuen5NWF" };
  var FEATURES = ["rings", "ancient bones", "salvageable scrap", "water", "storm crystals",
                  "gravitino balls", "infested", "dissonant"];
  var map = window.BOD_MAP || { made: "", systems: [] };
  var phone = window.Phone;          // the app's own bridge; absent in an ordinary browser
  var shown = PAGE;
  var itemsShown = PAGE;
  var category = "";

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  function button(text, action, className) {
    var node = el("button", className || "chip", text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function count(number, word) {
    return number.toLocaleString() + " " + word + (number === 1 ? "" : "s");
  }

  function bodies(system) {
    var all = [];
    (system.bodies || []).forEach(function (body) {
      all.push(body);
      (body.moons || []).forEach(function (moon) { all.push(moon); });
    });
    return all;
  }

  function tally(system) {
    var all = bodies(system);
    var moons = all.filter(function (b) { return b.moon; }).length;
    return { planets: all.length - moons, moons: moons };
  }

  /* ---------- favourites, kept on this phone ---------- */
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem("saved") || "{}") || {}; } catch (error) { saved = {}; }

  function key(system, body) { return system.id + "|" + (body ? body.id : ""); }

  function toggle(system, body) {
    var k = key(system, body);
    if (saved[k]) { delete saved[k]; }
    else { saved[k] = { system: system.id, planet: body ? body.id : "", name: body ? body.name : system.name }; }
    try { localStorage.setItem("saved", JSON.stringify(saved)); } catch (error) { /* not kept */ }
    return !!saved[k];
  }

  function starred(system) {
    return Object.keys(saved).some(function (k) { return k.indexOf(system.id + "|") === 0; });
  }

  /* ---------- copying and sharing ---------- */
  function copy(text, node) {
    if (phone) { phone.copy(text); node.textContent = "Copied"; return; }
    if (!navigator.clipboard) { return; }
    navigator.clipboard.writeText(text).then(function () { node.textContent = "Copied"; }, function () {});
  }

  /* A name typed by someone, made harmless to paste into Discord: no formatting, no pings. */
  function forDiscord(text) {
    return String(text).replace(/([\\*_~`|>\[\]])/g, "\\$1").replace(/@/g, "@\u200b");
  }

  function message(system, body) {
    var where = [system.region, system.galaxy].filter(Boolean).map(forDiscord).join(" · ");
    var lines;
    if (body) {
      var kind = [body.biome, body.weather].filter(Boolean).join(", ");
      lines = ["**" + forDiscord(body.name) + "** (" + (body.moon ? "moon" : "planet") + ")" + (kind ? " — " + kind : ""),
               "System: " + forDiscord(system.name) + (where ? " · " + where : "")];
      if (body.resources) { lines.push("Resources: " + forDiscord(body.resources)); }
      if (body.features) { lines.push("Features: " + body.features.join(", ")); }
    } else {
      var n = tally(system);
      lines = ["**" + forDiscord(system.name) + "** (system)",
               [where, system.star ? system.star + " star" : null, count(n.planets, "planet"),
                n.moons ? count(n.moons, "moon") : null].filter(Boolean).join(" · ")];
    }
    lines.push(system.glyphs ? "Portal address" + (body ? " of the system" : "") + ": `" + system.glyphs + "`"
                             : "No portal address recorded.");
    return lines.join("\n");
  }

  function actions(system, body, mark) {
    var row = el("div", "row");
    var label = function () { return saved[key(system, body)] ? "★ Saved" : "☆ Favourite"; };
    var star = button(label(), function () {
      var on = toggle(system, body);
      star.textContent = label();
      if (mark) { mark.textContent = on ? " ★" : ""; }
    });
    row.appendChild(star);
    row.appendChild(button("Share", function (event) {
      var text = message(system, body), node = event.currentTarget;
      if (phone) { phone.share(text); }
      else if (navigator.share) { navigator.share({ text: text }).catch(function () {}); }
      else { copy(text, node); }
    }));
    return row;
  }

  /* ---------- the list ---------- */
  function filters() {
    return { query: $("query").value.trim().toLowerCase(), galaxy: $("galaxy").value,
             biome: $("biome").value, feature: $("feature").value };
  }

  /* [system, names of the planets or moons that made it match] for every system that matches. */
  function matching(wanted) {
    var found = [];
    var narrow = wanted.biome || wanted.feature;
    var has = function (text) { return (text || "").toLowerCase().indexOf(wanted.query) !== -1; };
    map.systems.forEach(function (system) {
      if (wanted.galaxy && system.galaxy !== wanted.galaxy) { return; }
      var fit = bodies(system).filter(function (b) {
        return (!wanted.biome || b.biome === wanted.biome) &&
               (!wanted.feature || (b.features || []).indexOf(wanted.feature) !== -1);
      });
      if (narrow && !fit.length) { return; }
      var named = wanted.query ? fit.filter(function (b) { return has(b.name); }) : [];
      if (wanted.query && !named.length && !has(system.name) && !has(system.region)) { return; }
      var shownNames = wanted.query ? named : (narrow ? fit : []);
      found.push([system, shownNames.slice(0, 4).map(function (b) { return b.name; })]);
    });
    return found;
  }

  function dot(kind) {
    var mark = el("span", "dot");
    mark.dataset.kind = (kind || "").toLowerCase().split(" ")[0];
    mark.setAttribute("aria-hidden", "true");
    return mark;
  }

  function title(system, tag) {
    var head = el(tag);
    head.appendChild(dot(system.star));
    var name = el("span", "name", system.name);
    head.appendChild(name);
    if (system.grade) { head.appendChild(el("span", "grade", "Grade " + system.grade)); }
    return head;
  }

  function worlds(system) { return bodies(system).length; }

  function ordered(found) {
    var by = $("sort").value;
    if (by === "name") { return found; }
    return found.slice().sort(by === "newest"
      ? function (a, b) { return (b[0].discovered_at || "").localeCompare(a[0].discovered_at || ""); }
      : function (a, b) { return worlds(b[0]) - worlds(a[0]); });
  }

  function systemCard(system, note) {
    var n = tally(system);
    var card = button("", function () { go("s=" + encodeURIComponent(system.id)); }, "card");
    var head = title(system, "h2");
    if (starred(system)) { head.querySelector(".name").textContent += " ★"; }
    card.appendChild(head);
    card.appendChild(el("div", null, [system.region, system.galaxy].filter(Boolean).join(" · ")));
    card.appendChild(el("div", "sub", [system.star ? system.star + " star" : null, count(n.planets, "planet"),
                                       n.moons ? count(n.moons, "moon") : null].filter(Boolean).join(" · ")));
    if (note) { card.appendChild(el("div", "sub", note)); }
    return card;
  }

  function list() {
    var found = ordered(matching(filters()));
    var box = $("list");
    box.textContent = "";
    var planets = 0, moons = 0;
    found.forEach(function (entry) { var n = tally(entry[0]); planets += n.planets; moons += n.moons; });
    $("count").textContent = count(found.length, "system") + " · " + count(planets, "planet") + " · " + count(moons, "moon");
    found.slice(0, shown).forEach(function (entry) {
      box.appendChild(systemCard(entry[0], entry[1].length ? "Matches: " + entry[1].join(", ") : ""));
    });
    if (!found.length) {
      box.appendChild(el("div", "card", "Nothing found. Try another name, or set the filters back to Any."));
    }
    $("more").classList.toggle("hidden", found.length <= shown);
  }

  /* ---------- one system ---------- */
  function facts(pairs) {
    var table = el("dl");
    pairs.forEach(function (pair) {
      if (!pair[1]) { return; }
      table.appendChild(el("dt", null, pair[0]));
      table.appendChild(el("dd", null, pair[1]));
    });
    return table;
  }

  function bodyCard(system, body) {
    var card = el("details", "card");
    card.dataset.body = body.id;
    var head = el("summary");
    head.appendChild(dot(body.biome));
    var text = el("div", "name");
    text.appendChild(el("strong", null, body.name));
    var mark = el("span", "mark", saved[key(system, body)] ? " ★" : "");
    text.appendChild(mark);
    text.appendChild(el("div", "sub", [body.moon ? "Moon" : "Planet", body.biome, body.weather].filter(Boolean).join(" · ")));
    head.appendChild(text);
    card.appendChild(head);
    card.appendChild(facts([["Type", body.type], ["Weather", body.weather], ["Sentinels", body.sentinels],
                            ["Fauna", body.fauna], ["Flora", body.flora], ["Size", body.size],
                            ["Resources", body.resources], ["Features", (body.features || []).join(", ")]]));
    card.appendChild(actions(system, body, mark));
    return card;
  }

  function open(system, planet) {
    var box = $("system");
    box.textContent = "";
    box.appendChild(button("‹ Back", function () { back("systems"); }));
    var card = el("div", "card");
    card.appendChild(title(system, "h2"));
    card.appendChild(facts([["Galaxy", system.galaxy], ["Region", system.region], ["Star", system.star],
                            ["Lifeform", system.lifeform],
                            ["Economy", [system.economy, system.wealth].filter(Boolean).join(" · ")],
                            ["Conflict", system.conflict], ["Discovered by", system.discovered_by],
                            ["Discovered", system.discovered_at]]));
    if (system.glyphs) {
      var row = el("div", "row");
      row.appendChild(el("span", "code", system.glyphs));
      row.appendChild(button("Copy glyphs", function (event) { copy(system.glyphs, event.currentTarget); }));
      card.appendChild(row);
    } else {
      card.appendChild(el("div", "sub", "No portal address recorded."));
    }
    card.appendChild(actions(system, null, null));
    box.appendChild(card);
    (system.bodies || []).forEach(function (body) {
      box.appendChild(bodyCard(system, body));
      if (body.moons) {
        var moons = el("div", "moons");
        body.moons.forEach(function (moon) { moons.appendChild(bodyCard(system, moon)); });
        box.appendChild(moons);
      }
    });
    if (!(system.bodies || []).length) { box.appendChild(el("div", "card", "No planets recorded for this system.")); }
    show("system");
    var wanted = null;
    Array.prototype.forEach.call(box.querySelectorAll("details"), function (details) {
      if (planet && details.dataset.body === planet) { details.open = true; wanted = details; }
    });
    return wanted;
  }

  /* ---------- items ---------- */
  var items = window.BOD_ITEMS || [];
  var byName = {};
  items.forEach(function (item) { byName[item.name.toLowerCase()] = item; });

  function openItem(name) { go("i=" + encodeURIComponent(name)); }

  var categories = {};
  items.forEach(function (item) {
    if (item.category) { categories[item.category] = (categories[item.category] || 0) + 1; }
  });

  /* What was typed wins; with nothing typed, a kind of item that was picked; else the kinds. */
  function searchItems() {
    var query = $("item-query").value.trim().toLowerCase();
    var box = $("item-results");
    var found = null;
    var label = "";
    box.textContent = "";
    $("item-more").classList.add("hidden");
    if (query.length >= 2) {
      found = items.filter(function (item) { return item.name.toLowerCase().indexOf(query) !== -1; });
      var rank = function (item) {
        var name = item.name.toLowerCase();
        return name === query ? 0 : name.indexOf(query) === 0 ? 1 : 2;
      };
      found.sort(function (a, b) { return rank(a) - rank(b) || a.name.localeCompare(b.name); });
    } else if (category) {
      found = items.filter(function (item) { return item.category === category; });
      label = category + ": ";
      box.appendChild(button("‹ All kinds", function () { category = ""; searchItems(); }, "chip back"));
    }
    if (!found) {
      $("item-count").textContent = count(items.length, "item") + ". Type a name, or pick a kind.";
      Object.keys(categories).sort(function (a, b) { return categories[b] - categories[a]; }).forEach(function (name) {
        box.appendChild(button(name + " · " + categories[name], function () {
          category = name; itemsShown = PAGE; searchItems(); window.scrollTo(0, 0);
        }));
      });
      return;
    }
    $("item-count").textContent = !found.length ? "Nothing found. Try another name."
      : label + count(found.length, "item");
    found.slice(0, itemsShown).forEach(function (item) {
      box.appendChild(button(item.name, function () { openItem(item.name); }));
    });
    $("item-more").classList.toggle("hidden", found.length <= itemsShown);
  }

  /* A recipe part like "40 x Frost Crystal": a way to that item, if it is one we know. */
  function part(text) {
    var found = /^\s*[\d,]+ x (.+)$/.exec(text);
    var item = byName[(found ? found[1] : text).trim().toLowerCase()];
    return item ? button(text, function () { openItem(item.name); }) : el("span", "chip plain", text);
  }

  function group(card, heading, nodes) {
    if (!nodes.length) { return; }
    card.appendChild(el("h3", null, heading));
    var row = el("div", "row");
    nodes.forEach(function (node) { row.appendChild(node); });
    card.appendChild(row);
  }

  function shoppingText(item, wanted) {
    var shop = item.shop;
    var line = function (pair) { return (pair[0] * wanted).toLocaleString("en-US") + " × " + pair[1]; };
    var lines = ["Shopping list for " + wanted.toLocaleString("en-US") + " × " + item.name, "Gather:"];
    (shop.gather || []).forEach(function (pair) { lines.push("• " + line(pair)); });
    if (shop.steps && shop.steps.length) {
      lines.push("Craft along the way, in this order:");
      shop.steps.forEach(function (pair, at) { lines.push((at + 1) + ". " + line(pair)); });
      lines.push((shop.steps.length + 1) + ". " + wanted.toLocaleString("en-US") + " × " + item.name);
    }
    if (shop.another) { lines.push(item.name + " has another recipe too; this uses the first."); }
    lines.push("From game-file data, not confirmed in game.");
    return lines.join("\n");
  }

  function shopping(card, item) {
    if (!item.shop) { return; }
    card.appendChild(el("h3", null, "Shopping list"));
    var row = el("div", "row");
    var amount = el("input", "amount");
    amount.type = "number"; amount.min = "1"; amount.max = "9999"; amount.value = "1";
    amount.setAttribute("aria-label", "How many");
    var output = el("pre");
    var share = button("Share", function (event) {
      var text = forDiscord(output.textContent), node = event.currentTarget;
      if (phone) { phone.share(text); }
      else if (navigator.share) { navigator.share({ text: text }).catch(function () {}); }
      else { copy(text, node); }
    }, "chip hidden");
    row.appendChild(amount);
    row.appendChild(button("Make list", function () {
      var wanted = Math.floor(Number(amount.value));
      var fine = wanted >= 1 && wanted <= 9999;
      output.textContent = fine ? shoppingText(item, wanted) : "Choose a number from 1 to 9999.";
      share.classList.toggle("hidden", !fine);
    }, "primary"));
    row.appendChild(share);
    card.appendChild(row);
    card.appendChild(output);
  }

  function showItem(item) {
    var box = $("item");
    box.textContent = "";
    box.appendChild(button("‹ Back", function () { back("items"); }));
    var card = el("div", "card");
    card.appendChild(el("h2", null, item.name));
    var about = [item.category, item.value ? item.value.toLocaleString() + " units" : null].filter(Boolean).join(" · ");
    if (about) { card.appendChild(el("div", "sub", about)); }
    (item.crafting || []).forEach(function (recipe, at) {
      group(card, item.crafting.length > 1 ? "Craft it, way " + (at + 1) : "Craft it from", recipe.map(part));
    });
    group(card, "Or put in a Refiner", (item.refining || []).map(function (text) { return el("span", "chip plain", text); }));
    group(card, "Used to craft", (item.used_in || []).map(part));
    shopping(card, item);
    card.appendChild(el("p", "sub", "From game-file data, not confirmed in game."));
    box.appendChild(card);
    show("item");
  }

  /* ---------- saved ---------- */
  function showSaved() {
    var box = $("saved-list");
    box.textContent = "";
    var entries = Object.keys(saved).map(function (k) { return saved[k]; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    $("saved-count").textContent = entries.length ? count(entries.length, "favourite")
      : "Nothing saved yet. Open a system and tap Favourite.";
    entries.forEach(function (entry) {
      var system = map.systems.filter(function (s) { return s.id === entry.system; })[0];
      var card = button("", function () {
        if (system) { go("s=" + encodeURIComponent(entry.system) + "&p=" + encodeURIComponent(entry.planet)); }
      }, "card");
      card.appendChild(el("h2", null, "★ " + entry.name));
      card.appendChild(el("div", "sub", !system ? "No longer on the map" :
                                        entry.planet ? "In " + system.name : "System"));
      box.appendChild(card);
    });
  }

  /* ---------- moving about: the address after # says what is open, so Back and reload work ---------- */
  var TABS = ["home", "systems", "items", "saved", "about"];
  var moved = false;               // whether there is anywhere inside the page to go back to
  var here = location.hash;
  var places = {};                 // how far down each place was left

  function go(where) {
    if (location.hash === "#" + where) { route(); return; }
    moved = true;
    location.hash = where;
  }

  function back(fallback) {
    if (moved) { history.back(); } else { go(fallback); }
  }

  function show(name) {
    TABS.concat(["system", "item"]).forEach(function (id) { $(id).classList.toggle("hidden", id !== name); });
    var tab = name === "system" ? "systems" : name === "item" ? "items" : name;
    Array.prototype.forEach.call(document.querySelectorAll("#tabs button"), function (node) {
      node.classList.toggle("active", node.dataset.tab === tab);
    });
  }

  /* A part of the address as text; a garbled one is nothing rather than an error. */
  function decoded(part) {
    try { return decodeURIComponent(part || ""); } catch (error) { return ""; }
  }

  function draw() {
    var wanted = /^#i=(.*)$/.exec(location.hash);
    if (wanted) {
      var item = byName[decoded(wanted[1]).toLowerCase()];
      if (item) { showItem(item); return null; }
    }
    var found = /^#s=([^&]*)(?:&p=(.*))?$/.exec(location.hash);
    if (found) {
      var id = decoded(found[1]);
      var system = map.systems.filter(function (s) { return s.id === id; })[0];
      if (system) { return open(system, decoded(found[2])); }
    }
    var tab = location.hash.slice(1);
    if (TABS.indexOf(tab) === -1) { tab = "home"; }
    show(tab);
    if (tab === "home") { home(); }
    if (tab === "systems") { list(); }
    if (tab === "items") { searchItems(); }
    if (tab === "saved") { showSaved(); }
    return null;
  }

  function route() {
    places[here] = window.scrollY;
    var again = here !== location.hash;
    here = location.hash;
    var target = draw();
    if (target) { target.scrollIntoView(); }
    else { window.scrollTo(0, (again && places[here]) || 0); }
  }

  /* ---------- the front page ---------- */
  function totals() {
    var sum = { systems: map.systems.length, planets: 0, moons: 0 };
    map.systems.forEach(function (system) { var n = tally(system); sum.planets += n.planets; sum.moons += n.moons; });
    return sum;
  }

  /* Opens the systems list showing just one biome or feature. */
  function lookFor(biome, feature) {
    $("query").value = ""; $("galaxy").value = ""; $("biome").value = biome; $("feature").value = feature;
    shown = PAGE;
    places["#systems"] = 0;
    go("systems");
  }

  function capital() {
    var box = $("capital");
    box.textContent = "";
    var system = map.systems.filter(function (s) { return s.name.indexOf("Iverdo") === 0; })[0];
    if (!system) { return; }
    var planet = bodies(system).filter(function (b) { return b.name === "Dwin II"; })[0];
    var card = el("div", "card capital");
    card.appendChild(el("h3", null, "Our capital"));
    card.appendChild(el("h2", null, planet ? planet.name : system.name));
    card.appendChild(el("div", "sub", [planet && planet.type, "in " + system.name, system.galaxy].filter(Boolean).join(" · ")));
    var row = el("div", "row");
    if (system.glyphs) {
      row.appendChild(el("span", "code", system.glyphs));
      row.appendChild(button("Copy glyphs", function (event) { copy(system.glyphs, event.currentTarget); }));
    }
    row.appendChild(button("Visit", function () {
      go("s=" + encodeURIComponent(system.id) + (planet ? "&p=" + encodeURIComponent(planet.id) : ""));
    }, "primary"));
    card.appendChild(row);
    box.appendChild(card);
  }

  var built = false;

  function home() {
    var newest = map.systems.slice().filter(function (s) { return s.discovered_at; })
      .sort(function (a, b) { return b.discovered_at.localeCompare(a.discovered_at); }).slice(0, 5);
    var box = $("newest");
    box.textContent = "";
    box.className = "cards";
    newest.forEach(function (system) {
      box.appendChild(systemCard(system, "Discovered " + system.discovered_at));
    });
    if (built) { return; }
    built = true;
    var sum = totals();
    var galaxies = {};
    var kinds = {};
    var has = {};
    map.systems.forEach(function (system) {
      if (system.galaxy) { galaxies[system.galaxy] = true; }
      bodies(system).forEach(function (body) {
        if (body.biome) { kinds[body.biome] = (kinds[body.biome] || 0) + 1; }
        (body.features || []).forEach(function (feature) { has[feature] = (has[feature] || 0) + 1; });
      });
    });
    var names = Object.keys(galaxies);
    $("hero-line").textContent = count(sum.systems, "system") +
      (names.length === 1 ? " in " + names[0] : " across " + count(names.length, "galaxy")) + ", and counting.";
    [["Systems", sum.systems, "systems"], ["Planets", sum.planets, "systems"], ["Moons", sum.moons, "systems"],
     ["Items", items.length, "items"]].forEach(function (stat) {
      var tile = button("", function () { go(stat[2]); }, "stat");
      tile.appendChild(el("strong", null, stat[1].toLocaleString()));
      tile.appendChild(el("span", null, stat[0]));
      $("stats").appendChild(tile);
    });
    capital();
    Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a]; }).forEach(function (kind) {
      var tile = button("", function () { lookFor(kind, ""); }, "type");
      tile.appendChild(dot(kind));
      tile.appendChild(el("span", "name", kind));
      tile.appendChild(el("span", "sub", kinds[kind].toLocaleString()));
      $("types").appendChild(tile);
    });
    FEATURES.filter(function (feature) { return has[feature]; }).forEach(function (feature) {
      $("wanted").appendChild(button("Worlds with " + feature, function () { lookFor("", feature); }));
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("#tabs button"), function (node) {
    node.addEventListener("click", function () {
      if (node.dataset.tab === "items") { category = ""; }
      places["#" + node.dataset.tab] = 0;
      go(node.dataset.tab);
    });
  });

  function options(select, values, words) {
    values.forEach(function (value) { $(select).appendChild(new Option(words ? words(value) : value, value)); });
  }

  var galaxies = {}, biomes = {}, features = {};
  map.systems.forEach(function (system) {
    if (system.galaxy) { galaxies[system.galaxy] = true; }
    bodies(system).forEach(function (body) {
      if (body.biome) { biomes[body.biome] = true; }
      (body.features || []).forEach(function (feature) { features[feature] = true; });
    });
  });
  options("galaxy", Object.keys(galaxies).sort());
  options("biome", Object.keys(biomes).sort());
  options("feature", FEATURES.filter(function (f) { return features[f]; }), function (f) { return "Has " + f; });

  ["query", "galaxy", "biome", "feature", "sort"].forEach(function (id) {
    $(id).addEventListener(id === "query" ? "input" : "change", function () { shown = PAGE; list(); });
  });
  $("more").addEventListener("click", function () { shown += PAGE; list(); });
  $("item-query").addEventListener("input", function () { itemsShown = PAGE; searchItems(); });
  $("item-more").addEventListener("click", function () { itemsShown += PAGE; searchItems(); });
  $("surprise").addEventListener("click", function () {
    if (!map.systems.length) { return; }
    var system = map.systems[Math.floor(Math.random() * map.systems.length)];
    go("s=" + encodeURIComponent(system.id));
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (node) {
    node.addEventListener("click", function () { places["#" + node.dataset.go] = 0; go(node.dataset.go); });
  });
  document.querySelector(".brand").addEventListener("click", function (event) {
    event.preventDefault();
    places["#home"] = 0;
    go("home");
  });
  $("chat").addEventListener("click", function () {
    if (phone) { phone.discord(); } else { window.open(INVITE, "_blank", "noopener"); }
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-haven]"), function (node) {
    node.addEventListener("click", function () {
      if (phone) { phone.haven(node.dataset.haven); }
      else { window.open(HAVEN[node.dataset.haven], "_blank", "noopener"); }
    });
  });
  $("made").textContent = map.made;
  if (!phone) { $("where").textContent = "This is the web version: open it in any browser, nothing to install."; }
  if ("scrollRestoration" in history) { history.scrollRestoration = "manual"; }
  window.addEventListener("hashchange", function () { moved = true; route(); });
  route();
})();

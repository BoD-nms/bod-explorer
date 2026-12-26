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
  var listScroll = 0;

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

  function list() {
    var found = matching(filters());
    var box = $("list");
    box.textContent = "";
    var planets = 0, moons = 0;
    found.forEach(function (entry) { var n = tally(entry[0]); planets += n.planets; moons += n.moons; });
    $("count").textContent = count(found.length, "system") + " · " + count(planets, "planet") + " · " + count(moons, "moon");
    found.slice(0, shown).forEach(function (entry) {
      var system = entry[0], n = tally(system);
      var card = button("", function () {
        listScroll = window.scrollY;
        location.hash = "s=" + encodeURIComponent(system.id);
      }, "card");
      var head = title(system, "h2");
      if (starred(system)) { head.querySelector(".name").textContent += " ★"; }
      card.appendChild(head);
      card.appendChild(el("div", null, [system.region, system.galaxy].filter(Boolean).join(" · ")));
      card.appendChild(el("div", "sub", [system.star ? system.star + " star" : null, count(n.planets, "planet"),
                                         n.moons ? count(n.moons, "moon") : null].filter(Boolean).join(" · ")));
      if (entry[1].length) { card.appendChild(el("div", "sub", "Matches: " + entry[1].join(", "))); }
      box.appendChild(card);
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
    box.appendChild(button("‹ Back", function () { history.back(); }));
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
    window.scrollTo(0, 0);
    Array.prototype.forEach.call(box.querySelectorAll("details"), function (details) {
      if (planet && details.dataset.body === planet) { details.open = true; details.scrollIntoView(); }
    });
  }

  /* ---------- items ---------- */
  var items = window.BOD_ITEMS || [];
  var byName = {};
  items.forEach(function (item) { byName[item.name.toLowerCase()] = item; });

  function openItem(name) { location.hash = "i=" + encodeURIComponent(name); }

  function searchItems() {
    var query = $("item-query").value.trim().toLowerCase();
    var box = $("item-results");
    box.textContent = "";
    if (query.length < 2) {
      $("item-count").textContent = count(items.length, "item") + ". Type at least two letters.";
      return;
    }
    var found = items.filter(function (item) { return item.name.toLowerCase().indexOf(query) !== -1; });
    var rank = function (item) {
      var name = item.name.toLowerCase();
      return name === query ? 0 : name.indexOf(query) === 0 ? 1 : 2;
    };
    found.sort(function (a, b) { return rank(a) - rank(b) || a.name.localeCompare(b.name); });
    $("item-count").textContent = !found.length ? "Nothing found. Try another name."
      : count(found.length, "item") + (found.length > PAGE ? ", showing the first " + PAGE : "");
    found.slice(0, PAGE).forEach(function (item) {
      box.appendChild(button(item.name, function () { openItem(item.name); }));
    });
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
    box.appendChild(button("‹ Back", function () { history.back(); }));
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
    window.scrollTo(0, 0);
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
        if (system) { location.hash = "s=" + encodeURIComponent(entry.system) + "&p=" + encodeURIComponent(entry.planet); }
      }, "card");
      card.appendChild(el("h2", null, "★ " + entry.name));
      card.appendChild(el("div", "sub", !system ? "No longer on the map" :
                                        entry.planet ? "In " + system.name : "System"));
      box.appendChild(card);
    });
  }

  /* ---------- moving about: the address after # says what is open, so Back works ---------- */
  var tab = "systems";

  function show(name) {
    ["systems", "system", "items", "item", "saved", "about"].forEach(function (id) { $(id).classList.toggle("hidden", id !== name); });
  }

  /* A part of the address as text; a garbled one is nothing rather than an error. */
  function decoded(part) {
    try { return decodeURIComponent(part || ""); } catch (error) { return ""; }
  }

  function route() {
    var wanted = /^#i=(.*)$/.exec(location.hash);
    if (wanted) {
      var item = byName[decoded(wanted[1]).toLowerCase()];
      if (item) { showItem(item); return; }
    }
    var found = /^#s=([^&]*)(?:&p=(.*))?$/.exec(location.hash);
    if (found) {
      var id = decoded(found[1]);
      var system = map.systems.filter(function (s) { return s.id === id; })[0];
      if (system) { open(system, decoded(found[2])); return; }
    }
    show(tab);
    if (tab === "saved") { showSaved(); }
    if (tab === "items") { searchItems(); }
    if (tab === "systems") { list(); window.scrollTo(0, listScroll); }
  }

  Array.prototype.forEach.call(document.querySelectorAll("#tabs button"), function (node) {
    node.addEventListener("click", function () {
      tab = node.dataset.tab;
      Array.prototype.forEach.call(document.querySelectorAll("#tabs button"), function (other) {
        other.classList.toggle("active", other === node);
      });
      listScroll = 0;
      if (location.hash) { history.replaceState(null, "", location.pathname); }
      route();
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

  ["query", "galaxy", "biome", "feature"].forEach(function (id) {
    $(id).addEventListener(id === "query" ? "input" : "change", function () { shown = PAGE; list(); });
  });
  $("more").addEventListener("click", function () { shown += PAGE; list(); });
  $("item-query").addEventListener("input", searchItems);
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
  window.addEventListener("hashchange", route);
  route();
})();

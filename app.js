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
    if (been(system)) { head.classList.add("visited"); }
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
    var head = title(system, "h2");
    if (been(system)) { head.classList.add("visited"); }
    card.appendChild(head);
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
    var news = el("div", "sub news");
    news.setAttribute("aria-live", "polite");
    card.appendChild(visitButton(system, news, head));
    card.appendChild(news);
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

  /* ---------- the passport: systems someone says they have been to, kept on this phone ---------- */
  var SITE = "https://bod-nms.github.io/bod-explorer/";
  var RANKS = [[0, "New arrival"], [1, "Scout"], [5, "Wanderer"], [10, "Pathfinder"], [25, "Surveyor"],
               [50, "Voyager"], [100, "Cartographer"], [250, "Legend of the Brothers"], [500, "Master of Destruction"]];
  var visited = {};
  try { visited = JSON.parse(localStorage.getItem("visited") || "{}") || {}; } catch (error) { visited = {}; }
  var next = null;                 // the system "Where next?" is showing

  function been(system) { return Object.prototype.hasOwnProperty.call(visited, system.id); }

  function travelled() { return map.systems.filter(been); }

  function today() {
    var now = new Date();
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    return now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate());
  }

  function stamp(system) {
    if (been(system)) { delete visited[system.id]; } else { visited[system.id] = today(); }
    try { localStorage.setItem("visited", JSON.stringify(visited)); } catch (error) { /* not kept */ }
    next = null;
  }

  function rank(number) {
    var at = 0;
    RANKS.forEach(function (step, i) { if (number >= step[0]) { at = i; } });
    return { name: RANKS[at][1], after: RANKS[at + 1] || null };
  }

  function capitalSystem() {
    return map.systems.filter(function (s) { return s.name.indexOf("Iverdo") === 0; })[0];
  }

  function anyWorld(systems, test) {
    return systems.some(function (system) { return bodies(system).some(test); });
  }

  function regions(systems) {
    var found = {};
    systems.forEach(function (system) { if (system.region) { found[system.region] = (found[system.region] || 0) + 1; } });
    return found;
  }

  function world(biomes) { return function (s) { return anyWorld(s, function (b) { return biomes.indexOf(b.biome) !== -1; }); }; }

  function feature(name) {
    return function (s) { return anyWorld(s, function (b) { return (b.features || []).indexOf(name) !== -1; }); };
  }

  /* [name, what to do, whether these visited systems have done it] */
  var BADGES = [
    ["First landing", "Visit your first system", function (s) { return s.length >= 1; }],
    ["Home of the Brothers", "Visit the system of our capital", function (s) {
      var home = capitalSystem();
      return !!home && s.indexOf(home) !== -1;
    }],
    ["Paradise found", "Visit a system with a paradise planet", function (s) {
      return anyWorld(s, function (b) { return b.type === "Paradise Planet"; });
    }],
    ["Cold feet", "Visit a system with a frozen world", world(["Frozen"])],
    ["Heat proof", "Visit a system with a scorched or volcanic world", world(["Scorched", "Volcanic"])],
    ["Night glow", "Visit a system with a radioactive world", world(["Radioactive"])],
    ["Strange skies", "Visit a system with an exotic world", world(["Exotic"])],
    ["Bone hunter", "Visit a system with ancient bones", feature("ancient bones")],
    ["Storm chaser", "Visit a system with storm crystals", feature("storm crystals")],
    ["Region runner", "Visit systems in 5 regions", function (s) { return Object.keys(regions(s)).length >= 5; }],
    ["Ten systems", "Visit 10 systems", function (s) { return s.length >= 10; }],
    ["Half a hundred", "Visit 50 systems", function (s) { return s.length >= 50; }]
  ];

  /* Only badges this map makes possible. */
  function badges(systems) {
    return BADGES.filter(function (badge) { return badge[2](map.systems); })
      .map(function (badge) { return { name: badge[0], how: badge[1], won: badge[2](systems) }; });
  }

  function visitButton(system, news, head) {
    var row = el("div", "row");
    var label = function () { return been(system) ? "✓ Visited " + visited[system.id] : "I've been there"; };
    var node = button(label(), function () {
      var had = badges(travelled()).filter(function (b) { return b.won; }).map(function (b) { return b.name; });
      var before = rank(travelled().length).name;
      stamp(system);
      node.textContent = label();
      node.className = been(system) ? "chip done" : "primary";
      var said = [];
      if (been(system)) {
        if (rank(travelled().length).name !== before) { said.push("New rank: " + rank(travelled().length).name); }
        var won = badges(travelled()).filter(function (b) { return b.won && had.indexOf(b.name) === -1; });
        if (won.length) { said.push(won.length > 2 ? count(won.length, "new badge") : "New badge: " +
          won.map(function (b) { return b.name; }).join(" and ")); }
        if (!said.length) { said.push("Stamped in your passport."); }
      }
      news.textContent = said.join(" · ");
      head.classList.toggle("visited", been(system));
    }, been(system) ? "chip done" : "primary");
    row.appendChild(node);
    return row;
  }

  function bar(done, all) {
    var track = el("div", "bar");
    var fill = el("span");
    fill.style.width = (all ? Math.max(done ? 2 : 0, 100 * done / all) : 0) + "%";
    track.appendChild(fill);
    return track;
  }

  function summary(number) {
    return "I've visited " + count(number, "BoD system") + " — rank " + rank(number).name + ".\n" + SITE;
  }

  /* Somewhere not visited yet: near what has been, else the capital, else anywhere. */
  function suggest(systems) {
    var known = regions(systems);
    var rest = map.systems.filter(function (s) { return !been(s) && s !== next; });
    if (!rest.length) { rest = map.systems.filter(function (s) { return !been(s); }); }
    var near = rest.filter(function (s) { return known[s.region]; });
    var home = capitalSystem();
    if (!next && !near.length && home && !been(home)) { return home; }
    var pool = near.length ? near : rest;
    return pool[Math.floor(Math.random() * pool.length)] || null;
  }

  function whereNext(box, systems) {
    box.textContent = "";
    var system = next;
    if (!system || been(system)) { system = next = suggest(systems); }
    box.appendChild(el("h3", null, "Where next?"));
    var card = el("div", "card");
    if (!system) {
      card.appendChild(el("div", null, "You have visited every system on the map."));
      box.appendChild(card);
      return;
    }
    card.appendChild(title(system, "h2"));
    card.appendChild(el("div", "sub", [system.region, system.galaxy].filter(Boolean).join(" · ") +
      (regions(systems)[system.region] ? " · a region you know" : "")));
    var row = el("div", "row");
    if (system.glyphs) {
      row.appendChild(el("span", "code", system.glyphs));
      row.appendChild(button("Copy glyphs", function (event) { copy(system.glyphs, event.currentTarget); }));
    }
    row.appendChild(button("Open", function () { go("s=" + encodeURIComponent(system.id)); }, "primary"));
    row.appendChild(button("Another", function () { next = suggest(systems); whereNext(box, systems); }));
    card.appendChild(row);
    box.appendChild(card);
  }

  function showPassport() {
    var box = $("passport-card");
    var systems = travelled();
    var total = map.systems.length;
    var now = rank(systems.length);
    box.textContent = "";

    var card = el("div", "card capital");
    card.appendChild(el("h3", null, "Explorer Passport"));
    card.appendChild(el("h2", null, now.name));
    card.appendChild(el("div", null, systems.length.toLocaleString() + " of " + count(total, "system") + " visited"));
    card.appendChild(bar(systems.length, total));
    card.appendChild(el("div", "sub", !systems.length
      ? "Open a system you have been to in game and tap “I've been there”."
      : now.after ? count(now.after[0] - systems.length, "more system") + " to reach " + now.after[1] + "."
                  : "The highest rank. Well travelled!"));
    var row = el("div", "row");
    row.appendChild(button("Make my card", function () { $("card-title").scrollIntoView({ behavior: "smooth" }); }, "primary"));
    if (systems.length) {
      row.appendChild(button("Share", function (event) {
        var text = summary(systems.length), node = event.currentTarget;
        if (phone) { phone.share(text); }
        else if (navigator.share) { navigator.share({ text: text }).catch(function () {}); }
        else { copy(text, node); }
      }));
    }
    card.appendChild(row);
    box.appendChild(card);
    window.BoDCard.show($("card-maker"), { rank: now.name, visited: systems.length, total: total,
                                           badges: badges(systems) }, !!phone);

    var later = el("div");
    box.appendChild(later);
    whereNext(later, systems);

    var all = badges(systems);
    box.appendChild(el("h3", null, "Badges · " + all.filter(function (b) { return b.won; }).length + " of " + all.length));
    var grid = el("div", "badges");
    all.forEach(function (badge) {
      var tile = el("div", badge.won ? "badge won" : "badge");
      tile.appendChild(el("strong", null, (badge.won ? "✓ " : "") + badge.name));
      tile.appendChild(el("span", "sub", badge.how));
      grid.appendChild(tile);
    });
    box.appendChild(grid);

    var every = regions(map.systems), mine = regions(systems);
    var names = Object.keys(every).sort(function (a, b) {
      return (mine[b] || 0) - (mine[a] || 0) || a.localeCompare(b);
    });
    var places = el("details", "card");
    places.appendChild(el("summary", null, "Regions · " + Object.keys(mine).length + " of " + names.length));
    names.forEach(function (name) {
      places.appendChild(el("div", "region", name + " · " + (mine[name] || 0) + " of " + every[name]));
      places.appendChild(bar(mine[name] || 0, every[name]));
    });
    box.appendChild(places);

    if (systems.length) {
      var list = el("details", "card");
      list.appendChild(el("summary", null, "Visited systems · " + systems.length));
      var rows = el("div", "row");
      systems.slice().sort(function (a, b) { return visited[b.id].localeCompare(visited[a.id]) || a.name.localeCompare(b.name); })
        .forEach(function (system) {
          rows.appendChild(button(system.name, function () { go("s=" + encodeURIComponent(system.id)); }));
        });
      list.appendChild(rows);
      box.appendChild(list);
    }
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
  var TABS = ["home", "systems", "items", "passport", "about"];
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

  /* ---------- the menu: always there on a wide screen, a drawer on a narrow one ---------- */
  function openMenu(open) {
    document.body.classList.toggle("menu-open", open);
    $("menu").setAttribute("aria-expanded", open ? "true" : "false");
  }

  function show(name) {
    openMenu(false);
    TABS.concat(["system", "item"]).forEach(function (id) { $(id).classList.toggle("hidden", id !== name); });
    var tab = name === "system" ? "systems" : name === "item" ? "items" : name;
    Array.prototype.forEach.call(document.querySelectorAll("#tabs button"), function (node) {
      node.classList.toggle("active", node.dataset.tab === tab);
      if (node.dataset.tab === tab) { $("page-name").textContent = node.textContent; }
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
    if (tab === "saved") { tab = "passport"; }          // what this tab was called before
    if (TABS.indexOf(tab) === -1) { tab = "home"; }
    show(tab);
    if (tab === "home") { home(); }
    if (tab === "systems") { list(); }
    if (tab === "items") { searchItems(); }
    if (tab === "passport") { showPassport(); showSaved(); }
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
    var mine = travelled().length;
    $("passport-line").textContent = mine
      ? "Your passport: " + mine + " of " + map.systems.length + " visited · " + rank(mine).name + " ›"
      : "Start your Explorer Passport ›";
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
  $("passport-line").addEventListener("click", function () { places["#passport"] = 0; go("passport"); });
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
  $("menu").addEventListener("click", function () { openMenu(true); });
  $("scrim").addEventListener("click", function () { openMenu(false); });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape") { openMenu(false); } });
  $("chat").addEventListener("click", function () {
    openMenu(false);
    if (phone) { phone.discord(); } else { window.open(INVITE, "_blank", "noopener"); }
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-haven]"), function (node) {
    node.addEventListener("click", function () {
      if (phone) { phone.haven(node.dataset.haven); }
      else { window.open(HAVEN[node.dataset.haven], "_blank", "noopener"); }
    });
  });
  $("made").textContent = map.made;
  if (!phone) {
    $("where").textContent = "This is the web version: open it in any browser, nothing to install.";
    $("kept").textContent = "Your favourites and passport stay in this browser. Clearing its data erases them.";
  }
  if ("scrollRestoration" in history) { history.scrollRestoration = "manual"; }
  window.addEventListener("hashchange", function () { moved = true; route(); });
  route();
})();

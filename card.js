"use strict";
/* The passport card: a picture made on this device from what someone types and the badges they have.
   Nothing is sent anywhere. The background is BoD's own picture of the card, with the typed parts
   (friend code, platform, name) painted out; only those and the rank are drawn here. */
window.BoDCard = (function () {
  var WIDTH = 1536, HEIGHT = 1024;
  var RED = "#d0262f", WHITE = "#f2eeee", GREY = "#a99c9c";
  var FONT = "'Rajdhani', 'Bahnschrift', 'Roboto Condensed', 'Ubuntu Condensed', 'Arial Narrow', system-ui, sans-serif";
  var PLATFORMS = ["Steam", "GOG", "PlayStation", "Xbox", "Nintendo Switch", "Mac"];
  var FIELDS = [["user", "NMS username", 28], ["code", "Friend code", 20]];

  var say = window.BoDWords.t;
  var mine = {};
  try { mine = JSON.parse(localStorage.getItem("card") || "{}") || {}; } catch (error) { mine = {}; }

  var canvas = null, note = null, data = null;
  var backdrop = new Image();
  backdrop.onload = function () { draw(); };
  backdrop.src = "backdrop.webp?v=5497c9f530";
  var steam = new Image();         // the Steam mark and word as they are in that picture
  steam.onload = function () { draw(); };
  steam.src = "steam.webp?v=4cbc39677d";

  function keep() {
    try { localStorage.setItem("card", JSON.stringify(mine)); } catch (error) { /* not kept */ }
  }

  /* ---------- drawing ---------- */
  function font(c, size, weight) { c.font = (weight || 700) + " " + size + "px " + FONT; }

  /* The largest size, up to the one asked for, at which the text fits. */
  function fit(c, text, size, width, weight) {
    for (; size > 14; size -= 2) {
      font(c, size, weight);
      if (c.measureText(text).width <= width) { break; }
    }
    return size;
  }

  function spaced(c, text, x, y, gap, centred) {
    var letters = text.split("");
    var total = letters.reduce(function (sum, letter) { return sum + c.measureText(letter).width + gap; }, -gap);
    var at = centred ? x - total / 2 : x;
    c.textAlign = "left";
    letters.forEach(function (letter) { c.fillText(letter, at, y); at += c.measureText(letter).width + gap; });
    return total;
  }

  function line(c, points, colour, width, closed) {
    c.beginPath();
    points.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); });
    if (closed) { c.closePath(); }
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  }

  function cut(c, x, y, w, h, corner, fill, stroke) {
    var points = [[x + corner, y], [x + w - corner, y], [x + w, y + corner], [x + w, y + h - corner],
                  [x + w - corner, y + h], [x + corner, y + h], [x, y + h - corner], [x, y + corner]];
    line(c, points, stroke, 2, true);
    if (fill) { c.fillStyle = fill; c.fill(); c.stroke(); }
  }

  function platformMark(c, x, y, name) {
    c.strokeStyle = WHITE; c.fillStyle = WHITE; c.lineWidth = 5;
    if (name === "Steam" || name === "GOG" || name === "Mac") {          // a computer screen
      cut(c, x - 34, y - 28, 68, 46, 6, null, WHITE);
      line(c, [[x, y + 18], [x, y + 30]], WHITE, 5);
      line(c, [[x - 18, y + 31], [x + 18, y + 31]], WHITE, 5);
    } else {                                                             // a controller
      cut(c, x - 38, y - 20, 76, 42, 18, null, WHITE);
      line(c, [[x - 24, y], [x - 8, y]], WHITE, 5);
      line(c, [[x - 16, y - 8], [x - 16, y + 8]], WHITE, 5);
      c.beginPath(); c.arc(x + 14, y - 4, 4, 0, Math.PI * 2); c.arc(x + 24, y + 6, 4, 0, Math.PI * 2); c.fill();
    }
  }

  /* A small hexagon for one badge: filled once it is earned. */
  function medal(c, x, y, r, won) {
    var points = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i - Math.PI / 2;
      points.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    }
    line(c, points, won ? "#ff4a52" : "rgba(208, 38, 47, .55)", 2, true);
    if (won) { c.fillStyle = RED; c.fill(); }
  }

  function friendCode(c, code) {
    var shown = code || "XXXX-XXXX-XXXXX";
    c.fillStyle = code ? WHITE : GREY;
    c.textAlign = "center";
    fit(c, shown, 90, 645);
    c.fillText(shown, 1031, 382);
  }

  function platformName(c, platform) {
    if (platform === "Steam" && steam.complete && steam.naturalWidth) {
      c.drawImage(steam, 712, 729, 318, 103);
      return;
    }
    platformMark(c, 766, 778, platform);
    var words = platform.toUpperCase().split(" ");
    c.fillStyle = WHITE;
    c.textAlign = "left";
    words.forEach(function (word, i) {
      fit(c, word, words.length > 1 ? 36 : 46, 180);
      c.fillText(word, 838, words.length > 1 ? 773 + i * 36 : 795);
    });
  }

  /* The rank and badges sit in the free end of the platform panel. */
  function standing(c) {
    var x = 1056;
    line(c, [[x - 18, 738], [x - 18, 828]], "rgba(208, 38, 47, .55)", 2);
    c.fillStyle = RED;
    font(c, 24, 600);
    spaced(c, "RANK", x, 719, 5);
    c.fillStyle = WHITE;
    c.textAlign = "left";
    /* A long rank goes on two lines rather than shrinking to nothing. */
    var words = data.rank.split(" "), lines = [data.rank];
    font(c, 36);
    if (c.measureText(data.rank).width > 196 && words.length > 1) {
      var half = Math.ceil(words.length / 2);
      lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")];
    }
    var two = lines.length > 1;
    lines.forEach(function (text, i) {
      fit(c, text, two ? 29 : 36, 196);
      c.fillText(text, x, two ? 748 + i * 27 : 763);
    });
    c.fillStyle = GREY;
    var been = data.visited + " of " + data.total + " systems";
    fit(c, been, two ? 20 : 22, 196, 600);
    c.fillText(been, x, two ? 798 : 793);
    var earned = data.badges.filter(function (badge) { return badge.won; }).length;
    var step = Math.min(18, 196 / data.badges.length);
    data.badges.forEach(function (badge, i) { medal(c, x + 8 + i * step, two ? 820 : 817, 8, i < earned); });
  }

  function draw() {
    if (!canvas || !data) { return; }
    var c = canvas.getContext("2d");
    var user = (mine.user || "").trim(), code = (mine.code || "").trim().toUpperCase();
    var platform = PLATFORMS.indexOf(mine.platform) === -1 ? PLATFORMS[0] : mine.platform;
    c.textBaseline = "alphabetic";
    c.fillStyle = "#070203";
    c.fillRect(0, 0, WIDTH, HEIGHT);
    if (backdrop.complete && backdrop.naturalWidth) { c.drawImage(backdrop, 0, 0, WIDTH, HEIGHT); }
    friendCode(c, code);
    platformName(c, platform);
    standing(c);
    var name = user || "Your name here";
    c.fillStyle = user ? WHITE : GREY;
    c.textAlign = "center";
    fit(c, name, 42, 338);
    c.fillText(name, 957, 899);
  }

  /* ---------- the form and the buttons ---------- */
  function file(then) {
    try {
      canvas.toBlob(function (blob) {
        if (blob) { then(new File([blob], "bod-passport.png", { type: "image/png" })); }
      }, "image/png");
    } catch (error) { note.textContent = say("This browser could not make the picture. Take a screenshot instead."); }
  }

  function save() {
    file(function (picture) {
      var link = document.createElement("a");
      link.href = URL.createObjectURL(picture);
      link.download = picture.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(link.href); }, 10000);
      note.textContent = say("Saved to your downloads.");
    });
  }

  function share() {
    file(function (picture) {
      var what = { files: [picture] };
      if (navigator.canShare && navigator.canShare(what)) { navigator.share(what).catch(function () {}); }
      else { note.textContent = say("Sharing pictures is not possible here. Use Save picture."); }
    });
  }

  function node(tag, className, text) {
    var made = document.createElement(tag);
    if (className) { made.className = className; }
    if (text !== undefined) { made.textContent = text; }
    return made;
  }

  function build(holder, inApp) {
    var card = node("div", "card");
    var form = node("div", "card-form");
    FIELDS.forEach(function (field) {
      var label = node("label", null, say(field[1]));
      var input = node("input");
      input.id = "card-" + field[0];
      input.maxLength = field[2];
      input.autocomplete = "off";
      input.spellcheck = false;
      input.value = mine[field[0]] || "";
      input.addEventListener("input", function () { mine[field[0]] = input.value; keep(); draw(); });
      label.appendChild(input);
      form.appendChild(label);
    });
    var label = node("label", null, say("Platform"));
    var select = node("select");
    select.id = "card-platform";
    PLATFORMS.forEach(function (name) { select.appendChild(new Option(name, name)); });
    select.value = PLATFORMS.indexOf(mine.platform) === -1 ? PLATFORMS[0] : mine.platform;
    select.addEventListener("change", function () { mine.platform = select.value; keep(); draw(); });
    label.appendChild(select);
    form.appendChild(label);
    card.appendChild(form);

    canvas = node("canvas", "card-picture");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Your passport card");
    card.appendChild(canvas);

    var row = node("div", "row");
    if (!inApp) {
      [["Save picture", save, "primary"], ["Share picture", share, "chip"]].forEach(function (each) {
        var button = node("button", each[2], say(each[0]));
        button.type = "button";
        button.addEventListener("click", each[1]);
        row.appendChild(button);
      });
    }
    card.appendChild(row);
    note = node("div", "sub", inApp ? say("Take a screenshot to keep your card.") : "");
    note.setAttribute("aria-live", "polite");
    card.appendChild(note);
    card.appendChild(node("div", "sub", say("Made on your device; nothing is sent. Anyone you give the picture to can see your friend code.")));
    holder.appendChild(card);
  }

  /* Draws the card into the holder, building the form the first time. */
  function show(holder, latest, inApp) {
    data = latest;
    if (!canvas) { build(holder, inApp); }
    draw();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(draw); }
  }

  return { show: show };
})();

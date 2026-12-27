"use strict";
/* The passport card: a picture made on this device from what someone types and the badges they have.
   Nothing is sent anywhere. The banner is BoD's own art; everything else is drawn here. */
window.BoDCard = (function () {
  var WIDTH = 1536, HEIGHT = 1024;
  var RED = "#d0262f", WHITE = "#f2eeee", GREY = "#a99c9c";
  var FONT = "'Rajdhani', 'Bahnschrift', 'Roboto Condensed', 'Ubuntu Condensed', 'Arial Narrow', system-ui, sans-serif";
  var PLATFORMS = ["Steam", "GOG", "PlayStation", "Xbox", "Nintendo Switch", "Mac"];
  var CIVILIZATION = "The Brothers of Destruction | BoD";
  var FIELDS = [["user", "NMS username", 28], ["code", "Friend code", 20], ["civ", "Civilization name", 48]];

  var mine = {};
  try { mine = JSON.parse(localStorage.getItem("card") || "{}") || {}; } catch (error) { mine = {}; }

  var banner = new Image();
  var canvas = null, note = null, data = null;
  banner.onload = function () { draw(); };
  banner.src = "banner.jpg";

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

  function box(c, x, y, w, h, label) {
    cut(c, x, y, w, h, 18, "rgba(10, 3, 4, .82)", "rgba(208, 38, 47, .75)");
    font(c, 28, 600);
    c.fillStyle = RED;
    var used = spaced(c, label, x + 46, y + 42, 4);
    line(c, [[x + 14, y + 32], [x + 34, y + 32]], RED, 2);
    line(c, [[x + 58 + used, y + 32], [x + 92 + used, y + 32]], RED, 2);
  }

  function glow(c, x, y, radius, colour) {
    var paint = c.createRadialGradient(x, y, 0, x, y, radius);
    paint.addColorStop(0, colour);
    paint.addColorStop(1, "rgba(0, 0, 0, 0)");
    c.fillStyle = paint;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  /* The same sky every time: a little arithmetic instead of chance. */
  function sky(c) {
    c.fillStyle = "#070203";
    c.fillRect(0, 0, WIDTH, HEIGHT);
    glow(c, 360, 420, 620, "rgba(150, 14, 24, .55)");
    glow(c, 1500, 700, 640, "rgba(150, 14, 24, .50)");
    var seed = 7;
    var next = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 420; i++) {
      c.fillStyle = "rgba(255, 225, 225, " + (0.15 + next() * 0.6).toFixed(2) + ")";
      c.fillRect(next() * WIDTH, next() * HEIGHT, next() < 0.92 ? 1.5 : 3, 1.5);
    }
    /* a dark planet with a red edge, and ridges below it */
    glow(c, 1500, 370, 300, "rgba(255, 40, 50, .45)");
    c.beginPath(); c.arc(1500, 370, 180, 0, Math.PI * 2); c.fillStyle = "#120406"; c.fill();
    c.beginPath(); c.arc(1500, 370, 180, Math.PI * 0.72, Math.PI * 1.68); c.strokeStyle = "#ff4a52"; c.lineWidth = 4; c.stroke();
    [["#2a070b", 880, 120], ["#160305", 950, 80]].forEach(function (ridge) {
      c.beginPath();
      c.moveTo(640, HEIGHT);
      for (var x = 640; x <= WIDTH; x += 32) { c.lineTo(x, ridge[1] - next() * ridge[2] * ((x - 600) / 940)); }
      c.lineTo(WIDTH, HEIGHT);
      c.fillStyle = ridge[0];
      c.fill();
    });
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

  function medal(c, x, y, r) {
    var points = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i - Math.PI / 2;
      points.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    }
    line(c, points, RED, 2.5, true);
    c.fillStyle = "rgba(208, 38, 47, .28)"; c.fill();
    c.beginPath();                                                       // a four-pointed star
    for (var j = 0; j < 8; j++) {
      var b = Math.PI / 4 * j, far = j % 2 ? r * 0.17 : r * 0.62;
      c[j ? "lineTo" : "moveTo"](x + far * Math.cos(b), y + far * Math.sin(b));
    }
    c.closePath(); c.fillStyle = WHITE; c.fill();
  }

  /* One line if it fits, else two of about the same length, broken between words. */
  function wrapped(c, text, width) {
    var words = text.split(/\s+/);
    if (c.measureText(text).width <= width || words.length < 2) { return [text]; }
    var best = null, widest = Infinity;
    for (var i = 1; i < words.length; i++) {
      var two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      var long = Math.max(c.measureText(two[0]).width, c.measureText(two[1]).width);
      if (long < widest) { best = two; widest = long; }
    }
    return best;
  }

  function draw() {
    if (!canvas || !data) { return; }
    var c = canvas.getContext("2d");
    var user = (mine.user || "").trim(), code = (mine.code || "").trim().toUpperCase();
    var civ = (mine.civ === undefined ? CIVILIZATION : mine.civ).trim();
    var platform = PLATFORMS.indexOf(mine.platform) === -1 ? PLATFORMS[0] : mine.platform;
    c.textBaseline = "alphabetic";
    sky(c);
    cut(c, 26, 22, WIDTH - 52, HEIGHT - 44, 34, null, "rgba(208, 38, 47, .8)");
    if (banner.complete && banner.naturalWidth) { c.drawImage(banner, 62, 36, 560, 952); }

    c.fillStyle = WHITE;
    font(c, 78, 500);
    spaced(c, "NO MAN'S SKY", 1070, 132, 16, true);
    font(c, 26, 600);
    c.fillStyle = RED;
    spaced(c, "EXPLORER PASSPORT", 1070, 180, 12, true);

    box(c, 668, 208, 806, 160, "FRIEND CODE");
    c.fillStyle = code ? WHITE : GREY;
    c.textAlign = "center";
    var shown = code || "XXXX-XXXX-XXXXX";
    fit(c, shown, 90, 750);
    c.fillText(shown, 1071, 340);

    box(c, 668, 386, 806, 180, "CIVILIZATION NAME");
    c.fillStyle = WHITE;
    c.textAlign = "left";
    font(c, 54);
    var lines = wrapped(c, civ || "No civilization", 740);
    lines.forEach(function (text, i) {
      fit(c, text, 54, 740);
      c.fillText(text, 710, (lines.length > 1 ? 480 : 508) + i * 60);
    });

    box(c, 668, 584, 396, 142, "PLATFORM");
    platformMark(c, 732, 676, platform);
    c.fillStyle = WHITE; c.textAlign = "left";
    fit(c, platform.toUpperCase(), 48, 260);
    c.fillText(platform.toUpperCase(), 788, 693);

    box(c, 1078, 584, 396, 142, "RANK");
    c.fillStyle = WHITE; c.textAlign = "left";
    fit(c, data.rank, 46, 350);
    c.fillText(data.rank, 1120, 672);
    c.fillStyle = GREY; font(c, 27, 600);
    c.fillText(data.visited + " of " + data.total + " systems visited", 1120, 708);

    var name = user || "Your name here";
    c.fillStyle = user ? WHITE : GREY;
    c.textAlign = "center";
    var size = fit(c, name, 50, 560);
    c.fillText(name, 1071, 782);
    var half = c.measureText(name).width / 2 + 30;
    line(c, [[668, 766], [1071 - half, 766]], RED, 2);
    line(c, [[1071 + half, 766], [1474, 766]], RED, 2);

    var won = data.badges.filter(function (badge) { return badge.won; });
    c.fillStyle = RED; font(c, 24, 600);
    spaced(c, "BADGES " + won.length + " / " + data.badges.length, 1071, 822, 5, true);
    if (!won.length) {
      c.fillStyle = GREY; c.textAlign = "center"; font(c, 30, 500);
      c.fillText("No badges yet", 1071, 878);
    }
    won.forEach(function (badge, i) {
      var x = 668 + (i % 3) * 270, y = 836 + Math.floor(i / 3) * 37;
      medal(c, x + 20, y + 16, 17);
      c.fillStyle = WHITE; c.textAlign = "left";
      fit(c, badge.name, 27, 220, 600);
      c.fillText(badge.name, x + 46, y + 26);
    });

    c.fillStyle = RED; font(c, 20, 600);
    spaced(c, "EXPLORE  /  BUILD  /  SURVIVE  /  TOGETHER", 1071, 986, 4, true);
  }

  /* ---------- the form and the buttons ---------- */
  function file(then) {
    try {
      canvas.toBlob(function (blob) {
        if (blob) { then(new File([blob], "bod-passport.png", { type: "image/png" })); }
      }, "image/png");
    } catch (error) { note.textContent = "This browser could not make the picture. Take a screenshot instead."; }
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
      note.textContent = "Saved to your downloads.";
    });
  }

  function share() {
    file(function (picture) {
      var what = { files: [picture] };
      if (navigator.canShare && navigator.canShare(what)) { navigator.share(what).catch(function () {}); }
      else { note.textContent = "Sharing pictures is not possible here. Use Save picture."; }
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
      var label = node("label", null, field[1]);
      var input = node("input");
      input.id = "card-" + field[0];
      input.maxLength = field[2];
      input.autocomplete = "off";
      input.spellcheck = false;
      input.value = field[0] === "civ" && mine.civ === undefined ? CIVILIZATION : mine[field[0]] || "";
      input.addEventListener("input", function () { mine[field[0]] = input.value; keep(); draw(); });
      label.appendChild(input);
      form.appendChild(label);
    });
    var label = node("label", null, "Platform");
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
        var button = node("button", each[2], each[0]);
        button.type = "button";
        button.addEventListener("click", each[1]);
        row.appendChild(button);
      });
    }
    card.appendChild(row);
    note = node("div", "sub", inApp ? "Take a screenshot to keep your card." : "");
    note.setAttribute("aria-live", "polite");
    card.appendChild(note);
    card.appendChild(node("div", "sub", "Made on your device; nothing is sent. Anyone you give the picture to can see your friend code."));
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

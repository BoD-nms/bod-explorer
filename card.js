"use strict";
/* The passport card: a picture made on this device from what someone types and the badges they have.
   Nothing is sent anywhere. The background is BoD's own picture of the card, with the typed parts
   (friend code, platform, name) painted out; only those and the rank are drawn here. */
window.BoDCard = (function () {
  var WIDTH = 1536, HEIGHT = 1024;
  var RED = "#d0262f", WHITE = "#f2eeee", GREY = "#a99c9c";
  var FONT = "'Rajdhani', 'Bahnschrift', 'Roboto Condensed', 'Ubuntu Condensed', 'Arial Narrow', system-ui, sans-serif";
  var PLATFORMS = ["Steam", "GOG", "PlayStation", "Xbox", "Nintendo Switch", "Mac"];
  /* The platforms' own marks, which belong to those companies. The drawings are from Bootstrap Icons
     (MIT licence, (c) The Bootstrap Authors) and, for GOG, Simple Icons (CC0). Steam's is in steam.webp. */
  var LOGOS = {
    "GOG": [24, "M7.15 15.24H4.36a.4.4 0 0 0-.4.4v2c0 .21.18.4.4.4h2.8v1.32h-3.5c-.56 0-1.02-.46-1.02-1.03v-3.39c0-.56.46-1.02 1.03-1.02h3.48v1.32zM8.16 11.54c0 .58-.47 1.05-1.05 1.05H2.63v-1.35h3.78a.4.4 0 0 0 .4-.4V6.39a.4.4 0 0 0-.4-.4H4.39a.4.4 0 0 0-.41.4v2.02c0 .23.18.4.4.4H6v1.35H3.68c-.58 0-1.05-.46-1.05-1.04V5.68c0-.57.47-1.04 1.05-1.04H7.1c.58 0 1.05.47 1.05 1.04v5.86zM21.36 19.36h-1.32v-4.12h-.93a.4.4 0 0 0-.4.4v3.72h-1.33v-4.12h-.93a.4.4 0 0 0-.4.4v3.72h-1.33v-4.42c0-.56.46-1.02 1.03-1.02h5.61v5.44zM21.37 11.54c0 .58-.47 1.05-1.05 1.05h-4.48v-1.35h3.78a.4.4 0 0 0 .4-.4V6.39a.4.4 0 0 0-.4-.4h-2.03a.4.4 0 0 0-.4.4v2.02c0 .23.18.4.4.4h1.62v1.35H16.9c-.58 0-1.05-.46-1.05-1.04V5.68c0-.57.47-1.04 1.05-1.04h3.43c.58 0 1.05.47 1.05 1.04v5.86zM13.72 4.64h-3.44c-.58 0-1.04.47-1.04 1.04v3.44c0 .58.46 1.04 1.04 1.04h3.44c.57 0 1.04-.46 1.04-1.04V5.68c0-.57-.47-1.04-1.04-1.04m-.3 1.75v2.02a.4.4 0 0 1-.4.4h-2.03a.4.4 0 0 1-.4-.4V6.4c0-.22.17-.4.4-.4H13c.23 0 .4.18.4.4zM12.63 13.92H9.24c-.57 0-1.03.46-1.03 1.02v3.39c0 .57.46 1.03 1.03 1.03h3.39c.57 0 1.03-.46 1.03-1.03v-3.39c0-.56-.46-1.02-1.03-1.02m-.3 1.72v2a.4.4 0 0 1-.4.4v-.01H9.94a.4.4 0 0 1-.4-.4v-1.99c0-.22.18-.4.4-.4h2c.22 0 .4.18.4.4zM23.49 1.1a1.74 1.74 0 0 0-1.24-.52H1.75A1.74 1.74 0 0 0 0 2.33v19.34a1.74 1.74 0 0 0 1.75 1.75h20.5A1.74 1.74 0 0 0 24 21.67V2.33c0-.48-.2-.92-.51-1.24m0 20.58a1.23 1.23 0 0 1-1.24 1.24H1.75A1.23 1.23 0 0 1 .5 21.67V2.33a1.23 1.23 0 0 1 1.24-1.24h20.5a1.24 1.24 0 0 1 1.24 1.24v19.34z"],
    "PlayStation": [16, "M15.858 11.451c-.313.395-1.079.676-1.079.676l-5.696 2.046v-1.509l4.192-1.493c.476-.17.549-.412.162-.538-.386-.127-1.085-.09-1.56.08l-2.794.984v-1.566l.161-.054s.807-.286 1.942-.412c1.135-.125 2.525.017 3.616.43 1.23.39 1.368.962 1.056 1.356M9.625 8.883v-3.86c0-.453-.083-.87-.508-.988-.326-.105-.528.198-.528.65v9.664l-2.606-.827V2c1.108.206 2.722.692 3.59.985 2.207.757 2.955 1.7 2.955 3.825 0 2.071-1.278 2.856-2.903 2.072Zm-8.424 3.625C-.061 12.15-.271 11.41.304 10.984c.532-.394 1.436-.69 1.436-.69l3.737-1.33v1.515l-2.69.963c-.474.17-.547.411-.161.538.386.126 1.085.09 1.56-.08l1.29-.469v1.356l-.257.043a8.45 8.45 0 0 1-4.018-.323Z"],
    "Xbox": [16, "M7.202 15.967a8 8 0 0 1-3.552-1.26c-.898-.585-1.101-.826-1.101-1.306 0-.965 1.062-2.656 2.879-4.583C6.459 7.723 7.897 6.44 8.052 6.475c.302.068 2.718 2.423 3.622 3.531 1.43 1.753 2.088 3.189 1.754 3.829-.254.486-1.83 1.437-2.987 1.802-.954.301-2.207.429-3.239.33m-5.866-3.57C.589 11.253.212 10.127.03 8.497c-.06-.539-.038-.846.137-1.95.218-1.377 1.002-2.97 1.945-3.95.401-.417.437-.427.926-.263.595.2 1.23.638 2.213 1.528l.574.519-.313.385C4.056 6.553 2.52 9.086 1.94 10.653c-.315.852-.442 1.707-.306 2.063.091.24.007.15-.3-.319Zm13.101.195c.074-.36-.019-1.02-.238-1.687-.473-1.443-2.055-4.128-3.508-5.953l-.457-.575.494-.454c.646-.593 1.095-.948 1.58-1.25.381-.237.927-.448 1.161-.448.145 0 .654.528 1.065 1.104a8.4 8.4 0 0 1 1.343 3.102c.153.728.166 2.286.024 3.012a9.5 9.5 0 0 1-.6 1.893c-.179.393-.624 1.156-.82 1.404-.1.128-.1.127-.043-.148ZM7.335 1.952c-.67-.34-1.704-.705-2.276-.803a4 4 0 0 0-.759-.043c-.471.024-.45 0 .306-.358A7.8 7.8 0 0 1 6.47.128c.8-.169 2.306-.17 3.094-.005.85.18 1.853.552 2.418.9l.168.103-.385-.02c-.766-.038-1.88.27-3.078.853-.361.176-.676.316-.699.312a12 12 0 0 1-.654-.319Z"],
    "Nintendo Switch": [16, "M9.34 8.005c0-4.38.01-7.972.023-7.982C9.373.01 10.036 0 10.831 0c1.153 0 1.51.01 1.743.05 1.73.298 3.045 1.6 3.373 3.326.046.242.053.809.053 4.61 0 4.06.005 4.537-.123 4.976-.022.076-.048.15-.08.242a4.14 4.14 0 0 1-3.426 2.767c-.317.033-2.889.046-2.978.013-.05-.02-.053-.752-.053-7.979m4.675.269a1.62 1.62 0 0 0-1.113-1.034 1.61 1.61 0 0 0-1.938 1.073 1.9 1.9 0 0 0-.014.935 1.63 1.63 0 0 0 1.952 1.107c.51-.136.908-.504 1.11-1.028.11-.285.113-.742.003-1.053M3.71 3.317c-.208.04-.526.199-.695.348-.348.301-.52.729-.494 1.232.013.262.03.332.136.544.155.321.39.556.712.715.222.11.278.123.567.133.261.01.354 0 .53-.06.719-.242 1.153-.94 1.03-1.656-.142-.852-.95-1.422-1.786-1.256 M3.425.053a4.14 4.14 0 0 0-3.28 3.015C0 3.628-.01 3.956.005 8.3c.01 3.99.014 4.082.08 4.39.368 1.66 1.548 2.844 3.224 3.235.22.05.497.06 2.29.07 1.856.012 2.048.009 2.097-.04.05-.05.053-.69.053-7.94 0-5.374-.01-7.906-.033-7.952-.033-.06-.09-.063-2.03-.06-1.578.004-2.052.014-2.26.05Zm3 14.665-1.35-.016c-1.242-.013-1.375-.02-1.623-.083a2.81 2.81 0 0 1-2.08-2.167c-.074-.335-.074-8.579-.004-8.907a2.85 2.85 0 0 1 1.716-2.05c.438-.176.64-.196 2.058-.2l1.282-.003v13.426Z"],
    "Mac": [16, "M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516s1.52.087 2.475-1.258.762-2.391.728-2.43m3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422s1.675-2.789 1.698-2.854-.597-.79-1.254-1.157a3.7 3.7 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56s.625 1.924 1.273 2.796c.576.984 1.34 1.667 1.659 1.899s1.219.386 1.843.067c.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758q.52-1.185.473-1.282"]
  };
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

  function platformMark(c, x, y, name) {
    var logo = LOGOS[name];
    if (!logo) { return; }
    var size = 90;
    c.save();
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / logo[0], size / logo[0]);
    c.fillStyle = WHITE;
    c.fill(new Path2D(logo[1]));
    c.restore();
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
  /* A friend code is XXXX-XXXX-XXXXX. Only its letters and numbers are typed; the dashes come by
     themselves, and the cursor stays where the person was. */
  function dashed(text) {
    var plain = text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 13);
    return [plain.slice(0, 4), plain.slice(4, 8), plain.slice(8)].filter(Boolean).join("-");
  }

  function addDashes(input) {
    var cursor = input.selectionStart;
    var typed = dashed(input.value.slice(0, cursor)).replace(/-/g, "").length;    // letters before it
    input.value = dashed(input.value);
    var at = 0;
    for (var seen = 0; at < input.value.length && seen < typed; at++) { if (input.value[at] !== "-") { seen++; } }
    input.setSelectionRange(at, at);
  }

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
    file(function (picture) { navigator.share({ files: [picture] }).catch(function () {}); });
  }

  /* Puts the picture on the clipboard, to paste into Discord. The picture is promised rather than
     waited for, so the browser still sees this as the person's own press. */
  function copyPicture() {
    var failed = function () { note.textContent = say("This browser could not copy the picture. Use Save picture."); };
    var drawn = new Promise(function (done, fail) {
      canvas.toBlob(function (blob) { if (blob) { done(blob); } else { fail(); } }, "image/png");
    });
    try {
      navigator.clipboard.write([new ClipboardItem({ "image/png": drawn })])
        .then(function () { note.textContent = say("Copied. Paste it in Discord with Ctrl+V."); }, failed);
    } catch (error) { failed(); }
  }

  /* A button is only shown where what it does is possible: most computers cannot share a file. */
  function canCopy() { return !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write); }

  function canShare() {
    try {
      return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "card.png", { type: "image/png" })] }));
    } catch (error) { return false; }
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
      if (field[0] === "code") {
        input.maxLength = 24;                     // room to paste one written with spaces
        input.placeholder = "XXXX-XXXX-XXXXX";
        input.setAttribute("autocapitalize", "characters");
        input.value = dashed(input.value);
      }
      input.addEventListener("input", function () {
        if (field[0] === "code") { addDashes(input); }
        mine[field[0]] = input.value;
        keep();
        draw();
      });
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
      var choices = [["Save picture", save, "primary"]];
      if (canCopy()) { choices.push(["Copy picture", copyPicture, "chip"]); }
      if (canShare()) { choices.push(["Share picture", share, "chip"]); }
      choices.forEach(function (each) {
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

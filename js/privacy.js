// The page behind privacy.html: shows the privacy statement (data/privacy-en.js).
(function () {
  const P = window.PRIVACY, mail = t => t.replaceAll(P.mail, `<a href="mailto:${P.mail}">${P.mail}</a>`);
  document.getElementById('text').innerHTML = `<h1>Privacy statement</h1><p class="date">Ysmund · ${P.date}</p><p>${P.intro}</p>` +
    P.parts.map(p => `<h2>${p.title}</h2>${p.items.map(t => `<p>${mail(t)}</p>`).join('')}`).join('') + '<p><a href="./">To the game</a></p>';
})();

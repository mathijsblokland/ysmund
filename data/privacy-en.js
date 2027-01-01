// The privacy statement. One text for two places: in the game (Menu > Privacy statement, and at Your account) and on the
// web (privacy.html, so play.ysmund.app/privacy). It must be TRUE to the code: change what the game keeps, sends or
// deletes, and change this text too. Then raise `version`: the database remembers which one a player saw when signing in.
// tests/privacy.test.js checks what a machine can check.
window.PRIVACY = {
  version: '2026-12-31.2',
  date: '31 December 2026',
  who: 'M.S. Blokland',
  mail: 'privacy@ysmund.app',
  intro: 'Ysmund is a game, not a way to collect data. You can play the whole story without an account. No ads, no trackers, and we sell nothing about you. This page tells you what we do keep, why, and what you can do about it.',
  parts: [
    { title: 'Who is responsible', items: [
      'Ysmund is made by <b>M.S. Blokland</b> in the Netherlands, who is responsible for your data. Questions, or a request about your data? Write to <b>privacy@ysmund.app</b>.'
    ] },
    { title: 'If you play without an account', items: [
      '<b>Your hero stays on your device.</b> The game saves your heroes and settings in your browser or in the app. We cannot see them there. Clear your browser or remove the app, and they are gone.',
      '<b>Numbers about your heroes.</b> Versions of the game with accounts count how heroes are doing: folk, class, origin, level, day, place, crowns, time played, how far the story went and how often you did things such as fighting or trading. They go with a random number made for this only, never with a name. The game tells you before it starts. Switch it off in the menu with <b>Count my heroes</b>.',
      '<b>When the game breaks.</b> Then it tells us what went wrong, where in the code and in which scene, the version of the game and the kind of browser or phone. Not who you are, not the name of your hero and not your save. The switch <b>Count my heroes</b> turns this off too.',
      '<b>Your IP address.</b> Every website needs it to send you the page, so the services that put the game online see it. We do not use it to find out who you are.'
    ] },
    { title: 'If you make an account', items: [
      '<b>Your email address</b>, to send you a code when you sign in. We send you no advertising.',
      '<b>If you sign in with Apple</b>: your email address, or one that Apple makes to hide it, and a number by which we know that it is you. We do not ask for your name.',
      '<b>Your heroes</b>: the whole save, with the name you gave them, and a few earlier saves of each.',
      '<b>About your account</b>: when you made it, when you signed in, that you said you are 16 or older, and which version of this statement was there.',
      '<b>About signing in</b>: your IP address and the kind of browser or phone, to keep your account safe.',
      '<b>When the game breaks</b>: the same as without an account, and not tied to your account. Switch it off in the menu with <b>Tell us when it breaks</b>.',
      'You need none of this to play. Without an email address or Apple we cannot make an account, that is all.'
    ] },
    { title: 'Why we may do this', items: [
      '<b>Your account and your heroes online</b>: because you ask us to keep them. Without this data we cannot (the law calls this performing a contract).',
      '<b>Numbers about heroes</b>, with and without an account: because we want to make the game better, and look at it in a way that touches you as little as possible (a legitimate interest). For an account we take the same kind of numbers from the heroes you keep online. You can object: see “Your rights”.',
      '<b>When the game breaks</b>: because we want to find and repair faults (a legitimate interest). You can switch it off.',
      '<b>Popular names of heroes</b>: we see a name in that list only when at least five players chose it (the same legitimate interest).',
      '<b>Safety and backups</b>: to keep robots out and to repair things that break (a legitimate interest).',
      'No computer takes decisions about you with this data.'
    ] },
    { title: 'Who else sees it', items: [
      'Only the maker of the game can open the database, and looks at one hero when you send its <b>hero code</b> and ask for help.',
      'These services work for us:',
      '<b>Supabase</b> runs the database and signing in. The database is in Frankfurt, Germany.',
      '<b>Cloudflare</b> puts the game online, sends the email with your code, checks that a person and not a robot asks for it, and stores the backups. The backups are stored in the European Union.',
      '<b>GitHub</b> makes the backup every night on a computer that is wiped afterwards, and also puts a copy of the game online.',
      '<b>Apple</b>, only when you sign in with Apple or use the iPhone app. Apple has a privacy statement of its own.',
      'These are international companies, with offices in the United States too. So data can be handled outside the European Union, for example when they send an email or make a backup. The law asks for extra protection then, such as standard contracts of the European Commission. Ask us if you want to know more about them.',
      'We give your data to nobody else, unless the law makes us.'
    ] },
    { title: 'How long we keep it', items: [
      '<b>Your account and heroes</b>: until you delete them. Of every hero we also keep at most ten earlier saves: five daily ones, and five that you did not choose.',
      '<b>After you delete your account</b>: your address and heroes are gone at once. For at least 45 days we remember only the number the account had, so that a backup does not bring you back by accident.',
      '<b>Backups</b>: 30 days, encrypted. What you deleted is gone from them after that.',
      '<b>Numbers without an account</b>: as long as we work on the game, or until you switch counting off or delete the hero.',
      '<b>Faults</b>: until 30 days after a fault last happened, or sooner when it is solved.',
      '<b>What stays</b>: when you delete a hero or your account, or switch counting off, we keep a few rounded numbers and the week. No name, no address, and nothing that leads back to you.',
      '<b>Your email to us</b>: until your question is answered.'
    ] },
    { title: 'Younger than 16', items: [
      'You can play without an account. An account is only for players of 16 and older. Do you think that a younger child made one? Write to us and we delete it.'
    ] },
    { title: 'Your rights', items: [
      'You can ask us to <b>see</b> your data, to <b>correct</b> or <b>delete</b> it, to <b>use it less</b>, or to give you <b>a copy</b> to take with you. You can also <b>object</b> to the numbers, the faults and the backups.',
      'Much of it you do yourself: <b>Delete my account</b> is on the page of your account, and <b>Count my heroes</b> or <b>Tell us when it breaks</b> is in the menu.',
      'For the rest, write to <b>privacy@ysmund.app</b>, if you can from the address of your account. You get an answer within a month. Without an account, send your hero code too: we cannot find your numbers without it.',
      'Not happy with our answer? You can complain to the privacy authority of your country. In the Netherlands that is the Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl).'
    ] },
    { title: 'On your device', items: [
      'The game uses no cookies to follow you. It keeps your heroes, your settings, whether you are signed in and a copy of the game on your device, because it needs them to work, and the random number for counting heroes.',
      'When you ask for a sign-in code, Cloudflare looks at your browser for a moment to see whether you are a person.'
    ] },
    { title: 'When this changes', items: [
      'If the game starts to keep something else, we change this page first, with a new date. If it matters for you, the game tells you.'
    ] }
  ]
};

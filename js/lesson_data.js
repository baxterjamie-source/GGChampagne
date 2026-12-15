/* Lesson content: one object per week. Engine: lessons.js. Rules: reveal_app/FRENCH_LESSONS.md.
   SECRECY: everything in this file ships to her phone. Only add a lesson here if it can't spoil a locked
   reveal, or once lessons sit behind the reveal gate (not built yet).

   Objects: g: 'f' | 'm' gives the gender when the article doesn't show it (l'église).
   Choice options: a string, or { t: 'the option', why: 'why it is / isn't right, and when you would say it' }.
   Every option should have a why: she can tap them all, even after finding the right one. */
'use strict';

const LESSONS = [
  {
    week: 0, unlock: '2026-12-25T07:00:00', scene: 'terrasse', music: 'accordion',
    titleFr: 'Bonsoir !', titleEn: 'Greetings and thank-yous',
    dialogueView: { x: 320, y: 170, w: 680, h: 425 },
    // v1.126: Cliquot, the lost poodle (cliquot.js), on the tiles between J's chair and Henri; S & J on her left
    cliquot: { x: 715, ground: 616, size: 130, sj: 'left', from: 'right' },

    // Step 1: the scene. Tappable things, each linked to a phrase.
    objects: [
      { id: 'soleil', fr: 'le soleil', en: 'the sun', hint: 'luh soh-LAY', link: { fr: 'Bonjour !', en: 'Hello! (in the daytime)' } },
      { id: 'lune', fr: 'la lune', en: 'the moon', hint: 'lah LÜN', tip: 'The French "u" has no English twin. Push your lips forward into a tight "oo" and hold them there, but keep your tongue high and forward, where it sits for "ee". Neither "loon" nor "lean": something in between.', link: { fr: 'Bonsoir !', en: 'Good evening!' } },
      { id: 'serveur', fr: 'le serveur', en: 'the waiter', hint: 'luh sair-VUR', tip: 'His name is Henri, but French waiters don\'t introduce themselves the way North American servers do. Call him « Monsieur ! » (a waitress « Madame ! »), never « garçon ». Waiting tables is a proper profession in France: friendly, a little formal.', link: { fr: "Monsieur, s'il vous plaît !", en: 'Excuse me! (to call the waiter, never "garçon")' } },
      { id: 'table', fr: 'la table', en: 'the table', hint: 'lah TAH-bl', link: { fr: "Une table pour deux, s'il vous plaît.", en: 'A table for two, please.' } },
      { id: 'chaise', fr: 'la chaise', en: 'the chair', hint: 'lah SHEZ' },
      { id: 'bouteille', fr: 'la bouteille', en: 'the bottle', hint: 'lah boo-TAY', link: { fr: 'Une bouteille de champagne', en: 'A bottle of champagne' } },
      { id: 'verre', fr: 'la flûte', en: 'the champagne flute', hint: 'lah FLÜT', link: { fr: 'Santé !', en: 'Cheers! (literally "health")' } },
      { id: 'eglise', fr: "l'église", g: 'f', en: 'the church', hint: 'lay-GLEEZ', tip: 'Every village in Champagne has one. The bells ring the hours, even across the vines.', link: { fr: "C'est magnifique !", en: "It's beautiful!" } },
      { id: 'terrasse', fr: 'la terrasse', en: 'the terrace', hint: 'lah teh-RASS', tip: 'Sitting outside at a café or restaurant is "en terrasse".', link: { fr: 'On peut s\'asseoir en terrasse ?', en: 'Can we sit outside?' } },
      // v1.128: Cliquot replaces the awning (now a bonus word, VOCAB.store); her tap shape follows her (cliquot.js)
      { id: 'chien', fr: 'le chien', en: 'the dog', hint: 'luh SHYAN', tip: 'A little poodle is « un caniche ». She\'s a girl, so strictly « une chienne », but « le chien » works for any dog. Pink collar, no tag… whose is she?', link: { fr: 'Ce petit chien nous suit !', en: 'This little dog is following us!' } },
      { id: 'guirlande', fr: 'la guirlande', en: 'the string of lights', hint: 'lah geer-LAHND', tip: 'In full: "une guirlande lumineuse". At Christmas, "une guirlande" is also tinsel.', link: { fr: 'Quelle belle soirée !', en: 'What a lovely evening!' } },
    ],

    // Step 2: a short exchange in the scene. who: 'serveur' | 'vous'. pose: which pictures to show from that line on
    // (sj: table | ordering | cheers; serveur: tray | bow). Each step starts on { sj: 'table', serveur: 'tray' }.
    dialogue: [
      { who: 'serveur', fr: 'Bonsoir, madame. Bonsoir, monsieur !', en: 'Good evening, madam. Good evening, sir!', pose: { sj: 'ordering', serveur: 'tray' } },
      { who: 'vous', fr: "Bonsoir ! Deux coupes de champagne, s'il vous plaît.", en: 'Good evening! Two glasses of champagne, please.', tip: 'In a bar, a glass of champagne is "une coupe", whatever the shape of the glass.' },
      { who: 'serveur', fr: 'Voilà, madame.', en: 'Here you are, madam.', pose: { sj: 'table', serveur: 'bow' } },
      { who: 'vous', fr: 'Merci beaucoup !', en: 'Thank you very much!' },
      { who: 'serveur', fr: 'Je vous en prie. Bonne soirée !', en: "You're welcome. Have a lovely evening!" },
      // v1.126: the Cliquot storyline begins: a little poodle has followed them onto the terrace (DESIGN.md)
      // v1.133 (the user): say she's following us, and ask whose she is rather than "is this your dog?"
      { who: 'vous', fr: "Pardon, monsieur… Ce petit chien nous suit ! Vous savez à qui il est ?", en: 'Excuse me… This little dog is following us! Do you know whose dog he is?', pose: { cliquot: 'stranger' }, tip: '« Il nous suit » = he\'s following us (from « suivre », to follow). « Vous savez… ? » = do you know…? « À qui ? » = whose? (literally "to whom?").' },
      { who: 'serveur', fr: "Non, madame, je ne sais pas. Ce n'est pas mon chien !", en: "No, madam, I don't know. It's not my dog!", pose: { cliquot: 'sj' }, tip: 'To say "not", French wraps the verb: « je NE sais PAS », « ce N\'est PAS ». « Je sais » → « Je ne sais pas ».' },
      { who: 'vous', fr: 'Santé !', en: 'Cheers!', pose: { sj: 'cheers' } },
    ],

    // Step 3: phrase cards.
    cards: [
      { emoji: '☀️', en: 'Hello / Good morning', fr: 'Bonjour', hint: 'bohn-ZHOOR', tip: 'Always say "Bonjour, madame / monsieur" as you walk into a shop. Skipping it comes across as rude in France.' },
      { emoji: '🌙', en: 'Good evening', fr: 'Bonsoir', hint: 'bohn-SWAHR', tip: 'Switch from bonjour to bonsoir at around 6 pm.' },
      { emoji: '💛', en: 'Thank you very much', fr: 'Merci beaucoup', hint: 'mair-SEE boh-KOO' },
      { emoji: '🎀', en: 'Please', fr: "S'il vous plaît", hint: 'seel voo PLAY', tip: 'Literally "if it pleases you". Add it to everything!' },
      { emoji: '😊', en: "You're welcome", fr: 'Je vous en prie', hint: 'zhuh vooz ahn PREE', tip: 'The polite reply to "merci". Casual version: "De rien".' },
      { emoji: '👋', en: 'Goodbye', fr: 'Au revoir', hint: 'oh ruh-VWAHR' },
      { emoji: '✨', en: 'Have a lovely evening', fr: 'Bonne soirée', hint: 'bun swah-RAY' },
      { emoji: '🥂', en: 'Cheers!', fr: 'Santé !', hint: 'sahn-TAY', tip: 'Look each other in the eye as you clink, or it\'s seven years of bad luck!' },
      { emoji: '🐩', en: 'This little dog is following us! Do you know whose he is?', fr: 'Ce petit chien nous suit ! Vous savez à qui il est ?', hint: 'suh puh-TEE SHYAN noo SWEE ! voo sah-VAY ah KEE eel AY', tip: 'Our little poodle (« le caniche ») has no tag. Keep asking: someone in Champagne must know her!' },
      { emoji: '🐢', en: "Sorry, I didn't catch that. Could you repeat, please?", fr: "Pardon, je n'ai pas bien compris. Pourriez-vous répéter, s'il vous plaît ?", hint: 'par-DOHN, zhuh nay pah byan kohm-PREE. poo-ree-AY voo ray-pay-TAY, seel voo PLAY', tip: 'The most useful sentence of the trip! Add « plus lentement » to ask them to go more slowly. And here, tap 🐢 to hear any phrase slowly.' },
      // v1.27: names, and how the French use them (every character in the lessons now has one)
      { emoji: '🙋', en: "What's your name?", fr: 'Comment vous appelez-vous ?', hint: 'koh-MAHN voo zah-play VOO', tip: 'Polite and warm at the END of a nice exchange (with a waiter, a guide). With officials, just « madame » / « monsieur ».' },
      { emoji: '🤝', en: "My name is Stephanie. Pleased to meet you!", fr: "Je m'appelle Stephanie. Enchantée !", hint: 'zhuh mah-PEL steh-fah-NEE. ahn-shahn-TAY', tip: 'A man says « Enchanté » (same sound). When someone says « Appelez-moi Thomas » (call me Thomas), you can use their first name.',
        alts: [   // review wrong answers: every one has « Stephanie » in it, so the name gives nothing away
          { t: "Elle s'appelle Stephanie. Enchantée !", why: '« Elle s\'appelle » = HER name is: for introducing someone else. About yourself: « Je m\'appelle ».' },
          { t: "Comment vous appelez-vous, Stephanie ?", why: 'That asks someone ELSE their name: « What\'s your name, Stephanie? »' },
          { t: "Je suis appelle Stephanie. Enchantée !", why: 'No « suis » here: just « je m\'appelle » (literally "I call myself").' },
          { t: "Je m'appelle Stephanie. Bon appétit !", why: '« Bon appétit » = enjoy your meal. Pleased to meet you is « Enchantée ».' },
        ] },
    ],

    // Step 4: quiz. Review questions from earlier weeks are added automatically.
    quiz: [
      { type: 'tap', prompt: 'Touchez la lune.', en: 'Tap the right thing in the picture.', answer: 'lune', why: 'La lune: the moon. Time to say « bonsoir » !' },
      { type: 'choice', prompt: 'It\'s 8 pm. You walk into the restaurant. You say…', options: [
        { t: 'Bonjour !', why: '« Bonjour » is for the daytime, until about 6 pm. At 8 pm it sounds a little off.' },
        { t: 'Bonsoir !', why: 'After about 6 pm it\'s « bonsoir ». Add « madame » or « monsieur » to be extra polite.' },
        { t: 'Bonne nuit !', why: '« Bonne nuit » is only for saying goodnight, as you go to bed or leave very late. Never as a hello.' },
      ], answer: 'Bonsoir !' },
      { type: 'choice', prompt: 'Le serveur : « Voilà, madame. »', en: 'He sets down your champagne. You say…', options: [
        { t: 'Merci beaucoup !', why: 'Thank you very much! The natural reply when something is handed to you.' },
        { t: 'Au revoir !', why: '« Au revoir » is goodbye: for when you leave, not when your champagne arrives.' },
        { t: 'Je vous en prie.', why: '« Je vous en prie » means you\'re welcome. That\'s HIS line, after your « merci ».' },
      ], answer: 'Merci beaucoup !' },
      { type: 'order', prompt: 'Two glasses of champagne, please.', en: 'Tap the words in order.', words: ['Deux', 'coupes', 'de', 'champagne,', "s'il", 'vous', 'plaît.'], why: '« Une coupe » is the bar word for a glass of champagne. « S\'il vous plaît » always comes at the end, like "please".',
        hints: [
          { about: ['Deux', 'coupes'], t: 'Numbers go in front of the noun, just as in English: « deux coupes » (two glasses).' },
          { about: ['de', 'champagne,'], t: '« De » joins the glass to what\'s in it: « une coupe DE champagne », a glass OF champagne.' },
          { about: ["s'il", 'vous', 'plaît.'], t: '« S\'il vous plaît » is one fixed block, always s\'il · vous · plaît, and it goes at the end, like "please".' },
        ] },
      { type: 'choice', prompt: 'Someone says « Merci ! » to you. You reply…', options: [
        { t: 'Je vous en prie.', why: 'The polite "you\'re welcome". With friends, « de rien » works too.' },
        { t: "S'il vous plaît.", why: '« S\'il vous plaît » is please: for asking for something. (In Belgium it can also mean "you\'re welcome", but not in France.)' },
        { t: 'Santé !', why: '« Santé ! » is cheers: for clinking glasses.' },
      ], answer: 'Je vous en prie.' },
      // v1.27: listening questions added (hear it first, the words appear once it's understood)
      { type: 'listen', who: 'serveur', line: 'Je vous en prie. Bonne soirée !', lineEn: "You're welcome. Have a lovely evening!",
        prompt: 'You thanked the waiter. What does he say?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "You're welcome. Have a lovely evening!", why: '« Je vous en prie » = you\'re welcome; « Bonne soirée » = have a good evening.' },
        { t: 'Please, sit down. Good evening!', why: '« Asseyez-vous » would be "sit down". He said « Je vous en prie ».' },
        { t: 'See you tomorrow morning!', why: 'That would be « À demain matin ! ».' },
      ], answer: "You're welcome. Have a lovely evening!" },
      { type: 'listen', who: 'serveur', reply: true, line: 'Bonsoir, madame. Bonsoir, monsieur !', lineEn: 'Good evening, madam. Good evening, sir!',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: "Bonsoir ! Deux coupes de champagne, s'il vous plaît.", why: 'Greet him back, then order: just right.' },
        { t: "Bonjour ! Deux coupes de champagne, s'il vous plaît.", why: 'After about 6 pm it\'s « bonsoir »: he said « bonsoir », so answer the same.' },
        { t: "Bonne nuit ! Deux coupes de champagne, s'il vous plaît.", why: '« Bonne nuit » is only for going to bed, never a hello.' },
      ], answer: "Bonsoir ! Deux coupes de champagne, s'il vous plaît." },
    ],

    // Step 5: saved to her "À dire" list, to say aloud later.
    sayIt: [
      { fr: 'Bonsoir, madame !', en: 'Good evening, madam!', hint: 'bohn-SWAHR, mah-DAM' },
      { fr: "Deux coupes de champagne, s'il vous plaît.", en: 'Two glasses of champagne, please.', hint: 'duh KOOP duh shahm-PAN-yuh, seel voo PLAY' },
      { fr: 'Merci beaucoup !', en: 'Thank you very much!', hint: 'mair-SEE boh-KOO' },
      { fr: 'Santé !', en: 'Cheers!', hint: 'sahn-TAY' },
      { fr: "Pardon, je n'ai pas bien compris. Pourriez-vous répéter, s'il vous plaît ?", en: "Sorry, I didn't catch that. Could you repeat, please?", hint: 'par-DOHN, zhuh nay pah byan kohm-PREE. poo-ree-AY voo ray-pay-TAY' },
    ],
  },

  {
    week: 1, unlock: '2027-01-01T07:00:00', scene: 'restaurant', music: 'accordion',
    titleFr: 'Au restaurant', titleEn: 'Menus, the bill and the bathroom',
    dialogueView: { x: 110, y: 150, w: 720, h: 450 },
    cliquot: { x: 628, ground: 606, size: 118, sj: 'left', from: 'right' },   // v1.127: between J's chair and Henri

    // a cosy village restaurant at night: each thing linked to a restaurant phrase. The scene shows the meal
    // (the menus, the bill and the card machine appear in the dialogue instead)
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: serveur, table, chaise
      { id: 'casier', fr: 'le casier à vin', en: 'the wine rack', hint: 'luh kah-ZYAY ah VAN', link: { fr: 'Pourriez-vous nous apporter la carte des vins ?', en: 'Could you bring us the wine list?' } },
      { id: 'seau', fr: 'le seau à champagne', en: 'the champagne bucket', hint: 'luh SOH ah shahm-PAN-yuh', tip: '« Seau » sounds exactly like « sot » (silly) and « saut » (a jump). The context tells them apart.', link: { fr: 'Quel champagne rosé nous conseillez-vous ?', en: 'Which rosé champagne do you recommend?' } },
      { id: 'plat', fr: 'le plat', en: 'the dish', hint: 'luh PLAH', tip: '« Le plat principal » is the main course; « le plat du jour » is today\'s special. Tonight: la potée champenoise, the region\'s hearty stew.', link: { fr: 'Quel est votre plat préféré ici ?', en: 'What is your favourite dish here?' } },
      { id: 'ardoise', fr: "l'ardoise", g: 'f', en: 'the chalkboard', hint: 'lar-DWAHZ', tip: 'Bistros chalk the day\'s specials on it. Ask the waiter what he would pick.', link: { fr: "Qu'est-ce que vous nous conseillez ?", en: 'What do you recommend?' } },
      { id: 'carafe', fr: "la carafe d'eau", en: 'the jug of water', hint: 'lah kah-RAHF DOH', tip: 'Tap water is free by law. Ask for « une carafe d\'eau », not « une bouteille d\'eau ».', link: { fr: "Une carafe d'eau, s'il vous plaît.", en: 'A jug of tap water, please.' } },
      { id: 'bougie', fr: 'la bougie', en: 'the candle', hint: 'lah boo-ZHEE', tip: 'A candlelit dinner is « un dîner aux chandelles ».', link: { fr: 'Une table pour deux, s\'il vous plaît.', en: 'A table for two, please.' } },
      { id: 'porte', fr: 'la porte des toilettes', en: 'the door to the toilets', hint: 'lah PORT day twah-LET', link: { fr: "Où sont les toilettes, s'il vous plaît ?", en: 'Where are the toilets, please?' } },
      { id: 'caisse', fr: 'la caisse', en: 'the till', hint: 'lah KESS', link: { fr: 'On paie à la caisse ou à table ?', en: 'Do we pay at the till or at the table?' } },
      { id: 'tablier', fr: "le tablier", en: "the apron", hint: "luh tah-blee-YAY" },
      { id: 'poutres', fr: "les poutres", g: 'f', en: "the beams (the timber)", hint: "lay POOTR", tip: "One beam is « une poutre »; old beams on show are « des poutres apparentes ». Wood itself is « le bois »." },
      { id: 'noeud', fr: "le nœud papillon", en: "the bow tie", hint: "luh NUH pah-pee-YOHN", tip: "Literally a \"butterfly knot\"." },
    ],

    // poses: sj menus | asking | meal | bill; serveur bow | rose | machine. The scene's default is { sj: 'meal', serveur: 'bow' }
    dialogue: [
      { who: 'serveur', fr: 'Bonsoir ! Vous avez choisi ?', en: 'Good evening! Have you chosen?', pose: { sj: 'menus', serveur: 'bow' }, tip: 'It\'s Henri again, from the terrace. You still call him « Monsieur »: in France you don\'t use a waiter\'s first name unless he offers it.' },
      { who: 'vous', fr: "Pas encore. Pourriez-vous nous apporter la carte des vins, s'il vous plaît ?", en: 'Not yet. Could you bring us the wine list, please?', pose: { sj: 'asking' }, tip: '« La carte des vins » is the wine list. « La carte » alone is the menu of dishes, and « le menu » is a fixed-price set meal.' },
      { who: 'serveur', fr: 'Bien sûr, la voici.', en: 'Of course, here it is.' },
      { who: 'vous', fr: 'Merci. Quel champagne rosé nous conseillez-vous ?', en: 'Thank you. Which rosé champagne do you recommend?' },
      { who: 'serveur', fr: 'Le rosé de Veuve Clicquot, madame. Il est délicieux.', en: 'The Veuve Clicquot rosé, madam. It\'s delicious.', pose: { serveur: 'rose' } },
      { who: 'vous', fr: 'Parfait ! Et quel est votre plat préféré ici ?', en: 'Perfect! And what is your favourite dish here?' },
      { who: 'serveur', fr: 'La potée champenoise, sans hésiter !', en: 'The potée champenoise, without a doubt!', tip: 'La potée champenoise: the region\'s hearty stew of pork, sausage, cabbage and vegetables.' },
      { who: 'vous', fr: "Alors deux potées, s'il vous plaît !", en: 'Two potées then, please!' },
      { who: 'serveur', fr: 'Voilà. Bon appétit !', en: 'Here you are. Enjoy your meal!', pose: { sj: 'meal', serveur: 'bow' }, tip: 'Reply with a simple « Merci ! ».' },
      // v1.127: Cliquot (DESIGN.md): the little poodle from the terrace has followed them in
      { who: 'vous', fr: 'Encore elle ! Elle est à qui, cette petite chienne ?', en: 'Her again! Whose is this little dog?', pose: { cliquot: 'stranger' }, tip: '« Être à… » = to belong to: « Elle est à qui ? » = whose is she? « C\'est à moi » = it\'s mine. A female dog is « une chienne ».' },
      { who: 'serveur', fr: "Je ne sais pas, madame… mais elle aime la potée !", en: "I don't know, madam… but she likes the potée!", pose: { cliquot: 'sj' }, tip: 'Dogs are welcome in most French restaurants, as long as they stay quietly under the table.' },
      { who: 'vous', fr: 'Excusez-moi, où sont les toilettes ?', en: 'Excuse me, where are the toilets?' },
      { who: 'serveur', fr: 'Au fond, à droite.', en: 'At the back, on the right.', tip: 'Look at the picture: the door at the back, on the right!' },
      { who: 'vous', fr: "Tout était délicieux ! L'addition, s'il vous plaît.", en: 'Everything was delicious! The bill, please.' },
      { who: 'serveur', fr: 'Merci ! Vous payez par carte ?', en: 'Thank you! Are you paying by card?', pose: { sj: 'bill' } },
      { who: 'vous', fr: 'Oui, par carte. Vous pouvez apporter la machine ?', en: 'Yes, by card. Can you bring the card machine?', tip: 'In France the waiter brings the card machine to the table. It\'s called « la machine » or « le terminal ».' },
      { who: 'serveur', fr: "Je vous l'apporte tout de suite.", en: "I'll bring it right away.", pose: { serveur: 'machine' } },
    ],

    cards: [
      { emoji: '📜', en: 'The menu, please', fr: "La carte, s'il vous plaît.", hint: 'lah KART, seel voo PLAY', tip: '« Le menu » is the fixed-price set meal. The full list of dishes is « la carte ».' },
      { emoji: '🌸', en: 'Which rosé champagne do you recommend?', fr: 'Quel champagne rosé nous conseillez-vous ?', hint: 'kel shahm-PAN-yuh roh-ZAY noo kohn-say-AY VOO', tip: 'In Champagne, sparkling rosé is champagne rosé. Elsewhere in France, ask for « un crémant rosé ».',
        alts: [
          { t: 'Quel champagne blanc nous conseillez-vous ?', why: '« Blanc » = white. Rosé stays « rosé ».' },
          { t: 'Quel champagne rosé préférez-vous ?', why: 'Which rosé do YOU prefer? Close, but « nous conseillez-vous » asks what they recommend for you.' },
          { t: 'Combien coûte le champagne rosé ?', why: 'How much is the rosé champagne?' },
        ] },
      { emoji: '🚻', en: 'Where are the toilets, please?', fr: "Où sont les toilettes, s'il vous plaît ?", hint: 'oo sohn lay twah-LET', tip: '« Les toilettes » is always plural. You may also see « WC ».' },
      { emoji: '💧', en: 'A jug of tap water, please', fr: "Une carafe d'eau, s'il vous plaît.", hint: 'ün kah-RAHF DOH', tip: 'Tap water is free by law. « Une bouteille d\'eau » gets you bottled water, and a bill for it.' },
      { emoji: '😋', en: 'Everything was delicious', fr: 'Tout était délicieux !', hint: 'toot ay-TAY day-lee-SYUH' },
      { emoji: '🧾', en: 'The bill, please', fr: "L'addition, s'il vous plaît.", hint: 'lah-dee-SYOHN, seel voo PLAY', tip: 'The waiter won\'t bring it until you ask: rushing you would be rude.' },
      { emoji: '💳', en: 'By card. Can you bring the machine?', fr: 'Par carte. Vous pouvez apporter la machine ?', hint: 'par KART. voo poo-VAY ah-por-TAY lah mah-SHEEN' },
      { emoji: '☀️', en: 'Can we sit outside?', fr: "On peut s'asseoir en terrasse ?", hint: 'ohn puh sah-SWAHR ahn teh-RASS' },
      { emoji: '🐩', en: 'Whose is she?', fr: 'Elle est à qui ?', hint: 'el ay tah KEE', tip: 'Works for anything: « C\'est à qui, ce sac ? » = whose bag is this? The answer: « C\'est à moi ! »' },
    ],

    quiz: [
      { type: 'choice', prompt: 'You want to see the list of dishes. You ask for…', options: [
        { t: 'La carte', why: 'The full list of dishes. « La carte, s\'il vous plaît. »' },
        { t: 'Le menu', why: '« Le menu » is a fixed-price set meal (starter, main, dessert). Lovely if you want it, but it isn\'t the whole list.' },
        { t: "L'addition", why: '« L\'addition » is the bill, for the end of the meal.' },
      ], answer: 'La carte' },
      // v1.08: four phrases moved here from the flip cards (the user finds putting words in order the most helpful)
      { type: 'order', prompt: 'Could you bring us the wine list?', en: 'Tap the words in order.', words: ['Pourriez-vous', 'nous', 'apporter', 'la', 'carte', 'des', 'vins ?'], why: '« Pourriez-vous… ? » (could you…?) is the politest way to ask for anything. « La carte des vins » is the wine list.',
        hints: [
          { about: ['Pourriez-vous'], t: 'A polite question can start with the verb itself: « Pourriez-vous… ? » (Could you…?).' },
          { about: ['nous', 'apporter'], t: '« Nous » (us) goes BEFORE the verb it belongs to: « nous apporter », bring us. Never « apporter nous ».' },
          { about: ['la', 'carte', 'des', 'vins ?'], t: 'The thing you want comes last: « la carte des vins », the list OF THE wines (« des » = of the).' },
        ] },
      { type: 'tap', prompt: 'Touchez le seau à champagne.', en: 'Tap the right thing in the picture.', answer: 'seau', why: 'Le seau à champagne, keeping the rosé cold.' },
      { type: 'order', prompt: 'What is your favourite dish here?', en: 'Tap the words in order.', words: ['Quel', 'est', 'votre', 'plat', 'préféré', 'ici ?'], why: 'Like the colour in « champagne rosé », « préféré » comes after the noun: « votre plat préféré ».',
        hints: [
          { about: ['Quel', 'est'], t: '« Quel est… ? » (What is…?) opens the question.' },
          { about: ['votre', 'plat', 'préféré'], t: 'Most describing words come AFTER the noun in French: « plat préféré » (dish favourite). « Votre » (your) stays in front.' },
          { about: ['ici ?'], t: '« Ici » (here) goes at the very end, as in English.' },
        ] },
      { type: 'order', prompt: 'Where are the toilets, please?', en: 'Tap the words in order.', words: ['Où', 'sont', 'les', 'toilettes,', "s'il", 'vous', 'plaît ?'], why: '« Les toilettes » is plural, so it\'s « où SONT », not « où est ».',
        hints: [
          { about: ['Où', 'sont'], t: 'The question word first, then the verb: « Où sont… ? » (Where are…?).' },
          { about: ['les', 'toilettes,'], t: '« Les » (the) sits right in front of its noun: « les toilettes ».' },
          { about: ["s'il", 'vous', 'plaît ?'], t: '« S\'il vous plaît » is one fixed block, always s\'il · vous · plaît, and it goes at the end.' },
        ] },
      { type: 'tap', prompt: 'Au fond, à droite. Touchez la porte des toilettes.', en: 'At the back, on the right. Tap the right thing in the picture.', answer: 'porte', why: 'La porte des toilettes: at the back, on the right, just as the waiter said.' },
      { type: 'tap', prompt: 'Touchez la caisse.', en: 'Tap the right thing in the picture.', answer: 'caisse', why: 'La caisse: the till. « On paie à la caisse ou à table ? »' },
      { type: 'order', prompt: 'Do we pay at the till or at the table?', en: 'Tap the words in order.', words: ['On', 'paie', 'à', 'la', 'caisse', 'ou', 'à', 'table ?'], why: '« On » (one / we) is how the French say "we" in everyday speech. « À table » needs no « la ».',
        hints: [
          { about: ['On', 'paie'], t: 'Who, then the verb: « On paie » (we pay). A spoken French question can keep the normal order and simply rise in tone at the end.' },
          { about: ['à', 'la', 'caisse', 'ou', 'table ?'], t: 'Two places joined by « ou » (or): « à la caisse » OU « à table ». Each place gets its own « à ».' },
        ] },
      { type: 'order', prompt: 'What do you recommend?', en: 'Tap the words in order.', words: ["Qu'est-ce", 'que', 'vous', 'nous', 'conseillez ?'], why: '« Qu\'est-ce que » starts a "what" question. « Vous nous conseillez » = you advise us.',
        hints: [
          { about: ["Qu'est-ce", 'que'], t: '« Qu\'est-ce que » (what) always opens the question, as one block.' },
          { about: ['vous', 'nous', 'conseillez ?'], t: 'First who is doing it (« vous », you), then who it\'s for (« nous », us), then the verb: « vous nous conseillez », you advise us. « Nous » and « vous » as the object sit BEFORE the verb, not after it as in English.' },
        ] },
      { type: 'choice', prompt: 'You would like free tap water. You say…', options: [
        { t: "Une carafe d'eau, s'il vous plaît.", why: 'A jug of tap water: free in every French restaurant.' },
        { t: "Une bouteille d'eau, s'il vous plaît.", why: 'That gets you a bottle of mineral water, and it goes on the bill. Fine if you want sparkling (« de l\'eau gazeuse »).' },
        { t: "Un verre de vin, s'il vous plaît.", why: 'A glass of wine! Also a good idea, but not water.' },
      ], answer: "Une carafe d'eau, s'il vous plaît." },
      { type: 'choice', prompt: 'The meal is over. To get the bill you say…', options: [
        { t: "L'addition, s'il vous plaît.", why: 'The bill, please. The waiter won\'t bring it until you ask.' },
        { t: "La carte, s'il vous plaît.", why: 'That brings the menu back. Handy if you want dessert!' },
        { t: 'Tout était délicieux !', why: 'Everything was delicious! A lovely thing to say, but it doesn\'t ask for the bill. Say it first, then ask.' },
      ], answer: "L'addition, s'il vous plaît." },
      { type: 'choice', prompt: 'Le serveur : « Vous payez par carte ? »', en: 'You\'ll pay by card. You say…', options: [
        { t: 'Oui, vous pouvez apporter la machine ?', why: 'Yes, can you bring the machine? He\'ll bring the card terminal to your table.' },
        { t: 'On paie à la caisse ?', why: 'Do we pay at the till? A good question in a café, but he has just offered to take your card at the table.' },
        { t: 'Oui, vous pouvez apporter la carte ?', why: 'Here « la carte » is the menu! The card terminal is « la machine ».' },
      ], answer: 'Oui, vous pouvez apporter la machine ?' },
      { type: 'order', prompt: 'Which rosé champagne do you recommend?', en: 'Tap the words in order.', words: ['Quel', 'champagne', 'rosé', 'nous', 'conseillez-vous ?'], why: 'In French the colour comes after the noun: « champagne rosé », « vin rouge ». « Nous conseillez-vous » = do you advise us.',
        hints: [
          { about: ['champagne', 'rosé'], t: 'Colours come AFTER the noun in French: « champagne rosé », « vin rouge », « robe rose ». (Only a few short, common words like « bon », « beau », « petit » go before.)' },
          { about: ['Quel'], t: '« Quel » (which) goes right in front of the noun it asks about: « Quel champagne… ? »' },
          { about: ['nous', 'conseillez-vous ?'], t: '« Nous » (us) sits BEFORE the verb: « nous conseillez-vous ? », do you advise us? The « -vous » is joined on with a dash because the question is turned around.' },
        ] },
      { type: 'listen', who: 'serveur', line: 'Au fond, à droite.', lineEn: 'At the back, on the right.',
        prompt: 'You asked for the toilets. Where are they?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'At the back, on the right', why: '« Au fond » = at the back; « à droite » = on the right.' },
        { t: 'At the front, on the left', why: 'Left is « à gauche »; the front is « devant ».' },
        { t: 'Upstairs', why: 'Upstairs would be « en haut » or « à l\'étage ».' },
      ], answer: 'At the back, on the right' },
      { type: 'listen', who: 'serveur', reply: true, line: 'Merci ! Vous payez par carte ?', lineEn: 'Thank you! Are you paying by card?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Oui, par carte.', why: 'Yes, by card: he asked how you\'re paying.' },
        { t: "L'addition, s'il vous plaît.", why: 'You already asked for the bill; now he wants to know how you\'ll pay.' },
        { t: "Une carafe d'eau, s'il vous plaît.", why: 'Water: lovely, but not an answer to « par carte ? ».' },
      ], answer: 'Oui, par carte.' },
    ],

    sayIt: [
      { fr: "Pourriez-vous nous apporter la carte, s'il vous plaît ?", en: 'Could you bring us the menu, please?', hint: 'poo-ree-AY voo nooz ah-por-TAY lah KART, seel voo PLAY' },
      { fr: 'Quel champagne rosé nous conseillez-vous ?', en: 'Which rosé champagne do you recommend?', hint: 'kel shahm-PAN-yuh roh-ZAY noo kohn-say-AY VOO' },
      { fr: 'Quel est votre plat préféré ici ?', en: 'What is your favourite dish here?', hint: 'kel ay VOH-truh plah pray-fay-RAY ee-SEE' },
      { fr: "Où sont les toilettes, s'il vous plaît ?", en: 'Where are the toilets, please?', hint: 'oo sohn lay twah-LET' },
      { fr: "Tout était délicieux ! L'addition, s'il vous plaît.", en: 'Everything was delicious! The bill, please.', hint: 'toot ay-TAY day-lee-SYUH. lah-dee-SYOHN' },
      { fr: 'On paie à la caisse ou à table ?', en: 'Do we pay at the till or at the table?', hint: 'ohn PAY ah lah KESS oo ah TAH-bl' },
      { fr: 'Par carte. Vous pouvez apporter la machine ?', en: 'By card. Can you bring the machine?', hint: 'par KART. voo poo-VAY ah-por-TAY lah mah-SHEEN' },
    ],
  },

  {
    week: 4, unlock: '2027-01-22T07:00:00', scene: 'marche', music: 'accordion',
    titleFr: 'Au marché', titleEn: 'Days, times and shopping',
    dialogueView: { x: 50, y: 145, w: 760, h: 475 },
    // v1.129: Cliquot on the cobbles between J and Josiane; S & J on her left; she follows them in from the left
    cliquot: { x: 462, ground: 622, size: 112, sj: 'left', from: 'left' },

    // a Saturday-morning market on the village square
    objects: [
      { id: 'marchande', fr: 'la marchande', en: 'the stallholder', hint: 'lah mar-SHAHND', tip: 'A man would be « le marchand ».', link: { fr: "C'est combien, s'il vous plaît ?", en: 'How much is it, please?' } },
      { id: 'fraises', fr: 'les fraises', g: 'f', en: 'the strawberries', hint: 'lay FREZ', tip: 'One strawberry is « une fraise ». Fruit is often sold by the kilo, or by the punnet: « une barquette ».', link: { fr: "Je voudrais un kilo de fraises, s'il vous plaît.", en: "I'd like a kilo of strawberries, please." } },
      { id: 'cerises', fr: 'les cerises', g: 'f', en: 'the cherries', hint: 'lay suh-REEZ', tip: 'June is cherry season in France.', link: { fr: 'Elles sont de la région ?', en: 'Are they local?' } },
      { id: 'fromage', fr: 'le fromage', en: 'the cheese', hint: 'luh froh-MAHZH', tip: 'The local cheeses here are Chaource and Langres. Ask for « un morceau » (a piece).', link: { fr: 'Je peux goûter ?', en: 'May I taste?' } },
      { id: 'fleurs', fr: 'les fleurs', g: 'f', en: 'the flowers', hint: 'lay FLUR', tip: 'These are « des pivoines », peonies, in season in June.', link: { fr: "Un bouquet de pivoines, s'il vous plaît.", en: 'A bunch of peonies, please.' } },
      { id: 'balance', fr: 'la balance', en: 'the scales', hint: 'lah bah-LAHNS', tip: 'Prices are often per kilo: « six euros le kilo ».', link: { fr: 'Ça fait combien ?', en: 'How much does that come to?' } },
      { id: 'panier', fr: 'le panier', en: 'the basket', hint: 'luh pan-YAY', link: { fr: "C'est tout, merci.", en: "That's all, thank you." } },
      { id: 'parasol', fr: 'le parasol', en: 'the sunshade', hint: 'luh pah-rah-SOL', link: { fr: "Il fait beau aujourd'hui !", en: "It's lovely weather today!" } },
      { id: 'horloge', fr: "l'horloge", g: 'f', en: 'the clock', hint: 'lor-LOZH', tip: 'It shows ten o\'clock: « Il est dix heures ». The h is silent, and « dix heures » runs together: dee-ZUR.', link: { fr: 'Quelle heure est-il ?', en: 'What time is it?' } },
      { id: 'mairie', fr: 'la mairie', en: 'the town hall', hint: 'lah meh-REE', tip: 'Every French village has one, with the flag outside and « Liberté, Égalité, Fraternité » over the door.', link: { fr: 'Excusez-moi, où est la mairie ?', en: 'Excuse me, where is the town hall?' } },
      { id: 'affiche', fr: "l'affiche", g: 'f', en: 'the notice', hint: 'lah-FEESH', tip: 'It says: market every Saturday, 8 am to 1 pm, and Wednesday mornings. French uses the 24-hour clock for times like this: 13h = 1 pm.', link: { fr: "Le marché, c'est quel jour ?", en: 'Which day is the market?' } },
    ],

    // poses: sj browsing | asking | paying | tasting; marchande rest | hello | bag | clock. Default { sj: 'browsing', marchande: 'rest' }
    dialogue: [
      { who: 'marchande', fr: 'Bonjour, madame ! Bonjour, monsieur !', en: 'Good morning, madam! Good morning, sir!', pose: { sj: 'browsing', marchande: 'hello' } },
      { who: 'vous', fr: 'Bonjour, madame ! Elles sont belles, vos fraises !', en: 'Good morning! Your strawberries look lovely!', pose: { sj: 'asking', marchande: 'rest' }, tip: '« Elles » (they) because « les fraises » are feminine.' },
      { who: 'marchande', fr: 'Ce sont des fraises de la région. Elles sont délicieuses !', en: "They're local strawberries. They're delicious!" },
      { who: 'vous', fr: "C'est combien, le kilo ?", en: 'How much is a kilo?' },
      { who: 'marchande', fr: 'Six euros le kilo.', en: 'Six euros a kilo.', tip: '« Le kilo » = per kilo. €6.50 is said « six euros cinquante ».' },
      { who: 'vous', fr: "Je voudrais un kilo de fraises, s'il vous plaît.", en: "I'd like a kilo of strawberries, please." },
      { who: 'marchande', fr: 'Voilà ! Et avec ceci ?', en: 'Here you are! Anything else?', pose: { marchande: 'bag' }, tip: 'Every stallholder in France asks « Et avec ceci ? ». If you have everything, answer « C\'est tout, merci. »' },
      { who: 'vous', fr: 'Un bouquet de pivoines aussi. Ça fait combien ?', en: 'A bunch of peonies too. How much does that come to?' },
      { who: 'marchande', fr: "Ça fait quinze euros, s'il vous plaît.", en: "That's fifteen euros, please.", pose: { sj: 'paying', marchande: 'rest' } },
      { who: 'vous', fr: "Voilà. Le marché, c'est tous les samedis ?", en: 'Here you are. Is the market every Saturday?' },
      { who: 'marchande', fr: 'Oui, tous les samedis, de huit heures à une heure. Et le mercredi matin aussi !', en: 'Yes, every Saturday, from eight o\'clock to one. And Wednesday mornings too!', pose: { marchande: 'clock' }, tip: 'Days of the week have no capital in French: lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.' },
      // v1.129: Cliquot (DESIGN.md arc): still following them; Josiane notices the pink collar
      { who: 'vous', fr: 'Pardon, madame… Vous connaissez ce petit chien ?', en: 'Excuse me, madam… Do you know this little dog?', pose: { cliquot: 'stranger', marchande: 'rest' }, tip: '« Connaître » is to know a person, a place or an animal: « Vous connaissez… ? ». To know a fact it\'s « savoir »: « Je ne sais pas » (I don\'t know).' },
      { who: 'marchande', fr: "Non, désolée… Elle n'a pas de médaille, juste un collier rose. Demandez à la mairie !", en: "No, sorry… She has no tag, just a pink collar. Ask at the town hall!", pose: { cliquot: 'sj' }, tip: '« La médaille » is a dog\'s name tag; « le collier » her collar. In France a found dog is reported to the town hall: every commune has to have a pound, « une fourrière ». Here it\'s right across the square!' },
      { who: 'vous', fr: 'Et quelle heure est-il ?', en: 'And what time is it?' },
      { who: 'marchande', fr: 'Il est dix heures. Vous avez le temps ! Bonne journée !', en: "It's ten o'clock. You have time! Have a lovely day!", pose: { marchande: 'clock' } },
      { who: 'vous', fr: 'Merci, bonne journée ! Mmm… elles sont délicieuses !', en: 'Thank you, have a lovely day! Mmm… they\'re delicious!', pose: { sj: 'tasting', marchande: 'hello' } },
      { who: 'marchande', fr: 'Merci ! Et revenez samedi prochain : moi, c\'est Josiane !', en: "Thank you! And come back next Saturday: I'm Josiane!", tip: 'Stallholders love regulars. Once she\'s given you her first name, use it: « Bonjour, Josiane ! »' },
    ],

    cards: [
      { emoji: '💶', en: 'How much is it?', fr: "C'est combien ?", hint: 'say kohm-BYAN', tip: 'For a total: « Ça fait combien ? » (how much does that come to?).' },
      { emoji: '🍓', en: "I'd like a kilo of strawberries, please", fr: "Je voudrais un kilo de fraises, s'il vous plaît.", hint: 'zhuh voo-DRAY uhn kee-LOH duh FREZ', tip: '« Je voudrais » (I would like) is much politer than « je veux » (I want).' },
      { emoji: '➕', en: 'Anything else?', fr: 'Et avec ceci ?', hint: 'ay ah-VEK suh-SEE', tip: "You'll hear it at every stall and in every shop." },
      { emoji: '✋', en: "That's all, thank you", fr: "C'est tout, merci.", hint: 'say TOO, mair-SEE' },
      { emoji: '🐩', en: 'Do you know this little dog?', fr: 'Vous connaissez ce petit chien ?', hint: 'voo koh-neh-SAY suh puh-TEE SHYAN', tip: 'Works for people too: « Vous connaissez Josiane ? ». The answer if they do: « Oui, je la connais ! » (yes, I know her!).' },
      { emoji: '🕙', en: 'What time is it?', fr: 'Quelle heure est-il ?', hint: 'kel UR ay-TEEL', tip: 'The answer: « Il est dix heures » (it\'s ten o\'clock). « Midi » is noon.' },
      { emoji: '📅', en: 'The market is on Saturdays', fr: "Le marché, c'est le samedi.", hint: 'luh mar-SHAY, say luh sahm-DEE', tip: '« Le samedi » = on Saturdays, every week. « Samedi » alone = this Saturday. The days: lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.' },
      { emoji: '☀️', en: "It's June", fr: 'Nous sommes en juin.', hint: 'noo SUM ahn ZHWAN', tip: 'Months take « en » and no capital: janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre.' },
      { emoji: '🎂', en: 'My birthday is in August', fr: 'Mon anniversaire est en août.', hint: 'mohn nah-nee-vair-SAIR ay ahn OOT', tip: '« Août » is said « oot » (or just « oo »): the a is silent.',
        alts: [
          { t: 'Mon anniversaire est en avril.', why: '« Avril » = April. August is « août ».' },
          { t: 'Mon anniversaire est le août.', why: 'With a month it\'s « en »: « en août ».' },
          { t: 'Ton anniversaire est en août.', why: '« Ton » = your: that\'s about someone else\'s birthday.' },
        ] },
    ],

    quiz: [
      { type: 'tap', prompt: "Touchez l'horloge.", en: 'Tap the right thing in the picture.', answer: 'horloge', why: "L'horloge. Il est dix heures !" },
      { type: 'choice', prompt: 'Quelle heure est-il ?', en: 'Look at the clock on the town hall.', options: [
        { t: 'Il est dix heures.', why: "It's ten o'clock. Both hands say so!" },
        { t: 'Il est deux heures.', why: 'Two o\'clock: « deux » (duh) and « dix » (deess) are easy to mix up. Look again at the short hand.' },
        { t: 'Il est dix euros.', why: 'Ten euros! « Heures » (urr) and « euros » (uh-ROH) sound alike, but that\'s a price, not a time.' },
      ], answer: 'Il est dix heures.' },
      { type: 'order', prompt: "I'd like a kilo of strawberries, please.", en: 'Tap the words in order.', words: ['Je', 'voudrais', 'un', 'kilo', 'de', 'fraises,', "s'il", 'vous', 'plaît.'], why: 'After an amount it\'s always « de »: un kilo DE fraises, un bouquet DE pivoines.',
        hints: [
          { about: ['Je', 'voudrais'], t: 'Start with who wants it: « Je voudrais » (I would like), the polite way to ask for anything.' },
          { about: ['un', 'kilo', 'de', 'fraises,'], t: 'The amount first, then « de », then the food: « un kilo DE fraises », a kilo OF strawberries. After an amount it\'s always « de », never « des ».' },
          { about: ["s'il", 'vous', 'plaît.'], t: '« S\'il vous plaît » is one fixed block, always s\'il · vous · plaît, and it goes at the end.' },
        ] },
      { type: 'choice', prompt: 'La marchande : « Et avec ceci ? »', en: 'You have everything you need. You say…', options: [
        { t: "C'est tout, merci.", why: "That's all, thank you. The natural answer." },
        { t: "C'est combien ?", why: 'How much is it? Useful, but she asked if you want anything else.' },
        { t: 'Je voudrais des cerises.', why: "I'd like some cherries: the answer if you DO want something else!" },
      ], answer: "C'est tout, merci." },
      { type: 'tap', prompt: 'Touchez les cerises.', en: 'Tap the right thing in the picture.', answer: 'cerises', why: 'Les cerises, the first of June.' },
      { type: 'order', prompt: 'The market is every Saturday.', en: 'Tap the words in order.', words: ['Le', 'marché,', "c'est", 'tous', 'les', 'samedis.'], why: '« Tous les… » = every: tous les samedis, tous les jours (every day).',
        hints: [
          { about: ['Le', 'marché,'], t: 'Say what you\'re talking about first, then « c\'est »: « Le marché, c\'est… ». Very common in spoken French.' },
          { about: ["c'est"], t: '« C\'est » (it is) comes straight after the comma.' },
          { about: ['tous', 'les', 'samedis.'], t: '« Tous les… » = every: « tous les samedis » (every Saturday). And days take no capital in French.' },
        ] },
      { type: 'choice', prompt: 'Which day comes after vendredi?', en: 'Les jours de la semaine.', options: [
        { t: 'samedi', why: 'Saturday: market day! The week runs lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.' },
        { t: 'dimanche', why: 'Sunday comes after samedi. Vendredi is Friday.' },
        { t: 'mercredi', why: 'Wednesday, the other market day here. It comes before vendredi.' },
      ], answer: 'samedi' },
      { type: 'choice', prompt: 'Your birthday is in August. You say…', options: [
        { t: 'Mon anniversaire est en août.', why: 'My birthday is in August. Months take « en ».' },
        { t: 'Mon anniversaire est en avril.', why: '« Avril » is April. August is « août », said « oot ».' },
        { t: 'Mon anniversaire est le août.', why: 'With a month on its own it\'s « en »: en août, en juin. « Le » is for a date: le 10 août.' },
      ], answer: 'Mon anniversaire est en août.' },
      { type: 'order', prompt: 'My birthday is in August.', en: 'Tap the words in order.', words: ['Mon', 'anniversaire', 'est', 'en', 'août.'], why: '« Mon anniversaire » (my birthday) is masculine, so « mon ». Months take « en ».',
        hints: [
          { about: ['Mon', 'anniversaire'], t: '« Mon » (my) goes in front: « mon anniversaire ». It\'s « mon », not « ma », because « anniversaire » is masculine.' },
          { about: ['est', 'en', 'août.'], t: 'Then the verb « est » (is), then « en » + the month: « en août » (in August).' },
        ] },
      { type: 'listen', who: 'marchande', line: 'Six euros le kilo.', lineEn: 'Six euros a kilo.',
        prompt: 'How much are the strawberries?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '€6 a kilo', why: '« Six » = 6. Before a consonant the x is silent: « si(x) euros » runs together as see-zuh-ROH.' },
        { t: '€16 a kilo', why: 'Sixteen is « seize », with a z sound.' },
        { t: '€60 a kilo', why: 'Sixty is « soixante ». Strawberries aren\'t that dear!' },
      ], answer: '€6 a kilo' },
      { type: 'listen', who: 'marchande', line: 'Il est dix heures. Vous avez le temps !', lineEn: "It's ten o'clock. You have time!",
        prompt: 'What time is it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "10 o'clock", why: '« Dix heures »: the x sounds like a z before « heures » (dee-ZUR).' },
        { t: "2 o'clock", why: 'Two is « deux heures » (duh-ZUR): close! Listen for the « ee » in « dix ».' },
        { t: "12 o'clock", why: 'Twelve is « douze heures », or « midi » at noon.' },
      ], answer: "10 o'clock" },
    ],

    sayIt: [
      { fr: "Bonjour, madame ! C'est combien, le kilo ?", en: 'Good morning! How much is a kilo?', hint: 'bohn-ZHOOR, mah-DAM ! say kohm-BYAN, luh kee-LOH' },
      { fr: "Je voudrais un kilo de fraises, s'il vous plaît.", en: "I'd like a kilo of strawberries, please.", hint: 'zhuh voo-DRAY uhn kee-LOH duh FREZ' },
      { fr: "C'est tout, merci. Ça fait combien ?", en: "That's all, thanks. How much does that come to?", hint: 'say TOO, mair-SEE. sah fay kohm-BYAN' },
      { fr: 'Quelle heure est-il ?', en: 'What time is it?', hint: 'kel UR ay-TEEL' },
      { fr: "Le marché, c'est quel jour ?", en: 'Which day is the market?', hint: 'luh mar-SHAY, say kel ZHOOR' },
      { fr: 'Mon anniversaire est en août.', en: 'My birthday is in August.', hint: 'mohn nah-nee-vair-SAIR ay ahn OOT' },
    ],
  },

  /* Lesson 3 « À l'aéroport » (v1.13; numbered 3 in v1.14, the user's call: the order gets sorted out later). It shows
     that we fly, while the draft schedule reveals "How we're getting there" in week 4: line the two up when the
     lessons and reveals are reordered. Nothing names the airport, the airline or the city. */
  {
    week: 2, unlock: '2027-01-08T07:00:00', scene: 'aeroport', music: 'accordion',
    titleFr: "À l'aéroport", titleEn: 'Passport control, luggage and the way out',
    dialogueView: { x: 328, y: 195, w: 672, h: 420 },

    // the arrivals hall: the luggage carousel on the left, passport control on the right
    objects: [
      { id: 'agente', fr: "l'agente", g: 'f', en: 'the (passport) officer', hint: 'lah-ZHAHNT', tip: 'A man would be « l\'agent ». In full: « l\'agente de la police aux frontières », the border police.', link: { fr: 'Bonjour, madame !', en: 'Good morning, madam!' } },
      { id: 'passeport', fr: 'le passeport', en: 'the passport', hint: 'luh pass-POR', tip: 'The final t is silent. Passport control is « le contrôle des passeports ».', link: { fr: 'Voici nos passeports.', en: 'Here are our passports.' } },
      { id: 'tampon', fr: 'le tampon', en: 'the stamp', hint: 'luh tahn-POHN', tip: 'To stamp is « tamponner ». A postage stamp is a different word: « un timbre ».', link: { fr: 'Bon séjour en France !', en: 'Enjoy your stay in France!' } },
      { id: 'file', fr: "la file d'attente", en: 'the queue', hint: 'lah FEEL dah-TAHNT', tip: 'Literally "the line of waiting". To queue is « faire la queue ».', link: { fr: "C'est la file pour les passeports ?", en: 'Is this the queue for passports?' } },
      { id: 'panneau', fr: 'le panneau', en: 'the sign', hint: 'luh pah-NOH', tip: 'Airport signs often have only a picture: a suitcase for the luggage, a little officer for passport control.', link: { fr: 'Les bagages, c\'est par là !', en: 'The luggage is that way!' } },
      { id: 'arrivees', fr: 'le tableau des arrivées', en: 'the arrivals board', hint: 'luh tah-BLOH dayz ah-ree-VAY', tip: 'It reads « Atterri » (landed), « À l\'heure » (on time), « Retardé » (delayed), « Prévu » (expected). « Un tableau » is also a painting, like the vines on the wall.', link: { fr: 'Notre vol est à l\'heure !', en: 'Our flight is on time!' } },
      { id: 'avion', fr: "l'avion", g: 'm', en: 'the plane', hint: 'lah-VYOHN', tip: 'The flight is « le vol ». To land is « atterrir »: « terre » is the ground.', link: { fr: 'Le vol était très agréable.', en: 'The flight was very pleasant.' } },
      { id: 'tapis', fr: 'le tapis à bagages', en: 'the luggage carousel', hint: 'luh tah-PEE ah bah-GAHZH', tip: '« Un tapis » is a rug or carpet: here, a moving "carpet" for the bags. Luggage is « les bagages », always plural.', link: { fr: "Où sont les bagages, s'il vous plaît ?", en: 'Where is the luggage, please?' } },
      { id: 'valise', fr: 'la valise', en: 'the suitcase', hint: 'lah vah-LEEZ', tip: 'To pack is « faire sa valise » (to do one\'s suitcase).', link: { fr: "C'est notre valise !", en: "That's our suitcase!" } },
      { id: 'chariot', fr: 'le chariot', en: 'the luggage trolley', hint: 'luh shah-RYOH', tip: 'The same word is used for a supermarket trolley (shopping cart).', link: { fr: 'Il nous faut un chariot.', en: 'We need a trolley.' } },
    ],

    // poses: sj arriving | passports | trolley | arrived; agente hello | stamp | point. Default { sj: 'arriving', agente: 'hello' }
    dialogue: [
      { who: 'agente', fr: "Bonjour, madame, monsieur. Vos passeports, s'il vous plaît.", en: 'Good morning, madam, sir. Your passports, please.', pose: { sj: 'arriving', agente: 'hello' }, tip: 'Officials never give their first names. Her badge says DIALLO, but you simply say « madame », as she says « madame, monsieur » to you.' },
      { who: 'vous', fr: 'Bonjour, madame ! Voici nos passeports.', en: 'Good morning! Here are our passports.', pose: { sj: 'passports' }, tip: '« Voici » = here is / here are, as you hand something over.' },
      { who: 'agente', fr: 'Merci. Vous êtes ici en vacances ?', en: 'Thank you. Are you here on holiday?' },
      { who: 'vous', fr: "Oui, en vacances. C'est pour mon anniversaire !", en: "Yes, on holiday. It's for my birthday!", tip: 'For work it would be « pour le travail ».' },
      { who: 'agente', fr: 'Joyeux anniversaire ! Vous restez combien de temps ?', en: 'Happy birthday! How long are you staying?' },
      { who: 'vous', fr: 'Une semaine.', en: 'One week.', tip: 'Seven days: « une semaine ». A fortnight is « quinze jours » (fifteen days!).' },
      { who: 'agente', fr: 'Très bien. Bon séjour en France !', en: 'Very good. Enjoy your stay in France!', pose: { sj: 'arriving', agente: 'stamp' }, tip: '« Un séjour » is a stay. You\'ll hear « Bon séjour ! » at every hotel too.' },
      { who: 'vous', fr: 'Merci ! Où sont les bagages, s\'il vous plaît ?', en: 'Thank you! Where is the luggage, please?' },
      { who: 'agente', fr: 'Tout droit, puis à gauche.', en: 'Straight on, then left.', pose: { agente: 'point' }, tip: 'Look where she points: the carousel is on the left! Right is « à droite ».' },
      { who: 'vous', fr: 'Merci, bonne journée !', en: 'Thank you, have a nice day!' },
      { who: 'vous', fr: "Voilà nos valises ! La sortie, c'est par là.", en: "There are our suitcases! The way out is that way.", pose: { sj: 'trolley', agente: 'hello' }, tip: '« Par là » = that way, over there. « Par ici » = this way.' },
      { who: 'vous', fr: 'On est en France !', en: "We're in France!", pose: { sj: 'arrived' }, tip: '« On » is the everyday spoken "we".' },
    ],

    cards: [
      { emoji: '🛂', en: 'Here are our passports', fr: 'Voici nos passeports.', hint: 'vwah-SEE noh pass-POR', tip: '« Nos » = our, for more than one thing. One passport: « notre passeport ».' },
      { emoji: '🏖️', en: "We're on holiday", fr: 'Nous sommes en vacances.', hint: 'noo SUM ahn vah-KAHNS', tip: '« Les vacances » is always plural.' },
      { emoji: '📅', en: "We're staying for a week", fr: 'Nous restons une semaine.', hint: 'noo res-TOHN ün suh-MEN', tip: 'Careful: « rester » means to stay, not to rest. To rest is « se reposer ».' },
      { emoji: '🧳', en: 'Where is the luggage, please?', fr: "Où sont les bagages, s'il vous plaît ?", hint: 'oo sohn lay bah-GAHZH', tip: '« Les bagages » is plural, so it\'s « où SONT ».' },
      { emoji: '⬆️', en: 'Straight on, then left', fr: 'Tout droit, puis à gauche.', hint: 'too DRWAH, pwee ah GOHSH', tip: '« Tout droit » (straight on) and « à droite » (on the right) sound alike: listen for the « -te » at the end of droite.' },
      { emoji: '🛒', en: 'We need a trolley', fr: 'Il nous faut un chariot.', hint: 'eel noo FOH uhn shah-RYOH', tip: '« Il nous faut… » = we need… Very handy: « Il nous faut un taxi. »' },
      { emoji: '🚪', en: 'Where is the way out?', fr: 'Où est la sortie ?', hint: 'oo ay lah sor-TEE', tip: 'Follow the signs marked « Sortie ». The way in is « l\'entrée ».' },
      { emoji: '🚕', en: 'Where are the taxis?', fr: 'Où sont les taxis ?', hint: 'oo sohn lay tak-SEE' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez le chariot.', en: 'Tap the right thing in the picture.', answer: 'chariot', why: 'Le chariot, waiting at the end of the carousel.' },
      { type: 'choice', prompt: "L'agente : « Vos passeports, s'il vous plaît. »", en: 'You hand them over. You say…', options: [
        { t: 'Voici nos passeports.', why: 'Here are our passports. « Voici » as you hand them over.' },
        { t: 'Où sont les bagages ?', why: 'Where is the luggage? You\'ll need that in a moment, but first the passports!' },
        { t: 'Bon séjour !', why: 'Enjoy your stay! That\'s HER line, once she has stamped them.' },
      ], answer: 'Voici nos passeports.' },
      { type: 'order', prompt: 'Here are our passports.', en: 'Tap the words in order.', words: ['Voici', 'nos', 'passeports.'], why: '« Voici » first, then what you\'re handing over.',
        hints: [
          { about: ['Voici'], t: '« Voici » (here is / here are) opens the sentence, like "here are" in English.' },
          { about: ['nos', 'passeports.'], t: '« Nos » (our) goes in front of the noun: « nos passeports ». It\'s « nos », not « notre », because there are two.' },
        ] },
      { type: 'choice', prompt: "L'agente : « Vous restez combien de temps ? »", en: 'How long are you staying? You answer…', options: [
        { t: 'Une semaine.', why: 'One week. Just right.' },
        { t: 'En vacances.', why: 'On holiday: the answer to « pourquoi ? » (why?), not « combien de temps ? » (how long?).' },
        { t: 'Il est dix heures.', why: 'It\'s ten o\'clock: the answer to « Quelle heure est-il ? ».' },
      ], answer: 'Une semaine.' },
      { type: 'tap', prompt: 'Touchez le tapis à bagages.', en: 'Tap the right thing in the picture.', answer: 'tapis', why: 'Le tapis à bagages. « Tout droit, puis à gauche » !' },
      { type: 'order', prompt: 'Where is the luggage, please?', en: 'Tap the words in order.', words: ['Où', 'sont', 'les', 'bagages,', "s'il", 'vous', 'plaît ?'], why: 'Just like « Où sont les toilettes ? » at the restaurant: « les bagages » is plural, so « sont ».',
        hints: [
          { about: ['Où', 'sont'], t: 'The question word first, then the verb: « Où sont… ? » (Where are…?).' },
          { about: ['les', 'bagages,'], t: '« Les » (the) sits right in front of its noun: « les bagages ». Luggage is always plural in French.' },
          { about: ["s'il", 'vous', 'plaît ?'], t: '« S\'il vous plaît » is one fixed block, always s\'il · vous · plaît, and it goes at the end.' },
        ] },
      { type: 'choice', prompt: '« Tout droit, puis à gauche. »', en: 'Which way do you go?', options: [
        { t: 'Straight on, then left', why: 'Yes! « Tout droit » = straight on, « puis » = then, « à gauche » = on the left.' },
        { t: 'On the right, then left', why: '« Tout droit » sounds like « à droite » (on the right), but it means straight on. Listen for the « -te » of droite.' },
        { t: 'Straight on, then right', why: '« À gauche » is left. Right is « à droite ».' },
      ], answer: 'Straight on, then left' },
      { type: 'tap', prompt: 'Touchez le tableau des arrivées.', en: 'Tap the right thing in the picture.', answer: 'arrivees', why: 'Le tableau des arrivées. Notre vol a atterri !' },
      { type: 'order', prompt: 'The way out is that way!', en: 'Tap the words in order.', words: ['La', 'sortie,', "c'est", 'par', 'là !'], why: 'Like « Le marché, c\'est le samedi »: name the thing, then « c\'est ».',
        hints: [
          { about: ['La', 'sortie,'], t: 'Say what you\'re talking about first: « La sortie, … » (the way out).' },
          { about: ["c'est"], t: '« C\'est » (it is) comes straight after the comma.' },
          { about: ['par', 'là !'], t: '« Par là » (that way) is one block, « par » before « là ».' },
        ] },
      { type: 'choice', prompt: "L'agente : « Bon séjour en France ! »", en: 'You reply…', options: [
        { t: 'Merci, bonne journée !', why: 'Thank you, have a nice day! The perfect reply.' },
        { t: 'Je vous en prie.', why: 'You\'re welcome: the answer to « merci », and she didn\'t thank you.' },
        { t: 'Bon séjour !', why: 'She\'s not on holiday, you are! Wish her « bonne journée » instead.' },
      ], answer: 'Merci, bonne journée !' },
      { type: 'listen', who: 'agente', line: 'Vous restez combien de temps ?', lineEn: 'How long are you staying?',
        prompt: 'What does the officer ask?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'How long are you staying?', why: '« Combien de temps ? » = how long?' },
        { t: 'Where are you staying?', why: 'That would be « Vous restez où ? ».' },
        { t: 'How many suitcases do you have?', why: 'That would be « Combien de valises avez-vous ? ».' },
      ], answer: 'How long are you staying?' },
      { type: 'listen', who: 'agente', reply: true, line: "Bonjour, madame, monsieur. Vos passeports, s'il vous plaît.", lineEn: 'Hello, madam, sir. Your passports, please.',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Bonjour, madame ! Voici nos passeports.', why: 'Greet her, then hand them over: « Voici nos passeports. »' },
        { t: 'Bonjour, madame ! Où sont les passeports ?', why: 'Where are the passports? She wants yours: hand them over with « Voici… ».' },
        { t: 'Bonjour, madame ! Voici nos valises.', why: '« Les valises » = the suitcases. She asked for your passports.' },
      ], answer: 'Bonjour, madame ! Voici nos passeports.' },
    ],

    sayIt: [
      { fr: 'Bonjour, madame ! Voici nos passeports.', en: 'Good morning! Here are our passports.', hint: 'bohn-ZHOOR, mah-DAM ! vwah-SEE noh pass-POR' },
      { fr: 'Nous sommes en vacances. Nous restons une semaine.', en: "We're on holiday. We're staying for a week.", hint: 'noo SUM ahn vah-KAHNS. noo res-TOHN ün suh-MEN' },
      { fr: "Où sont les bagages, s'il vous plaît ?", en: 'Where is the luggage, please?', hint: 'oo sohn lay bah-GAHZH, seel voo PLAY' },
      { fr: 'Il nous faut un chariot.', en: 'We need a trolley.', hint: 'eel noo FOH uhn shah-RYOH' },
      { fr: 'Où est la sortie ?', en: 'Where is the way out?', hint: 'oo ay lah sor-TEE' },
      { fr: 'On est en France !', en: "We're in France!", hint: 'ohn ay ahn FRAHNS' },
    ],
  },

  /* Lesson 4 « À la gare », in trip order after the airport (the same day, the same clothes and luggage). It shows a
     train journey, which fits the week-4 "How we're getting there" reveal. SECRECY: no city of the trip is named. Their
     own train is « le train de neuf heures dix », and the departures board shows it as « Surprise ! ». */
  {
    week: 14, unlock: '2027-04-02T07:00:00', scene: 'gare', music: 'accordion',
    titleFr: 'À la gare', titleEn: 'Tickets, platforms and times',
    dialogueView: { x: 285, y: 175, w: 700, h: 437.5 },

    // the ticket hall: the doorway to the platform on the left, the ticket window on the right
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: departs, horloge
      { id: 'guichetier', fr: 'le guichetier', en: 'the ticket clerk', hint: 'luh ghee-shuh-TYAY', tip: 'The person behind « le guichet » (the ticket window). A woman would be « la guichetière ».', link: { fr: 'Bonjour, monsieur !', en: 'Good morning, sir!' } },
      { id: 'guichet', fr: 'le guichet', en: 'the ticket window', hint: 'luh ghee-SHAY', tip: 'Any service window: at the station, the bank, the post office. Signs say « Guichets » or « Vente de billets » (ticket sales).', link: { fr: 'Le guichet est ouvert ?', en: 'Is the ticket window open?' } },
      { id: 'billet', fr: 'le billet', en: 'the ticket', hint: 'luh bee-YAY', tip: 'The double l sounds like a y. A banknote is « un billet » too: « un billet de vingt euros ».', link: { fr: "Deux billets, s'il vous plaît.", en: 'Two tickets, please.' } },
      { id: 'composteur', fr: 'le composteur', en: 'the ticket validator', hint: 'luh kohn-poss-TUR', tip: 'You may still see these yellow machines, but you no longer need them: since 2022–23 SNCF tickets aren\'t validated (« compostés ») any more. The inspector, « le contrôleur », checks them on the train.', link: { fr: 'Gardez vos billets pour le contrôle.', en: 'Keep your tickets for the inspection.' } },
      { id: 'voie', fr: 'la voie', en: 'the track (the platform number)', hint: 'lah VWAH', tip: 'Trains leave from « la voie 2 », track 2. The platform you stand on is « le quai ».', link: { fr: 'Le train part de quelle voie ?', en: 'Which track does the train leave from?' } },
      { id: 'quai', fr: 'le quai', en: 'the platform', hint: 'luh KAY', tip: 'Also a riverside street: in Paris, « les quais de la Seine ».', link: { fr: "C'est le bon quai ?", en: 'Is this the right platform?' } },
      { id: 'train', fr: 'le train', en: 'the train', hint: 'luh TRAN', tip: 'A local train is « un TER », a high-speed one « un TGV » (said tay-zhay-VAY). « Le prochain train » is the next train.', link: { fr: 'Le train part dans cinq minutes !', en: 'The train leaves in five minutes!' } },
      { id: 'banc', fr: 'le banc', en: 'the bench', hint: 'luh BAHN', tip: 'The c is silent. The same root as « la banque »: the first bankers sat on benches!', link: { fr: 'On attend sur le banc ?', en: 'Shall we wait on the bench?' } },
      { id: 'charpente', fr: "la charpente", en: "the roof frame (the iron beams)", hint: "lah shar-PAHNT", tip: "Here it's iron, « une charpente métallique », typical of old French stations built in Eiffel's day." },
      { id: 'mur', fr: "le mur", en: "the wall", hint: "luh MÜR", tip: "A stone wall: « un mur en pierre ». A low garden wall is « un muret »." },
    ],

    // poses: sj luggage | asking | tickets | hurry; guichetier hello | tickets | point. Default { sj: 'luggage', guichetier: 'hello' }
    dialogue: [
      { who: 'guichetier', fr: 'Bonjour, madame, monsieur !', en: 'Good morning, madam, sir!', pose: { sj: 'luggage', guichetier: 'hello' }, tip: 'His name tag says M. Benali. At a counter it\'s always « Bonjour, monsieur »: first names are for friends and colleagues.' },
      { who: 'vous', fr: "Bonjour ! Deux billets pour le train de neuf heures dix, s'il vous plaît.", en: 'Good morning! Two tickets for the 9:10 train, please.', pose: { sj: 'asking' }, tip: 'Stations use the 24-hour clock: 9 h 10 is « neuf heures dix ». The 9:10 in the evening would be « vingt et une heures dix ».' },
      { who: 'guichetier', fr: 'Un aller simple ou un aller-retour ?', en: 'A single or a return?', tip: '« Aller » = to go, « retour » = coming back. In American English: one-way or round trip.' },
      { who: 'vous', fr: "Deux allers simples, s'il vous plaît.", en: 'Two singles, please.', tip: 'Two of them, so both words take an s: « deux allers simples ». The s is silent.' },
      { who: 'guichetier', fr: 'Ça fait vingt-quatre euros.', en: "That's twenty-four euros.", tip: '« Ça fait… » (that makes…) is how you hear a price at any till.' },
      { who: 'vous', fr: 'Je peux payer par carte ?', en: 'Can I pay by card?', tip: 'Cash is « en espèces ».' },
      { who: 'guichetier', fr: 'Bien sûr. Voilà vos billets. Bon voyage !', en: 'Of course. Here are your tickets. Have a good trip!', pose: { guichetier: 'tickets' } },
      { who: 'vous', fr: 'Merci ! Le train part de quelle voie ?', en: 'Thank you! Which track does the train leave from?', pose: { sj: 'tickets', guichetier: 'hello' } },
      { who: 'guichetier', fr: 'Voie deux, à gauche. Gardez vos billets pour le contrôle.', en: 'Track two, on the left. Keep your tickets for the inspection.', pose: { guichetier: 'point' }, tip: '« Le contrôle » = the ticket check on the train. The old yellow machines (« les composteurs ») aren\'t needed any more.' },   // v1.23: was « Compostez vos billets ! » (SNCF dropped validation in 2022–23)
      { who: 'vous', fr: "Le train est à l'heure ?", en: 'Is the train on time?' },
      { who: 'guichetier', fr: 'Oui, mais dépêchez-vous : il est déjà neuf heures cinq !', en: "Yes, but hurry: it's already five past nine!", pose: { guichetier: 'hello' }, tip: 'Look at the clock! « Dépêchez-vous » = hurry up. Late is « en retard ».' },
      { who: 'vous', fr: 'Vite, le train part dans cinq minutes !', en: 'Quick, the train leaves in five minutes!', pose: { sj: 'hurry' }, tip: '« Dans cinq minutes » = in five minutes\' time.' },
    ],

    cards: [
      { emoji: '🎫', en: 'Two tickets for the 9:10 train, please', fr: "Deux billets pour le train de neuf heures dix, s'il vous plaît.", hint: 'duh bee-YAY poor luh TRAN duh nuhv UR DEESS', tip: '« Le train de 9 h 10 » = the 9:10 train. The « de » links the train to its time.',
        alts: [
          { t: "Deux billets pour le train de dix heures neuf, s'il vous plaît.", why: 'That\'s 10:09: the hour comes first, « neuf heures dix ».' },
          { t: "Deux billets pour le train de deux heures dix, s'il vous plaît.", why: '« Deux heures dix » = 2:10. Nine is « neuf ».' },
          { t: "Un billet pour le train de neuf heures dix, s'il vous plaît.", why: '« Un billet » = one ticket. Two is « deux billets ».' },
        ] },
      { emoji: '➡️', en: 'A single (one-way) ticket', fr: 'Un aller simple', hint: 'uhn ah-LAY SANPL' },
      { emoji: '🔁', en: 'A return (round-trip) ticket', fr: 'Un aller-retour', hint: 'uhn ah-LAY ruh-TOOR' },
      { emoji: '💳', en: 'Can I pay by card?', fr: 'Je peux payer par carte ?', hint: 'zhuh puh pay-YAY par KART', tip: 'Turn any sentence into a question just by raising your voice at the end.' },
      { emoji: '🛤️', en: 'Which track does the train leave from?', fr: 'Le train part de quelle voie ?', hint: 'luh TRAN par duh kel VWAH', tip: '« Quel » / « quelle » = which. « Voie » is feminine, so « quelle ».' },
      { emoji: '⏰', en: 'Is the train on time?', fr: "Le train est à l'heure ?", hint: 'luh TRAN ay ah LUR' },
      { emoji: '🐌', en: 'The train is late', fr: 'Le train est en retard.', hint: 'luh TRAN ay ahn ruh-TAR', tip: 'And if YOU are late: « Je suis en retard ! »' },
      { emoji: '🏃', en: 'Quick, the train leaves in five minutes!', fr: 'Vite, le train part dans cinq minutes !', hint: 'VEET, luh TRAN par dahn SANK mee-NÜT' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez le quai.', en: 'Tap the right thing in the picture.', answer: 'quai', why: 'Le quai, the platform, through the doorway. Our train leaves from « voie 2 ».' },
      { type: 'choice', prompt: '« Un aller simple ou un aller-retour ? »', en: "You're coming back tonight. You say…", options: [
        { t: "Un aller-retour, s'il vous plaît.", why: 'A return, please. There and back: « aller » then « retour ».' },
        { t: "Un aller simple, s'il vous plaît.", why: 'A single: just going, not coming back. Not if you\'re back tonight!' },
        { t: 'Bon voyage !', why: 'Have a good trip! That\'s HIS line as he hands over the tickets.' },
      ], answer: "Un aller-retour, s'il vous plaît." },
      { type: 'order', prompt: 'Two singles, please.', en: 'Tap the words in order.', words: ['Deux', 'allers', 'simples,', "s'il", 'vous', 'plaît.'], why: 'The number, then the ticket: « deux allers simples », with an s on both words.',
        hints: [
          { about: ['Deux'], t: 'Start with how many: « Deux… » (two…).' },
          { about: ['allers', 'simples,'], t: 'In French the describing word usually comes after the noun: « aller » then « simple ». Two of them, so both take an s.' },
          { about: ["s'il", 'vous', 'plaît.'], t: '« S\'il vous plaît » is one fixed block, always s\'il · vous · plaît, and it goes at the end.' },
        ] },
      { type: 'tap', prompt: 'Touchez le tableau des départs.', en: 'Tap the right thing in the picture.', answer: 'departs', why: 'Le tableau des départs. Notre train : 9 h 10, voie 2… destination : Surprise !' },
      { type: 'choice', prompt: '« Voie deux, à gauche. »', en: 'Where is your train?', options: [
        { t: 'Track 2, on the left', why: 'Yes! « Voie deux » = track 2, « à gauche » = on the left. Look where he points.' },
        { t: 'Track 2, on the right', why: '« À gauche » is left. Right is « à droite ».' },
        { t: 'Track 12, straight on', why: 'Twelve is « douze », and straight on is « tout droit ».' },
      ], answer: 'Track 2, on the left' },
      { type: 'order', prompt: 'Which track does the train leave from?', en: 'Tap the words in order.', words: ['Le', 'train', 'part', 'de', 'quelle', 'voie ?'], why: 'Say what you\'re asking about first, the question word at the end: « Le train part de quelle voie ? ».',
        hints: [
          { about: ['Le', 'train'], t: 'Start with the subject: « Le train… ».' },
          { about: ['part'], t: 'Then the verb: « part » (leaves), from « partir ».' },
          { about: ['de', 'quelle', 'voie ?'], t: '« De quelle voie ? » (from which track?) stays together: « de » first, then « quelle », then « voie ».' },
        ] },
      { type: 'choice', prompt: 'Lyon, 08:52 : « Retardé »', en: 'What does the board say about the Lyon train?', options: [
        { t: "It's delayed", why: 'Yes: « retardé » = delayed. You\'d say « le train est en retard ».' },
        { t: "It's on time", why: 'On time is « à l\'heure », like our 9:10.' },
        { t: "It's cancelled", why: 'Cancelled would be « supprimé » or « annulé ».' },
      ], answer: "It's delayed" },
      { type: 'tap', prompt: "Touchez l'horloge.", en: 'Tap the right thing in the picture.', answer: 'horloge', why: "L'horloge. Il est neuf heures cinq : vite !" },
      { type: 'order', prompt: 'Is the train on time?', en: 'Tap the words in order.', words: ['Le', 'train', 'est', 'à', "l'heure ?"], why: 'A plain statement turned into a question by your voice going up at the end.',
        hints: [
          { about: ['Le', 'train', 'est'], t: 'Same order as in English, minus the "is" at the front: « Le train est… ».' },
          { about: ['à', "l'heure ?"], t: '« À l\'heure » (on time) is one block: « à » then « l\'heure ».' },
        ] },
      { type: 'choice', prompt: '« Ça fait vingt-quatre euros. »', en: 'You want to pay by card. You say…', options: [
        { t: 'Je peux payer par carte ?', why: 'Can I pay by card? Just right.' },
        { t: "C'est combien ?", why: 'How much is it? He has just told you: 24 euros.' },
        { t: 'En espèces.', why: 'In cash: the opposite of what you want here.' },
      ], answer: 'Je peux payer par carte ?' },
      { type: 'listen', who: 'guichetier', line: 'Voie deux, à gauche.', lineEn: 'Track two, on the left.',
        prompt: 'Where does the train leave from?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Track 2, on the left', why: '« Voie deux » = track 2; « à gauche » = on the left.' },
        { t: 'Track 12, on the left', why: 'Twelve is « douze »: listen for the « z ».' },
        { t: 'Track 2, on the right', why: 'Right is « à droite ».' },
      ], answer: 'Track 2, on the left' },
      { type: 'listen', who: 'guichetier', line: 'Ça fait vingt-quatre euros.', lineEn: "That's twenty-four euros.",
        prompt: 'How much are the tickets?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '€24', why: '« Vingt-quatre » = twenty-four.' },
        { t: '€34', why: 'Thirty-four is « trente-quatre ».' },
        { t: '€4', why: 'Just « quatre » would be 4. He said « vingt-quatre ».' },
      ], answer: '€24' },
    ],

    sayIt: [
      { fr: "Deux billets pour le train de neuf heures dix, s'il vous plaît.", en: 'Two tickets for the 9:10 train, please.', hint: 'duh bee-YAY poor luh TRAN duh nuhv UR DEESS, seel voo PLAY' },
      { fr: 'Un aller-retour, s\'il vous plaît.', en: 'A return ticket, please.', hint: 'uhn ah-LAY ruh-TOOR, seel voo PLAY' },
      { fr: 'Je peux payer par carte ?', en: 'Can I pay by card?', hint: 'zhuh puh pay-YAY par KART' },
      { fr: 'Le train part de quelle voie ?', en: 'Which track does the train leave from?', hint: 'luh TRAN par duh kel VWAH' },
      { fr: "Le train est à l'heure ?", en: 'Is the train on time?', hint: 'luh TRAN ay ah LUR' },
      { fr: 'Vite, le train part dans cinq minutes !', en: 'Quick, the train leaves in five minutes!', hint: 'VEET, luh TRAN par dahn SANK mee-NÜT' },
    ],
  },

  /* Lesson 5 « Le chauffeur »: just outside arrivals, the same morning as the airport. The limousine belongs to the
     "How we're getting there" reveal (week 4), so this opens the week after. SECRECY: nothing names the hotel, the
     city or the journey's end; the name card says only « M. et Mme B-W ». (If the limo isn't booked after all, or the
     train isn't taken, revisit the order of Lessons 4 and 5.) */
  {
    week: 3, unlock: '2027-01-15T07:00:00', scene: 'chauffeur', music: 'accordion',
    titleFr: 'Le chauffeur', titleEn: 'Meeting the driver',
    dialogueView: { x: 300, y: 165, w: 700, h: 437.5 },

    // outside arrivals: the limousine on the left, the chauffeur on the right
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: valises
      { id: 'chauffeur', fr: 'le chauffeur', en: 'the driver (the chauffeur)', hint: 'luh shoh-FUR', tip: 'Any driver in French, not just a smart one: a bus driver is « un chauffeur de bus ». Literally "the heater": the first ones stoked steam engines!', link: { fr: 'Je suis votre chauffeur.', en: "I'm your driver." } },
      { id: 'pancarte', fr: 'la pancarte', en: 'the sign (the name card)', hint: 'lah pahn-KART', tip: '« M. » = Monsieur, « Mme » = Madame (no full stop after Mme, since it ends with the same letter as the word). « Mlle » = Mademoiselle, rarely used now.', link: { fr: "C'est nous !", en: "That's us!" } },
      { id: 'casquette', fr: 'la casquette', en: 'the cap', hint: 'lah kass-KET', tip: 'Any peaked cap, a baseball cap too. A hat with a brim all round is « un chapeau ».', link: { fr: 'Quelle belle casquette !', en: 'What a fine cap!' } },
      { id: 'gants', fr: 'les gants', g: 'm', en: 'the gloves', hint: 'lay GAHN', tip: 'One glove: « un gant ». White gloves are « des gants blancs »: the colour comes after the noun.', link: { fr: 'Il porte des gants blancs.', en: "He's wearing white gloves." } },
      { id: 'limousine', fr: 'la limousine', en: 'the limousine', hint: 'lah lee-moo-ZEEN', tip: 'Named after the Limousin region in France, whose shepherds wore a hooded cloak shaped like the early cars\' covered cabins. Any car is « la voiture ».', link: { fr: 'Une limousine ! C\'est magnifique !', en: "A limousine! It's magnificent!" } },
      { id: 'portiere', fr: 'la portière', en: 'the car door', hint: 'lah por-TYAIR', tip: 'A car or train door is « une portière »; a house door is « une porte ».', link: { fr: 'Il ouvre la portière.', en: 'He opens the car door.' } },
      { id: 'trottoir', fr: 'le trottoir', en: 'the pavement (sidewalk)', hint: 'luh trot-WAHR', tip: 'From « trotter », to trot along. The edge, the kerb, is « le bord du trottoir ».', link: { fr: 'Attendez sur le trottoir.', en: 'Wait on the pavement.' } },
      { id: 'auvent', fr: "l'auvent", g: 'm', en: 'the canopy', hint: 'loh-VAHN', tip: 'Any canopy or awning over a door. The striped one over a café terrace is « un store ».' },
      { id: 'lavande', fr: 'la lavande', en: 'the lavender', hint: 'lah lah-VAHND', tip: 'From Latin « lavare », to wash: it scented the washing. The purple fields are « les champs de lavande ».', link: { fr: 'Ça sent bon la lavande !', en: 'That smells lovely, the lavender!' } },
      { id: 'phares', fr: "les phares", g: 'm', en: "the headlights", hint: "lay FAR", tip: "« Un phare » is also a lighthouse." },
    ],

    // poses: sj trolley | greeting | wow; chauffeur card | suitcase | door. Default { sj: 'trolley', chauffeur: 'card' }
    dialogue: [
      { who: 'chauffeur', fr: 'Bonjour, madame, monsieur. Vous êtes Stephanie et Jamie ?', en: 'Good morning, madam, sir. Are you Stephanie and Jamie?', tip: '« Vous êtes… ? » = are you…? His card says « M. et Mme B-W »: M. = Monsieur, Mme = Madame.', pose: { sj: 'trolley', chauffeur: 'card' } },
      { who: 'vous', fr: "Bonjour ! Oui, c'est nous !", en: "Good morning! Yes, that's us!", pose: { sj: 'greeting' }, tip: '« C\'est nous ! » = it\'s us. « C\'est moi ! » = it\'s me.' },
      { who: 'chauffeur', fr: 'Bienvenue en France ! Je suis Thomas Nguyen, votre chauffeur. Appelez-moi Thomas !', en: "Welcome to France! I'm Thomas Nguyen, your driver. Call me Thomas!", tip: '« Appelez-moi Thomas » = call me Thomas: now his first name is fine. Without that, it would be « Monsieur Nguyen ».' },
      { who: 'chauffeur', fr: 'Vous avez fait bon voyage ?', en: 'Did you have a good trip?', tip: 'Literally "you have made good journey?". You\'ll hear it everywhere you arrive.' },
      { who: 'vous', fr: 'Oui, très bon, merci !', en: 'Yes, very good, thank you!' },
      { who: 'chauffeur', fr: 'Je prends vos valises.', en: "I'll take your suitcases.", pose: { chauffeur: 'suitcase' }, tip: 'French often uses the present tense for "I\'ll do it right now": « je prends » = I take / I\'ll take.' },
      { who: 'vous', fr: "Merci, c'est très gentil !", en: "Thank you, that's very kind!", tip: '« Gentil » = kind, nice. The t is soft: zhahn-TEE.' },
      { who: 'vous', fr: 'Le trajet dure combien de temps ?', en: 'How long is the journey?', tip: '« Le trajet » is one journey from A to B. « Le voyage » is the whole trip.' },
      { who: 'chauffeur', fr: 'Environ une heure.', en: 'About an hour.', tip: '« Environ » = about, roughly. Careful: « une heure » is also one o\'clock. The question « combien de temps ? » tells you which.' },
      { who: 'chauffeur', fr: 'Votre voiture vous attend. Installez-vous, je vous en prie.', en: 'Your car is waiting for you. Make yourselves comfortable, please.', pose: { chauffeur: 'door' }, tip: '« Je vous en prie » here means "please, go ahead". After « merci » it means "you\'re welcome".' },
      { who: 'vous', fr: "Une limousine ! C'est magnifique !", en: "A limousine! It's magnificent!", pose: { sj: 'wow' } },
      { who: 'chauffeur', fr: 'Avec plaisir. En route !', en: "With pleasure. Let's go!", tip: '« En route ! » = off we go, on our way. English borrowed it from French.' },
    ],

    cards: [
      { emoji: '🙋', en: "That's us!", fr: "C'est nous !", hint: 'say NOO', tip: 'Point at the name card and smile!' },
      { emoji: '✈️', en: 'Did you have a good trip?', fr: 'Vous avez fait bon voyage ?', hint: 'vooz ah-VAY fay bohn vwah-YAHZH' },
      { emoji: '🧳', en: "I'll take your suitcases", fr: 'Je prends vos valises.', hint: 'zhuh prahn voh vah-LEEZ', tip: '« Vos » = your, for more than one thing. One suitcase: « votre valise ».' },
      { emoji: '🙏', en: "That's very kind!", fr: "C'est très gentil !", hint: 'say tray zhahn-TEE' },
      { emoji: '⏱️', en: 'How long is the journey?', fr: 'Le trajet dure combien de temps ?', hint: 'luh trah-ZHAY dür kohn-BYAN duh TAHN', tip: '« Durer » = to last. « Combien de temps » = how much time.' },
      { emoji: '🕐', en: 'About an hour', fr: 'Environ une heure.', hint: 'ahn-vee-ROHN ün UR', tip: 'Half an hour: « une demi-heure ». An hour and a half: « une heure et demie ».' },
      { emoji: '🚗', en: 'Make yourselves comfortable', fr: 'Installez-vous.', hint: 'an-stah-LAY VOO', tip: 'You\'ll hear it at the restaurant too, when you\'re shown to your table.' },
      { emoji: '🤩', en: "It's magnificent!", fr: "C'est magnifique !", hint: 'say mahn-yee-FEEK' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez la pancarte.', en: 'Tap the right thing in the picture.', answer: 'pancarte', why: 'La pancarte : « M. et Mme B-W — Bienvenue ! ». C\'est nous !' },
      { type: 'choice', prompt: 'Le chauffeur : « Vous êtes Stephanie et Jamie ? »', en: "He's looking for you. You say…", options: [
        { t: "Oui, c'est nous !", why: "Yes, that's us! Just right." },
        { t: 'Je suis votre chauffeur.', why: "I'm your driver: that's HIS line." },
        { t: 'Environ une heure.', why: 'About an hour: the answer to « combien de temps ? ».' },
      ], answer: "Oui, c'est nous !" },
      { type: 'order', prompt: 'How long is the journey?', en: 'Tap the words in order.', words: ['Le', 'trajet', 'dure', 'combien', 'de', 'temps ?'], why: 'Like « Le train part de quelle voie ? »: the subject first, the question at the end.',
        hints: [
          { about: ['Le', 'trajet'], t: 'Start with what you\'re asking about: « Le trajet… » (the journey).' },
          { about: ['dure'], t: 'Then the verb: « dure » (lasts), from « durer ».' },
          { about: ['combien', 'de', 'temps ?'], t: '« Combien de temps ? » (how much time?) is one block: combien · de · temps.' },
        ] },
      { type: 'tap', prompt: 'Touchez la casquette.', en: 'Tap the right thing in the picture.', answer: 'casquette', why: 'La casquette du chauffeur.' },
      { type: 'choice', prompt: '« Vous avez fait bon voyage ? »', en: 'You reply…', options: [
        { t: 'Oui, très bon, merci !', why: 'Yes, very good, thank you! The trip went well.' },
        { t: 'Bon voyage !', why: 'Have a good trip! That wishes someone a trip that\'s still to come, not one that\'s over.' },
        { t: 'Je prends vos valises.', why: "I'll take your suitcases: the chauffeur's line, not yours." },
      ], answer: 'Oui, très bon, merci !' },
      { type: 'order', prompt: "That's very kind!", en: 'Tap the words in order.', words: ["C'est", 'très', 'gentil !'], why: '« C\'est » + « très » + the describing word, like « C\'est très bon ! ».',
        hints: [
          { about: ["C'est"], t: 'Open with « C\'est » (it\'s / that\'s).' },
          { about: ['très', 'gentil !'], t: '« Très » (very) goes right in front of the word it boosts: « très gentil ».' },
        ] },
      { type: 'choice', prompt: '« Le trajet dure combien de temps ? » « Environ une heure. »', en: 'What does he mean?', options: [
        { t: 'About an hour', why: 'Yes! « Environ » = about, and the question asked how long.' },
        { t: 'At one o\'clock exactly', why: '« Une heure » can be one o\'clock, but you asked how long, and « environ » means about, not exactly.' },
        { t: 'Every hour', why: 'Every hour would be « toutes les heures ».' },
      ], answer: 'About an hour' },
      { type: 'tap', prompt: 'Touchez la portière.', en: 'Tap the right thing in the picture.', answer: 'portiere', why: 'La portière de la limousine. « Installez-vous ! »' },
      { type: 'order', prompt: 'Make yourselves comfortable, please.', en: 'Tap the words in order.', words: ['Installez-vous,', 'je', 'vous', 'en', 'prie.'], why: 'An invitation, then the polite « je vous en prie ».',
        hints: [
          { about: ['Installez-vous,'], t: 'The invitation comes first: « Installez-vous » (settle in).' },
          { about: ['je', 'vous', 'en', 'prie.'], t: '« Je vous en prie » is one fixed block: je · vous · en · prie.' },
        ] },
      { type: 'choice', prompt: '« Je prends vos valises. »', en: 'You reply…', options: [
        { t: "Merci, c'est très gentil !", why: "Thank you, that's very kind! Perfect." },
        { t: "C'est nous !", why: "That's us! You said that when you saw the card." },
        { t: 'Bienvenue !', why: 'Welcome! That\'s for the person receiving guests: him, not you.' },
      ], answer: "Merci, c'est très gentil !" },
      { type: 'listen', who: 'chauffeur', line: 'Environ une heure.', lineEn: 'About an hour.',
        prompt: 'How long is the drive?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'About an hour', why: '« Environ » = about; « une heure » = one hour.' },
        { t: 'About half an hour', why: 'Half an hour is « une demi-heure ».' },
        { t: 'About two hours', why: 'Two hours is « deux heures ».' },
      ], answer: 'About an hour' },
      { type: 'listen', who: 'chauffeur', reply: true, line: 'Vous avez fait bon voyage ?', lineEn: 'Did you have a good journey?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Oui, très bon, merci !', why: 'Yes, very good, thank you: he asked about the journey.' },
        { t: "Oui, c'est nous !", why: 'Yes, that\'s us: the answer when he asks if you\'re Stephanie and Jamie.' },
        { t: 'Environ une heure.', why: 'About an hour: that\'s his answer about the drive, not yours.' },
      ], answer: 'Oui, très bon, merci !' },
    ],

    sayIt: [
      { fr: "Bonjour ! Oui, c'est nous !", en: "Good morning! Yes, that's us!", hint: 'bohn-ZHOOR ! WEE, say NOO' },
      { fr: 'Oui, très bon, merci !', en: 'Yes, very good, thank you!', hint: 'WEE, tray BOHN, mair-SEE' },
      { fr: "Merci, c'est très gentil !", en: "Thank you, that's very kind!", hint: 'mair-SEE, say tray zhahn-TEE' },
      { fr: 'Le trajet dure combien de temps ?', en: 'How long is the journey?', hint: 'luh trah-ZHAY dür kohn-BYAN duh TAHN' },
      { fr: "Une limousine ! C'est magnifique !", en: "A limousine! It's magnificent!", hint: 'ün lee-moo-ZEEN ! say mahn-yee-FEEK' },
    ],
  },

  /* Lesson 6 « À la réception »: check-in, the afternoon the limousine drops them off. Opens with the draft schedule's
     week-6 hotel-name reveal. SECRECY: the hall is a generic country-house hotel; nothing names it, and the dialogue
     states no real fact about the stay (no number of nights, no room type that could be checked). */
  {
    week: 6, unlock: '2027-02-05T07:00:00', scene: 'hotel', music: 'accordion',
    titleFr: 'À la réception', titleEn: 'Checking in at the hotel',
    dialogueView: { x: 320, y: 185, w: 680, h: 425 },
    // v1.130: Cliquot on the floor in front of the reception desk, between J and Priya; S & J on her left
    cliquot: { x: 800, ground: 620, size: 112, sj: 'left', from: 'left' },

    // the reception hall: the staircase and the luggage trolley on the left, the desk on the right
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: chariot, flutes, tapis
      { id: 'receptionniste', fr: 'la réceptionniste', en: 'the receptionist', hint: 'lah ray-sep-syoh-NEEST', tip: 'The same word for a man, with « le »: « le réceptionniste ».', link: { fr: 'Bonjour, et bienvenue !', en: 'Hello, and welcome!' } },
      { id: 'reception', fr: 'la réception', en: 'the reception (the front desk)', hint: 'lah ray-sep-SYOHN', tip: 'Also a party: « une réception » after a wedding.', link: { fr: 'La réception est ouverte jour et nuit.', en: 'Reception is open day and night.' } },
      { id: 'sonnette', fr: 'la sonnette', en: 'the desk bell', hint: 'lah soh-NET', tip: 'From « sonner », to ring. The doorbell at home is « la sonnette » too.', link: { fr: 'Ding ! Il y a quelqu\'un ?', en: 'Ding! Is anyone there?' } },
      { id: 'registre', fr: 'le registre', en: 'the guest book', hint: 'luh ruh-ZHEESTR', tip: 'Today you usually fill in « une fiche » (a form) instead.', link: { fr: 'Vous pouvez signer ici ?', en: 'Could you sign here?' } },
      { id: 'lustre', fr: 'le lustre', en: 'the chandelier', hint: 'luh LÜSTR', tip: 'Like "lustre" in English: the shine of all that crystal (« le cristal »).', link: { fr: 'Quel beau lustre !', en: 'What a beautiful chandelier!' } },
      { id: 'escalier', fr: "l'escalier", g: 'm', en: 'the staircase', hint: 'less-kah-LYAY', tip: 'One step is « une marche ». The lift (elevator) is « l\'ascenseur ».', link: { fr: "L'escalier est à gauche.", en: 'The stairs are on the left.' } },
      { id: 'bouquet', fr: 'le bouquet', en: 'the bouquet', hint: 'luh boo-KAY', tip: 'White and pink roses: « des roses blanches et roses ». Yes, « rose » is the flower and the colour.', link: { fr: 'Ça sent bon les roses !', en: 'The roses smell lovely!' } },
      { id: 'gueridon', fr: "le guéridon", en: "the little round table", hint: "luh gay-ree-DOHN", tip: "A small round table on one leg: a very French piece of furniture." },
      { id: 'rideaux', fr: "les rideaux", g: 'm', en: "the curtains", hint: "lay ree-DOH", tip: "One curtain: « un rideau ». At the theatre, « le rideau » goes up!" },
      { id: 'rose', fr: "la rose", en: "the rose", hint: "lah ROZ", tip: "The colour pink is « rose » too, and so is rosé champagne: « le champagne rosé »." },
    ],

    // poses: sj checkin | key | stairs; receptionniste hello | key | point. Default { sj: 'checkin', receptionniste: 'hello' }
    dialogue: [
      { who: 'receptionniste', fr: 'Bonjour, madame, monsieur, et bienvenue ! Je m\'appelle Priya.', en: "Good afternoon, madam, sir, and welcome! My name is Priya.", pose: { sj: 'checkin', receptionniste: 'hello' }, tip: '« Bonjour » works all day until the evening; then it\'s « bonsoir ». Hotel staff often give their first name so you can ask for them: « Priya, s\'il vous plaît ? »' },
      { who: 'vous', fr: 'Bonjour ! Nous avons une réservation au nom de B-W.', en: 'Good afternoon! We have a reservation in the name of B-W.', tip: '« Au nom de… » = in the name of… Spell it out if you need to: the French alphabet is worth a lesson of its own!' },
      { who: 'receptionniste', fr: 'Oui, je vois. Une chambre double, c\'est bien ça ?', en: 'Yes, I see it. A double room, is that right?', tip: '« C\'est bien ça ? » = is that right? Answer « Oui, c\'est ça. »' },
      { who: 'vous', fr: "Oui, c'est ça.", en: "Yes, that's right." },
      { who: 'receptionniste', fr: 'Une coupe de champagne de bienvenue ?', en: 'A welcome glass of champagne?', tip: 'Look at the little table: the flutes are ready!' },
      { who: 'vous', fr: 'Avec plaisir, merci !', en: 'With pleasure, thank you!' },
      // v1.130: Cliquot (DESIGN.md arc): why she can stay in the room
      { who: 'vous', fr: 'Et cette petite chienne… Elle est perdue. Les chiens sont acceptés ?', en: "And this little dog… She's lost. Are dogs allowed?", pose: { cliquot: 'stranger' }, tip: '« Perdu » = lost; for a female, « perdue » (it sounds the same). « Accepté » = allowed: « Les chiens sont acceptés ? », and the s of « sont » joins on: sohn-tak-sep-TAY.' },
      { who: 'receptionniste', fr: 'Oui, les chiens sont les bienvenus ! Pauvre petite…', en: 'Yes, dogs are welcome! Poor little thing…', pose: { cliquot: 'sj' }, tip: 'Many French hotels take dogs, often for a small extra charge, « un supplément ». When booking, look for « animaux acceptés » (pets allowed).' },
      { who: 'vous', fr: 'Le petit-déjeuner est à quelle heure ?', en: 'What time is breakfast?', tip: '« Le petit-déjeuner » = the "little lunch". Lunch is « le déjeuner », dinner « le dîner ».' },
      { who: 'receptionniste', fr: 'De sept heures à dix heures et demie.', en: 'From seven to half past ten.', tip: '« De… à… » = from… to…. « Et demie » = and a half.' },
      { who: 'vous', fr: 'Et quel est le code du wifi ?', en: "And what's the wifi password?", tip: 'Wifi is said « wee-FEE ». The password is « le code » or « le mot de passe ».' },
      { who: 'receptionniste', fr: 'Il est dans la chambre. Voici votre clé : chambre douze, au premier étage.', en: "It's in the room. Here's your key: room twelve, on the first floor.", pose: { receptionniste: 'key' }, tip: '« Le premier étage » is one floor up (the American second floor). The ground floor is « le rez-de-chaussée ».' },
      { who: 'vous', fr: 'Merci ! Quelle belle clé !', en: 'Thank you! What a beautiful key!', pose: { sj: 'key' }, tip: '« Quelle belle… ! » = what a beautiful…! « Clé » is feminine, so « belle ».' },
      { who: 'receptionniste', fr: "L'escalier est à gauche. Bon séjour !", en: 'The stairs are on the left. Enjoy your stay!', pose: { receptionniste: 'point' } },
      { who: 'vous', fr: 'Allons voir la chambre !', en: "Let's go and see the room!", pose: { sj: 'stairs' }, tip: '« Allons… ! » = let\'s go…! From « aller », to go.' },
    ],

    cards: [
      { emoji: '🛎️', en: 'We have a reservation in the name of…', fr: 'Nous avons une réservation au nom de…', hint: 'nooz ah-VOHN ün ray-zair-vah-SYOHN oh NOHM duh', tip: 'The s of « nous » joins on to « avons »: nooz-ah-VOHN.' },
      { emoji: '🛏️', en: 'A double room', fr: 'Une chambre double', hint: 'ün SHAHMBR DOOBL', tip: 'Two separate beds: « une chambre avec deux lits » or « lits jumeaux » (twin beds).' },
      { emoji: '🥐', en: 'What time is breakfast?', fr: 'Le petit-déjeuner est à quelle heure ?', hint: 'luh puh-TEE day-zhuh-NAY ay tah kel UR' },
      { emoji: '🕢', en: 'From seven to half past ten', fr: 'De sept heures à dix heures et demie.', hint: 'duh SET UR ah DEEZ UR ay duh-MEE', tip: 'Quarter past is « et quart », quarter to is « moins le quart ».' },
      { emoji: '📶', en: "What's the wifi password?", fr: 'Quel est le code du wifi ?', hint: 'kel ay luh KOD dü wee-FEE' },
      { emoji: '🔑', en: 'Here is your key', fr: 'Voici votre clé.', hint: 'vwah-SEE VOTR KLAY', tip: '« Votre » = your, for one thing. Several keys: « vos clés ».' },
      { emoji: '⬆️', en: 'On the first floor', fr: 'Au premier étage', hint: 'oh pruh-MYAY ay-TAHZH', tip: 'One floor up from the ground floor, « le rez-de-chaussée ».' },
      { emoji: '🥂', en: 'With pleasure!', fr: 'Avec plaisir !', hint: 'ah-VEK play-ZEER', tip: 'A warm way to say yes to any offer.' },
      { emoji: '🐩', en: 'Are dogs allowed?', fr: 'Les chiens sont acceptés ?', hint: 'lay SHYAN sohn tak-sep-TAY', tip: 'On a door or a website you\'ll see « chiens acceptés » (dogs allowed) or « chiens interdits » (no dogs).' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez la sonnette.', en: 'Tap the right thing in the picture.', answer: 'sonnette', why: 'La sonnette, the little brass bell on the desk. Ding !' },
      { type: 'choice', prompt: 'La réceptionniste : « Bonjour, et bienvenue ! »', en: 'You say…', options: [
        { t: 'Nous avons une réservation au nom de B-W.', why: 'We have a reservation in the name of B-W. The perfect start.' },
        { t: 'Quel est le code du wifi ?', why: 'What\'s the wifi password? A fine question, but check in first!' },
        { t: 'Bon séjour !', why: 'Enjoy your stay! That\'s HER line as you leave the desk.' },
      ], answer: 'Nous avons une réservation au nom de B-W.' },
      { type: 'order', prompt: 'We have a reservation.', en: 'Tap the words in order.', words: ['Nous', 'avons', 'une', 'réservation.'], why: 'Subject, verb, then what you have: just like English.',
        hints: [
          { about: ['Nous', 'avons'], t: '« Nous avons » = we have, from « avoir ». « Nous » comes first.' },
          { about: ['une', 'réservation.'], t: '« Une » (a) sits right in front of its noun: « une réservation ».' },
        ] },
      { type: 'tap', prompt: 'Touchez le lustre.', en: 'Tap the right thing in the picture.', answer: 'lustre', why: 'Le lustre, all crystal and candles.' },
      { type: 'choice', prompt: '« De sept heures à dix heures et demie. »', en: 'When is breakfast?', options: [
        { t: '7:00 to 10:30', why: 'Yes! « Et demie » = and a half: half past ten.' },
        { t: '7:00 to 10:15', why: 'Quarter past would be « dix heures et quart ».' },
        { t: '7:30 to 10:00', why: 'That would be « de sept heures et demie à dix heures ».' },
      ], answer: '7:00 to 10:30' },
      { type: 'order', prompt: 'What time is breakfast?', en: 'Tap the words in order.', words: ['Le', 'petit-déjeuner', 'est', 'à', 'quelle', 'heure ?'], why: 'Like « Le train est à l\'heure ? »: the thing first, then « est à quelle heure ? ».',
        hints: [
          { about: ['Le', 'petit-déjeuner'], t: 'Start with what you\'re asking about: « Le petit-déjeuner… ».' },
          { about: ['est'], t: 'Then the verb: « est » (is).' },
          { about: ['à', 'quelle', 'heure ?'], t: '« À quelle heure ? » (at what time?) is one block: à · quelle · heure.' },
        ] },
      { type: 'choice', prompt: '« Chambre douze, au premier étage. »', en: 'Where is your room?', options: [
        { t: 'One floor up', why: 'Yes! « Le premier étage » is the first floor above the ground floor (an American "second floor").' },
        { t: 'On the ground floor', why: 'The ground floor is « le rez-de-chaussée ».' },
        { t: 'On the top floor', why: 'The top floor is « le dernier étage » (the last floor).' },
      ], answer: 'One floor up' },
      { type: 'tap', prompt: "Touchez l'escalier.", en: 'Tap the right thing in the picture.', answer: 'escalier', why: "L'escalier. « L'escalier est à gauche » : allons voir la chambre !" },
      { type: 'order', prompt: 'Here is your key.', en: 'Tap the words in order.', words: ['Voici', 'votre', 'clé.'], why: '« Voici » first, then what you\'re handing over, as at the airport: « Voici nos passeports ».',
        hints: [
          { about: ['Voici'], t: '« Voici » (here is) opens the sentence.' },
          { about: ['votre', 'clé.'], t: '« Votre » (your) goes in front of the noun: « votre clé ». One key, so « votre », not « vos ».' },
        ] },
      { type: 'choice', prompt: '« Une coupe de champagne de bienvenue ? »', en: 'You reply…', options: [
        { t: 'Avec plaisir, merci !', why: 'With pleasure, thank you! Santé !' },
        { t: 'Je vous en prie.', why: "You're welcome: the answer to « merci », and she didn't thank you." },
        { t: "L'addition, s'il vous plaît.", why: 'The bill, please! It\'s a welcome glass: there\'s no bill.' },
      ], answer: 'Avec plaisir, merci !' },
      { type: 'listen', who: 'receptionniste', line: 'De sept heures à dix heures et demie.', lineEn: 'From seven to half past ten.',
        prompt: 'When is breakfast?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '7:00 to 10:30', why: '« Sept heures » to « dix heures et demie » (half past ten).' },
        { t: '7:00 to 10:15', why: 'A quarter past is « et quart »; she said « et demie ».' },
        { t: '6:00 to 10:30', why: 'Six is « six heures »; she said « sept ».' },
      ], answer: '7:00 to 10:30' },
      { type: 'listen', who: 'receptionniste', line: 'Chambre douze, au premier étage.', lineEn: 'Room twelve, on the first floor.',
        prompt: 'Which room, and which floor?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Room 12, first floor', why: '« Douze » = 12; « au premier étage » = on the first floor (one floor up).' },
        { t: 'Room 2, first floor', why: 'Two is « deux ». She said « douze ».' },
        { t: 'Room 12, ground floor', why: 'The ground floor is « le rez-de-chaussée ».' },
      ], answer: 'Room 12, first floor' },
    ],

    sayIt: [
      { fr: 'Bonjour ! Nous avons une réservation au nom de B-W.', en: 'Good afternoon! We have a reservation in the name of B-W.', hint: 'bohn-ZHOOR ! nooz ah-VOHN ün ray-zair-vah-SYOHN oh NOHM duh…' },
      { fr: 'Le petit-déjeuner est à quelle heure ?', en: 'What time is breakfast?', hint: 'luh puh-TEE day-zhuh-NAY ay tah kel UR' },
      { fr: 'Quel est le code du wifi ?', en: "What's the wifi password?", hint: 'kel ay luh KOD dü wee-FEE' },
      { fr: 'Avec plaisir, merci !', en: 'With pleasure, thank you!', hint: 'ah-VEK play-ZEER, mair-SEE' },
      { fr: 'Merci ! Quelle belle clé !', en: 'Thank you! What a beautiful key!', hint: 'mair-SEE ! kel bel KLAY' },
    ],
  },

  /* Lesson 7 « Dans la chambre »: the next morning, room service and asking for things. SECRECY: a generic room, no
     hotel name or real feature; nothing here is a real fact about the stay (the wake-up time is made up). */
  {
    week: 16, unlock: '2027-04-16T07:00:00', scene: 'chambre', music: 'accordion',
    titleFr: 'Dans la chambre', titleEn: 'In our room',
    dialogueView: { x: 140, y: 150, w: 760, h: 475 },
    // v1.138: Cliquot curled up ON the bed, on the duvet below the pillows; already there when the room opens (from: 'none')
    cliquot: { x: 545, ground: 400, size: 88, sj: 'left', from: 'none' },

    // the room: the balcony on the left, the bed in the middle, the waitress and her trolley by the door
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: chariot, croissants
      { id: 'serveuse', fr: 'la serveuse', en: 'the waitress', hint: 'lah sair-VUHZ', tip: 'The waiter at the terrace was « le serveur »: -eur becomes -euse for a woman.', link: { fr: 'Le service en chambre !', en: 'Room service!' } },
      { id: 'cloche', fr: 'la cloche', en: 'the dome cover', hint: 'lah KLOSH', tip: 'Also a bell: a church bell is « une cloche ». Both have the same shape!', link: { fr: "Qu'est-ce qu'il y a sous la cloche ?", en: "What's under the cover?" } },
      { id: 'lit', fr: 'le lit', en: 'the bed', hint: 'luh LEE', tip: 'The t is silent. A double bed: « un grand lit ». Going to bed: « aller au lit ».', link: { fr: 'Le lit est très confortable.', en: 'The bed is very comfortable.' } },
      { id: 'oreiller', fr: "l'oreiller", g: 'm', en: 'the pillow', hint: 'loh-ray-YAY', tip: 'From « l\'oreille », the ear: the thing you rest your ear on.', link: { fr: 'Un oreiller de plus, s\'il vous plaît.', en: 'One more pillow, please.' } },
      { id: 'chevet', fr: 'la lampe de chevet', en: 'the bedside lamp', hint: 'lah LAHMP duh shuh-VAY', tip: '« Le chevet » is the head of the bed; the bedside table is « la table de chevet ». A book you keep there is « un livre de chevet », a favourite.', link: { fr: 'Tu peux allumer la lampe ?', en: 'Can you turn on the lamp?' } },
      { id: 'balcon', fr: 'le balcon', en: 'the balcony', hint: 'luh bahl-KOHN', tip: 'The same as in English, with the stress at the end.', link: { fr: 'Prenons le café sur le balcon !', en: "Let's have our coffee on the balcony!" } },
      { id: 'peignoirs', fr: 'les peignoirs', g: 'm', en: 'the bathrobes', hint: 'lay pen-YWAHR', tip: 'From « peigner », to comb: once the robe you wore to have your hair done. One robe: « un peignoir ».', link: { fr: 'Les peignoirs sont si doux !', en: 'The bathrobes are so soft!' } },
      { id: 'chaussons', fr: 'les chaussons', g: 'm', en: 'the slippers', hint: 'lay shoh-SOHN', tip: 'From « les chaussures » (shoes). Also « les pantoufles ». « Un chausson aux pommes » is an apple turnover!', link: { fr: 'Où sont mes chaussons ?', en: 'Where are my slippers?' } },
      { id: 'couette', fr: "la couette", en: "the duvet", hint: "lah KWET", tip: "Also a ponytail! The green throw on top is « un plaid »." },
      { id: 'cafetiere', fr: "la cafetière", en: "the coffee pot", hint: "lah kaf-TYAIR", tip: "Also a coffee maker. A coffee with milk: « un café au lait » or « un café crème »." },
    ],

    // poses: sj robes | asking | breakfast; serveuse hello | cloche | towels. Default { sj: 'robes', serveuse: 'hello' }
    dialogue: [
      { who: 'serveuse', fr: 'Toc toc ! Le service en chambre !', en: 'Knock knock! Room service!', pose: { sj: 'robes', serveuse: 'hello' }, tip: '« Toc toc » is how French knocks on a door.' },
      { who: 'vous', fr: 'Entrez ! Bonjour, madame !', en: 'Come in! Good morning!', tip: '« Entrez » = come in, the polite « vous » form of « entrer ».' },
      { who: 'serveuse', fr: 'Bonjour ! Je suis Maryse. Où est-ce que je pose le plateau ?', en: "Good morning! I'm Maryse. Where shall I put the tray?", tip: '« Où est-ce que… ? » = where…? « Poser » = to put down. She gives her first name, so « Merci, Maryse ! » is friendly and fine.' },
      { who: 'vous', fr: 'Sur la table, près de la fenêtre, merci.', en: 'On the table, by the window, thank you.', tip: '« Sur » = on, « près de » = near.' },
      { who: 'serveuse', fr: "Et voilà ! Des œufs brouillés, des croissants, du café et du jus d'orange. Bon appétit !", en: 'There you are! Scrambled eggs, croissants, coffee and orange juice. Enjoy your meal!', pose: { serveuse: 'cloche' }, tip: '« Des », « du »: "some". « Du café » = (some) coffee.' },
      { who: 'vous', fr: "Merci, ça a l'air délicieux !", en: 'Thank you, it looks delicious!', tip: '« Avoir l\'air » = to look (like). « Ça a l\'air bon ! » = that looks good!' },
      { who: 'vous', fr: "Pourriez-vous nous apporter un oreiller de plus, s'il vous plaît ?", en: 'Could you bring us one more pillow, please?', pose: { sj: 'asking', serveuse: 'hello' }, tip: '« Pourriez-vous… ? » = could you…? The most polite way to ask. « De plus » = more, extra.' },
      { who: 'vous', fr: 'Et il nous faut deux serviettes.', en: 'And we need two towels.', tip: '« Il nous faut… » = we need…. « Une serviette » is a towel AND a napkin.' },
      { who: 'serveuse', fr: 'Bien sûr ! Je reviens tout de suite.', en: "Of course! I'll be right back.", tip: '« Tout de suite » = right away. You\'ll hear it everywhere.' },
      { who: 'serveuse', fr: 'Voici vos serviettes et votre oreiller.', en: 'Here are your towels and your pillow.', pose: { serveuse: 'towels' }, tip: '« Vos » for several things (the towels), « votre » for one (the pillow).' },
      // v1.138: Cliquot (DESIGN.md arc): the barman said in 15 her owners are back on Saturday; today's the day
      { who: 'serveuse', fr: 'Oh, un chien sur le lit ! Il est à vous ?', en: 'Oh, a dog on the bed! Is he yours?', pose: { cliquot: 'stranger' }, tip: 'Maryse says « il » because she says « un chien ». « Il est à vous ? » = is he yours? (Lesson 1\'s « être à »).' },
      { who: 'vous', fr: "Non, elle n'est pas à nous… On la rend à ses maîtres demain !", en: "No, she isn't ours… We're giving her back to her owners tomorrow!", pose: { cliquot: 'sj' }, tip: '« Rendre » = to give back: « on la rend » = we\'re giving her back. « Ses maîtres » = her owners (two of them, so « ses »). « Demain » = tomorrow.' },
      { who: 'vous', fr: 'Merci beaucoup ! Pourriez-vous nous réveiller à sept heures demain ?', en: 'Thank you so much! Could you wake us at seven tomorrow?', tip: 'A wake-up call is « un réveil téléphonique ». An alarm clock is « un réveil ».' },
      { who: 'serveuse', fr: "C'est noté. Bonne journée !", en: "Noted. Have a lovely day!", pose: { serveuse: 'hello' }, tip: '« C\'est noté » = I\'ve made a note of it. « Bonne journée » = have a good day.' },
      { who: 'vous', fr: 'Quelle vue magnifique !', en: 'What a magnificent view!', pose: { sj: 'breakfast' }, tip: '« Quelle… ! » = what a…! « Vue » is feminine, so « quelle ».' },
    ],

    cards: [
      { emoji: '🛎️', en: 'Room service!', fr: 'Le service en chambre !', hint: 'luh sair-VEES ahn SHAHMBR', tip: 'Literally "the service in room".' },
      { emoji: '🚪', en: 'Come in!', fr: 'Entrez !', hint: 'ahn-TRAY', tip: 'To a friend: « Entre ! » (said the same, without the -ay).' },
      { emoji: '🍽️', en: 'Where shall I put the tray?', fr: 'Où est-ce que je pose le plateau ?', hint: 'oo ESS kuh zhuh POZ luh plah-TOH' },
      { emoji: '🛏️', en: 'Could you bring us one more pillow?', fr: 'Pourriez-vous nous apporter un oreiller de plus ?', hint: 'poo-ryay-VOO nooz ah-por-TAY uhn oh-ray-YAY duh PLÜS', tip: 'The s of « nous » joins on to « apporter »: nooz-ah-por-TAY.' },
      { emoji: '🧺', en: 'We need two towels', fr: 'Il nous faut deux serviettes.', hint: 'eel noo FOH duh sair-VYET', tip: '« Il faut » = it is necessary. Add « nous »: we need.' },
      { emoji: '❄️', en: "The air conditioning isn't working", fr: 'La climatisation ne marche pas.', hint: 'lah klee-mah-tee-zah-SYOHN nuh MARSH PAH', tip: '« Marcher » = to walk, and also to work (for machines). Usually just « la clim ».' },
      { emoji: '⏰', en: 'Could you wake us at seven?', fr: 'Pourriez-vous nous réveiller à sept heures ?', hint: 'poo-ryay-VOO noo ray-vay-YAY ah SET UR' },
      { emoji: '🌄', en: 'What a magnificent view!', fr: 'Quelle vue magnifique !', hint: 'kel VÜ mahn-yee-FEEK' },
      { emoji: '🐩', en: "We're giving her back to her owners tomorrow", fr: 'On la rend à ses maîtres demain.', hint: 'ohn lah RAHN ah say METR duh-MAN', tip: '« On » = we, in everyday French. One more day with our little friend…' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez la cloche.', en: 'Tap the right thing in the picture.', answer: 'cloche', why: 'La cloche, the silver dome on the trolley. Breakfast is under it!' },
      { type: 'choice', prompt: '« Toc toc ! Le service en chambre ! »', en: 'You say…', options: [
        { t: 'Entrez !', why: 'Come in! Exactly right.' },
        { t: 'Bon appétit !', why: 'Enjoy your meal! That\'s HER line once the tray is down.' },
        { t: 'Bonne journée !', why: 'Have a good day! That\'s for when she leaves.' },
      ], answer: 'Entrez !' },
      { type: 'order', prompt: 'We need two towels.', en: 'Tap the words in order.', words: ['Il', 'nous', 'faut', 'deux', 'serviettes.'], why: '« Il faut » (it is necessary) with « nous » tucked in between: « il nous faut ».',
        hints: [
          { about: ['Il', 'faut'], t: 'The sentence is built on « il faut » (it is necessary): « Il » comes first.' },
          { about: ['nous'], t: '« Nous » (for us) slips in between: « il nous faut ».' },
          { about: ['deux', 'serviettes.'], t: 'Then what you need, number first: « deux serviettes ».' },
        ] },
      { type: 'tap', prompt: "Touchez l'oreiller.", en: 'Tap the right thing in the picture.', answer: 'oreiller', why: "L'oreiller, on the bed. Un oreiller de plus, s'il vous plaît !" },
      { type: 'choice', prompt: '« Où est-ce que je pose le plateau ? »', en: 'You reply…', options: [
        { t: 'Sur la table, merci.', why: 'On the table, thank you. Perfect.' },
        { t: 'À sept heures, merci.', why: 'At seven o\'clock: she asked WHERE (« où »), not when.' },
        { t: 'Deux serviettes, merci.', why: 'Two towels: that\'s a different request!' },
      ], answer: 'Sur la table, merci.' },
      { type: 'choice', prompt: '« La climatisation ne marche pas. »', en: 'What\'s wrong?', options: [
        { t: "The air conditioning isn't working", why: 'Yes! « Marcher » (to walk) also means to work, for a machine.' },
        { t: 'The lift is out of order', why: 'The lift is « l\'ascenseur ».' },
        { t: "We can't open the window", why: 'That would be « On ne peut pas ouvrir la fenêtre ».' },
      ], answer: "The air conditioning isn't working" },
      { type: 'order', prompt: 'What a magnificent view!', en: 'Tap the words in order.', words: ['Quelle', 'vue', 'magnifique !'], why: '« Quelle » first, then the noun, then the adjective: like « Quelle belle clé ! » with the adjective after.',
        hints: [
          { about: ['Quelle'], t: '« Quelle… ! » (what a…!) opens the sentence.' },
          { about: ['vue', 'magnifique !'], t: 'Most French adjectives come AFTER the noun: « une vue magnifique ».' },
        ] },
      { type: 'tap', prompt: 'Touchez le balcon.', en: 'Tap the right thing in the picture.', answer: 'balcon', why: 'Le balcon, with the vines beyond. Prenons le café sur le balcon !' },
      { type: 'order', prompt: 'Could you wake us at seven?', en: 'Tap the words in order.', words: ['Pourriez-vous', 'nous', 'réveiller', 'à', 'sept', 'heures ?'], why: 'The polite question first, then « nous » just before the verb it goes with: « nous réveiller » (wake us).',
        hints: [
          { about: ['Pourriez-vous'], t: 'Start with the polite question: « Pourriez-vous… ? » (could you…?).' },
          { about: ['nous', 'réveiller'], t: 'In French "us" goes BEFORE the verb: « nous réveiller » = wake us.' },
          { about: ['à', 'sept', 'heures ?'], t: 'The time comes last: « à sept heures » (at seven o\'clock).' },
        ] },
      { type: 'choice', prompt: '« Pourriez-vous nous apporter un oreiller de plus ? »', en: 'What are you asking for?', options: [
        { t: 'One more pillow', why: 'Yes! « De plus » = extra, one more.' },
        { t: 'A softer pillow', why: 'Softer would be « plus doux ».' },
        { t: 'No more pillows', why: '« Plus de… » can mean "no more" in a negative sentence, but here it\'s « un oreiller de plus »: one extra.' },
      ], answer: 'One more pillow' },
      { type: 'listen', who: 'serveuse', line: 'Bien sûr ! Je reviens tout de suite.', lineEn: "Of course! I'll be right back.",
        prompt: 'What does she say?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "Of course! I'll be right back.", why: '« Je reviens » = I\'m coming back; « tout de suite » = right away.' },
        { t: 'Sorry, we have no more.', why: 'That would be « Désolée, il n\'y en a plus ».' },
        { t: 'Come in!', why: 'That\'s « Entrez ! », what YOU say when she knocks.' },
      ], answer: "Of course! I'll be right back." },
      { type: 'listen', who: 'serveuse', reply: true, line: 'Toc toc ! Le service en chambre !', lineEn: 'Knock knock! Room service!',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Entrez !', why: 'Come in!' },
        { t: 'Bonne nuit !', why: 'Good night: not when breakfast arrives!' },
        { t: 'La climatisation ne marche pas.', why: 'The air conditioning doesn\'t work: maybe later, but first let her in.' },
      ], answer: 'Entrez !' },
    ],

    sayIt: [
      { fr: 'Entrez ! Bonjour, madame !', en: 'Come in! Good morning!', hint: 'ahn-TRAY ! bohn-ZHOOR, mah-DAM' },
      { fr: "Pourriez-vous nous apporter un oreiller de plus, s'il vous plaît ?", en: 'Could you bring us one more pillow, please?', hint: 'poo-ryay-VOO nooz ah-por-TAY uhn oh-ray-YAY duh PLÜS, seel voo PLAY' },
      { fr: 'Il nous faut deux serviettes.', en: 'We need two towels.', hint: 'eel noo FOH duh sair-VYET' },
      { fr: 'La climatisation ne marche pas.', en: "The air conditioning isn't working.", hint: 'lah klee-mah-tee-zah-SYOHN nuh MARSH PAH' },
      { fr: 'Pourriez-vous nous réveiller à sept heures ?', en: 'Could you wake us at seven?', hint: 'poo-ryay-VOO noo ray-vay-YAY ah SET UR' },
      { fr: 'Quelle vue magnifique !', en: 'What a magnificent view!', hint: 'kel VÜ mahn-yee-FEEK' },
    ],
  },

  /* Lesson 8 « À la cave »: a cellar tour and a tasting. SECRECY: a generic cellar, no champagne house named, no label
     or logo; the figures (30 m, 12 °C, millions of bottles) are true of Champagne in general, not of one house.
     Check the unlock week against REVEAL_SCHEDULE's week-10 "champagne house visit" reveal. */
  {
    week: 5, unlock: '2027-01-29T07:00:00', scene: 'cave', music: 'accordion',
    titleFr: 'À la cave', titleEn: 'In the champagne cellar',
    dialogueView: { x: 130, y: 125, w: 800, h: 500 },

    // the cellar: the tunnel on the left, the riddling racks in the middle, the guide and his barrel on the right
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: bouteilles, seau, flutes
      { id: 'guide', fr: 'le guide', en: 'the guide', hint: 'luh GHEED', tip: 'The u is silent: GHEED. A guidebook is also « un guide ». A woman guide: « la guide ».', link: { fr: 'Suivez le guide !', en: 'Follow the guide!' } },
      { id: 'voute', fr: 'la voûte', en: 'the vaulted ceiling (the vault)', hint: 'lah VOOT', tip: 'The ^ marks an old s that English kept: vault. « Voûté » = vaulted.', link: { fr: 'Quelle belle voûte !', en: 'What a beautiful vault!' } },
      { id: 'craie', fr: 'la craie', en: 'the chalk', hint: 'lah KRAY', tip: 'Champagne sits on chalk: it keeps the cellars cool and damp all year. A chalk pit dug long ago is « une crayère ».', link: { fr: 'Les murs sont en craie.', en: 'The walls are made of chalk.' } },
      { id: 'galerie', fr: 'la galerie', en: 'the tunnel (the gallery)', hint: 'lah gah-luh-REE', tip: 'Kilometres of these run under Champagne. Also an art gallery or a shopping arcade.', link: { fr: 'La galerie est très longue !', en: 'The tunnel is very long!' } },
      { id: 'pupitre', fr: 'le pupitre', en: 'the riddling rack', hint: 'luh pü-PEETR', tip: 'Also a school desk or a music stand. Turning the bottles a little each day is « le remuage ».', link: { fr: "On tourne chaque bouteille d'un quart de tour.", en: 'Each bottle is turned a quarter turn.' } },
      { id: 'tonneau', fr: 'le tonneau', en: 'the barrel', hint: 'luh toh-NOH', tip: 'Also « le fût » or « la barrique ». Here it makes a tasting table.', link: { fr: 'Une dégustation sur un tonneau !', en: 'A tasting on a barrel!' } },
      { id: 'lanterne', fr: 'la lanterne', en: 'the lantern', hint: 'lah lahn-TAIRN', tip: 'The light it gives is « la lumière ». « Éclairer » = to light up.', link: { fr: 'Les lanternes éclairent la cave.', en: 'The lanterns light up the cellar.' } },
      { id: 'blouson', fr: "le blouson", en: "the jacket (a short casual one)", hint: "luh bloo-ZOHN", tip: "A smart suit jacket is « une veste ». A leather jacket: « un blouson en cuir »." },
      { id: 'cardigan', fr: "le gilet", en: "the cardigan", hint: "luh zhee-LAY", tip: "The same word as a waistcoat. Knitted: « un gilet en laine » (wool)." },
      { id: 'sol', fr: "le sol", en: "the floor", hint: "luh SOL", tip: "A wooden floor is « le parquet ». « Par terre » means on the floor / on the ground." },
    ],

    // poses: sj cave | asking | tasting; guide hello | bottle | pouring. Default { sj: 'cave', guide: 'hello' }
    dialogue: [
      { who: 'guide', fr: 'Bienvenue dans nos caves ! Je m\'appelle Élie, je suis votre guide. Nous sommes à trente mètres sous terre.', en: "Welcome to our cellars! My name is Élie, I'm your guide. We are thirty metres underground.", pose: { sj: 'cave', guide: 'hello' }, tip: 'Guides nearly always give their first name. « Sous terre » = under the ground. « Une cave » is a cellar, not a cave (that\'s « une grotte »).' },
      { who: 'vous', fr: 'Il fait frais ici !', en: "It's cool in here!", tip: '« Il fait… » for the weather: il fait chaud, il fait froid, il fait frais (cool, fresh).' },
      { who: 'guide', fr: "Oui, douze degrés toute l'année. C'est parfait pour le champagne.", en: "Yes, twelve degrees all year round. It's perfect for champagne.", tip: '« Toute l\'année » = all year. « Le champagne » (the wine) is masculine; « la Champagne » (the region) is feminine.' },
      { who: 'vous', fr: 'Combien de bouteilles y a-t-il ?', en: 'How many bottles are there?', pose: { sj: 'asking' }, tip: '« Combien de… ? » = how many…? « Y a-t-il » is « il y a » (there is) turned into a question.' },
      { who: 'guide', fr: 'Des millions ! Elles vieillissent ici pendant des années.', en: 'Millions! They age here for years.', tip: '« Vieillir » = to grow old. « Pendant » = for (a length of time).' },
      { who: 'vous', fr: "Et ça, qu'est-ce que c'est ?", en: 'And what is that?', tip: 'The question you\'ll use most: « Qu\'est-ce que c\'est ? » = what is it?' },
      { who: 'guide', fr: "C'est un pupitre. On tourne chaque bouteille d'un quart de tour.", en: 'It\'s a riddling rack. Each bottle is turned a quarter turn.', pose: { sj: 'cave', guide: 'bottle' }, tip: '« On » = one, we, people. « On tourne… » = we turn…, they turn….' },
      { who: 'guide', fr: 'Le dépôt descend dans le goulot, petit à petit.', en: 'The sediment slides down into the neck, little by little.', tip: '« Le goulot » is the neck of a bottle. « Petit à petit » = little by little.' },
      { who: 'vous', fr: "C'est fascinant !", en: "It's fascinating!", tip: 'Said the French way: fah-see-NAHN, no "t" at the end.' },
      { who: 'guide', fr: 'Et maintenant, la dégustation ! Voici notre brut.', en: 'And now, the tasting! Here is our brut.', pose: { guide: 'pouring' }, tip: '« Déguster » = to taste slowly, to savour. « Brut » = dry, the classic champagne.' },
      { who: 'vous', fr: 'Mmm… Je sens des notes de brioche !', en: 'Mmm… I can smell notes of brioche!', pose: { sj: 'tasting' }, tip: '« Sentir » = to smell (and to feel). Tasters talk of « notes »: de brioche, de pomme, de fleurs.' },
      { who: 'vous', fr: "C'est quel cépage ?", en: 'Which grape variety is it?', tip: '« Le cépage » = the grape variety. Champagne uses three: chardonnay, pinot noir, pinot meunier.' },
      { who: 'guide', fr: 'Du chardonnay, du pinot noir et du pinot meunier. Santé !', en: 'Chardonnay, pinot noir and pinot meunier. Cheers!', pose: { guide: 'hello' }, tip: '« Du » = some: a blend of all three.' },
      { who: 'vous', fr: "Santé ! Il est très frais, très fruité. On peut en acheter ?", en: 'Cheers! It\'s very fresh, very fruity. Can we buy some?', tip: '« En » = some (of it). « On peut en acheter ? » = can we buy some?' },
    ],

    cards: [
      { emoji: '🌡️', en: "It's cool in here!", fr: 'Il fait frais ici !', hint: 'eel feh FRAY ee-SEE', tip: '« Frais » is cool, and also fresh (bread, fish… or a champagne).' },
      { emoji: '🍾', en: 'How many bottles are there?', fr: 'Combien de bouteilles y a-t-il ?', hint: 'kohm-BYAN duh boo-TAY ee ah-TEEL', tip: 'The t in « a-t-il » is only there to make it easy to say.' },
      { emoji: '❓', en: 'What is that?', fr: "Qu'est-ce que c'est ?", hint: 'KESS kuh SAY' },
      { emoji: '🔄', en: 'Each bottle is turned a quarter turn', fr: "On tourne chaque bouteille d'un quart de tour.", hint: 'ohn TOORN SHAK boo-TAY dun KAR duh TOOR' },
      { emoji: '🥂', en: 'Can I taste?', fr: 'Je peux goûter ?', hint: 'zhuh PUH goo-TAY', tip: '« Goûter » = to taste. Children\'s afternoon snack is « le goûter » too.' },
      { emoji: '🥐', en: 'I can smell notes of brioche', fr: 'Je sens des notes de brioche.', hint: 'zhuh SAHN day NOT duh bree-OSH',
        alts: [
          { t: 'Je goûte de la brioche.', why: '« Goûter » = to taste. To smell is « sentir »: « je sens ».' },
          { t: 'Je prends une brioche.', why: 'I\'ll have a brioche: for the bakery, not the glass.' },
          { t: 'Je mange des notes de brioche.', why: '« Manger » = to eat. You smell notes: « je sens ».' },
        ] },
      { emoji: '🍇', en: 'Which grape variety is it?', fr: "C'est quel cépage ?", hint: 'say kel say-PAZH' },
      { emoji: '🛍️', en: 'Can we buy some?', fr: 'On peut en acheter ?', hint: 'ohn PUH ahn ash-TAY', tip: 'Say « en » and « acheter » together: ahn-nash-TAY.' },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez le pupitre.', en: 'Tap the right thing in the picture.', answer: 'pupitre', why: 'Le pupitre, the wooden rack with the bottles neck-down. Each one gets a quarter turn!' },
      { type: 'choice', prompt: '« Il fait frais ici ! »', en: 'What does she mean?', options: [
        { t: "It's cool in here!", why: 'Yes! « Il fait… » for the weather or the temperature, and « frais » = cool.' },
        { t: "It's dark in here!", why: 'Dark would be « Il fait sombre ici ! »' },
        { t: 'The bread is fresh!', why: '« Frais » can mean fresh, but « il fait frais » is always about the temperature.' },
      ], answer: "It's cool in here!" },
      { type: 'order', prompt: 'Can I taste?', en: 'Tap the words in order.', words: ['Je', 'peux', 'goûter ?'], why: '« Je peux » (I can) then the verb as it is in the dictionary: « goûter ».',
        hints: [
          { about: ['Je', 'peux'], t: 'Start with who can: « Je peux » (I can).' },
          { about: ['goûter ?'], t: 'After « pouvoir » the next verb stays in its basic form: « goûter » (to taste).' },
        ] },
      { type: 'tap', prompt: 'Touchez le tonneau.', en: 'Tap the right thing in the picture.', answer: 'tonneau', why: 'Le tonneau, the barrel. Today it\'s a tasting table!' },
      { type: 'choice', prompt: "« C'est quel cépage ? »", en: 'The guide answers…', options: [
        { t: 'Du chardonnay et du pinot noir.', why: 'Yes: « le cépage » is the grape variety.' },
        { t: 'À trente mètres sous terre.', why: 'That\'s where you are, not the grape!' },
        { t: 'Douze degrés.', why: 'That\'s the temperature of the cellar.' },
      ], answer: 'Du chardonnay et du pinot noir.' },
      { type: 'order', prompt: 'How many bottles are there?', en: 'Tap the words in order.', words: ['Combien', 'de', 'bouteilles', 'y', 'a-t-il ?'], why: '« Combien de » + the thing, then « y a-t-il » (is there / are there) turned round as a question.',
        hints: [
          { about: ['Combien', 'de'], t: 'Open with « Combien de… » (how many…).' },
          { about: ['bouteilles'], t: 'What you\'re counting comes straight after « de »: « combien de bouteilles ».' },
          { about: ['y', 'a-t-il ?'], t: '« Il y a » (there is) becomes « y a-t-il ? » in a question: « y » stays first.' },
        ] },
      { type: 'tap', prompt: 'Touchez la galerie.', en: 'Tap the right thing in the picture.', answer: 'galerie', why: 'La galerie, the long tunnel of bottles. There are kilometres of them!' },
      { type: 'choice', prompt: "« On tourne chaque bouteille d'un quart de tour. »", en: 'What happens to the bottles?', options: [
        { t: 'Each one is turned a quarter turn', why: 'Yes! « Un quart de tour » = a quarter turn. That\'s « le remuage ».' },
        { t: 'Each one is opened', why: 'Opening is « ouvrir » (or « déboucher »).' },
        { t: 'Each one is tasted', why: 'Tasting is « goûter » or « déguster ».' },
      ], answer: 'Each one is turned a quarter turn' },
      { type: 'order', prompt: 'I can smell notes of brioche.', en: 'Tap the words in order.', words: ['Je', 'sens', 'des', 'notes', 'de', 'brioche.'], why: '« Je sens » (I smell), then what: « des notes de brioche ».',
        hints: [
          { about: ['Je', 'sens'], t: 'Start with « Je sens » (I smell).' },
          { about: ['des', 'notes'], t: 'Then what you smell, with « des » (some): « des notes ».' },
          { about: ['de', 'brioche.'], t: 'Notes OF what? « de brioche ».' },
        ] },
      { type: 'choice', prompt: '« On peut en acheter ? »', en: 'What are you asking?', options: [
        { t: 'Can we buy some?', why: 'Yes! « Acheter » = to buy, and « en » = some (of it).' },
        { t: 'Can we taste some?', why: 'That would be « On peut en goûter ? »' },
        { t: 'Can we go in?', why: 'That would be « On peut entrer ? »' },
      ], answer: 'Can we buy some?' },
      { type: 'listen', who: 'guide', line: "Oui, douze degrés toute l'année.", lineEn: 'Yes, twelve degrees all year round.',
        prompt: 'How cool is the cellar?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '12 °C all year', why: '« Douze degrés » = 12 degrees; « toute l\'année » = all year.' },
        { t: '2 °C all year', why: 'Two is « deux ». He said « douze ».' },
        { t: '20 °C in summer', why: 'Twenty is « vingt »; « en été » would be in summer.' },
      ], answer: '12 °C all year' },
      { type: 'listen', who: 'guide', line: 'On tourne chaque bouteille d\'un quart de tour.', lineEn: 'Each bottle is turned a quarter turn.',
        prompt: 'What happens to the bottles on the riddling rack?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Each one is turned a quarter turn', why: '« Un quart de tour » = a quarter turn.' },
        { t: 'Each one is opened and tasted', why: 'Tasting is « la dégustation »: later!' },
        { t: 'They are counted every day', why: 'Counting is « compter ». He said « on tourne » (we turn).' },
      ], answer: 'Each one is turned a quarter turn' },
    ],

    sayIt: [
      { fr: 'Il fait frais ici !', en: "It's cool in here!", hint: 'eel feh FRAY ee-SEE' },
      { fr: 'Combien de bouteilles y a-t-il ?', en: 'How many bottles are there?', hint: 'kohm-BYAN duh boo-TAY ee ah-TEEL' },
      { fr: 'Je peux goûter ?', en: 'Can I taste?', hint: 'zhuh PUH goo-TAY' },
      { fr: 'Je sens des notes de brioche.', en: 'I can smell notes of brioche.', hint: 'zhuh SAHN day NOT duh bree-OSH' },
      { fr: "C'est quel cépage ?", en: 'Which grape variety is it?', hint: 'say kel say-PAZH' },
      { fr: 'On peut en acheter ?', en: 'Can we buy some?', hint: 'ohn PUH ahn-nash-TAY' },
    ],
  },

  /* Lesson 9 « À la fromagerie »: buying cheese, and small talk while it's wrapped. SECRECY: a generic village shop,
     no shop name or town. The week is a placeholder: the lessons get put in order later (the user, 29 Nov). */
  {
    week: 12, unlock: '2027-03-19T07:00:00', scene: 'fromagerie', music: 'accordion',
    titleFr: 'À la fromagerie', titleEn: 'At the cheese shop',
    dialogueView: { x: 130, y: 125, w: 800, h: 500 },
    // v1.136: Cliquot's cameo (no lines): dogs wait outside food shops, so she sits OUTSIDE on the street, seen through
    // the bottom of the big window just left of S, small (further back). No « chien » line, so she settles and curls up.
    cliquot: { x: 200, ground: 400, size: 55, sj: 'right', from: 'left' },

    // the shop: the window on the left, the shelves of cheese in the middle, the cheesemonger behind her counter
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: fromages, ardoise, panier, rue
      { id: 'fromagere', fr: 'la fromagère', en: 'the cheesemonger', hint: 'lah froh-mah-ZHAIR', tip: 'A man is « le fromager ». The shop is « la fromagerie ».', link: { fr: "Qu'est-ce que vous me conseillez ?", en: 'What do you recommend?' } },
      { id: 'etagere', fr: "l'étagère", g: 'f', en: 'the shelf', hint: 'lay-tah-ZHAIR', tip: 'Several shelves: « les étagères ». « Sur l\'étagère du haut » = on the top shelf.', link: { fr: "Celui-là, sur l'étagère.", en: 'That one, on the shelf.' } },
      { id: 'vitrine', fr: 'la vitrine', en: 'the glass display case', hint: 'lah vee-TREEN', tip: 'Also the shop window. Window-shopping is « faire du lèche-vitrine », literally licking the windows!', link: { fr: 'Celui dans la vitrine, s\'il vous plaît.', en: 'The one in the display case, please.' } },
      { id: 'meule', fr: 'la meule', en: 'the wheel (of cheese)', hint: 'lah MUHL', tip: 'Also a millstone, and a haystack. Half a wheel: « une demi-meule ».', link: { fr: 'Quelle belle meule !', en: 'What a beautiful wheel!' } },
      { id: 'couteau', fr: 'le couteau', en: 'the knife', hint: 'luh koo-TOH', tip: 'Plural with an x: « les couteaux ». A cheese knife is « un couteau à fromage ».', link: { fr: 'Elle coupe un petit morceau.', en: 'She cuts a little piece.' } },
      { id: 'papier', fr: 'le papier', en: 'the (wrapping) paper', hint: 'luh pah-PYAY', tip: 'Cheese goes home in waxed paper: « le papier ciré ».', link: { fr: 'Vous pouvez l\'emballer, s\'il vous plaît ?', en: 'Could you wrap it, please?' } },
      { id: 'foulard', fr: "le foulard", en: "the headscarf", hint: "luh foo-LAR", tip: "A light scarf for the head or neck. A warm winter scarf is « une écharpe »." },
      { id: 'chemisier', fr: "le chemisier", en: "the blouse", hint: "luh shuh-mee-ZYAY", tip: "A man's shirt is « une chemise »." },
      { id: 'maison', fr: "la maison", en: "the house", hint: "lah meh-ZOHN", tip: "« À la maison » means at home." },
      { id: 'pantalon', fr: "le pantalon", en: "the trousers", hint: "luh pahn-tah-LOHN", tip: "Singular in French: « un pantalon » is one pair." },
    ],

    // poses: sj look | tasting | chatting; fromagere hello | taste | parcel. Default { sj: 'look', fromagere: 'hello' }
    dialogue: [
      { who: 'fromagere', fr: "Bonjour ! Qu'est-ce qui vous ferait plaisir ?", en: 'Hello! What can I get you?', pose: { sj: 'look', fromagere: 'hello' }, tip: 'Literally "what would give you pleasure?": the friendliest way a shopkeeper says "what would you like?".' },
      { who: 'vous', fr: "Bonjour ! Qu'est-ce que vous me conseillez ?", en: 'Hello! What do you recommend?', tip: '« Conseiller » = to advise. « Qu\'est-ce que vous me conseillez ? » works in every shop and restaurant.' },
      { who: 'fromagere', fr: 'Le chaource, un fromage de la région. Il est doux et crémeux.', en: 'Chaource, a cheese from the area. It\'s mild and creamy.', tip: '« Doux » = mild (and soft, sweet, gentle). Its opposite for cheese: « fort » (strong).' },
      { who: 'vous', fr: 'Je peux goûter ?', en: 'Can I taste it?', tip: 'You learned it in the cellar! It works for cheese too.' },
      { who: 'fromagere', fr: 'Bien sûr ! Goûtez-moi ça !', en: 'Of course! Try this!', pose: { fromagere: 'taste' }, tip: '« Goûtez-moi ça ! » is a warm, chatty "try this!". The « moi » just adds friendliness.' },
      { who: 'vous', fr: 'Mmm, il est délicieux ! Lequel est le plus fort ?', en: 'Mmm, it\'s delicious! Which one is the strongest?', pose: { sj: 'tasting' }, tip: '« Lequel ? » = which one? (« Laquelle ? » for a feminine thing.)' },
      { who: 'fromagere', fr: 'Le langres. Il est plus fort, mais très bon !', en: 'Langres. It\'s stronger, but very good!', pose: { fromagere: 'hello' }, tip: '« Plus fort » = stronger; « le plus fort » = the strongest.' },
      { who: 'vous', fr: "Alors, un petit morceau de chaource, s'il vous plaît.", en: 'Then a small piece of chaource, please.', pose: { sj: 'look' }, tip: '« Un morceau » = a piece (a chunk). A thin slice is « une tranche ».' },
      { who: 'fromagere', fr: "Et voilà ! Il se garde une semaine au frais. Vous êtes d'où ?", en: 'There you are! It keeps for a week somewhere cool. Where are you from?', pose: { fromagere: 'parcel' }, tip: '« Se garder » = to keep. « Au frais » = somewhere cool (the fridge).' },
      { who: 'vous', fr: 'Nous venons du Canada.', en: 'We come from Canada.', pose: { sj: 'chatting' }, tip: '« Venir de » = to come from. « Du Canada » (le Canada), but « de France » (no article for la France).' },
      { who: 'fromagere', fr: 'Du Canada ! Vous êtes en vacances ?', en: 'From Canada! Are you on holiday?', pose: { fromagere: 'hello' }, tip: '« Les vacances » is always plural.' },
      { who: 'vous', fr: "Oui, c'est notre premier séjour en Champagne.", en: "Yes, it's our first stay in Champagne.", tip: '« Un séjour » = a stay. « En Champagne » for the region (feminine).' },
      { who: 'fromagere', fr: 'Vous avez de la chance, il fait beau cette semaine ! Revenez me voir : je m\'appelle Ana. Bonne fin de séjour !', en: "You're lucky, the weather's lovely this week! Come back and see me: my name is Ana. Enjoy the rest of your stay!", tip: '« Il fait beau » = the weather is nice. « Revenez me voir » = come back and see me. Small talk often ends with a first name in a little shop.' },
      { who: 'vous', fr: 'Merci, Ana, bonne journée !', en: 'Thank you, Ana, have a good day!', tip: 'Always say goodbye as you leave a shop: « Au revoir » or « Bonne journée ». Adding her name makes it warm.' },
    ],

    cards: [
      { emoji: '🧀', en: 'What do you recommend?', fr: "Qu'est-ce que vous me conseillez ?", hint: 'KESS kuh voo muh kohn-say-YAY' },
      { emoji: '🤏', en: 'Which one is the mildest?', fr: 'Lequel est le plus doux ?', hint: 'luh-KEL ay luh plü DOO', tip: '« Doux » = mild; « fort » = strong.' },
      { emoji: '🔪', en: 'A small piece, please', fr: "Un petit morceau, s'il vous plaît.", hint: 'uhn puh-TEE mor-SOH, seel voo PLAY' },
      { emoji: '❄️', en: 'How long does it keep?', fr: 'Il se garde combien de temps ?', hint: 'eel suh GARD kohm-BYAN duh TAHN' },
      { emoji: '🌍', en: 'Where are you from?', fr: "Vous êtes d'où ?", hint: 'vooz ET DOO', tip: 'The s of « vous » joins on: vooz-ET.' },
      { emoji: '🍁', en: 'We come from Canada', fr: 'Nous venons du Canada.', hint: 'noo vuh-NOHN dü kah-nah-DAH',
        alts: [   // also used for the same card in week 13 (alts are found by the French)
          { t: 'Nous allons au Canada.', why: 'We\'re going to Canada. « Venir de » = to come from.' },
          { t: 'Nous venons de Canada.', why: 'Canada is « le Canada », so « de » + « le » becomes « du »: « du Canada ».' },
          { t: 'Vous venez du Canada ?', why: 'Are YOU from Canada? A question to someone else.' },
        ] },
      { emoji: '🏖️', en: 'Are you on holiday?', fr: 'Vous êtes en vacances ?', hint: 'vooz ET ahn vah-KAHNS' },
      { emoji: '🥂', en: "It's our first stay in Champagne", fr: "C'est notre premier séjour en Champagne.", hint: 'say NOTR pruh-MYAY say-ZHOOR ahn shahm-PAHN-yuh',
        alts: [
          { t: "C'est notre dernier séjour en Champagne.", why: '« Dernier » = last. First is « premier ».' },
          { t: "C'est notre premier champagne en France.", why: 'Our first champagne in France: not the same thing at all!' },
          { t: "C'est votre premier séjour en Champagne ?", why: '« Votre » = your: that asks THEM.' },
        ] },
    ],

    quiz: [
      { type: 'tap', prompt: 'Touchez la vitrine.', en: 'Tap the right thing in the picture.', answer: 'vitrine', why: 'La vitrine, the glass case full of cheeses. « Celui dans la vitrine, s\'il vous plaît. »' },
      { type: 'choice', prompt: "« Vous êtes d'où ? »", en: 'You reply…', options: [
        { t: 'Nous venons du Canada.', why: 'Yes! « D\'où ? » = from where?' },
        { t: 'Nous sommes en vacances.', why: 'We\'re on holiday: true, but she asked WHERE you\'re from.' },
        { t: 'Une semaine.', why: 'A week: that answers « combien de temps ? » (how long?).' },
      ], answer: 'Nous venons du Canada.' },
      { type: 'order', prompt: 'Which one is the strongest?', en: 'Tap the words in order.', words: ['Lequel', 'est', 'le', 'plus', 'fort ?'], why: '« Lequel » (which one) first, then « est », then « le plus fort » (the strongest).',
        hints: [
          { about: ['Lequel'], t: 'Open with the question word: « Lequel ? » (which one?).' },
          { about: ['le', 'plus', 'fort ?'], t: '"The strongest" is « le plus fort »: le + plus + the adjective.' },
        ] },
      { type: 'tap', prompt: 'Touchez la meule.', en: 'Tap the right thing in the picture.', answer: 'meule', why: 'La meule, the half wheel of cheese on her board.' },
      { type: 'choice', prompt: '« Il est doux et crémeux. »', en: 'The cheese is…', options: [
        { t: 'Mild and creamy', why: 'Yes! For cheese, « doux » = mild.' },
        { t: 'Sweet and hard', why: '« Doux » can mean sweet, but for cheese it\'s mild; hard would be « dur ».' },
        { t: 'Strong and runny', why: 'Strong is « fort », runny is « coulant ».' },
      ], answer: 'Mild and creamy' },
      { type: 'order', prompt: 'We come from Canada.', en: 'Tap the words in order.', words: ['Nous', 'venons', 'du', 'Canada.'], why: '« Nous venons » (we come) + « du » (de + le) + the country.',
        hints: [
          { about: ['Nous', 'venons'], t: 'Start with « Nous venons » (we come), from « venir ».' },
          { about: ['du', 'Canada.'], t: '« Le Canada » is masculine, so "from" becomes « du » (de + le).' },
        ] },
      { type: 'tap', prompt: 'Touchez le couteau.', en: 'Tap the right thing in the picture.', answer: 'couteau', why: 'Le couteau, on the board by the cheese.' },
      { type: 'choice', prompt: '« Il se garde une semaine au frais. »', en: 'What does she tell you?', options: [
        { t: 'It keeps for a week somewhere cool', why: 'Yes! « Se garder » = to keep, « au frais » = somewhere cool.' },
        { t: 'It\'s a week old', why: 'That would be « Il a une semaine ».' },
        { t: 'Eat it within the hour', why: 'That would be « À manger dans l\'heure ».' },
      ], answer: 'It keeps for a week somewhere cool' },
      { type: 'order', prompt: "It's our first stay in Champagne.", en: 'Tap the words in order.', words: ["C'est", 'notre', 'premier', 'séjour', 'en', 'Champagne.'], why: '« C\'est » + « notre premier séjour » (premier comes BEFORE the noun) + « en Champagne ».',
        hints: [
          { about: ["C'est"], t: 'Start with « C\'est… » (it\'s…).' },
          { about: ['notre', 'premier', 'séjour'], t: '« Premier » is one of the few adjectives that go BEFORE the noun: « notre premier séjour ».' },
          { about: ['en', 'Champagne.'], t: 'The region is feminine, so "in" is « en »: « en Champagne ».' },
        ] },
      { type: 'choice', prompt: '« Vous êtes en vacances ? »', en: 'You reply…', options: [
        { t: 'Oui, pour une semaine !', why: 'Yes, for a week! Perfect.' },
        { t: 'Un petit morceau, merci.', why: 'That\'s for when she asks how much cheese you want.' },
        { t: 'Il fait beau !', why: 'The weather\'s lovely: nice, but she asked if you\'re on holiday.' },
      ], answer: 'Oui, pour une semaine !' },
      { type: 'listen', who: 'fromagere', line: 'Le langres. Il est plus fort, mais très bon !', lineEn: "Langres. It's stronger, but very good!",
        prompt: 'What does she say about the langres?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "It's stronger, but very good", why: '« Plus fort » = stronger.' },
        { t: "It's milder and creamy", why: 'Milder would be « plus doux »: that was the chaource.' },
        { t: "It's sold out", why: 'Sold out would be « Il n\'y en a plus ».' },
      ], answer: "It's stronger, but very good" },
      { type: 'listen', who: 'fromagere', reply: true, line: "Bonjour ! Qu'est-ce qui vous ferait plaisir ?", lineEn: 'Hello! What can I get you?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: "Bonjour ! Qu'est-ce que vous me conseillez ?", why: 'Hello! What do you recommend? The perfect way to start.' },
        { t: 'Bonjour ! Nous venons du Canada.', why: 'We come from Canada: the answer to « Vous êtes d\'où ? ». She asked what you\'d like.' },
        { t: "Au revoir ! Qu'est-ce que vous me conseillez ?", why: '« Au revoir » is for leaving the shop: you\'ve just walked in.' },
      ], answer: "Bonjour ! Qu'est-ce que vous me conseillez ?" },
    ],

    sayIt: [
      { fr: "Qu'est-ce que vous me conseillez ?", en: 'What do you recommend?', hint: 'KESS kuh voo muh kohn-say-YAY' },
      { fr: 'Lequel est le plus doux ?', en: 'Which one is the mildest?', hint: 'luh-KEL ay luh plü DOO' },
      { fr: "Un petit morceau, s'il vous plaît.", en: 'A small piece, please.', hint: 'uhn puh-TEE mor-SOH, seel voo PLAY' },
      { fr: 'Il se garde combien de temps ?', en: 'How long does it keep?', hint: 'eel suh GARD kohm-BYAN duh TAHN' },
      { fr: 'Nous venons du Canada.', en: 'We come from Canada.', hint: 'noo vuh-NOHN dü kah-nah-DAH' },
      { fr: "C'est notre premier séjour en Champagne.", en: "It's our first stay in Champagne.", hint: 'say NOTR pruh-MYAY say-ZHOOR ahn shahm-PAHN-yuh' },
    ],
  },

  {
    // v1.22 (the user, 30 Nov): back in Lesson 1's restaurant (same art) to order a whole meal, and to ask for a
    // quiet table because Jamie is hard of hearing: « Je n'entends pas très bien » and « Pourriez-vous répéter ? »
    // come back, just a little, in the later lessons too. Week 10 is a placeholder (the weeks get sorted later).
    week: 7, unlock: '2027-02-12T07:00:00', scene: 'restaurant', music: 'accordion',
    titleFr: 'Une table au calme', titleEn: 'A quiet table, and ordering a meal',
    dialogueView: { x: 110, y: 150, w: 720, h: 450 },
    cliquot: { x: 628, ground: 606, size: 118, sj: 'left', from: 'right' },   // v1.131: Lesson 1's spot, between J's chair and Henri

    // several of these are the scene's bonus words (comptoir, bouteille, flutes, cuillere), promoted to lesson words
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: serveur, table, chaise, ardoise, plat, bouteille, flutes, bougie
      { id: 'comptoir', fr: 'le comptoir', en: 'the bar (the counter)', hint: 'luh kohn-TWAHR', tip: 'The bar and the till are the noisiest corner of a restaurant: ask to sit away from them.', link: { fr: 'Loin du bar, si possible.', en: 'Away from the bar, if possible.' } },
      { id: 'cuillere', fr: 'la cuillère', en: 'the spoon', hint: 'lah kwee-YAIR', tip: 'The cutlery is « les couverts »: « la fourchette » (fork), « le couteau » (knife), « la cuillère » (spoon).', link: { fr: "Une crème brûlée et deux cuillères, s'il vous plaît !", en: 'One crème brûlée and two spoons, please!' } },
      { id: 'plaque', fr: "la plaque", en: "the plaque (the little sign)", hint: "lah PLAK", tip: "A big sign or road sign is « un panneau ». On a toilet door look for « Toilettes » or « WC » (said doo-bluh-vay-SAY, or just vay-SAY)." },
      { id: 'echarpe', fr: "l'écharpe", g: 'f', en: "the scarf", hint: "lay-SHARP", tip: "A light silk scarf is also « un foulard »." },
      { id: 'bottines', fr: "les bottines", g: 'f', en: "the ankle boots", hint: "lay boh-TEEN", tip: "Tall boots are « les bottes »." },
      { id: 'lunettes', fr: "les lunettes", g: 'f', en: "the glasses (spectacles)", hint: "lay lü-NET", tip: "Always plural, even for one pair. Sunglasses: « les lunettes de soleil »." },
      { id: 'montre', fr: "la montre", en: "the watch", hint: "lah MOHNTR", link: { fr: "Quelle heure est-il ?", en: "What time is it?" } },
    ],

    // poses: sj menus | asking | meal | bill; serveur bow | rose | machine. The scene's default is { sj: 'meal', serveur: 'bow' }
    dialogue: [
      { who: 'serveur', fr: 'Bonsoir ! Vous avez réservé ?', en: 'Good evening! Do you have a booking?', pose: { sj: 'asking', serveur: 'bow' }, tip: '« Réserver » = to book. « Une réservation » = a booking.' },
      { who: 'vous', fr: 'Oui, une table pour deux, au nom de B-W.', en: 'Yes, a table for two, in the name of B-W.', tip: '« Au nom de… » = in the name of…' },
      { who: 'vous', fr: "Je n'entends pas très bien. Vous avez une table au calme, s'il vous plaît ?", en: "I don't hear very well. Do you have a quiet table, please?", tip: 'Saying why helps: people will find you a quieter spot, face you and speak up. « Au calme » = somewhere quiet.' },
      { who: 'serveur', fr: 'Bien sûr ! Dans le coin, loin de la cuisine. Ça vous va ?', en: 'Of course! In the corner, away from the kitchen. Does that suit you?', tip: '« Ça vous va ? » = does that suit you? Also used in shops when you try something on.' },
      { who: 'vous', fr: "C'est parfait, merci beaucoup !", en: "That's perfect, thank you very much!", pose: { sj: 'menus' } },
      { who: 'serveur', fr: 'Vous avez choisi ?', en: 'Have you chosen?' },
      { who: 'vous', fr: 'Quel est le plat du jour ?', en: 'What is the dish of the day?', tip: 'Look at the chalkboard, « l\'ardoise »: the special is often written there.' },
      { who: 'serveur', fr: 'Un bœuf mijoté aux carottes, avec une purée maison.', en: 'Slow-cooked beef with carrots, and homemade mashed potatoes.', tip: '« Mijoté » = simmered for hours. « Maison » after a dish = homemade.' },
      { who: 'vous', fr: "Pardon, pourriez-vous répéter, s'il vous plaît ?", en: 'Sorry, could you repeat that, please?', pose: { sj: 'asking' }, tip: 'Add « plus lentement » (more slowly) or « un peu plus fort » (a little louder) if you need to.' },
      { who: 'serveur', fr: 'Bien sûr. Un bœuf mijoté… aux carottes… avec une purée.', en: 'Of course. Slow-cooked beef… with carrots… and mashed potatoes.', tip: 'He says it again, slowly. Nobody minds being asked.' },
      { who: 'vous', fr: "Alors, une soupe à l'oignon à partager, et deux plats du jour, s'il vous plaît.", en: 'Then one onion soup to share, and two dishes of the day, please.', pose: { sj: 'menus' }, tip: '« À partager » = to share. Ordering a starter for two is quite normal.' },
      { who: 'serveur', fr: 'Très bien. Et comme boisson ?', en: 'Very good. And to drink?', pose: { serveur: 'rose' }, tip: '« Comme boisson ? » = as a drink? He\'ll also ask « Et comme dessert ? » later.' },
      { who: 'vous', fr: "Deux coupes de champagne rosé, s'il vous plaît !", en: 'Two glasses of rosé champagne, please!', tip: '« Une coupe » = a glass of champagne.' },
      { who: 'serveur', fr: 'Voilà. Bon appétit !', en: 'Here you are. Enjoy your meal!', pose: { sj: 'meal', serveur: 'bow' } },
      // v1.131: Cliquot (DESIGN.md arc). Henri already said twice he doesn't know her, so: a bowl of water instead
      { who: 'vous', fr: "Pardon, monsieur… Un bol d'eau pour le chien, s'il vous plaît ?", en: 'Excuse me… A bowl of water for the dog, please?', pose: { cliquot: 'stranger' }, tip: '« Un bol d\'eau » = a bowl of water. Plenty of French cafés and restaurants will bring one for a dog without a second thought.' },
      { who: 'serveur', fr: 'Avec plaisir ! Toujours pas de maître, la petite ?', en: 'With pleasure! Still no owner, the little one?', pose: { cliquot: 'sj' }, tip: 'A dog\'s owner is « son maître » (or « sa maîtresse »). « Toujours pas » = still not: « toujours pas de maître » = still no owner.' },
      { who: 'vous', fr: "Et pour finir, une crème brûlée avec deux cuillères, s'il vous plaît !", en: 'And to finish, one crème brûlée with two spoons, please!', tip: 'Sharing a dessert is perfectly fine: ask for « deux cuillères ».' },
      { who: 'vous', fr: "C'était parfait, merci ! Comment vous appelez-vous ?", en: 'It was perfect, thank you! What is your name?', tip: 'French waiters don\'t introduce themselves. Asking their name at the END of a lovely meal is a warm compliment (and tipping isn\'t tied to it: service is already included).' },
      { who: 'serveur', fr: 'Henri, madame. À votre service !', en: 'Henri, madam. At your service!', pose: { serveur: 'bow' }, tip: 'Next time you can say « Bonsoir, Henri ! ». Until a waiter offers his name, it\'s « Monsieur ».' },
    ],

    cards: [
      { emoji: '🤫', en: 'A quiet table, please', fr: "Une table au calme, s'il vous plaît.", hint: 'ün TAH-bl oh kah-LM, seel voo PLAY', tip: 'Or « loin de la cuisine » (away from the kitchen).' },
      { emoji: '👂', en: "I don't hear very well", fr: "Je n'entends pas très bien.", hint: 'zhuh nahn-TAHN pah tray BYAN', tip: 'Say it once at the start: people then face you and speak up.' },
      { emoji: '🔁', en: 'Could you repeat that, please?', fr: "Pourriez-vous répéter, s'il vous plaît ?", hint: 'poo-ree-AY voo ray-pay-TAY, seel voo PLAY' },
      { emoji: '📋', en: 'What is the dish of the day?', fr: 'Quel est le plat du jour ?', hint: 'kel ay luh plah dü ZHOOR' },
      { emoji: '🍽️', en: "I'll have the dish of the day", fr: 'Je vais prendre le plat du jour.', hint: 'zhuh vay PRAHN-druh luh plah dü ZHOOR', tip: '« Je vais prendre… » (I\'m going to have…) is the easy way to order anything.' },
      { emoji: '🥗', en: 'A starter to share', fr: 'Une entrée à partager.', hint: 'ün ahn-TRAY ah par-tah-ZHAY', tip: 'In France « l\'entrée » is the STARTER, not the main course as in Canada.' },
      { emoji: '🥩', en: 'Medium, please (for a steak)', fr: "À point, s'il vous plaît.", hint: 'ah PWAN, seel voo PLAY', tip: '« Saignant » = rare, « à point » = medium, « bien cuit » = well done. French kitchens cook rarer than at home: « à point » comes out pink.' },
      { emoji: '🥄', en: 'Two spoons, please', fr: "Deux cuillères, s'il vous plaît.", hint: 'duh kwee-YAIR, seel voo PLAY' },
      { emoji: '🐩', en: 'A bowl of water for the dog, please', fr: "Un bol d'eau pour le chien, s'il vous plaît.", hint: 'uhn BOL DOH poor luh SHYAN, seel voo PLAY', tip: '« Bol » is short and round, like the "bol" in "bolt" without the t, not like "bowl". « De l\'eau » = some water; « de l\'eau du robinet » = tap water.' },
    ],

    quiz: [
      { type: 'choice', prompt: 'You would like a table where you can hear each other. You ask for…', options: [
        { t: "Une table au calme, s'il vous plaît.", why: 'A quiet table: exactly right.' },
        { t: "Une table en terrasse, s'il vous plaît.", why: 'A table outside: lovely, but often by the street and its noise.' },
        { t: "Une table près du bar, s'il vous plaît.", why: '« Près du bar » = NEAR the bar: the noisiest spot! You want « loin du bar », away from it.' },
      ], answer: "Une table au calme, s'il vous plaît." },
      { type: 'order', prompt: "I don't hear very well.", en: 'Tap the words in order.', words: ['Je', "n'entends", 'pas', 'très', 'bien.'], why: '« Ne… pas » wraps round the verb: « je N\'entends PAS ». Then « très bien » (very well).',
        hints: [
          { about: ['Je', "n'entends"], t: 'Who first, then the verb: « je n\'entends ». The « ne » shrinks to « n\' » before a vowel.' },
          { about: ['pas'], t: '« Pas » comes right AFTER the verb: « n\'entends pas ». « Ne » and « pas » are the two halves of "not", either side of the verb.' },
          { about: ['très', 'bien.'], t: '« Très bien » (very well) goes at the end, as in English.' },
        ] },
      { type: 'tap', prompt: 'Loin du bar ! Touchez le comptoir.', en: 'Away from the bar! Tap the right thing in the picture.', answer: 'comptoir', why: 'Le comptoir, the bar, on the left: the noisiest corner, so sit away from it.' },
      { type: 'choice', prompt: 'On a French menu, « les entrées » are…', options: [
        { t: 'The starters', why: 'Yes! The courses go: « l\'entrée », « le plat », « le dessert ».' },
        { t: 'The main courses', why: 'That\'s what "entrées" means in Canada and the US. In France the main course is « le plat ».' },
        { t: 'The way in', why: '« L\'entrée » is also the entrance of a building, but on a menu it means the starters.' },
      ], answer: 'The starters' },
      { type: 'order', prompt: 'Could you repeat that, please?', en: 'Tap the words in order.', words: ['Pourriez-vous', 'répéter,', "s'il", 'vous', 'plaît ?'], why: '« Pourriez-vous » (could you) + « répéter » (repeat) + « s\'il vous plaît ».',
        hints: [
          { about: ['Pourriez-vous'], t: 'A polite question can start with the verb itself: « Pourriez-vous… ? » (Could you…?).' },
          { about: ['répéter,'], t: 'After « pourriez-vous » the next verb stays in its basic form: « répéter » (to repeat).' },
          { about: ["s'il", 'vous', 'plaît ?'], t: '« S\'il vous plaît » is one block, always s\'il · vous · plaît, at the end.' },
        ] },
      { type: 'tap', prompt: 'Le plat du jour est sur… Touchez l\'ardoise.', en: 'The dish of the day is on… Tap the right thing in the picture.', answer: 'ardoise', why: 'L\'ardoise, the chalkboard, where the specials are written.' },
      { type: 'choice', prompt: '« Votre steak, quelle cuisson ? » You like it pink in the middle. You say…', options: [
        { t: "À point, s'il vous plaît.", why: 'Medium: pink in the middle.' },
        { t: "Saignant, s'il vous plaît.", why: '« Saignant » (literally "bleeding") is rare: quite red inside.' },
        { t: "Bien cuit, s'il vous plaît.", why: '« Bien cuit » is well done: cooked right through.' },
      ], answer: "À point, s'il vous plaît." },
      { type: 'order', prompt: 'What is the dish of the day?', en: 'Tap the words in order.', words: ['Quel', 'est', 'le', 'plat', 'du', 'jour ?'], why: '« Quel est… ? » (what is…?) + « le plat du jour » (the dish OF THE day).',
        hints: [
          { about: ['Quel', 'est'], t: '« Quel est… ? » (What is…?) opens the question.' },
          { about: ['le', 'plat', 'du', 'jour ?'], t: 'The thing comes first and what it belongs to after: « le plat DU jour », the dish of the day. « Du » = de + le.' },
        ] },
      { type: 'choice', prompt: 'Le serveur : « Et comme boisson ? »', en: 'You reply…', options: [
        { t: "Deux coupes de champagne rosé, s'il vous plaît !", why: 'Two glasses of rosé champagne: he asked what you\'d like to drink.' },
        { t: 'Au nom de B-W.', why: 'In the name of B-W: the answer to « Vous avez réservé ? ».' },
        { t: "Une crème brûlée, s'il vous plaît.", why: 'A dessert! Lovely, but he asked about drinks: « boisson » = drink.' },
      ], answer: "Deux coupes de champagne rosé, s'il vous plaît !" },
      { type: 'tap', prompt: 'Touchez les flûtes.', en: 'Tap the right thing in the picture.', answer: 'flutes', why: 'Les flûtes, raised for a toast. « Deux coupes de champagne, s\'il vous plaît ! »' },
      { type: 'listen', who: 'serveur', line: 'Bien sûr ! Dans le coin, loin de la cuisine.', lineEn: 'Of course! In the corner, away from the kitchen.',
        prompt: 'Where does he offer you a table?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'In the corner, away from the kitchen', why: '« Dans le coin » = in the corner; « loin de » = far from.' },
        { t: 'Near the kitchen', why: 'Near is « près de ». He said « loin de », away from.' },
        { t: 'Outside on the terrace', why: 'That would be « en terrasse ».' },
      ], answer: 'In the corner, away from the kitchen' },
      { type: 'listen', who: 'serveur', line: 'Un bœuf mijoté aux carottes, avec une purée maison.', lineEn: 'Slow-cooked beef with carrots, and homemade mashed potatoes.',
        prompt: 'What is the dish of the day?', en: 'Écoutez · listen first, then choose. 🐢 helps!', options: [
        { t: 'Slow-cooked beef with carrots and mash', why: '« Bœuf mijoté » = slow-cooked beef; « purée » = mashed potatoes.' },
        { t: 'Roast chicken with carrots', why: 'Chicken is « le poulet »; he said « bœuf ».' },
        { t: 'Onion soup', why: 'That\'s « la soupe à l\'oignon », the starter you order.' },
      ], answer: 'Slow-cooked beef with carrots and mash' },
    ],

    sayIt: [
      { fr: "Je n'entends pas très bien. Vous avez une table au calme, s'il vous plaît ?", en: "I don't hear very well. Do you have a quiet table, please?", hint: 'zhuh nahn-TAHN pah tray BYAN. voo zah-VAY ün TAH-bl oh kah-LM' },
      { fr: "Pardon, pourriez-vous répéter, s'il vous plaît ?", en: 'Sorry, could you repeat that, please?', hint: 'par-DOHN, poo-ree-AY voo ray-pay-TAY, seel voo PLAY' },
      { fr: 'Quel est le plat du jour ?', en: 'What is the dish of the day?', hint: 'kel ay luh plah dü ZHOOR' },
      { fr: 'Je vais prendre le plat du jour.', en: "I'll have the dish of the day.", hint: 'zhuh vay PRAHN-druh luh plah dü ZHOOR' },
      { fr: 'Une entrée à partager, et deux plats.', en: 'A starter to share, and two mains.', hint: 'ün ahn-TRAY ah par-tah-ZHAY, ay duh PLAH' },
      { fr: "À point, s'il vous plaît.", en: 'Medium, please.', hint: 'ah PWAN, seel voo PLAY' },
    ],
  },

  {
    // v1.23: the first lesson of the new plan (reveal_app/CURRICULUM_CHECK.md): directions, the biggest gap the check
    // found. Lesson 2's market square again (same art); the notice board shows a little village map this time
    // (sceneOpts.board = 'plan'), and the dialogue's directions match it. First lesson with listening questions.
    week: 10, unlock: '2027-03-05T07:00:00', scene: 'marche', music: 'accordion', sceneOpts: { board: 'plan' },
    titleFr: 'Dans le village', titleEn: 'Asking the way',
    dialogueView: { x: 50, y: 145, w: 760, h: 475 },
    // v1.135: Cliquot back on Lesson 4's spot, on the cobbles between J and Josiane (same scene, same view)
    cliquot: { x: 462, ground: 622, size: 112, sj: 'left', from: 'left' },

    // where things are: each link teaches one direction word or a place word (devant, sous, derrière, en face de…)
    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: marchande, mairie, horloge, parasol, lanterne
      { id: 'affiche', fr: 'le plan du village', g: 'm', en: 'the village map', hint: 'luh PLAHN dü vee-LAZH', tip: 'A town map is « un plan »; a road map is « une carte ». The red dot says « Vous êtes ici », you are here.', link: { fr: 'Vous pouvez me montrer sur le plan ?', en: 'Can you show me on the map?' } },
      { id: 'drapeau', fr: 'le drapeau', en: 'the flag', hint: 'luh drah-POH', tip: '« Devant » = in front of; its opposite is « derrière », behind.', link: { fr: 'Le drapeau est devant la mairie.', en: 'The flag is in front of the town hall.' } },
      { id: 'etal', fr: "l'étal", g: 'm', en: 'the market stall', hint: 'lay-TAL', tip: '« Sur » = on, on top of.', link: { fr: "Les fraises sont sur l'étal.", en: 'The strawberries are on the stall.' } },
      { id: 'arbre', fr: "l'arbre", g: 'm', en: 'the tree', hint: 'LARBR', tip: '« Derrière » = behind. The tree stands behind the stall and its sunshade.', link: { fr: "L'arbre est derrière l'étal.", en: 'The tree is behind the stall.' } },
      { id: 'rue', fr: 'la rue', en: 'the street', hint: 'lah RÜ', tip: 'Count the streets: « la première rue » (the first), « la deuxième » (the second), « la troisième » (the third).', link: { fr: 'Prenez la deuxième rue à gauche.', en: 'Take the second street on the left.' } },
      { id: 'volets', fr: "les volets", g: 'm', en: "the shutters", hint: "lay voh-LAY", tip: "Closed at night and in the midday heat. One shutter: « un volet »." },
      { id: 'paves', fr: "les pavés", g: 'm', en: "the cobbles", hint: "lay pah-VAY", tip: "One cobblestone: « un pavé ». A thick steak or slab of cake can be « un pavé » on a menu too." },
      { id: 'cagette', fr: "la cagette", en: "the wooden crate", hint: "lah kah-ZHET" },
      { id: 'cheminee', fr: "la cheminée", en: "the chimney", hint: "lah shuh-mee-NAY", tip: "Also the fireplace inside." },
      { id: 'ciel', fr: "le ciel", en: "the sky", hint: "luh SYEL", link: { fr: "Quel beau ciel !", en: "What a beautiful sky!" } },
    ],

    // poses: sj browsing | asking | paying | tasting; marchande rest | hello | bag | clock (pointing up at the town hall)
    dialogue: [
      { who: 'vous', fr: 'Bonjour, Josiane ! Excusez-moi, nous cherchons la boulangerie.', en: "Hello, Josiane! Excuse me, we're looking for the bakery.", pose: { sj: 'asking', marchande: 'rest' }, tip: 'Josiane from the market (Lesson 4): she gave you her first name, so now you use it. « Chercher » = to look for. « Nous cherchons… » works for anything: a street, a shop, a toilet.' },
      { who: 'marchande', fr: "La boulangerie ? C'est tout près ! Juste en face de la mairie.", en: "The bakery? It's very close! Right opposite the town hall.", pose: { marchande: 'clock' }, tip: '« Tout près » = very close. « En face de » = opposite.' },
      { who: 'vous', fr: "Merci ! Et la pharmacie, c'est loin ?", en: 'Thank you! And the pharmacy, is it far?', tip: '« C\'est loin ? » = is it far? Its opposite: « C\'est près ? »' },
      { who: 'marchande', fr: "Non, c'est à cinq minutes à pied. Allez tout droit, puis prenez la deuxième rue à gauche.", en: "No, it's five minutes on foot. Go straight on, then take the second street on the left.", pose: { marchande: 'hello' }, tip: 'Careful: « tout droit » (straight on) and « à droite » (on the right) sound alike. Listen for « tout ».' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez me montrer sur le plan ?", en: "Sorry, I don't hear very well. Can you show me on the map?", pose: { sj: 'asking' }, tip: 'A finger on a map beats any amount of repeating. Phone maps work too: « Vous pouvez me montrer ? »' },
      { who: 'marchande', fr: 'Bien sûr ! Regardez : nous sommes ici. Tout droit… la deuxième à gauche… et voilà, la pharmacie !', en: "Of course! Look: we're here. Straight on… the second on the left… and there's the pharmacy!", pose: { marchande: 'rest' }, tip: 'On the board: the red dot, up the main street, the second turning on the left, the green cross.' },
      { who: 'vous', fr: "Ah, je vois ! Merci beaucoup. Et l'église ?", en: 'Ah, I see! Thank you very much. And the church?' },
      { who: 'marchande', fr: "L'église est au bout de la rue, tout droit. Vous ne pouvez pas la manquer !", en: "The church is at the end of the street, straight on. You can't miss it!", tip: '« Au bout de » = at the end of. « Vous ne pouvez pas la manquer » = you can\'t miss it.' },
      { who: 'vous', fr: 'Et la gare, on peut y aller à pied ?', en: 'And the station, can we walk there?', tip: '« Y » = there. « On peut y aller à pied ? » = can we go there on foot?' },
      { who: 'marchande', fr: "Oh non, c'est loin ! Prenez un taxi, ou le bus devant la mairie.", en: "Oh no, it's far! Take a taxi, or the bus in front of the town hall.", pose: { marchande: 'clock' } },
      // v1.135: Cliquot (DESIGN.md arc). Josiane met her in Lesson 4 and sent them to the mairie; lead-in "following us everywhere"
      { who: 'vous', fr: 'Et regardez, la petite chienne du marché… Elle nous suit partout !', en: "And look, the little dog from the market… She follows us everywhere!", pose: { cliquot: 'stranger', marchande: 'rest' }, tip: '« Suivre » = to follow: « elle nous suit » = she follows us. « Partout » = everywhere. In Lesson 0 it was « ce petit chien nous suit »; now you know she\'s a girl: « la petite chienne », « elle ».' },
      { who: 'marchande', fr: 'Ha ha ! Elle vous a adoptés !', en: "Ha ha! She's adopted you!", pose: { cliquot: 'sj', marchande: 'hello' }, tip: '« Adopter » = to adopt. « Elle vous a adoptés » = she has adopted you: the extra s on « adoptés » because « vous » is two people.' },
      { who: 'vous', fr: 'Merci beaucoup, Josiane. Bonne journée !', en: 'Thank you very much, Josiane. Have a good day!', pose: { sj: 'browsing', marchande: 'hello' } },
      { who: 'marchande', fr: 'Bonne promenade !', en: 'Enjoy your walk!', tip: '« Une promenade » = a walk, a stroll. « Se promener » = to go for a walk.' },
    ],

    cards: [
      { emoji: '🧭', en: "Excuse me, we're looking for the bakery", fr: 'Excusez-moi, nous cherchons la boulangerie.', hint: 'ex-kü-zay MWAH, noo shair-SHOHN lah boo-lahn-zhuh-REE' },
      { emoji: '📏', en: 'Is it far?', fr: "C'est loin ?", hint: 'say LWAN', tip: '« C\'est tout près » = it\'s very close.' },
      { emoji: '⬆️', en: 'Go straight on', fr: 'Allez tout droit.', hint: 'ah-LAY too DRWAH', tip: '« Tout droit » = straight on; « à droite » = on the right. Listen for « tout »!' },
      { emoji: '⬅️', en: 'Take the second street on the left', fr: 'Prenez la deuxième rue à gauche.', hint: 'pruh-NAY lah duh-ZYEM RÜ ah GOHSH' },
      { emoji: '🏛️', en: 'Opposite the town hall', fr: 'En face de la mairie', hint: 'ahn FASS duh lah meh-REE' },
      { emoji: '🚶', en: "Five minutes' walk", fr: 'À cinq minutes à pied', hint: 'ah SANK mee-NÜT ah PYAY' },
      { emoji: '🗺️', en: 'Can you show me on the map?', fr: 'Vous pouvez me montrer sur le plan ?', hint: 'voo poo-VAY muh mohn-TRAY sür luh PLAHN', tip: 'The best question there is when the answer is hard to hear.' },
      { emoji: '🔚', en: 'At the end of the street', fr: 'Au bout de la rue', hint: 'oh BOO duh lah RÜ' },
      { emoji: '🐩', en: 'She follows us everywhere!', fr: 'Elle nous suit partout !', hint: 'el noo SWEE par-TOO', tip: 'And the reply: « Elle vous a adoptés ! » (she\'s adopted you!). Still no owner…' },
    ],

    quiz: [
      { type: 'listen', who: 'marchande', line: "C'est tout près, juste en face de la mairie.", lineEn: "It's very close, right opposite the town hall.",
        prompt: 'You ask where the bakery is. What does she say?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "It's very close, opposite the town hall", why: '« Tout près » = very close, « en face de » = opposite.' },
        { t: "It's far, behind the town hall", why: 'Far would be « loin », behind « derrière ».' },
        { t: "It's next to the church", why: 'That would be « à côté de l\'église ».' },
      ], answer: "It's very close, opposite the town hall" },
      { type: 'tap', prompt: 'Touchez ce qui est devant la mairie.', en: 'Tap what is in front of the town hall.', answer: 'drapeau', why: 'Le drapeau est devant la mairie: « devant » = in front of.' },
      { type: 'choice', prompt: '« Allez tout droit. »', en: 'Which way do you go?', options: [
        { t: 'Straight on', why: 'Yes: « tout droit » = straight on.' },
        { t: 'On the right', why: 'That\'s « à droite ». They sound alike: listen for « tout ».' },
        { t: 'All the way back', why: 'Back would be « revenez » or « faites demi-tour ».' },
      ], answer: 'Straight on' },
      { type: 'order', prompt: 'Take the second street on the left.', en: 'Tap the words in order.', words: ['Prenez', 'la', 'deuxième', 'rue', 'à', 'gauche.'], why: '« Prenez » (take) + « la deuxième rue » (the second street) + « à gauche » (on the left).',
        hints: [
          { about: ['Prenez'], t: 'Directions start with the verb: « Prenez… », « Allez… », « Tournez… ».' },
          { about: ['la', 'deuxième', 'rue'], t: 'Numbers like « deuxième » (second) come BEFORE the noun: « la deuxième rue ».' },
          { about: ['à', 'gauche.'], t: '« À gauche » (on the left) goes last, as in English.' },
        ] },
      { type: 'listen', who: 'marchande', reply: true, line: "La pharmacie ? Oh, c'est à vingt minutes à pied.", lineEn: "The pharmacy? Oh, it's twenty minutes on foot.",
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: "C'est loin ! On peut prendre un taxi ?", why: 'Twenty minutes on foot is a long way: « C\'est loin ! » and ask about a taxi.' },
        { t: "Merci, c'est tout près !", why: 'Twenty minutes isn\'t « tout près » (very close). Listen for « vingt ».' },
        { t: "Deux billets, s'il vous plaît.", why: 'Two tickets: that\'s for the station counter, not here.' },
      ], answer: "C'est loin ! On peut prendre un taxi ?" },
      { type: 'tap', prompt: 'Touchez ce qui est sous le parasol.', en: 'Tap what is under the sunshade.', answer: 'etal', why: 'L\'étal est sous le parasol: « sous » = under.' },
      { type: 'order', prompt: 'Can you show me on the map?', en: 'Tap the words in order.', words: ['Vous', 'pouvez', 'me', 'montrer', 'sur', 'le', 'plan ?'], why: '« Vous pouvez » (can you) + « me montrer » (show me) + « sur le plan » (on the map).',
        hints: [
          { about: ['Vous', 'pouvez'], t: 'Start with « Vous pouvez… ? » (can you…?), then the voice goes up at the end.' },
          { about: ['me', 'montrer'], t: '« Me » (me) goes BEFORE the verb: « me montrer », show me. Never « montrer me ».' },
          { about: ['sur', 'le', 'plan ?'], t: '« Sur le plan » (on the map) comes last.' },
        ] },
      { type: 'listen', who: 'marchande', line: "L'église est au bout de la rue. Vous ne pouvez pas la manquer !", lineEn: "The church is at the end of the street. You can't miss it!",
        prompt: 'Where is the church?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'At the end of the street', why: '« Au bout de la rue » = at the end of the street.' },
        { t: 'Behind the town hall', why: 'That would be « derrière la mairie ».' },
        { t: 'On the second street on the left', why: 'That was the way to the pharmacy: « la deuxième rue à gauche ».' },
      ], answer: 'At the end of the street' },
      { type: 'tap', prompt: "Touchez ce qui est derrière l'étal.", en: 'Tap what is behind the stall.', answer: 'arbre', why: 'L\'arbre est derrière l\'étal: « derrière » = behind.' },
      { type: 'order', prompt: 'The bakery is opposite the town hall.', en: 'Tap the words in order.', words: ['La', 'boulangerie', 'est', 'en', 'face', 'de', 'la', 'mairie.'], why: '« En face de » (opposite) is one block of three words.',
        hints: [
          { about: ['La', 'boulangerie', 'est'], t: 'Same start as English: « La boulangerie est… » (the bakery is…).' },
          { about: ['en', 'face', 'de'], t: '"Opposite" is three words in French, always in this order: « en face de ».' },
          { about: ['la', 'mairie.'], t: 'Then the place it faces: « la mairie ».' },
        ] },
    ],

    sayIt: [
      { fr: 'Excusez-moi, nous cherchons la boulangerie.', en: "Excuse me, we're looking for the bakery.", hint: 'ex-kü-zay MWAH, noo shair-SHOHN lah boo-lahn-zhuh-REE' },
      { fr: "C'est loin ?", en: 'Is it far?', hint: 'say LWAN' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez me montrer sur le plan ?", en: "Sorry, I don't hear very well. Can you show me on the map?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY muh mohn-TRAY sür luh PLAHN' },
      { fr: 'Tout droit, puis la deuxième rue à gauche.', en: 'Straight on, then the second street on the left.', hint: 'too DRWAH, pwee lah duh-ZYEM RÜ ah GOHSH' },
      { fr: 'On peut y aller à pied ?', en: 'Can we walk there?', hint: 'ohn puh ee ah-LAY ah PYAY' },
      { fr: "L'église est au bout de la rue.", en: 'The church is at the end of the street.', hint: 'lay-GLEEZ ay oh BOO duh lah RÜ' },
    ],
  },

  {
    // v1.24: numbers, prices, times and days (CURRICULUM_CHECK.md, Lesson 12), in a new scene: the village tourist
    // office (art section X). Everything the adviser says matches what the code writes on the board, the clock (a
    // quarter to four) and the door sign. The phone number is in a block France reserves for fiction.
    week: 9, unlock: '2027-02-26T07:00:00', scene: 'tourisme', music: 'accordion',
    titleFr: "À l'office de tourisme", titleEn: 'Numbers, prices and times',
    dialogueView: { x: 150, y: 94, w: 850, h: 531 },
    // v1.134: Cliquot on the floorboards between J and Lucas's desk; S & J on her left; she follows them in from the door
    cliquot: { x: 560, ground: 600, size: 105, sj: 'left', from: 'left' },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: horloge, tableau, porte
      { id: 'conseiller', fr: 'le conseiller', en: 'the adviser', hint: 'luh kohn-say-YAY', tip: 'From « conseiller », to advise. A woman is « la conseillère ».', link: { fr: 'Bonjour ! Je peux vous aider ?', en: 'Hello! Can I help you?' } },
      { id: 'horaires', fr: 'les horaires', g: 'm', en: 'the opening hours', hint: 'layz oh-RAIR', tip: 'Shops often close on Sunday and Monday, and many close for lunch. « Fermé » = closed, « ouvert » = open.', link: { fr: 'Vous êtes ouverts le lundi ?', en: 'Are you open on Mondays?' } },
      { id: 'depliants', fr: 'les dépliants', g: 'm', en: 'the leaflets', hint: 'lay day-plee-YAHN', tip: 'From « déplier », to unfold. Leaflets are free: « gratuit ».', link: { fr: 'Les dépliants sont gratuits ?', en: 'Are the leaflets free?' } },
      { id: 'telephone', fr: 'le téléphone', en: 'the telephone', hint: 'luh tay-lay-FON', tip: 'French numbers go in pairs: 03 53 01 42 17 is « zéro trois, cinquante-trois, zéro un, quarante-deux, dix-sept ».', link: { fr: 'Quel est votre numéro de téléphone ?', en: 'What is your phone number?' } },
      { id: 'stylo', fr: 'le stylo', en: 'the pen', hint: 'luh stee-LOH', tip: 'When a number is hard to catch, ask for it in writing. It works everywhere: prices, times, addresses.', link: { fr: "Vous pouvez me l'écrire ?", en: 'Could you write it down for me?' } },
      { id: 'ordinateur', fr: "l'ordinateur", g: 'm', en: 'the computer', hint: 'lor-dee-nah-TUR', tip: '« En ligne » = online. Many tours can be booked online too.', link: { fr: 'On peut réserver en ligne ?', en: 'Can we book online?' } },
      { id: 'bureau', fr: 'le bureau', en: 'the desk (also: the office)', hint: 'luh bü-ROH', tip: '« Le bureau » is both the desk and the office. Plural: « les bureaux ».', link: { fr: 'Le bureau ferme à dix-huit heures.', en: 'The office closes at six pm.' } },
      { id: 'geraniums', fr: "les géraniums", g: 'm', en: "the geraniums", hint: "lay zhay-rah-nee-OM", tip: "In their « pots de fleurs », flowerpots." },
      { id: 'trench', fr: "le trench", en: "the trench coat", hint: "luh TRENSH", tip: "Borrowed from English. A coat in general: « le manteau »; a raincoat: « l'imperméable »." },
      { id: 'chaussures', fr: "les chaussures", g: 'f', en: "the shoes", hint: "lay shoh-SÜR", tip: "One shoe: « une chaussure ». Socks are « les chaussettes »." },
    ],

    // poses: sj asking | ecrire (J's hand behind his ear, S holds out a notebook) | merci; conseiller hello | ecrire | depliant
    dialogue: [
      { who: 'conseiller', fr: 'Bonjour ! Je suis Lucas. Je peux vous aider ?', en: "Hello! I'm Lucas. Can I help you?", pose: { sj: 'asking', conseiller: 'hello' }, tip: 'Tourist office staff often wear a first-name badge and introduce themselves. « Je peux vous aider ? » = can I help you?' },
      { who: 'vous', fr: "Bonjour ! La visite du village, c'est à quelle heure ?", en: 'Hello! What time is the village tour?', tip: '« À quelle heure ? » = at what time?' },
      { who: 'conseiller', fr: 'À dix heures, le mardi et le jeudi. Et le samedi à quinze heures.', en: "At ten o'clock on Tuesdays and Thursdays. And on Saturdays at three pm.", tip: '« Le mardi » with « le » = every Tuesday. Times use the 24-hour clock: « quinze heures » = 3 pm.' },
      { who: 'vous', fr: 'Et ça coûte combien ?', en: 'And how much does it cost?' },
      { who: 'conseiller', fr: 'Huit euros par personne. Pour deux, ça fait seize euros.', en: 'Eight euros per person. For two, that makes sixteen euros.', tip: '« Huit » and « seize » (16) are easy to mix up: ask for it in writing if you\'re not sure.' },
      { who: 'vous', fr: 'Parfait. Vous êtes ouverts le lundi ?', en: 'Perfect. Are you open on Mondays?' },
      { who: 'conseiller', fr: 'Non, nous sommes fermés le dimanche et le lundi. Du mardi au samedi, de neuf heures et demie à dix-huit heures.', en: "No, we're closed on Sundays and Mondays. Tuesday to Saturday, from half past nine to six pm.", tip: 'It\'s on the sign on the door, too.' },
      { who: 'vous', fr: 'Pour réserver, quel est votre numéro de téléphone ?', en: "To book, what's your phone number?" },
      { who: 'conseiller', fr: "C'est le zéro trois, cinquante-trois, zéro un, quarante-deux, dix-sept.", en: "It's 03 53 01 42 17.", tip: 'Numbers come in pairs, quickly. That\'s hard to catch for anyone.' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I don't hear very well. Could you write it down for me?", pose: { sj: 'ecrire' }, tip: '« Me l\'écrire » = write it for me. A pen and paper beat any amount of repeating.' },
      { who: 'conseiller', fr: "Bien sûr ! Je vous l'écris.", en: "Of course! I'll write it down for you.", pose: { conseiller: 'ecrire' } },
      // v1.134: Cliquot (DESIGN.md arc). Lead-in "not ours" (the user: vary the lead-in each time); Lucas is still writing
      { who: 'vous', fr: "Autre chose : nous avons trouvé un chien perdu. Ce n'est pas notre chien !", en: "One more thing: we've found a lost dog. She's not our dog!", pose: { cliquot: 'stranger' }, tip: '« Nous avons trouvé » = we found / we\'ve found: « avoir » + « trouvé ». « Notre » = our: Henri said « ce n\'est pas MON chien », and now it\'s « pas NOTRE chien ».' },
      { who: 'conseiller', fr: "Pauvre petite ! Je mets une affiche : « Chien trouvé » !", en: 'Poor little thing! I\'ll put up a poster: "Dog found"!', pose: { cliquot: 'sj' }, tip: '« Une affiche » = a poster or notice. Look for « chien perdu » (lost dog) and « chien trouvé » (found dog) on boards in shops and town halls.' },
      { who: 'vous', fr: "Merci ! Et quelle heure est-il, s'il vous plaît ?", en: 'Thank you! And what time is it, please?' },
      { who: 'conseiller', fr: 'Il est quatre heures moins le quart. Voilà le dépliant, et bonne visite !', en: "It's a quarter to four. Here's the leaflet, and enjoy your visit!", pose: { conseiller: 'depliant' }, tip: 'Look at the clock: « moins le quart » = a quarter to.' },
      { who: 'vous', fr: 'Parfait, merci beaucoup ! À jeudi !', en: 'Perfect, thank you very much! See you on Thursday!', pose: { sj: 'merci' }, tip: '« À jeudi ! » = see you Thursday! Works with any day: « À samedi ! »' },
    ],

    cards: [
      { emoji: '🕙', en: 'What time is the tour?', fr: "La visite, c'est à quelle heure ?", hint: 'lah vee-ZEET, say ah kel UR' },
      { emoji: '💶', en: 'How much does it cost?', fr: 'Ça coûte combien ?', hint: 'sah KOOT kohm-BYAN' },
      { emoji: '🕞', en: "It's a quarter to four", fr: 'Il est quatre heures moins le quart.', hint: 'eel ay KATR UR mwan luh KAR', tip: '3:15 is « trois heures et quart », 3:30 « trois heures et demie ».' },
      { emoji: '📅', en: 'Tuesday to Saturday', fr: 'Du mardi au samedi', hint: 'dü mar-DEE oh sam-DEE', tip: 'The days: lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.' },
      { emoji: '🔢', en: '70, 80, 90', fr: 'Soixante-dix, quatre-vingts, quatre-vingt-dix', hint: 'swah-sahnt-DEESS, katr-VAN, katr-van-DEESS', tip: 'Literally sixty-ten, four-twenties, four-twenty-ten! (Belgium and Switzerland say « septante » and « nonante ».)' },
      { emoji: '📞', en: 'What is your phone number?', fr: 'Quel est votre numéro de téléphone ?', hint: 'kel ay VOTR nü-may-ROH duh tay-lay-FON' },
      { emoji: '✍️', en: 'Could you write it down for me?', fr: "Vous pouvez me l'écrire ?", hint: 'voo poo-VAY muh lay-KREER', tip: 'Perfect for prices, times and phone numbers.' },
      { emoji: '🐩', en: "We've found a lost dog", fr: 'Nous avons trouvé un chien perdu.', hint: 'nooz ah-VOHN troo-VAY uhn SHYAN pair-DÜ', tip: 'The s of « nous » joins on: nooz-ah-VOHN. Still no owner… someone in Champagne must know her!' },
      { emoji: '🗓️', en: 'We arrive on Thursday 17 June', fr: 'Nous arrivons le jeudi dix-sept juin.', hint: 'nooz ah-ree-VOHN luh zhuh-DEE dee-SET ZHWAN', tip: 'Dates: « le » + day + number + month. No capitals on days or months.',
        alts: [
          { t: 'Nous arrivons le mardi dix-sept juin.', why: '« Mardi » = Tuesday. Thursday is « jeudi ».' },
          { t: 'Nous arrivons le jeudi sept juin.', why: '« Sept » = 7. Seventeen is « dix-sept ».' },
          { t: 'Nous partons le jeudi dix-sept juin.', why: '« Partir » = to leave. To arrive is « arriver ».' },
        ] },
    ],

    quiz: [
      { type: 'listen', who: 'conseiller', line: 'Ça fait soixante-dix euros.', lineEn: "That's seventy euros.",
        prompt: 'How much is it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '€70', why: '« Soixante-dix » = sixty-ten = seventy.' },
        { t: '€60', why: 'Sixty is just « soixante ». Listen for the « -dix » on the end.' },
        { t: '€17', why: 'Seventeen is « dix-sept »: the same two words, the other way round!' },
      ], answer: '€70' },
      { type: 'tap', prompt: "Touchez l'horloge.", en: 'Tap the right thing in the picture.', answer: 'horloge', why: "L'horloge: il est quatre heures moins le quart." },
      { type: 'choice', prompt: '« Il est quatre heures moins le quart. »', en: 'What time is it?', options: [
        { t: '3:45', why: 'Yes: four o\'clock minus a quarter.' },
        { t: '4:15', why: 'That would be « quatre heures et quart ».' },
        { t: '4:45', why: 'That would be « cinq heures moins le quart ».' },
      ], answer: '3:45' },
      { type: 'order', prompt: 'What time is the tour?', en: 'Tap the words in order.', words: ['La', 'visite,', "c'est", 'à', 'quelle', 'heure ?'], why: 'Name the thing first, then « c\'est à quelle heure ? », the everyday spoken way to ask.',
        hints: [
          { about: ['La', 'visite,'], t: 'Spoken French often names the topic first: « La visite, … » (the tour, …).' },
          { about: ["c'est", 'à'], t: 'Then « c\'est à… » (it\'s at…).' },
          { about: ['quelle', 'heure ?'], t: '« Quelle heure ? » (what time?) goes at the end. « Heure » is feminine, so « quelle ».' },
        ] },
      { type: 'listen', who: 'conseiller', line: 'Zéro trois, cinquante-trois, zéro un, quarante-deux, dix-sept.', lineEn: '03 53 01 42 17',
        prompt: 'Which number does he say?', en: 'Écoutez · listen first, then choose. 🐢 helps!', options: [
        { t: '03 53 01 42 17', why: 'Zéro trois · cinquante-trois · zéro un · quarante-deux · dix-sept.' },
        { t: '03 63 01 42 70', why: '63 is « soixante-trois » and 70 « soixante-dix ». He said « cinquante-trois » and « dix-sept ».' },
        { t: '03 53 21 52 17', why: '21 is « vingt et un », 52 « cinquante-deux ». He said « zéro un » and « quarante-deux ».' },
      ], answer: '03 53 01 42 17' },
      { type: 'tap', prompt: "Touchez les horaires d'ouverture.", en: 'Tap the opening hours in the picture.', answer: 'horaires', why: 'Les horaires, on the sign on the door: du mardi au samedi, 9 h 30 – 18 h.' },
      { type: 'order', prompt: 'Could you write it down for me?', en: 'Tap the words in order.', words: ['Vous', 'pouvez', 'me', "l'écrire ?"], why: '« Vous pouvez » (can you) + « me l\'écrire » (write it for me).',
        hints: [
          { about: ['Vous', 'pouvez'], t: 'Start with « Vous pouvez… ? » (can you…?).' },
          { about: ['me', "l'écrire ?"], t: '« Me » (for me) and « l\' » (it) both go BEFORE the verb: « me l\'écrire ». In English they come after: "write it for me".' },
        ] },
      { type: 'choice', prompt: 'Le panneau : « Fermé le dimanche et le lundi »', en: 'When can you NOT visit?', options: [
        { t: 'Sundays and Mondays', why: '« Fermé » = closed: dimanche (Sunday) and lundi (Monday).' },
        { t: 'Saturdays and Sundays', why: 'Saturday is « samedi ». The office is open on Saturdays.' },
        { t: 'Mornings only', why: '« Le matin » would be the mornings. The sign is about days.' },
      ], answer: 'Sundays and Mondays' },
      { type: 'listen', who: 'conseiller', reply: true, line: 'Huit euros par personne. Pour deux, ça fait seize euros.', lineEn: 'Eight euros per person. For two, that makes sixteen euros.',
        prompt: 'Listen, then pick the right answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Seize euros ? Parfait, merci !', why: 'Sixteen euros: two people at eight euros each.' },
        { t: 'Six euros ? Parfait, merci !', why: '« Six » is 6. He said « seize », 16: listen for the « z » sound.' },
        { t: 'Soixante euros ? Oh là là !', why: '« Soixante » is 60. He said « seize », 16.' },
      ], answer: 'Seize euros ? Parfait, merci !' },
      { type: 'order', prompt: 'What is your phone number?', en: 'Tap the words in order.', words: ['Quel', 'est', 'votre', 'numéro', 'de', 'téléphone ?'], why: '« Quel est… ? » (what is…?) + « votre numéro de téléphone ».',
        hints: [
          { about: ['Quel', 'est'], t: '« Quel est… ? » opens the question. « Numéro » is masculine, so « quel ».' },
          { about: ['votre', 'numéro'], t: '« Votre » (your) goes right before the noun: « votre numéro ».' },
          { about: ['de', 'téléphone ?'], t: 'A phone number is a "number OF telephone": « numéro de téléphone ».' },
        ] },
    ],

    sayIt: [
      { fr: "La visite, c'est à quelle heure ?", en: 'What time is the tour?', hint: 'lah vee-ZEET, say ah kel UR' },
      { fr: 'Ça coûte combien ?', en: 'How much does it cost?', hint: 'sah KOOT kohm-BYAN' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I don't hear very well. Could you write it down for me?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY muh lay-KREER' },
      { fr: 'Quel est votre numéro de téléphone ?', en: 'What is your phone number?', hint: 'kel ay VOTR nü-may-ROH duh tay-lay-FON' },
      { fr: 'Il est quatre heures moins le quart.', en: "It's a quarter to four.", hint: 'eel ay KATR UR mwan luh KAR' },
      { fr: 'Nous arrivons le jeudi dix-sept juin.', en: 'We arrive on Thursday 17 June.', hint: 'nooz ah-ree-VOHN luh zhuh-DEE dee-SET ZHWAN' },
    ],
  },

  {
    // v1.25 (the user's idea, 30 Nov): reuse the opening film. Its 2CV and the local woman in the straw hat, on a new
    // country-lane background with a signpost (art section Y). Lost in the vines, asking the way by car. Her last line
    // is the one she says in the film (CHAT_LINE in intro.js), so Steph finally understands it word for word.
    week: 21, unlock: '2027-05-21T07:00:00', scene: 'campagne', music: 'accordion',
    titleFr: 'Sur la route des vignes', titleEn: 'Lost in the vines: asking the way',
    dialogueView: { x: 60, y: 130, w: 880, h: 550 },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: voiture, panneau, vignes
      { id: 'vigneronne', fr: 'la vigneronne', en: 'the wine grower', hint: 'lah vee-nyuh-RON', tip: 'A man is « le vigneron ». You\'ve met her before: she waved you off in the opening film!', link: { fr: 'Excusez-moi, nous sommes perdus !', en: "Excuse me, we're lost!" } },
      { id: 'route', fr: 'la route', en: 'the road', hint: 'lah ROOT', tip: '« Par là » = that way (with a point). « Par ici » = this way.', link: { fr: 'Suivez cette route, par là.', en: 'Follow this road, that way.' } },
      { id: 'chemin', fr: 'le chemin', en: 'the track (the path)', hint: 'luh shuh-MAN', tip: '« Le chemin » is also "the way": « C\'est le bon chemin ? » = is this the right way?', link: { fr: "C'est le bon chemin ?", en: 'Is this the right way?' } },
      { id: 'carrefour', fr: 'le carrefour', en: 'the crossroads', hint: 'luh kar-FOOR', tip: 'A roundabout is « un rond-point » (France has tens of thousands!). « La sortie » = the exit.', link: { fr: 'Au carrefour, tournez à droite.', en: 'At the crossroads, turn right.' } },
      { id: 'village', fr: 'le village', en: 'the village', hint: 'luh vee-LAZH', tip: 'Every village has its church spire: a handy landmark when you\'re lost.', link: { fr: "C'est loin, le village ?", en: 'Is the village far?' } },
      { id: 'croix', fr: 'la croix', en: 'the (wayside) cross', hint: 'lah KRWAH', tip: 'Old stone crosses mark crossroads and old paths all over the French countryside. « Au bord de » = at the edge of.', link: { fr: 'Il y a une croix au bord du chemin.', en: "There's a cross at the edge of the track." } },
      { id: 'coquelicots', fr: 'les coquelicots', g: 'm', en: 'the poppies', hint: 'lay koh-klee-KOH', tip: 'They line the country roads in June, just when you\'ll be there.', link: { fr: 'Quelles jolies fleurs !', en: 'What pretty flowers!' } },
      { id: 'chapeau', fr: "le chapeau de paille", en: "the straw hat", hint: "luh shah-POH duh PIE", tip: "Plural with an x: « des chapeaux »." },
      { id: 'secateur', fr: "le sécateur", en: "the pruning shears", hint: "luh say-kah-TUR", tip: "Every vine grower carries one: the vines are pruned by hand in winter." },
      { id: 'bottes', fr: "les bottes", g: 'f', en: "the boots (wellies)", hint: "lay BOT", tip: "Rubber boots are « des bottes en caoutchouc »." },
    ],

    // poses: car chat (S at the window, the film's picture) | parked; sj none (in the car) | perdus | ecoute | aurevoir;
    // vigneronne rest | wave (both mirrored, facing S & J) | point (turned down the lane to the right)
    dialogue: [
      { who: 'vous', fr: 'Excusez-moi, madame ! Bonjour !', en: 'Excuse me, madam! Hello!', pose: { car: 'chat', sj: 'none', vigneronne: 'rest' }, tip: 'Steph leans out of the window, just like in the opening film.' },
      { who: 'vigneronne', fr: 'Bonjour ! Vous êtes perdus ?', en: 'Hello! Are you lost?', tip: '« Perdu » = lost. « Perdus » with an s, because there are two of you.' },
      { who: 'vous', fr: "Oui, un peu ! Nous cherchons Saint-Aubin. C'est loin ?", en: "Yes, a little! We're looking for Saint-Aubin. Is it far?", pose: { car: 'parked', sj: 'perdus' } },
      { who: 'vigneronne', fr: "Non, c'est à trois kilomètres.", en: "No, it's three kilometres away.", tip: 'Look at the signpost: Saint-Aubin · 3 km.' },
      { who: 'vous', fr: "Par où, s'il vous plaît ?", en: 'Which way, please?', tip: '« Par où ? » = which way? Short and very useful.' },
      { who: 'vigneronne', fr: "Suivez cette route, par là, jusqu'au carrefour. Au carrefour, tournez à droite. Puis au rond-point, prenez la deuxième sortie.", en: 'Follow this road, that way, as far as the crossroads. At the crossroads, turn right. Then at the roundabout, take the second exit.', pose: { vigneronne: 'point' }, tip: '« Jusqu\'au » = as far as the. « Tournez » = turn. « La deuxième sortie » = the second exit.' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Plus lentement, s'il vous plaît !", en: "Sorry, I don't hear very well. More slowly, please!", pose: { sj: 'ecoute' } },
      { who: 'vigneronne', fr: 'Bien sûr ! Cette route… le carrefour… à droite… le rond-point… la deuxième sortie.', en: 'Of course! This road… the crossroads… right… the roundabout… the second exit.', tip: 'Directions in little pieces: much easier to follow.' },
      { who: 'vous', fr: 'Merci ! Et ce chemin, entre les vignes ?', en: 'Thank you! And this track, between the vines?', pose: { sj: 'perdus', vigneronne: 'rest' } },
      { who: 'vigneronne', fr: "Non, non, c'est pour les tracteurs ! Restez sur la route.", en: "No, no, that's for the tractors! Stay on the road.", tip: 'Careful: « rester » means to STAY, not to rest.' },
      { who: 'vous', fr: "D'accord ! Vos vignes sont magnifiques.", en: 'All right! Your vines are magnificent.' },
      { who: 'vigneronne', fr: "Merci ! Je suis Madame Lefèvre, et ce sont mes vignes de pinot noir. Vous êtes en vacances ?", en: "Thank you! I'm Madame Lefèvre, and these are my pinot noir vines. Are you on holiday?", tip: 'Older country people often stay formal: « Madame Lefèvre », not her first name. So it\'s « Merci, madame Lefèvre ! »' },
      { who: 'vous', fr: "Oui, c'est pour mon anniversaire ! Merci beaucoup, madame Lefèvre. Au revoir !", en: "Yes, it's for my birthday! Thank you very much, Madame Lefèvre. Goodbye!", pose: { sj: 'aurevoir' } },
      { who: 'vigneronne', fr: 'Bienvenue en Champagne ! Profitez bien de votre voyage et joyeux anniversaire !', en: 'Welcome to Champagne! Enjoy your trip, and happy birthday!', pose: { vigneronne: 'wave' }, tip: 'She said exactly this in the opening film. Now you understand every word!' },
    ],

    cards: [
      { emoji: '🗺️', en: "We're lost", fr: 'Nous sommes perdus.', hint: 'noo SOM pair-DÜ' },
      { emoji: '👉', en: 'Which way, please?', fr: "Par où, s'il vous plaît ?", hint: 'par OO, seel voo PLAY' },
      { emoji: '📏', en: 'How many kilometres is it?', fr: "C'est à combien de kilomètres ?", hint: 'say tah kohm-BYAN duh kee-loh-METR' },
      { emoji: '🛣️', en: 'Follow this road', fr: 'Suivez cette route.', hint: 'swee-VAY set ROOT' },
      { emoji: '↪️', en: 'At the crossroads, turn right', fr: 'Au carrefour, tournez à droite.', hint: 'oh kar-FOOR, toor-NAY ah DRWAHT' },
      { emoji: '🔄', en: 'At the roundabout, take the second exit', fr: 'Au rond-point, prenez la deuxième sortie.', hint: 'oh rohn-PWAN, pruh-NAY lah duh-ZYEM sor-TEE' },
      { emoji: '🐢', en: 'More slowly, please', fr: "Plus lentement, s'il vous plaît.", hint: 'plü lahnt-MAHN, seel voo PLAY', tip: 'Or « Un peu plus fort » for a little louder.' },
      { emoji: '🚜', en: 'Stay on the road', fr: 'Restez sur la route.', hint: 'ress-TAY sür lah ROOT', tip: '« Rester » = to stay (a false friend: not "to rest").' },
    ],

    quiz: [
      { type: 'listen', who: 'vigneronne', line: 'Au carrefour, tournez à droite.', lineEn: 'At the crossroads, turn right.',
        prompt: 'Which way at the crossroads?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Turn right', why: '« À droite » = right.' },
        { t: 'Turn left', why: 'Left would be « à gauche ».' },
        { t: 'Go straight on', why: 'Straight on is « tout droit »: it sounds like « à droite », so listen for « tout ».' },
      ], answer: 'Turn right' },
      { type: 'tap', prompt: 'Touchez le panneau.', en: 'Tap the right thing in the picture.', answer: 'panneau', why: 'Le panneau: Saint-Aubin · 3 km.' },
      { type: 'choice', prompt: '« Au rond-point, prenez la deuxième sortie. »', en: 'What do you do?', options: [
        { t: 'Take the second exit at the roundabout', why: '« Le rond-point » = the roundabout, « la deuxième sortie » = the second exit.' },
        { t: 'Turn round at the second crossroads', why: 'A crossroads is « un carrefour », and turning round is « faire demi-tour ».' },
        { t: 'Park at the roundabout', why: 'Parking is « se garer ». « Prenez » = take.' },
      ], answer: 'Take the second exit at the roundabout' },
      { type: 'order', prompt: "Excuse me, we're lost.", en: 'Tap the words in order.', words: ['Excusez-moi,', 'nous', 'sommes', 'perdus.'], why: '« Excusez-moi » first, then « nous sommes perdus » (we are lost).',
        hints: [
          { about: ['Excusez-moi,'], t: 'Get their attention first: « Excusez-moi, … ».' },
          { about: ['nous', 'sommes'], t: '« Nous sommes » = we are, from « être ».' },
          { about: ['perdus.'], t: '« Perdus » (lost) at the end, with an s for the two of you.' },
        ] },
      { type: 'listen', who: 'vigneronne', line: "C'est à trois kilomètres.", lineEn: "It's three kilometres away.",
        prompt: 'How far is Saint-Aubin?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '3 km', why: '« Trois » = three.' },
        { t: '13 km', why: 'Thirteen is « treize »: listen for the « z » sound at the end.' },
        { t: '30 km', why: 'Thirty is « trente ».' },
      ], answer: '3 km' },
      { type: 'tap', prompt: 'Touchez le chemin pour les tracteurs.', en: 'Tap the tractors\' track in the picture.', answer: 'chemin', why: 'Le chemin, between the vines: « Restez sur la route ! »' },
      { type: 'order', prompt: 'Follow this road as far as the crossroads.', en: 'Tap the words in order.', words: ['Suivez', 'cette', 'route', "jusqu'au", 'carrefour.'], why: '« Suivez » (follow) + « cette route » (this road) + « jusqu\'au carrefour » (as far as the crossroads).',
        hints: [
          { about: ['Suivez'], t: 'Directions start with the verb: « Suivez… » (follow…).' },
          { about: ['cette', 'route'], t: '« Cette route » = this road. « Cette » for a feminine noun.' },
          { about: ["jusqu'au", 'carrefour.'], t: '« Jusqu\'au » = as far as the (jusqu\'à + le). The place comes last.' },
        ] },
      { type: 'listen', who: 'vigneronne', reply: true, line: 'Bonjour ! Vous êtes perdus ?', lineEn: 'Hello! Are you lost?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Oui, un peu ! Nous cherchons Saint-Aubin.', why: 'Yes, a little! She asked if you\'re lost.' },
        { t: 'Non, merci ! Nous cherchons Saint-Aubin.', why: '« Non, merci » turns down an offer, but you ARE lost: « Oui, un peu ! »' },
        { t: 'Oui, un peu ! Nous sommes en vacances.', why: 'True, but it doesn\'t tell her where you\'re trying to go.' },
      ], answer: 'Oui, un peu ! Nous cherchons Saint-Aubin.' },
      { type: 'choice', prompt: '« Restez sur la route ! »', en: 'What does she mean?', options: [
        { t: 'Stay on the road', why: '« Rester » = to stay. A classic false friend.' },
        { t: 'Have a rest by the road', why: 'It looks like "rest", but « rester » means to stay. Resting is « se reposer ».' },
        { t: 'Turn back', why: 'That would be « faites demi-tour ».' },
      ], answer: 'Stay on the road' },
      { type: 'order', prompt: 'More slowly, please.', en: 'Tap the words in order.', words: ['Plus', 'lentement,', "s'il", 'vous', 'plaît.'], why: '« Plus lentement » (more slowly) + « s\'il vous plaît ».',
        hints: [
          { about: ['Plus', 'lentement,'], t: '"More slowly" is « plus lentement »: « plus » first, as in « plus fort » (louder).' },
          { about: ["s'il", 'vous', 'plaît.'], t: '« S\'il vous plaît » is one block, always at the end.' },
        ] },
    ],

    sayIt: [
      { fr: 'Excusez-moi, nous sommes perdus.', en: "Excuse me, we're lost.", hint: 'ex-kü-zay MWAH, noo SOM pair-DÜ' },
      { fr: "Par où, s'il vous plaît ?", en: 'Which way, please?', hint: 'par OO, seel voo PLAY' },
      { fr: "C'est à combien de kilomètres ?", en: 'How many kilometres is it?', hint: 'say tah kohm-BYAN duh kee-loh-METR' },
      { fr: "Pardon, je n'entends pas très bien. Plus lentement, s'il vous plaît !", en: "Sorry, I don't hear very well. More slowly, please!", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. plü lahnt-MAHN, seel voo PLAY' },
      { fr: 'Au carrefour, tournez à droite.', en: 'At the crossroads, turn right.', hint: 'oh kar-FOOR, toor-NAY ah DRWAHT' },
      { fr: 'Vos vignes sont magnifiques !', en: 'Your vines are magnificent!', hint: 'voh VEEN-yuh sohn mah-nee-FEEK' },
    ],
  },

  {
    // v1.26 (the user's request, 30 Nov): picking up the rented 2CV. New garage art (section Z) + the empty 2CV and three
    // S & J poses reused from Lessons 12–13. « Garage du Moulin » joins up with Lesson 13's signpost (« Le Moulin · 2 km »).
    week: 19, unlock: '2027-05-07T07:00:00', scene: 'location', music: 'accordion',
    titleFr: 'Louer la deux-chevaux', titleEn: 'Picking up the rented 2CV',
    dialogueView: { x: 120, y: 120, w: 880, h: 550 },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: portiere, panneau
      { id: 'loueuse', fr: 'la loueuse', en: 'the rental agent', hint: 'lah loo-UHZ', tip: 'From « louer », to rent. A man is « le loueur ». Renting is « la location »: a false friend, it doesn\'t mean "location"!', link: { fr: 'Nous avons réservé une deux-chevaux, au nom de B-W.', en: "We've booked a 2CV, in the name of B-W." } },
      { id: 'voiture', fr: 'la voiture', en: 'the car', hint: 'lah vwah-TÜR', tip: '« Une deux-chevaux » (2CV) is "two horses", from its tiny engine\'s tax rating.', link: { fr: 'Le kilométrage est illimité ?', en: 'Is the mileage unlimited?' } },
      { id: 'toit', fr: 'le toit ouvrant', en: 'the opening roof', hint: 'luh TWAH oo-VRAHN', tip: 'The 2CV\'s canvas roof rolls right back: open-air driving through the vines!', link: { fr: "Le toit s'ouvre comment ?", en: 'How does the roof open?' } },
      { id: 'volant', fr: 'le volant', en: 'the steering wheel', hint: 'luh voh-LAHN', tip: 'The gears are « les vitesses ». On a 2CV the gear lever comes out of the dashboard: ask to be shown.', link: { fr: 'Vous pouvez me montrer les vitesses ?', en: 'Can you show me the gears?' } },
      { id: 'roue', fr: 'la roue', en: 'the wheel', hint: 'lah ROO', tip: 'The spare wheel is « la roue de secours ». A flat tyre: « un pneu crevé ».', link: { fr: 'Il y a une roue de secours ?', en: 'Is there a spare wheel?' } },
      { id: 'pompe', fr: 'la pompe à essence', en: 'the petrol pump', hint: 'lah POMP ah eh-SAHNS', tip: '« Faire le plein » = to fill up. Petrol is « l\'essence » or « le sans plomb ». Careful: « le gazole » is DIESEL, not gas!', link: { fr: 'Le plein est fait ?', en: 'Is the tank full?' } },
      { id: 'garage', fr: 'le garage', en: 'the garage (the workshop)', hint: 'luh gah-RAZH', tip: 'Said the French way, with a soft « zh » at the end. « Rendre » = to give back.', link: { fr: 'On rend la voiture à quelle heure ?', en: 'What time do we bring the car back?' } },
      { id: 'outils', fr: 'les outils', g: 'm', en: 'the tools', hint: 'layz oo-TEE', tip: 'The l is silent. « Réparer » = to repair. A breakdown is « une panne ».', link: { fr: 'En cas de panne, on vous appelle ?', en: 'If it breaks down, do we call you?' } },
      { id: 'bleu', fr: "le bleu de travail", en: "the overalls", hint: "luh BLUH duh trah-VIE", tip: "Literally \"work blue\", after the colour. Mechanics' overalls are always « un bleu »." },
      { id: 'gravier', fr: "le gravier", en: "the gravel", hint: "luh grah-VYAY" },
    ],

    // poses: sj bonjour (their wave) | permis (S holds up a card) | ecoute (J's hand behind his ear) | cles;
    // loueuse hello | cles | point. The empty 2CV is always there.
    dialogue: [
      { who: 'loueuse', fr: "Bonjour ! Moi, c'est Awa. Vous venez pour la deux-chevaux ?", en: "Hello! I'm Awa. Are you here for the 2CV?", pose: { sj: 'bonjour', loueuse: 'hello' }, tip: '« Moi, c\'est… » is the relaxed way to give your name; « Je m\'appelle… » is the neutral one.' },
      { who: 'vous', fr: 'Oui ! Nous avons réservé, au nom de B-W.', en: "Yes! We've booked, in the name of B-W.", tip: '« Nous avons réservé » = we have booked (the past tense with « avoir »).' },
      { who: 'loueuse', fr: "Parfait. Votre permis de conduire, s'il vous plaît.", en: 'Perfect. Your driving licence, please.', tip: 'Before you go, check whether you also need an international permit: « un permis international ».' },
      { who: 'vous', fr: 'Voici mon permis.', en: "Here's my licence.", pose: { sj: 'permis' } },
      { who: 'loueuse', fr: 'Merci. Il y a une caution de cinq cents euros, par carte. On vous la rend au retour.', en: "Thank you. There's a five-hundred-euro deposit, by card. You get it back when you return the car.", tip: '« La caution » = the deposit. A false friend: "be careful" is « attention ».' },
      { who: 'vous', fr: "D'accord. L'assurance est comprise ?", en: 'All right. Is insurance included?', tip: '« Compris(e) » = included, like « service compris » in a restaurant.' },
      { who: 'loueuse', fr: 'Oui, tout est compris. Mais regardez : il y a une petite rayure sur la portière.', en: "Yes, it's all included. But look: there's a little scratch on the door.", pose: { loueuse: 'point' } },
      { who: 'vous', fr: "Ah oui ! Vous pouvez la noter, s'il vous plaît ?", en: 'Oh yes! Could you note it down, please?', tip: 'Always have any damage written down before you drive off, so it isn\'t charged to you.' },
      { who: 'loueuse', fr: "C'est noté. Attention, les vitesses sont un peu spéciales sur une deux-chevaux…", en: "Noted. Careful, the gears are a bit unusual on a 2CV…", pose: { loueuse: 'hello' } },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez me montrer ?", en: "Sorry, I don't hear very well. Can you show me?", pose: { sj: 'ecoute' }, tip: 'Showing beats telling: « Vous pouvez me montrer ? »' },
      { who: 'loueuse', fr: "Bien sûr, je vous montre ! Et le toit s'ouvre comme ça : c'est très facile.", en: "Of course, I'll show you! And the roof opens like this: it's very easy." },
      { who: 'vous', fr: "Super ! Et pour l'essence ?", en: 'Great! And what about petrol?', pose: { sj: 'permis' } },
      { who: 'loueuse', fr: 'Le plein est fait. Rendez-la avec le plein, samedi avant dix-huit heures. Voici les clés. Bonne route !', en: "The tank's full. Bring it back full, on Saturday before six pm. Here are the keys. Have a good drive!", pose: { loueuse: 'cles' }, tip: '« Bonne route ! » = have a good drive.' },
      { who: 'vous', fr: 'Merci ! Les clés ! On y va !', en: "Thank you! The keys! Let's go!", pose: { sj: 'cles' }, tip: '« On y va ! » = let\'s go!' },
    ],

    cards: [
      { emoji: '📋', en: "We've booked, in the name of…", fr: 'Nous avons réservé, au nom de…', hint: 'nooz ah-VOHN ray-zair-VAY, oh NOHN duh' },
      { emoji: '🪪', en: "Here's my driving licence", fr: 'Voici mon permis de conduire.', hint: 'vwah-SEE mohn pair-MEE duh kohn-DWEER' },
      { emoji: '🛡️', en: 'Is insurance included?', fr: "L'assurance est comprise ?", hint: 'lah-sü-RAHNS ay kohm-PREEZ' },
      { emoji: '🔍', en: "There's a scratch on the door", fr: 'Il y a une rayure sur la portière.', hint: 'eel ee ah ün ray-YÜR sür lah por-TYAIR' },
      { emoji: '✍️', en: 'Could you note it down?', fr: 'Vous pouvez la noter ?', hint: 'voo poo-VAY lah noh-TAY', tip: '« La » = it (« la rayure »).' },
      { emoji: '👀', en: 'Can you show me?', fr: 'Vous pouvez me montrer ?', hint: 'voo poo-VAY muh mohn-TRAY' },
      { emoji: '⛽', en: 'To fill up (the tank)', fr: 'Faire le plein', hint: 'fair luh PLAN', tip: 'Petrol: « l\'essence » / « le sans plomb ». Diesel: « le gazole ». Don\'t mix them up!' },
      { emoji: '🔑', en: 'What time do we bring the car back?', fr: 'On rend la voiture à quelle heure ?', hint: 'ohn RAHN lah vwah-TÜR ah kel UR' },
    ],

    quiz: [
      { type: 'listen', who: 'loueuse', line: 'Il y a une caution de cinq cents euros.', lineEn: "There's a five-hundred-euro deposit.",
        prompt: 'What does she tell you?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "There's a €500 deposit", why: '« La caution » = the deposit; « cinq cents » = 500.' },
        { t: "Careful, it costs €500", why: 'A false friend! « Caution » isn\'t "be careful" (that\'s « attention »).' },
        { t: "There's a €5 parking fee", why: '« Cinq » alone is 5; « cinq cents » is 500.' },
      ], answer: "There's a €500 deposit" },
      { type: 'tap', prompt: 'Touchez la pompe à essence.', en: 'Tap the right thing in the picture.', answer: 'pompe', why: 'La pompe à essence: « Le plein est fait. »' },
      { type: 'choice', prompt: '« Rendez-la avec le plein. »', en: 'What should you do?', options: [
        { t: 'Bring it back with a full tank', why: '« Le plein » = a full tank; « rendre » = to give back.' },
        { t: 'Bring it back clean', why: 'Clean would be « propre ».' },
        { t: 'Bring it back with the roof open', why: 'The roof is « le toit »; she didn\'t mention it here.' },
      ], answer: 'Bring it back with a full tank' },
      { type: 'order', prompt: 'Could you note it down, please?', en: 'Tap the words in order.', words: ['Vous', 'pouvez', 'la', 'noter,', "s'il", 'vous', 'plaît ?'], why: '« Vous pouvez » + « la noter » (note it) + « s\'il vous plaît ».',
        hints: [
          { about: ['Vous', 'pouvez'], t: 'Start with « Vous pouvez… ? » (can you…?).' },
          { about: ['la', 'noter,'], t: '« La » (it, the scratch) goes BEFORE the verb: « la noter ». Never « noter la ».' },
          { about: ["s'il", 'vous', 'plaît ?'], t: '« S\'il vous plaît » goes at the end, as one block.' },
        ] },
      { type: 'listen', who: 'loueuse', line: 'Rendez-la samedi avant dix-huit heures.', lineEn: 'Bring it back on Saturday before six pm.',
        prompt: 'When do you bring the car back?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Saturday before 6 pm', why: '« Samedi » = Saturday; « dix-huit heures » = 18:00, 6 pm.' },
        { t: 'Saturday before 8 pm', why: '8 pm is « vingt heures ».' },
        { t: 'Sunday before 10 am', why: 'Sunday is « dimanche », 10 am « dix heures ».' },
      ], answer: 'Saturday before 6 pm' },
      { type: 'tap', prompt: 'Il y a une rayure ! Touchez la portière.', en: "There's a scratch! Tap the car door.", answer: 'portiere', why: 'La portière, open on the 2CV: check it before you drive off.' },
      { type: 'choice', prompt: 'You fill up the 2CV with petrol. At the pump you choose…', en: 'Which pump?', options: [
        { t: 'Sans plomb', why: 'Unleaded petrol: right for the 2CV.' },
        { t: 'Gazole', why: 'Careful: « gazole » is DIESEL, not gas. It would ruin a petrol engine!' },
        { t: 'Air', why: 'That\'s for the tyres (« les pneus »).' },
      ], answer: 'Sans plomb' },
      { type: 'order', prompt: "We've booked a 2CV.", en: 'Tap the words in order.', words: ['Nous', 'avons', 'réservé', 'une', 'deux-chevaux.'], why: '« Nous avons réservé » (we have booked: « avoir » + the past participle) + what.',
        hints: [
          { about: ['Nous', 'avons'], t: 'The past tense uses « avoir »: « nous avons… » (we have…).' },
          { about: ['réservé'], t: 'Then the past participle: « réservé » (booked).' },
          { about: ['une', 'deux-chevaux.'], t: 'The thing you booked comes last. « Une deux-chevaux »: « une » because « une voiture ».' },
        ] },
      { type: 'listen', who: 'loueuse', reply: true, line: "Votre permis de conduire, s'il vous plaît.", lineEn: 'Your driving licence, please.',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Voici mon permis.', why: "Here's my licence: she asked for « votre permis de conduire »." },
        { t: 'Voici mon passeport.', why: 'Your passport: she asked for your driving licence, « votre permis de conduire ».' },
        { t: 'Où est mon permis ?', why: 'Where\'s my licence? Let\'s hope not! Hand it over with « Voici… ».' },
      ], answer: 'Voici mon permis.' },
      { type: 'order', prompt: 'Is insurance included?', en: 'Tap the words in order.', words: ["L'assurance", 'est', 'comprise ?'], why: 'A statement that becomes a question with your voice: « L\'assurance est comprise ? »',
        hints: [
          { about: ["L'assurance"], t: 'Start with the thing: « L\'assurance » (insurance, feminine).' },
          { about: ['est', 'comprise ?'], t: '« Est comprise » = is included. « Comprise » with an e, because « assurance » is feminine.' },
        ] },
    ],

    sayIt: [
      { fr: 'Nous avons réservé une deux-chevaux, au nom de B-W.', en: "We've booked a 2CV, in the name of B-W.", hint: 'nooz ah-VOHN ray-zair-VAY ün duh-shuh-VOH, oh NOHN duh' },
      { fr: "L'assurance est comprise ?", en: 'Is insurance included?', hint: 'lah-sü-RAHNS ay kohm-PREEZ' },
      { fr: "Il y a une rayure sur la portière. Vous pouvez la noter ?", en: "There's a scratch on the door. Could you note it down?", hint: 'eel ee ah ün ray-YÜR sür lah por-TYAIR. voo poo-VAY lah noh-TAY' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez me montrer ?", en: "Sorry, I don't hear very well. Can you show me?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY muh mohn-TRAY' },
      { fr: 'Le plein est fait ?', en: 'Is the tank full?', hint: 'luh PLAN ay FAY' },
      { fr: 'On rend la voiture à quelle heure ?', en: 'What time do we bring the car back?', hint: 'ohn RAHN lah vwah-TÜR ah kel UR' },
    ],
  },

  {
    // v1.27: the morning bread run (CURRICULUM_CHECK.md), new art (section AA), S & J in a new summer outfit.
    // The baker is « Madame Roux » (the formal side of the naming lesson): the chalkboard says « Boulangerie Roux ».
    // The prices on the board add up to what she says: tradition 1,40 + 2 croissants 2,60 + 2 pains au chocolat 3,00 = 7 €.
    week: 20, unlock: '2027-05-14T07:00:00', scene: 'boulangerie', music: 'accordion',
    titleFr: 'À la boulangerie', titleEn: 'The morning bread run',
    dialogueView: { x: 130, y: 120, w: 870, h: 544 },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: paniers, ardoise, croissants, caisse, porte
      { id: 'boulangere', fr: 'la boulangère', en: 'the baker', hint: 'lah boo-lahn-ZHAIR', tip: 'Madame Roux: the shop has her name. Bakers are known by name in every village, but it stays « Madame Roux », not her first name.', link: { fr: 'Bonjour, madame Roux !', en: 'Good morning, Madame Roux!' } },
      { id: 'baguettes', fr: 'les baguettes', g: 'f', en: 'the baguettes', hint: 'lay bah-GET', tip: '« Une tradition » is the traditional-recipe baguette, crustier and tastier: the locals\' choice. « Pas trop cuite » = not too well baked (paler); « bien cuite » = extra crusty.', link: { fr: "Une tradition pas trop cuite, s'il vous plaît.", en: 'A traditional baguette, not too well baked, please.' } },
      { id: 'pains', fr: 'les pains', g: 'm', en: 'the loaves', hint: 'lay PAN', tip: 'A round country loaf is « un pain de campagne ». « Le pain » = bread.', link: { fr: 'Un pain de campagne, s\'il vous plaît.', en: 'A country loaf, please.' } },
      { id: 'sacs', fr: 'les sacs en papier', g: 'm', en: 'the paper bags', hint: 'lay SAK ahn pah-PYAY', tip: 'Pastries go in a paper bag; the baguette just gets a little square of paper round its middle.', link: { fr: 'Un sac, s\'il vous plaît.', en: 'A bag, please.' } },
      { id: 'clochette', fr: 'la clochette', en: 'the shop bell', hint: 'lah kloh-SHET', tip: 'A little « cloche » (bell). It rings as you come in: that\'s your cue for « Bonjour ! ».', link: { fr: 'Bonjour, madame !', en: 'Good morning, madam!' } },
      { id: 'mariniere', fr: "la marinière", en: "the Breton striped top", hint: "lah mah-ree-NYAIR", tip: "The classic navy-and-white sailor's top from Brittany, a French wardrobe staple." },
      { id: 'ballerines', fr: "les ballerines", g: 'f', en: "the ballet flats", hint: "lay bah-luh-REEN" },
      { id: 'mocassins', fr: "les mocassins", g: 'm', en: "the loafers", hint: "lay moh-kah-SAN" },
    ],

    // poses: sj choix (S points) | monnaie (J's hand behind his ear, S holds out coins) | baguette;
    // boulangere hello | baguette | monnaie
    dialogue: [
      { who: 'boulangere', fr: "Bonjour, madame, monsieur ! Qu'est-ce que je vous sers ?", en: 'Good morning, madam, sir! What can I get you?', pose: { sj: 'choix', boulangere: 'hello' }, tip: 'The bell rings, and the first word is always « Bonjour ». Walking in without it is the classic tourist mistake.' },
      { who: 'vous', fr: "Bonjour, madame Roux ! Une tradition, s'il vous plaît, pas trop cuite.", en: 'Good morning, Madame Roux! A traditional baguette, please, not too well baked.', tip: '« Une tradition » = the traditional-recipe baguette. Her name is on the board: « Boulangerie Roux ».' },
      { who: 'boulangere', fr: 'Et avec ceci ?', en: 'Anything else?', tip: 'You heard it at the market too: « Et avec ceci ? » = and with this?' },
      { who: 'vous', fr: 'Deux croissants et deux pains au chocolat.', en: 'Two croissants and two pains au chocolat.' },
      { who: 'boulangere', fr: 'Voilà ! La baguette sort du four.', en: "Here you are! The baguette's fresh out of the oven.", pose: { boulangere: 'baguette' }, tip: '« Sortir du four » = to come out of the oven.' },
      { who: 'vous', fr: 'Vous faites des sandwichs ? Pour un pique-nique…', en: 'Do you make sandwiches? For a picnic…' },
      { who: 'boulangere', fr: 'Oui, à partir de onze heures : jambon-beurre ou fromage.', en: 'Yes, from eleven o\'clock: ham and butter, or cheese.', pose: { boulangere: 'hello' }, tip: 'The « jambon-beurre »: a baguette, butter and ham. France\'s favourite sandwich.' },
      { who: 'vous', fr: "D'accord, on reviendra ! Ça fait combien ?", en: "All right, we'll come back! How much is that?" },
      { who: 'boulangere', fr: "Sept euros, s'il vous plaît.", en: 'Seven euros, please.' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Combien ?", en: "Sorry, I don't hear very well. How much?", pose: { sj: 'monnaie' }, tip: 'Look at the till too: the total is on its display.' },
      { who: 'boulangere', fr: 'Sept euros. Sept ! Regardez, c\'est écrit sur la caisse.', en: "Seven euros. Seven! Look, it's on the till.", tip: '« C\'est écrit » = it\'s written.' },
      { who: 'vous', fr: "Désolée, je n'ai pas de monnaie. J'ai seulement un billet de vingt euros.", en: "Sorry, I don't have any change. I only have a twenty-euro note.", tip: '« La monnaie » = change, small coins (not "money", which is « l\'argent »). Bakers love the right coins in the morning!' },
      { who: 'boulangere', fr: 'Pas de souci ! Et voici votre monnaie : treize euros. Bonne journée !', en: 'No problem! And here\'s your change: thirteen euros. Have a good day!', pose: { boulangere: 'monnaie' }, tip: '« Pas de souci » = no problem. 20 − 7 = 13: « treize ».' },
      { who: 'vous', fr: 'Merci, madame Roux, au revoir ! Mmm… elle est encore chaude !', en: 'Thank you, Madame Roux, goodbye! Mmm… it\'s still warm!', pose: { sj: 'baguette' }, tip: 'Biting the tip off the baguette on the way home is a French tradition: « le croûton » or « le quignon ».' },
    ],

    cards: [
      { emoji: '🔔', en: 'Good morning, madam!', fr: 'Bonjour, madame !', hint: 'bohn-ZHOOR, mah-DAM', tip: 'Always first, in every shop. Then « Au revoir » as you leave.' },
      { emoji: '🥖', en: 'A traditional baguette, not too well baked', fr: 'Une tradition, pas trop cuite.', hint: 'ün trah-dee-SYOHN, pah troh KWEET' },
      { emoji: '🥐', en: 'Two croissants and two pains au chocolat', fr: 'Deux croissants et deux pains au chocolat.', hint: 'duh krwah-SAHN ay duh pan oh shoh-koh-LAH',
        alts: [
          { t: 'Deux croissants et un pain au chocolat.', why: '« Un » = one. Two is « deux pains au chocolat » (pains with an s).' },
          { t: 'Trois croissants et deux pains au chocolat.', why: '« Trois » = three. Two is « deux ».' },
          { t: 'Douze croissants et deux pains au chocolat.', why: '« Douze » = twelve! Two is « deux ».' },
        ] },
      { emoji: '🥪', en: 'A ham and butter sandwich', fr: 'Un jambon-beurre', hint: 'uhn zhahm-bohn-BUR' },
      { emoji: '👂', en: 'Sorry, how much?', fr: 'Pardon, combien ?', hint: 'par-DOHN, kohm-BYAN' },
      { emoji: '🪙', en: "I don't have any change", fr: "Je n'ai pas de monnaie.", hint: 'zhuh nay pah duh moh-NAY', tip: '« La monnaie » = change, coins. Money in general is « l\'argent ».' },
      { emoji: '💶', en: 'Here is your change', fr: 'Voici votre monnaie.', hint: 'vwah-SEE VOTR moh-NAY' },
      { emoji: '🔥', en: "It's still warm!", fr: 'Elle est encore chaude !', hint: 'el ay tahn-kor SHOHD', tip: '« Elle » because « la baguette » is feminine.' },
    ],

    quiz: [
      { type: 'listen', who: 'boulangere', line: "Sept euros, s'il vous plaît.", lineEn: 'Seven euros, please.',
        prompt: 'How much is it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '€7', why: '« Sept » = 7 (the p is silent: SET).' },
        { t: '€17', why: 'Seventeen is « dix-sept ».' },
        { t: '€70', why: 'Seventy is « soixante-dix ».' },
      ], answer: '€7' },
      { type: 'tap', prompt: 'Touchez la caisse.', en: 'Tap the right thing in the picture.', answer: 'caisse', why: 'La caisse: the total shows on it, handy when the price is hard to hear.' },
      { type: 'choice', prompt: '« Une baguette pas trop cuite, s\'il vous plaît. »', en: 'What kind of baguette is that?', options: [
        { t: 'Not too well baked (a bit pale)', why: '« Cuit(e) » = baked, cooked. « Pas trop cuite » = not too much.' },
        { t: 'Not too long', why: 'Long is « longue ».' },
        { t: 'Not too expensive', why: 'Expensive is « chère ».' },
      ], answer: 'Not too well baked (a bit pale)' },
      { type: 'order', prompt: 'Two croissants and two pains au chocolat.', en: 'Tap the words in order.', words: ['Deux', 'croissants', 'et', 'deux', 'pains', 'au', 'chocolat.'], why: '« Deux croissants » + « et » (and) + « deux pains au chocolat ».',
        hints: [
          { about: ['Deux', 'croissants'], t: 'The number first, then the thing: « deux croissants ».' },
          { about: ['et'], t: '« Et » (and) joins the two orders.' },
          { about: ['pains', 'au', 'chocolat.'], t: '"Pain au chocolat" is one name, three words: « pain » + « au » + « chocolat ». Two of them: « deux pains au chocolat ».' },
        ] },
      { type: 'listen', who: 'boulangere', line: 'Voilà ! La baguette sort du four.', lineEn: "Here you are! The baguette's fresh out of the oven.",
        prompt: 'What does she say about the bread?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "It's fresh out of the oven", why: '« Sortir du four » = to come out of the oven.' },
        { t: "It's from yesterday", why: 'Yesterday\'s would be « d\'hier ».' },
        { t: "It's the last one", why: 'The last one is « la dernière ».' },
      ], answer: "It's fresh out of the oven" },
      { type: 'tap', prompt: "Touchez l'ardoise.", en: 'Tap the right thing in the picture.', answer: 'ardoise', why: "L'ardoise: Boulangerie Roux, and the day's prices." },
      { type: 'choice', prompt: '« Je n\'ai pas de monnaie. »', en: 'What does she mean?', options: [
        { t: "I don't have any change (small coins)", why: '« La monnaie » = change, coins.' },
        { t: "I don't have any money at all", why: 'That would be « Je n\'ai pas d\'argent ». « Monnaie » is a false friend!' },
        { t: "I don't want my change", why: 'That would be « Gardez la monnaie » (keep the change).' },
      ], answer: "I don't have any change (small coins)" },
      { type: 'listen', who: 'boulangere', reply: true, line: 'Et avec ceci ?', lineEn: 'Anything else?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: "C'est tout, merci.", why: "That's all, thanks: the answer when you have everything." },
        { t: 'Bonjour, madame !', why: 'You said that coming in; now she\'s asking if you want anything else.' },
        { t: 'Elle sort du four.', why: 'That\'s HER line about the bread.' },
      ], answer: "C'est tout, merci." },
      { type: 'order', prompt: "I don't have any change.", en: 'Tap the words in order.', words: ['Je', "n'ai", 'pas', 'de', 'monnaie.'], why: '« Je n\'ai pas » (I don\'t have) + « de monnaie ». After « pas », « de la » becomes just « de ».',
        hints: [
          { about: ['Je', "n'ai", 'pas'], t: '« Ne… pas » wraps round the verb: « je N\'ai PAS ».' },
          { about: ['de', 'monnaie.'], t: 'After a "not", use plain « de »: « pas DE monnaie » (never « pas de la »).' },
        ] },
      { type: 'choice', prompt: 'The bell rings as you walk into the bakery. First you say…', en: 'What comes first?', options: [
        { t: 'Bonjour, madame !', why: 'Always « Bonjour » first, in every shop.' },
        { t: 'Une baguette !', why: 'Ordering without « Bonjour » first sounds rude in France, even with a smile.' },
        { t: 'Salut !', why: '« Salut » is for friends, not for a shopkeeper.' },
      ], answer: 'Bonjour, madame !' },
    ],

    sayIt: [
      { fr: 'Bonjour, madame Roux !', en: 'Good morning, Madame Roux!', hint: 'bohn-ZHOOR, mah-DAM ROO' },
      { fr: "Une tradition, s'il vous plaît, pas trop cuite.", en: 'A traditional baguette, please, not too well baked.', hint: 'ün trah-dee-SYOHN, seel voo PLAY, pah troh KWEET' },
      { fr: 'Deux croissants et deux pains au chocolat.', en: 'Two croissants and two pains au chocolat.', hint: 'duh krwah-SAHN ay duh pan oh shoh-koh-LAH' },
      { fr: "Pardon, je n'entends pas très bien. Combien ?", en: "Sorry, I don't hear very well. How much?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. kohm-BYAN' },
      { fr: "Désolée, je n'ai pas de monnaie.", en: "Sorry, I don't have any change.", hint: 'day-zoh-LAY, zhuh nay pah duh moh-NAY' },
      { fr: 'Elle est encore chaude !', en: "It's still warm!", hint: 'el ay tahn-kor SHOHD' },
    ],
  },

  {
    // v1.29: at the chemist's (CURRICULUM_CHECK.md: health basics), new art (section BB). Same morning as the bakery,
    // same outfit. « Monsieur Haddad »: his badge says Dr, but customers say « Monsieur ». The poster lists France's
    // emergency numbers, including 114 (by text, chat or video) for deaf and hard-of-hearing people.
    week: 22, unlock: '2027-05-28T07:00:00', scene: 'pharmacie', music: 'accordion',
    titleFr: 'À la pharmacie', titleEn: 'At the chemist\'s',
    dialogueView: { x: 130, y: 120, w: 870, h: 544 },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: croix, affiche, comptoir, porte
      { id: 'pharmacien', fr: 'le pharmacien', en: 'the pharmacist', hint: 'luh far-mah-SYAN', tip: 'Monsieur Haddad. French pharmacists are doctors of pharmacy and give real advice: for small problems, go to the pharmacy first, not the doctor. You still say « Monsieur », not « Docteur ».', link: { fr: 'Bonjour, monsieur. Je peux vous demander un conseil ?', en: 'Hello, sir. Can I ask your advice?' } },
      { id: 'medicaments', fr: 'les médicaments', g: 'm', en: 'the medicines', hint: 'lay may-dee-kah-MAHN', tip: 'Many medicines need a prescription, « une ordonnance », even ones sold freely at home. In France they\'re all behind the counter: you ask.', link: { fr: "C'est sans ordonnance ?", en: "Is it without a prescription?" } },
      { id: 'bocaux', fr: 'les bocaux', g: 'm', en: 'the jars', hint: 'lay boh-KOH', tip: 'One jar: « un bocal ». Old apothecary jars are a pharmacy tradition.', link: { fr: 'Vous avez quelque chose contre le mal de tête ?', en: 'Do you have something for a headache?' } },
      { id: 'boite', fr: 'la boîte', en: 'the box (of medicine)', hint: 'lah BWAHT', tip: 'Ask the pharmacist to write the dose on the box: they do it all the time.', link: { fr: "Vous pouvez l'écrire sur la boîte ?", en: 'Can you write it on the box?' } },
      { id: 'terminal', fr: 'le terminal de paiement', en: 'the card machine', hint: 'luh tair-mee-NAL duh pay-MAHN', tip: '« Sans contact » = contactless.', link: { fr: 'Je peux payer par carte ?', en: 'Can I pay by card?' } },
      { id: 'blouse', fr: "la blouse blanche", en: "the white coat", hint: "lah BLOOZ BLAHNSH", tip: "A work coat is « une blouse »; a woman's blouse is « un chemisier ». A false friend!" },
      { id: 'chemise', fr: "la chemise", en: "the shirt", hint: "lah shuh-MEEZ", tip: "A man's shirt; a woman's blouse is « un chemisier ». Linen: « en lin »." },
      { id: 'short', fr: "le short", en: "the shorts", hint: "luh SHORT", tip: "Borrowed from English, and singular in French: « un short »." },
      { id: 'barbe', fr: "la barbe", en: "the beard", hint: "lah BARB", tip: "« La barbe ! » is also a cheeky way to say \"what a bore!\"." },
    ],

    // poses: sj choix (S points) | mal (J's hand to his head) | monnaie (J's hand behind his ear);
    // pharmacien hello | boite (box + three fingers) | ecrit (writes on the box)
    dialogue: [
      { who: 'pharmacien', fr: 'Bonjour, madame, monsieur. Je peux vous aider ?', en: 'Hello, madam, sir. Can I help you?', pose: { sj: 'choix', pharmacien: 'hello' } },
      { who: 'vous', fr: 'Bonjour, monsieur. Mon mari a mal à la tête.', en: 'Hello. My husband has a headache.', pose: { sj: 'mal' }, tip: '« Avoir mal à… » = to hurt: « j\'ai mal à la tête » (head), « au ventre » (stomach), « au dos » (back), « à la gorge » (throat).' },
      { who: 'pharmacien', fr: 'Depuis quand ? Vous avez de la fièvre ?', en: 'Since when? Do you have a temperature?', tip: '« Depuis quand ? » = since when? « La fièvre » = fever, a temperature.' },
      { who: 'vous', fr: "Depuis ce matin. Pas de fièvre, mais il a pris un coup de soleil !", en: "Since this morning. No temperature, but he got sunburnt!", tip: '« Un coup de soleil » = a sunburn (literally a "blow of sun").' },
      { who: 'pharmacien', fr: 'Ah, le soleil de juin ! Vous êtes allergique à un médicament ?', en: 'Ah, the June sun! Are you allergic to any medicine?', tip: 'Always asked. « Je suis allergique à… » + the thing: « à la pénicilline », « au pollen ».' },
      { who: 'vous', fr: "Non, il n'a pas d'allergies.", en: "No, he doesn't have any allergies." },
      { who: 'pharmacien', fr: "Alors voici du paracétamol. Un comprimé, trois fois par jour, pas plus. Et buvez beaucoup d'eau.", en: 'Then here is some paracetamol. One tablet, three times a day, no more. And drink lots of water.', pose: { pharmacien: 'boite' }, tip: '« Un comprimé » = a tablet. Paracetamol (acetaminophen, Tylenol at home) is sold only in pharmacies in France.' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I don't hear very well. Could you write it down for me?", pose: { sj: 'monnaie' }, tip: 'For a dose, always ask for it in writing: nobody minds.' },
      { who: 'pharmacien', fr: 'Bien sûr, je vous l\'écris sur la boîte : un comprimé, trois fois par jour.', en: "Of course, I'll write it on the box for you: one tablet, three times a day.", pose: { pharmacien: 'ecrit' } },
      { who: 'vous', fr: "Merci ! Et une crème pour le coup de soleil, s'il vous plaît.", en: 'Thank you! And a cream for the sunburn, please.', pose: { sj: 'choix' } },
      { who: 'pharmacien', fr: 'Voilà. Et mettez un chapeau !', en: 'Here you are. And wear a hat!', pose: { pharmacien: 'hello' }, tip: '« Mettez » = put on (« mettre »).' },
      { who: 'vous', fr: 'Et en cas d\'urgence, on appelle quel numéro ?', en: 'And in an emergency, which number do we call?' },
      { who: 'pharmacien', fr: "Le 15 pour le SAMU, ou le 112. Et le 114 par SMS, si on entend mal : c'est sur l'affiche.", en: "15 for an ambulance, or 112. And 114 by text, if you can't hear well: it's on the poster.", tip: 'Le 114 takes texts, chat and video calls for deaf and hard-of-hearing people, all over France. Worth saving in your phone.' },
      { who: 'vous', fr: 'Merci beaucoup, monsieur. Au revoir !', en: 'Thank you very much. Goodbye!' },
    ],

    cards: [
      { emoji: '🤕', en: 'I have a headache', fr: "J'ai mal à la tête.", hint: 'zhay MAL ah lah TET' },
      { emoji: '👫', en: 'My husband has a headache', fr: 'Mon mari a mal à la tête.', hint: 'mohn mah-REE ah MAL ah lah TET', tip: 'My wife: « ma femme ».' },
      { emoji: '💊', en: 'Do you have something for a headache?', fr: 'Vous avez quelque chose contre le mal de tête ?', hint: 'voo zah-VAY kel-kuh SHOHZ kohntr luh MAL duh TET', tip: '« Contre » = against: the French think of medicine "against" a problem.' },
      { emoji: '3️⃣', en: 'One tablet, three times a day', fr: 'Un comprimé, trois fois par jour.', hint: 'uhn kohm-pree-MAY, trwah FWAH par ZHOOR' },
      { emoji: '🌼', en: "I'm allergic to…", fr: 'Je suis allergique à…', hint: 'zhuh swee zah-lair-ZHEEK ah', tip: '« au pollen », « aux noix » (nuts), « à la pénicilline ».' },
      { emoji: '☀️', en: 'I got sunburnt', fr: "J'ai pris un coup de soleil.", hint: 'zhay pree uhn KOO duh soh-LAY' },
      { emoji: '➕', en: 'Where is the nearest pharmacy?', fr: 'Où est la pharmacie la plus proche ?', hint: 'oo ay lah far-mah-SEE lah plü PROSH' },
      { emoji: '🚑', en: 'Emergency: 15, 112, or 114 by text', fr: 'En cas d\'urgence : le 15, le 112, le 114 (SMS).', hint: 'ahn kah dür-ZHAHNS: luh KANZ, luh SAHN DOOZ, luh SAHN kah-TORZ', tip: '114 is for deaf and hard-of-hearing people: text, chat or video.',
        alts: [
          { t: 'En cas de panne : le 15, le 112, le 114 (SMS).', why: '« Une panne » = a breakdown (the car). An emergency is « une urgence ».' },
          { t: 'Pour réserver : le 15, le 112, le 114 (SMS).', why: '« Pour réserver » = to book. These are emergency numbers: « en cas d\'urgence ».' },
          { t: 'En cas d\'urgence : le 50, le 102, le 104 (SMS).', why: 'Listen to the numbers: fifteen is « quinze » (15), not « cinquante » (50).' },
        ] },
    ],

    quiz: [
      { type: 'listen', who: 'pharmacien', line: 'Un comprimé, trois fois par jour.', lineEn: 'One tablet, three times a day.',
        prompt: 'How should he take it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'One tablet, three times a day', why: '« Un comprimé » (one tablet), « trois fois » (three times), « par jour » (a day).' },
        { t: 'Three tablets, once a day', why: 'That would be « trois comprimés, une fois par jour ».' },
        { t: 'One tablet every three hours', why: 'That would be « toutes les trois heures ».' },
      ], answer: 'One tablet, three times a day' },
      { type: 'tap', prompt: "Touchez l'affiche.", en: 'Tap the right thing in the picture.', answer: 'affiche', why: "L'affiche: the emergency numbers, 15, 17, 18, 112 and 114." },
      { type: 'choice', prompt: '« J\'ai mal à la gorge. »', en: 'Where does it hurt?', options: [
        { t: 'The throat', why: '« La gorge » = the throat.' },
        { t: 'The stomach', why: 'The stomach is « le ventre »: « j\'ai mal au ventre ».' },
        { t: 'The back', why: 'The back is « le dos »: « j\'ai mal au dos ».' },
      ], answer: 'The throat' },
      { type: 'order', prompt: 'My husband has a headache.', en: 'Tap the words in order.', words: ['Mon', 'mari', 'a', 'mal', 'à', 'la', 'tête.'], why: '« Mon mari » + « a mal » (has pain) + « à la tête » (in the head).',
        hints: [
          { about: ['Mon', 'mari'], t: 'Who first: « mon mari », my husband.' },
          { about: ['a', 'mal'], t: 'French says "has pain": « il a mal ».' },
          { about: ['à', 'la', 'tête.'], t: 'Then where: « à la tête », at the head.' },
        ] },
      { type: 'listen', who: 'pharmacien', line: 'Le 15 pour le SAMU, ou le 112.', lineEn: '15 for an ambulance, or 112.',
        prompt: 'Which numbers does he give?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '15 or 112', why: '« Quinze » (15) and « cent douze » (112).' },
        { t: '50 or 102', why: 'Fifty is « cinquante », 102 « cent deux ».' },
        { t: '16 or 122', why: 'Sixteen is « seize », 122 « cent vingt-deux ».' },
      ], answer: '15 or 112' },
      { type: 'tap', prompt: 'Touchez la croix verte.', en: 'Tap the right thing in the picture.', answer: 'croix', why: 'La croix verte: the sign of every pharmacy in France.' },
      { type: 'choice', prompt: '« Le 114, c\'est pour… »', en: 'What is 114 for?', options: [
        { t: 'Deaf and hard-of-hearing people: text, chat or video', why: 'Yes: an emergency number you don\'t have to hear.' },
        { t: 'The fire brigade', why: 'The fire brigade, « les pompiers », is 18.' },
        { t: 'The police', why: 'The police is 17.' },
      ], answer: 'Deaf and hard-of-hearing people: text, chat or video' },
      { type: 'listen', who: 'pharmacien', reply: true, line: 'Vous êtes allergique à un médicament ?', lineEn: 'Are you allergic to any medicine?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: "Non, pas d'allergies.", why: 'No, no allergies: the answer to his question.' },
        { t: 'Depuis ce matin.', why: 'That answers « Depuis quand ? », since when.' },
        { t: 'Trois fois par jour.', why: 'That\'s the dose, HIS line.' },
      ], answer: "Non, pas d'allergies." },
      { type: 'order', prompt: 'I got sunburnt.', en: 'Tap the words in order.', words: ["J'ai", 'pris', 'un', 'coup', 'de', 'soleil.'], why: '« J\'ai pris » (I took, I got) + « un coup de soleil » (a sunburn).',
        hints: [
          { about: ["J'ai", 'pris'], t: 'The past: « j\'ai pris », I took / I got.' },
          { about: ['un', 'coup', 'de', 'soleil.'], t: '"A sunburn" is four words: « un coup de soleil ».' },
        ] },
      { type: 'choice', prompt: '« Depuis quand ? »', en: 'What is he asking?', options: [
        { t: 'Since when?', why: '« Depuis » = since, for (a time).' },
        { t: 'How often?', why: 'How often is « Combien de fois ? ».' },
        { t: 'Where does it hurt?', why: 'Where does it hurt is « Où avez-vous mal ? ».' },
      ], answer: 'Since when?' },
    ],

    sayIt: [
      { fr: "J'ai mal à la tête.", en: 'I have a headache.', hint: 'zhay MAL ah lah TET' },
      { fr: 'Vous avez quelque chose contre le mal de tête ?', en: 'Do you have something for a headache?', hint: 'voo zah-VAY kel-kuh SHOHZ kohntr luh MAL duh TET' },
      { fr: "Je suis allergique à la pénicilline.", en: "I'm allergic to penicillin.", hint: 'zhuh swee zah-lair-ZHEEK ah lah pay-nee-see-LEEN' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I don't hear very well. Could you write it down for me?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY muh lay-KREER' },
      { fr: 'Où est la pharmacie la plus proche ?', en: 'Where is the nearest pharmacy?', hint: 'oo ay lah far-mah-SEE lah plü PROSH' },
      { fr: "J'ai pris un coup de soleil.", en: 'I got sunburnt.', hint: 'zhay pree uhn KOO duh soh-LAY' },
    ],
  },

  {
    // v1.29: a champagne house's tasting room (section CC). FICTIONAL house: the visit is an unrevealed surprise
    // (REVEAL_SCHEDULE.md, week 10), so no name and no labels, and this lesson unlocks well after that reveal.
    // S & J in a dressier outfit. The sommelière « Camille » gives her first name, as hosts do.
    week: 8, unlock: '2027-02-19T07:00:00', scene: 'maison', music: 'accordion',
    titleFr: 'La maison de champagne', titleEn: 'A champagne tasting',
    dialogueView: { x: 130, y: 120, w: 870, h: 544 },
    // v1.132: Cliquot's cameo (no lines): she waits in the arched doorway on the right, beyond the tasting bar, so
    // further back and smaller. S & J are on her left. No « chien » line here, so she just settles and curls up.
    cliquot: { x: 962, ground: 497, size: 64, sj: 'left', from: 'right' },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: tableau, flutes, seau, casiers, lustre
      { id: 'sommeliere', fr: 'la sommelière', en: 'the sommelier', hint: 'lah soh-muh-LYAIR', tip: 'Camille: hosts at a tasting give their first name, and so can you. The man is « le sommelier ».', link: { fr: 'Merci, Camille !', en: 'Thank you, Camille!' } },
      { id: 'magnums', fr: 'les magnums', g: 'm', en: 'the big bottles (magnums)', hint: 'lay mag-NOM', tip: 'A magnum is two bottles in one (1.5 litres). Champagne is said to age best in magnums. Bigger ones have Bible names: jéroboam, mathusalem, nabuchodonosor!', link: { fr: 'Un magnum, c\'est deux bouteilles.', en: 'A magnum is two bottles.' } },
      { id: 'fenetres', fr: 'les fenêtres', g: 'f', en: 'the windows', hint: 'lay fuh-NETR', tip: 'Tall windows that open inwards like doors are « des portes-fenêtres » or « des fenêtres à la française ».' },
      { id: 'vignes', fr: 'les vignes', g: 'f', en: 'the vines', hint: 'lay VEEN-yuh', tip: 'In Champagne, three main grapes: chardonnay (white), pinot noir and meunier (both black).', link: { fr: 'Ce sont vos vignes ?', en: 'Are those your vines?' } },
      { id: 'comptoir', fr: 'le bar de dégustation', en: 'the tasting bar', hint: 'luh BAR duh day-güs-tah-SYOHN', tip: '« Une dégustation » = a tasting. « Déguster » = to taste slowly, to savour.', link: { fr: 'On peut faire une dégustation ?', en: 'Can we do a tasting?' } },
      { id: 'arche', fr: "l'arche", g: 'f', en: "the arch", hint: "LARSH", tip: "A vaulted cellar ceiling is « une voûte »." },
      { id: 'parquet', fr: "le parquet", en: "the wooden floor", hint: "luh par-KAY", tip: "This pattern is « le parquet à chevrons », herringbone. The floor in general is « le sol »." },
      { id: 'ceinture', fr: "la ceinture", en: "the belt", hint: "lah san-TÜR", tip: "Also the seat belt: « Attachez votre ceinture ! »." },
      { id: 'boucles', fr: "les boucles d'oreilles", g: 'f', en: "the earrings", hint: "lay BOOKL doh-RAY", tip: "« Une boucle » is a loop (or a curl of hair), « l'oreille » the ear." },
      { id: 'pochette', fr: "la pochette", en: "the clutch bag", hint: "lah poh-SHET", tip: "A little « poche » (pocket). Also a pocket square in a jacket." },
    ],

    // poses: sj arrivee | sante (clinking flutes) | coffret (J holds the gift box);
    // sommeliere hello | verse (pours) | coffret (holds out the gift box)
    dialogue: [
      { who: 'sommeliere', fr: 'Bienvenue ! Je m\'appelle Camille, je vais vous faire déguster nos champagnes.', en: "Welcome! My name is Camille, I'm going to let you taste our champagnes.", pose: { sj: 'arrivee', sommeliere: 'hello' }, tip: 'A host gives her first name: you can say « Merci, Camille ».' },
      { who: 'vous', fr: 'Merci ! Quelle belle maison ! Elle date de quand ?', en: 'Thank you! What a beautiful house! How old is it?', tip: '« Une maison de champagne » = a champagne house, the producer. « Elle date de quand ? » = when does it date from?' },
      { who: 'sommeliere', fr: 'De 1850. Cinq générations de la même famille !', en: 'From 1850. Five generations of the same family!', tip: '1850: « mille huit cent cinquante ».' },
      { who: 'sommeliere', fr: 'On commence par notre blanc de blancs : cent pour cent chardonnay.', en: 'We start with our blanc de blancs: one hundred percent chardonnay.', pose: { sommeliere: 'verse' }, tip: '« Blanc de blancs » = a white made only from white grapes. « Blanc de noirs » = a white made from black grapes!' },
      { who: 'vous', fr: 'Il est très frais… et très fin.', en: "It's very fresh… and very delicate.", tip: '« Il » because « le champagne » is masculine. « Fin » = fine, delicate.' },
      { who: 'sommeliere', fr: "Oui, les bulles sont fines. Vous préférez le brut ou l'extra-brut ?", en: 'Yes, the bubbles are fine. Do you prefer the brut or the extra-brut?' },
      { who: 'vous', fr: "Le brut, je crois. C'est moins sec ?", en: "The brut, I think. Is it less dry?", tip: '« Sec » = dry. Funny fact: a champagne labelled « sec » is actually sweeter than a brut!' },
      { who: 'sommeliere', fr: 'Exactement. Et voici notre rosé.', en: 'Exactly. And here is our rosé.' },
      { who: 'vous', fr: 'Santé ! Mmm, des notes de fraise !', en: 'Cheers! Mmm, notes of strawberry!', pose: { sj: 'sante' }, tip: 'Look each other in the eye as you clink, or so the French say: seven years of bad luck otherwise!' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez parler un peu plus fort ?", en: "Sorry, I don't hear very well. Could you speak a little louder?", tip: '« Plus fort » = louder (and stronger). « Plus lentement » = more slowly.' },
      { who: 'sommeliere', fr: "Bien sûr ! Je disais : c'est notre rosé, avec un peu de pinot noir.", en: "Of course! I was saying: it's our rosé, with a little pinot noir.", pose: { sommeliere: 'hello' }, tip: 'Most rosé champagne is made by adding a little red wine (pinot noir) to the white.' },
      { who: 'vous', fr: 'On prend deux bouteilles de rosé ! Vous livrez au Canada ?', en: "We'll take two bottles of rosé! Do you deliver to Canada?" },
      { who: 'sommeliere', fr: 'Oui, nous livrons au Canada. Ou vous les emportez dans ce coffret.', en: 'Yes, we deliver to Canada. Or you can take them with you in this gift box.', pose: { sommeliere: 'coffret' }, tip: 'Ask « Quels sont les frais de livraison ? » (what does delivery cost?). Canada adds duty and tax on arrival, and each province has its own limits for wine brought home.' },
      { who: 'vous', fr: 'Parfait, on le prend !', en: "Perfect, we'll take it!", pose: { sj: 'coffret' }, tip: '« On le prend » = we\'ll take it (« le » = the box).' },
    ],

    cards: [
      { emoji: '🏛️', en: 'How old is it? (When does it date from?)', fr: 'Elle date de quand ?', hint: 'el DAT duh KAHN' },
      { emoji: '🥂', en: 'A blanc de blancs (white grapes only)', fr: 'Un blanc de blancs', hint: 'uhn BLAHN duh BLAHN', tip: 'Chardonnay only.' },
      { emoji: '⚖️', en: 'Brut or extra-brut?', fr: 'Brut ou extra-brut ?', hint: 'BRÜT oo ex-trah-BRÜT', tip: 'Extra-brut is the drier one.' },
      { emoji: '🫧', en: 'The bubbles are fine', fr: 'Les bulles sont fines.', hint: 'lay BÜL sohn FEEN' },
      { emoji: '🍓', en: 'Notes of strawberry', fr: 'Des notes de fraise', hint: 'day NOT duh FREZ' },
      { emoji: '👂', en: 'Could you speak a little louder?', fr: 'Vous pouvez parler un peu plus fort ?', hint: 'voo poo-VAY par-LAY uhn PUH plü FOR' },
      { emoji: '📦', en: 'Do you deliver to Canada?', fr: 'Vous livrez au Canada ?', hint: 'voo lee-VRAY oh kah-nah-DAH',
        alts: [
          { t: 'Vous venez du Canada ?', why: 'Are you from Canada? « Livrer » = to deliver.' },
          { t: 'Vous livrez en Canada ?', why: 'Canada is « le Canada », so it\'s « au Canada » (but « en France »).' },
          { t: 'Vous vendez au Canada ?', why: '« Vendre » = to sell. To deliver is « livrer ».' },
        ] },
      { emoji: '💶', en: 'What does delivery cost?', fr: 'Quels sont les frais de livraison ?', hint: 'kel sohn lay FRAY duh lee-vray-ZOHN' },
    ],

    quiz: [
      { type: 'listen', who: 'sommeliere', line: 'Cent pour cent chardonnay.', lineEn: 'One hundred percent chardonnay.',
        prompt: 'How much chardonnay is in it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '100%', why: '« Cent pour cent » = 100 percent.' },
        { t: '50%', why: 'That would be « cinquante pour cent ».' },
        { t: '20%', why: 'That would be « vingt pour cent ».' },
      ], answer: '100%' },
      { type: 'tap', prompt: 'Touchez le tableau.', en: 'Tap the right thing in the picture.', answer: 'tableau', why: 'Le tableau: brut, extra-brut, blanc de blancs, rosé, millésime.' },
      { type: 'choice', prompt: '« Un blanc de blancs »', en: 'What is it?', options: [
        { t: 'A champagne made only from white grapes', why: 'White (wine) from whites (white grapes): chardonnay.' },
        { t: 'A champagne with no bubbles', why: 'Still wine is « un vin tranquille ».' },
        { t: 'A champagne mixed with white wine', why: 'No: « blancs » means the grapes.' },
      ], answer: 'A champagne made only from white grapes' },
      { type: 'order', prompt: 'Do you deliver to Canada?', en: 'Tap the words in order.', words: ['Vous', 'livrez', 'au', 'Canada ?'], why: '« Vous livrez » (you deliver) + « au Canada ». A rising voice makes it a question.',
        hints: [
          { about: ['Vous', 'livrez'], t: '« Livrer » = to deliver: « vous livrez ».' },
          { about: ['au', 'Canada ?'], t: 'Masculine countries take « au »: « au Canada ». Feminine ones take « en »: « en France ».' },
        ] },
      { type: 'listen', who: 'sommeliere', line: 'Elle date de 1850.', lineEn: 'It dates from 1850.',
        prompt: 'How old is the house?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'From 1850', why: '« Mille huit cent cinquante ».' },
        { t: 'From 1815', why: 'That would be « mille huit cent quinze ».' },
        { t: 'From 1950', why: 'That would be « mille neuf cent cinquante ».' },
      ], answer: 'From 1850' },
      { type: 'tap', prompt: 'Touchez les magnums.', en: 'Tap the right thing in the picture.', answer: 'magnums', why: 'Les magnums: two bottles in one.' },
      { type: 'choice', prompt: '« Extra-brut »', en: 'Compared with brut, it is…', options: [
        { t: 'Drier', why: 'Extra-brut has even less sugar than brut.' },
        { t: 'Sweeter', why: 'The sweeter ones are « demi-sec » and « doux ».' },
        { t: 'Stronger in alcohol', why: 'No: it\'s about sugar, not alcohol.' },
      ], answer: 'Drier' },
      { type: 'listen', who: 'sommeliere', reply: true, line: "Vous préférez le brut ou l'extra-brut ?", lineEn: 'Do you prefer the brut or the extra-brut?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Le brut, je crois.', why: 'The brut, I think: you chose one of the two.' },
        { t: 'Le brut, c\'est combien ?', why: 'How much is the brut? She asked which you prefer, not the price.' },
        { t: 'Le rosé, je crois.', why: 'She offered brut or extra-brut: the rosé comes later.' },
      ], answer: 'Le brut, je crois.' },
      { type: 'order', prompt: 'Could you speak a little louder?', en: 'Tap the words in order.', words: ['Vous', 'pouvez', 'parler', 'un', 'peu', 'plus', 'fort ?'], why: '« Vous pouvez » (can you) + « parler » (speak) + « un peu plus fort » (a little louder).',
        hints: [
          { about: ['Vous', 'pouvez', 'parler'], t: '« Pouvoir » + an infinitive: « vous pouvez parler », can you speak.' },
          { about: ['un', 'peu', 'plus', 'fort ?'], t: '"A little louder": « un peu » (a little) + « plus fort » (louder).' },
        ] },
      { type: 'choice', prompt: '« Nous livrons au Canada. »', en: 'What does she say?', options: [
        { t: 'They deliver to Canada', why: '« Livrer » = to deliver.' },
        { t: 'They have books about Canada', why: 'A book is « un livre », but « livrer » is to deliver.' },
        { t: 'They sell a lot in Canada', why: 'To sell is « vendre ».' },
      ], answer: 'They deliver to Canada' },
    ],

    sayIt: [
      { fr: 'Quelle belle maison ! Elle date de quand ?', en: 'What a beautiful house! How old is it?', hint: 'kel BEL meh-ZOHN! el DAT duh KAHN' },
      { fr: "Le brut, je crois. C'est moins sec ?", en: 'The brut, I think. Is it less dry?', hint: 'luh BRÜT, zhuh KRWAH. say mwan SEK' },
      { fr: 'Santé ! Des notes de fraise !', en: 'Cheers! Notes of strawberry!', hint: 'sahn-TAY! day NOT duh FREZ' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez parler un peu plus fort ?", en: "Sorry, I don't hear very well. Could you speak a little louder?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY par-LAY uhn PUH plü FOR' },
      { fr: 'Vous livrez au Canada ?', en: 'Do you deliver to Canada?', hint: 'voo lee-VRAY oh kah-nah-DAH' },
      { fr: 'Parfait, on le prend !', en: "Perfect, we'll take it!", hint: 'par-FAY, ohn luh PRAHN' },
    ],
  },

  {
    // v1.110: the village café-bar (CURRICULUM_CHECK.md § 3, sketch v2, fact-checked 8 Dec), new art (section ZZ-A).
    // Same morning outfit as the bakery. The barman is « Monsieur »: café staff don't give their name. The user likes
    // lattes and flat whites, so the lesson is about getting THEIR drinks in an old-style café.
    // The bill matches the slate (counter prices): grand crème 3,40 + crème 2,60 + 2 croissants 3,40 = 9,40 €.
    week: 15, unlock: '2027-04-09T07:00:00', scene: 'cafe', music: 'accordion',
    titleFr: 'Au café', titleEn: 'At the café',
    dialogueView: { x: 130, y: 81, w: 870, h: 544 },
    // v1.137: Cliquot on the tiles in front of the counter, under the barman's eye (he spots her collar); S & J on her left
    cliquot: { x: 567, ground: 610, size: 110, sj: 'left', from: 'left' },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: comptoir, ardoise, terrasse
      { id: 'barman', fr: 'le barman', en: 'the barman', hint: 'luh bar-MAN', tip: 'Café staff don\'t give their name: you call him « Monsieur ». The old word for him is « le garçon », but never call out « Garçon ! »: it sounds rude today.', link: { fr: "S'il vous plaît, monsieur !", en: 'Excuse me, sir!' } },
      { id: 'machine', fr: 'la machine à café', en: 'the coffee machine', hint: 'lah mah-SHEEN ah kah-FAY', tip: 'It hisses loudly when it steams the milk: a hard moment to catch what the barman says.', link: { fr: 'Pardon ? Je n\'entends pas très bien, avec la machine…', en: "Sorry? I can't hear very well, with the machine…" } },
      { id: 'tasse', fr: 'la tasse', en: 'the cup', hint: 'lah TASS', tip: '« Un café » is always a small espresso in a little cup. A big milky one is « un grand crème » (≈ a latte).', link: { fr: "Un grand crème, s'il vous plaît.", en: 'A big milky coffee, please.' } },
      { id: 'sucre', fr: 'le sucre', en: 'the sugar', hint: 'luh SÜKR', tip: 'Sugar cubes: « des morceaux de sucre ». A coffee often comes with two wrapped ones on the saucer.', link: { fr: 'Sans sucre, merci.', en: 'No sugar, thanks.' } },
      { id: 'croissant', fr: 'le croissant', en: 'the croissant', hint: 'luh krwah-SAHN', tip: 'Many cafés keep a few under a glass dome. Dipping it in your coffee is very French: « tremper son croissant ».', link: { fr: "Et deux croissants, s'il vous plaît.", en: 'And two croissants, please.' } },
      { id: 'journal', fr: 'le journal', en: 'the newspaper', hint: 'luh zhoor-NAL', tip: 'Village cafés keep the local paper for customers. Plural: « les journaux ».', link: { fr: 'Je peux prendre le journal ?', en: 'May I take the newspaper?' } },
      { id: 'ventilateur', fr: "le ventilateur", en: "the ceiling fan", hint: "luh vahn-tee-lah-TUR", tip: "From « le vent », the wind. A ceiling fan is « un ventilateur de plafond »." },
      { id: 'portemanteau', fr: "le portemanteau", en: "the coat stand", hint: "luh port-mahn-TOH", tip: "« Porter » (to carry) + « manteau » (coat). The same word came into English: a portmanteau word carries two words in one." },
      { id: 'carrelage', fr: "le carrelage", en: "the tiled floor", hint: "luh kah-ruh-LAZH", tip: "One tile: « un carreau »." },
    ],

    // poses: sj commande (S orders, two fingers up) | ecoute (J's hand behind his ear) | cremes (coffee and croissant);
    // barman hello | machine (steaming milk) | cremes (sets down the coffees)
    dialogue: [
      { who: 'barman', fr: "Bonjour, messieurs-dames ! Qu'est-ce que je vous sers ?", en: 'Good morning, folks! What can I get you?', pose: { sj: 'commande', barman: 'hello' }, tip: '« Messieurs-dames » is the café\'s friendly hello to a couple or a group.' },
      { who: 'vous', fr: "Bonjour, monsieur ! Un grand crème, s'il vous plaît.", en: 'Good morning! A big milky coffee, please.', tip: '« Un grand crème » is the nearest thing to a latte. Careful: « un café » on its own is a small espresso.' },
      { who: 'vous', fr: 'Et… vous faites des flat whites ?', en: 'And… do you make flat whites?' },
      { who: 'barman', fr: "Ah non, ici c'est un café à l'ancienne ! Je vous fais un crème, avec un peu moins de lait ?", en: "Ah no, this is an old-style café! I'll make you a small milky coffee, with a bit less milk?", tip: 'Flat whites are in the new « coffee shops » (they often use the English name). In a traditional café, « un crème » (the small one) is the closest.' },
      { who: 'vous', fr: 'Parfait ! Un grand crème et un crème, alors.', en: 'Perfect! One big milky coffee and one small one, then.' },
      { who: 'barman', fr: 'Au comptoir ou en terrasse ?', en: 'At the counter or on the terrace?', pose: { barman: 'machine' }, tip: 'The machine hisses as he steams the milk: hard to hear!' },
      { who: 'vous', fr: "Pardon ? Je n'entends pas très bien, avec la machine…", en: "Sorry? I can't hear very well, with the machine…", pose: { sj: 'ecoute' }, tip: 'Saying why you can\'t hear makes people repeat it louder, kindly.' },
      { who: 'barman', fr: 'Au comptoir… ou en ter-rasse ?', en: 'At the counter… or on the ter-race?', tip: 'He says it again, louder and slower. The price board shows both prices: the counter is cheaper.' },
      { who: 'vous', fr: "Au comptoir ! Et deux croissants, s'il vous plaît.", en: 'At the counter! And two croissants, please.', pose: { sj: 'commande' } },
      { who: 'barman', fr: 'Et voilà ! Un grand crème, un crème et deux croissants.', en: 'There you go! One big milky coffee, one small one and two croissants.', pose: { barman: 'cremes' } },
      { who: 'vous', fr: 'Merci ! Je vous dois combien ?', en: 'Thank you! How much do I owe you?', pose: { sj: 'cremes' }, tip: '« Je vous dois combien ? » = how much do I owe you? At the counter you pay as you go.' },
      { who: 'barman', fr: 'Neuf euros quarante.', en: 'Nine euros forty.', tip: 'Check the board: 3,40 + 2,60 + 2 × 1,70 = 9,40 €.' },
      { who: 'vous', fr: 'Voilà dix euros. Gardez la monnaie !', en: "Here's ten euros. Keep the change!", tip: 'Service is always included in France. Leaving the small coins is a kind gesture, never required.' },
      { who: 'barman', fr: "Merci, c'est gentil ! Bonne journée !", en: "Thank you, that's kind! Have a good day!" },
      // v1.137: Cliquot (DESIGN.md arc): the breakthrough. Julien asked around the village (11); the barman knows her
      // collar. Her NAME is NOT said here (the user, 15 Dec): Monique and Bernard say it themselves in 18.
      { who: 'vous', fr: 'Une question, monsieur… Cette petite chienne nous suit depuis une semaine. Vous la connaissez ?', en: "One question… This little dog has been following us for a week. Do you know her?", pose: { cliquot: 'stranger' }, tip: '« Depuis une semaine » = for a week (and still going): French uses the present tense, « elle nous suit depuis… », where English says "has been following". « Vous la connaissez ? » = do you know her? (Lesson 4\'s « connaître », with « la » for her.)' },
      { who: 'barman', fr: "Mais oui ! Le collier rose… C'est le chien de Monique et Bernard ! Ils rentrent samedi !", en: "Why yes! The pink collar… It's Monique and Bernard's dog! They're back on Saturday!", pose: { cliquot: 'sj', barman: 'hello' }, tip: '« Le chien de Monique » = Monique\'s dog: French has no \'s, so it\'s "the dog OF Monique". « Rentrer » = to come back home.' },
      { who: 'vous', fr: 'Enfin ! Merci, monsieur !', en: 'At last! Thank you!', pose: { sj: 'cremes' }, tip: '« Enfin ! » = at last! Said with a sigh of relief.' },
    ],

    cards: [
      { emoji: '☕', en: 'A big milky coffee, please (≈ a latte)', fr: "Un grand crème, s'il vous plaît.", hint: 'uhn grahn KREM, seel voo PLAY', tip: 'A « latte » is a trap: « un lait » is just a glass of milk.' },
      { emoji: '🪑', en: 'At the counter or on the terrace?', fr: 'Au comptoir ou en terrasse ?', hint: 'oh kohn-TWAHR oo ahn teh-RASS' },
      { emoji: '🥛', en: 'Do you make flat whites?', fr: 'Vous faites des flat whites ?', hint: 'voo FET day flat WHITES', tip: 'Yes in the new coffee shops; in an old café, ask for « un crème ».',
        alts: [
          { t: 'Vous aimez les flat whites ?', why: 'Do you LIKE flat whites? « Faire » = to make: « vous faites ».' },
          { t: 'Vous voulez des flat whites ?', why: 'Do you want some flat whites? That\'s what the waiter asks you.' },
          { t: 'Vous êtes des flat whites ?', why: '« Vous êtes » = you are. To make is « vous faites ».' },
        ] },
      { emoji: '🤏', en: 'A bit less milk', fr: 'Un peu moins de lait.', hint: 'uhn PUH mwan duh LAY' },
      { emoji: '🌙', en: 'Decaf, please', fr: "Un déca, s'il vous plaît.", hint: 'uhn day-KAH, seel voo PLAY', tip: 'Short for « décaféiné ». A small espresso with a dash of milk is « une noisette » (named for its hazelnut colour).' },
      { emoji: '💶', en: 'How much do I owe you?', fr: 'Je vous dois combien ?', hint: 'zhuh voo DWAH kohm-BYAN' },
      { emoji: '🪙', en: 'Keep the change', fr: 'Gardez la monnaie.', hint: 'gar-DAY lah moh-NAY' },
      { emoji: '👂', en: "Sorry, I can't hear very well, with the machine", fr: "Pardon, je n'entends pas très bien, avec la machine.", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN, ah-VEK lah mah-SHEEN' },
      { emoji: '🐩', en: 'She has been following us for a week', fr: 'Elle nous suit depuis une semaine.', hint: 'el noo SWEE duh-PWEE ün suh-MEN', tip: 'And the news at last: « C\'est le chien de Monique et Bernard ! »' },
    ],

    quiz: [
      { type: 'listen', who: 'barman', reply: true, line: 'Au comptoir ou en terrasse ?', lineEn: 'At the counter or on the terrace?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Au comptoir !', why: 'At the counter: the cheaper choice, standing at the bar.' },
        { t: 'Un grand crème !', why: 'You ordered that already: now he wants to know WHERE you\'ll have it.' },
        { t: 'Gardez la monnaie !', why: 'That\'s for when you pay.' },
      ], answer: 'Au comptoir !' },
      { type: 'choice', prompt: '« Un café, s\'il vous plaît. » What arrives?', en: 'In a French café…', options: [
        { t: 'A small espresso', why: '« Un café » always means an espresso in France.' },
        { t: 'A big mug of filter coffee', why: 'That would be « un café allongé » at best, or « un café filtre » where they have one.' },
        { t: 'A milky latte', why: 'For that, ask for « un grand crème ».' },
      ], answer: 'A small espresso' },
      { type: 'listen', who: 'barman', line: 'Neuf euros quarante.', lineEn: 'Nine euros forty.',
        prompt: 'How much is it?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '€9.40', why: '« Neuf euros quarante »: nine euros (and) forty.' },
        { t: '€10.40', why: 'Ten is « dix ».' },
        { t: '€9.14', why: 'Fourteen is « quatorze »; forty is « quarante ».' },
      ], answer: '€9.40' },
      { type: 'tap', prompt: "Touchez l'ardoise.", en: 'Tap the right thing in the picture.', answer: 'ardoise', why: "L'ardoise: the counter price and the terrace price, side by side." },
      { type: 'choice', prompt: '« Un lait, s\'il vous plaît. » What arrives?', en: 'Trying to order a latte…', options: [
        { t: 'A glass of milk', why: '« Le lait » is milk. « Latte » is Italian for milk too!' },
        { t: 'A latte', why: 'Some places will guess, but most bring milk. Ask for « un grand crème ».' },
        { t: 'A small espresso', why: 'That\'s « un café ».' },
      ], answer: 'A glass of milk' },
      { type: 'order', prompt: 'A big milky coffee, please.', en: 'Tap the words in order.', words: ['Un', 'grand', 'crème,', "s'il", 'vous', 'plaît.'], why: '« Un grand crème » + « s\'il vous plaît ».',
        hints: [
          { about: ['Un', 'grand', 'crème,'], t: '« Grand » comes BEFORE « crème »: un GRAND crème.' },
          { about: ["s'il", 'vous', 'plaît.'], t: 'Please: « s\'il vous plaît » (if it pleases you).' },
        ] },
      { type: 'listen', who: 'barman', line: "Ah non, ici c'est un café à l'ancienne !", lineEn: "Ah no, this is an old-style café!",
        prompt: 'Why no flat white?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "It's an old-fashioned café", why: '« À l\'ancienne » = the old way, traditional.' },
        { t: "The machine is broken", why: 'That would be « La machine est en panne ».' },
        { t: "They've run out of milk", why: 'That would be « Il n\'y a plus de lait ».' },
      ], answer: "It's an old-fashioned café" },
      { type: 'tap', prompt: 'Touchez la machine à café.', en: 'Tap the right thing in the picture.', answer: 'machine', why: 'La machine à café: loud when it steams the milk!' },
      { type: 'choice', prompt: 'Where is a coffee cheapest?', en: 'Look at the board…', options: [
        { t: 'Au comptoir', why: 'Standing at the counter: always the lowest price.' },
        { t: 'En terrasse', why: 'The terrace costs more, but you can sit as long as you like.' },
        { t: 'It\'s the same everywhere', why: 'No: cafés must show both prices, and the counter is cheaper.' },
      ], answer: 'Au comptoir' },
      { type: 'order', prompt: 'How much do I owe you?', en: 'Tap the words in order.', words: ['Je', 'vous', 'dois', 'combien', '?'], why: '« Je vous dois » (I owe you) + « combien ? » (how much?).',
        hints: [
          { about: ['Je', 'vous', 'dois'], t: '« Vous » (to you) goes before the verb: je VOUS dois.' },
          { about: ['combien', '?'], t: 'The question word can come at the end in everyday French.' },
        ] },
    ],

    sayIt: [
      { fr: "Bonjour, monsieur ! Un grand crème, s'il vous plaît.", en: 'Good morning! A big milky coffee, please.', hint: 'bohn-ZHOOR, muh-SYUH! uhn grahn KREM, seel voo PLAY' },
      { fr: 'Vous faites des flat whites ?', en: 'Do you make flat whites?', hint: 'voo FET day flat WHITES' },
      { fr: "Pardon ? Je n'entends pas très bien, avec la machine…", en: "Sorry? I can't hear very well, with the machine…", hint: 'par-DOHN? zhuh nahn-TAHN pah tray BYAN, ah-VEK lah mah-SHEEN' },
      { fr: "Au comptoir ! Et deux croissants, s'il vous plaît.", en: 'At the counter! And two croissants, please.', hint: 'oh kohn-TWAHR! ay duh krwah-SAHN, seel voo PLAY' },
      { fr: 'Je vous dois combien ?', en: 'How much do I owe you?', hint: 'zhuh voo DWAH kohm-BYAN' },
      { fr: 'Gardez la monnaie !', en: 'Keep the change!', hint: 'gar-DAY lah moh-NAY' },
    ],
  },

  {
    // v1.141 (the user, 15 Dec: "the spa lesson is likely worthwhile so lets build that"): the hotel spa's welcome desk,
    // the indoor pool and the vines behind (CURRICULUM_CHECK.md § 3 "Sketch: Lesson 17", art ART_PROMPTS_v2 § SP).
    // Unlocks with week 17's secret, "Monday 21 June: the spa and pools". SECRECY: no treatment / massage talk here
    // (a spa treatment is week 22's secret). The hostess is « Luana » (the user's pick; Camille is Lesson 8's
    // sommelière). Peignoirs and chaussons are Lesson 16's find-it words, so here they come back in the dialogue only.
    // Cliquot comes too (the user: "the hotel already said dogs are welcome"): Lesson 16 says they give her back
    // « demain », so the spa day is her last with them.
    week: 17, unlock: '2027-04-23T07:00:00', scene: 'spa', music: 'accordion',
    titleFr: 'Au spa', titleEn: 'Pools, robes and relaxing',
    dialogueView: { x: 120, y: 75, w: 880, h: 550 },
    cliquot: { x: 600, ground: 606, size: 100, sj: 'left', from: 'left' },

    objects: [
      { id: 'hotesse', fr: "l'hôtesse", g: 'f', en: 'the hostess (at the spa desk)', hint: 'loh-TESS', tip: 'Luana: hotel staff give their first name, so « Merci, Luana ! » is just right. A man would be « l\'hôte d\'accueil ». The h is silent.', link: { fr: 'Merci, Luana !', en: 'Thank you, Luana!' } },
      { id: 'accueil', fr: "l'accueil", g: 'm', en: 'the welcome desk (reception)', hint: 'lah-KUH-y', tip: 'Signs everywhere say « Accueil »: the welcome desk, in a spa, a museum or a town hall. « Accueillir » = to welcome.', link: { fr: "Où est l'accueil du spa ?", en: "Where is the spa's welcome desk?" } },
      { id: 'piscine', fr: 'la piscine', en: 'the swimming pool', hint: 'lah pee-SEEN', tip: 'An indoor pool is « une piscine intérieure ». In French public pools a swimming cap (« un bonnet de bain ») is usually required, and men need tight trunks, not board shorts: hotel spas are more relaxed.', link: { fr: 'On peut aller à la piscine ?', en: 'May we go to the pool?' } },
      { id: 'transats', fr: 'les transats', g: 'm', en: 'the loungers (sunbeds)', hint: 'lay trahn-ZAT', tip: 'Short for « transatlantique »: the deckchairs of the great ocean liners. One lounger: « un transat ».', link: { fr: 'On se met sur les transats ?', en: 'Shall we lie on the loungers?' } },
      { id: 'tisane', fr: 'la tisane', en: 'the herbal tea', hint: 'lah tee-ZAHN', tip: 'Verbena (« verveine »), camomile (« camomille ») or lime blossom (« tilleul »). Real tea is « le thé ».', link: { fr: "Une tisane, s'il vous plaît.", en: 'A herbal tea, please.' } },
      { id: 'sauna', fr: 'le sauna', en: 'the sauna', hint: 'luh soh-NAH', tip: 'Said the French way: soh-NAH. Dry heat; the steam room next door is the hammam.', link: { fr: "Le sauna est ouvert jusqu'à quelle heure ?", en: 'Until what time is the sauna open?' } },
      { id: 'hammam', fr: 'le hammam', en: 'the steam room (hammam)', hint: 'luh ah-MAM', tip: 'The h is silent, and there\'s no « l\' »: « le hammam ». A steam bath from North Africa and the Middle East, very popular in France.', link: { fr: 'Le hammam est très chaud !', en: 'The steam room is very hot!' } },
      { id: 'vestiaires', fr: 'les vestiaires', g: 'm', en: 'the changing rooms', hint: 'lay vess-TYAIR', tip: 'From « la veste », jacket: once the room for coats. A locker is « un casier ».', link: { fr: 'Les vestiaires sont à gauche.', en: 'The changing rooms are on the left.' } },
      { id: 'orchidee', fr: "l'orchidée", g: 'f', en: 'the orchid', hint: 'lor-kee-DAY', tip: 'The « ch » sounds like k here, as in « chœur » (choir). Feminine, like most flowers ending in -ée.', link: { fr: 'Quelle jolie orchidée !', en: 'What a pretty orchid!' } },
      { id: 'galets', fr: 'les galets', g: 'm', en: 'the pebbles', hint: 'lay gah-LAY', tip: 'Smooth stones from a river or a beach. Normandy\'s beaches at Étretat are all galets, no sand!' },
    ],

    // poses: sj arrivee | peignoirs (holding robes + slippers) | detente (in robes, with a tisane);
    // hotesse hello | peignoirs (holds out robes + slippers) | point (shows the way, to the left)
    dialogue: [
      { who: 'hotesse', fr: 'Bonjour et bienvenue au spa ! Je m\'appelle Luana.', en: 'Hello and welcome to the spa! My name is Luana.', pose: { sj: 'arrivee', hotesse: 'hello' }, tip: 'Hotel staff give their first name: you can say « Merci, Luana ».' },
      { who: 'vous', fr: 'Bonjour ! On peut aller à la piscine ?', en: 'Hello! May we go to the pool?', tip: '« On peut… ? » = may we…? / can we…? The easiest way to ask permission: « On peut » + any verb.' },
      { who: 'hotesse', fr: 'Bien sûr ! Voici vos peignoirs et vos chaussons.', en: 'Of course! Here are your bathrobes and slippers.', pose: { hotesse: 'peignoirs' }, tip: 'Remember them from the hotel room? « Les peignoirs » and « les chaussons ».' },
      { who: 'vous', fr: 'Merci ! Ils sont si doux !', en: 'Thank you! They\'re so soft!', pose: { sj: 'peignoirs', hotesse: 'hello' }, tip: '« Ils » because « les peignoirs » is masculine. « Si doux » = so soft.' },
      { who: 'hotesse', fr: 'Les vestiaires sont à gauche.', en: 'The changing rooms are on the left.', pose: { hotesse: 'point' }, tip: '« À gauche » = on the left, « à droite » = on the right, « tout droit » = straight on.' },
      { who: 'vous', fr: 'Il faut un bonnet de bain ?', en: 'Do we need a swimming cap?', pose: { hotesse: 'hello' }, tip: '« Il faut… ? » = is … needed? / do we need…? Very handy: « Il faut réserver ? » (do we need to book?).' },
      { who: 'hotesse', fr: 'Pas ici. Mais dans les piscines publiques, oui !', en: 'Not here. But in public pools, yes!', tip: 'True: most French public pools want a cap, and men need tight trunks (no board shorts).' },
      { who: 'vous', fr: "Le sauna est ouvert jusqu'à quelle heure ?", en: 'Until what time is the sauna open?', tip: '« Jusqu\'à » = until. « Jusqu\'à quelle heure ? » works for anything: the bar, the shop, the museum.' },
      { who: 'hotesse', fr: 'Jusqu\'à vingt heures. Le hammam aussi.', en: 'Until eight in the evening. The steam room too.', tip: 'The 24-hour clock again: « vingt heures » = 8 pm.' },
      { who: 'hotesse', fr: 'Oh, et la petite chienne est la bienvenue !', en: 'Oh, and the little dog is welcome too!', pose: { cliquot: 'stranger' }, tip: '« Être le / la bienvenu(e) » = to be welcome. Many French hotels welcome dogs: ask « Les chiens sont acceptés ? ».' },
      { who: 'vous', fr: 'Merci ! Elle aussi a besoin de se détendre !', en: 'Thank you! She needs to relax too!', pose: { cliquot: 'sj' }, tip: '« Avoir besoin de » = to need. « Se détendre » = to relax (to un-tense yourself).' },
      { who: 'vous', fr: 'On peut avoir une tisane au bord de la piscine ?', en: 'May we have a herbal tea by the pool?', pose: { sj: 'detente' }, tip: '« Au bord de » = at the edge of: « au bord de la mer » is at the seaside.' },
      { who: 'hotesse', fr: 'Avec plaisir ! Détendez-vous bien !', en: 'With pleasure! Have a lovely relax!', tip: '« Détendez-vous » = relax (to you, polite). « Bien » makes it warm: enjoy it properly.' },
      { who: 'vous', fr: 'Merci, Luana ! On va se détendre !', en: "Thanks, Luana! We're going to relax!", tip: '« On va » + a verb = we\'re going to… The easiest future in French.' },
    ],

    cards: [
      { emoji: '🏊', en: 'May we go to the pool?', fr: 'On peut aller à la piscine ?', hint: 'ohn PUH ah-LAY ah lah pee-SEEN',
        alts: [
          { t: 'On peut aller au piscine ?', why: '« La piscine » is feminine: « à la piscine ».' },
          { t: 'On va à la piscine ?', why: 'That\'s "Shall we go to the pool?" (between the two of you), not asking permission.' },
        ] },
      { emoji: '🩱', en: 'Do we need a swimming cap?', fr: 'Il faut un bonnet de bain ?', hint: 'eel FOH uhn boh-NAY duh BAN' },
      { emoji: '🕗', en: 'Until what time is it open?', fr: "C'est ouvert jusqu'à quelle heure ?", hint: 'say too-VAIR zhüs-KAH kel UR' },
      { emoji: '⬅️', en: 'The changing rooms are on the left', fr: 'Les vestiaires sont à gauche.', hint: 'lay vess-TYAIR sohn ah GOHSH' },
      { emoji: '🐩', en: 'Are dogs allowed?', fr: 'Les chiens sont acceptés ?', hint: 'lay SHYAN sohn ak-sep-TAY', tip: 'Ask it at hotels, restaurants and shops. On doors: « Chiens acceptés » or « Interdit aux chiens ».' },
      { emoji: '🍵', en: 'A herbal tea, please', fr: "Une tisane, s'il vous plaît.", hint: 'ün tee-ZAHN, seel voo PLAY' },
      { emoji: '🌊', en: 'By the pool', fr: 'Au bord de la piscine', hint: 'oh BOR duh lah pee-SEEN' },
      { emoji: '🧖', en: "We're going to relax!", fr: 'On va se détendre !', hint: 'ohn VAH suh day-TAHNDR' },
    ],

    quiz: [
      { type: 'listen', who: 'hotesse', line: "Jusqu'à vingt heures.", lineEn: 'Until eight in the evening.',
        prompt: 'Until what time is the sauna open?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '8 pm', why: '« Vingt heures » = 20:00, 8 pm.' },
        { t: '10 pm', why: 'That would be « vingt-deux heures ».' },
        { t: '2 pm', why: 'That would be « quatorze heures ».' },
      ], answer: '8 pm' },
      { type: 'tap', prompt: 'Touchez la piscine.', en: 'Tap the right thing in the picture.', answer: 'piscine', why: 'La piscine: through the big glass arch.' },
      { type: 'choice', prompt: '« Un bonnet de bain »', en: 'What is it?', options: [
        { t: 'A swimming cap', why: '« Un bonnet » is a soft hat; « le bain » the bath, the swim.' },
        { t: 'A bath towel', why: 'That is « une serviette de bain ».' },
        { t: 'A bathrobe', why: 'That is « un peignoir ».' },
      ], answer: 'A swimming cap' },
      { type: 'order', prompt: 'May we go to the pool?', en: 'Tap the words in order.', words: ['On', 'peut', 'aller', 'à', 'la', 'piscine ?'], why: '« On peut » (may we) + « aller » (go) + « à la piscine » (to the pool).',
        hints: [
          { about: ['On', 'peut', 'aller'], t: '« On peut » + a verb in the infinitive: « on peut aller ».' },
          { about: ['à', 'la', 'piscine ?'], t: '« La piscine » is feminine: « à la piscine ».' },
        ] },
      { type: 'listen', who: 'hotesse', line: 'Les vestiaires sont à gauche.', lineEn: 'The changing rooms are on the left.',
        prompt: 'Where are the changing rooms?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'On the left', why: '« À gauche » = on the left.' },
        { t: 'On the right', why: 'That would be « à droite ».' },
        { t: 'Straight ahead', why: 'That would be « tout droit ».' },
      ], answer: 'On the left' },
      { type: 'tap', prompt: 'Touchez le hammam.', en: 'Tap the right thing in the picture.', answer: 'hammam', why: 'Le hammam: the tiled doorway with the steam, beside the sauna.' },
      { type: 'listen', who: 'hotesse', reply: true, line: 'Bonjour et bienvenue au spa ! Je peux vous aider ?', lineEn: 'Hello and welcome to the spa! Can I help you?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Bonjour ! On peut aller à la piscine ?', why: 'Hello first, then your question: may we go to the pool?' },
        { t: 'Bonne nuit ! On peut aller à la piscine ?', why: '« Bonne nuit » is for bedtime, not a greeting.' },
        { t: 'Bonjour ! On va à la piscine.', why: 'That tells her where you\'re going instead of asking.' },
      ], answer: 'Bonjour ! On peut aller à la piscine ?' },
      { type: 'order', prompt: 'Do we need a swimming cap?', en: 'Tap the words in order.', words: ['Il', 'faut', 'un', 'bonnet', 'de', 'bain ?'], why: '« Il faut » (is … needed) + « un bonnet de bain » (a swimming cap).',
        hints: [
          { about: ['Il', 'faut'], t: '« Il faut » = it is necessary / do we need. It never changes: always « il ».' },
          { about: ['un', 'bonnet', 'de', 'bain ?'], t: '"Swimming cap" = « un bonnet de bain », a cap of (the) bath.' },
        ] },
      { type: 'choice', prompt: '« Détendez-vous bien ! »', en: 'What does Luana mean?', options: [
        { t: 'Have a lovely relax!', why: '« Se détendre » = to relax.' },
        { t: 'Take your time!', why: 'That would be « Prenez votre temps ! ».' },
        { t: 'Behave yourselves!', why: 'That is « Tenez-vous bien ! »: it sounds a little like it.' },
      ], answer: 'Have a lovely relax!' },
      { type: 'tap', prompt: 'Touchez la tisane.', en: 'Tap the right thing in the picture.', answer: 'tisane', why: 'La tisane: the glass teapot on the little table by the loungers.' },
    ],

    sayIt: [
      { fr: 'Bonjour ! On peut aller à la piscine ?', en: 'Hello! May we go to the pool?', hint: 'bohn-ZHOOR! ohn PUH ah-LAY ah lah pee-SEEN' },
      { fr: 'Il faut un bonnet de bain ?', en: 'Do we need a swimming cap?', hint: 'eel FOH uhn boh-NAY duh BAN' },
      { fr: "Le sauna est ouvert jusqu'à quelle heure ?", en: 'Until what time is the sauna open?', hint: 'luh soh-NAH ay too-VAIR zhüs-KAH kel UR' },
      { fr: 'Les chiens sont acceptés ?', en: 'Are dogs allowed?', hint: 'lay SHYAN sohn ak-sep-TAY' },
      { fr: 'On peut avoir une tisane au bord de la piscine ?', en: 'May we have a herbal tea by the pool?', hint: 'ohn PUH ah-VWAHR ün tee-ZAHN oh BOR duh lah pee-SEEN' },
      { fr: 'Merci, Luana ! On va se détendre !', en: "Thanks, Luana! We're going to relax!", hint: 'mair-SEE, lwah-NAH! ohn VAH suh day-TAHNDR' },
    ],
  },

  {
    // v1.110: small talk on Lesson 0's terrace at sunset (CURRICULUM_CHECK.md § 3). S & J in the evening outfit at their
    // table; « Monique et Bernard », a retired couple from Reims, at the next table with their dog (section ZZ-B).
    // Family and work are kept GENERIC on purpose (the user, 8 Dec): « deux enfants », « professeur »: change freely.
    // Bernard softens the work question (« si ce n'est pas indiscret »): asking a near-stranger's job is personal in France.
    // v1.139 (the user, 15 Dec): the end of Cliquot's story. Monique and Bernard are her owners: they meet S & J on the
    // terrace to take her home, thank them, and only now is her NAME said (« Cliquot »). Biscuit the terrier is gone
    // (new art, ART_PROMPTS_v2 § ZZ-B2); their pink leash on the table is the find-it word « la laisse ». Return first,
    // then the usual small talk (the user chose).
    week: 18, unlock: '2027-04-30T07:00:00', scene: 'bavarde', music: 'accordion',
    titleFr: 'On bavarde', titleEn: 'Small talk',
    dialogueView: { x: 30, y: 60, w: 960, h: 565 },
    // Cliquot on the tiles between the two tables; she comes with S & J from the left, then turns to her owners
    cliquot: { x: 520, ground: 605, size: 112, sj: 'left', from: 'left' },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: tablevoisine, casquette, guirlande
      { id: 'voisins', fr: 'les voisins de table', g: 'm', en: 'the people at the next table', hint: 'lay vwah-ZAN duh TAHBL', tip: '« Un voisin, une voisine » = a neighbour, at home or at the next table. Chatting with them is easy on a terrace.', link: { fr: 'Bonsoir !', en: 'Good evening!' } },
      { id: 'laisse', fr: 'la laisse', en: 'the leash', hint: 'lah LESS', tip: 'Her pink leash: her owners brought it to take her home. Signs in parks say « Chiens tenus en laisse » (dogs on a leash).', link: { fr: 'Voilà sa laisse !', en: "Here's her leash!" } },
      { id: 'verres', fr: 'les verres de vin blanc', g: 'm', en: 'the glasses of white wine', hint: 'lay VAIR duh van BLAHN', tip: 'The evening drink before dinner is « l\'apéro » (short for « l\'apéritif »). Often a glass of white wine, or a « kir ».', link: { fr: "C'est l'heure de l'apéro !", en: "It's apéritif time!" } },
      { id: 'olives', fr: 'les olives', g: 'f', en: 'the olives', hint: 'layz oh-LEEV', tip: 'Little nibbles with the apéro: « des amuse-bouches » or just « de quoi grignoter » (something to nibble).', link: { fr: 'Servez-vous !', en: 'Help yourselves!' } },
      { id: 'veste', fr: 'la veste', en: 'the jacket (his sport coat)', hint: 'lah VEST', tip: 'Any smart jacket is « une veste »; a whole suit is « un costume ». Careful: a vest (undershirt) is « un débardeur », and a waistcoat is « un gilet ».', link: { fr: 'Elle est très belle, votre veste !', en: 'Your jacket is very nice!' } },
      { id: 'muret', fr: "le muret", en: "the low wall", hint: "luh mü-REH", tip: "A little « mur » (wall). French makes things small with -et or -ette: « une maisonnette » is a little house." },
      { id: 'moustache', fr: "la moustache", en: "the moustache", hint: "lah moo-STASH", tip: "Feminine in French, whoever wears it." },
      { id: 'pull', fr: "le pull", en: "the jumper (sweater)", hint: "luh PÜL", tip: "Short for « le pull-over », borrowed from English." },
    ],

    // poses: sj table (looking at each other) | bavarde (turned to the neighbours) | cheers (toast);
    // voisins hello (Monique waves) | chat (Bernard asks, Monique nudges him) | noms (their toast, names)
    dialogue: [
      { who: 'monique', fr: 'Oh ! Cliquot ! Te voilà, ma chérie !', en: 'Oh! Cliquot! There you are, darling!', pose: { sj: 'bavarde', voisins: 'hello', cliquot: 'stranger' }, tip: 'Her name at last: « Cliquot »! « Te voilà ! » = there you are! Monique says « te » because people talk to their dog with « tu ».' },
      { who: 'vous', fr: "Bonsoir ! C'est votre chienne ?", en: 'Good evening! Is she your dog?', tip: 'Back to Lesson 0: « C\'est votre chien ? », and this time the answer is yes! She\'s a girl, so « votre chienne ».' },
      { who: 'bernard', fr: "Oui ! Merci mille fois d'avoir gardé notre petite Cliquot !", en: 'Yes! A thousand thanks for looking after our little Cliquot!', tip: '« Merci mille fois » = thanks a thousand times. « D\'avoir gardé » = for having looked after: « garder » = to keep, to look after (« garder un chien », « garder les enfants »).' },
      { who: 'vous', fr: 'Tout le plaisir était pour nous ! Elle est adorable.', en: 'The pleasure was all ours! She\'s adorable.', tip: 'The warm French reply to big thanks: « Tout le plaisir était pour nous » = the pleasure was all ours. « Adorable » is the same word in English.' },
      { who: 'bernard', fr: 'Vous êtes en vacances ?', en: 'Are you on holiday?', tip: 'Holidays and where you come from are the safe first topics.' },
      { who: 'vous', fr: 'Oui, nous venons du Canada.', en: "Yes, we're from Canada." },
      { who: 'monique', fr: 'Du Canada ! On parle français, là-bas !', en: 'From Canada! They speak French over there!' },
      { who: 'vous', fr: 'Oui, au Québec. Nous, on apprend !', en: "Yes, in Quebec. We're learning!", tip: '« On » = we, in everyday speech: « on apprend » = we\'re learning.' },
      { who: 'monique', fr: 'Vous avez des enfants ?', en: 'Do you have children?' },
      { who: 'vous', fr: 'Oui, nous avons deux enfants. Et vous ?', en: 'Yes, we have two children. And you?', tip: '« Et vous ? » turns the question back: the easiest way to keep a chat going.' },
      { who: 'monique', fr: 'Trois, et cinq petits-enfants !', en: 'Three, and five grandchildren!', tip: '« Les petits-enfants » = grandchildren (the "little children").' },
      { who: 'bernard', fr: "Et vous travaillez dans quoi, si ce n'est pas indiscret ?", en: "And what do you do for work, if it's not too personal?", pose: { voisins: 'chat' }, tip: 'Asking a near-stranger about their job is a bit personal in France, so Bernard softens it: « si ce n\'est pas indiscret ».' },
      { who: 'vous', fr: 'Je suis professeur. Et vous ?', en: "I'm a teacher. And you?" },
      { who: 'bernard', fr: "Nous sommes à la retraite. Moi, j'étais boulanger !", en: 'We\'re retired. I used to be a baker!', tip: '« À la retraite » = retired. « J\'étais » = I was, I used to be.' },
      { who: 'monique', fr: 'Et vous aimez la Champagne ?', en: 'And do you like Champagne (the region)?', pose: { voisins: 'hello' }, tip: '« La Champagne » (feminine) is the region; « le champagne » (masculine) is the wine.' },
      { who: 'vous', fr: "J'adore ! Et je préfère le rosé.", en: 'I love it! And I prefer the rosé.', tip: 'Liking, from weak to strong: « je n\'aime pas trop » → « j\'aime bien » → « j\'aime » → « j\'adore ». And « je préfère » to choose.' },
      { who: 'bernard', fr: "Ah, le rosé… c'est le meilleur, hein.", en: "Ah, rosé… it's the best, eh.", tip: 'He mumbles into his glass: hard to catch.' },
      { who: 'vous', fr: "Pardon ? Vous pouvez répéter un peu plus fort ?", en: 'Sorry? Could you say that again a bit louder?' },
      { who: 'bernard', fr: "Le rosé, c'est LE MEILLEUR !", en: 'Rosé is THE BEST!', tip: 'Everyone laughs: asking again is never rude.' },
      { who: 'monique', fr: 'Je m\'appelle Monique, et voici Bernard. Santé !', en: "I'm Monique, and this is Bernard. Cheers!", pose: { voisins: 'noms', sj: 'cheers' }, tip: 'First names, but they keep « vous »: most adults do with people they\'ve just met. Wait for them to suggest « tu ».' },
      { who: 'vous', fr: 'Enchantés ! Moi, c\'est Stéphanie, et voici Jamie. Santé, et bonne soirée !', en: "Pleased to meet you! I'm Stéphanie, and this is Jamie. Cheers, and have a good evening!", tip: '« Enchantés » with an s: you\'re speaking for the two of you.' },
    ],

    cards: [
      { emoji: '🐩', en: 'Thank you so much for looking after her!', fr: "Merci mille fois de l'avoir gardée !", hint: 'mair-SEE meel FWAH duh lah-VWAHR gar-DAY', tip: '« La » = her, so « gardée » takes an e. Bernard said it with her name: « d\'avoir gardé notre petite Cliquot ».' },
      { emoji: '💛', en: 'The pleasure was all ours!', fr: 'Tout le plaisir était pour nous !', hint: 'too luh play-ZEER ay-TAY poor NOO', tip: 'Just one person? « Tout le plaisir était pour moi ! »' },
      { emoji: '🏖️', en: 'Are you on holiday?', fr: 'Vous êtes en vacances ?', hint: 'vooz ET ahn vah-KAHNSS' },
      { emoji: '👨‍👩‍👧‍👦', en: 'We have two children', fr: 'Nous avons deux enfants.', hint: 'nooz ah-VOHN duhz ahn-FAHN' },
      { emoji: '💼', en: "What do you do for work, if it's not too personal?", fr: "Vous travaillez dans quoi, si ce n'est pas indiscret ?", hint: 'voo trah-vah-YAY dahn KWAH, see suh nay pah zan-dee-SKRAY' },
      { emoji: '❤️', en: 'I love it! I prefer the rosé', fr: "J'adore ! Je préfère le rosé.", hint: 'zhah-DOR! zhuh pray-FAIR luh roh-ZAY' },
      { emoji: '👂', en: 'Could you say that again a bit louder?', fr: 'Vous pouvez répéter un peu plus fort ?', hint: 'voo poo-VAY ray-pay-TAY uhn PUH plü FOR' },
      { emoji: '🤝', en: "I'm Monique, and this is Bernard", fr: "Je m'appelle Monique, et voici Bernard.", hint: 'zhuh mah-PEL moh-NEEK, ay vwah-SEE bair-NAR',
        alts: [
          { t: "Je m'appelle Bernard, et voici Monique.", why: 'Names swapped: that\'s Bernard talking.' },
          { t: "Elle s'appelle Monique, et voici Bernard.", why: '« Elle s\'appelle » = her name is. Monique says « Je m\'appelle ».' },
          { t: "Je m'appelle Monique, et voilà Bernard ?", why: 'A question? She\'s telling you, not asking: « et voici Bernard. »' },
        ] },
      { emoji: '✨', en: 'Pleased to meet you! (the two of us)', fr: 'Enchantés !', hint: 'ahn-shahn-TAY', tip: 'One person says « Enchanté » (a man) or « Enchantée » (a woman); a couple, « Enchantés ».' },
    ],

    quiz: [
      { type: 'listen', who: 'bernard', reply: true, line: 'Vous êtes en vacances ?', lineEn: 'Are you on holiday?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Oui, nous venons du Canada.', why: 'Yes, and where you\'re from: the perfect follow-up.' },
        { t: 'Je préfère le rosé.', why: 'That answers « Vous aimez le champagne ? ».' },
        { t: 'Tout le plaisir était pour nous !', why: 'That answers their thanks for looking after Cliquot, not this question.' },
      ], answer: 'Oui, nous venons du Canada.' },
      { type: 'choice', prompt: '« Si ce n\'est pas indiscret… »', en: 'What does Bernard mean?', options: [
        { t: "If it's not too personal…", why: 'A polite softener before a personal question.' },
        { t: "If you don't mind the noise…", why: 'Noise is « le bruit ».' },
        { t: "If you're not in a hurry…", why: 'That would be « si vous n\'êtes pas pressés ».' },
      ], answer: "If it's not too personal…" },
      { type: 'tap', prompt: 'Touchez la laisse.', en: 'Tap the right thing in the picture.', answer: 'laisse', why: 'La laisse: Cliquot\'s pink leash, on the table. She\'s going home!' },
      { type: 'listen', who: 'bernard', reply: true, line: "Merci mille fois d'avoir gardé notre petite Cliquot !", lineEn: 'A thousand thanks for looking after our little Cliquot!',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Tout le plaisir était pour nous !', why: 'The pleasure was all ours: the warm reply to big thanks.' },
        { t: 'Je vous en prie, bonne nuit !', why: '« Je vous en prie » works for a small thanks, but « bonne nuit » is only for bedtime.' },
        { t: "Ce n'est pas notre chien !", why: 'True, she isn\'t, but they just said so themselves: answer their thanks.' },
      ], answer: 'Tout le plaisir était pour nous !' },
      { type: 'listen', who: 'monique', line: 'Trois, et cinq petits-enfants !', lineEn: 'Three, and five grandchildren!',
        prompt: 'How many grandchildren?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Five', why: '« Cinq petits-enfants ». Three is how many children they have.' },
        { t: 'Three', why: 'Three (« trois ») are their children.' },
        { t: 'Seven', why: 'Seven is « sept ».' },
      ], answer: 'Five' },
      { type: 'choice', prompt: 'Which is the STRONGEST?', en: 'From "not really" to "love"…', options: [
        { t: "J'adore", why: 'I love it: the strongest.' },
        { t: "J'aime bien", why: 'I quite like it: « bien » actually makes « aimer » weaker!' },
        { t: "Je n'aime pas trop", why: "I don't really like it." },
      ], answer: "J'adore" },
      { type: 'order', prompt: 'The pleasure was all ours!', en: 'Tap the words in order.', words: ['Tout', 'le', 'plaisir', 'était', 'pour', 'nous !'], why: '« Tout le plaisir » (all the pleasure) + « était » (was) + « pour nous » (for us).',
        hints: [
          { about: ['Tout', 'le', 'plaisir'], t: '« Tout » (all) comes before « le plaisir »: « tout le plaisir », like "all the pleasure".' },
          { about: ['était'], t: '« Était » = was, from « être ».' },
          { about: ['pour', 'nous !'], t: 'It ends with who it was for: « pour nous » (for us).' },
        ] },
      { type: 'choice', prompt: 'Monique and Bernard give their first names. You say…', en: 'Tu or vous?', options: [
        { t: 'Keep « vous » until they suggest « tu »', why: 'First names and « vous » go together happily in France.' },
        { t: 'Switch to « tu » straight away', why: 'Too fast: wait until they offer (« On peut se tutoyer ? »).' },
        { t: 'Call them Madame and Monsieur', why: 'They\'ve just given you their first names: use them, with « vous ».' },
      ], answer: 'Keep « vous » until they suggest « tu »' },
      { type: 'listen', who: 'bernard', line: "Nous sommes à la retraite. Moi, j'étais boulanger !", lineEn: 'We\'re retired. I used to be a baker!',
        prompt: 'What does Bernard do now?', en: 'Écoutez · listen first, then choose.', options: [
        { t: "He's retired (he used to be a baker)", why: '« À la retraite » = retired; « j\'étais » = I was.' },
        { t: "He's a baker", why: '« J\'étais » is the past: he USED TO be one.' },
        { t: "He's on holiday", why: 'That would be « en vacances ».' },
      ], answer: "He's retired (he used to be a baker)" },
      { type: 'tap', prompt: 'Touchez la casquette.', en: 'Tap the right thing in the picture.', answer: 'casquette', why: 'La casquette: Bernard\'s flat cap.' },
      { type: 'order', prompt: 'I prefer the rosé.', en: 'Tap the words in order.', words: ['Je', 'préfère', 'le', 'rosé.'], why: '« Je préfère » + the thing, with its « le ».',
        hints: [
          { about: ['Je', 'préfère'], t: 'Je + préfère: the verb comes right after.' },
          { about: ['le', 'rosé.'], t: 'Keep the article: « LE rosé », even when talking about it in general.' },
        ] },
    ],

    sayIt: [
      { fr: 'Tout le plaisir était pour nous !', en: 'The pleasure was all ours!', hint: 'too luh play-ZEER ay-TAY poor NOO' },
      { fr: 'Oui, nous venons du Canada.', en: "Yes, we're from Canada.", hint: 'WEE, noo vuh-NOHN dü kah-nah-DAH' },
      { fr: 'Nous avons deux enfants. Et vous ?', en: 'We have two children. And you?', hint: 'nooz ah-VOHN duhz ahn-FAHN. ay VOO' },
      { fr: "J'adore ! Et je préfère le rosé.", en: 'I love it! And I prefer the rosé.', hint: 'zhah-DOR! ay zhuh pray-FAIR luh roh-ZAY' },
      { fr: 'Pardon ? Vous pouvez répéter un peu plus fort ?', en: 'Sorry? Could you say that again a bit louder?', hint: 'par-DOHN? voo poo-VAY ray-pay-TAY uhn PUH plü FOR' },
      { fr: 'Enchantés ! Bonne soirée !', en: 'Pleased to meet you! Have a good evening!', hint: 'ahn-shahn-TAY! bun swah-RAY' },
    ],
  },

  {
    // v1.110: booking with the hotel concierge (CURRICULUM_CHECK.md § 3), new art (section ZZ-C: a generic lobby, no real
    // hotel). S & J in the hotel-arrival outfit. « Julien »: hotel staff give a first name. The crossed gold keys are Les
    // Clefs d'Or (founded in Paris in 1929, checked). The booking is for an unnamed restaurant and a taxi: no reveal.
    week: 11, unlock: '2027-03-12T07:00:00', scene: 'concierge', music: 'accordion',
    titleFr: 'Le concierge', titleEn: 'Booking with the concierge',
    dialogueView: { x: 280, y: 130, w: 720, h: 450 },
    // v1.136: Cliquot on the marble floor between J and Julien's desk; S & J on her left; in through the open door
    cliquot: { x: 640, ground: 565, size: 100, sj: 'left', from: 'left' },   // ground < 580: the dialogue view's bottom edge

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: telephone, sonnette, depliants, horloge
      { id: 'concierge', fr: 'le concierge', en: 'the concierge', hint: 'luh kohn-SYAIRZH', tip: 'Julien: hotel staff give their first name. He books tables, taxis and tours: ask him anything.', link: { fr: 'Bonjour, Julien. Vous pouvez nous aider ?', en: 'Hello, Julien. Can you help us?' } },
      { id: 'clesor', fr: "les clés d'or", g: 'f', en: 'the golden keys', hint: "lay KLAY DOR", tip: "The crossed gold keys on his lapel mean he belongs to Les Clefs d'Or, the concierges' association, founded in Paris in 1929.", link: { fr: "Il porte les clés d'or.", en: 'He wears the golden keys.' } },
      { id: 'agenda', fr: "l'agenda", g: 'm', en: 'the booking book', hint: 'lah-zhan-DAH', tip: 'A diary or planner, not a meeting\'s list of topics (that\'s « l\'ordre du jour »).', link: { fr: 'C\'est noté !', en: "It's booked! (It's written down!)" } },
      { id: 'plan', fr: 'la carte de la région', en: 'the map of the region', hint: 'lah KART duh lah ray-ZHYOHN', tip: '« Une carte » for a region, « un plan » for a town.', link: { fr: "Vous pouvez me montrer sur la carte ?", en: 'Could you show me on the map?' } },
      { id: 'taxi', fr: 'le taxi', en: 'the taxi', hint: 'luh tak-SEE', tip: 'The concierge books it for you and tells the driver where to go.', link: { fr: 'Un taxi pour demain matin, s\'il vous plaît.', en: 'A taxi for tomorrow morning, please.' } },
      { id: 'costume', fr: "le costume", en: "the suit", hint: "luh koss-TÜM", tip: "A man's suit. A woman's suit is « un tailleur »." },
      { id: 'cravate', fr: "la cravate", en: "the tie", hint: "lah krah-VAT", tip: "From « Croate »: Croatian soldiers wore them in 17th-century Paris." },
      { id: 'cheveux', fr: "les cheveux", g: 'm', en: "the hair", hint: "lay shuh-VUH", tip: "Always plural. Red hair: « les cheveux roux »; grey hair: « les cheveux gris »." },
      { id: 'robe', fr: "la robe", en: "the dress", hint: "lah ROB", tip: "A dressing gown is « une robe de chambre »." },
    ],

    // poses: sj demande (asking at the desk) | merci (S's hand on her heart, J reads the card);
    // concierge hello | tel (on the phone, writing) | carte (holds out the written card)
    dialogue: [
      { who: 'concierge', fr: 'Bonjour ! Je suis Julien, le concierge. Je peux vous aider ?', en: "Good morning! I'm Julien, the concierge. Can I help you?", pose: { sj: 'demande', concierge: 'hello' }, tip: 'Hotel staff give a first name: you can say « Julien ».' },
      { who: 'vous', fr: 'Bonjour, Julien. Pouvez-vous nous réserver une table pour ce soir ?', en: 'Good morning, Julien. Could you book us a table for tonight?', tip: '« Réserver » = to book. Until now every booking was made for you: this time you make it.' },
      { who: 'concierge', fr: 'Bien sûr. Pour combien de personnes ?', en: 'Of course. For how many people?', tip: 'The first question of every booking.' },
      { who: 'vous', fr: 'Pour deux, vers vingt heures.', en: 'For two, around 8 pm.', tip: '« Vers » = around. « Vingt heures » = 8 pm: bookings use the 24-hour clock.' },
      { who: 'concierge', fr: 'Vingt heures, ou vingt heures trente ?', en: '8 pm, or 8.30 pm?' },
      { who: 'vous', fr: "Vingt heures trente, c'est parfait.", en: '8.30 is perfect.' },
      { who: 'concierge', fr: "Un instant… Allô, bonjour ! C'est le concierge de l'hôtel. Pour deux personnes, vers vingt heures trente…", en: "One moment… Hello! It's the hotel concierge. For two people, around 8.30…", pose: { concierge: 'tel' }, tip: '« Allô » is only for the phone.' },
      { who: 'vous', fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I can't hear very well. Could you write it down for me?", tip: 'Asking for it in writing is completely normal: concierges do it all the time.' },
      { who: 'concierge', fr: "Bien sûr ! Voilà, je vous l'ai écrit. C'est noté, au nom de B-W.", en: "Of course! There, I've written it down for you. It's booked, under the name B-W.", pose: { concierge: 'carte', sj: 'merci' }, tip: '« C\'est noté » = it\'s noted, it\'s booked. « Au nom de » = under the name of.' },
      { who: 'vous', fr: 'Et un taxi pour demain matin, pour Épernay ?', en: 'And a taxi for tomorrow morning, to Épernay?', pose: { sj: 'demande' } },
      { who: 'concierge', fr: 'À quelle heure ?', en: 'At what time?', pose: { concierge: 'hello' } },
      { who: 'vous', fr: 'À neuf heures et demie.', en: 'At half past nine.', tip: '« Et demie » = half past. You could also say « neuf heures trente ».' },
      { who: 'concierge', fr: "Parfait. Le taxi vous attendra devant l'hôtel à neuf heures et demie.", en: 'Perfect. The taxi will wait for you in front of the hotel at half past nine.', tip: '« Devant » = in front of.' },
      // v1.136: Cliquot (DESIGN.md arc). Lead-in "she's adopted us" (Josiane's words in 10, now in their mouth).
      // NO vet reading her chip (the user, 15 Dec: it would solve the mystery too early): Julien asks around instead,
      // which sets up Lesson 15, where the barman recognises her collar.
      { who: 'vous', fr: "Et cette petite chienne… Elle nous a adoptés ! Vous pouvez nous aider à trouver son maître ?", en: "And this little dog… She's adopted us! Can you help us find her owner?", pose: { cliquot: 'stranger' }, tip: 'Josiane said « Elle VOUS a adoptés »; about yourselves it\'s « Elle NOUS a adoptés ». « Son maître » = her owner: Henri\'s word in Lesson 7. « Aider à » + verb = help to: « aider à trouver ».' },
      { who: 'concierge', fr: "Bien sûr ! Je vais demander dans le village. Quelqu'un la connaît sûrement !", en: "Of course! I'll ask around the village. Someone's sure to know her!", pose: { cliquot: 'sj' }, tip: '« Je vais demander » = I\'m going to ask: « aller » + a verb is the easy way to talk about the future. « Sûrement » = surely, certainly.' },
      { who: 'vous', fr: 'Merci beaucoup, vous êtes très gentil !', en: "Thank you so much, you're very kind!", pose: { sj: 'merci' }, tip: 'A tip isn\'t expected; a few euros (or €10–20 in an expensive hotel) if he got you a hard-to-get table.' },
    ],

    cards: [
      { emoji: '🍽️', en: 'Could you book us a table?', fr: 'Pouvez-vous nous réserver une table ?', hint: 'poo-vay-VOO noo ray-zair-VAY ün TAHBL' },
      { emoji: '👥', en: 'For two, around 8 pm', fr: 'Pour deux, vers vingt heures.', hint: 'poor DUH, vair van TUR' },
      { emoji: '🏷️', en: 'In the name of…', fr: 'Au nom de…', hint: 'oh NOHM duh' },
      { emoji: '🚕', en: 'A taxi for tomorrow morning', fr: 'Un taxi pour demain matin.', hint: 'uhn tak-SEE poor duh-MAN mah-TAN' },
      { emoji: '🕤', en: 'At half past nine', fr: 'À neuf heures et demie.', hint: 'ah nuh VUR ay duh-MEE' },
      { emoji: '✍️', en: 'Could you write it down for me?', fr: "Vous pouvez me l'écrire ?", hint: 'voo poo-VAY muh lay-KREER' },
      { emoji: '📒', en: "It's booked", fr: "C'est noté.", hint: 'say noh-TAY' },
      { emoji: '🙏', en: "You're very kind", fr: 'Vous êtes très gentil.', hint: 'vooz ET tray zhahn-TEE', tip: 'To a woman: « très gentille » (zhahn-TEE-yuh).' },
      { emoji: '🐩', en: "She's adopted us!", fr: 'Elle nous a adoptés !', hint: 'el nooz ah ah-dop-TAY', tip: 'The s of « nous » joins on: nooz-ah. And Julien\'s promise: « Je vais demander dans le village. »' },
    ],

    quiz: [
      { type: 'listen', who: 'concierge', reply: true, line: 'Pour combien de personnes ?', lineEn: 'For how many people?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Pour deux.', why: 'For two: the number of people.' },
        { t: 'Vers vingt heures.', why: 'That\'s WHEN; he asked HOW MANY.' },
        { t: 'Au nom de B-W.', why: 'That\'s the name for the booking.' },
      ], answer: 'Pour deux.' },
      { type: 'choice', prompt: '« Vingt heures trente »', en: 'What time is that?', options: [
        { t: '8.30 pm', why: '20 h 30 on the 24-hour clock = 8.30 in the evening.' },
        { t: '2.30 pm', why: 'That would be « quatorze heures trente ».' },
        { t: '12.30 pm', why: 'That would be « midi et demi » or « douze heures trente ».' },
      ], answer: '8.30 pm' },
      { type: 'listen', who: 'concierge', line: "Le taxi vous attendra devant l'hôtel à neuf heures et demie.", lineEn: 'The taxi will wait for you in front of the hotel at half past nine.',
        prompt: 'When is the taxi?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '9.30', why: '« Neuf heures et demie » = half past nine.' },
        { t: '9.15', why: 'Quarter past would be « et quart ».' },
        { t: '10.30', why: 'Ten is « dix ».' },
      ], answer: '9.30' },
      { type: 'tap', prompt: "Touchez les clés d'or.", en: 'Tap the right thing in the picture.', answer: 'clesor', why: "Les clés d'or on his lapel: Les Clefs d'Or, the concierges' association." },
      { type: 'choice', prompt: '« C\'est noté ! »', en: 'What does Julien mean?', options: [
        { t: "It's booked (I've written it down)", why: '« Noter » = to write down; « c\'est noté » = done, booked.' },
        { t: "It's expensive", why: 'Expensive is « c\'est cher ».' },
        { t: "It's full", why: 'Full is « c\'est complet ».' },
      ], answer: "It's booked (I've written it down)" },
      { type: 'order', prompt: 'Could you book us a table?', en: 'Tap the words in order.', words: ['Pouvez-vous', 'nous', 'réserver', 'une', 'table', '?'], why: '« Pouvez-vous » (can you) + « nous réserver » (book for us) + « une table ».',
        hints: [
          { about: ['Pouvez-vous'], t: 'A polite question can start with the verb: « Pouvez-vous… ? »' },
          { about: ['nous', 'réserver'], t: '« Nous » (for us) goes right before « réserver ».' },
        ] },
      { type: 'tap', prompt: 'Touchez le téléphone.', en: 'Tap the right thing in the picture.', answer: 'telephone', why: 'Le téléphone: Julien makes the call for you.' },
      { type: 'choice', prompt: 'You didn\'t catch the details on the phone. You say…', en: 'The best thing to ask…', options: [
        { t: "Vous pouvez me l'écrire ?", why: 'Could you write it down for me? Completely normal to ask.' },
        { t: 'C\'est noté.', why: 'That\'s what HE says once it\'s booked.' },
        { t: 'Vous êtes très gentil.', why: 'Kind, but it won\'t tell you the time!' },
      ], answer: "Vous pouvez me l'écrire ?" },
      { type: 'listen', who: 'concierge', line: 'Vingt heures, ou vingt heures trente ?', lineEn: '8 pm, or 8.30 pm?',
        prompt: 'What is he asking?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '8 or 8.30?', why: '« Vingt heures » = 8 pm; « vingt heures trente » = 8.30 pm.' },
        { t: '2 people or 3?', why: 'He already knows: you said « pour deux ».' },
        { t: 'Tonight or tomorrow?', why: 'That would be « ce soir ou demain ? ».' },
      ], answer: '8 or 8.30?' },
      { type: 'order', prompt: 'For two, around 8 pm.', en: 'Tap the words in order.', words: ['Pour', 'deux,', 'vers', 'vingt', 'heures.'], why: '« Pour deux » (for two) + « vers vingt heures » (around 8 pm).',
        hints: [
          { about: ['Pour', 'deux,'], t: 'How many first: « pour deux ».' },
          { about: ['vers', 'vingt', 'heures.'], t: '« Vers » (around) comes before the time.' },
        ] },
    ],

    sayIt: [
      { fr: 'Bonjour, Julien. Pouvez-vous nous réserver une table pour ce soir ?', en: 'Good morning, Julien. Could you book us a table for tonight?', hint: 'bohn-ZHOOR, zhü-LYAN. poo-vay-VOO noo ray-zair-VAY ün TAHBL poor suh SWAHR' },
      { fr: 'Pour deux, vers vingt heures.', en: 'For two, around 8 pm.', hint: 'poor DUH, vair van TUR' },
      { fr: "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?", en: "Sorry, I can't hear very well. Could you write it down for me?", hint: 'par-DOHN, zhuh nahn-TAHN pah tray BYAN. voo poo-VAY muh lay-KREER' },
      { fr: 'Et un taxi pour demain matin ?', en: 'And a taxi for tomorrow morning?', hint: 'ay uhn tak-SEE poor duh-MAN mah-TAN' },
      { fr: 'À neuf heures et demie.', en: 'At half past nine.', hint: 'ah nuh VUR ay duh-MEE' },
      { fr: 'Merci beaucoup, vous êtes très gentil !', en: "Thank you so much, you're very kind!", hint: 'mair-SEE boh-KOO, vooz ET tray zhahn-TEE' },
    ],
  },

  {
    // v1.112: the birthday dinner (CURRICULUM_CHECK.md § 3, sketch v2, approved 9 Dec; art ART_PROMPTS_v2 § AB). SECRECY:
    // the restaurant is never named here (this file is public and ships to her phone); the week-13 reveal names it.
    // « Mathieu », the maître d'hôtel, is fictional. The compliment (the flame matches her hair) is the user's idea.
    // The review cards only draw on lessons 0–12.
    week: 13, unlock: '2027-03-26T07:00:00', scene: 'diner', music: 'accordion',
    titleFr: 'Joyeux anniversaire !', titleEn: 'Happy birthday! (a special dinner)',
    dialogueView: { x: 80, y: 100, w: 840, h: 525 },

    objects: [   // v1.116: find-it words appear in ONE lesson only (FIND_IT_AUDIT.md); swapped out here: lustre, fleurs, bougie
      { id: 'maitre', fr: "le maître d'hôtel", en: 'the head waiter', hint: "luh METR doh-TEL", tip: 'He runs the dining room: greets you, seats you, looks after the evening. In a grand restaurant the staff give a first name only if you ask.', link: { fr: 'Bonsoir, nous avons réservé.', en: "Good evening, we've booked." } },
      { id: 'portrait', fr: 'le portrait', en: 'the portrait', hint: 'luh por-TRAY', tip: 'The final t is silent. A painting in general is « un tableau ».', link: { fr: 'Qui est-ce, sur le portrait ?', en: 'Who is that in the portrait?' } },
      { id: 'nappe', fr: 'la nappe', en: 'the tablecloth', hint: 'lah NAP', tip: 'English took "napkin" from it; a napkin in French is « une serviette ».', link: { fr: 'Une table pour deux, près de la fenêtre ?', en: 'A table for two, by the window?' } },
      { id: 'console', fr: 'la console', en: 'the console table (under the flowers)', hint: 'lah kohn-SOL', tip: 'A narrow table set against a wall, often under a painting or a mirror. A chest of drawers is « une commode ».', link: { fr: 'Le vase est sur la console.', en: 'The vase is on the console table.' } },
      { id: 'gateau', fr: 'le gâteau', en: 'the cake', hint: 'luh gah-TOH', tip: 'Plural « les gâteaux », with an x. A birthday cake: « un gâteau d\'anniversaire ».', link: { fr: 'Un petit gâteau, offert par la maison !', en: 'A little cake, on the house!' } },
      { id: 'collier', fr: "le collier", en: "the necklace", hint: "luh koh-LYAY", tip: "Gold: « en or ». A dog's collar is « un collier » too." },
      { id: 'boiseries', fr: "les boiseries", g: 'f', en: "the wood panelling", hint: "lay bwahz-REE", tip: "From « le bois », wood. Painted panelling like this is typical of old French houses." },
      { id: 'plafond', fr: "le plafond", en: "the ceiling", hint: "luh plah-FOHN", tip: "The d is silent. « Plat » + « fond »: the flat bottom (of the floor above)." },
    ],

    // poses: sj diner (chatting at the table) | bougie (S blows out the candle, J raises his flute);
    // maitre hello (with the menu) | gateau (brings the cake, gestures at her hair) | salut (a little bow)
    dialogue: [
      { who: 'maitre', fr: 'Bonsoir, madame, monsieur. Vous avez réservé ?', en: 'Good evening, madam, sir. Have you booked?', pose: { sj: 'diner', maitre: 'hello' }, tip: 'The first question in any restaurant that takes bookings.' },
      { who: 'vous', fr: 'Oui, au nom de B-W, pour dix-neuf heures trente.', en: 'Yes, under the name B-W, for 7.30 pm.', tip: '« Au nom de » = under the name of. « Dix-neuf heures trente » = 7.30 pm: the 24-hour clock again.' },
      { who: 'maitre', fr: "Parfait. Et je crois que c'est un jour spécial…", en: "Perfect. And I believe it's a special day…", tip: 'Mention a birthday when you book: the restaurant notes it on the booking.' },
      { who: 'vous', fr: "Oui, c'est l'anniversaire de ma femme !", en: "Yes, it's my wife's birthday!", tip: 'Jamie says it. « Ma femme » = my wife; « mon mari » = my husband.' },
      { who: 'vous', fr: 'Enfin… mon anniversaire est en août. On le fête en avance !', en: "Well… my birthday's in August. We're celebrating early!", tip: 'Stephanie says it. « En avance » = early; « en retard » = late. « On » = we, in everyday French.' },
      { who: 'maitre', fr: 'Alors, joyeux anniversaire en avance, madame !', en: 'Then happy early birthday, madam!', tip: '« Joyeux anniversaire » or « bon anniversaire »: both are right. « Bonne fête » is a birthday in Québec, but in France it\'s your saint\'s day!' },
      { who: 'vous', fr: "Pardon, vous pouvez parler un peu plus fort ? Je n'entends pas très bien.", en: "Sorry, could you speak a little louder? I don't hear very well.", tip: 'Grand dining rooms are hushed and staff speak softly. Asking once is completely normal: he\'ll smile and speak up all evening.' },
      { who: 'maitre', fr: 'Bien sûr, monsieur. Voici la carte.', en: 'Of course, sir. Here is the menu.' },
      { who: 'vous', fr: "Nous prenons le menu, avec l'accord champagne, s'il vous plaît.", en: "We'll have the tasting menu, with the champagne pairing, please.", tip: '« L\'accord mets et vins » = food and wine pairing; here, « l\'accord champagne ». « Le menu » is the set menu, « la carte » the list of dishes.' },
      { who: 'maitre', fr: 'Et voici un petit gâteau, offert par la maison !', en: 'And here is a little cake, on the house!', pose: { maitre: 'gateau' }, tip: '« Offert par la maison » = a gift from the restaurant, free.' },
      { who: 'maitre', fr: 'Regardez, madame : la flamme est assortie à vos cheveux !', en: 'Look, madam: the flame matches your hair!', tip: '« Assorti(e) à » = matching. « La flamme » is feminine, so « assortie ».' },
      { who: 'vous', fr: "Ah, mes cheveux roux ! Merci, c'est très gentil.", en: "Ah, my red hair! Thank you, that's very kind.", tip: 'Red hair is « roux » (« une rousse », a redhead), never « rouge »; « orange » sounds dyed. « Auburn » doesn\'t change in the plural: « des cheveux auburn ».' },
      { who: 'maitre', fr: 'Faites un vœu !', en: 'Make a wish!', pose: { sj: 'bougie', maitre: 'salut' }, tip: '« Faire un vœu » = to make a wish; « souffler les bougies » = to blow out the candles. The song is sung to the same tune as in English.' },
      { who: 'vous', fr: 'Je lève mon verre à Stephanie ! Santé !', en: 'I raise my glass to Stephanie! Cheers!', tip: '« Je lève mon verre à… » = I raise my glass to… The answer to « Santé ! » is « À la vôtre ! » (or « À la tienne ! » between friends).' },
      { who: 'vous', fr: "C'était magnifique, merci pour tout !", en: 'It was wonderful, thank you for everything!', pose: { sj: 'gateau' }, tip: 'Service is included in the bill; a tip is a small, optional thank-you.' },
      { who: 'maitre', fr: 'Avec plaisir. Bonne soirée, et encore joyeux anniversaire !', en: 'With pleasure. Have a lovely evening, and happy birthday again!', tip: '« Encore » here = again, once more.' },
    ],

    // review: « Les 8 phrases de la Champagne », the best of lessons 0–12 (exact wordings), plus the birthday one
    cards: [
      { emoji: '🎂', en: "We're celebrating early!", fr: 'On le fête en avance !', hint: 'ohn luh FET ahn ah-VAHNS', tip: 'New tonight. « En retard » = late.' },
      { emoji: '🔁', en: 'Could you repeat that, please?', fr: "Pourriez-vous répéter, s'il vous plaît ?", hint: 'poo-ree-AY voo ray-pay-TAY, seel voo PLAY', tip: 'Review: the quiet table.' },
      { emoji: '👂', en: "I don't hear very well", fr: "Je n'entends pas très bien.", hint: 'zhuh nahn-TAHN pah tray BYAN', tip: 'Review: say it once at the start.' },
      { emoji: '🧾', en: 'The bill, please', fr: "L'addition, s'il vous plaît.", hint: 'lah-dee-SYOHN, seel voo PLAY', tip: 'Review: the first restaurant.' },
      { emoji: '🍓', en: "I'd like a kilo of strawberries, please", fr: "Je voudrais un kilo de fraises, s'il vous plaît.", hint: 'zhuh voo-DRAY uhn kee-LOH duh FREZ', tip: 'Review: the market. « Je voudrais » is the polite "I\'d like".' },
      { emoji: '✍️', en: 'Could you write it down for me?', fr: "Vous pouvez me l'écrire ?", hint: 'voo poo-VAY muh lay-KREER', tip: 'Review: the concierge.' },
      { emoji: '📒', en: "It's booked", fr: "C'est noté.", hint: 'say noh-TAY', tip: 'Review: the concierge.' },
      { emoji: '🍁', en: 'We come from Canada', fr: 'Nous venons du Canada.', hint: 'noo vuh-NOHN dü kah-nah-DAH', tip: 'Review: the cheese shop.' },
    ],

    quiz: [
      { type: 'listen', who: 'maitre', reply: true, line: 'Bonsoir, madame, monsieur. Vous avez réservé ?', lineEn: 'Good evening. Have you booked?',
        prompt: 'Listen, then pick your answer.', en: 'Écoutez et répondez · listen and reply.', options: [
        { t: 'Oui, au nom de B-W.', why: 'Yes, under the name B-W: just what he needs.' },
        { t: 'Pour deux, vers vingt heures.', why: 'That\'s what you say when you MAKE a booking.' },
        { t: "C'était magnifique !", why: 'That\'s for the end of the evening.' },
      ], answer: 'Oui, au nom de B-W.' },
      { type: 'listen', who: 'vous', line: 'Pour dix-neuf heures trente.', lineEn: 'For 7.30 pm.',
        prompt: 'What time is the booking?', en: 'Écoutez · listen first, then choose.', options: [
        { t: '7.30 pm', why: '« Dix-neuf heures trente » = 19:30 = 7.30 in the evening.' },
        { t: '10.30', why: 'That would be « dix heures trente ».' },
        { t: '9.30', why: 'That would be « neuf heures trente » (or « vingt et une heures trente » in the evening).' },
      ], answer: '7.30 pm' },
      { type: 'choice', prompt: '« On le fête en avance ! »', en: 'What does it mean?', options: [
        { t: "We're celebrating early!", why: '« En avance » = early, ahead of time.' },
        { t: "We're celebrating late!", why: 'Late would be « en retard ».' },
        { t: "We're celebrating tomorrow!", why: 'Tomorrow is « demain ».' },
      ], answer: "We're celebrating early!" },
      { type: 'choice', prompt: 'Stephanie has…', en: 'The right words for her hair?', options: [
        { t: 'les cheveux roux', why: 'Roux: the only word for natural red hair.' },
        { t: 'les cheveux rouges', why: 'Rouge is for a red dress, not hair: it would sound dyed bright red!' },
        { t: 'les cheveux oranges', why: 'Orange hair sounds dyed. Say « roux ».' },
      ], answer: 'les cheveux roux' },
      { type: 'choice', prompt: '« La flamme est assortie à vos cheveux. »', en: 'What does Mathieu mean?', options: [
        { t: 'The flame matches your hair', why: '« Assorti(e) à » = matching. A lovely compliment!' },
        { t: 'The flame is too close to your hair', why: 'That would be « trop près de vos cheveux »: a warning, not a compliment!' },
        { t: 'The flame is the colour of the wine', why: 'Wine is « le vin »; he\'s talking about « vos cheveux ».' },
      ], answer: 'The flame matches your hair' },
      { type: 'tap', prompt: 'Touchez le gâteau.', en: 'Tap the right thing in the picture.', answer: 'gateau', why: 'Le gâteau, offert par la maison.' },
      { type: 'choice', prompt: '« Offert par la maison »', en: 'What does it mean?', options: [
        { t: 'On the house (free)', why: 'A gift from the restaurant.' },
        { t: 'Made at home', why: 'Homemade is « fait maison ».' },
        { t: 'The house speciality', why: 'That\'s « la spécialité de la maison ».' },
      ], answer: 'On the house (free)' },
      { type: 'listen', who: 'maitre', line: 'Faites un vœu !', lineEn: 'Make a wish!',
        prompt: 'What does he ask her to do?', en: 'Écoutez · listen first, then choose.', options: [
        { t: 'Make a wish', why: '« Faire un vœu » = to make a wish. Then « souffler la bougie »!' },
        { t: 'Make a speech', why: 'A speech is « un discours ».' },
        { t: 'Take a photo', why: 'That would be « Prenez une photo ! »' },
      ], answer: 'Make a wish' },
      { type: 'order', prompt: 'I raise my glass to Stephanie!', en: 'Tap the words in order.', words: ['Je', 'lève', 'mon', 'verre', 'à', 'Stephanie', '!'], why: '« Je lève mon verre » (I raise my glass) + « à Stephanie ».',
        hints: [
          { about: ['Je', 'lève'], t: '« Je lève » = I raise.' },
          { about: ['à', 'Stephanie'], t: '« À » + the person you\'re toasting comes last.' },
        ] },
      { type: 'choice', prompt: 'The room is hushed and he speaks softly. You say…', en: 'The best thing to say…', options: [
        { t: 'Vous pouvez parler un peu plus fort ?', why: 'Could you speak a little louder? Perfectly polite.' },
        { t: "C'est noté.", why: 'That\'s what staff say once something is booked.' },
        { t: "L'addition, s'il vous plaît.", why: 'A bit early for the bill!' },
      ], answer: 'Vous pouvez parler un peu plus fort ?' },
    ],

    sayIt: [
      { fr: 'Nous avons réservé au nom de B-W.', en: "We've booked under the name B-W.", hint: 'nooz ah-VOHN ray-zair-VAY oh NOHM duh bay-DOO-bluh-vay' },
      { fr: 'On le fête en avance !', en: "We're celebrating early!", hint: 'ohn luh FET ahn ah-VAHNS' },
      { fr: 'Pardon, vous pouvez parler un peu plus fort ?', en: 'Sorry, could you speak a little louder?', hint: 'par-DOHN, voo poo-VAY par-LAY uhn puh plü FOR' },
      { fr: "Merci, c'est très gentil.", en: "Thank you, that's very kind.", hint: 'mair-SEE, say tray zhahn-TEE' },
      { fr: 'Je lève mon verre à Stephanie !', en: 'I raise my glass to Stephanie!', hint: 'zhuh LEV mohn VAIR ah stay-fah-NEE' },
      { fr: "C'était magnifique, merci pour tout !", en: 'It was wonderful, thank you for everything!', hint: 'say-TAY mah-nyee-FEEK, mair-SEE poor TOO' },
    ],
  },
];
// v1.111 (9 Dec 2026): the lessons were renumbered to match the reveal weeks (CURRICULUM_CHECK.md § 3, « Proposed new
// lesson order »). `week` is the lesson number; the code comments above still give the OLD numbers. Keep the array in week order.
LESSONS.sort((a, b) => a.week - b.week);

/* Bonus words (v1.12, the user's request): everything else in a scene can be tapped too and gets its word and voice,
   in every step. They never glow, never count towards « Continuer », and the same word can turn up in several scenes
   on purpose (reinforcement). The tap shapes live in lesson_scenes.js (`.obj.extra` groups, ids = these keys).
   A lesson's own objects win over these when both share an id. */
const VOCAB = {
  // v1.121 (Batch 4: "it would be nice to know the word for tart and the other in the case (eclair?)"): the bakery's case
  tartelettes: { fr: 'les tartelettes', g: 'f', en: 'the little tarts (tartlets)', hint: 'lay tar-tuh-LET', tip: '« -ette » makes things little: une tarte → une tartelette. The red ones are « aux fruits rouges », the yellow ones « au flan » (custard).', link: { fr: 'Une tartelette aux fraises, s\'il vous plaît.', en: 'A strawberry tartlet, please.' } },
  eclairs: { fr: 'les éclairs', g: 'm', en: 'the éclairs', hint: 'layz ay-KLAIR', tip: '« Un éclair » is also a flash of lightning (one theory: you eat it in a flash!). Chocolate or coffee: « au chocolat », « au café ».', link: { fr: 'Un éclair au chocolat, s\'il vous plaît.', en: 'A chocolate éclair, please.' } },
  painschocolat: { fr: 'les pains au chocolat', g: 'm', en: 'the chocolate croissants', hint: 'lay pan oh sho-ko-LAH', tip: 'In the south-west they call it « une chocolatine », and people argue about it! In Champagne it\'s « un pain au chocolat ».', link: { fr: 'Deux pains au chocolat, s\'il vous plaît.', en: 'Two pains au chocolat, please.' } },
  vitrine: { fr: 'la vitrine', en: 'the glass display case', hint: 'lah vee-TREEN', tip: 'Also the shop window. Window-shopping is « faire du lèche-vitrine », literally licking the windows!', link: { fr: 'Celui dans la vitrine, s\'il vous plaît.', en: 'The one in the display case, please.' } },
  // v1.116: words that are find-it words in an earlier lesson only (still tappable in the later ones)
  serveur: { fr: 'le serveur', en: 'the waiter', hint: 'luh sair-VUR', tip: '« La carte » is the menu, the list of dishes. « Le menu » is a fixed-price set meal.', link: { fr: "Pourriez-vous nous apporter la carte, s'il vous plaît ?", en: 'Could you bring us the menu, please?' } },
  table: { fr: 'la table', en: 'the table', hint: 'lah TAH-bl', link: { fr: "Tout était délicieux ! L'addition, s'il vous plaît.", en: 'Everything was delicious! The bill, please.' } },
  chaise: { fr: 'la chaise', en: 'the chair', hint: 'lah SHEZ', link: { fr: 'Pardon, cette chaise est libre ?', en: 'Excuse me, is this chair free?' } },
  valises: { fr: 'les valises', g: 'f', en: 'the suitcases', hint: 'lay vah-LEEZ', tip: 'They go in « le coffre », the boot (trunk) of the car. A « coffre » is also a chest or a safe.', link: { fr: 'Je prends vos valises.', en: "I'll take your suitcases." } },
  bouteilles: { fr: 'les bouteilles', g: 'f', en: 'the bottles', hint: 'lay boo-TAY', tip: 'No labels yet: the label goes on when the bottle leaves the cellar. One bottle: « une bouteille ».', link: { fr: 'Combien de bouteilles y a-t-il ?', en: 'How many bottles are there?' } },
  seau: { fr: 'le seau à glace', en: 'the ice bucket', hint: 'luh SOH ah GLASS', tip: '« Seau » sounds just like « sot » (silly) and « saut » (a jump). « La glace » is ice, and ice cream.', link: { fr: 'La bouteille est dans le seau.', en: 'The bottle is in the bucket.' } },
  ardoise: { fr: "l'ardoise", g: 'f', en: 'the chalkboard', hint: 'lar-DWAHZ', tip: 'Today\'s special is chalked up here: « le plat du jour », usually the best value on the menu.', link: { fr: 'Quel est le plat du jour ?', en: 'What is the dish of the day?' } },
  plat: { fr: 'le plat', en: 'the main course (the dish)', hint: 'luh PLAH', tip: 'Three courses: « l\'entrée » (the STARTER), « le plat » (the main course), « le dessert ». Careful: in Canada an "entrée" is the main course; in France it\'s the starter!', link: { fr: 'Je vais prendre le plat du jour.', en: "I'll have the dish of the day." } },
  bougie: { fr: 'la bougie', en: 'the candle', hint: 'lah boo-ZHEE', tip: '« Fêter » = to celebrate. Tell them when you book: there may be a candle in the dessert!', link: { fr: 'Nous fêtons un anniversaire !', en: "We're celebrating a birthday!" } },
  casiers: { fr: 'les casiers', g: 'm', en: 'the bottle racks', hint: 'lay kah-ZYAY', tip: 'Bottles lie on their side so the cork stays moist.', link: { fr: 'Combien de bouteilles y a-t-il ?', en: 'How many bottles are there?' } },
  lustre: { fr: 'le lustre', en: 'the chandelier', hint: 'luh LÜSTR', link: { fr: 'Quelle belle maison !', en: 'What a beautiful house!' } },
  horloge: { fr: "l'horloge", g: 'f', en: 'the clock', hint: 'lor-LOZH', tip: '« Et quart » = quarter past, « et demie » = half past, « moins le quart » = quarter to.', link: { fr: 'Quelle heure est-il ?', en: 'What time is it?' } },
  marchande: { fr: 'la marchande', en: 'the stallholder', hint: 'lah mar-SHAHND', tip: 'Shopkeepers know every street. Start with « Excusez-moi » and they\'ll happily point the way.', link: { fr: 'Excusez-moi, nous cherchons la boulangerie.', en: "Excuse me, we're looking for the bakery." } },
  mairie: { fr: 'la mairie', en: 'the town hall', hint: 'lah meh-REE', tip: '« En face de » = opposite, facing. On the map, the bakery is right across the street from the town hall.', link: { fr: 'La boulangerie est en face de la mairie.', en: 'The bakery is opposite the town hall.' } },
  parasol: { fr: 'le parasol', en: 'the sunshade', hint: 'luh pah-rah-SOL', tip: '« Sous » = under; « sur » = on. Easy to mix up: « sous » has the "oo" sound, like "under" goes down.', link: { fr: "L'étal est sous le parasol.", en: 'The stall is under the sunshade.' } },
  telephone: { fr: 'le téléphone', en: 'the telephone', hint: 'luh tay-lay-FON', tip: 'Phone French is the hardest to hear: ask for things to be written down, « Vous pouvez me l\'écrire ? ».', link: { fr: 'Vous pouvez me l\'écrire ?', en: 'Could you write it down for me?' } },
  sonnette: { fr: 'la sonnette', en: 'the desk bell', hint: 'lah soh-NET', tip: 'From « sonner », to ring. A doorbell is also « la sonnette ».', link: { fr: 'Bonjour ! Il y a quelqu\'un ?', en: 'Hello! Is anyone there?' } },
  depliants: { fr: 'les dépliants', g: 'm', en: 'the leaflets', hint: 'lay day-plee-AHN', tip: 'From « déplier », to unfold. A thicker one is « une brochure ».', link: { fr: 'Je peux en prendre un ?', en: 'May I take one?' } },
  fromages: { fr: 'les fromages', g: 'm', en: 'the cheeses', hint: 'lay froh-MAZH', tip: 'Over a thousand French cheeses! Champagne\'s own are « le chaource » (soft, creamy) and « le langres » (strong, orange rind).', link: { fr: 'Quel fromage me conseillez-vous ?', en: 'Which cheese do you recommend?' } },
  departs: { fr: 'le tableau des départs', en: 'the departures board', hint: 'luh tah-BLOH day day-PAR', tip: 'The twin of the airport\'s « tableau des arrivées ». It reads « À l\'heure » (on time), « Retardé » (delayed), « Prévu » (expected). Look for our train at 09:10!', link: { fr: 'Notre train est à l\'heure !', en: 'Our train is on time!' } },
  terrasse: { fr: 'la terrasse', en: 'the terrace', hint: 'lah teh-RASS', tip: 'Outside costs a little more, but you can sit as long as you like over one coffee: nobody will rush you.', link: { fr: 'Au comptoir ou en terrasse ?', en: 'At the counter or on the terrace?' } },
  croissants: { fr: 'les croissants', g: 'm', en: 'the croissants', hint: 'lay krwah-SAHN', tip: '« Croissant » means growing, like the crescent moon. One with chocolate inside: « un pain au chocolat ».', link: { fr: 'Ils sont encore chauds !', en: "They're still warm!" } },
  tablevoisine: { fr: 'la table voisine', en: 'the next table', hint: 'lah TAHBL vwah-ZEEN', tip: 'Terrace tables are close together: you can hardly avoid your neighbours, which makes it the perfect place to practise.', link: { fr: 'Vous êtes en vacances ?', en: 'Are you on holiday?' } },
  casquette: { fr: 'la casquette', en: 'the flat cap', hint: 'lah kas-KET', tip: 'Bernard\'s flat cap is « une casquette plate ». A baseball cap is also « une casquette ».', link: { fr: 'Elle est chic, votre casquette !', en: 'Your cap is smart!' } },
  guirlande: { fr: 'la guirlande lumineuse', en: 'the string of lights', hint: 'lah geer-LAHND lü-mee-NUZ', tip: 'The same « guirlande » as on a Christmas tree.', link: { fr: "C'est joli, ici !", en: "It's lovely here!" } },
  panneau: { fr: 'le panneau', en: 'the sign', hint: 'luh pah-NOH', tip: 'Garage du Moulin: remember the name, Le Moulin turns up again on a signpost in the vines!', link: { fr: 'On rend la voiture ici ?', en: 'Do we bring the car back here?' } },
  paniers: { fr: 'les paniers', g: 'm', en: 'the baskets', hint: 'lay pah-NYAY', link: { fr: 'Elle sort du four !', en: "It's fresh out of the oven!" } },
  caisse: { fr: 'la caisse', en: 'the till', hint: 'lah KESS', tip: 'If you don\'t catch the price, look at the till\'s display, or ask « Pardon, combien ? ».', link: { fr: 'Pardon, combien ?', en: 'Sorry, how much?' } },
  voiture: { fr: 'la voiture', en: 'the car', hint: 'lah vwah-TÜR', tip: 'Theirs is a « deux-chevaux » (a 2CV), the classic French car. « Se garer » = to park.', link: { fr: 'On peut se garer ici ?', en: 'Can we park here?' } },
  croix: { fr: 'la croix verte', en: 'the green cross', hint: 'lah KRWAH VAIRT', tip: 'The sign of every French pharmacy, lit up when it\'s open. At night and on Sundays, a notice on the door gives « la pharmacie de garde », the one on duty.', link: { fr: 'Où est la pharmacie la plus proche ?', en: 'Where is the nearest pharmacy?' } },
  affiche: { fr: "l'affiche", g: 'f', en: 'the poster', hint: 'lah-FEESH', tip: 'The emergency numbers: 15 for an ambulance (le SAMU), 17 police, 18 fire, 112 anywhere in Europe. And 114: by text message, chat or video, for people who are deaf or hard of hearing.', link: { fr: 'En cas d\'urgence, on appelle le 15.', en: 'In an emergency, you call 15.' } },
  // rooms and buildings
  mur: { fr: 'le mur', en: 'the wall', hint: 'luh MÜR', tip: 'A stone wall: « un mur en pierre ». A low garden wall is « un muret ».' },
  muret: { fr: 'le muret', en: 'the low wall', hint: 'luh mü-REH', tip: 'A little « mur » (wall). French makes things small with -et or -ette: « une maisonnette » is a little house.' },
  sol: { fr: 'le sol', en: 'the floor', hint: 'luh SOL', tip: 'A wooden floor is « le parquet ». « Par terre » means on the floor / on the ground.' },
  plafond: { fr: 'le plafond', en: 'the ceiling', hint: 'luh plah-FOHN', tip: 'The d is silent. « Plat » + « fond »: the flat bottom (of the floor above).' },
  poutres: { fr: 'les poutres', g: 'f', en: 'the beams (the timber)', hint: 'lay POOTR', tip: 'One beam is « une poutre »; old beams on show are « des poutres apparentes ». Wood itself is « le bois ».' },
  lampe: { fr: 'la lampe', en: 'the lamp', hint: 'lah LAHMP', tip: 'A hanging lamp is also « une suspension ». The light it gives is « la lumière ».' },
  etagere: { fr: "l'étagère", g: 'f', en: 'the shelf', hint: 'lay-tah-ZHAIR' },
  comptoir: { fr: 'le comptoir', en: 'the counter (the bar)', hint: 'luh kohn-TWAHR', tip: 'A coffee at the bar, « au comptoir », is cheaper than at a table.' },
  plaque: { fr: 'la plaque', en: 'the plaque (the little sign)', hint: 'lah PLAK', tip: 'A big sign or road sign is « un panneau ». On a toilet door look for « Toilettes » or « WC » (said doo-bluh-vay-SAY, or just vay-SAY).' },
  maison: { fr: 'la maison', en: 'the house', hint: 'lah meh-ZOHN', tip: '« À la maison » means at home.' },
  toit: { fr: 'le toit', en: 'the roof', hint: 'luh TWAH', tip: 'The t at the end is silent. These roofs are slate: « l\'ardoise », the same word as the chalkboard.' },
  cheminee: { fr: 'la cheminée', en: 'the chimney', hint: 'lah shuh-mee-NAY', tip: 'Also the fireplace inside.' },
  fenetre: { fr: 'la fenêtre', en: 'the window', hint: 'lah fuh-NETR', tip: 'The ê is where an old s used to be: think "fenestration".' },
  volets: { fr: 'les volets', g: 'm', en: 'the shutters', hint: 'lay voh-LAY', tip: 'Closed at night and in the midday heat. One shutter: « un volet ».' },
  porte: { fr: 'la porte', en: 'the door', hint: 'lah PORT' },
  portefenetre: { fr: 'la porte-fenêtre', en: 'the French window (the glass door)', hint: 'lah port-fuh-NETR', tip: 'Literally a "door-window": a glass door down to the floor, onto a terrace or garden. Plural: « les portes-fenêtres ».' },
  lanterne: { fr: 'la lanterne', en: 'the lantern', hint: 'lah lahn-TAIRN' },
  drapeau: { fr: 'le drapeau', en: 'the flag', hint: 'luh drah-POH', tip: 'Blue, white, red: « bleu, blanc, rouge ». The French flag is « le drapeau tricolore ».' },
  // outdoors
  lune: { fr: 'la lune', en: 'the moon', hint: 'lah LÜN', tip: 'Night is coming: « Bonsoir » from late afternoon, and « Bonne soirée » when you leave.' },
  ciel: { fr: 'le ciel', en: 'the sky', hint: 'luh SYEL', link: { fr: 'Quel beau ciel !', en: 'What a beautiful sky!' } },
  vignes: { fr: 'les vignes', g: 'f', en: 'the vines', hint: 'lay VEEN-yuh', tip: 'One vine: « une vigne ». A whole vineyard is « un vignoble », and the grapes are « le raisin ».' },
  arbre: { fr: "l'arbre", g: 'm', en: 'the tree', hint: 'LARBR' },
  paves: { fr: 'les pavés', g: 'm', en: 'the cobbles', hint: 'lay pah-VAY', tip: 'One cobblestone: « un pavé ». A thick steak or slab of cake can be « un pavé » on a menu too.' },
  geraniums: { fr: 'les géraniums', g: 'm', en: 'the geraniums', hint: 'lay zhay-rah-nee-OM', tip: 'In their « pots de fleurs », flowerpots.' },
  // at the table
  verres: { fr: 'les verres', g: 'm', en: 'the glasses (to drink from)', hint: 'lay VAIR', tip: 'One glass: « un verre ». A wine glass: « un verre à vin ». Glasses you wear are « les lunettes ».', link: { fr: 'Un verre de vin rouge, s\'il vous plaît.', en: 'A glass of red wine, please.' } },
  porteverres: { fr: 'le porte-verres', en: 'the glass rack (the upside-down holder)', hint: 'luh port-VAIR', tip: '« Porte- » + a noun is a holder: « un porte-clés » (key ring), « un porte-monnaie » (coin purse).' },
  flutes: { fr: 'les flûtes', g: 'f', en: 'the champagne flutes', hint: 'lay FLÜT', link: { fr: 'Santé !', en: 'Cheers!' } },
  bouteille: { fr: 'la bouteille', en: 'the bottle', hint: 'lah boo-TAY', link: { fr: 'Une bouteille de champagne', en: 'A bottle of champagne' } },
  cuillere: { fr: 'la cuillère', en: 'the spoon', hint: 'lah kwee-YAIR', tip: 'The fork is « la fourchette », the knife « le couteau ».' },
  plateau: { fr: 'le plateau', en: 'the tray', hint: 'luh plah-TOH', tip: 'A cheese board is « un plateau de fromages ».' },
  serviette: { fr: 'la serviette', en: 'the napkin (the cloth)', hint: 'lah sair-VYET', tip: 'Also a towel. Waiters carry one over the arm.' },
  // the market
  etal: { fr: "l'étal", g: 'm', en: 'the market stall', hint: 'lay-TAL', tip: 'The table the goods are laid out on. The whole stand is also « le stand ».' },
  cagette: { fr: 'la cagette', en: 'the wooden crate', hint: 'lah kah-ZHET' },
  seauzinc: { fr: 'le seau', en: 'the bucket', hint: 'luh SOH', tip: 'Like « le seau à champagne » at the restaurant: the same word, a different bucket.' },
  // the airport
  guichet: { fr: 'le guichet', en: 'the booth (the counter window)', hint: 'luh ghee-SHAY', tip: 'Any service window: at the station, the bank, the post office. « Le guichet est fermé » = the window is closed.' },
  tableau: { fr: 'le tableau', en: 'the painting', hint: 'luh tah-BLOH', tip: 'The same word as the arrivals board, « le tableau des arrivées ». A blackboard is « un tableau » too.' },
  olivier: { fr: "l'olivier", g: 'm', en: 'the olive tree', hint: 'loh-lee-VYAY', tip: 'The olive itself is « une olive ». Fruit trees often end in -ier: « le cerisier » (cherry tree), « le pommier » (apple tree).' },
  passerelle: { fr: 'la passerelle', en: 'the jet bridge (the walkway)', hint: 'lah pass-REL', tip: 'Any footbridge or gangway. « Passer » = to go across.' },
  bureau: { fr: 'le bureau', en: 'the desk', hint: 'luh bü-ROH', tip: 'Also the office. « Un bureau de change » is a currency exchange.' },
  uniforme: { fr: "l'uniforme", g: 'm', en: 'the uniform', hint: 'lü-nee-FORM' },
  roulettes: { fr: 'la valise à roulettes', en: 'the wheeled suitcase', hint: 'lah vah-LEEZ ah roo-LET', tip: '« Les roulettes » are little wheels. Hand luggage is « le bagage à main ».' },
  // the station
  charpente: { fr: 'la charpente', en: 'the roof frame (the iron beams)', hint: 'lah shar-PAHNT', tip: 'Here it\'s iron, « une charpente métallique », typical of old French stations built in Eiffel\'s day.' },
  terminal: { fr: 'le terminal de paiement', en: 'the card machine', hint: 'luh tair-mee-NAL duh pay-MAHN', tip: 'You\'ll hear « Vous pouvez insérer votre carte » (insert your card) or « sans contact » (contactless).' },
  gilet: { fr: 'le gilet', en: 'the waistcoat (vest)', hint: 'luh zhee-LAY', tip: 'A cardigan is also « un gilet ». A life jacket is « un gilet de sauvetage ».' },
  cravate: { fr: 'la cravate', en: 'the tie', hint: 'lah krah-VAT', tip: 'From « Croate »: Croatian soldiers wore them in 17th-century Paris.' },
  banc: { fr: 'le banc', en: 'the bench', hint: 'luh BAHN', tip: 'The c is silent. The same root as « la banque »: the first bankers sat on benches!' },
  // outside the airport
  route: { fr: 'la route', en: 'the road', hint: 'lah ROOT', tip: '« Bonne route ! » = have a good drive. A motorway is « l\'autoroute ».' },
  chariot: { fr: 'le chariot', en: 'the luggage trolley', hint: 'luh shah-RYOH', tip: 'The same word for a supermarket trolley (shopping cart).' },
  phares: { fr: 'les phares', g: 'm', en: 'the headlights', hint: 'lay FAR', tip: '« Un phare » is also a lighthouse.' },
  immatriculation: { fr: "la plaque d'immatriculation", en: 'the number plate', hint: 'lah PLAK dee-mah-tree-kü-lah-SYOHN', tip: 'Usually just « la plaque ». French plates have a blue strip with F for France.' },
  roue: { fr: 'la roue', en: 'the wheel', hint: 'lah ROO', tip: 'The little wheels on a suitcase are « les roulettes ». The steering wheel is « le volant ».' },
  // the hotel
  boiseries: { fr: 'les boiseries', g: 'f', en: 'the wood panelling', hint: 'lay bwahz-REE', tip: 'From « le bois », wood. Painted panelling like this is typical of old French houses.' },
  rideaux: { fr: 'les rideaux', g: 'm', en: 'the curtains', hint: 'lay ree-DOH', tip: 'One curtain: « un rideau ». At the theatre, « le rideau » goes up!' },
  casiercles: { fr: 'le casier à clés', en: 'the key rack (the pigeonholes)', hint: 'luh kah-ZYAY ah KLAY', tip: '« Un casier » is any set of little boxes: the wine rack at the restaurant was « un casier à vin ».' },
  gueridon: { fr: 'le guéridon', en: 'the little round table', hint: 'luh gay-ree-DOHN', tip: 'A small round table on one leg: a very French piece of furniture.' },
  veste: { fr: 'la veste', en: 'the jacket', hint: 'lah VEST', tip: 'Careful: a vest (undershirt) is « un débardeur », and a waistcoat is « un gilet ».' },
  chemisier: { fr: 'le chemisier', en: 'the blouse', hint: 'luh shuh-mee-ZYAY', tip: 'A man\'s shirt is « une chemise ».' },
  rose: { fr: 'la rose', en: 'the rose', hint: 'lah ROZ', tip: 'The colour pink is « rose » too, and so is rosé champagne: « le champagne rosé ».' },
  costume: { fr: 'le costume', en: 'the suit', hint: 'luh koss-TÜM', tip: 'A man\'s suit. A woman\'s suit is « un tailleur ».' },
  // the room
  parquet: { fr: 'le parquet', en: 'the wooden floor', hint: 'luh par-KAY', tip: 'This pattern is « le parquet à chevrons », herringbone. The floor in general is « le sol ».' },
  tapis: { fr: 'le tapis', en: 'the rug', hint: 'luh tah-PEE', tip: 'A fitted carpet is « la moquette ».' },
  couloir: { fr: 'le couloir', en: 'the corridor', hint: 'luh koo-LWAHR', tip: 'From « courir », to run.' },
  nappe: { fr: 'la nappe', en: 'the tablecloth', hint: 'lah NAP', tip: 'A related word came into English: "napkin". A napkin in French is « une serviette ».' },
  clocher: { fr: 'le clocher', en: 'the church spire (the bell tower)', hint: 'luh kloh-SHAY', tip: 'Where the bells, « les cloches », hang. « L\'esprit de clocher » is small-town loyalty.' },
  chaises: { fr: 'les chaises', g: 'f', en: 'the chairs', hint: 'lay SHEZ', tip: 'One chair: « une chaise ». An armchair is « un fauteuil ».' },
  couette: { fr: 'la couette', en: 'the duvet', hint: 'lah KWET', tip: 'Also a ponytail! The green throw on top is « un plaid ».' },
  cartebienvenue: { fr: 'la carte de bienvenue', en: 'the welcome card', hint: 'lah KART duh byan-vuh-NÜ', tip: '« Bienvenue » = welcome. « Bienvenue en Champagne ! »' },
  pyjama: { fr: 'le pyjama', en: 'the pyjamas', hint: 'luh pee-zhah-MAH', tip: 'Singular in French: « un pyjama » is one pair.' },
  tasse: { fr: 'la tasse', en: 'the cup', hint: 'lah TASS', tip: 'With its saucer, « la soucoupe » (the "under-cup"). A flying saucer is « une soucoupe volante »!' },
  jus: { fr: "le jus d'orange", en: 'the orange juice', hint: "luh ZHÜ doh-RAHNZH", tip: 'Freshly squeezed: « une orange pressée ».' },
  cafetiere: { fr: 'la cafetière', en: 'the coffee pot', hint: 'lah kaf-TYAIR', tip: 'Also a coffee maker. A coffee with milk: « un café au lait » or « un café crème ».' },
  confiture: { fr: 'la confiture', en: 'the jam', hint: 'lah kohn-fee-TÜR', tip: 'Strawberry jam: « la confiture de fraises ». Marmalade is « la confiture d\'oranges ».' },
  oeufs: { fr: 'les œufs brouillés', g: 'm', en: 'the scrambled eggs', hint: 'layz UH broo-YAY', tip: 'One egg is « un œuf » (UHF), but « des œufs » loses the f: dayz UH.' },
  serviettes: { fr: 'les serviettes', g: 'f', en: 'the towels', hint: 'lay sair-VYET', tip: 'A bath towel: « une serviette de bain ». The same word is a napkin at the table.' },
  boucles: { fr: "les boucles d'oreilles", g: 'f', en: 'the earrings', hint: "lay BOOKL doh-RAY", tip: '« Une boucle » is a loop (or a curl of hair), « l\'oreille » the ear.' },
  // the cellar (Lesson 8)
  flute: { fr: 'la flûte', en: 'the champagne flute', hint: 'lah FLÜT', tip: 'Tall and slim to keep the bubbles. The wide, shallow glass is « une coupe ».', link: { fr: 'Santé !', en: 'Cheers!' } },
  cardigan: { fr: 'le gilet', en: 'the cardigan', hint: 'luh zhee-LAY', tip: 'The same word as a waistcoat. Knitted: « un gilet en laine » (wool).' },
  blouson: { fr: 'le blouson', en: 'the jacket (a short casual one)', hint: 'luh bloo-ZOHN', tip: 'A smart suit jacket is « une veste ». A leather jacket: « un blouson en cuir ».' },
  // the cheese shop (Lesson 9)
  foulard: { fr: 'le foulard', en: 'the headscarf', hint: 'luh foo-LAR', tip: 'A light scarf for the head or neck. A warm winter scarf is « une écharpe ».' },
  paquet: { fr: 'le paquet', en: 'the parcel (the package)', hint: 'luh pah-KAY', tip: 'Wrapped as a gift: « un paquet-cadeau ». « C\'est pour offrir ? » = is it a gift?' },
  barbe: { fr: 'la barbe', en: 'the beard', hint: 'lah BARB', tip: '« La barbe ! » is also a cheeky way to say "what a bore!".' },
  // people
  cheveux: { fr: 'les cheveux', g: 'm', en: 'the hair', hint: 'lay shuh-VUH', tip: 'Always plural. Red hair: « les cheveux roux »; grey hair: « les cheveux gris ».' },
  lunettes: { fr: 'les lunettes', g: 'f', en: 'the glasses (spectacles)', hint: 'lay lü-NET', tip: 'Always plural, even for one pair. Sunglasses: « les lunettes de soleil ».' },
  montre: { fr: 'la montre', en: 'the watch', hint: 'lah MOHNTR', link: { fr: 'Quelle heure est-il ?', en: 'What time is it?' } },
  sac: { fr: 'le sac à main', en: 'the handbag (purse)', hint: 'luh SAK ah MAN', tip: 'Literally "hand bag". A purse for coins is « un porte-monnaie ».' },
  echarpe: { fr: "l'écharpe", g: 'f', en: 'the scarf', hint: 'lay-SHARP', tip: 'A light silk scarf is also « un foulard ».' },
  trench: { fr: 'le trench', en: 'the trench coat', hint: 'luh TRENSH', tip: 'Borrowed from English. A coat in general: « le manteau »; a raincoat: « l\'imperméable ».' },
  robe: { fr: 'la robe', en: 'the dress', hint: 'lah ROB', tip: 'A dressing gown is « une robe de chambre ».' },
  bottines: { fr: 'les bottines', g: 'f', en: 'the ankle boots', hint: 'lay boh-TEEN', tip: 'Tall boots are « les bottes ».' },
  pull: { fr: 'le pull', en: 'the jumper (sweater)', hint: 'luh PÜL', tip: 'Short for « le pull-over », borrowed from English.' },
  pantalon: { fr: 'le pantalon', en: 'the trousers', hint: 'luh pahn-tah-LOHN', tip: 'Singular in French: « un pantalon » is one pair.' },
  chaussures: { fr: 'les chaussures', g: 'f', en: 'the shoes', hint: 'lay shoh-SÜR', tip: 'One shoe: « une chaussure ». Socks are « les chaussettes ».' },
  tablier: { fr: 'le tablier', en: 'the apron', hint: 'luh tah-blee-YAY' },
  noeud: { fr: 'le nœud papillon', en: 'the bow tie', hint: 'luh NUH pah-pee-YOHN', tip: 'Literally a "butterfly knot".' },
  moustache: { fr: 'la moustache', en: 'the moustache', hint: 'lah moo-STASH', tip: 'Feminine in French, whoever wears it.' },
  // v1.24, the tourist office
  carnet: { fr: 'le carnet', en: 'the notebook', hint: 'luh kar-NAY', tip: 'Also a book of tickets: « un carnet de tickets » on the bus or metro.' },
  carte: { fr: 'la carte', en: 'the card (or the map)', hint: 'lah KART', tip: 'A road map is « une carte routière »; a business card « une carte de visite ». « La carte » is also the menu!' },
  // v1.25, the country lane
  portiere: { fr: 'la portière', en: 'the car door', hint: 'lah por-TYAIR', tip: 'A car door is « une portière »; a house door « une porte ».' },
  chapeau: { fr: 'le chapeau de paille', en: 'the straw hat', hint: 'luh shah-POH duh PIE', tip: 'Plural with an x: « des chapeaux ».' },
  secateur: { fr: 'le sécateur', en: 'the pruning shears', hint: 'luh say-kah-TUR', tip: 'Every vine grower carries one: the vines are pruned by hand in winter.' },
  panier: { fr: 'le panier', en: 'the basket', hint: 'luh pah-NYAY' },
  bottes: { fr: 'les bottes', g: 'f', en: 'the boots (wellies)', hint: 'lay BOT', tip: 'Rubber boots are « des bottes en caoutchouc ».' },
  // v1.26, the garage
  cles: { fr: 'les clés', g: 'f', en: 'the keys', hint: 'lay KLAY', tip: 'One key: « une clé ». « Les clés de la voiture » = the car keys.' },
  bandana: { fr: 'le bandana', en: 'the bandana', hint: 'luh bahn-dah-NAH', tip: 'Also « un foulard » for any scarf tied on the head.' },
  gravier: { fr: 'le gravier', en: 'the gravel', hint: 'luh grah-VYAY' },
  // v1.27, the bakery (and S & J's new summer outfit)
  carrelage: { fr: 'le carrelage', en: 'the tiled floor', hint: 'luh kah-ruh-LAZH', tip: 'One tile: « un carreau ».' },
  mariniere: { fr: 'la marinière', en: 'the Breton striped top', hint: 'lah mah-ree-NYAIR', tip: 'The classic navy-and-white sailor\'s top from Brittany, a French wardrobe staple.' },
  chemise: { fr: 'la chemise', en: 'the shirt', hint: 'lah shuh-MEEZ', tip: 'A man\'s shirt; a woman\'s blouse is « un chemisier ». Linen: « en lin ».' },
  short: { fr: 'le short', en: 'the shorts', hint: 'luh SHORT', tip: 'Borrowed from English, and singular in French: « un short ».' },
  ballerines: { fr: 'les ballerines', g: 'f', en: 'the ballet flats', hint: 'lay bah-luh-REEN' },
  mocassins: { fr: 'les mocassins', g: 'm', en: 'the loafers', hint: 'lay moh-kah-SAN' },
  bleu: { fr: 'le bleu de travail', en: 'the overalls', hint: 'luh BLUH duh trah-VIE', tip: 'Literally "work blue", after the colour. Mechanics\' overalls are always « un bleu ».' },
  // v1.29, the pharmacy and the champagne house (and S & J's dressy outfit)
  rue: { fr: 'la rue', en: 'the street', hint: 'lah RÜ', tip: 'Round your lips for the ü. « Dans la rue » = in the street.' },
  stylo: { fr: 'le stylo', en: 'the pen', hint: 'luh stee-LOH', link: { fr: "Vous pouvez me l'écrire ?", en: 'Could you write it down for me?' } },
  blouse: { fr: 'la blouse blanche', en: 'the white coat', hint: 'lah BLOOZ BLAHNSH', tip: 'A work coat is « une blouse »; a woman\'s blouse is « un chemisier ». A false friend!' },
  arche: { fr: "l'arche", g: 'f', en: 'the arch', hint: 'LARSH', tip: 'A vaulted cellar ceiling is « une voûte ».' },
  ceinture: { fr: 'la ceinture', en: 'the belt', hint: 'lah san-TÜR', tip: 'Also the seat belt: « Attachez votre ceinture ! ».' },
  collier: { fr: 'le collier', en: 'the necklace', hint: 'luh koh-LYAY', tip: 'Gold: « en or ». A dog\'s collar is « un collier » too.' },
  pochette: { fr: 'la pochette', en: 'the clutch bag', hint: 'lah poh-SHET', tip: 'A little « poche » (pocket). Also a pocket square in a jacket.' },
  sandales: { fr: 'les sandales', g: 'f', en: 'the sandals', hint: 'lay sahn-DAL', tip: 'With heels: « à talons ».' },
  // v1.110, the café, the terrace chat and the concierge
  ventilateur: { fr: 'le ventilateur', en: 'the ceiling fan', hint: 'luh vahn-tee-lah-TUR', tip: 'From « le vent », the wind. A ceiling fan is « un ventilateur de plafond ».' },
  portemanteau: { fr: 'le portemanteau', en: 'the coat stand', hint: 'luh port-mahn-TOH', tip: '« Porter » (to carry) + « manteau » (coat). The same word came into English: a portmanteau word carries two words in one.' },
  store: { fr: 'le store', en: 'the awning', hint: 'luh STOR', tip: 'A striped café awning. Indoors, « un store » is a window blind.' },
  fleurs: { fr: 'les fleurs', g: 'f', en: 'the flowers', hint: 'lay FLUR', tip: 'A bunch of flowers is « un bouquet ». Lilies are « des lys », peonies « des pivoines ».' },
  // v1.128: Cliquot in every scene she follows them into (cliquot.js makes her tap shape)
  chien: { fr: 'le chien', en: 'the dog', hint: 'luh SHYAN', tip: 'Our little poodle (« le caniche ») again! A female dog is « une chienne ».' },
};

/* The word page (v1.22, ?lesson=mots or ?lesson=99): every word of the open lessons (their objects plus the bonus
   words in their scenes), by category. A word goes in the first category that lists its id; a few ids mean
   different things in different lessons, so `byFr` (the French) wins over the id. Anything unlisted lands in
   « Autres choses ». Add the ids of each new lesson here. */
const WORD_CATS = {
  byFr: { 'le toit ouvrant': 'voyage', 'le tapis à bagages': 'voyage', 'le tapis': 'maison', 'le chariot à bagages': 'voyage', 'le seau': 'ville', 'le guichet': 'voyage' },
  cats: [
    { id: 'gens', fr: 'Les gens', en: 'People', ids: ['barman', 'voisins', 'concierge', 'maitre', 'chien', 'pharmacien', 'sommeliere', 'hotesse', 'conseiller', 'vigneronne', 'loueuse', 'boulangere', 'serveur', 'serveuse', 'marchande', 'agente', 'guichetier', 'chauffeur', 'receptionniste', 'guide', 'fromagere', 'cheveux', 'barbe', 'moustache'] },
    { id: 'habits', fr: 'Les vêtements', en: 'Clothes and accessories', ids: ['casquette', 'gants', 'peignoirs', 'chaussons', 'uniforme', 'gilet', 'cardigan', 'cravate', 'veste', 'blouson', 'chemisier', 'costume', 'pyjama', 'boucles', 'foulard', 'echarpe', 'trench', 'robe', 'pull', 'pantalon', 'bottines', 'chaussures', 'tablier', 'noeud', 'lunettes', 'montre', 'sac', 'chapeau', 'bottes', 'bandana', 'bleu', 'mariniere', 'chemise', 'short', 'ballerines', 'mocassins', 'blouse', 'ceinture', 'collier', 'pochette', 'sandales', 'casquette', 'clesor'] },
    { id: 'manger', fr: 'Manger et boire', en: 'Food and drink', ids: ['gateau', 'baguettes', 'pains', 'croissants', 'tartelettes', 'eclairs', 'painschocolat', 'plat', 'fraises', 'cerises', 'fromage', 'fromages', 'meule', 'croissants', 'jus', 'confiture', 'oeufs', 'carafe', 'croissant', 'sucre', 'olives', 'tisane'] },
    { id: 'table', fr: 'À table', en: 'At the table', ids: ['table', 'chaise', 'chaises', 'nappe', 'bougie', 'verre', 'verres', 'flute', 'flutes', 'bouteille', 'cuillere', 'couteau', 'plateau', 'serviette', 'tasse', 'cafetiere', 'cloche', 'porteverres', 'gueridon'] },
    { id: 'champagne', fr: 'Le champagne', en: 'Champagne and wine', ids: ['casier', 'seau', 'bouteilles', 'pupitre', 'tonneau', 'voute', 'craie', 'galerie', 'vignes', 'secateur', 'casiers', 'magnums'] },
    { id: 'voyage', fr: 'Le voyage', en: 'Travel', ids: ['passeport', 'tampon', 'file', 'panneau', 'arrivees', 'departs', 'avion', 'passerelle', 'valise', 'valises', 'roulettes', 'chariot', 'billet', 'guichet', 'composteur', 'voie', 'quai', 'train', 'limousine', 'portiere', 'pancarte', 'phares', 'immatriculation', 'roue', 'route', 'trottoir', 'voiture', 'chemin', 'carrefour', 'volant', 'pompe', 'cles', 'garage', 'outils'] },
    { id: 'maison', fr: "L'hôtel et la maison", en: 'Hotel and home', ids: ['reception', 'sonnette', 'registre', 'lustre', 'portrait', 'console', 'portefenetre', 'escalier', 'lit', 'oreiller', 'chevet', 'couette', 'serviettes', 'balcon', 'rideaux', 'boiseries', 'casiercles', 'cartebienvenue', 'couloir', 'parquet', 'tapis', 'mur', 'sol', 'plafond', 'poutres', 'lampe', 'etagere', 'porte', 'fenetre', 'volets', 'plaque', 'tableau', 'bureau', 'charpente', 'horloge', 'telephone', 'ordinateur', 'stylo', 'carnet', 'carte', 'carrelage', 'fenetres', 'arche', 'agenda', 'ventilateur', 'portemanteau', 'fleurs', 'plan', 'tablevoisine', 'machine', 'journal', 'accueil', 'vestiaires', 'piscine', 'transats', 'sauna', 'hammam', 'galets'] },
    { id: 'ville', fr: 'En ville', en: 'Around town and in the shops', ids: ['terrasse', 'store', 'guirlande', 'eglise', 'clocher', 'mairie', 'maison', 'toit', 'cheminee', 'drapeau', 'lanterne', 'affiche', 'auvent', 'banc', 'muret', 'paves', 'rue', 'horloge', 'parasol', 'etal', 'cagette', 'seauzinc', 'balance', 'panier', 'vitrine', 'papier', 'paquet', 'comptoir', 'caisse', 'terminal', 'ardoise', 'horaires', 'depliants', 'village', 'croix', 'gravier', 'sacs', 'clochette', 'paniers', 'medicaments', 'bocaux', 'boite', 'taxi'] },
    { id: 'nature', fr: 'La nature', en: 'Nature and sky', ids: ['soleil', 'lune', 'ciel', 'arbre', 'olivier', 'fleurs', 'bouquet', 'rose', 'lavande', 'geraniums', 'coquelicots', 'orchidee'] },
  ],
  other: { id: 'autres', fr: 'Autres choses', en: 'Other things' },
};

/* The phrase page (v1.120, « Mes phrases »): every À dire phrase of the open lessons, by situation. A phrase goes
   in the first category that lists its French exactly; anything unlisted lands in « Autres phrases ». Add the
   sayIt phrases of each new lesson here (node: every sayIt fr should be in one list). */
const PHRASE_CATS = {
  cats: [
    { id: 'politesse', fr: 'Bonjour et merci', en: 'Hello, thanks and goodbye', list: [
      'Bonsoir, madame !', 'Merci beaucoup !', 'Santé !', "Bonjour ! Oui, c'est nous !", 'Oui, très bon, merci !',
      "Merci, c'est très gentil !", 'Merci, c\'est très gentil.', 'Avec plaisir, merci !', 'Merci ! Quelle belle clé !',
      'Merci beaucoup, vous êtes très gentil !', 'Entrez ! Bonjour, madame !', 'Bonjour, madame Roux !',
      'Enchantés ! Bonne soirée !', "C'était magnifique, merci pour tout !"] },
    { id: 'entendre', fr: 'Pardon ?', en: "When you didn't catch it", list: [
      "Pardon, je n'ai pas bien compris. Pourriez-vous répéter, s'il vous plaît ?",
      "Je n'entends pas très bien. Vous avez une table au calme, s'il vous plaît ?",
      "Pardon, pourriez-vous répéter, s'il vous plaît ?",
      "Pardon, je n'entends pas très bien. Vous pouvez parler un peu plus fort ?",
      "Pardon, je n'entends pas très bien. Vous pouvez me l'écrire ?",
      "Pardon, je n'entends pas très bien. Vous pouvez me montrer sur le plan ?",
      'Pardon, vous pouvez parler un peu plus fort ?', "Pardon ? Je n'entends pas très bien, avec la machine…",
      'Pardon ? Vous pouvez répéter un peu plus fort ?', "Pardon, je n'entends pas très bien. Vous pouvez me montrer ?",
      "Pardon, je n'entends pas très bien. Combien ?",
      "Pardon, je n'entends pas très bien. Plus lentement, s'il vous plaît !"] },
    { id: 'resto', fr: 'Au restaurant et au café', en: 'Restaurant and café', list: [
      "Deux coupes de champagne, s'il vous plaît.", "Pourriez-vous nous apporter la carte, s'il vous plaît ?",
      'Quel est votre plat préféré ici ?', "Où sont les toilettes, s'il vous plaît ?",
      "Tout était délicieux ! L'addition, s'il vous plaît.", 'On paie à la caisse ou à table ?',
      'Par carte. Vous pouvez apporter la machine ?', 'Quel est le plat du jour ?', 'Je vais prendre le plat du jour.',
      'Une entrée à partager, et deux plats.', "À point, s'il vous plaît.", 'Nous avons réservé au nom de B-W.',
      "Bonjour, monsieur ! Un grand crème, s'il vous plaît.", 'Vous faites des flat whites ?',
      "Au comptoir ! Et deux croissants, s'il vous plaît.", 'Je vous dois combien ?', 'Gardez la monnaie !'] },
    { id: 'champagne', fr: 'Le champagne et la cave', en: 'Champagne and the cellars', list: [
      'Quel champagne rosé nous conseillez-vous ?', 'Il fait frais ici !', 'Combien de bouteilles y a-t-il ?',
      'Je peux goûter ?', 'Je sens des notes de brioche.', "C'est quel cépage ?", 'On peut en acheter ?',
      'Quelle belle maison ! Elle date de quand ?', "Le brut, je crois. C'est moins sec ?",
      'Santé ! Des notes de fraise !', 'Vous livrez au Canada ?', 'Parfait, on le prend !',
      "La visite, c'est à quelle heure ?"] },
    { id: 'courses', fr: 'Les courses', en: 'Shops, markets and money', list: [
      "Bonjour, madame ! C'est combien, le kilo ?", "Je voudrais un kilo de fraises, s'il vous plaît.",
      "C'est tout, merci. Ça fait combien ?", "Le marché, c'est quel jour ?", 'Ça coûte combien ?',
      "Qu'est-ce que vous me conseillez ?", 'Lequel est le plus doux ?', "Un petit morceau, s'il vous plaît.",
      'Il se garde combien de temps ?', "Une tradition, s'il vous plaît, pas trop cuite.",
      'Deux croissants et deux pains au chocolat.', "Désolée, je n'ai pas de monnaie.", 'Elle est encore chaude !',
      'Je peux payer par carte ?'] },
    { id: 'hotel', fr: "À l'hôtel", en: 'At the hotel', list: [
      'Bonjour ! Nous avons une réservation au nom de B-W.', 'Le petit-déjeuner est à quelle heure ?',
      'Quel est le code du wifi ?', 'Bonjour, Julien. Pouvez-vous nous réserver une table pour ce soir ?',
      'Pour deux, vers vingt heures.', 'Et un taxi pour demain matin ?', 'À neuf heures et demie.',
      "Pourriez-vous nous apporter un oreiller de plus, s'il vous plaît ?", 'Il nous faut deux serviettes.',
      'La climatisation ne marche pas.', 'Pourriez-vous nous réveiller à sept heures ?', 'Quelle vue magnifique !'] },
    { id: 'route', fr: 'En route', en: 'Getting around', list: [
      'Bonjour, madame ! Voici nos passeports.', 'Nous sommes en vacances. Nous restons une semaine.',
      "Où sont les bagages, s'il vous plaît ?", 'Il nous faut un chariot.', 'Où est la sortie ?', 'On est en France !',
      'Le trajet dure combien de temps ?', "Une limousine ! C'est magnifique !",
      'Excusez-moi, nous cherchons la boulangerie.', "C'est loin ?", 'Tout droit, puis la deuxième rue à gauche.',
      'On peut y aller à pied ?', "L'église est au bout de la rue.",
      "Deux billets pour le train de neuf heures dix, s'il vous plaît.", "Un aller-retour, s'il vous plaît.",
      'Le train part de quelle voie ?', "Le train est à l'heure ?", 'Vite, le train part dans cinq minutes !',
      'Nous avons réservé une deux-chevaux, au nom de B-W.', "L'assurance est comprise ?",
      'Il y a une rayure sur la portière. Vous pouvez la noter ?', 'Le plein est fait ?',
      'On rend la voiture à quelle heure ?', 'Excusez-moi, nous sommes perdus.', "Par où, s'il vous plaît ?",
      "C'est à combien de kilomètres ?", 'Au carrefour, tournez à droite.'] },
    { id: 'temps', fr: "L'heure et les dates", en: 'Times, dates and numbers', list: [
      'Quelle heure est-il ?', 'Mon anniversaire est en août.', 'Il est quatre heures moins le quart.',
      'Nous arrivons le jeudi dix-sept juin.', 'Quel est votre numéro de téléphone ?'] },
    { id: 'bavarder', fr: 'On bavarde', en: 'Small talk', list: [
      'Nous venons du Canada.', "C'est notre premier séjour en Champagne.", 'On le fête en avance !',
      'Je lève mon verre à Stephanie !', 'Tout le plaisir était pour nous !', 'Oui, nous venons du Canada.',
      'Nous avons deux enfants. Et vous ?', "J'adore ! Et je préfère le rosé.", 'Vos vignes sont magnifiques !'] },
    { id: 'sante', fr: 'La santé', en: 'Health', list: [
      "J'ai mal à la tête.", 'Vous avez quelque chose contre le mal de tête ?', 'Je suis allergique à la pénicilline.',
      'Où est la pharmacie la plus proche ?', "J'ai pris un coup de soleil."] },
  ],
  other: { id: 'autres', fr: 'Autres phrases', en: 'Other phrases' },
};

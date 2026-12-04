/* La Champagne: region & history lessons (content). Engine: history.js. Plan: reveal_app/MENU_IDEAS.md §1.
   Rules (the user, 1 Dec 2026):
   - Not just history: the region as it is today too (towns, villages, how champagne is made now, food, festivals,
     the vineyard year). Mix past and present. Chapter ideas: MENU_IDEAS.md §1.
   - v1.73: a chapter uncorks with its week: the « La Champagne » column of ROLLOUT_PLAN (seed_weeks.js) decides which
     week, and the list is the week table in week.js. A chapter with no row there never shows. (`feature` is no longer used.)
   - Small chunks, each with a picture; English first, an EN | FR switch on every chunk.
   - Pictures: a free photo that slowly cross-fades into a painted version (Gemini repaint) and back on a tap.
   - Secrecy, relaxed (the user, 1 Dec): this is the lay of the land, so towns and famous houses may be named. The
     list and chapter ends carry a tongue-in-cheek fine print (« Not all items here are in the final itinerary… »).
     Still never mention the actual bookings (hotels, restaurants, dates) before their reveal.
   Chunk types:
     read     { photo?, paint, credit?, en: { h, t }, fr: { h, t } }
     flip     { emoji, en: { q, a }, fr: { q, a } }
     quiz     { en: { q, options: [{ t, why }], answer }, fr: { … } }   answer = the index of the right option
     truth    { en: { claim, why }, fr: { claim, why }, truth: true | false }   "true or myth?"
     timeline { en: { h, t }, fr: { h, t }, events: [{ year, photo?, paint?, credit?, en: { h, t }, fr: { h, t } }] }
   photo/paint are paths under images/ (images/history/<name>_photo.jpg + <name>_paint.jpg, neutral names: the repo
   is public). The photos are free Wikimedia Commons files (credit = author · licence, shown on the picture). Until
   Gemini has repainted one, `paint` is left out and the photo shows alone ("🎨 painting to come"). */
'use strict';

const HISTORY = [
  {
    id: 'histoire', icon: '📜', feature: '2026-12-29',
    en: { title: 'Two thousand years of bubbles', sub: 'A short history of Champagne' },
    fr: { title: 'Deux mille ans de bulles', sub: 'Une petite histoire de la Champagne' },
    chunks: [
      { type: 'read', photo: 'history/where_photo.jpg', paint: 'history/where_paint.jpg', credit: 'Photo: Pline · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'Where is Champagne?', t: 'About 150 km east of Paris, among gentle hills and rivers, lies one of the most northerly great wine regions in France. Its name comes from the Latin <i>campania</i>: open, rolling countryside.' },
        fr: { h: 'Où est la Champagne ?', t: 'À environ 150 km à l’est de Paris, parmi des collines douces et des rivières, se trouve l’un des grands vignobles les plus au nord de la France. Son nom vient du latin <i>campania</i> : la campagne ouverte et vallonnée.' } },
      { type: 'timeline',
        en: { h: 'Two thousand years in a glass', t: 'Drag along the line to travel through Champagne’s history.' },
        fr: { h: 'Deux mille ans dans une flûte', t: 'Faites glisser le long de la ligne pour voyager dans l’histoire de la Champagne.' },
        events: [
          { year: '~100', photo: 'history/tl_roman_photo.jpg', paint: 'history/tl_roman_paint.jpg', credit: 'Engraving: Louis Figuier, 1873 · CC BY 2.0 · Wikimedia Commons',
            en: { h: 'Roman chalk pits', t: 'The Romans quarry chalk for building stone and leave the first crayères.' },
            fr: { h: 'Les crayères romaines', t: 'Les Romains extraient la craie pour bâtir et laissent les premières crayères.' } },
          { year: '1668', photo: 'history/tl_1668_photo.jpg', paint: 'history/tl_1668_paint.jpg', credit: 'Photo: Manuamarger · CC BY-SA 4.0 · Wikimedia Commons',
            en: { h: 'A monk in the cellar', t: 'Dom Pérignon, a Benedictine monk, becomes cellar master of his abbey and works for decades to make better wine: careful blending, gentle pressing.' },
            fr: { h: 'Un moine à la cave', t: 'Dom Pérignon, moine bénédictin, devient cellérier de son abbaye et travaille des décennies à améliorer le vin : assemblages soignés, pressurage délicat.' } },
          { year: '1728', photo: 'history/tl_1728_photo.jpg', paint: 'history/tl_1728_paint.jpg', credit: 'Jean-François de Troy, Le Déjeuner d’huîtres, 1735 · public domain',
            en: { h: 'Bottles may travel', t: 'The king allows the region’s wine to be shipped in bottles, not only in barrels. The first champagne houses open soon after.' },
            fr: { h: 'Les bouteilles voyagent', t: 'Le roi autorise le transport du vin de la région en bouteilles, et plus seulement en tonneaux. Les premières maisons de champagne ouvrent peu après.' } },
          { year: '1816', photo: 'history/tl_1816_photo.jpg', paint: 'history/tl_1816_paint.jpg', credit: 'Photo: Craig Hatfield · CC BY 2.0 · Wikimedia Commons',
            en: { h: 'The riddling table', t: 'Barbe-Nicole Clicquot, the young widow who ran her late husband’s house (yes, Veuve means widow!), invents the riddling table with her cellar master: bottles turned a little each day, so the sediment slides to the neck. Crystal-clear champagne at last!' },
            fr: { h: 'La table de remuage', t: 'Barbe-Nicole Clicquot, la jeune veuve à la tête de la maison de son défunt mari, invente la table de remuage avec son chef de cave : on tourne les bouteilles un peu chaque jour pour que le dépôt glisse vers le goulot. Enfin un champagne limpide !' } },
          { year: '1890', photo: 'history/tl_1890_photo.png', paint: 'history/tl_1890_paint.jpg', credit: 'Illustration: Pearson Scott Foresman · public domain',
            en: { h: 'The phylloxera plague', t: 'A tiny aphid from America reaches Champagne and destroys its vines. They are replanted on resistant American roots, as they still are today.' },
            fr: { h: 'Le phylloxéra', t: 'Un minuscule puceron venu d’Amérique atteint la Champagne et détruit ses vignes. On les replante sur des racines américaines résistantes, comme encore aujourd’hui.' } },
          { year: '1911', photo: 'history/tl_1911_photo.jpg', paint: 'history/tl_1911_paint.jpg', credit: 'Photo: Agence Rol, 1911 · public domain',
            en: { h: 'The growers’ revolt', t: 'Growers riot against grapes brought in from outside the region. Their anger leads to clear rules on where champagne may come from.' },
            fr: { h: 'La révolte des vignerons', t: 'Les vignerons se révoltent contre les raisins venus d’ailleurs. Leur colère mène à des règles claires sur l’origine du champagne.' } },
          { year: '1914', photo: 'history/tl_1914_photo.jpg', paint: 'history/tl_1914_paint.jpg', credit: 'Photo: Agence Rol · public domain',
            en: { h: 'Life underground', t: 'The front line runs through the region. Families shelter in the chalk cellars, where schools and even chapels carry on deep underground.' },
            fr: { h: 'La vie sous terre', t: 'Le front traverse la région. Les familles s’abritent dans les caves de craie, où des écoles et même des chapelles continuent sous terre.' } },
          { year: '1927', photo: 'history/tl_1927_photo.jpg', paint: 'history/tl_1927_paint.jpg', credit: 'Photo: Pline · CC BY-SA 3.0 · Wikimedia Commons',
            en: { h: 'The map is drawn', t: 'A law fixes the area where champagne grapes may grow: today about 34,000 hectares around some 320 villages.' },
            fr: { h: 'La carte est tracée', t: 'Une loi fixe l’aire où peuvent pousser les raisins de champagne : aujourd’hui environ 34 000 hectares autour de quelque 320 villages.' } },
          { year: '2015', photo: 'history/tl_2015_photo.jpg', paint: 'history/tl_2015_paint.jpg', credit: 'Photo: Superjuju10 · CC BY-SA 3.0 · Wikimedia Commons',
            en: { h: 'World Heritage', t: 'UNESCO lists the Champagne hillsides, houses and cellars as World Heritage.' },
            fr: { h: 'Patrimoine mondial', t: 'L’UNESCO inscrit les coteaux, maisons et caves de Champagne au patrimoine mondial.' } },
        ] },
      { type: 'truth', truth: false,
        en: { claim: 'Dom Pérignon invented champagne.', why: 'Myth, a lovely one! He made great improvements to the wine, but bubbles happened naturally long before, and for years winemakers tried to get rid of them.' },
        fr: { claim: 'Dom Pérignon a inventé le champagne.', why: 'Mythe, et un joli ! Il a beaucoup amélioré le vin, mais les bulles existaient bien avant, et longtemps les vignerons ont essayé de s’en débarrasser.' } },
      { type: 'quiz',
        en: { q: 'Veuve Clicquot: what does “veuve” mean?', answer: 1, options: [
          { t: 'Valley', why: 'That would be “vallée”.' },
          { t: 'Widow', why: 'Yes! Barbe-Nicole Clicquot took over the house when her husband died, aged only 27.' },
          { t: 'Velvet', why: 'That would be “velours”, though the wine is velvety!' } ] },
        fr: { q: 'Veuve Clicquot : que veut dire « veuve » ?', answer: 1, options: [
          { t: 'Une vallée', why: 'Ce serait « vallée ».' },
          { t: 'Une femme dont le mari est mort', why: 'Oui ! Barbe-Nicole Clicquot a pris la tête de la maison à la mort de son mari, à 27 ans seulement.' },
          { t: 'Du velours', why: 'Ce serait « velours », même si le vin est velouté !' } ] } },
      { type: 'quiz',
        en: { q: 'Why do Champagne’s vines grow on American roots?', answer: 2, options: [
          { t: 'American roots give more grapes', why: 'Not the reason: yields are strictly limited anyway.' },
          { t: 'A trade deal with the United States', why: 'No: it was a matter of survival.' },
          { t: 'They resist phylloxera, the aphid that destroyed the vines around 1890', why: 'Yes: the vines were replanted on resistant American rootstock, as they still are.' } ] },
        fr: { q: 'Pourquoi les vignes de Champagne poussent-elles sur des racines américaines ?', answer: 2, options: [
          { t: 'Les racines américaines donnent plus de raisins', why: 'Ce n’est pas la raison : les rendements sont de toute façon strictement limités.' },
          { t: 'Un accord commercial avec les États-Unis', why: 'Non : c’était une question de survie.' },
          { t: 'Elles résistent au phylloxéra, le puceron qui a détruit les vignes vers 1890', why: 'Oui : on a replanté les vignes sur des porte-greffes américains résistants, comme aujourd’hui encore.' } ] } },
    ],
  },
  {
    id: 'craie', icon: '🥂', feature: '2027-01-05',
    en: { title: 'Chalk, climate and bubbles', sub: 'What makes Champagne, Champagne' },
    fr: { title: 'Craie, climat et bulles', sub: 'Ce qui fait la Champagne' },
    chunks: [
      { type: 'read', photo: 'history/chalk_photo.jpg', paint: 'history/chalk_paint.jpg', credit: 'Photo: Géry Parent · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'A sea of chalk', t: 'Some 70 million years ago a warm sea covered the region. The shells of countless tiny sea creatures settled on its floor and became <b>chalk</b>, which now lies just under the vines.' },
        fr: { h: 'Une mer de craie', t: 'Il y a environ 70 millions d’années, une mer chaude recouvrait la région. Les coquilles d’innombrables petites créatures marines se sont déposées au fond et sont devenues de la <b>craie</b>, qui se trouve aujourd’hui juste sous les vignes.' } },
      { type: 'read', photo: 'history/vines_photo.jpg', paint: 'history/vines_paint.jpg', credit: 'Photo: Mustang Joe · CC0 · Wikimedia Commons',
        en: { h: 'Why the vines love it', t: 'Chalk soaks up rain like a sponge and gives it back slowly, so the roots can drink in a dry summer. Its pale surface also reflects the sun’s warmth onto the grapes. The result: wines with a lovely <b>freshness</b>.' },
        fr: { h: 'Pourquoi les vignes l’adorent', t: 'La craie absorbe la pluie comme une éponge et la rend lentement : les racines peuvent boire même en été sec. Sa surface claire renvoie aussi la chaleur du soleil vers les raisins. Résultat : des vins d’une belle <b>fraîcheur</b>.' } },
      { type: 'flip', emoji: '🧽',
        en: { q: 'What does the chalk do for the vines in a dry summer?', a: 'It holds rain like a sponge and gives it back slowly.' },
        fr: { q: 'Que fait la craie pour les vignes pendant un été sec ?', a: 'Elle garde la pluie comme une éponge et la rend lentement.' } },
      { type: 'read', photo: 'history/crayeres_photo.jpg', paint: 'history/crayeres_paint.jpg', credit: 'Photo: Rijksmuseum · CC0 · Wikimedia Commons',
        en: { h: 'Les crayères', t: 'The Romans quarried this chalk, leaving deep pits called <b>crayères</b>. Centuries later, champagne makers dug tunnels between them. Today hundreds of kilometres of cellars keep millions of bottles at a steady 10–12 °C.' },
        fr: { h: 'Les crayères', t: 'Les Romains extrayaient cette craie et laissaient de profonds puits appelés <b>crayères</b>. Des siècles plus tard, les champenois ont creusé des galeries entre eux. Aujourd’hui, des centaines de kilomètres de caves gardent des millions de bouteilles à une température constante de 10 à 12 °C.' } },
      { type: 'quiz',
        en: { q: 'Who first dug the great chalk pits, the crayères?', answer: 1, options: [
          { t: 'Medieval monks', why: 'The monks made wine, but the pits are older.' },
          { t: 'The Romans', why: 'Yes! They quarried the chalk as building stone.' },
          { t: 'The champagne houses, in the 1800s', why: 'They dug the tunnels that link the old pits, but the pits themselves are Roman.' } ] },
        fr: { q: 'Qui a creusé les premiers grands puits de craie, les crayères ?', answer: 1, options: [
          { t: 'Des moines au Moyen Âge', why: 'Les moines faisaient du vin, mais les puits sont plus anciens.' },
          { t: 'Les Romains', why: 'Oui ! Ils extrayaient la craie comme pierre de construction.' },
          { t: 'Les maisons de champagne, au XIXe siècle', why: 'Elles ont creusé les galeries qui relient les anciens puits, mais les puits sont romains.' } ] } },
      { type: 'quiz',
        en: { q: 'At what temperature do the chalk cellars keep the bottles?', answer: 0, options: [
          { t: 'A steady 10–12 °C', why: 'Yes: cool and constant, all year round.' },
          { t: 'Around 0 °C, nearly freezing', why: 'Too cold: the wine would hardly age.' },
          { t: 'Room temperature, about 20 °C', why: 'Too warm for slow, fine ageing.' } ] },
        fr: { q: 'À quelle température les caves de craie gardent-elles les bouteilles ?', answer: 0, options: [
          { t: 'Constante, 10 à 12 °C', why: 'Oui : fraîche et stable toute l’année.' },
          { t: 'Vers 0 °C, presque gelée', why: 'Trop froid : le vin vieillirait à peine.' },
          { t: 'Température ambiante, environ 20 °C', why: 'Trop chaud pour un vieillissement lent et fin.' } ] } },
      { type: 'read', photo: 'history/grapes_photo.jpg', paint: 'history/grapes_paint.jpg', credit: 'Photo: INRA DIST · CC BY 2.0 · Wikimedia Commons',
        en: { h: 'Three grapes', t: 'Almost all champagne comes from three grapes: <b>chardonnay</b> (white, for finesse), <b>pinot noir</b> (black, for body) and <b>meunier</b> (black, for fruit). Most champagnes blend them.' },
        fr: { h: 'Trois cépages', t: 'Presque tout le champagne vient de trois cépages : le <b>chardonnay</b> (blanc, pour la finesse), le <b>pinot noir</b> (noir, pour la structure) et le <b>meunier</b> (noir, pour le fruit). La plupart des champagnes les assemblent.' } },
      { type: 'flip', emoji: '🍇',
        en: { q: '“Blanc de blancs” means…', a: 'A white champagne made only from white grapes: chardonnay.' },
        fr: { q: '« Blanc de blancs » veut dire…', a: 'Un champagne blanc fait uniquement de raisins blancs : le chardonnay.' } },
      { type: 'flip', emoji: '🍷',
        en: { q: '“Blanc de noirs” means…', a: 'A white champagne made from black grapes: pinot noir and/or meunier. The juice is clear; the colour is in the skins.' },
        fr: { q: '« Blanc de noirs » veut dire…', a: 'Un champagne blanc fait de raisins noirs : pinot noir et/ou meunier. Le jus est clair ; la couleur est dans la peau.' } },
      { type: 'quiz',
        en: { q: 'Which of these grapes is white?', answer: 2, options: [
          { t: 'Pinot noir', why: '“Noir” is the clue: a black grape, for body.' },
          { t: 'Meunier', why: 'A black grape, for fruit and roundness.' },
          { t: 'Chardonnay', why: 'Yes: the white grape, and the only one in a blanc de blancs.' } ] },
        fr: { q: 'Lequel de ces cépages est blanc ?', answer: 2, options: [
          { t: 'Le pinot noir', why: '« Noir » est un indice : un raisin noir, pour la structure.' },
          { t: 'Le meunier', why: 'Un raisin noir, pour le fruit et la rondeur.' },
          { t: 'Le chardonnay', why: 'Oui : le raisin blanc, le seul d’un blanc de blancs.' } ] } },
      { type: 'read', photo: 'history/harvest_photo.jpg', paint: 'history/harvest_paint.jpg', credit: 'Photo: Perguillaume · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A cool place to grow grapes', t: 'Champagne is cool, with spring frosts and modest summers, so its grapes ripen slowly and keep plenty of acidity. Too sharp for most still wines, but perfect for bubbles. Every bunch is <b>picked by hand</b>: machines are not allowed.' },
        fr: { h: 'Un climat frais', t: 'La Champagne est fraîche, avec des gelées de printemps et des étés modérés : les raisins mûrissent lentement et gardent beaucoup d’acidité. Trop vif pour la plupart des vins tranquilles, mais parfait pour les bulles. Chaque grappe est <b>cueillie à la main</b> : les machines sont interdites.' } },
      { type: 'truth', truth: false,
        en: { claim: 'Champagne grapes can be harvested by machine if the grower prefers.', why: 'Myth! The rules require whole bunches picked by hand, so the juice stays clear and gentle.' },
        fr: { claim: 'On peut vendanger les raisins de champagne à la machine si le vigneron préfère.', why: 'Mythe ! Le règlement impose des grappes entières cueillies à la main, pour garder un jus clair et délicat.' } },
    ],
  },
];

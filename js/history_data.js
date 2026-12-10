/* La Champagne: region & history lessons (content). Engine: history.js. Plan: reveal_app/MENU_IDEAS.md §1.
   Rules (the user, 1 Dec 2026):
   - Not just history: the region as it is today too (towns, villages, how champagne is made now, food, festivals,
     the vineyard year). Mix past and present. Chapter ideas: MENU_IDEAS.md §1.
   - v1.73: a chapter uncorks with its week: the « La Champagne » column of ROLLOUT_PLAN (seed_weeks.js) decides which
     week, and the list is the week table in week.js. A chapter with no row there never shows. (`feature` is no longer used.)
   - One home per topic (the user, 10 Dec 2026; v1.117): a topic gets full panels in ONE chapter only. Other chapters may
     link to it in a sentence (« Remember… ») but never give it a panel of its own. Inside a chapter, a check panel (quiz,
     flip, true-or-myth) may test a read panel, but two checks never test the same fact. Week 0's overview timeline
     (histoire) previews the later chapters and is the one exception. Before building a chapter, run
     `node tools/history_overlap_audit.js app/GGChampagne/js/history_data.js` and read the top pairs. Audit: HISTORY_OVERLAP_AUDIT.md.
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
     timeline { en: { h, t }, fr: { h, t }, events: [{ year, photo?, paint?, plain?, marks?, credit?, en: { h, t }, fr: { h, t } }] }
     column / section (v1.79): a rock column / a hillside cross-section with tappable layers or zones (see geo1).
     order (v1.81) { layers?, en: { h, t, ok, no }, fr }: « stack the rocks », the chapter's column layers jumbled, to be
       tapped into a stack (no frame to fill); checks itself once all are stacked.
     chart (v1.80) { kind, credit?, start?, en: { h, t }, fr: { h, t }, items?: [{ x, y, lab: 'up'|'down', anchor?, en: { tag, h, t }, fr }] }
       kind 'profile' (pts [[km, m]], xMax, yMax, xStep, yStep, xLabel, yLabel): a river's long profile;
       kind 'trend' (x0, x1 years, y0, y1 days of the year, yTicks, yLabel, pts [[year, day]]): a line over the years;
       kind 'climo' (T[12] °C, P[12] mm, notes { month: { en, fr } }): a climate chart, one tappable item per month.
       v1.89 (sg1): kind 'pies' (pies: [{ en, fr, slices: [{ v %, color, en: { tag, h, t }, fr }] }]), 'bars' (bars: [{ v,
       color, en, fr }], unit), 'label' (lines, spots: a label drawn in code with tappable boxes), 'map' (img: a 1600×900
       picture, dots: plain [x, y], labels, items = tappable villages). See history.js chart().
   Extras on read / timeline events: `plain` (a picture shown as it is, never painted), `diagram: true` (a painting with
   no photo), `marks` (labels, dots, arrows, outlines, lines and svg paths drawn in code over the picture, in a
   1600×900 frame; kinds label, dot, arrow, outline, line, path).
   photo/paint are paths under images/ (images/history/<name>_photo.jpg + <name>_paint.jpg, neutral names: the repo
   is public). The photos are free Wikimedia Commons files (credit = author · licence, shown on the picture). Until
   Gemini has repainted one, `paint` is left out and the photo shows alone ("🎨 painting to come"). */
'use strict';

/* v1.80: the five rivers of PG2's map (OpenStreetMap main stems, © OpenStreetMap contributors, ODbL), as svg paths in
   the 1600×900 frame of images/history/geo2_rivers_map.jpg. Built by a scratchpad script from an Overpass query. */
const GEO2_RIVERS = {
 "Seine": "M1041,846L1041,846M1041,846L1041,846M1041,846L1040,838M1040,838L1035,827M1035,827L1035,827M1035,827L1041,814L1031,800L1030,794L1034,783L1031,779M1031,779L1029,774L1030,769L1021,762L1010,758L1011,744L1008,742M1008,742L1005,740M1005,740L1001,732L998,730L998,728L994,725L996,717L994,714L1003,703M1003,703L1002,697M1002,697L1000,696L1003,697L1005,695M1005,695L1003,694M1003,694L1002,694M1002,694L1002,693M1002,693L995,693M995,693L995,687L990,684L997,679L991,670M991,670L986,663M986,663L985,662M985,662L984,653M984,653L984,648L980,647M980,647L978,646L978,641L975,639L977,635L969,633M969,633L960,624M960,624L958,623M958,623L956,621M956,621L955,615L951,613M951,613L951,612M951,612L950,606L952,601M952,601L953,597M953,597L952,594M952,594L951,593M951,593L950,590L945,588L939,582L926,583L922,581L917,573M917,573L912,574L909,564L900,557L896,557L896,553L893,554M893,554L892,552M892,552L888,547M888,547L888,544L885,542M885,542L883,539M883,539L884,537L879,535L880,534M880,534L878,527M878,527L878,526M878,526L875,524M875,524L875,518L873,518M873,518L873,518M873,518L872,514M872,514L871,513M871,513L871,512M871,512L870,509M870,509L865,506M865,506L860,502M860,502L861,501M861,501L853,495L850,488M850,488L846,486L844,479L837,472L835,466L836,462L831,459L831,455L824,448L825,439L809,431M809,431L780,419M780,419L776,417M776,417L770,422L769,419L764,422L760,421L759,424M759,424L757,425M757,425L748,433L744,431L742,434L738,433L739,435L737,432L735,434L727,432M727,432L726,437L722,438M722,438L721,439M721,439L720,441M720,441L719,442M719,442L718,443M718,443L711,442M711,442L708,444M708,444L708,445M708,445L707,447M707,447L707,446M707,446L704,442L701,444L702,451L692,454L689,458L685,454L682,455M682,455L674,457L673,459M673,459L672,460M672,460L672,461M672,461L670,468L658,471M658,471L658,472M658,472L658,473M658,473L656,473M656,473L652,474L646,470L644,472L643,469L638,470M638,470L637,470M637,470L637,470M637,470L635,471M635,471L609,484M609,484L602,485M602,485L600,483L594,485M594,485L583,481L576,485M576,485L572,484M572,484L570,485M570,485L566,488M566,488L565,489M565,489L564,490M564,490L563,491M563,491L560,492M560,492L556,490L549,491M549,491L549,491M549,491L546,488M546,488L545,486M545,486L543,485M543,485L537,483M537,483L535,485M535,485L531,483M531,483L532,481M451,412L450,411M450,411L450,410M450,410L450,409M450,409L452,397L443,386M443,386L441,384M441,384L441,383M441,383L440,383M440,383L440,382M440,382L431,373M431,373L426,369M426,369L425,367M532,481L533,479M478,432L477,430M477,430L463,423L463,419L468,414L466,411L451,412M434,351L438,350M438,350L439,350M439,350L440,345L435,339M435,339L433,335M433,335L432,333M432,333L432,333M432,333L432,330M432,330L432,330M432,330L432,330M533,479L531,474M531,474L522,475M522,475L520,466L526,457L526,451L520,445L511,447M511,447L510,447M510,447L510,447M510,447L509,447M509,447L509,447M509,447L508,447M508,447L500,443L499,428M499,428L495,425L484,433L478,432M425,367L431,354M431,354L434,351M432,330L432,329M432,329L433,327M433,327L434,324M434,324L434,323M434,323L434,322M434,322L434,322M434,322L433,321M433,321L433,320M433,320L432,320M432,320L431,318M431,318L431,317M431,317L431,316M431,316L431,313M431,313L426,310M426,310L418,301M418,301L416,298M416,298L414,297M414,297L413,297M413,297L412,297M412,297L411,296M411,296L409,295M409,295L409,295M409,295L408,295M408,295L408,295M408,295L402,295M402,295L402,295M402,295L400,295M400,295L399,297M399,297L399,297M399,297L387,311M387,311L383,308M383,308L382,304M382,304L384,293M385,291L397,280M397,280L399,279M399,279L406,274M333,266L329,268M329,268L325,267L323,262M323,262L323,251M323,251L322,246L307,237L274,249M274,249L268,252M268,252L258,253L251,248M251,248L251,246M251,246L242,236M223,227L233,223M233,223L242,219L242,214M242,214L237,210L225,208L210,225L202,224L192,206L170,185L165,176M384,293L385,291M385,291L385,291M367,281L366,283M351,280L352,278M352,278L356,270L369,258L370,252L367,247L361,244L341,246M341,246L340,247M338,250L333,266M406,274L407,274M407,274L409,273M409,273L410,272M410,272L412,264M412,264L400,260M400,260L397,260M397,260L397,260M397,260L393,262M393,262L392,263M392,263L379,273M379,273L377,275M377,275L376,276M376,276L367,281M242,236L227,238L221,236L220,231M366,283L362,291L357,291M357,291L357,291M357,291L356,291M356,291L352,285M352,285L351,280M159,172L156,170M156,170L156,170M156,170L149,167M134,154L126,158L118,151L118,147L128,141L128,123L127,120M127,120L125,118M125,118L122,115M122,115L121,115M121,115L120,115M120,115L120,115M120,115L111,116M111,116L107,117M107,117L81,116L64,123L58,122L57,117M57,117L59,115M59,115L63,112M63,112L78,107M78,107L81,106M81,106L88,103L91,98L87,70M87,70L82,65M82,65L75,62L69,65M69,65L63,72L58,93L52,99L43,100L39,98L37,92L37,81L42,68L39,50L36,46L28,47L22,53L20,60L24,78L17,83L8,78L6,67L10,61L9,53L7,50L-1,47L-2,37L-8,32L-16,31L-27,35L-31,57L-44,68L-53,66L-70,47L-75,46L-82,50M340,247L339,248M339,248L339,248M339,248L338,249M338,249L338,250M220,231L221,230M221,230L222,228M222,228L223,227M165,176L162,173M162,173L162,173M162,173L159,172M149,167L147,163L149,159M138,151L134,154M149,159L162,150L163,144M163,144L162,141M162,141L153,140L138,151M969,633L969,633M9,61L9,61",
 "Marne": "M1209,713L1211,713M1211,713L1211,713M1211,713L1214,712M1214,712L1215,712M1215,712L1216,710M1216,710L1213,693M1213,693L1207,688M1207,688L1207,688M1207,688L1206,688M1206,688L1205,686M1205,686L1205,686M1205,686L1203,685M1203,685L1201,680L1197,679L1194,675L1194,663L1188,654L1186,641L1183,638L1182,632L1178,632L1181,626L1165,620L1164,615M1164,615L1164,610L1160,606L1157,605L1163,600L1161,596L1157,596L1157,590M1157,590L1157,590M1157,590L1155,586L1151,586L1156,583L1152,579L1154,573L1157,572L1155,569L1159,567L1158,563L1160,561L1155,560L1152,555L1148,538L1153,537L1149,530L1156,526L1157,521L1153,516L1147,513L1155,509L1152,505L1154,502L1152,498L1157,497L1156,494L1159,491L1158,487L1160,480L1154,463L1160,457L1157,455L1152,456M1152,456L1150,441L1142,428L1142,423L1135,421L1129,413M1129,413L1129,413M1129,413L1125,401L1127,395L1118,395L1114,390M1114,390L1108,388M1108,388L1105,388M1105,388L1104,387M1104,387L1101,388M1101,388L1098,385M1098,385L1092,393L1088,390L1086,392L1086,389L1081,389L1077,385L1074,386L1070,381L1068,385L1066,382L1061,384L1059,381L1051,388L1049,386L1037,388L1031,383L1025,382L1018,373L1014,373L1015,370L1010,368M1010,368L1012,365L1008,365L1007,360L1002,357L1005,355L1005,342L1001,340L1001,336L998,338L999,333L992,328L992,323L988,319L990,318L989,312L984,309L987,308L986,306L978,301L979,298M979,298L971,291L970,295L964,292L963,284L956,278M956,278L946,267L945,261M945,261L938,248L931,249L927,245L916,242L914,238L913,240L907,238L907,233L901,230L904,228L899,223L895,225L888,222L884,224L884,222L874,223L871,225L870,222L857,224L854,221L853,224L849,225L845,222M845,222L842,221L836,211M836,211L829,214M829,214L828,215L826,214M826,214L816,211M816,211L815,214L809,210M809,210L805,211L797,207L791,208L780,202M780,202L779,201M779,201L767,206L758,204L754,211L749,211L745,216M745,216L744,216M744,216L736,217L734,208L730,205L725,212L715,212M715,212L715,213M715,213L710,222L701,222L690,224L687,239M687,239L686,240M686,240L678,241L679,247L676,251L661,253M661,253L660,253M660,253L657,260L652,249L646,249L642,252M642,252L642,253M642,253L639,258L636,258L639,248L637,242L631,246L630,252M630,252L630,253M630,253L620,262L589,257M589,257L589,257M589,257L588,250L596,250L599,247L596,236L591,234L588,239M588,239L587,240M587,240L585,243L579,243L574,235L572,242L566,244L571,250L572,258L561,266L556,260M556,260L555,257M555,257L554,259M554,259L548,270M548,270L547,272M547,272L547,274M547,274L546,279L543,280L542,276L536,274L535,269M535,269L535,264M535,264L534,261M534,261L533,261M533,261L532,261M532,261L529,262L529,268L525,272L517,271L512,274L513,279L524,278L526,281M526,281L524,285M524,285L505,288M505,288L500,290M500,290L495,292M495,292L493,295M493,295L492,297M492,297L489,297M489,297L483,294M483,294L481,293M481,293L478,294M478,294L475,294M475,294L475,294M475,294L473,294M473,294L473,298L467,298M467,298L464,299M464,299L459,299M459,299L459,299M459,299L459,300M459,300L458,308M458,308L453,308M453,308L447,310M447,310L447,312M447,312L447,312M447,312L448,314M448,314L450,315M450,315L456,316M456,316L458,316M458,316L461,321M461,321L461,324M461,324L457,326L448,325M448,325L447,321M447,321L447,320M447,320L444,316M444,316L443,315M443,315L436,313M436,313L434,313M434,313L431,313M1155,465L1154,464",
 "Aisne": "M1117,252L1112,254L1105,250L1105,247L1109,247L1110,243M1165,262L1154,258L1150,257L1147,260M1147,260L1147,260M1147,260L1145,266M1145,266L1144,267M1144,267L1142,269M1142,269L1141,270M1141,270L1141,270M1141,270L1141,271M1141,271L1141,271M1141,271L1140,275L1136,275M1136,275L1131,273L1126,265M1126,265L1125,249L1119,249L1117,252M1110,243L1109,243M1109,243L1109,243M1109,243L1108,242M1108,242L1108,241M1108,241L1106,239M1106,239L1106,239M1106,239L1106,239M1106,239L1106,238M1106,238L1106,237M1106,237L1106,237M1106,237L1107,237M1107,237L1106,236M1106,236L1106,235M1106,235L1107,234M1107,234L1106,233M1106,233L1108,232M1108,232L1108,232M1108,232L1107,231M1107,231L1105,228L1099,229L1100,224L1096,223M1096,223L1097,221M1097,221L1093,216L1097,214L1091,211L1094,206L1089,205M1089,205L1087,203M1087,203L1087,200M1087,200L1087,197L1081,199L1082,195L1075,188L1081,187L1080,182L1082,177L1079,175L1080,170M1080,170L1080,169M1080,169L1078,166M1078,166L1072,156L1069,149L1071,146M1071,146L1071,146M1071,146L1072,146M1072,146L1074,146M1074,146L1073,142M1073,142L1076,137M1076,137L1072,134L1080,130M1080,130L1081,130M1081,130L1083,127L1083,121M1083,121L1071,116L1056,117L1053,114L1056,113L1056,107L1052,105L1050,102L1052,100L1045,94M1045,94L1044,92M1044,92L1045,91L1041,86L1043,84L1041,84M1041,84L1041,84M1041,84L1038,80M1038,80L1038,79M1038,79L1038,77M1038,77L1038,77M1038,77L1038,74M1038,74L1040,72L1038,73L1035,65L1032,64L1032,58L1030,58L1029,54L1023,53L1023,51M1023,51L1024,45M1024,45L1023,44M1023,44L1017,44L1014,49L1008,47L1007,49L991,40L985,39L977,47L973,44L968,45L967,42L955,43L945,35L940,37L935,33L914,29M914,29L911,29M911,29L909,31M909,31L907,37L893,42M893,42L893,44L888,45L888,48L884,46L882,51L877,51L874,62L865,61L858,70L859,73L856,75L851,72M851,72L847,71M847,71L844,68M844,68L841,67L832,73L831,78L822,80M822,80L815,78M815,78L804,79M804,79L800,81M800,81L799,83M799,83L798,83M798,83L796,85L798,86L794,87M794,87L790,87L789,90M789,90L788,90M788,90L788,90M788,90L784,90M784,90L783,90M783,90L779,85M779,85L777,86M777,86L777,86M777,86L774,86L775,84L772,86M772,86L767,87L763,82L757,84M757,84L755,81M755,81L752,81M752,81L747,83M747,83L746,83M746,83L741,79M741,79L740,79M740,79L737,79M737,79L730,79M730,79L729,79M729,79L725,80M725,80L724,79M724,79L718,76M718,76L716,79M716,79L714,80M714,80L714,80M714,80L713,81M713,81L711,83M711,83L709,85M709,85L708,85M708,85L704,88M704,88L702,90M702,90L700,91M700,91L697,92M697,92L690,92L691,89L688,87M688,87L684,85M684,85L682,82L681,86M681,86L677,89M677,89L675,88M675,88L675,87M675,87L674,83M674,83L674,82M674,82L673,81M673,81L668,83M668,83L663,86L660,84L654,86L648,81L642,80M642,80L640,80M640,80L635,77L617,79M617,79L616,80M616,80L606,81L595,76M595,76L594,76M594,76L577,77M577,77L575,76M575,76L572,75M572,75L569,74M569,74L566,70M566,70L563,66L558,68M558,68L556,67M556,67L550,67M550,67L547,66M547,66L546,66",
 "Aube": "M1149,736L1143,738L1139,734L1138,729M1138,729L1138,728M1138,728L1131,724L1134,710L1130,705L1123,703L1115,698M1115,698L1101,683L1101,679L1097,673L1093,673L1087,669L1081,672L1077,669L1075,672L1071,662L1065,663L1060,659M1060,659L1057,654L1061,644M1061,644L1061,635M1061,635L1058,609L1063,585L1063,576L1057,573L1062,565L1059,564L1058,558L1052,556L1051,553L1041,554M1041,554L1039,554M1041,554L1039,554L1039,548L1034,546L1031,540L1028,541L1024,535L1007,526L1002,512L1000,514L1000,511L996,509L998,507L994,508L989,490L987,488L985,491M985,491L980,492L976,489L977,486L971,482L971,477L959,468L959,462M959,462L957,461M957,461L955,462L949,460L942,442L936,442L931,436L921,437L919,431L915,432L913,427L905,426L901,422M901,422L897,421L894,424M894,424L880,425L875,419L857,414L849,414L842,420L834,417L835,414M849,414L841,412L838,415L833,413M835,414L826,409L824,411L818,407L802,409L799,406L793,411L778,414L776,417",
 "Vesle": "M1011,247L1009,245M1009,245L1009,245M1009,245L1001,243M1001,243L1001,243M1001,243L998,244M998,244L998,244M998,244L994,245M994,245L994,245M994,245L992,245M992,245L992,245M992,245L990,245M990,245L990,245M990,245L989,246M989,246L989,246M989,246L988,246M988,246L988,246M988,246L985,247M985,247L985,247M985,247L984,247M984,247L984,247M984,247L977,248L968,242L966,234L961,229M961,229L961,229M961,229L959,226M959,226L959,226M959,226L954,219L954,210L946,206M946,206L941,202M941,202L940,201M940,201L938,199M938,199L937,199M937,199L936,197M936,197L936,197M936,197L933,194M933,194L933,194M933,194L933,194M933,194L930,192M930,192L930,192M930,192L929,191M929,191L923,189L916,177L906,171M906,171L901,169L898,163M898,163L898,163M898,163L898,163M898,163L891,161M891,161L891,161M891,161L891,161M891,161L889,160M889,160L889,160M889,160L888,160M888,160L888,160M888,160L884,157M884,157L884,157M884,157L877,154M877,154L877,154M877,154L869,150M869,150L869,150M869,150L869,150M869,150L869,150M869,150L869,150M869,150L869,150M869,150L864,147M864,147L864,147M864,147L863,146M863,146L863,146M863,146L863,146M863,146L861,143M861,143L861,143M861,143L860,142M861,143L861,143M860,142L859,142M859,142L859,141M859,141L859,141M859,141L859,141M859,141L857,140M857,140L857,140M857,140L848,137L846,132L842,130M842,130L836,128M836,128L835,129M835,129L816,129L799,120M799,120L791,115M791,115L786,116M786,116L783,116M783,116L763,115L757,119M757,119L750,119M750,119L746,118M746,118L740,108L734,105L732,108M732,108L729,104M729,104L729,104M729,104L726,104M726,104L724,100L721,100L720,96L714,91L717,85L711,83"
};

const HISTORY = [
  {
    id: 'histoire', icon: '📜', feature: '2026-12-29',
    en: { title: 'Two thousand years of bubbles', sub: 'A short history of Champagne' },
    fr: { title: 'Deux mille ans de bulles', sub: 'Une petite histoire de la Champagne' },
    chunks: [
      { type: 'read', photo: 'history/where_photo.jpg', paint: 'history/where_paint.jpg', credit: 'Photo: Pline · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'Where is Champagne?', t: 'About 150 km east of Paris, among gentle hills and rivers, lies one of the most northerly great wine regions in France. Its name comes from the Latin <i>campania</i>: open, rolling countryside. And the name belongs to the place: only sparkling wine made here, under the region’s rules, may be called <b>champagne</b>.' },
        fr: { h: 'Où est la Champagne ?', t: 'À environ 150 km à l’est de Paris, parmi des collines douces et des rivières, se trouve l’un des grands vignobles les plus au nord de la France. Son nom vient du latin <i>campania</i> : la campagne ouverte et vallonnée. Et ce nom appartient au lieu : seul le vin effervescent élaboré ici, selon les règles de la région, peut s’appeler <b>champagne</b>.' } },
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
      // v1.118 (the user, 10 Dec 2026: « Replace all three »): these three cards were the Dom Pérignon myth, « veuve » means
      // widow and the American roots, which bub 3, wom 1/10 and ga 7 now own (one home per topic, HISTORY_OVERLAP_AUDIT.md).
      { type: 'truth', truth: false,
        en: { claim: 'Any sparkling wine made the same way may be called champagne.', why: 'Myth! The name belongs to the place: only wine from the Champagne area, made there under its rules, may be called champagne. Made the same way elsewhere in France, it is a <b>crémant</b>; in Spain, a <b>cava</b>.' },
        fr: { claim: 'Tout vin effervescent fait de la même façon peut s’appeler champagne.', why: 'Mythe ! Le nom appartient au lieu : seul le vin de l’aire de Champagne, élaboré sur place selon ses règles, peut s’appeler champagne. Fait de la même façon ailleurs en France, c’est un <b>crémant</b> ; en Espagne, un <b>cava</b>.' } },
      { type: 'quiz',
        en: { q: 'About how far is Champagne from Paris?', answer: 1, options: [
          { t: 'About 15 km, at the edge of the city', why: 'No: that is still the Paris suburbs.' },
          { t: 'About 150 km east: Reims is about 45 minutes by fast train', why: 'Yes! Close enough for a day trip, far enough to feel like the countryside.' },
          { t: 'About 600 km south, near the Mediterranean', why: 'No: that is Provence. Champagne is one of France’s most northerly vineyards.' } ] },
        fr: { q: 'À quelle distance de Paris se trouve la Champagne ?', answer: 1, options: [
          { t: 'Environ 15 km, aux portes de la ville', why: 'Non : ce serait encore la banlieue parisienne.' },
          { t: 'Environ 150 km à l’est : Reims est à 45 minutes en TGV', why: 'Oui ! Assez près pour y aller pour la journée, assez loin pour se sentir à la campagne.' },
          { t: 'Environ 600 km au sud, près de la Méditerranée', why: 'Non : ce serait la Provence. La Champagne est l’un des vignobles les plus au nord de la France.' } ] } },
      { type: 'quiz',
        en: { q: 'On the timeline, which came first?', answer: 2, options: [
          { t: 'The riddling table', why: 'No: that was 1816, near the middle of the story.' },
          { t: 'The map of Champagne', why: 'No: that was 1927, near the end.' },
          { t: 'The Roman chalk pits', why: 'Yes! About AD 100: the story begins underground, more than 1,500 years before the bubbles.' } ] },
        fr: { q: 'Sur la frise, qu’est-ce qui vient en premier ?', answer: 2, options: [
          { t: 'La table de remuage', why: 'Non : c’était en 1816, vers le milieu de l’histoire.' },
          { t: 'La carte de la Champagne', why: 'Non : c’était en 1927, vers la fin.' },
          { t: 'Les crayères romaines', why: 'Oui ! Vers l’an 100 : l’histoire commence sous terre, plus de 1 500 ans avant les bulles.' } ] } },
    ],
  },
  {
    id: 'craie', icon: '🥂', feature: '2027-01-05',
    en: { title: 'Chalk, climate and bubbles', sub: 'What makes Champagne, Champagne' },
    fr: { title: 'Craie, climat et bulles', sub: 'Ce qui fait la Champagne' },
    chunks: [
      { type: 'read', photo: 'history/chalk_photo.jpg', paint: 'history/chalk_paint.jpg', credit: 'Photo: Géry Parent · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'A sea of chalk', t: 'Some 70 million years ago a warm sea covered the region and laid down the <b>chalk</b> that now lies just under the vines, hundreds of metres of it. What it is made of, and how its layers are stacked, is the story of Physical geography 1. This chapter is about what the chalk does for the wine.' },
        fr: { h: 'Une mer de craie', t: 'Il y a environ 70 millions d’années, une mer chaude recouvrait la région et y a déposé la <b>craie</b> qui se trouve aujourd’hui juste sous les vignes, sur des centaines de mètres. De quoi elle est faite, et comment ses couches s’empilent, c’est l’histoire de Géographie physique 1. Ce chapitre-ci parle de ce que la craie fait pour le vin.' } },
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
        en: { h: 'Three grapes', t: 'Almost all champagne comes from three grapes: <b>chardonnay</b> (white, for finesse), <b>pinot noir</b> (black, for body) and <b>meunier</b> (black, for fruit). Most champagnes blend them. One made only from chardonnay is a <b>blanc de blancs</b> (white from whites); one made only from the black grapes is a <b>blanc de noirs</b> (white from blacks): still white, because their juice is clear and the colour is in the skins.' },
        fr: { h: 'Trois cépages', t: 'Presque tout le champagne vient de trois cépages : le <b>chardonnay</b> (blanc, pour la finesse), le <b>pinot noir</b> (noir, pour la structure) et le <b>meunier</b> (noir, pour le fruit). La plupart des champagnes les assemblent. Fait uniquement de chardonnay, c’est un <b>blanc de blancs</b> ; fait uniquement des raisins noirs, un <b>blanc de noirs</b> : blanc quand même, car le jus est clair et la couleur est dans la peau.' } },
      { type: 'read', photo: 'history/harvest_photo.jpg', paint: 'history/harvest_paint.jpg', credit: 'Photo: Perguillaume · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A cool place to grow grapes', t: 'Champagne is cool, with spring frosts and modest summers, so its grapes ripen slowly and keep plenty of acidity. Too sharp for most still wines, but perfect for bubbles. Every bunch is <b>picked by hand</b>: machines are not allowed.' },
        fr: { h: 'Un climat frais', t: 'La Champagne est fraîche, avec des gelées de printemps et des étés modérés : les raisins mûrissent lentement et gardent beaucoup d’acidité. Trop vif pour la plupart des vins tranquilles, mais parfait pour les bulles. Chaque grappe est <b>cueillie à la main</b> : les machines sont interdites.' } },
      { type: 'quiz',
        en: { q: 'Which of these grapes is white?', answer: 2, options: [
          { t: 'Pinot noir', why: '“Noir” is the clue: a black grape, for body.' },
          { t: 'Meunier', why: 'A black grape, for fruit and roundness.' },
          { t: 'Chardonnay', why: 'Yes: the white grape, and the only one in a blanc de blancs.' } ] },
        fr: { q: 'Lequel de ces cépages est blanc ?', answer: 2, options: [
          { t: 'Le pinot noir', why: '« Noir » est un indice : un raisin noir, pour la structure.' },
          { t: 'Le meunier', why: 'Un raisin noir, pour le fruit et la rondeur.' },
          { t: 'Le chardonnay', why: 'Oui : le raisin blanc, le seul d’un blanc de blancs.' } ] } },
      /* v1.97: the two « blanc » flips in one (the user: craie trimmed to 10) */
      { type: 'flip', emoji: '🍇',
        en: { q: '“Blanc de blancs” or “blanc de noirs”: what’s the difference?', a: 'Blanc de blancs: white champagne made only from white grapes, chardonnay. Blanc de noirs: white champagne made from black grapes, pinot noir and/or meunier; the juice is clear, the colour is in the skins.' },
        fr: { q: '« Blanc de blancs » ou « blanc de noirs » : quelle différence ?', a: 'Blanc de blancs : un champagne blanc fait uniquement de raisins blancs, le chardonnay. Blanc de noirs : un champagne blanc fait de raisins noirs, pinot noir et/ou meunier ; le jus est clair, la couleur est dans la peau.' } },
    ],
  },
  /* v1.79 (4 Dec 2026): Physical geography 1. The user is a geographer: "not all images need to be landscapes": a block
     diagram, a rock column, a microscope view, a cross-section, a soil profile, a satellite view, a fossil, with arrows,
     outlines and labels drawn in code (`marks`). Plan: MENU_IDEAS.md § Geography chapters. */
  {
    id: 'geo1', icon: '🪨', feature: '2027-01-12',
    en: { title: 'Physical geography 1: rocks', sub: 'The layers under Champagne, and how they were laid down' },
    fr: { title: 'Géographie physique 1 : les roches', sub: 'Les couches sous la Champagne, et comment elles se sont déposées' },
    chunks: [
      { type: 'read', photo: 'history/geo_rim_photo.jpg', paint: 'history/geo_rim_paint.jpg', credit: 'Photo: Pline · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'On the rim of the Paris Basin', t: 'From the edge of the Montagne de Reims you look down over a wide, flat plain, with Reims on the horizon. Champagne lies on the eastern rim of the <b>Paris Basin</b>, at about 49° north, close to the northern limit for fine wine. Its 34,000 hectares of vines are spread over five départements, two-thirds of them in the Marne.' },
        fr: { h: 'Au bord du Bassin parisien', t: 'Depuis le rebord de la Montagne de Reims, on domine une vaste plaine, avec Reims à l’horizon. La Champagne se trouve sur la bordure est du <b>Bassin parisien</b>, vers 49° de latitude nord, près de la limite nord des grands vins. Ses 34 000 hectares de vignes s’étendent sur cinq départements, dont les deux tiers dans la Marne.' } },
      { type: 'read', diagram: true, paint: 'history/geo_saucers_paint.jpg',
        marks: [
          { k: 'label', at: [378, 200], en: 'Paris', fr: 'Paris' },
          { k: 'label', at: [1239, 215], en: 'Reims', fr: 'Reims' },
          { k: 'arrow', from: [860, 120], to: [930, 330], en: 'Côte d’Île-de-France', fr: 'Côte d’Île-de-France' },
          { k: 'arrow', from: [1340, 80], to: [1500, 80], en: 'East', fr: 'Est', below: true },
          { k: 'label', at: [420, 440], en: 'Sands', fr: 'Sables', size: 38 },
          { k: 'label', at: [560, 520], en: 'Chalk', fr: 'Craie', size: 38 },
          { k: 'label', at: [560, 620], en: 'Older chalk', fr: 'Craie plus ancienne', size: 38 },
          { k: 'label', at: [700, 790], en: 'Jurassic limestone', fr: 'Calcaire jurassique', size: 34 },
        ],
        en: { h: 'A stack of saucers', t: 'Picture the Paris Basin as a stack of saucers, the smallest on top, centred on Paris. Each saucer is a layer of rock laid down in an ancient sea. Travelling east from Paris, you cross their rims one after another, each one a ridge with a gentle back slope and a steep face turned to the east: a <b>cuesta</b>. Champagne’s vines grow on the face of one of them, the Côte d’Île-de-France.' },
        fr: { h: 'Une pile de soucoupes', t: 'Imaginez le Bassin parisien comme une pile de soucoupes, la plus petite en haut, centrée sur Paris. Chaque soucoupe est une couche de roche déposée dans une mer ancienne. En allant de Paris vers l’est, on franchit leurs rebords l’un après l’autre : chacun forme un relief avec un revers en pente douce et un front abrupt tourné vers l’est, une <b>cuesta</b>. Les vignes de Champagne poussent sur le front de l’une d’elles, la côte d’Île-de-France.' } },
      { type: 'column',
        en: { h: 'The rock column', t: 'Tap a layer. Each one is younger than the one below it, and because they all tilt gently towards Paris, travelling east you step down onto older and older rock.' },
        fr: { h: 'La colonne des roches', t: 'Touchez une couche. Chacune est plus jeune que celle du dessous ; comme elles penchent toutes doucement vers Paris, en allant vers l’est on descend sur des roches de plus en plus anciennes.' },
        layers: [
          { h: 2.2, fill: 'sand', age: { en: '≈ 60–45 million years', fr: '≈ 60–45 millions d’années' },
            en: { short: 'Sands and clays', h: 'Sands, clays and lignite', t: 'The youngest layers, laid down after the chalk sea had gone: sands, clays and <b>lignite</b>, a soft brown coal. They cap the hilltops of the Montagne de Reims and the Côte des Blancs. Their heavy, damp soils are left to <b>forest</b>.' },
            fr: { short: 'Sables et argiles', h: 'Sables, argiles et lignite', t: 'Les couches les plus jeunes, déposées après le départ de la mer de la craie : des sables, des argiles et du <b>lignite</b>, un charbon brun et tendre. Elles coiffent le sommet de la Montagne de Reims et de la Côte des Blancs. Leurs sols lourds et humides sont laissés à la <b>forêt</b>.' } },
          { h: 2.6, fill: 'chalk', age: { en: '≈ 84–72 million years', fr: '≈ 84–72 millions d’années' },
            en: { short: 'Belemnite chalk', h: 'Belemnite chalk', t: 'Chalk full of <b>belemnites</b>, the bullet-shaped fossils of squid-like animals. It lies just under the vines on the slopes, and it’s the chalk the great cellars are dug in.' },
            fr: { short: 'Craie à bélemnites', h: 'La craie à bélemnites', t: 'Une craie pleine de <b>bélemnites</b>, les fossiles en forme de balle d’animaux proches des calmars. Elle se trouve juste sous les vignes des coteaux, et c’est dans cette craie que sont creusées les grandes caves.' } },
          { h: 2.8, fill: 'chalk2', age: { en: '≈ 90–84 million years', fr: '≈ 90–84 millions d’années' },
            en: { short: 'Micraster chalk', h: 'Micraster chalk', t: 'Older chalk, named after a fossil sea urchin, <i>Micraster</i>. It lies deeper under the slopes and spreads east as the great chalk plain, the Champagne crayeuse.' },
            fr: { short: 'Craie à micraster', h: 'La craie à micraster', t: 'Une craie plus ancienne, nommée d’après un oursin fossile, le <i>micraster</i>. Elle se trouve plus profond sous les coteaux et s’étend vers l’est en formant la grande plaine de craie, la Champagne crayeuse.' } },
          { h: 0.9, fill: 'gap', age: { en: '… older chalks and clays …', fr: '… craies et argiles plus anciennes …' } },
          { h: 2.4, fill: 'limestone', age: { en: '≈ 157–152 million years', fr: '≈ 157–152 millions d’années' },
            en: { short: 'Jurassic limestone', h: 'Jurassic limestone and marl', t: 'Much older rock from a warm Jurassic sea: limestones and <b>marls</b> (limy clays) from the Kimmeridgian age. They come to the surface 100 km to the south-east, in the <b>Côte des Bar</b>, just as they do at Chablis in Burgundy.' },
            fr: { short: 'Calcaire jurassique', h: 'Calcaires et marnes du Jurassique', t: 'Une roche bien plus ancienne, venue d’une mer chaude du Jurassique : des calcaires et des <b>marnes</b> (des argiles calcaires) du Kimméridgien. Elles affleurent à 100 km au sud-est, dans la <b>Côte des Bar</b>, comme à Chablis en Bourgogne.' } },
        ] },
      { type: 'read', photo: 'history/geo_oyster_photo.jpg', paint: 'history/geo_oyster_paint.jpg', credit: 'Photo: Servin · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'A little comma-shaped oyster', t: 'The Côte des Bar’s Kimmeridgian rocks are packed with a small oyster shaped like a comma, <i>Exogyra virgula</i>, which lived in a warm, shallow sea about 155 million years ago. Growers there, and at Chablis, find them in their vineyards; this one is on show, set in resin, beside the bottles.' },
        fr: { h: 'Une petite huître en virgule', t: 'Les roches kimméridgiennes de la Côte des Bar sont remplies d’une petite huître en forme de virgule, l’<i>Exogyra virgula</i>, qui vivait dans une mer chaude et peu profonde il y a environ 155 millions d’années. Les vignerons, là-bas comme à Chablis, les trouvent dans leurs vignes ; celle-ci est exposée, prise dans la résine, à côté des bouteilles.' } },
      /* v1.96: label the block diagram (the user, 5 Dec: "add an interactive learning item like drag and drop") */
      { type: 'dragmap', plain: 'history/geo_saucers_paint.jpg',
        targets: [
          { name: { en: 'Paris', fr: 'Paris' }, at: [372, 318] },
          { name: { en: 'Reims', fr: 'Reims' }, at: [1233, 300] },
          { name: { en: 'Steep east face: the vines', fr: 'Front tourné vers l’est : la vigne' }, at: [930, 372] },
          { name: { en: 'Chalk', fr: 'Craie' }, at: [560, 515] },
          { name: { en: 'Jurassic limestone', fr: 'Calcaire jurassique' }, at: [700, 790] } ],
        en: { h: 'Label the saucers', t: 'Drag each label onto its ring (or tap a label, then a ring).', ok: 'All five! The layers dip towards Paris, so going east you climb onto the rim of each saucer in turn, up its steep east-facing <b>cuesta</b>, and onto older and older rock.' },
        fr: { h: 'Légendez les soucoupes', t: 'Faites glisser chaque étiquette sur son cercle (ou touchez une étiquette, puis un cercle).', ok: 'Les cinq ! Les couches plongent vers Paris : en allant vers l’est, on monte tour à tour sur le rebord de chaque soucoupe, par son front de <b>cuesta</b> tourné vers l’est, sur des roches de plus en plus anciennes.' } },
      { type: 'read', plain: 'history/geo_coccolith_photo.jpg', credit: 'Micrograph: Haunost et al. 2021 · CC BY 4.0 · Wikimedia Commons',
        en: { h: 'What chalk is made of', t: 'Under an electron microscope, chalk turns out to be made of <b>coccoliths</b>: tiny plates of calcite shed by microscopic algae like these, each a few thousandths of a millimetre across. In the warm Cretaceous sea, countless billions of them sank to the sea floor and, over millions of years, piled up into hundreds of metres of chalk.' },
        fr: { h: 'De quoi est faite la craie', t: 'Au microscope électronique, la craie se révèle faite de <b>coccolithes</b> : de minuscules plaques de calcite produites par des algues microscopiques comme celles-ci, chacune de quelques millièmes de millimètre. Dans la mer chaude du Crétacé, des milliards et des milliards d’entre elles sont tombées au fond et, en des millions d’années, ont formé des centaines de mètres de craie.' } },
      { type: 'quiz',
        en: { q: 'What is chalk mostly made of?', answer: 1, options: [
          { t: 'Seashells crushed by the waves', why: 'There are a few fossil shells in it, but most of chalk is made of something far smaller.' },
          { t: 'Tiny plates shed by microscopic algae', why: 'Yes! Coccoliths, which piled up for millions of years on the floor of a warm sea.' },
          { t: 'Ash from ancient volcanoes', why: 'No: chalk is almost pure calcite, made by living things, not by volcanoes.' } ] },
        fr: { q: 'De quoi la craie est-elle surtout faite ?', answer: 1, options: [
          { t: 'De coquillages broyés par les vagues', why: 'Elle contient quelques coquilles fossiles, mais l’essentiel de la craie est fait de quelque chose de bien plus petit.' },
          { t: 'De minuscules plaques produites par des algues microscopiques', why: 'Oui ! Des coccolithes, accumulés pendant des millions d’années au fond d’une mer chaude.' },
          { t: 'De cendres d’anciens volcans', why: 'Non : la craie est de la calcite presque pure, faite par des êtres vivants, pas par des volcans.' } ] } },
      { type: 'section', diagram: true, paint: 'history/geo_hillside_paint.jpg',
        en: { h: 'One hillside, cut open', t: 'Drag along the slope, from the hilltop down to the plain.' },
        fr: { h: 'Un versant en coupe', t: 'Faites glisser le long du versant, du sommet jusqu’à la plaine.' },
        zones: [
          { x0: 0, x1: 560,
            en: { short: 'Hilltop', h: 'The hilltop: forest', t: 'The top of the hill is capped by younger sands and clays. Their soils are heavy, damp and cold, so they are left to <b>forest</b>: the woods that crown the Montagne de Reims and the Côte des Blancs.' },
            fr: { short: 'Sommet', h: 'Le sommet : la forêt', t: 'Le haut de la colline est coiffé de sables et d’argiles plus jeunes. Leurs sols sont lourds, humides et froids : on les laisse à la <b>forêt</b>, les bois qui couronnent la Montagne de Reims et la Côte des Blancs.' } },
          { x0: 440, x1: 1100,
            en: { short: 'Slope', h: 'The slope: vines', t: 'Lower down, the chalk comes close to the surface, under a thin mix of soil and chalky debris washed down the slope. It drains well, warms up quickly in the sun, and the roots can go deep: this is where the <b>vines</b> grow.' },
            fr: { short: 'Coteau', h: 'Le coteau : la vigne', t: 'Plus bas, la craie arrive près de la surface, sous un mince mélange de terre et de débris crayeux descendus de la pente. Elle draine bien, se réchauffe vite au soleil, et les racines peuvent descendre profond : c’est là que pousse la <b>vigne</b>.' } },
          { x0: 960, x1: 1340,
            en: { short: 'Foot', h: 'The foot of the slope: villages', t: 'The wine <b>villages</b> line up along the foot of the slope, where the vines meet the plain: close to the vines, without taking up any of their precious slope.' },
            fr: { short: 'Pied', h: 'Le pied du coteau : les villages', t: 'Les <b>villages</b> viticoles s’alignent au pied du coteau, là où la vigne rencontre la plaine : tout près des vignes, sans leur prendre un mètre de pente.' } },
          { x0: 1100, x1: 1600,
            en: { short: 'Plain', h: 'The plain: fields', t: 'Beyond lies the flat chalk plain, the <b>Champagne crayeuse</b>. Its thin soils were once so poor that it was called the « Champagne pouilleuse », the lousy Champagne, good mostly for sheep. Today it is one of France’s great farming areas: wheat, barley, sugar beet and alfalfa.' },
            fr: { short: 'Plaine', h: 'La plaine : les champs', t: 'Au-delà s’étend la plaine de craie, la <b>Champagne crayeuse</b>. Ses sols minces étaient autrefois si pauvres qu’on l’appelait la « Champagne pouilleuse », bonne surtout pour les moutons. C’est aujourd’hui l’une des grandes régions agricoles de France : blé, orge, betterave à sucre et luzerne.' } },
        ] },
      { type: 'order',
        en: { h: 'Stack the rocks', t: 'Someone has dug up the layers and jumbled them. Tap them to stack them back up in the order the sea laid them down: the first one you tap goes at the bottom. Tap a stacked layer to lift it off.',
          ok: 'Oldest at the bottom, youngest on top: each layer was laid down on top of the one before. Geologists call it the <b>law of superposition</b>.',
          no: 'The sea lays each new layer on top of the last, so the oldest rock ends up at the bottom. The layers with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Empilez les roches', t: 'Quelqu’un a déterré les couches et les a mélangées. Touchez-les pour les empiler dans l’ordre où la mer les a déposées : la première touchée va en bas. Touchez une couche empilée pour la retirer.',
          ok: 'La plus ancienne en bas, la plus jeune en haut : chaque couche s’est déposée sur la précédente. Les géologues appellent cela le <b>principe de superposition</b>.',
          no: 'La mer dépose chaque nouvelle couche sur la précédente : la roche la plus ancienne se retrouve donc en bas. Les couches bordées de rouge ne sont pas à leur place : touchez-en une pour la retirer.' } },
    ],
  },
  /* v1.96 (5 Dec 2026): the second half of the old geo1 (the user: 10 pieces max, a timeline or section counts double; "add a bit more learning like [the frost pockets diagram] … an interactive learning item like drag and drop"). New: the witness-hill stages (drawn in code), its quiz, the four areas dragged onto the map. Core ideas the checks test: how a witness hill is left behind; where the four areas are and which is not on chalk. */
  {
    id: 'geo1b', icon: '⛰️', feature: '2027-01-26',
    en: { title: 'Physical geography 2: landscapes', sub: 'Soils, witness hills and the four areas' },
    fr: { title: 'Géographie physique 2 : les paysages', sub: 'Les sols, les buttes témoins et les quatre secteurs' },
    chunks: [
      { type: 'read', photo: 'history/geo_soil_photo.jpg', paint: 'history/geo_soil_paint.jpg', credit: 'Photo: Maciej Szczepańczyk · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A soil profile', t: 'Dig a pit in a Champagne vineyard and you find a thin, dark, stony soil, only a hand or two deep, lying straight on white chalk. Soil scientists call it a <b>rendzina</b>. (This one is in Poland, on the same kind of chalk.) The vine roots push on down through cracks in the chalk, searching for water.' },
        fr: { h: 'Un profil de sol', t: 'Creusez une fosse dans une vigne de Champagne et vous trouverez un sol mince, sombre et caillouteux, d’une ou deux mains d’épaisseur, posé directement sur la craie blanche. Les pédologues l’appellent une <b>rendzine</b>. (Celle-ci est en Pologne, sur le même genre de craie.) Les racines de la vigne descendent par les fissures de la craie, à la recherche de l’eau.' } },
      { type: 'read', photo: 'history/geo_saran_photo.jpg', paint: 'history/geo_saran_paint.jpg', credit: 'Photo: Emmanuel de Martonne · Licence Ouverte · MédiHAL / Wikimedia Commons',
        en: { h: 'Outliers: the witness hills', t: 'As a cuesta wears back, pieces of it can be left standing alone in front of it: <b>outliers</b>, or <i>buttes témoins</i>, « witness hills » that show where the escarpment once stood. The wooded butte de Saran above Cramant is one; the Mont Aimé, at the southern end of the Côte des Blancs, is another. This photograph was taken by <b>Emmanuel de Martonne</b>, one of the founders of French physical geography.' },
        fr: { h: 'Les buttes témoins', t: 'En reculant, une cuesta peut laisser derrière elle des morceaux isolés : des <b>buttes témoins</b>, qui montrent où se trouvait autrefois le front de côte. La butte boisée de Saran, au-dessus de Cramant, en est une ; le mont Aimé, au sud de la Côte des Blancs, en est une autre. Cette photographie a été prise par <b>Emmanuel de Martonne</b>, l’un des fondateurs de la géographie physique française.' } },
      /* v1.96: how a witness hill is left behind, drawn in code (like the frost pockets, the user's favourite) */
      { type: 'chart', credit: 'Diagram drawn for this chapter',
        chart: { kind: 'stages', start: 0, panels: [
          { en: { tag: 'A cuesta', h: '1. A cuesta', t: 'A hard capping layer (sands, clays and limestone) lies on softer chalk. Where it ends, the land drops in a steep slope: the escarpment, the <b>front</b> of the cuesta.' },
            fr: { tag: 'Une cuesta', h: '1. Une cuesta', t: 'Une couche dure (sables, argiles et calcaires) repose sur une craie plus tendre. Là où elle s’arrête, le terrain plonge en pente raide : le front de la cuesta.' } },
          { en: { tag: 'Cut by streams', h: '2. Streams cut into it', t: 'Rain and streams eat into the escarpment. Once they get through the hard cap, the soft chalk below wears away fast, and the front breaks up into spurs.' },
            fr: { tag: 'Entaillée', h: '2. Les ruisseaux l’entaillent', t: 'La pluie et les ruisseaux rongent le front de côte. Une fois la couche dure percée, la craie tendre en dessous s’use vite, et le front se découpe en avancées.' } },
          { en: { tag: 'A witness hill', h: '3. A witness hill', t: 'The escarpment has worn back to the west, but one piece, still protected by its hard cap, stands alone out on the plain: a <b>butte témoin</b>, a witness to where the front once stood. That is the butte de Saran, or the Mont Aimé.' },
            fr: { tag: 'Une butte témoin', h: '3. Une butte témoin', t: 'Le front de côte a reculé vers l’ouest, mais un morceau, toujours protégé par sa couche dure, se dresse seul dans la plaine : une <b>butte témoin</b>, qui montre où passait autrefois le front. C’est la butte de Saran, ou le mont Aimé.' } } ] },
        en: { h: 'How a witness hill is made', t: 'Tap each step. Millions of years, in three pictures.' },
        fr: { h: 'Comment naît une butte témoin', t: 'Touchez chaque étape. Des millions d’années, en trois images.' } },
      { type: 'read', plain: 'history/geo_space_photo.jpg', credit: 'Sentinel-2 cloudless 2016 by EOX IT Services · modified Copernicus Sentinel data · CC BY 4.0',
        marks: [
          { k: 'outline', pts: [[-20, 560], [200, 470], [330, 380], [480, 300], [600, 280], [720, 370], [810, 470], [830, 620], [805, 720], [880, 920], [-20, 920]], at: [470, 640], en: 'Forest', fr: 'Forêt' },
          { k: 'outline', pts: [[738, 205], [800, 196], [850, 230], [846, 292], [796, 312], [752, 282]], at: [800, 170], en: 'Butte de Saran', fr: 'Butte de Saran' },
          { k: 'dot', at: [748, 341], en: 'Cramant', fr: 'Cramant' },
          { k: 'dot', at: [868, 468], en: 'Avize', fr: 'Avize' },
          { k: 'dot', at: [933, 726], en: 'Le Mesnil', fr: 'Le Mesnil' },
          { k: 'label', at: [1010, 800], en: 'Vines', fr: 'Vignes' },
          { k: 'label', at: [1360, 800], en: 'Fields of the plain', fr: 'Champs de la plaine' },
          { k: 'arrow', from: [1420, 120], to: [1560, 120], en: 'East', fr: 'Est', below: true },
        ],
        en: { h: 'Seen from space', t: 'From a satellite, the Côte des Blancs is a set of stripes: dark <b>forest</b> on the hilltop, then the fine mesh of thousands of small <b>vine</b> plots on the chalk slope, then the big rectangles of the <b>fields</b> on the plain. The dark patch at the top is the butte de Saran.' },
        fr: { h: 'Vue de l’espace', t: 'Vue d’un satellite, la Côte des Blancs est faite de bandes : la <b>forêt</b> sombre sur le sommet, puis le fin maillage de milliers de petites parcelles de <b>vigne</b> sur le coteau de craie, puis les grands rectangles des <b>champs</b> de la plaine. La tache sombre en haut, c’est la butte de Saran.' } },
      { type: 'quiz',
        en: { q: 'Why does a witness hill like the butte de Saran still stand above the plain?', answer: 0, options: [
          { t: 'Its hard capping layer protected it while the escarpment wore back', why: 'Yes! The cap shielded the soft chalk below, so this piece was left behind, a witness to where the escarpment once stood.' },
          { t: 'It is an old volcano', why: 'No: there are no volcanoes here. It is made of the same layers as the escarpment.' },
          { t: 'Growers piled up the earth to plant vines', why: 'No: it is a natural hill, millions of years old, and its top is left to forest.' } ] },
        fr: { q: 'Pourquoi une butte témoin comme celle de Saran domine-t-elle encore la plaine ?', answer: 0, options: [
          { t: 'Sa couche dure l’a protégée pendant que le front de côte reculait', why: 'Oui ! La couche dure a protégé la craie tendre en dessous : ce morceau est resté, témoin de l’endroit où passait le front de côte.' },
          { t: 'C’est un ancien volcan', why: 'Non : il n’y a pas de volcans ici. Elle est faite des mêmes couches que le front de côte.' },
          { t: 'Les vignerons ont entassé de la terre pour planter', why: 'Non : c’est une colline naturelle, vieille de millions d’années, et son sommet est laissé à la forêt.' } ] } },
      { type: 'timeline',
        en: { h: 'The four areas', t: 'Drag along the line to visit them.' },
        fr: { h: 'Les quatre grands secteurs', t: 'Faites glisser le long de la ligne pour les visiter.' },
        events: [
          { year: 'Montagne de Reims', tick: 'Montagne', photo: 'history/geo_montagne_photo.jpg', paint: 'history/geo_montagne_paint.jpg', credit: 'Photo: Drouetj92 · CC BY-SA 4.0 · Wikimedia Commons',
            en: { h: 'Not really a mountain', t: 'Not really a mountain by most definitions: its highest point, the Mont Sinaï, is under 300 m, only about 200 m above the plain. It is a wooded <b>plateau</b> between Reims and Épernay, ringed by vines on its slopes, many of them facing north. Mostly pinot noir. The lighthouse at Verzenay, in the middle of the vines, is a museum.' },
            fr: { h: 'Pas vraiment une montagne', t: 'Ce n’est pas vraiment une montagne, au sens habituel : son point culminant, le mont Sinaï, n’atteint pas 300 m, à peine 200 m au-dessus de la plaine. C’est un <b>plateau</b> boisé entre Reims et Épernay, entouré de vignes sur ses pentes, dont beaucoup regardent le nord. Surtout du pinot noir. Le phare de Verzenay, au milieu des vignes, est un musée.' } },
          { year: 'Vallée de la Marne', tick: 'Marne', photo: 'history/geo_marne_photo.jpg', paint: 'history/geo_marne_paint.jpg', credit: 'Photo: INRA DIST · CC BY 2.0 · Wikimedia Commons',
            en: { h: 'A valley through the cuesta', t: 'The Marne cuts west through the cuesta, with vines on both sides of its valley. Near Épernay they grow on chalk; further west, on more clay and sand. Mostly meunier.' },
            fr: { h: 'Une vallée à travers la cuesta', t: 'La Marne traverse la cuesta vers l’ouest, avec des vignes sur les deux versants de sa vallée. Près d’Épernay, elles poussent sur la craie ; plus à l’ouest, sur davantage d’argile et de sable. Surtout du meunier.' } },
          { year: 'Côte des Blancs', tick: 'Blancs', photo: 'history/geo_blancs_photo.jpg', paint: 'history/geo_blancs_paint.jpg', credit: 'Photo: Luc Coekaerts · CC0 · Wikimedia Commons',
            en: { h: 'An escarpment of chalk', t: 'South of Épernay, the steep face of the cuesta turns to the east, with chalk almost at the surface. Chardonnay country: the « blancs » of its name.' },
            fr: { h: 'Un front de côte crayeux', t: 'Au sud d’Épernay, le front abrupt de la cuesta regarde l’est, avec la craie presque à fleur de sol. Le pays du chardonnay : les « blancs » de son nom.' } },
          { year: 'Côte des Bar', tick: 'Bar', photo: 'history/geo_bar_photo.jpg', paint: 'history/geo_bar_paint.jpg', credit: 'Photo: Pmau · CC BY-SA 4.0 · Wikimedia Commons',
            en: { h: 'The odd one out', t: 'About 100 km to the south-east, in the Aube, on older Jurassic limestone and marl, the same rocks as Chablis. Valleys cut by the Seine, the Aube and their tributaries. Mostly pinot noir.' },
            fr: { h: 'À part', t: 'À une centaine de kilomètres au sud-est, dans l’Aube, sur des calcaires et des marnes jurassiques plus anciens, les mêmes roches qu’à Chablis. Des vallées creusées par la Seine, l’Aube et leurs affluents. Surtout du pinot noir.' } },
        ] },
      { type: 'truth', truth: true,
        en: { claim: 'The highest point of the Montagne de Reims is under 300 metres.', why: 'True! Its highest point, the Mont Sinaï, is under 300 m: hardly a mountain. It only looks like one from the flat plain below.' },
        fr: { claim: 'Le point culminant de la Montagne de Reims fait moins de 300 mètres.', why: 'Vrai ! Son point culminant, le mont Sinaï, ne dépasse pas 300 m : pas vraiment une montagne. Elle n’en a l’air que vue de la plaine, en contrebas.' } },
      /* v1.96: drag the four areas onto the map (geo1b_areas_map.jpg = geo2_rivers_map.jpg cropped to x 420–1344, y 80–600, ×1.732) */
      { type: 'dragmap', plain: 'history/geo1b_areas_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
        dots: [
          { at: [762, 99], en: 'Reims', fr: 'Reims', size: 40, anchor: 'end' },
          { at: [727, 246], en: 'Épernay', fr: 'Épernay', size: 40, anchor: 'end' },
          { at: [783, 764], en: 'Troyes', fr: 'Troyes', size: 40, anchor: 'end' } ],
        targets: [
          { name: { en: 'Montagne de Reims', fr: 'Montagne de Reims' }, at: [800, 172] },
          { name: { en: 'Vallée de la Marne', fr: 'Vallée de la Marne' }, at: [430, 300] },
          { name: { en: 'Côte des Blancs', fr: 'Côte des Blancs' }, at: [780, 340] },
          { name: { en: 'Côte des Bar', fr: 'Côte des Bar' }, at: [990, 820] } ],
        en: { h: 'Put the four areas on the map', t: 'Drag each name onto its ring (or tap a name, then a ring).', ok: 'All four! Three of them cluster around Épernay and Reims, on chalk; the Côte des Bar lies far to the south-east, on older Jurassic rock.' },
        fr: { h: 'Placez les quatre secteurs', t: 'Faites glisser chaque nom sur son cercle (ou touchez un nom, puis un cercle).', ok: 'Les quatre ! Trois d’entre eux se serrent autour d’Épernay et de Reims, sur la craie ; la Côte des Bar est loin au sud-est, sur des roches jurassiques plus anciennes.' } },
      { type: 'quiz',
        en: { q: 'Which of Champagne’s four areas is NOT on chalk?', answer: 2, options: [
          { t: 'The Montagne de Reims', why: 'Its vine slopes are on chalk; only the hilltop is capped by sands and clays.' },
          { t: 'The Côte des Blancs', why: 'Chalk almost at the surface: that’s what the chardonnay loves.' },
          { t: 'The Côte des Bar', why: 'Yes! It lies on much older Jurassic limestone and marl, like Chablis.' } ] },
        fr: { q: 'Lequel des quatre secteurs de la Champagne n’est PAS sur la craie ?', answer: 2, options: [
          { t: 'La Montagne de Reims', why: 'Ses coteaux de vigne sont sur la craie ; seul le sommet est coiffé de sables et d’argiles.' },
          { t: 'La Côte des Blancs', why: 'La craie presque à fleur de sol : c’est ce qu’aime le chardonnay.' },
          { t: 'La Côte des Bar', why: 'Oui ! Elle repose sur des calcaires et des marnes jurassiques bien plus anciens, comme à Chablis.' } ] } },
    ],
  },

  /* v1.80: Physical geography 2 (the user, 4 Dec 2026: "physical geography 1 and 2, then social geography 1 and 2").
     Hydrology + climate + a little biogeography. The river map is EOX terrain-light (rivers painted from OpenStreetMap);
     each river lights up from GEO2_RIVERS (OSM main stems, projected to the 1600×900 frame: x = (lon − 0.78) / 6.05 × 1600,
     y = (49.6 − lat) / 2.25 × 900). Charts are drawn in code (type 'chart'). Plan: MENU_IDEAS.md § Geography chapters. */
  {
    id: 'geo2', icon: '💧', feature: '2027-02-09',
    en: { title: 'Physical geography 3: water', sub: 'Rivers, rain and the chalk sponge' },
    fr: { title: 'Géographie physique 3 : l’eau', sub: 'Les rivières, la pluie et l’éponge de craie' },
    chunks: [
      { type: 'timeline',
        en: { h: 'Where the water goes', t: 'Every drop of rain that falls on Champagne ends up in the Seine, and then in the English Channel. Drag along the line to follow each river from its source.' },
        fr: { h: 'Où va l’eau ?', t: 'Chaque goutte de pluie tombée sur la Champagne finit dans la Seine, puis dans la Manche. Faites glisser le long de la ligne pour suivre chaque rivière depuis sa source.' },
        events: [
          { year: 'La Marne', tick: 'Marne', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
            marks: [
              { k: 'path', cls: 'river', d: GEO2_RIVERS.Marne },
              { k: 'dot', at: [1209, 713], en: 'Source', fr: 'Source', size: 36 },
              { k: 'dot', at: [1103, 385], en: 'Saint-Dizier', fr: 'Saint-Dizier', size: 36 },
              { k: 'dot', at: [948, 257], en: 'Châlons', fr: 'Châlons', size: 36 },
              { k: 'dot', at: [840, 222], en: 'Épernay', fr: 'Épernay', size: 36, anchor: 'end' },
              { k: 'dot', at: [432, 312], en: 'Paris', fr: 'Paris', size: 36, anchor: 'end' },
            ],
            en: { h: 'The Marne, champagne’s river', t: 'It rises on the Langres plateau, 423 m up, and flows north-west for 514 km, past Saint-Dizier, Châlons and Épernay, to join the Seine just above Paris, at Charenton. It is the Seine’s longest tributary.' },
            fr: { h: 'La Marne, la rivière du champagne', t: 'Elle naît sur le plateau de Langres, à 423 m d’altitude, et coule vers le nord-ouest sur 514 km, par Saint-Dizier, Châlons et Épernay, pour rejoindre la Seine juste en amont de Paris, à Charenton. C’est le plus long affluent de la Seine.' } },
          { year: 'La Vesle', tick: 'Vesle', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
            marks: [
              { k: 'path', cls: 'river', d: GEO2_RIVERS.Vesle },
              { k: 'dot', at: [1007, 246], en: 'Source', fr: 'Source', size: 36 },
              { k: 'dot', at: [860, 137], en: 'Reims', fr: 'Reims', size: 36 },
              { k: 'dot', at: [709, 82], en: 'Into the Aisne', fr: 'Dans l’Aisne', size: 36, anchor: 'end' },
            ],
            en: { h: 'The Vesle, Reims’s river', t: 'A small chalk river. It rises on the chalk plain at Somme-Vesle, 153 m up, runs 139 km through Reims and Fismes, and flows into the Aisne near Condé-sur-Aisne.' },
            fr: { h: 'La Vesle, la rivière de Reims', t: 'Une petite rivière de la craie. Elle naît dans la plaine crayeuse à Somme-Vesle, à 153 m, traverse Reims puis Fismes sur 139 km et se jette dans l’Aisne près de Condé-sur-Aisne.' } },
          { year: 'L’Aisne', tick: 'Aisne', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
            marks: [
              { k: 'path', cls: 'river', d: GEO2_RIVERS.Aisne },
              { k: 'label', at: [1240, 320], en: 'Argonne', fr: 'Argonne', size: 36 },
              { k: 'dot', at: [1037, 81], en: 'Vouziers', fr: 'Vouziers', size: 36 },
              { k: 'dot', at: [673, 88], en: 'Soissons', fr: 'Soissons', size: 36, anchor: 'end' },
              { k: 'dot', at: [541, 73], en: 'Compiègne', fr: 'Compiègne', size: 36, anchor: 'end' },
            ],
            en: { h: 'The Aisne, from the Argonne', t: 'It rises in the Argonne forest and flows about 356 km, north-west to Vouziers, then west past Soissons, into the Oise at Compiègne. The Oise carries its water, and the Vesle’s, on to the Seine below Paris.' },
            fr: { h: 'L’Aisne, venue de l’Argonne', t: 'Elle naît dans la forêt d’Argonne et coule sur environ 356 km, vers le nord-ouest jusqu’à Vouziers, puis vers l’ouest par Soissons, jusqu’à l’Oise à Compiègne. L’Oise porte son eau, et celle de la Vesle, jusqu’à la Seine en aval de Paris.' } },
          { year: 'L’Aube', tick: 'Aube', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
            marks: [
              { k: 'path', cls: 'river', d: GEO2_RIVERS.Aube },
              { k: 'dot', at: [1146, 746], en: 'Source', fr: 'Source', size: 36 },
              { k: 'dot', at: [1038, 547], en: 'Bar-sur-Aube', fr: 'Bar-sur-Aube', size: 36 },
              { k: 'dot', at: [777, 421], en: 'Into the Seine', fr: 'Dans la Seine', size: 36, anchor: 'end' },
            ],
            en: { h: 'The Aube, through the Côte des Bar', t: 'It also rises on the Langres plateau, near Praslay, about 380 m up, and flows 249 km north-west, past Bar-sur-Aube and its vineyards, into the Seine at Marcilly-sur-Seine.' },
            fr: { h: 'L’Aube, à travers la Côte des Bar', t: 'Elle aussi naît sur le plateau de Langres, près de Praslay, vers 380 m, et coule sur 249 km vers le nord-ouest, par Bar-sur-Aube et ses vignes, jusqu’à la Seine à Marcilly-sur-Seine.' } },
          { year: 'La Seine', tick: 'Seine', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
            marks: [
              { k: 'path', cls: 'river', d: GEO2_RIVERS.Seine },
              { k: 'dot', at: [1041, 846], en: 'Source', fr: 'Source', size: 36 },
              { k: 'dot', at: [950, 595], en: 'Bar-sur-Seine', fr: 'Bar-sur-Seine', size: 36 },
              { k: 'dot', at: [871, 521], en: 'Troyes', fr: 'Troyes', size: 36, anchor: 'end' },
              { k: 'dot', at: [416, 297], en: 'Paris', fr: 'Paris', size: 36, anchor: 'end' },
              { k: 'arrow', from: [300, 150], to: [120, 70], en: 'To the Channel', fr: 'Vers la Manche', below: true },
            ],
            en: { h: 'The Seine, where it all ends up', t: 'It rises at Source-Seine in Burgundy, 446 m up, and runs 775 km, through Bar-sur-Seine and Troyes, then Paris, to the English Channel at Le Havre. A geographer’s detail: the Seine, the Aube and the Marne all rise on the same plateau, the Langres plateau, a few dozen kilometres apart.' },
            fr: { h: 'La Seine, où tout finit', t: 'Elle naît à Source-Seine, en Bourgogne, à 446 m, et parcourt 775 km, par Bar-sur-Seine et Troyes, puis Paris, jusqu’à la Manche au Havre. Un détail de géographe : la Seine, l’Aube et la Marne naissent toutes sur le même plateau, le plateau de Langres, à quelques dizaines de kilomètres les unes des autres.' } },
        ] },
      { type: 'chart', credit: 'Heights: Wikipedia (SANDRE, IGN) · distances measured on OpenStreetMap',
        chart: { kind: 'profile', xMax: 520, yMax: 450, xStep: 100, yStep: 100,
          xLabel: { en: 'Distance from the source (km)', fr: 'Distance depuis la source (km)' }, yLabel: { en: 'Height (m)', fr: 'Altitude (m)' },
          pts: [[0, 423], [114, 181], [150, 123], [203, 92], [249, 79], [300, 68], [355, 59], [440, 39], [514, 29]] },
        en: { h: 'The Marne’s long profile', t: 'Tap a point. A river’s long profile is its height above the sea, all the way from source to mouth: steep at first, then almost flat.' },
        fr: { h: 'Le profil en long de la Marne', t: 'Touchez un point. Le profil en long d’une rivière, c’est son altitude de la source à l’embouchure : raide au début, puis presque plat.' },
        items: [
          { x: 0, y: 423, anchor: 'start', en: { tag: 'Source', h: 'The source: 423 m', t: 'High on the Langres plateau. In its first 150 km, as far as Saint-Dizier, the young Marne drops about 300 m.' }, fr: { tag: 'Source', h: 'La source : 423 m', t: 'Tout en haut du plateau de Langres. Sur ses 150 premiers kilomètres, jusqu’à Saint-Dizier, la jeune Marne descend d’environ 300 m.' } },
          { x: 150, y: 123, en: { tag: 'Saint-Dizier', h: 'Saint-Dizier: 150 km', t: 'The end of the steep part. From here to Paris, more than 350 km, the Marne drops less than 100 m.' }, fr: { tag: 'Saint-Dizier', h: 'Saint-Dizier : 150 km', t: 'La fin de la partie raide. D’ici à Paris, plus de 350 km, la Marne descend de moins de 100 m.' } },
          { x: 300, y: 68, lab: 'down', en: { tag: 'Épernay', h: 'Épernay: 300 km', t: 'Here the Marne is only about 40 m higher than where it meets the Seine, more than 200 km further on. With so gentle a slope it winds in wide meanders, and barges can use it.' }, fr: { tag: 'Épernay', h: 'Épernay : 300 km', t: 'Ici, la Marne n’est qu’à une quarantaine de mètres au-dessus de son confluent avec la Seine, à plus de 200 km. Avec une pente aussi douce, elle dessine de larges méandres, et les péniches peuvent y naviguer.' } },
          { x: 514, y: 29, anchor: 'end', en: { tag: 'Paris', h: 'Charenton: into the Seine', t: '514 km from its source, 29 m above sea level, the Marne flows into the Seine just upstream of Paris.' }, fr: { tag: 'Paris', h: 'Charenton : dans la Seine', t: 'À 514 km de sa source, à 29 m d’altitude, la Marne se jette dans la Seine juste en amont de Paris.' } },
        ] },
      { type: 'read', photo: 'history/geo2_meanders_photo.jpg', paint: 'history/geo2_meanders_paint.jpg', credit: 'Autochrome: Georges Chevalier, 1915 · Musée Albert-Kahn · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A winter morning in 1915', t: 'Between Château-Thierry and Épernay, the Marne winds in wide meanders through the cuesta, with fields and vines on the slopes above. This autochrome, an early colour photograph, was taken at Troissy on 25 February 1915, in the first winter of the Great War, by Georges Chevalier. He was on a mission for Albert Kahn’s « Archives of the Planet » with <b>Jean Brunhes</b>, one of the founders of human geography.' },
        fr: { h: 'Un matin d’hiver, en 1915', t: 'Entre Château-Thierry et Épernay, la Marne serpente en larges méandres à travers la cuesta, avec des champs et des vignes sur les coteaux. Cet autochrome, l’une des premières photographies en couleurs, a été pris à Troissy le 25 février 1915, pendant le premier hiver de la Grande Guerre, par Georges Chevalier. Il était en mission pour les « Archives de la Planète » d’Albert Kahn avec <b>Jean Brunhes</b>, l’un des fondateurs de la géographie humaine.' } },
      /* v1.92 (the user, 5 Dec): a reinforcement early in the chapter: drag the river names onto the map (slide 4) */
      { type: 'dragmap', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
        dots: [
          { at: [432, 312], en: 'Paris', fr: 'Paris', size: 36, anchor: 'end' },
          { at: [860, 137], en: 'Reims', fr: 'Reims', size: 36, anchor: 'end' },
          { at: [840, 222], en: 'Épernay', fr: 'Épernay', size: 36, anchor: 'end' },
          { at: [871, 521], en: 'Troyes', fr: 'Troyes', size: 36, anchor: 'end' } ],
        targets: [
          { name: { en: 'Marne', fr: 'la Marne' }, d: GEO2_RIVERS.Marne, near: [530, 245] },
          { name: { en: 'Vesle', fr: 'la Vesle' }, d: GEO2_RIVERS.Vesle, near: [960, 215] },
          { name: { en: 'Aisne', fr: 'l’Aisne' }, d: GEO2_RIVERS.Aisne, near: [1075, 150] },
          { name: { en: 'Aube', fr: 'l’Aube' }, d: GEO2_RIVERS.Aube, near: [900, 580] },
          { name: { en: 'Seine', fr: 'la Seine' }, d: GEO2_RIVERS.Seine, near: [250, 220] } ],
        en: { h: 'Name the rivers', t: 'Drag each name onto its river (or tap a name, then a ring).', ok: 'All five! And whichever river it falls into, every drop of rain on Champagne ends up in the <b>Seine</b>, and then in the <b>English Channel</b>.' },
        fr: { h: 'Nommez les rivières', t: 'Faites glisser chaque nom sur sa rivière (ou touchez un nom, puis un cercle).', ok: 'Les cinq ! Et quelle que soit la rivière, chaque goutte de pluie tombée sur la Champagne finit dans la <b>Seine</b>, puis dans la <b>Manche</b>.' } },
      { type: 'read', diagram: true, paint: 'history/geo2_sponge_paint.jpg',
        marks: [
          { k: 'arrow', from: [721, 246], to: [547, 600], bend: -30, en: 'Rain soaks in', fr: 'La pluie s’infiltre' },
          { k: 'label', at: [1372, 565], en: 'Chalk', fr: 'Craie', size: 38 },
          { k: 'label', at: [384, 800], en: 'Chalk soaked with water', fr: 'Craie gorgée d’eau', size: 38 },
          { k: 'arrow', from: [1270, 815], to: [1320, 655], en: 'Water table', fr: 'Nappe phréatique', below: true },
          { k: 'arrow', from: [720, 815], to: [950, 672], bend: 20, en: 'Fed from below', fr: 'Alimentée par en dessous', below: true },
        ],
        en: { h: 'Rivers fed from below', t: 'Remember the chalk sponge that keeps the vines going through a dry summer? Underground, it does the same for the rivers. Rain on the chalk plain hardly runs off: it soaks straight in. Chalk is full of tiny pores and cracks, and lower down it is soaked with water; the top of that wet zone is the <b>water table</b>. The chalk lets the water out slowly, so chalk rivers like the Vesle are fed from below and keep flowing through dry summers. That is also why the plain has so few streams, and <b>dry valleys</b> that only run after very heavy rain. There are no high mountains and no snowfields here: Champagne’s rivers are <b>fed by rain</b>, much of it stored in the chalk and given back from below.' },
        fr: { h: 'Des rivières nourries par en dessous', t: 'Vous vous souvenez de l’éponge de craie qui aide les vignes à passer un été sec ? Sous terre, elle fait la même chose pour les rivières. Sur la plaine de craie, la pluie ruisselle à peine : elle s’infiltre aussitôt. La craie est pleine de pores et de fissures minuscules, et plus bas elle est gorgée d’eau ; le haut de cette zone saturée, c’est la <b>nappe phréatique</b>. La craie rend l’eau lentement : les rivières de la craie, comme la Vesle, sont alimentées par en dessous et coulent même pendant les étés secs. C’est aussi pourquoi la plaine a si peu de ruisseaux, et des <b>vallées sèches</b> qui ne coulent qu’après de très fortes pluies. Ici, ni hautes montagnes ni neiges éternelles : les rivières de Champagne sont <b>alimentées par la pluie</b>, en grande partie stockée dans la craie et rendue par en dessous.' } },
      /* v1.96: the Marne's highs and lows (a rain-fed river): Wikipedia FR « Marne (rivière) », Banque Hydro H5841020 */
      { type: 'chart', credit: 'Data: Banque Hydro, the Marne at Gournay-sur-Marne, 1974–2008 (via Wikipedia)',
        chart: { kind: 'bars', start: 0, unit: { en: 'm³/s', fr: 'm³/s' }, bars: [
          { v: 183, color: '#6FA8D6', en: { tag: 'Winter (Dec–Apr)', h: 'Winter: up to 183 m³/s', t: 'From December to April the Marne carries 143 to 183 cubic metres a second: the season of rain, when the soaked chalk and soils overflow into the rivers. Not snow-melt: the high water comes in winter, not in late spring.' }, fr: { tag: 'Hiver (déc.–avr.)', h: 'L’hiver : jusqu’à 183 m³/s', t: 'De décembre à avril, la Marne débite de 143 à 183 mètres cubes par seconde : la saison des pluies, quand la craie et les sols gorgés d’eau débordent dans les rivières. Pas la fonte des neiges : les hautes eaux arrivent en hiver, pas à la fin du printemps.' } },
          { v: 110, color: '#8DB8D8', en: { tag: 'Year’s average', h: 'On average: 110 m³/s', t: 'The average flow over the year, near Paris: 110 cubic metres every second, from a catchment of 12,660 km².' }, fr: { tag: 'Moyenne', h: 'En moyenne : 110 m³/s', t: 'Le débit moyen sur l’année, près de Paris : 110 mètres cubes à chaque seconde, pour un bassin de 12 660 km².' } },
          { v: 56, color: '#E8C872', en: { tag: 'August', h: 'August: 56 m³/s', t: 'The lowest month. The plants drink most of the summer rain, but the chalk keeps giving back its stored water, so the river never dries up (and the Lac du Der adds more).' }, fr: { tag: 'Août', h: 'Août : 56 m³/s', t: 'Le mois le plus bas. Les plantes boivent l’essentiel de la pluie d’été, mais la craie continue de rendre son eau : la rivière ne s’assèche jamais (et le lac du Der en ajoute).' } },
          { v: 20, color: '#F08A6C', en: { tag: 'A dry spell', h: 'A dry spell: down to 20 m³/s', t: 'In a dry year (one in five), the flow can drop to about 20 m³/s for a few days.' }, fr: { tag: 'Sécheresse', h: 'Une sécheresse : jusqu’à 20 m³/s', t: 'Une année sèche (une sur cinq), le débit peut tomber vers 20 m³/s pendant quelques jours.' } },
          { v: 550, color: '#2E6E9E', en: { tag: 'Flood, April 1983', h: 'A flood: 550 m³/s', t: 'The record at Gournay: 550 m³/s on 1 April 1983, five times the average. Winter and spring floods like this are why the Lac du Der was built.' }, fr: { tag: 'Crue, avril 1983', h: 'Une crue : 550 m³/s', t: 'Le record à Gournay : 550 m³/s le 1<sup>er</sup> avril 1983, cinq fois la moyenne. Ce sont ces crues d’hiver et de printemps qui ont fait construire le lac du Der.' } } ] },
        en: { h: 'The Marne’s highs and lows', t: 'Tap a bar. How much water the Marne carries near Paris, in cubic metres a second.' },
        fr: { h: 'Les hautes et basses eaux de la Marne', t: 'Touchez une barre. Combien d’eau la Marne porte près de Paris, en mètres cubes par seconde.' } },
      { type: 'read', photo: 'history/geo2_der_photo.jpg', paint: 'history/geo2_der_paint.jpg', credit: 'Photo: Robin Chubret · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'Taming the Marne', t: 'Paris floods when the Marne and the Seine rise in winter. So in 1974 a huge reservoir was filled beside the Marne, near Saint-Dizier: the <b>Lac du Der-Chantecoq</b>, about 4,800 hectares of water. A canal fills it from the river during the winter floods, and it gives the water back in summer, when the Marne runs low. Three villages disappeared under it; the church of Champaubert, at the water’s edge, is what remains. Today it is also one of Europe’s great stopovers for migrating <b>cranes</b>: tens of thousands every autumn.' },
        fr: { h: 'Dompter la Marne', t: 'Paris est inondé quand la Marne et la Seine montent en hiver. Alors, en 1974, un immense réservoir a été mis en eau à côté de la Marne, près de Saint-Dizier : le <b>lac du Der-Chantecoq</b>, environ 4 800 hectares d’eau. Un canal le remplit avec l’eau de la rivière pendant les crues d’hiver, et il la rend en été, quand la Marne est basse. Trois villages ont disparu sous ses eaux ; l’église de Champaubert, au bord de l’eau, en est le souvenir. C’est aussi aujourd’hui l’une des grandes haltes d’Europe pour les <b>grues cendrées</b> en migration : des dizaines de milliers chaque automne.' } },
      /* v1.92 (the user, 5 Dec): test the core idea, rain-fed rivers fed from below, not snow-melt */
      { type: 'quiz',
        en: { q: 'Where do the Vesle and Champagne’s other chalk rivers get most of their water?', answer: 1, options: [
          { t: 'Melting snow from the Alps', why: 'No: there are no high mountains or snowfields anywhere near. That is the Rhône or the Rhine, not the Seine’s rivers.' },
          { t: 'Rain, stored in the chalk and given back from below', why: 'Yes! The chalk soaks up the rain like a sponge and lets it out slowly, so the rivers keep flowing even in a dry summer.' },
          { t: 'Water pumped up from the sea', why: 'No: the water comes down from the sky, not up from the sea.' } ] },
        fr: { q: 'D’où la Vesle et les autres rivières de la craie tirent-elles l’essentiel de leur eau ?', answer: 1, options: [
          { t: 'De la fonte des neiges des Alpes', why: 'Non : il n’y a ni hautes montagnes ni neiges éternelles à proximité. Ça, c’est le Rhône ou le Rhin, pas les rivières de la Seine.' },
          { t: 'De la pluie, stockée dans la craie et rendue par en dessous', why: 'Oui ! La craie absorbe la pluie comme une éponge et la rend lentement : les rivières coulent même pendant un été sec.' },
          { t: 'De l’eau de mer pompée', why: 'Non : l’eau tombe du ciel, elle ne monte pas de la mer.' } ] } },
      { type: 'quiz',
        en: { q: 'A raindrop falls on Reims. Where does it reach the sea?', answer: 1, options: [
          { t: 'The North Sea, via the Meuse', why: 'The Meuse flows further east, beyond the Argonne.' },
          { t: 'The English Channel, via the Vesle, the Aisne, the Oise and the Seine', why: 'Yes! Four rivers, one sea, at Le Havre.' },
          { t: 'The Mediterranean, via the Rhône', why: 'Too far south: that’s where the other side of the Langres plateau drains, through the Saône.' } ] },
        fr: { q: 'Une goutte de pluie tombe sur Reims. Où rejoint-elle la mer ?', answer: 1, options: [
          { t: 'La mer du Nord, par la Meuse', why: 'La Meuse coule plus à l’est, au-delà de l’Argonne.' },
          { t: 'La Manche, par la Vesle, l’Aisne, l’Oise et la Seine', why: 'Oui ! Quatre rivières, une mer, au Havre.' },
          { t: 'La Méditerranée, par le Rhône', why: 'Trop au sud : c’est là que s’écoule l’autre versant du plateau de Langres, par la Saône.' } ] } },
    ],
  },
  /* v1.96 (5 Dec 2026): the second half of the old geo2. New: a climate-graph quiz, « where does everything go? » dragged onto the frost-pocket picture, and « sun on a slope » drawn in code. Core ideas the checks test: rain all year (no dry month); cold air pools in valley bottoms, vines on the slopes; slope and aspect matter, but not only the sun. */
  {
    id: 'geo2b', icon: '☀️', feature: '2027-02-23',
    en: { title: 'Physical geography 4: sky and slopes', sub: 'Climate, frost, sun and a twisted forest' },
    fr: { title: 'Géographie physique 4 : le ciel et les coteaux', sub: 'Le climat, le gel, le soleil et une forêt tordue' },
    chunks: [
      { type: 'chart', credit: 'Météo-France normals 1991–2020 · Reims-Prunay',
        chart: { kind: 'climo', T: [3.5, 4.2, 7.2, 10.1, 13.7, 16.8, 19.1, 18.9, 15.3, 11.6, 7.0, 4.2], P: [49.5, 44.2, 44.1, 39.8, 56.1, 56.4, 59.2, 57.2, 45.4, 52.1, 53.7, 63.7], start: 6,
          notes: { 3: { en: 'The driest month.', fr: 'Le mois le plus sec.' }, 6: { en: 'The warmest month.', fr: 'Le mois le plus chaud.' }, 11: { en: 'The wettest month.', fr: 'Le mois le plus pluvieux.' }, 0: { en: 'The coldest month.', fr: 'Le mois le plus froid.' } } },
        en: { h: 'Reims: the climate in one graph', t: 'Tap a month. The red line is the temperature, the blue bars the rain: about 620 mm a year, spread through the seasons, and 10.9 °C on average. Geographers draw rain at twice the temperature scale: a month is dry when its bar drops below the line. In Reims, none does.' },
        fr: { h: 'Reims : le climat en un graphique', t: 'Touchez un mois. La ligne rouge, c’est la température ; les barres bleues, la pluie : environ 620 mm par an, répartis sur toute l’année, et 10,9 °C en moyenne. Les géographes dessinent la pluie à une échelle double de celle des températures : un mois est sec quand sa barre passe sous la ligne. À Reims, aucun.' } },
      { type: 'read', diagram: true, paint: 'history/geo2_frost_paint.jpg',
        marks: [
          { k: 'arrow', from: [698, 330], to: [905, 545], bend: -40, en: 'Cold air slides down', fr: 'L’air froid descend' },
          { k: 'arrow', from: [1450, 340], to: [1340, 445], bend: 20 },
          { k: 'label', at: [1160, 505], en: 'Frost pocket', fr: 'Poche de gel' },
          { k: 'label', at: [300, 290], en: 'Milder on the slope', fr: 'Plus doux sur le coteau', size: 38 },
        ],
        en: { h: 'Frost pockets', t: 'On clear, still spring nights, the ground loses its heat to the sky and the air just above it chills. Cold air is heavy: it slides down the slopes and pools in the valley bottoms, which can be several degrees colder than the middle of the slope. That is one reason the vines grow on the slopes, not down in the valleys. A frost after the buds open, in April or May, can ruin a year’s harvest, so on those nights growers light candles and heaters among the vines.' },
        fr: { h: 'Les poches de gel', t: 'Par les nuits de printemps claires et sans vent, le sol perd sa chaleur vers le ciel et l’air juste au-dessus se refroidit. L’air froid est lourd : il glisse le long des pentes et s’accumule au fond des vallées, qui peuvent être plus froids de plusieurs degrés que le milieu du coteau. C’est l’une des raisons pour lesquelles la vigne pousse sur les coteaux et non au fond des vallées. Une gelée après le débourrement, en avril ou en mai, peut ruiner une récolte : ces nuits-là, les vignerons allument des bougies et des chaufferettes entre les rangs.' } },
      { type: 'quiz',
        en: { q: 'On Reims’s climate graph, how many months are dry (the rain bar below the temperature line)?', answer: 0, options: [
          { t: 'None: the rain is spread through the whole year', why: 'Yes! About 620 mm, a little every month. A cool, damp climate under the influence of the Atlantic.' },
          { t: 'The three summer months', why: 'No: even in July the bar stays above the line. That would be a Mediterranean climate, like Provence.' },
          { t: 'Half the year', why: 'No: not a single month in Reims is dry by the geographer’s rule.' } ] },
        fr: { q: 'Sur le graphique du climat de Reims, combien de mois sont secs (la barre de pluie sous la ligne des températures) ?', answer: 0, options: [
          { t: 'Aucun : la pluie est répartie sur toute l’année', why: 'Oui ! Environ 620 mm, un peu chaque mois. Un climat frais et humide, sous l’influence de l’Atlantique.' },
          { t: 'Les trois mois d’été', why: 'Non : même en juillet, la barre reste au-dessus de la ligne. Ce serait un climat méditerranéen, comme en Provence.' },
          { t: 'La moitié de l’année', why: 'Non : à Reims, pas un seul mois n’est sec selon la règle des géographes.' } ] } },
      { type: 'read', photo: 'history/geo2_grass_photo.jpg', paint: 'history/geo2_grass_paint.jpg', credit: 'Photo: Arn · CC BY 4.0 · Wikimedia Commons',
        en: { h: 'Grass between the rows', t: 'The vines grow on steep slopes, and a summer storm can wash the thin soil down the hill. More and more growers now let grass grow, or sow it, between the rows: its roots hold the soil, the rain soaks in instead of running off, and it gives a home to insects and birds. (This vineyard is in the Isère, but the idea is the same.)' },
        fr: { h: 'De l’herbe entre les rangs', t: 'Les vignes poussent sur des pentes raides, et un orage d’été peut emporter la terre mince jusqu’en bas. De plus en plus de vignerons laissent pousser l’herbe, ou la sèment, entre les rangs : ses racines retiennent le sol, la pluie s’infiltre au lieu de ruisseler, et elle abrite insectes et oiseaux. (Cette vigne est en Isère, mais l’idée est la même.)' } },
      /* v1.96: where would you plant? drag onto the frost-pocket picture */
      { type: 'dragmap', plain: 'history/geo2_frost_paint.jpg',
        targets: [
          { name: { en: 'Forest', fr: 'Forêt' }, at: [300, 262] },
          { name: { en: 'Vines', fr: 'Vigne' }, at: [700, 430] },
          { name: { en: 'Frost pocket', fr: 'Poche de gel' }, at: [1110, 480] },
          { name: { en: 'Village', fr: 'Village' }, at: [1050, 612] },
          { name: { en: 'Chalk', fr: 'Craie' }, at: [420, 820] } ],
        en: { h: 'Where does everything go?', t: 'Drag each name onto its ring (or tap a name, then a ring).', ok: 'All five! Forest on the cold, heavy soils of the hilltop, vines on the slope where the cold air drains away, and the frost pocket down in the valley bottom, where the cold air pools.' },
        fr: { h: 'Chaque chose à sa place', t: 'Faites glisser chaque nom sur son cercle (ou touchez un nom, puis un cercle).', ok: 'Les cinq ! La forêt sur les sols froids et lourds du sommet, la vigne sur le coteau d’où l’air froid s’écoule, et la poche de gel au fond de la vallée, où l’air froid s’accumule.' } },
      /* v1.96: one beam of sunlight on three slopes, drawn in code */
      { type: 'chart', credit: 'Diagram drawn for this chapter: noon sun at 49° N at the equinoxes, 41° above the horizon',
        chart: { kind: 'sun', start: 0, panels: [
          { en: { tag: 'Facing the sun', h: 'A slope turned to the sun', t: 'Tilted 20° towards the sun, the slope meets the rays more squarely: the same beam lands on a short stripe of ground and warms it more. Flat ground spreads that beam over about a third more ground.' },
            fr: { tag: 'Face au soleil', h: 'Un coteau tourné vers le soleil', t: 'Incliné de 20° vers le soleil, le coteau reçoit les rayons plus en face : le même faisceau tombe sur une courte bande de terre et la chauffe davantage. Un sol plat étale ce faisceau sur environ un tiers de terre en plus.' } },
          { en: { tag: 'Flat ground', h: 'Flat ground', t: 'At about 49° north, the noon sun in spring and autumn is only about 41° above the horizon. Its rays strike flat ground at a slant, and spread out.' },
            fr: { tag: 'Sol plat', h: 'Un sol plat', t: 'Vers 49° de latitude nord, le soleil de midi, au printemps et en automne, n’est qu’à environ 41° au-dessus de l’horizon. Ses rayons frappent le sol plat en biais, et s’étalent.' } },
          { en: { tag: 'Turned away', h: 'A slope turned away', t: 'Tilted 20° away from the sun, the slope catches the rays at a grazing angle: the same beam is spread over more than twice as much ground as on the sunny slope. Yet some north-facing villages, like Verzenay, are grands crus: chalk, drainage and the cold air flowing off the hill count too.' },
            fr: { tag: 'À l’ombre', h: 'Un coteau tourné de l’autre côté', t: 'Incliné de 20° à l’opposé du soleil, le coteau reçoit les rayons en rasant : le même faisceau s’étale sur plus de deux fois plus de terre que sur le coteau ensoleillé. Pourtant, des villages tournés vers le nord, comme Verzenay, sont grands crus : la craie, le drainage et l’air froid qui descend de la colline comptent aussi.' } } ] },
        en: { h: 'Sun on a slope', t: 'Tap each slope. The same beam of sunlight, five rays wide, lands on three kinds of ground.' },
        fr: { h: 'Le soleil sur un coteau', t: 'Touchez chaque pente. Le même faisceau de soleil, large de cinq rayons, tombe sur trois sortes de terrain.' } },
      { type: 'quiz',
        en: { q: 'The Côte des Blancs is one long slope. Which way do its vines mostly face?', answer: 1, options: [
          { t: 'North', why: 'That’s the Montagne de Reims’ surprise: grand cru villages like Verzenay face north!' },
          { t: 'East', why: 'Yes! The steep face of the cuesta looks east, into the morning sun.' },
          { t: 'South', why: 'The Marne valley’s north bank faces south, but not the Côte des Blancs.' },
          { t: 'West', why: 'No: the gentle back slope goes down to the west; the steep vine slope faces east.' } ] },
        fr: { q: 'La Côte des Blancs est un long coteau. Vers où regardent surtout ses vignes ?', answer: 1, options: [
          { t: 'Le nord', why: 'C’est la surprise de la Montagne de Reims : des villages grands crus comme Verzenay regardent le nord !' },
          { t: 'L’est', why: 'Oui ! Le front abrupt de la cuesta regarde l’est, vers le soleil du matin.' },
          { t: 'Le sud', why: 'La rive nord de la vallée de la Marne regarde le sud, mais pas la Côte des Blancs.' },
          { t: 'L’ouest', why: 'Non : le revers en pente douce descend vers l’ouest ; le coteau de vigne, lui, regarde l’est.' } ] } },
      { type: 'chart', credit: 'Data: CIVC, via the French Ministry for the Ecological Transition (≈ read off its chart)',
        chart: { kind: 'trend', x0: 1950, x1: 2027, y0: 225, y1: 285, yTicks: [227, 244, 258, 274], start: 4,
          yLabel: { en: 'Start of the harvest', fr: 'Début des vendanges' },
          pts: [[1961, 265], [1970, 270], [1980, 271], [1987, 275], [1995, 266], [2000, 263], [2005, 261], [2010, 257], [2015, 255], [2020, 252], [2025, 248]] },
        en: { h: 'The harvest is coming earlier', t: 'Tap a point. The line is the average start of the harvest over the previous ten years, from the Champagne committee’s records since 1951. The two dots below it are single years.' },
        fr: { h: 'Les vendanges arrivent plus tôt', t: 'Touchez un point. La ligne, c’est la date moyenne du début des vendanges sur les dix années précédentes, d’après les relevés du Comité Champagne depuis 1951. Les deux points en dessous sont des années isolées.' },
        items: [
          { x: 1961, y: 265, en: { tag: '1950s', h: 'The 1950s: about 22 September', t: 'In the 1950s, the harvest started on average around 22 September.' }, fr: { tag: 'années 1950', h: 'Les années 1950 : vers le 22 septembre', t: 'Dans les années 1950, les vendanges commençaient en moyenne vers le 22 septembre.' } },
          { x: 1987, y: 275, en: { tag: '1978–87', h: '1978–1987: about 2 October', t: 'The latest of all: in those ten years the harvest started, on average, at the beginning of October. Since the late 1980s it has come earlier and earlier.' }, fr: { tag: '1978–87', h: '1978–1987 : vers le 2 octobre', t: 'Le plus tard de tous : pendant ces dix ans, les vendanges commençaient en moyenne début octobre. Depuis la fin des années 1980, elles arrivent de plus en plus tôt.' } },
          { x: 2003, y: 239, lab: 'down', en: { tag: '2003', h: '2003: in August', t: 'The great heatwave of 2003: picking started in late August.' }, fr: { tag: '2003', h: '2003 : en août', t: 'La grande canicule de 2003 : la cueillette a commencé fin août.' } },
          { x: 2020, y: 233, lab: 'down', en: { tag: '2020', h: '2020: about 21 August', t: 'One of the earliest harvests on record.' }, fr: { tag: '2020', h: '2020 : vers le 21 août', t: 'L’une des vendanges les plus précoces jamais relevées.' } },
          { x: 2025, y: 248, anchor: 'end', en: { tag: '2016–25', h: '2016–2025: about 5 September', t: 'The average for the last ten years: about four weeks earlier than in the 1980s. In recent years the harvest has often started in August.' }, fr: { tag: '2016–25', h: '2016–2025 : vers le 5 septembre', t: 'La moyenne des dix dernières années : environ quatre semaines plus tôt que dans les années 1980. Ces dernières années, les vendanges ont souvent commencé en août.' } },
        ] },
      { type: 'read', photo: 'history/geo2_faux_photo.jpg', paint: 'history/geo2_faux_paint.jpg', credit: 'Photo: Espirat · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A plant to end on: the Faux de Verzy', t: 'On the plateau of the Montagne de Reims, in the forest of Verzy, grow around a thousand twisted dwarf beeches, the « faux » (an old word for beech, from the Latin <i>fagus</i>). Their trunks and branches corkscrew and droop to the ground like umbrellas. It is a natural mutation of the common beech, and nowhere in the world has as many.' },
        fr: { h: 'Une plante pour finir : les faux de Verzy', t: 'Sur le plateau de la Montagne de Reims, dans la forêt de Verzy, poussent un millier de hêtres nains et tortueux, les « faux » (un vieux mot pour le hêtre, du latin <i>fagus</i>). Leurs troncs et leurs branches se tordent en tire-bouchon et retombent jusqu’au sol comme des parapluies. C’est une mutation naturelle du hêtre commun, et nulle part au monde on n’en trouve autant.' } },
      { type: 'truth', truth: true,
        en: { claim: 'Some of Champagne’s grand cru vineyards face north.', why: 'True! Some grand cru villages of the Montagne de Reims, like Verzenay and Verzy, face north, and the Côte des Blancs faces east. The chalk, the slope, the drainage and the cold air flowing off the hill matter as much as the sun.' },
        fr: { claim: 'Certains vignobles grands crus de Champagne regardent le nord.', why: 'Vrai ! Des villages grands crus de la Montagne de Reims, comme Verzenay et Verzy, regardent le nord, et la Côte des Blancs regarde l’est. La craie, la pente, le drainage et l’air froid qui descend de la colline comptent autant que le soleil.' } },
    ],
  },

  /* v1.89 (4 Dec 2026): Social geography 1, « Vignerons et maisons ». Growers vs houses, the people of the year's work,
     the label, the cru map, land prices, how the rules came about. The user's picks (4 Dec): ~14 pieces, week 3, Commons
     photos repainted by Gemini (ART_PROMPTS_v2 § MM). Figures checked 4 Dec: Comité Champagne key-figure sheets (16,200–16,460
     growers own and farm 90 % of the vineyard; houses ship 72 % of the volume, three-year average), SAFER 2024 land prices,
     the 4,000 kg marc (2,050 L cuvée + 500 L taille), ~120,000 pickers, CIVC law of 12 April 1941, 17 grand cru villages.
     The cru map is La carte's painted region map (images/map/region_painted.jpg, same projection: x = 347 + (lon − 3.70)
     / 0.6 × 906, y = (49.305 − lat) / 0.39 × 900), villages from OpenStreetMap (Nominatim). The label is made up.
     v1.93: cut to the year's work (10 pieces); the label, cru map, land prices and rules moved to sg2 below. */
  {
    id: 'sg1', icon: '🧑‍🌾', feature: '2027-01-19',
    en: { title: 'Social geography 1: growers and houses', sub: 'Who grows it, who makes it, who sells it' },
    fr: { title: 'Géographie sociale 1 : vignerons et maisons', sub: 'Qui la cultive, qui l’élabore, qui la vend' },
    chunks: [
      { type: 'chart', credit: 'Data: Comité Champagne, key figures (three-year average)',
        chart: { kind: 'pies', start: 0, pies: [
          { en: 'Who owns the vines', fr: 'À qui sont les vignes', slices: [
            { v: 90, color: '#8DB86B',
              en: { tag: 'Growers', h: 'The growers: 90 % of the vines', t: 'About 16,000 families of growers, the <i>vignerons</i>, own and farm nine-tenths of Champagne’s 34,000 hectares of vines. Most have only a few hectares, often in several small plots.' },
              fr: { tag: 'Vignerons', h: 'Les vignerons : 90 % des vignes', t: 'Environ 16 000 familles de vignerons possèdent et cultivent les neuf dixièmes des 34 000 hectares de vignes de la Champagne. La plupart n’ont que quelques hectares, souvent en plusieurs petites parcelles.' } },
            { v: 10, color: '#F2A900',
              en: { tag: 'Houses', h: 'The houses: 10 % of the vines', t: 'The champagne houses, the <i>maisons</i>, about 400 of them, own only a tenth of the vineyard. So they must buy most of their grapes from the growers.' },
              fr: { tag: 'Maisons', h: 'Les maisons : 10 % des vignes', t: 'Les maisons de champagne, environ 400, ne possèdent qu’un dixième du vignoble. Elles doivent donc acheter l’essentiel de leurs raisins aux vignerons.' } } ] },
          { en: 'Who ships the bottles', fr: 'Qui expédie les bouteilles', slices: [
            { v: 72, color: '#F2A900',
              en: { tag: 'Houses', h: 'The houses: 72 % of the bottles', t: 'Turn the picture round: the houses ship almost three bottles in four, and most of the champagne sold abroad. That is the paradox: the land belongs to the growers, the market to the houses.' },
              fr: { tag: 'Maisons', h: 'Les maisons : 72 % des bouteilles', t: 'Retournez le tableau : les maisons expédient près de trois bouteilles sur quatre, et l’essentiel du champagne vendu à l’étranger. C’est le paradoxe : la terre appartient aux vignerons, le marché aux maisons.' } },
            { v: 28, color: '#8DB86B',
              en: { tag: 'Growers & co-ops', h: 'Growers and co-ops: 28 %', t: 'Some growers make and sell their own champagne, and many belong to one of about 120 village co-operatives, which press, make and sell wine for their members.' },
              fr: { tag: 'Vignerons et coopératives', h: 'Vignerons et coopératives : 28 %', t: 'Certains vignerons élaborent et vendent leur propre champagne, et beaucoup adhèrent à l’une des quelque 120 coopératives de village, qui pressent, élaborent et vendent le vin de leurs membres.' } } ] } ] },
        en: { h: 'Two pies, one paradox', t: 'Tap a slice. On the left, who owns Champagne’s vines; on the right, who ships its bottles.' },
        fr: { h: 'Deux camemberts, un paradoxe', t: 'Touchez une part. À gauche, à qui sont les vignes de Champagne ; à droite, qui expédie ses bouteilles.' } },
      { type: 'read', photo: 'history/sg1_prune_photo.jpg', paint: 'history/sg1_prune_paint.jpg', credit: 'Photo: Deuxtroy · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'The grower’s year starts in winter', t: 'From December to March, in the cold, every single vine is pruned by hand with secateurs: a grower may cut more than ten thousand vines a hectare. The rules allow only four ways of pruning, and the pruning decides how many bunches each vine will carry. Then come tying, trimming, spraying and mowing, all year round, until the harvest.' },
        fr: { h: 'L’année du vigneron commence en hiver', t: 'De décembre à mars, dans le froid, chaque pied de vigne est taillé à la main, au sécateur : un vigneron peut tailler plus de dix mille pieds par hectare. Le règlement n’autorise que quatre façons de tailler, et la taille décide du nombre de grappes que portera chaque pied. Viennent ensuite le liage, le rognage, les traitements et la tonte, toute l’année, jusqu’aux vendanges.' } },
      { type: 'quiz',
        en: { q: 'About how many growers own vines in Champagne?', answer: 1, options: [
          { t: 'About 1,600', why: 'Ten times more than that!' },
          { t: 'About 16,000', why: 'Yes! Around 16,000 families share 34,000 hectares: about two hectares each, on average.' },
          { t: 'About 160,000', why: 'Too many: that’s more like the number of pickers who come at harvest time.' } ] },
        fr: { q: 'Combien de vignerons possèdent des vignes en Champagne, environ ?', answer: 1, options: [
          { t: 'Environ 1 600', why: 'Dix fois plus que ça !' },
          { t: 'Environ 16 000', why: 'Oui ! Quelque 16 000 familles se partagent 34 000 hectares : environ deux hectares chacune, en moyenne.' },
          { t: 'Environ 160 000', why: 'Trop : c’est plutôt l’ordre de grandeur des vendangeurs qui arrivent au moment de la récolte.' } ] } },
      { type: 'read', photo: 'history/sg1_hiring_photo.jpg', paint: 'history/sg1_hiring_paint.jpg', credit: 'Postcard, early 1900s · G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'Pickers wanted!', t: '« Singing and shivering with cold on the square, the pickers wait to be hired »: that is the caption of this old postcard from Aÿ, around 1900. Champagne is still picked entirely by hand, so every September about <b>120,000 seasonal pickers</b> arrive for two or three weeks: students, families, regulars who come back every year, workers from all over France and from abroad. In the vines they work in teams called <b>hordons</b>: the cutters fill their baskets, and the porters carry the full ones to the end of the row. Finding them all a bed is one of the region’s great headaches.' },
        fr: { h: 'On cherche des vendangeurs !', t: '« Chantant et grelottant de froid sur la place, les vendangeurs attendent l’embauche » : c’est la légende de cette vieille carte postale d’Aÿ, vers 1900. Le champagne est encore entièrement vendangé à la main : chaque année, environ <b>120 000 saisonniers</b> arrivent pour deux ou trois semaines : étudiants, familles, habitués qui reviennent chaque année, travailleurs de toute la France et de l’étranger. Dans les vignes, ils travaillent en équipes appelées <b>hordons</b> : les cueilleurs remplissent leurs paniers, et les porteurs emportent les paniers pleins au bout du rang. Les loger tous est l’un des grands casse-têtes de la région.' } },
      { type: 'read', photo: 'history/sg1_press_photo.jpg', paint: 'history/sg1_press_paint.jpg', credit: 'Postcard, E. Mulot, Reims, early 1900s · G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'The press house', t: 'The grapes go straight to a press house near the vines, to be pressed whole and fast, so that even the black pinot grapes give a clear juice. The traditional square wooden press, often called a <i>Coquard</i> after its maker, takes one load of exactly <b>4,000 kg</b>, called a <b>marc</b>. A marc may give only <b>2,550 litres</b> of juice: the first 2,050 litres, the <b>cuvée</b>, are the finest; the last 500, the <b>taille</b>. Many growers bring their grapes here to sell them to a house, by the kilo.' },
        fr: { h: 'Le pressoir', t: 'Les raisins partent aussitôt vers un pressoir près des vignes, pour être pressés entiers et vite : ainsi, même les raisins noirs du pinot donnent un jus clair. Le pressoir traditionnel, carré et en bois, souvent appelé <i>Coquard</i> du nom de son fabricant, prend une charge d’exactement <b>4 000 kg</b>, appelée un <b>marc</b>. Un marc ne peut donner que <b>2 550 litres</b> de jus : les 2 050 premiers litres, la <b>cuvée</b>, sont les plus fins ; les 500 derniers, la <b>taille</b>. Beaucoup de vignerons y apportent leurs raisins pour les vendre à une maison, au kilo.' } },
      { type: 'flip', emoji: '🧺',
        en: { q: 'In Champagne, a « hordon » is…', a: 'A team of pickers working one plot together: the cutters, and the porters who carry the full baskets to the end of the row.' },
        fr: { q: 'En Champagne, un « hordon », c’est…', a: 'Une équipe de vendangeurs qui travaille ensemble une parcelle : les cueilleurs, et les porteurs qui emportent les paniers pleins au bout du rang.' } },
      { type: 'read', photo: 'history/sg1_blend_photo.jpg', paint: 'history/sg1_blend_paint.jpg', credit: 'Postcard, about 1906 · G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'The art of the blend', t: 'In the houses’ cellars, the winter after the harvest, the <i>chef de cave</i> (cellar master) tastes the still new wines from dozens of villages, grapes and years, and blends them, the <i>assemblage</i>, so that each year’s bottle tastes like the house. Blending grapes from many growers is exactly why the houses buy from all over the region.' },
        fr: { h: 'L’art de l’assemblage', t: 'Dans les caves des maisons, l’hiver qui suit les vendanges, le chef de cave goûte les vins clairs de dizaines de villages, de cépages et d’années, et les assemble pour que chaque année la bouteille ait le goût de la maison. Assembler les raisins de nombreux vignerons, c’est justement pourquoi les maisons achètent dans toute la région.' } },
      { type: 'flip', emoji: '🍇',
        en: { q: 'A « marc » of 4,000 kg of grapes gives…', a: '2,550 litres of juice, no more: the first 2,050 litres are the « cuvée », the finest; the last 500 litres are the « taille ».' },
        fr: { q: 'Un « marc » de 4 000 kg de raisins donne…', a: '2 550 litres de jus, pas plus : les 2 050 premiers litres sont la « cuvée », la plus fine ; les 500 derniers, la « taille ».' } },
      { type: 'read', photo: 'history/sg1_riddle_photo.jpg', paint: 'history/sg1_riddle_paint.jpg', credit: 'Photo: Comité Champagne · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'The riddlers', t: 'Down in the chalk cellars, the <i>remueurs</i> (riddlers) gave each bottle a quick twist every day for weeks, tilting it a little further each time, until the yeast slid down into the neck. A good riddler turned tens of thousands of bottles a day. Today machines called <i>gyropalettes</i> do most of it, but a few houses still riddle their finest bottles by hand.' },
        fr: { h: 'Les remueurs', t: 'Au fond des caves de craie, les remueurs donnaient chaque jour, pendant des semaines, un petit tour à chaque bouteille, en l’inclinant un peu plus à chaque fois, jusqu’à ce que le dépôt glisse dans le goulot. Un bon remueur tournait des dizaines de milliers de bouteilles par jour. Aujourd’hui, des machines, les gyropalettes, font l’essentiel, mais quelques maisons remuent encore à la main leurs plus belles cuvées.' } },
      { type: 'truth', truth: true,
        en: { claim: 'Most champagne is a blend of wines from several years.', why: 'True! Most bottles carry no year at all: the cellar master blends the new wine with reserve wines from earlier harvests, so the house tastes the same every year. Only in a fine year do some houses make a vintage champagne, a « millésimé », from that one harvest, with the year on the label.' },
        fr: { claim: 'La plupart des champagnes assemblent des vins de plusieurs années.', why: 'Vrai ! La plupart des bouteilles ne portent aucune année : le chef de cave assemble le vin nouveau avec des vins de réserve des récoltes précédentes, pour que la maison ait le même goût chaque année. Ce n’est que les belles années que certaines maisons font un champagne <b>millésimé</b>, d’une seule récolte, avec l’année sur l’étiquette.' } },
    ],
  },
  /* v1.93 (5 Dec 2026): Social geography 2, « Les règles et la valeur », the second half of the old sg1 (the user's re-plan:
     10 pieces max a chapter, split sg1 when Gemini ran out). Core ideas the checks test: the label says who made it and
     where (grand cru flip, RM quiz); growers and houses share the rules (kilos quiz); more than half the bottles go abroad
     (myth). Shipments: Comité Champagne 2025 (266 M = France 114 M + export 152 M; USA 26.5, UK 22.7, Japan 13.3). */
  {
    id: 'sg2', icon: '⚖️', feature: '2027-02-02', thumb: 'history/sg1_press_paint.jpg',   // v1.105: list thumbnail (1941, « around one table »)
    en: { title: 'Social geography 2: rules and value', sub: 'The label, the crus, the price of land and the market' },
    fr: { title: 'Géographie sociale 2 : les règles et la valeur', sub: 'L’étiquette, les crus, le prix de la terre et le marché' },
    chunks: [
      { type: 'chart', credit: 'A made-up label · codes from the French rules on champagne labels',
        chart: { kind: 'label', start: 4,
          lines: [
            { y: 225, s: 'CHAMPAGNE', cls: 'big' },
            { y: 330, s: 'Famille B-W', cls: 'name' },
            { y: 428, s: 'GRAND CRU', cls: 'mid' },
            { y: 500, s: 'Blanc de Blancs' },
            { y: 575, s: 'BRUT', cls: 'mid' },
            { y: 665, s: 'RM 51234-001', cls: 'small' },
            { y: 712, s: 'Élaboré par Famille B-W à Cramant · France', cls: 'small' },
            { y: 760, s: '12 % vol · 75 cl', cls: 'small' } ],
          spots: [
            { x: 470, y: 270, w: 660, h: 82, en: { tag: 'The name', h: 'Whose champagne?', t: 'The brand: a house, a grower or a co-operative. This one is made up.' }, fr: { tag: 'Le nom', h: 'Le champagne de qui ?', t: 'La marque : une maison, un vigneron ou une coopérative. Celle-ci est inventée.' } },
            { x: 580, y: 378, w: 440, h: 66, en: { tag: 'Grand cru', h: '« Grand cru »', t: 'All the grapes come from one or more of the 17 grand cru villages: see the map further on.' }, fr: { tag: 'Grand cru', h: '« Grand cru »', t: 'Tous les raisins viennent d’un ou plusieurs des 17 villages grands crus : voir la carte plus loin.' } },
            { x: 690, y: 530, w: 220, h: 62, en: { tag: 'Brut', h: '« Brut »', t: 'How sweet it is: a little sugar, the <i>dosage</i>, is added at the end. Brut nature and extra brut are drier, brut is the classic, demi-sec is sweet.' }, fr: { tag: 'Brut', h: '« Brut »', t: 'Son degré de sucre : on ajoute à la fin un peu de sucre, le dosage. Brut nature et extra brut sont plus secs, le brut est le classique, le demi-sec est doux.' } },
            { x: 395, y: 465, w: 810, h: 52, en: { tag: 'Blanc de blancs', h: '« Blanc de blancs »', t: 'Made only from white grapes, chardonnay: just what you would expect from Cramant, on the Côte des Blancs.' }, fr: { tag: 'Blanc de blancs', h: '« Blanc de blancs »', t: 'Fait uniquement de raisins blancs, le chardonnay : rien d’étonnant à Cramant, sur la Côte des Blancs.' } },
            { x: 610, y: 630, w: 380, h: 50, en: { tag: 'RM', h: 'The two little letters', t: 'The key to who made it. <b>RM</b> (récoltant-manipulant): a grower who makes champagne from their own grapes. <b>NM</b> (négociant-manipulant): a house, which may buy its grapes. <b>CM</b> (coopérative de manipulation): a co-operative. <b>RC</b>: a grower selling champagne made by their co-op. <b>MA</b>: a buyer’s own brand, for a shop or a restaurant.' }, fr: { tag: 'RM', h: 'Les deux petites lettres', t: 'La clé de qui l’a fait. <b>RM</b> (récoltant-manipulant) : un vigneron qui élabore son champagne avec ses propres raisins. <b>NM</b> (négociant-manipulant) : une maison, qui peut acheter ses raisins. <b>CM</b> (coopérative de manipulation) : une coopérative. <b>RC</b> : un vigneron qui vend le champagne élaboré par sa coopérative. <b>MA</b> : une marque d’acheteur, pour un caviste ou un restaurant.' } } ] },
        en: { h: 'Read the label', t: 'Tap the dotted boxes. The smallest print on a champagne label tells you the most.' },
        fr: { h: 'Lire l’étiquette', t: 'Touchez les cadres en pointillés. Les plus petits caractères d’une étiquette de champagne en disent le plus.' } },
      { type: 'chart', credit: 'Base: the painted map of La carte · © OpenStreetMap contributors',
        chart: { kind: 'map', img: 'history/sg1_crus_map.jpg', start: 0,
          dots: [[1060, 525], [815, 768], [1079, 304], [814, 644], [988, 441], [968, 340], [813, 809], [871, 650], [972, 258], [997, 249], [982, 592], [1047, 364]],
          labels: [
            { at: [848, 178], en: 'Reims', fr: 'Reims' },
            { at: [700, 668], anchor: 'end', en: 'Épernay', fr: 'Épernay' },
            { at: [860, 480], en: 'Montagne de Reims', fr: 'Montagne de Reims' },
            { at: [560, 548], en: 'Vallée de la Marne', fr: 'Vallée de la Marne' },
            { at: [900, 742], anchor: 'start', en: 'Côte des Blancs', fr: 'Côte des Blancs' } ] },
        items: [
          { x: 1018, y: 336, en: { tag: 'Verzenay', h: 'Verzenay', t: 'A grand cru of pinot noir on the Montagne de Reims, facing north: the surprise of physical geography 4. Its lighthouse stands among the vines.' }, fr: { tag: 'Verzenay', h: 'Verzenay', t: 'Un grand cru de pinot noir sur la Montagne de Reims, tourné vers le nord : la surprise de la géographie physique 4. Son phare se dresse au milieu des vignes.' } },
          { x: 1023, y: 516, lab: 'down', en: { tag: 'Bouzy', h: 'Bouzy', t: 'Pinot noir again, on the Montagne’s south side. Bouzy is also known for a rare still red wine, <i>Bouzy rouge</i>.' }, fr: { tag: 'Bouzy', h: 'Bouzy', t: 'Encore du pinot noir, sur le versant sud de la Montagne. Bouzy est aussi connu pour un rare vin rouge tranquille, le <i>Bouzy rouge</i>.' } },
          { x: 823, y: 575, en: { tag: 'Aÿ', h: 'Aÿ', t: 'The grand cru of the Marne valley, famous for its pinot noir, and full of champagne houses: the town of the hiring postcard in Social geography 1, and of the 1911 riots.' }, fr: { tag: 'Aÿ', h: 'Aÿ', t: 'Le grand cru de la vallée de la Marne, célèbre pour son pinot noir et plein de maisons de champagne : la ville de la carte postale de l’embauche de la Géographie sociale 1, et des émeutes de 1911.' } },
          { x: 788, y: 732, anchor: 'end', en: { tag: 'Cramant', h: 'Cramant', t: 'Chardonnay country, on the Côte des Blancs, like its neighbours Avize, Oger and Le Mesnil. Our made-up label comes from here.' }, fr: { tag: 'Cramant', h: 'Cramant', t: 'Le pays du chardonnay, sur la Côte des Blancs, comme ses voisins Avize, Oger et Le Mesnil. Notre étiquette inventée vient d’ici.' } },
          { x: 832, y: 828, lab: 'down', anchor: 'start', en: { tag: 'Le Mesnil-sur-Oger', h: 'Le Mesnil-sur-Oger', t: 'The southernmost grand cru of the Côte des Blancs, and some of the most sought-after chardonnay in the world.' }, fr: { tag: 'Le Mesnil-sur-Oger', h: 'Le Mesnil-sur-Oger', t: 'Le grand cru le plus au sud de la Côte des Blancs, et l’un des chardonnays les plus recherchés au monde.' } } ],
        en: { h: 'The échelle des crus', t: 'Tap a village. For most of the 20th century the price of grapes was set village by village on a scale, the <i>échelle des crus</i>: 100 % for the best villages, the <b>grands crus</b> (the 17 dots), 90 to 99 % for about forty <b>premiers crus</b>. The scale no longer sets prices, but the names stayed on the labels.' },
        fr: { h: 'L’échelle des crus', t: 'Touchez un village. Pendant la plus grande partie du XX<sup>e</sup> siècle, le prix du raisin était fixé village par village sur une échelle, l’<i>échelle des crus</i> : 100 % pour les meilleurs villages, les <b>grands crus</b> (les 17 points), de 90 à 99 % pour une quarantaine de <b>premiers crus</b>. L’échelle ne fixe plus les prix, mais les noms sont restés sur les étiquettes.' } },
      { type: 'flip', emoji: '🏷️',
        en: { q: '« Grand cru » on a champagne label means…', a: 'All the grapes come from the 17 grand cru villages: the ones rated 100 % on the old échelle des crus.' },
        fr: { q: '« Grand cru » sur une étiquette de champagne, ça veut dire…', a: 'Tous les raisins viennent des 17 villages grands crus : ceux notés 100 % sur l’ancienne échelle des crus.' } },
      { type: 'chart', credit: 'Data: SAFER, 2024 average prices',
        chart: { kind: 'bars', start: 0, unit: { en: '€/ha', fr: '€/ha' }, bars: [
          { v: 1121800, color: '#F2A900', en: { tag: 'Champagne vines', h: 'A hectare of Champagne: €1.1 million', t: 'The average price of a hectare of vines in Champagne in 2024, and much more in a grand cru. That is about the size of a rugby pitch. Few growers ever sell, and land usually passes down through families.' }, fr: { tag: 'Vignes de Champagne', h: 'Un hectare de Champagne : 1,1 million d’euros', t: 'Le prix moyen d’un hectare de vignes en Champagne en 2024, et bien davantage en grand cru. C’est à peu près la taille d’un terrain de rugby. Peu de vignerons vendent : la terre se transmet le plus souvent en famille.' } },
          { v: 93800, color: '#F3C6C0', en: { tag: 'Other French AOP vines', h: 'Other appellation vines: €94,000', t: 'The average for all the other appellation vineyards of France: twelve times cheaper than Champagne.' }, fr: { tag: 'Autres vignes AOP', h: 'Les autres vignes d’appellation : 94 000 €', t: 'La moyenne de tous les autres vignobles d’appellation de France : douze fois moins cher que la Champagne.' } },
          { v: 6400, color: '#8DB86B', en: { tag: 'French farmland', h: 'Ordinary farmland: €6,400', t: 'A hectare of fields and meadows in France: about 175 times less than a hectare of Champagne vines. Just over the edge of the appellation, the same chalk grows wheat and sugar beet.' }, fr: { tag: 'Terres agricoles', h: 'Une terre agricole ordinaire : 6 400 €', t: 'Un hectare de terres et prés en France : environ 175 fois moins qu’un hectare de vignes de Champagne. Juste au-delà de la limite de l’appellation, la même craie porte du blé et de la betterave.' } } ] },
        en: { h: 'What a hectare is worth', t: 'Tap a bar. The price of one hectare (10,000 m²), on the same scale.' },
        fr: { h: 'Ce que vaut un hectare', t: 'Touchez une barre. Le prix d’un hectare (10 000 m²), à la même échelle.' } },
      { type: 'chart', credit: 'Data: Comité Champagne, 2025 shipments',
        chart: { kind: 'bars', start: 0, unit: { en: 'million bottles', fr: 'millions de bouteilles' }, bars: [
          { v: 114, color: '#F2A900', en: { tag: 'France', h: 'France: 114 million bottles', t: 'France is still the biggest single market: about 43 % of the 266 million bottles shipped in 2025. But more than half of all champagne now goes abroad.' }, fr: { tag: 'France', h: 'La France : 114 millions de bouteilles', t: 'La France reste le premier marché : environ 43 % des 266 millions de bouteilles expédiées en 2025. Mais plus de la moitié du champagne part désormais à l’étranger.' } },
          { v: 26.5, color: '#F3C6C0', en: { tag: 'United States', h: 'The United States: 26.5 million', t: 'The first market abroad, ahead of the United Kingdom.' }, fr: { tag: 'États-Unis', h: 'Les États-Unis : 26,5 millions', t: 'Le premier marché à l’étranger, devant le Royaume-Uni.' } },
          { v: 22.7, color: '#F3C6C0', en: { tag: 'United Kingdom', h: 'The United Kingdom: 22.7 million', t: 'The British have been faithful customers since the 18th century, and their taste for drier wines helped make <i>brut</i> the classic.' }, fr: { tag: 'Royaume-Uni', h: 'Le Royaume-Uni : 22,7 millions', t: 'Les Britanniques sont des clients fidèles depuis le XVIII<sup>e</sup> siècle, et leur goût pour les vins plus secs a aidé le <i>brut</i> à devenir le classique.' } },
          { v: 13.3, color: '#F3C6C0', en: { tag: 'Japan', h: 'Japan: 13.3 million', t: 'The third market abroad, and the first in Asia.' }, fr: { tag: 'Japon', h: 'Le Japon : 13,3 millions', t: 'Le troisième marché à l’étranger, et le premier en Asie.' } },
          { v: 89.5, color: '#8DB86B', en: { tag: 'Everywhere else', h: 'Everywhere else: 89.5 million', t: 'Well over a hundred other countries share the rest: Germany, Belgium, Italy, Australia… In all, 152 million bottles, 57 %, were shipped abroad in 2025.' }, fr: { tag: 'Ailleurs', h: 'Partout ailleurs : 89,5 millions', t: 'Bien plus d’une centaine d’autres pays se partagent le reste : l’Allemagne, la Belgique, l’Italie, l’Australie… En tout, 152 millions de bouteilles, 57 %, sont parties à l’étranger en 2025.' } } ] },
        en: { h: 'Where the bottles go', t: 'Tap a bar. The 266 million bottles shipped in 2025, by country.' },
        fr: { h: 'Où vont les bouteilles', t: 'Touchez une barre. Les 266 millions de bouteilles expédiées en 2025, par pays.' } },
      { type: 'timeline',
        en: { h: 'How the rules came about', t: 'Drag along the line. Growers and houses spent a century learning to share the region.' },
        fr: { h: 'Comment les règles sont nées', t: 'Faites glisser le long de la ligne. Vignerons et maisons ont mis un siècle à apprendre à partager la région.' },
        events: [
          { year: '1902', plain: 'history/sg1_1902_poster.jpg', credit: 'Poster: Leonetto Cappiello, 1902 · public domain · Wikimedia Commons',
            en: { h: 'Growers band together', t: '« Pur champagne »: a poster by Leonetto Cappiello for an association of growers from Damery and Épernay. Growers were organising to sell their own wine, and to fight fake champagne made from grapes brought in from elsewhere.' },
            fr: { h: 'Les vignerons s’unissent', t: '« Pur champagne » : une affiche de Leonetto Cappiello pour une association de vignerons de Damery et d’Épernay. Les vignerons s’organisaient pour vendre leur propre vin, et contre le faux champagne fait de raisins venus d’ailleurs.' } },
          { year: '1911', photo: 'history/sg1_1911_photo.jpg', paint: 'history/sg1_1911_paint.jpg', credit: 'Photo, 1911 · public domain · Wikimedia Commons',
            en: { h: 'The revolt', t: 'A 1908 decree drew Champagne’s borders around the Marne and the Aisne, but left out the Aube. In 1911 the Marne growers rioted against fraud, and against letting the Aube in; in April, cellars in Aÿ were burnt. Meanwhile the women and men of the Aube, here, marched to be included.' },
            fr: { h: 'La révolte', t: 'Un décret de 1908 trace les limites de la Champagne autour de la Marne et de l’Aisne, mais laisse l’Aube dehors. En 1911, les vignerons de la Marne se révoltent contre la fraude, et contre l’entrée de l’Aube ; en avril, des caves brûlent à Aÿ. Pendant ce temps, les vigneronnes et vignerons de l’Aube, ici, défilent pour en faire partie.' } },
          { year: '1927', photo: 'history/tl_1927_photo.jpg', paint: 'history/tl_1927_paint.jpg', credit: 'Photo: Pline · CC BY-SA 3.0 · Wikimedia Commons',
            en: { h: 'One map for everyone', t: 'A law fixes the Champagne area for good, the Aube included: about 320 villages, the same map as today.' },
            fr: { h: 'Une carte pour tous', t: 'Une loi fixe pour de bon l’aire de la Champagne, Aube comprise : environ 320 villages, la même carte qu’aujourd’hui.' } },
          { year: '1941', photo: 'history/sg1_press_photo.jpg', paint: 'history/sg1_press_paint.jpg', credit: 'Postcard, E. Mulot, Reims · G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
            en: { h: 'Around one table', t: 'On 12 April 1941, in the middle of the war, growers and houses set up a joint committee, the <b>CIVC</b>, today’s Comité Champagne: the first body of its kind in France, with Maurice Doyard for the growers and Robert-Jean de Vogüé for the houses.' },
            fr: { h: 'Autour d’une même table', t: 'Le 12 avril 1941, en pleine guerre, vignerons et maisons créent un comité commun, le <b>CIVC</b>, l’actuel Comité Champagne : le premier organisme de ce genre en France, avec Maurice Doyard pour les vignerons et Robert-Jean de Vogüé pour les maisons.' } },
          { year: '2025', photo: 'history/harvest_photo.jpg', paint: 'history/harvest_paint.jpg', credit: 'Photo: Perguillaume · CC BY-SA 4.0 · Wikimedia Commons',
            en: { h: 'Today: sharing the harvest', t: 'Every summer, growers and houses agree in the Comité how many kilos of grapes per hectare may be sold that year, to match the bottles to the market: 9,000 kg in 2025, less when sales are slow.' },
            fr: { h: 'Aujourd’hui : partager la récolte', t: 'Chaque été, vignerons et maisons décident ensemble, au Comité, combien de kilos de raisins par hectare pourront être vendus cette année-là, pour ajuster les bouteilles au marché : 9 000 kg en 2025, moins quand les ventes ralentissent.' } } ] },
      { type: 'quiz',
        en: { q: 'Who decides each year how many kilos of grapes per hectare may be sold?', answer: 2, options: [
          { t: 'The biggest champagne house', why: 'No single house decides: the houses must agree with the growers.' },
          { t: 'The French government, on its own', why: 'The state signs it off, but the figure is agreed in Champagne itself.' },
          { t: 'Growers and houses together, in the Comité Champagne', why: 'Yes! Since 1941 they sit around one table, and every summer they set the figure to match the bottles to the market.' } ] },
        fr: { q: 'Qui décide chaque année combien de kilos de raisins par hectare pourront être vendus ?', answer: 2, options: [
          { t: 'La plus grande maison de champagne', why: 'Aucune maison ne décide seule : les maisons doivent s’entendre avec les vignerons.' },
          { t: 'L’État français, tout seul', why: 'L’État l’entérine, mais le chiffre se décide en Champagne même.' },
          { t: 'Vignerons et maisons ensemble, au Comité Champagne', why: 'Oui ! Depuis 1941, ils siègent autour d’une même table, et chaque été ils fixent le chiffre pour ajuster les bouteilles au marché.' } ] } },
      { type: 'truth', truth: false,
        en: { claim: 'Most champagne is drunk in France.', why: 'Myth! France is the biggest single market, but in 2025 more than half the bottles, 152 million out of 266, were shipped abroad.' },
        fr: { claim: 'La plupart du champagne se boit en France.', why: 'Mythe ! La France est le premier marché, mais en 2025 plus de la moitié des bouteilles, 152 millions sur 266, sont parties à l’étranger.' } },
      { type: 'quiz',
        en: { q: 'A label says « RM ». Who made this champagne?', answer: 2, options: [
          { t: 'A big house that buys its grapes', why: 'That would be NM, négociant-manipulant.' },
          { t: 'A village co-operative', why: 'That would be CM, coopérative de manipulation.' },
          { t: 'A grower, from their own grapes', why: 'Yes! Récoltant-manipulant: grown and made by the same family.' } ] },
        fr: { q: 'Une étiquette porte « RM ». Qui a élaboré ce champagne ?', answer: 2, options: [
          { t: 'Une grande maison qui achète ses raisins', why: 'Ce serait NM, négociant-manipulant.' },
          { t: 'Une coopérative de village', why: 'Ce serait CM, coopérative de manipulation.' },
          { t: 'Un vigneron, avec ses propres raisins', why: 'Oui ! Récoltant-manipulant : cultivé et élaboré par la même famille.' } ] } },
    ],
  },
  /* v1.94 (5 Dec 2026): Social geography 3, « Villes, travail et paysages » (the user's re-plan: 3 social geography
     chapters, 10 pieces max). Core ideas the checks test: off the vine slopes the chalk plain is big farmland (quiz 3);
     champagne keeps a whole industry going beyond the vines (flip 5); the hillsides, houses and cellars are World Heritage
     (quiz 9). Figures checked 5 Dec: INSEE municipal population (Reims 178,478 in 2022; Épernay ~22,200); Comité Champagne
     30,000 direct jobs (15,000 employees of growers and houses); Verallia Oiry ~200 M bottles a year, the bottle ~835 g;
     Bazancourt-Pomacle ~1,000 direct jobs; UNESCO 2015 three parts; BIVB 2024 ~32,300 ha, ~200 M bottles; BNIC ~88,000 ha,
     166 M bottles in 2024. Paintings: ART_PROMPTS_v2 § NN. No house is named (the map pins uncork houses later). */
  {
    id: 'sg3', icon: '🏙️', feature: '2027-02-16',
    en: { title: 'Social geography 3: towns, work and landscapes', sub: 'Two towns, a plain of beet, a world of bottles' },
    fr: { title: 'Géographie sociale 3 : villes, travail et paysages', sub: 'Deux villes, une plaine de betteraves, un monde de bouteilles' },
    chunks: [
      { type: 'chart', credit: 'Data: INSEE, municipal population (rounded)',
        chart: { kind: 'bars', start: 0, unit: { en: 'people', fr: 'habitants' }, bars: [
          { v: 178500, color: '#F2A900', en: { tag: 'Reims', h: 'Reims: about 178,500 people', t: 'The region’s big city, with its cathedral, its university and its factories, 45 minutes from Paris by TGV. Many of the great champagne houses have their cellars dug into the chalk under the city.' }, fr: { tag: 'Reims', h: 'Reims : environ 178 500 habitants', t: 'La grande ville de la région, avec sa cathédrale, son université et ses usines, à 45 minutes de Paris en TGV. Beaucoup de grandes maisons de champagne ont leurs caves creusées dans la craie sous la ville.' } },
          { v: 22200, color: '#8DB86B', en: { tag: 'Épernay', h: 'Épernay: about 22,000 people', t: 'Eight times smaller, yet called the <b>capital of champagne</b>. The town sits right among the vines, where the Marne valley meets the Côte des Blancs, and its Avenue de Champagne is lined with the houses’ grand mansions.' }, fr: { tag: 'Épernay', h: 'Épernay : environ 22 000 habitants', t: 'Huit fois plus petite, et pourtant appelée la <b>capitale du champagne</b>. La ville est au milieu des vignes, là où la vallée de la Marne rejoint la Côte des Blancs, et son avenue de Champagne est bordée des hôtels particuliers des maisons.' } } ] },
        en: { h: 'Two towns', t: 'Tap a bar. Champagne has a big city and a little capital.' },
        fr: { h: 'Deux villes', t: 'Touchez une barre. La Champagne a une grande ville et une petite capitale.' } },
      { type: 'read', photo: 'history/sg3_beet_photo.jpg', paint: 'history/sg3_beet_paint.jpg', credit: 'Postcard, Muizon, 1905 · public domain · Wikimedia Commons',
        en: { h: 'The great plain', t: 'Vines cover only a narrow band of slopes. Below them stretches the flat <b>chalk plain</b>, once so poor it was nicknamed <i>Champagne pouilleuse</i>, « lousy Champagne ». With fertilisers it became some of the richest farmland in France: huge fields of <b>wheat, barley, sugar beet and alfalfa</b>. Here, beets are loaded at Muizon in 1905. Today at Bazancourt-Pomacle, near Reims, a giant biorefinery turns beet and wheat into sugar, alcohol and green chemicals, with about a thousand jobs.' },
        fr: { h: 'La grande plaine', t: 'Les vignes ne couvrent qu’une étroite bande de coteaux. En contrebas s’étend la <b>plaine de craie</b>, autrefois si pauvre qu’on la surnommait la <i>Champagne pouilleuse</i>. Grâce aux engrais, elle est devenue l’une des terres agricoles les plus riches de France : d’immenses champs de <b>blé, d’orge, de betteraves sucrières et de luzerne</b>. Ici, on charge des betteraves à Muizon, en 1905. Aujourd’hui, à Bazancourt-Pomacle, près de Reims, une immense bioraffinerie transforme betteraves et blé en sucre, en alcool et en chimie verte, avec environ un millier d’emplois.' } },
      { type: 'quiz',
        en: { q: 'Away from the vine slopes, what covers most of Champagne’s chalk plain?', answer: 1, options: [
          { t: 'More vines, as far as the eye can see', why: 'No: the vines keep to a narrow band of slopes. Only there may champagne grapes be grown.' },
          { t: 'Big fields of wheat, sugar beet and alfalfa', why: 'Yes! The « lousy Champagne » became some of the richest farmland in France.' },
          { t: 'Thick forest', why: 'There are woods on top of the Montagne de Reims, but the plain itself is wide open fields.' } ] },
        fr: { q: 'Loin des coteaux de vigne, qu’est-ce qui couvre l’essentiel de la plaine de craie ?', answer: 1, options: [
          { t: 'Encore des vignes, à perte de vue', why: 'Non : les vignes restent sur une étroite bande de coteaux. Ce n’est que là qu’on peut cultiver le raisin du champagne.' },
          { t: 'De grands champs de blé, de betteraves et de luzerne', why: 'Oui ! La « Champagne pouilleuse » est devenue l’une des terres agricoles les plus riches de France.' },
          { t: 'Une épaisse forêt', why: 'Il y a des bois au sommet de la Montagne de Reims, mais la plaine elle-même est faite de grands champs ouverts.' } ] } },
      { type: 'read', photo: 'history/sg3_glass_photo.jpg', paint: 'history/sg3_glass_paint.jpg', credit: 'Photo: G. Garitan · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'A world of bottles', t: 'Champagne gives about <b>30,000 direct jobs</b>, half of them people employed by the growers and houses. Around them works a whole industry. Glassworks like this one in Reims make the bottles: thick and heavy, about 835 grams, to hold the pressure of the bubbles. A single works at Oiry, next to Épernay, can turn out <b>200 million a year</b>. Then come the makers of corks and wire cages, labels and cartons, presses and riddling machines, and the hotels, restaurants and guides who welcome the visitors.' },
        fr: { h: 'Un monde de bouteilles', t: 'Le champagne fait vivre environ <b>30 000 emplois directs</b>, dont la moitié de salariés des vignerons et des maisons. Autour d’eux travaille toute une industrie. Des verreries comme celle-ci, à Reims, fabriquent les bouteilles : épaisses et lourdes, environ 835 grammes, pour résister à la pression des bulles. Une seule usine, à Oiry, à côté d’Épernay, peut en produire <b>200 millions par an</b>. Viennent ensuite les fabricants de bouchons et de muselets, d’étiquettes et de cartons, de pressoirs et de gyropalettes, et les hôtels, restaurants et guides qui accueillent les visiteurs.' } },
      { type: 'read', photo: 'history/sg3_vincent_photo.jpg', paint: 'history/sg3_vincent_paint.jpg', credit: 'Photo: Gérald Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'Saint Vincent’s day', t: 'Around <b>22 January</b>, the feast of Saint Vincent, patron saint of winegrowers, the vines are asleep and pruning is under way. Growers’ brotherhoods put on their capes and medals and walk through the village behind their saint’s statue, to mass and then to a long lunch. Here, the procession at Rilly-la-Montagne in January 2024. The whole village comes out: in Champagne, the vineyard is a community as much as a business.' },
        fr: { h: 'La Saint-Vincent', t: 'Vers le <b>22 janvier</b>, fête de saint Vincent, patron des vignerons, la vigne dort et la taille bat son plein. Les confréries de vignerons revêtent capes et médailles et traversent le village derrière la statue de leur saint, jusqu’à la messe, puis jusqu’à un long déjeuner. Ici, le défilé de Rilly-la-Montagne en janvier 2024. Tout le village sort : en Champagne, le vignoble est une communauté autant qu’une affaire.' } },
      { type: 'flip', emoji: '🍾',
        en: { q: 'Besides the vines and the cellars, champagne keeps going…', a: 'A whole industry: glassworks making the heavy bottles, makers of corks, cages, labels, cartons and presses, and the hotels, restaurants and guides of wine tourism.' },
        fr: { q: 'En plus des vignes et des caves, le champagne fait vivre…', a: 'Toute une industrie : les verreries qui fabriquent les lourdes bouteilles, les fabricants de bouchons, de muselets, d’étiquettes, de cartons et de pressoirs, et les hôtels, restaurants et guides de l’œnotourisme.' } },
      { type: 'read', photo: 'history/sg3_avenue_photo.jpg', paint: 'history/sg3_avenue_paint.jpg', credit: 'Photo: Michal Osmenda · CC BY 2.0 · Wikimedia Commons',
        en: { h: 'A landscape on the World Heritage list', t: 'In 2015 UNESCO listed the <b>Champagne hillsides, houses and cellars</b> as World Heritage, in three parts: the historic slopes of Hautvillers, Aÿ and Mareuil-sur-Aÿ; the Saint-Nicaise hill in Reims, with its chalk pits turned into cellars; and here, the <b>Avenue de Champagne</b> in Épernay, with its grand mansions and the miles of cellars beneath them. What was listed is not one monument but a working landscape: the vines, the towns and the people together.' },
        fr: { h: 'Un paysage au patrimoine mondial', t: 'En 2015, l’UNESCO a inscrit les <b>coteaux, maisons et caves de Champagne</b> au patrimoine mondial, en trois parties : les coteaux historiques d’Hautvillers, d’Aÿ et de Mareuil-sur-Aÿ ; la colline Saint-Nicaise à Reims, avec ses crayères devenues caves ; et ici, l’<b>avenue de Champagne</b> à Épernay, avec ses hôtels particuliers et les kilomètres de caves qui s’étendent dessous. Ce qui est inscrit, ce n’est pas un monument, mais un paysage vivant : les vignes, les villes et les gens ensemble.' } },
      { type: 'chart', credit: 'Data: Comité Champagne, BIVB (2024), BNIC',
        chart: { kind: 'bars', start: 0, unit: { en: 'ha', fr: 'ha' }, bars: [
          { v: 34000, color: '#F2A900', en: { tag: 'Champagne', h: 'Champagne: 34,000 hectares', t: 'About 266 million bottles shipped in 2025, almost all of them sparkling wine.' }, fr: { tag: 'Champagne', h: 'Champagne : 34 000 hectares', t: 'Environ 266 millions de bouteilles expédiées en 2025, presque toutes de vin effervescent.' } },
          { v: 32300, color: '#F3C6C0', en: { tag: 'Burgundy', h: 'Burgundy: about 32,300 hectares', t: 'Almost the same size as Champagne, and about 200 million bottles a year, mostly still red and white wines, split into 84 appellations.' }, fr: { tag: 'Bourgogne', h: 'Bourgogne : environ 32 300 hectares', t: 'Presque la taille de la Champagne, et environ 200 millions de bouteilles par an, surtout des vins tranquilles rouges et blancs, répartis en 84 appellations.' } },
          { v: 88000, color: '#8DB86B', en: { tag: 'Cognac', h: 'Cognac: about 88,000 hectares', t: 'More than twice Champagne’s vineyard, but its white wine is distilled into brandy and aged for years in oak: 166 million bottles of cognac were shipped in 2024.' }, fr: { tag: 'Cognac', h: 'Cognac : environ 88 000 hectares', t: 'Plus de deux fois le vignoble de Champagne, mais son vin blanc est distillé en eau-de-vie et vieilli des années en fût de chêne : 166 millions de bouteilles de cognac expédiées en 2024.' } } ] },
        en: { h: 'Three famous French vineyards', t: 'Tap a bar. The size of the vineyard, in hectares, on the same scale.' },
        fr: { h: 'Trois vignobles français célèbres', t: 'Touchez une barre. La taille du vignoble, en hectares, à la même échelle.' } },
      { type: 'quiz',
        en: { q: 'What did UNESCO add to the World Heritage list in 2015?', answer: 1, options: [
          { t: 'Reims Cathedral', why: 'The cathedral was listed much earlier, in 1991. In 2015 it was something bigger.' },
          { t: 'The Champagne hillsides, houses and cellars', why: 'Yes! Three parts: the slopes around Hautvillers and Aÿ, Saint-Nicaise hill in Reims, and the Avenue de Champagne in Épernay.' },
          { t: 'A single grand cru village', why: 'No: not one village but a whole working landscape, in three parts.' } ] },
        fr: { q: 'Qu’est-ce que l’UNESCO a inscrit au patrimoine mondial en 2015 ?', answer: 1, options: [
          { t: 'La cathédrale de Reims', why: 'La cathédrale a été inscrite bien plus tôt, en 1991. En 2015, c’était quelque chose de plus grand.' },
          { t: 'Les coteaux, maisons et caves de Champagne', why: 'Oui ! En trois parties : les coteaux autour d’Hautvillers et d’Aÿ, la colline Saint-Nicaise à Reims, et l’avenue de Champagne à Épernay.' },
          { t: 'Un seul village grand cru', why: 'Non : pas un village, mais tout un paysage vivant, en trois parties.' } ] } },
    ],
  },
  /* v1.101 (6 Dec 2026): Romans, « Durocortorum, la Reims romaine » (outline approved 6 Dec, MENU_IDEAS). Week 9, the
     first of the history chapters in date order. Core ideas the checks test: (1) the Remi sided with Rome early, so their
     town became a provincial capital and a crossroads of roads (quiz 3, dragmap 4); (2) Roman Reims is still there to see:
     the Porte de Mars and the Cryptoporticus; (3) the names are Latin: Remi → Reims, campania → Champagne (flip 8);
     (4) wine was drunk here, but no Roman vineyard has been found (myth 9). Facts checked 6 Dec (web): Remi envoys Iccius
     and Andecomborius, Caesar, Gallic War II.3 (57 BC); capital of Gallia Belgica under Augustus, Belgica Secunda from ~AD 300
     (Britannica); Via Agrippa Lyon → Reims → Boulogne; roads to Trier, Metz, Cologne, Bavay/Boulogne, Paris (Livius, Wikipedia
     « Durocortorum »); Porte de Mars 3rd c., ~32 × 13 m, a calendar of the months on its central vault, Romulus and Remus and
     Leda on the side vaults (Wikipedia; exact layout unconfirmed, so the text doesn't place them); Cryptoporticus 3rd c., north
     side of the forum, found 1830, square named Place du Forum 1932; grape pips, Bonhomme et al. 2021 (Sci. Rep.);
     Domitian's edict ~AD 92 (Suetonius), Probus ~AD 280; Champagne ← campania (Britannica); Clovis traditionally Christmas 496.
     Paintings ART_PROMPTS_v2 § RR (RR2 envoys + RR3 city painted from scratch). Piece 9 is a « true or myth » with a picture
     (v1.101: a truth chunk with `paint` gets the read layout). */
  {
    id: 'rom', icon: '🏛️', feature: '2027-03-02',
    en: { title: 'The Romans: Durocortorum, Roman Reims', sub: 'The tribe that chose Rome, and what is left to see' },
    fr: { title: 'Les Romains : Durocortorum, la Reims romaine', sub: 'La tribu qui a choisi Rome, et ce qu’il en reste' },
    chunks: [
      { type: 'read', photo: 'history/rom_empire_photo.jpg', paint: 'history/rom_empire_paint.jpg', credit: 'Map: Tataryn · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'From Rome to Reims', t: 'In <b>AD 117</b>, under the emperor Trajan, the Roman Empire was at its largest: all round the Mediterranean, from Britain to Egypt and from Spain to the Black Sea. Far up in the north of Gaul, on an open chalk plain, lay a busy Roman city called <b>Durocortorum</b>. Today we call it <b>Reims</b>. From Rome it was well over 1,000 km as the crow flies: weeks of travel on foot.' },
        fr: { h: 'De Rome à Reims', t: 'En <b>117 après J.-C.</b>, sous l’empereur Trajan, l’Empire romain est à son apogée : tout autour de la Méditerranée, de la Bretagne à l’Égypte, de l’Espagne à la mer Noire. Tout au nord de la Gaule, sur une plaine de craie, se trouve une ville romaine animée nommée <b>Durocortorum</b>. Aujourd’hui, on l’appelle <b>Reims</b>. Depuis Rome, plus de 1 000 km à vol d’oiseau : des semaines de voyage à pied.' } },
      { type: 'read', diagram: true, paint: 'history/rom_envoys_paint.jpg',
        en: { h: '57 BC: the tribe that chose Caesar', t: 'Before the Romans, the chalk plain belonged to the <b>Remi</b>, a Gallic tribe. In 57 BC Julius Caesar marched north with his legions, and the other tribes of northern Gaul made ready to fight him. The Remi did the opposite: they sent two of their leaders, <b>Iccius and Andecomborius</b>, to offer Caesar their friendship. Caesar wrote it down himself, in his book on the Gallic War. The Remi <b>stayed loyal to Rome</b> all through the wars that followed, and were rewarded for it. Their name lives on: <b>Remi → Reims</b>.' },
        fr: { h: '57 av. J.-C. : la tribu qui a choisi César', t: 'Avant les Romains, la plaine de craie appartient aux <b>Rèmes</b>, une tribu gauloise. En 57 av. J.-C., Jules César monte vers le nord avec ses légions, et les autres tribus du nord de la Gaule se préparent à le combattre. Les Rèmes font le contraire : ils envoient deux de leurs chefs, <b>Iccius et Andecomborius</b>, offrir leur amitié à César. César l’a écrit lui-même, dans sa Guerre des Gaules. Les Rèmes <b>restent fidèles à Rome</b> pendant toutes les guerres qui suivent, et en sont récompensés. Leur nom est resté : <b>Remi → Reims</b>.' } },
      { type: 'quiz',
        en: { q: 'Why did Durocortorum do so well under the Romans?', answer: 1, options: [
          { t: 'It beat the Romans in battle', why: 'No: the Remi never fought Rome.' },
          { t: 'Its tribe, the Remi, sided with Rome from the start', why: 'Yes! The Remi offered Caesar their friendship in 57 BC and stayed loyal, so Rome made their town an important capital.' },
          { t: 'It was the only town in northern Gaul', why: 'There were many towns; Durocortorum stood out because its people chose Rome.' } ] },
        fr: { q: 'Pourquoi Durocortorum a-t-elle si bien prospéré sous les Romains ?', answer: 1, options: [
          { t: 'Elle avait battu les Romains', why: 'Non : les Rèmes n’ont jamais combattu Rome.' },
          { t: 'Sa tribu, les Rèmes, s’était rangée du côté de Rome dès le début', why: 'Oui ! Les Rèmes ont offert leur amitié à César en 57 av. J.-C. et sont restés fidèles : Rome a fait de leur ville une capitale importante.' },
          { t: 'C’était la seule ville du nord de la Gaule', why: 'Il y avait bien d’autres villes ; Durocortorum s’est distinguée parce que ses habitants avaient choisi Rome.' } ] } },
      { type: 'dragmap', plain: 'history/rom_city_paint.jpg',
        targets: [
          { name: { en: 'The triumphal arch', fr: 'L’arc de triomphe' }, at: [805, 230] },
          { name: { en: 'Wine jars (amphorae)', fr: 'Des amphores de vin' }, at: [890, 525] },
          { name: { en: 'A Roman soldier', fr: 'Un soldat romain' }, at: [1300, 560] },
          { name: { en: 'Bread for sale', fr: 'Du pain à vendre' }, at: [1430, 450] },
          { name: { en: 'Red roof tiles', fr: 'Des tuiles rouges' }, at: [1210, 115] } ],
        en: { h: 'A capital city', t: 'Rome made Durocortorum the <b>capital of the province of Gallia Belgica</b>, one of the largest towns in Roman Gaul, with a forum, baths and an amphitheatre. Around AD 300 it became capital of a smaller province, Belgica Secunda. Its builders quarried the chalk beneath it (see « La craie »). Here is its main street around AD 250: drag each name onto its ring.', ok: 'Stone houses with red-tiled roofs and shady colonnades, shops, soldiers and wine from the south: a Roman city, much like the ones around the Mediterranean, at the far north of the empire.' },
        fr: { h: 'Une capitale', t: 'Rome fait de Durocortorum la <b>capitale de la province de Gaule Belgique</b>, l’une des plus grandes villes de la Gaule romaine, avec un forum, des thermes et un amphithéâtre. Vers 300, elle devient la capitale d’une province plus petite, la Belgique seconde. Ses bâtisseurs exploitent la craie du sous-sol (voir « La craie »). Voici sa grande rue vers 250 : faites glisser chaque nom sur son cercle.', ok: 'Des maisons de pierre aux toits de tuiles rouges, des colonnades à l’ombre, des boutiques, des soldats et du vin venu du sud : une ville romaine, comme celles de la Méditerranée, tout au nord de l’empire.' } },
      { type: 'read', photo: 'history/rom_roads_photo.jpg', paint: 'history/rom_roads_paint.jpg', credit: 'Map: ArdadN at English Wikipedia · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'All roads lead out of Reims', t: 'The Romans built straight, paved roads across Gaul, and Durocortorum sat at a <b>crossroads</b>. The great road ordered by Agrippa, the emperor Augustus’s right-hand man, ran from <b>Lyon</b> through Reims to <b>Boulogne</b>, the port for Britain. Other roads left the city for <b>Trier</b>, <b>Metz</b> and <b>Cologne</b> on the Rhine frontier, and for <b>Paris</b>. On this map the roads are the dark lines; Reims is the dot marked <i>Remi</i>. Some stretches are still used today, and old Roman roads here are often called « chaussée Brunehaut ».' },
        fr: { h: 'Toutes les routes partent de Reims', t: 'Les Romains tracent à travers la Gaule des routes droites et pavées, et Durocortorum est à un <b>carrefour</b>. La grande voie voulue par Agrippa, le bras droit de l’empereur Auguste, va de <b>Lyon</b> à <b>Boulogne</b>, le port vers la Bretagne, en passant par Reims. D’autres routes partent vers <b>Trèves</b>, <b>Metz</b> et <b>Cologne</b>, sur la frontière du Rhin, et vers <b>Paris</b>. Sur la carte, les routes sont les traits sombres ; Reims est le point marqué <i>Remi</i>. Certains tronçons servent encore aujourd’hui, et on appelle souvent ici les vieilles voies romaines « chaussée Brunehaut ».' } },
      { type: 'read', photo: 'history/rom_arch_photo.jpg', paint: 'history/rom_arch_paint.jpg', credit: 'Photo: Carole Raddato · CC BY-SA 2.0 · Wikimedia Commons',
        en: { h: 'The Porte de Mars', t: 'The arch at the end of that street is <b>still standing</b>. The <b>Porte de Mars</b>, built in the 3rd century, is about 32 m long and 13 m high, with three arches; it is often called the widest arch in the Roman world. Under its vaults are carvings: a <b>calendar of the months</b>, with the farm work of each season, and scenes from legends such as Romulus and Remus. It survived because in the Middle Ages it was built into the city walls as a gate.' },
        fr: { h: 'La porte de Mars', t: 'L’arc au bout de cette rue est <b>toujours debout</b>. La <b>porte de Mars</b>, construite au IIIe siècle, mesure environ 32 m de long et 13 m de haut, avec trois arches ; on dit souvent que c’est l’arc le plus large du monde romain. Sous ses voûtes, des sculptures : un <b>calendrier des mois</b>, avec les travaux des champs de chaque saison, et des scènes de légendes comme Romulus et Rémus. Il a survécu parce qu’au Moyen Âge il a été intégré aux remparts, comme porte de la ville.' } },
      { type: 'read', photo: 'history/rom_crypto_photo.jpg', paint: 'history/rom_crypto_paint.jpg', credit: 'Photo: Philippe Alès · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'The Cryptoporticus', t: 'In the middle of Reims, half underground, runs a long vaulted gallery: the <b>Cryptoporticus</b>. It was built in the 3rd century along the north side of the <b>forum</b>, the Roman city’s main square, perhaps as a cool covered walkway or a store. Forgotten for centuries, it was found again in <b>1830</b>. The square above it was renamed <b>Place du Forum</b> in 1932, and in summer you can walk down into the gallery.' },
        fr: { h: 'Le Cryptoportique', t: 'Au cœur de Reims, à moitié sous terre, s’étend une longue galerie voûtée : le <b>Cryptoportique</b>. Il est construit au IIIe siècle le long du côté nord du <b>forum</b>, la grande place de la ville romaine, peut-être comme promenade couverte et fraîche, ou comme entrepôt. Oublié pendant des siècles, il est redécouvert en <b>1830</b>. La place au-dessus a été rebaptisée <b>place du Forum</b> en 1932, et l’été, on peut descendre dans la galerie.' } },
      { type: 'flip', emoji: '🏛️',
        en: { q: 'Where do the names « Reims » and « Champagne » come from?', a: 'Both are Latin. Reims comes from the Remi, the Gallic tribe that sided with Caesar; Champagne from campania, the Romans’ word for open, flat country like the chalk plain around the city.' },
        fr: { q: 'D’où viennent les noms « Reims » et « Champagne » ?', a: 'Tous deux sont latins. Reims vient des Remi, la tribu gauloise qui s’est rangée du côté de César ; Champagne vient de campania, le mot des Romains pour un pays plat et ouvert, comme la plaine de craie autour de la ville.' } },
      { type: 'truth', truth: false, photo: 'history/rom_wine_photo.jpg', paint: 'history/rom_wine_paint.jpg', credit: 'Photo: Pimvantend · CC BY-SA 3.0 · Wikimedia Commons (a modern copy of a Roman wine ship)',
        en: { claim: 'The Romans planted Champagne’s vineyards.', why: 'Not proven! Grape pips dug up in Reims and Troyes show that wine was drunk here from the 1st century AD, but no Roman vineyard has been found in Champagne. Much of the wine came from the south, in amphorae and barrels, by boat along the rivers, like this wine ship. Around AD 92 the emperor Domitian even ordered vines pulled up in the provinces; about AD 280 the emperor Probus let the Gauls plant them again.' },
        fr: { claim: 'Ce sont les Romains qui ont planté les vignes de Champagne.', why: 'Rien ne le prouve ! Des pépins de raisin trouvés à Reims et à Troyes montrent qu’on buvait du vin ici dès le Ier siècle, mais aucun vignoble romain n’a été retrouvé en Champagne. Une grande partie du vin venait du sud, en amphores et en tonneaux, par bateau sur les rivières, comme ce navire à vin. Vers 92, l’empereur Domitien ordonne même d’arracher des vignes dans les provinces ; vers 280, l’empereur Probus permet aux Gaulois d’en replanter.' } },
      { type: 'read', photo: 'history/rom_clovis_photo.jpg', paint: 'history/rom_clovis_paint.jpg', credit: 'Painting: Master of Saint Giles, The Baptism of Clovis, c. 1500 · National Gallery of Art · CC0',
        en: { h: 'The bridge to the kings', t: 'The Roman Empire in the west came to an end in the 5th century, and the Franks took over northern Gaul. At Christmas, traditionally in <b>496</b>, the bishop of Reims, <b>Remi</b>, baptised the Frankish king <b>Clovis</b> in his church in Reims. That moment linked Roman Reims to the kings of France: for more than a thousand years, they came to Reims to be crowned. That story is the next chapter.' },
        fr: { h: 'Le pont vers les rois', t: 'L’Empire romain d’Occident prend fin au Ve siècle, et les Francs s’installent dans le nord de la Gaule. À Noël, en <b>496</b> selon la tradition, l’évêque de Reims, <b>Remi</b>, baptise le roi franc <b>Clovis</b> dans son église de Reims. Ce moment relie la Reims romaine aux rois de France : pendant plus de mille ans, ils viendront se faire sacrer à Reims. C’est l’histoire du prochain chapitre.' } },
    ],
  },
  /* v1.102 (6 Dec 2026): Medieval 1, « Le sacre », the kings of Reims, ~496–1825 (sketch v2 approved 6 Dec, MENU_IDEAS).
     Week 10. Core ideas the checks test: (1) Reims became the city where French kings were made, because Clovis was baptised
     there (quiz 3, flip 8); (2) the anointing, the « sacre », was the heart of the rite (order 5, flip 8); (3) not every king
     was crowned there (myth 10). Facts checked 6 Dec (web): the dove legend first told by Hincmar, 9th c. (« legend »);
     ampulla smashed 1793, a new one for 1825 (Wikipedia « Coronation of the French monarch »); cathedral begun 1211 after the
     1210 fire, ~2,300 statues (France.fr), Smiling Angel ~1236–45; order of the rite: night at the Palace of Tau, oath,
     anointing, crown, feast (Wikipedia; Jackson, Vive le Roi!, 1984, to read); Joan of Arc beside the altar 17 July 1429
     (Britannica); Louis the Pious crowned emperor in Reims 816; Reims fixed from Henri I (1027); Louis VIII 1223 first in the
     new cathedral; Louis XIV 7 June 1654; Charles X 29 May 1825, the last; « about 30 » kings (33/29/25 by who counts);
     Louis VI at Orléans 1108, Henri IV at Chartres 27 Feb 1594; champagne wine at the coronations at least from 1575 (UMC).
     Paintings ART_PROMPTS_v2 § SS1–SS4; the timeline (9) reuses them. Map (2) = PG2's rivers map. */
  {
    id: 'sac', icon: '👑', feature: '2027-03-09',
    en: { title: 'Medieval 1: the coronation, the kings of Reims', sub: 'Why the kings of France were made in Reims' },
    fr: { title: 'Le Moyen Âge 1 : le sacre des rois à Reims', sub: 'Pourquoi les rois de France étaient faits à Reims' },
    chunks: [
      { type: 'read', photo: 'history/sac_ampulla_photo.jpg', paint: 'history/sac_ampulla_paint.jpg', credit: 'Photo: Tangopaso · public domain · Wikimedia Commons',
        en: { h: 'The Holy Ampulla', t: 'The Romans chapter ended with Bishop Remi baptising King Clovis in Reims, around <b>496</b>. A <b>legend</b>, first written down by Archbishop Hincmar about 350 years later, adds that there was no holy oil to hand, so <b>a dove flew down from heaven</b> with a little flask of it: the <b>Holy Ampulla</b>. For centuries the kings of France were anointed with a drop of that oil. The flask was smashed in the Revolution, in 1793; this golden reliquary, with its little dove on top, holds the one made for the last coronation, in 1825.' },
        fr: { h: 'La Sainte Ampoule', t: 'Le chapitre des Romains se terminait sur le baptême du roi Clovis par l’évêque Remi, à Reims, vers <b>496</b>. Une <b>légende</b>, écrite pour la première fois par l’archevêque Hincmar quelque 350 ans plus tard, raconte qu’il n’y avait pas d’huile sainte sous la main : <b>une colombe descendit du ciel</b> avec une petite fiole, la <b>Sainte Ampoule</b>. Pendant des siècles, les rois de France ont été oints d’une goutte de cette huile. La fiole a été brisée à la Révolution, en 1793 ; ce reliquaire doré, avec sa petite colombe, abrite celle faite pour le dernier sacre, en 1825.' } },
      { type: 'chart', credit: 'Base: OpenStreetMap contributors (ODbL) · rivers in blue',
        chart: { kind: 'map', img: 'history/geo2_rivers_map.jpg', start: 0,
          labels: [ { at: [650, 515], en: 'Seine', fr: 'Seine' }, { at: [700, 262], en: 'Marne', fr: 'Marne' } ] },
        items: [
          { x: 860, y: 140, en: { tag: 'Reims', h: 'Reims: where kings were made', t: 'The city of Clovis’s baptism. From the 11th century almost every king of France came here to be anointed and crowned, in the cathedral.' }, fr: { tag: 'Reims', h: 'Reims : là où l’on faisait les rois', t: 'La ville du baptême de Clovis. À partir du XI<sup>e</sup> siècle, presque tous les rois de France viennent y être sacrés et couronnés, dans la cathédrale.' } },
          { x: 418, y: 272, anchor: 'end', en: { tag: 'Saint-Denis', h: 'Saint-Denis: where kings were buried', t: 'Just north of Paris, the abbey of Saint-Denis was the kings’ burial place. Its abbot also kept other treasures for the coronation and brought them to Reims.' }, fr: { tag: 'Saint-Denis', h: 'Saint-Denis : là où l’on enterrait les rois', t: 'Juste au nord de Paris, l’abbaye de Saint-Denis était la nécropole des rois. Son abbé gardait aussi d’autres objets du sacre et les apportait à Reims.' } },
          { x: 415, y: 306, lab: 'down', en: { tag: 'Paris', h: 'Paris: where kings lived', t: 'The capital, where the king held court. About 130 km from Reims: a journey of several days for a royal procession.' }, fr: { tag: 'Paris', h: 'Paris : là où vivaient les rois', t: 'La capitale, où le roi tenait sa cour. À environ 130 km de Reims : plusieurs jours de voyage pour un cortège royal.' } } ],
        en: { h: 'Crowned in Reims, buried at Saint-Denis', t: 'Tap a town. A king of France lived in Paris, was crowned in Reims, and was buried at Saint-Denis.' },
        fr: { h: 'Sacré à Reims, enterré à Saint-Denis', t: 'Touchez une ville. Un roi de France vivait à Paris, était sacré à Reims et enterré à Saint-Denis.' } },
      { type: 'quiz',
        en: { q: 'Why were the kings of France crowned in Reims?', answer: 0, options: [
          { t: 'Because Clovis, the first Christian king of the Franks, was baptised there', why: 'Yes! Reims was where the line of Christian kings began, and the Holy Ampulla was kept there.' },
          { t: 'Because Reims was the capital', why: 'No: the kings lived mostly in Paris. Reims was where they were made, not where they ruled.' },
          { t: 'Because it had the biggest cathedral in France', why: 'The coronations came first: the great cathedral was built for them, from 1211.' } ] },
        fr: { q: 'Pourquoi les rois de France étaient-ils sacrés à Reims ?', answer: 0, options: [
          { t: 'Parce que Clovis, premier roi chrétien des Francs, y avait été baptisé', why: 'Oui ! C’est à Reims que commençait la lignée des rois chrétiens, et la Sainte Ampoule y était gardée.' },
          { t: 'Parce que Reims était la capitale', why: 'Non : les rois vivaient surtout à Paris. Reims, c’est là où on les faisait rois, pas là où ils régnaient.' },
          { t: 'Parce qu’elle avait la plus grande cathédrale de France', why: 'Les sacres sont venus d’abord : la grande cathédrale a été construite pour eux, à partir de 1211.' } ] } },
      { type: 'read', photo: 'history/sac_cathedral_photo.jpg', paint: 'history/sac_cathedral_paint.jpg', credit: 'Photo: The Crazy Tourist · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'A cathedral built for kings', t: 'In 1210 a fire destroyed the old cathedral of Reims. The first stone of a new one was laid in <b>May 1211</b>, and it was built for the coronations: a long nave for the processions, and a west front covered with saints and kings. It has about <b>2,300 statues</b>. Look for the <b>Smiling Angel</b> by the left-hand doorway, carved in the 1230s or 1240s: it has become the symbol of Reims.' },
        fr: { h: 'Une cathédrale bâtie pour les rois', t: 'En 1210, un incendie détruit l’ancienne cathédrale de Reims. La première pierre d’une nouvelle est posée en <b>mai 1211</b>, et elle est construite pour les sacres : une longue nef pour les processions, et une façade couverte de saints et de rois. Elle compte environ <b>2 300 statues</b>. Cherchez l’<b>Ange au sourire</b> près du portail de gauche, sculpté dans les années 1230 ou 1240 : il est devenu le symbole de Reims.' } },
      { type: 'order', w: 460, font: 40,
        layers: [
          { h: 2, fill: 'gold', age: { en: 'step 5', fr: 'étape 5' }, en: { short: 'The great feast' }, fr: { short: 'Le grand festin' } },
          { h: 2, fill: 'apricot', age: { en: 'step 4', fr: 'étape 4' }, en: { short: 'The crown' }, fr: { short: 'La couronne' } },
          { h: 2, fill: 'rose', age: { en: 'step 3', fr: 'étape 3' }, en: { short: 'The anointing' }, fr: { short: 'L’onction' } },
          { h: 2, fill: 'sage', age: { en: 'step 2', fr: 'étape 2' }, en: { short: 'The oath' }, fr: { short: 'Le serment' } },
          { h: 2, fill: 'paper', age: { en: 'step 1', fr: 'étape 1' }, en: { short: 'A night at the palace' }, fr: { short: 'Une nuit au palais' } } ],
        en: { h: 'The coronation, step by step', t: 'A coronation could last five hours. Here are five of its moments, jumbled. Tap them to stack them in order: the first one you tap goes at the bottom.',
          ok: 'From the bottom up: the king slept at the archbishop’s palace; in the cathedral he swore to protect the Church and his people; he was anointed with oil from the Holy Ampulla, the « sacre » itself, the moment that made him king; then he was crowned; and the day ended with a great feast at the palace.',
          no: 'The first moment goes at the bottom. The ones with a red edge are out of place: tap one to lift it off.' },
        fr: { h: 'Le sacre, étape par étape', t: 'Un sacre pouvait durer cinq heures. Voici cinq de ses moments, mélangés. Touchez-les pour les empiler dans l’ordre : le premier touché va en bas.',
          ok: 'De bas en haut : le roi dort au palais de l’archevêque ; dans la cathédrale, il jure de protéger l’Église et son peuple ; il est oint avec l’huile de la Sainte Ampoule, le « sacre » lui-même, le moment qui le fait roi ; puis il est couronné ; et la journée se termine par un grand festin au palais.',
          no: 'Le premier moment va en bas. Ceux bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
      { type: 'read', photo: 'history/sac_joan_photo.jpg', paint: 'history/sac_joan_paint.jpg', credit: 'Painting: Jean-Auguste-Dominique Ingres, 1854 · Louvre · public domain · Wikimedia Commons',
        en: { h: 'Joan of Arc, 17 July 1429', t: 'In the Hundred Years’ War the English and their Burgundian allies held Reims, and Charles VII was still not truly king: he had never been anointed. In 1429 a young woman from Lorraine, <b>Joan of Arc</b>, raised the siege of Orléans and then led him all the way to Reims. On <b>17 July 1429</b> Charles was crowned in the cathedral, with Joan standing near the altar holding her banner. From then on, everyone could see he was the true king. Her statue on horseback stands by the cathedral today.' },
        fr: { h: 'Jeanne d’Arc, 17 juillet 1429', t: 'Pendant la guerre de Cent Ans, les Anglais et leurs alliés bourguignons tiennent Reims, et Charles VII n’est toujours pas vraiment roi : il n’a jamais été sacré. En 1429, une jeune Lorraine, <b>Jeanne d’Arc</b>, délivre Orléans, puis le conduit jusqu’à Reims. Le <b>17 juillet 1429</b>, Charles est sacré dans la cathédrale, Jeanne debout près de l’autel avec son étendard. Désormais, tout le monde voit en lui le vrai roi. Sa statue équestre se dresse aujourd’hui près de la cathédrale.' } },
      { type: 'read', photo: 'history/sac_tau_photo.jpg', paint: 'history/sac_tau_paint.jpg', credit: 'Photo: DXR · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'The Palace of Tau', t: 'Beside the cathedral stands the archbishops’ palace, the <b>Palace of Tau</b>. The king slept here the night before his coronation, and afterwards the court sat down to the great feast in its banqueting hall. Champagne’s own wine was served at the coronations, at least from 1575. Today the palace is a museum: its treasures include the <b>reliquary of the Holy Ampulla</b> and a jewel said to have belonged to Charlemagne, the « Talisman of Charlemagne ».' },
        fr: { h: 'Le palais du Tau', t: 'À côté de la cathédrale se trouve le palais des archevêques, le <b>palais du Tau</b>. Le roi y dormait la veille du sacre, et la cour s’y retrouvait ensuite pour le grand festin, dans la salle du Festin. Le vin de Champagne était servi aux sacres, au moins depuis 1575. Aujourd’hui, le palais est un musée : parmi ses trésors, le <b>reliquaire de la Sainte Ampoule</b> et un bijou qu’on dit avoir appartenu à Charlemagne, le « talisman de Charlemagne ».' } },
      { type: 'flip', emoji: '👑',
        en: { q: 'What made a medieval king of France truly king?', a: 'Being anointed in Reims with oil from the Holy Ampulla: the « sacre ». That is why Joan of Arc led Charles VII all the way to Reims in 1429.' },
        fr: { q: 'Qu’est-ce qui faisait vraiment d’un roi de France médiéval un roi ?', a: 'Être oint à Reims avec l’huile de la Sainte Ampoule : le « sacre ». C’est pour cela que Jeanne d’Arc a conduit Charles VII jusqu’à Reims en 1429.' } },
      { type: 'timeline',
        en: { h: 'A thousand years of coronations', t: 'Slide or tap the years. About 30 kings were crowned in Reims, from 816 to 1825.' },
        fr: { h: 'Mille ans de sacres', t: 'Faites glisser ou touchez les années. Une trentaine de rois ont été sacrés à Reims, de 816 à 1825.' },
        events: [
          { year: '816', plain: 'history/sac_ampulla_paint.jpg', en: { h: 'An emperor in Reims', t: 'The pope came to Reims to crown Louis the Pious, Charlemagne’s son, as emperor: the first of the great coronations here.' }, fr: { h: 'Un empereur à Reims', t: 'Le pape vient à Reims couronner Louis le Pieux, fils de Charlemagne, empereur : le premier des grands sacres rémois.' } },
          { year: '1027', plain: 'history/sac_tau_paint.jpg', en: { h: 'Reims for good', t: 'Henri I was crowned in Reims, and from then on Reims was the place, with very few exceptions.' }, fr: { h: 'Reims, pour de bon', t: 'Henri I<sup>er</sup> est sacré à Reims, et à partir de là c’est toujours Reims, à de rares exceptions près.' } },
          { year: '1223', plain: 'history/sac_cathedral_paint.jpg', en: { h: 'The new cathedral', t: 'Louis VIII was the first king crowned in the new Gothic cathedral, still being built around him.' }, fr: { h: 'La nouvelle cathédrale', t: 'Louis VIII est le premier roi sacré dans la nouvelle cathédrale gothique, encore en chantier autour de lui.' } },
          { year: '1654', plain: 'history/sac_tau_paint.jpg', en: { h: 'The Sun King', t: 'On 7 June 1654 the young Louis XIV, aged 15, was anointed and crowned in Reims.' }, fr: { h: 'Le Roi-Soleil', t: 'Le 7 juin 1654, le jeune Louis XIV, 15 ans, est sacré à Reims.' } },
          { year: '1825', plain: 'history/sac_ampulla_paint.jpg', en: { h: 'The very last', t: 'On 29 May 1825 Charles X was the last king of France crowned in Reims, with a new Holy Ampulla made for the day.' }, fr: { h: 'Le tout dernier', t: 'Le 29 mai 1825, Charles X est le dernier roi de France sacré à Reims, avec une nouvelle Sainte Ampoule faite pour l’occasion.' } } ] },
      { type: 'truth', truth: false,
        en: { claim: 'Every king of France was crowned in Reims.', why: 'Myth! Almost all of them, but not quite. Louis VI was crowned at Orléans in 1108, and Henri IV at Chartres in 1594, because his enemies held Reims. Napoleon, an emperor rather than a king, was crowned in Notre-Dame de Paris in 1804, and two of the last kings, Louis XVIII and Louis-Philippe, were never crowned at all.' },
        fr: { claim: 'Tous les rois de France ont été sacrés à Reims.', why: 'Mythe ! Presque tous, mais pas tout à fait. Louis VI a été sacré à Orléans en 1108, et Henri IV à Chartres en 1594, car ses ennemis tenaient Reims. Napoléon, empereur et non roi, a été sacré à Notre-Dame de Paris en 1804, et deux des derniers rois, Louis XVIII et Louis-Philippe, n’ont jamais été sacrés.' } },
    ],
  },
  /* v1.103 (7 Dec 2026): Medieval 2, « Comtes, foires et moines », ~1100–1300 (sketch v2 approved 6 Dec, MENU_IDEAS).
     Week 11. Core ideas the checks test: (1) Champagne was a rich county of its own, ruled from Troyes and Provins (read 1);
     (2) its six fairs made it the crossroads of European trade, because it lay between Flanders and Italy and its counts
     kept merchants safe and their deals enforced (dragmap 2, quiz 3); they faded after Champagne passed to the crown
     (read 4 → flip 8), and they were a money market, with credit from one fair to the next (read 4 → truth 10, v1.117);
     (3) monks kept the vines and the wine was still and pale red (read 7). v1.117: truth 10 was « the medieval wine was
     still », which retold read 7 and the spring refermentation of bub read 1 (one-home rule, HISTORY_OVERLAP_AUDIT.md).
     Sources (checked 6 Dec, web): Edwards & Ogilvie, « What lessons for economic development can we draw from the
     Champagne fairs? », Explorations in Economic History 49(2), 2012 (peer-reviewed: six fairs a year in four towns,
     peak in the 13th c., public courts, decline with the rulers' policies); UNESCO 2001 « Provins, Town of Medieval
     Fairs »; troy weight « may » come from Troyes (Wikipedia « probably », Britannica « supposedly »); Chrétien wrote
     Lancelot for Marie de Champagne, Perceval for Philip of Flanders (Cambridge Companion); Council of Troyes 13 Jan 1129
     (some say 1128); Urban II born at Châtillon-sur-Marne, pope 1088–99, First Crusade 1095, statue 1887; Hautvillers
     founded ~650 by Saint Nivard; Jeanne of Champagne married the future Philip IV 1284; Coteaux Champenois AOC 1974;
     grape pips from Reims and Troyes digs (Bonhomme et al., Scientific Reports 2021). Left out as unconfirmed: « Sire
     d'Aÿ », the river/mountain wine names. Fair-town ring positions on geo2_rivers_map from a fit to its Paris, Reims,
     Épernay and Troyes dots (x = 432 + (lon − 2.352) × 254.8, y = 521 − (lat − 48.297) × 390). Paintings § SS5–SS10. */
  {
    id: 'foi', icon: '🏰', feature: '2027-03-16',
    en: { title: 'Medieval 2: counts, fairs and monks', sub: 'When all of Europe came to Champagne to trade' },
    fr: { title: 'Le Moyen Âge 2 : comtes, foires et moines', sub: 'Quand toute l’Europe venait commercer en Champagne' },
    chunks: [
      { type: 'read', photo: 'history/foi_provins_photo.jpg', paint: 'history/foi_provins_paint.jpg', credit: 'Photo: Jean-Pol Grandmont · CC BY-SA 3.0 · Wikimedia Commons',
        en: { h: 'The counts of Champagne', t: 'While the kings of France were crowned in Reims, most of Champagne belonged to someone else: the <b>counts of Champagne</b>, some of the richest lords in Europe. They ruled from <b>Troyes</b> and <b>Provins</b>, and one of them, <b>Henri the Liberal</b> (count 1152–1181), was famous for his generous court. This tower, the <b>Tour César</b>, is the 12th-century keep of Provins. The medieval town around it is so well kept that UNESCO listed it in 2001 as « Provins, Town of Medieval Fairs ».' },
        fr: { h: 'Les comtes de Champagne', t: 'Pendant que les rois de France étaient sacrés à Reims, la plus grande partie de la Champagne appartenait à d’autres : les <b>comtes de Champagne</b>, parmi les seigneurs les plus riches d’Europe. Ils gouvernaient depuis <b>Troyes</b> et <b>Provins</b>, et l’un d’eux, <b>Henri le Libéral</b> (comte de 1152 à 1181), était célèbre pour sa cour généreuse. Cette tour, la <b>tour César</b>, est le donjon de Provins, du XII<sup>e</sup> siècle. La ville médiévale qui l’entoure est si bien conservée que l’UNESCO l’a inscrite en 2001 : « Provins, ville de foire médiévale ».' } },
      { type: 'dragmap', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors',
        dots: [
          { at: [432, 312], en: 'Paris', fr: 'Paris', size: 36, anchor: 'end' },
          { at: [860, 137], en: 'Reims', fr: 'Reims', size: 36, anchor: 'end' } ],
        targets: [
          { name: { en: 'Troyes', fr: 'Troyes' }, at: [871, 521] },
          { name: { en: 'Provins', fr: 'Provins' }, at: [673, 419] },
          { name: { en: 'Lagny', fr: 'Lagny' }, at: [523, 296] },
          { name: { en: 'Bar-sur-Aube', fr: 'Bar-sur-Aube' }, at: [1032, 546], lab: 'down' } ],
        en: { h: 'The six fairs', t: 'In the 12th and 13th centuries Champagne held <b>six great fairs a year</b>, each lasting about six weeks, in turn in <b>four towns</b>: Lagny opened the year in January, then Bar-sur-Aube, then Provins in May, Troyes’ « hot fair » in summer, Provins again in September and Troyes’ « cold fair » in winter. Champagne lay halfway between the cloth towns of <b>Flanders</b> in the north and the merchants of <b>Italy</b> in the south, and the counts gave merchants safe passage and their own courts to settle disputes. Drag each town onto its ring.', ok: 'All four! Troyes and Provins had two fairs each, Lagny and Bar-sur-Aube one: six fairs, all year round, so a merchant could always find one open.' },
        fr: { h: 'Les six foires', t: 'Aux XII<sup>e</sup> et XIII<sup>e</sup> siècles, la Champagne tient <b>six grandes foires par an</b>, d’environ six semaines chacune, tour à tour dans <b>quatre villes</b> : Lagny ouvre l’année en janvier, puis Bar-sur-Aube, Provins en mai, la « foire chaude » de Troyes en été, Provins de nouveau en septembre et la « foire froide » de Troyes en hiver. La Champagne se trouve à mi-chemin entre les villes drapières de <b>Flandre</b> au nord et les marchands d’<b>Italie</b> au sud, et les comtes offrent aux marchands un passage sûr et leurs propres tribunaux pour régler les litiges. Faites glisser chaque ville sur son cercle.', ok: 'Les quatre ! Troyes et Provins avaient deux foires chacune, Lagny et Bar-sur-Aube une : six foires, toute l’année, si bien qu’un marchand en trouvait toujours une ouverte.' } },
      { type: 'quiz',
        en: { q: 'Why did merchants from Flanders and Italy meet in Champagne?', answer: 1, options: [
          { t: 'Because Champagne made the finest cloth in Europe', why: 'No: the famous cloth came from Flanders. Champagne was where it was sold.' },
          { t: 'It lay halfway between them, and the counts kept merchants safe and their deals fair', why: 'Yes! The right place, and rulers who protected trade: safe roads, the counts’ own courts, and fairs all year round.' },
          { t: 'Because the king of France ordered them to', why: 'No: Champagne belonged to its counts, not the king, and it was the counts who made the fairs work.' } ] },
        fr: { q: 'Pourquoi les marchands de Flandre et d’Italie se retrouvaient-ils en Champagne ?', answer: 1, options: [
          { t: 'Parce que la Champagne faisait le plus beau drap d’Europe', why: 'Non : le drap célèbre venait de Flandre. La Champagne, c’est là où on le vendait.' },
          { t: 'Elle était à mi-chemin, et les comtes protégeaient les marchands et leurs affaires', why: 'Oui ! Le bon endroit, et des seigneurs qui protégeaient le commerce : des routes sûres, les tribunaux des comtes, et des foires toute l’année.' },
          { t: 'Parce que le roi de France le leur ordonnait', why: 'Non : la Champagne appartenait à ses comtes, pas au roi, et ce sont les comtes qui faisaient marcher les foires.' } ] } },
      { type: 'read', photo: 'history/foi_market_photo.jpg', paint: 'history/foi_market_paint.jpg', credit: 'Miniature, about 1330 (the Lendit fair near Paris) · public domain · Wikimedia Commons',
        en: { h: 'What was for sale?', t: 'Flemish <b>cloth</b> and wool came south; <b>spices</b>, <b>silk</b>, dyes and alum came north from Italy and the East; there were furs, leather, horses and wine too. Above all, the fairs became Europe’s great <b>money market</b>: money-changers set up their tables, and merchants settled their debts and lent on credit from one fair to the next. Even a weight may carry Troyes’ name: <b>troy weight</b>, still used for gold and silver. But the good times ended. In <b>1284</b> Jeanne, the last countess, married the future king Philip IV, and Champagne slowly passed to the crown. New rulers brought new taxes and wars, Italian ships began sailing straight to Flanders by sea, and by the mid-1300s the fairs were only local markets.' },
        fr: { h: 'Que vendait-on ?', t: 'Le <b>drap</b> et la laine de Flandre descendaient vers le sud ; les <b>épices</b>, la <b>soie</b>, les teintures et l’alun montaient d’Italie et d’Orient ; il y avait aussi des fourrures, du cuir, des chevaux et du vin. Surtout, les foires devinrent le grand <b>marché de l’argent</b> de l’Europe : les changeurs y dressaient leurs tables, et les marchands y réglaient leurs dettes et se faisaient crédit d’une foire à l’autre. Même une unité de poids porte peut-être le nom de Troyes : l’<b>once troy</b>, toujours utilisée pour l’or et l’argent. Mais les beaux jours prirent fin. En <b>1284</b>, Jeanne, la dernière comtesse, épousa le futur roi Philippe IV, et la Champagne passa peu à peu à la couronne. Les nouveaux maîtres apportèrent impôts et guerres, les navires italiens se mirent à aller directement en Flandre par la mer, et vers le milieu du XIV<sup>e</sup> siècle les foires n’étaient plus que des marchés locaux.' } },
      { type: 'read', photo: 'history/foi_lancelot_photo.jpg', paint: 'history/foi_lancelot_paint.jpg', credit: 'Miniature, 15th century · BnF, Français 119 · public domain · Wikimedia Commons',
        en: { h: 'Chrétien de Troyes and the knights of the Round Table', t: 'The court of the counts at Troyes was a home for poets. Countess <b>Marie de Champagne</b>, Henri the Liberal’s wife, gave the poet <b>Chrétien de Troyes</b> the story of <b>Lancelot</b>, the knight who rescues Queen Guinevere, here fighting the wicked Meleagant. Chrétien, writing in the 1170s and 1180s, was the first to tell of <b>Camelot</b>, of Lancelot’s love for Guinevere and of the <b>Grail</b>. The Grail story, <i>Perceval</i>, was written later for another patron, Philip of Flanders, and left unfinished. King Arthur’s best-known tales grew from Champagne.' },
        fr: { h: 'Chrétien de Troyes et les chevaliers de la Table ronde', t: 'La cour des comtes, à Troyes, accueillait les poètes. La comtesse <b>Marie de Champagne</b>, épouse d’Henri le Libéral, donna au poète <b>Chrétien de Troyes</b> l’histoire de <b>Lancelot</b>, le chevalier qui délivre la reine Guenièvre, ici face au cruel Méléagant. Chrétien, qui écrit dans les années 1170 et 1180, est le premier à parler de <b>Camelot</b>, de l’amour de Lancelot pour Guenièvre et du <b>Graal</b>. Le conte du Graal, <i>Perceval</i>, fut écrit plus tard pour un autre protecteur, Philippe de Flandre, et resta inachevé. Les plus célèbres histoires du roi Arthur sont nées en Champagne.' } },
      { type: 'read', photo: 'history/foi_urban_photo.jpg', paint: 'history/foi_urban_paint.jpg', credit: 'Photo: JensKunstfreund · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'Knights and popes', t: 'Champagne gave the Church some of its great men. <b>Odo of Châtillon</b>, born around 1040 at Châtillon-sur-Marne, among the vineyards, became <b>Pope Urban II</b> in 1088, and in <b>1095</b> called the First Crusade. His giant statue, put up in 1887, looks out over the Marne valley from his family’s old castle hill. In <b>January 1129</b> (some say 1128) a church council met at <b>Troyes</b>, led by Bernard of Clairvaux, the great monk of Champagne, and gave the new order of the <b>Knights Templar</b> its rule.' },
        fr: { h: 'Chevaliers et papes', t: 'La Champagne a donné à l’Église quelques-uns de ses grands hommes. <b>Eudes de Châtillon</b>, né vers 1040 à Châtillon-sur-Marne, au milieu des vignes, devient le <b>pape Urbain II</b> en 1088, et lance en <b>1095</b> la première croisade. Sa statue géante, élevée en 1887, regarde la vallée de la Marne depuis la colline de l’ancien château de sa famille. En <b>janvier 1129</b> (certains disent 1128), un concile se réunit à <b>Troyes</b>, mené par Bernard de Clairvaux, le grand moine champenois, et donne sa règle au nouvel ordre des <b>Templiers</b>.' } },
      { type: 'read', photo: 'history/foi_abbey_photo.jpg', paint: 'history/foi_abbey_paint.jpg', credit: 'Photo: Antoine Rex · CC0 · Wikimedia Commons',
        en: { h: 'The monks and the vines', t: 'Through the Middle Ages much of the best vineyard belonged to the Church. The Benedictine abbey of <b>Hautvillers</b>, above the Marne, was founded around <b>650</b> by Saint Nivard, a bishop of Reims, and its monks tended vines on the slopes for more than a thousand years; the archbishops of Reims owned vines here and at Épernay too. Their wine was <b>still, not sparkling</b>: a pale, pinkish red made from Pinot Noir. You can still taste wine like it today: still red Champagne wine is sold as <b>Coteaux Champenois</b>.' },
        fr: { h: 'Les moines et la vigne', t: 'Au Moyen Âge, une grande partie des meilleures vignes appartenait à l’Église. L’abbaye bénédictine d’<b>Hautvillers</b>, au-dessus de la Marne, a été fondée vers <b>650</b> par saint Nivard, évêque de Reims, et ses moines ont cultivé la vigne sur les coteaux pendant plus de mille ans ; les archevêques de Reims avaient aussi des vignes ici et à Épernay. Leur vin était <b>tranquille, pas pétillant</b> : un rouge pâle, rosé, fait de pinot noir. On peut encore goûter un vin de ce genre aujourd’hui : le vin rouge tranquille de Champagne se vend sous le nom de <b>coteaux champenois</b>.' } },
      { type: 'flip', emoji: '⚖️',
        en: { q: 'Why did the great fairs of Champagne fade away?', a: 'New rulers, new rules, new routes: after 1284 Champagne passed to the French crown, which brought taxes and wars, and Italian ships began sailing straight to Flanders by sea.' },
        fr: { q: 'Pourquoi les grandes foires de Champagne ont-elles décliné ?', a: 'Nouveaux maîtres, nouvelles règles, nouvelles routes : après 1284, la Champagne passe à la couronne de France, avec impôts et guerres, et les navires italiens vont directement en Flandre par la mer.' } },
      { type: 'read', photo: 'history/foi_harvest_photo.jpg', paint: 'history/foi_harvest_paint.jpg', credit: 'Limbourg brothers and Jean Colombe, Très Riches Heures du duc de Berry, September · Musée Condé · public domain (a harvest at Saumur, standing in for any medieval harvest)',
        en: { h: 'The wine of kings', t: 'Every September the whole village turned out for the harvest, as in this famous calendar page from the 1400s. Grape pips dug up in Reims and Troyes show that vines were grown and wine was drunk here all through the Middle Ages. The still wines of Reims, Épernay and <b>Aÿ</b> were prized by kings, poured at the coronation feasts in the Palace of Tau, and sent to Paris along the Marne. King <b>Henri IV</b> (1589–1610), it is said, loved the wine of Aÿ above all others.' },
        fr: { h: 'Le vin des rois', t: 'Chaque mois de septembre, tout le village participait aux vendanges, comme sur cette célèbre page de calendrier des années 1400. Des pépins de raisin trouvés à Reims et à Troyes montrent qu’on cultivait la vigne et qu’on buvait du vin ici pendant tout le Moyen Âge. Les vins tranquilles de Reims, d’Épernay et d’<b>Aÿ</b> étaient appréciés des rois, servis aux festins du sacre au palais du Tau et envoyés à Paris par la Marne. Le roi <b>Henri IV</b> (1589–1610), dit-on, aimait le vin d’Aÿ plus que tout autre.' } },
      { type: 'truth', truth: true,
        en: { claim: 'At the fairs of Champagne, a merchant could buy on credit and pay at the next fair.', why: 'True! The fairs were Europe’s great money market as much as a market for goods: money-changers set up their tables, and merchants settled their debts and lent on credit from one fair to the next.' },
        fr: { claim: 'Aux foires de Champagne, un marchand pouvait acheter à crédit et payer à la foire suivante.', why: 'Vrai ! Les foires étaient le grand marché de l’argent de l’Europe autant qu’un marché de marchandises : les changeurs y installaient leurs tables, et les marchands réglaient leurs dettes et prêtaient à crédit d’une foire à l’autre.' } },
    ],
  },
  /* v1.108 (8 Dec 2026): Birth of the bubbles, « Naissance des bulles », ~1660–1799 (SKETCH v2 in MENU_IDEAS, fact-checked
     7 Dec, approved « approved, go ahead and generate the art »). Week 12. Core ideas the checks test: (1) bubbles were a fault
     before they were a fashion, and only a small share sparkled even in the 1700s; (2) sugar, stronger English glass and the
     1728 decree made the trade possible (quiz 4, quiz 9); (3) the first houses were born, Veuve Clicquot among them, and the
     Revolution swept the abbeys away (order 7). No flip (the user, 8 Dec: pieces that make her commit first), so the sketch's
     flip 9 is a multiple-choice question. Facts: Merret's paper read 17 Dec 1662 (Royal Society archive; Atlas Obscura's 1663
     loses); the 1615 proclamation on wood fuel, the glass-bottle link written softly (« often said »); Dom Pérignon cellar
     master ~1668–1715, kept bubbles OUT, white juice from black grapes, blends; Godinot 1718; the blind/stars legend is Dom
     Groussard 1821 (histoire's myth, only pointed to); arrêt of 25 May 1728, baskets of 50 or 100 (secondary source only, kept
     light); Ruinart 1729, Forest-Fourneaux 1734 (Taittinger 1932), Moët 1743, Lanson 1760, Veuve Clicquot 1772 (Philippe
     Clicquot); the Regent 1715–23, ~1 bottle in 10 sparkled; Pompadour « is said to have »; Hautvillers abbey suppressed in
     the Revolution, now Moët & Chandon's (dates differ, so no date); the Ampulla smashed 7 Oct 1793 by Philippe Rühl, fragments
     kept at the Archbishopric; the coupe ~1663 in England, Marie-Antoinette's Sèvres bowls at Rambouillet (Apollo; Snopes).
     Paintings § UU; photos resized to their paintings (originals build/snaps/bub_photo_orig/). */
  {
    id: 'bub', icon: '🫧', feature: '2027-03-23',
    en: { title: 'The birth of the bubbles, 1660–1799', sub: 'From the devil’s wine to the wine of kings' },
    fr: { title: 'Naissance des bulles, 1660-1799', sub: 'Du vin du diable au vin des rois' },
    chunks: [
      { type: 'read', diagram: true, paint: 'history/bub_devil_paint.jpg',
        en: { h: 'The devil’s wine', t: 'Champagne has cold winters. In the autumn the new wine starts to ferment, then the cold stops it before all the sugar has turned to alcohol. In spring, as the cellars warm up, the fermentation <b>starts again</b>, and in a closed bottle the gas has nowhere to go: the wine fizzes, corks fly and bottles <b>burst</b>. For the winemakers of the 1600s these bubbles were a <b>fault</b>, and the wine got a nickname: « le vin du diable », the devil’s wine. (Much later, cellar workers wore iron masks against the flying glass.)' },
        fr: { h: 'Le vin du diable', t: 'La Champagne a des hivers froids. À l’automne, le vin nouveau commence à fermenter, puis le froid l’arrête avant que tout le sucre ne soit devenu alcool. Au printemps, quand les caves se réchauffent, la fermentation <b>repart</b>, et dans une bouteille fermée le gaz ne peut pas s’échapper : le vin pétille, les bouchons sautent et les bouteilles <b>éclatent</b>. Pour les vignerons du XVII<sup>e</sup> siècle, ces bulles sont un <b>défaut</b>, et le vin y gagne un surnom : « le vin du diable ». (Bien plus tard, les ouvriers des caves porteront des masques de fer contre les éclats de verre.)' } },
      { type: 'read', photo: 'history/bub_merret_photo.jpg', paint: 'history/bub_merret_paint.jpg', credit: 'Gresham College, engraving published by Alexander Hogg · Wellcome Collection V0013073 · CC BY 4.0',
        en: { h: 'London, 17 December 1662', t: 'The first written recipe for sparkling wine is <b>English</b>. At Gresham College in London, where the new <b>Royal Society</b> met, the doctor <b>Christopher Merret</b> read a paper to the scientists on 17 December 1662: English wine-coopers, he said, added <b>sugar and molasses</b> to their wines to make them « brisk and sparkling ». The English also had strong bottles: from <b>1615</b> their glassmakers had to burn coal instead of wood, and the hotter furnaces, it is often said, gave thicker, tougher glass that could hold the pressure.' },
        fr: { h: 'Londres, 17 décembre 1662', t: 'La première recette écrite du vin mousseux est <b>anglaise</b>. Au Gresham College de Londres, où se réunit la toute nouvelle <b>Royal Society</b>, le médecin <b>Christopher Merret</b> lit le 17 décembre 1662 un mémoire aux savants : les tonneliers anglais, dit-il, ajoutent du <b>sucre et de la mélasse</b> à leurs vins pour les rendre « vifs et pétillants ». Et les Anglais ont des bouteilles solides : depuis <b>1615</b>, leurs verriers doivent brûler du charbon au lieu du bois, et ces fours plus chauds, dit-on souvent, donnent un verre plus épais et plus résistant, capable de tenir la pression.' } },
      { type: 'read', diagram: true, paint: 'history/bub_perignon_paint.jpg',
        en: { h: 'Dom Pérignon at Hautvillers', t: 'In <b>1668</b> a young Benedictine monk, <b>Dom Pierre Pérignon</b>, became cellar master of the abbey of <b>Hautvillers</b>, above the Marne near Épernay. He held the job for almost fifty years, until his death in 1715. What did he really do? He tried to <b>keep the bubbles out</b>, which burst his bottles. He pressed <b>black grapes</b> quickly and gently to get <b>white juice</b>, and he <b>blended</b> grapes from different plots to make a better wine. His rules were written down in 1718 by Canon Godinot. So, despite the legend, he did not invent champagne.' },
        fr: { h: 'Dom Pérignon à Hautvillers', t: 'En <b>1668</b>, un jeune moine bénédictin, <b>Dom Pierre Pérignon</b>, devient cellérier de l’abbaye d’<b>Hautvillers</b>, au-dessus de la Marne, près d’Épernay. Il le restera près de cinquante ans, jusqu’à sa mort en 1715. Qu’a-t-il vraiment fait ? Il a cherché à <b>empêcher les bulles</b>, qui faisaient éclater ses bouteilles. Il pressait vite et doucement les <b>raisins noirs</b> pour obtenir un <b>jus blanc</b>, et il <b>assemblait</b> les raisins de parcelles différentes pour faire un meilleur vin. Ses règles ont été mises par écrit en 1718 par le chanoine Godinot. Malgré la légende, il n’a donc pas inventé le champagne.' } },
      { type: 'quiz',
        en: { q: 'What made the first sparkling wines possible?', answer: 0, options: [
          { t: 'Sugar for a second fermentation, and bottles strong enough to hold it', why: 'Yes! The sugar makes the gas, and only thick, strong glass can keep it in without bursting.' },
          { t: 'Dom Pérignon’s secret recipe', why: 'No: he tried to keep the bubbles out! The first written recipe is Merret’s, in London, in 1662.' },
          { t: 'Adding gas from a machine', why: 'No: there were no such machines in the 1600s. The bubbles come from the wine’s own fermentation in the bottle.' } ] },
        fr: { q: 'Qu’est-ce qui a rendu possibles les premiers vins mousseux ?', answer: 0, options: [
          { t: 'Du sucre pour une seconde fermentation, et des bouteilles assez solides pour la tenir', why: 'Oui ! Le sucre fait le gaz, et seul un verre épais et solide peut le garder sans éclater.' },
          { t: 'La recette secrète de Dom Pérignon', why: 'Non : il cherchait à empêcher les bulles ! La première recette écrite est celle de Merret, à Londres, en 1662.' },
          { t: 'Du gaz ajouté par une machine', why: 'Non : ces machines n’existaient pas au XVII<sup>e</sup> siècle. Les bulles viennent de la fermentation du vin lui-même, dans la bouteille.' } ] } },
      { type: 'read', diagram: true, paint: 'history/bub_baskets_paint.jpg',
        en: { h: '1728: champagne may travel in bottles', t: 'Until then, French wine had to travel in <b>barrels</b>, which let the bubbles escape. In <b>1728</b> a decree of the king’s council allowed the wine of Champagne to be shipped <b>in bottles</b>, packed in baskets of 50 or 100. The trade could begin, and the first champagne houses were born: <b>Ruinart</b> in Reims in <b>1729</b>, the oldest house that has only ever made champagne; Forest-Fourneaux in 1734 (today’s Taittinger); <b>Moët</b> in Épernay in <b>1743</b>; Lanson in 1760; and in <b>1772</b> a Reims merchant, Philippe Clicquot, founded the house that his son’s widow would make famous: <b>Veuve Clicquot</b>.' },
        fr: { h: '1728 : le champagne peut voyager en bouteilles', t: 'Jusque-là, le vin français devait voyager en <b>tonneaux</b>, où les bulles s’échappaient. En <b>1728</b>, un arrêt du conseil du roi permet d’expédier le vin de Champagne <b>en bouteilles</b>, dans des paniers de 50 ou de 100. Le commerce peut commencer, et les premières maisons naissent : <b>Ruinart</b> à Reims en <b>1729</b>, la plus ancienne maison à n’avoir jamais fait que du champagne ; Forest-Fourneaux en 1734 (l’actuel Taittinger) ; <b>Moët</b> à Épernay en <b>1743</b> ; Lanson en 1760 ; et en <b>1772</b>, un négociant rémois, Philippe Clicquot, fonde la maison que la veuve de son fils rendra célèbre : <b>Veuve Clicquot</b>.' } },
      { type: 'read', diagram: true, paint: 'history/bub_regent_paint.jpg',
        en: { h: 'Champagne at court', t: 'After Louis XIV died in 1715, his nephew <b>Philippe d’Orléans</b> ruled France as Regent until 1723, and his late suppers in Paris made <b>sparkling champagne</b> the height of fashion. Young nobles loved the froth; old-fashioned drinkers grumbled that it hid the wine. Even so, only about <b>one bottle in ten</b> from Champagne sparkled; most of its wine was still still. Later, <b>Madame de Pompadour</b> is said to have called it the only wine that leaves a woman beautiful after drinking it, though no one has found the words in anything she wrote.' },
        fr: { h: 'Le champagne à la cour', t: 'À la mort de Louis XIV en 1715, son neveu <b>Philippe d’Orléans</b> gouverne la France comme Régent jusqu’en 1723, et ses soupers parisiens font du <b>champagne mousseux</b> le comble de la mode. Les jeunes nobles adorent la mousse ; les amateurs à l’ancienne grognent qu’elle cache le vin. Pourtant, à peine <b>une bouteille sur dix</b> de Champagne pétille ; la plupart de ses vins restent tranquilles. Plus tard, <b>Madame de Pompadour</b> aurait dit que c’est le seul vin qui laisse une femme belle après l’avoir bu, même si personne n’a trouvé ces mots dans ses écrits.' } },
      { type: 'order', w: 440, font: 42,
        layers: [
          { h: 2, fill: 'gold', age: { en: '1772', fr: '1772' }, en: { short: 'Clicquot is founded' }, fr: { short: 'Fondation de Clicquot' } },
          { h: 2, fill: 'apricot', age: { en: '1743', fr: '1743' }, en: { short: 'Moët is founded' }, fr: { short: 'Fondation de Moët' } },
          { h: 2, fill: 'rose', age: { en: '1728', fr: '1728' }, en: { short: 'Bottles may travel' }, fr: { short: 'Le vin voyage en bouteilles' } },
          { h: 2, fill: 'sage', age: { en: '1668', fr: '1668' }, en: { short: 'Dom Pérignon arrives' }, fr: { short: 'Dom Pérignon arrive' } },
          { h: 2, fill: 'paper', age: { en: '1662', fr: '1662' }, en: { short: 'Merret’s paper' }, fr: { short: 'Le mémoire de Merret' } } ],
        en: { h: 'Put the bubbles in order', t: 'Five moments in the birth of champagne, jumbled. Tap them to stack them in the order they happened: the first one you tap goes at the bottom. Tap a stacked one to lift it off.',
          ok: 'From the bottom up: Merret’s paper in London, 1662; Dom Pérignon at Hautvillers, 1668; the decree that let champagne travel in bottles, 1728; Moët, 1743; and Clicquot, 1772.',
          no: 'The earliest goes at the bottom. The ones with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Remettez les bulles dans l’ordre', t: 'Cinq moments de la naissance du champagne, mélangés. Touchez-les pour les empiler dans l’ordre où ils se sont passés : le premier touché va en bas. Touchez un moment empilé pour le retirer.',
          ok: 'De bas en haut : le mémoire de Merret à Londres, 1662 ; Dom Pérignon à Hautvillers, 1668 ; l’arrêt qui laisse le champagne voyager en bouteilles, 1728 ; Moët, 1743 ; et Clicquot, 1772.',
          no: 'Le plus ancien va en bas. Ceux qui sont bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
      { type: 'read', diagram: true, paint: 'history/bub_ampulla_paint.jpg',
        en: { h: 'The Revolution', t: 'In 1789 the Revolution swept the old France away. The abbeys were closed and their monks sent away: <b>Hautvillers</b>, Dom Pérignon’s abbey, was sold off, and today it belongs to Moët & Chandon. In Reims, on <b>7 October 1793</b>, the revolutionary <b>Philippe Rühl</b> smashed the <b>Holy Ampulla</b>, the little flask of oil used to anoint the kings (remember the coronations?), on the pedestal of the king’s statue in the square. Brave witnesses picked up a few fragments, and they are still kept in Reims today.' },
        fr: { h: 'La Révolution', t: 'En 1789, la Révolution balaie la vieille France. Les abbayes sont fermées et leurs moines chassés : <b>Hautvillers</b>, l’abbaye de Dom Pérignon, est vendue, et elle appartient aujourd’hui à Moët & Chandon. À Reims, le <b>7 octobre 1793</b>, le révolutionnaire <b>Philippe Rühl</b> brise la <b>Sainte Ampoule</b>, la petite fiole d’huile qui servait à oindre les rois (vous vous souvenez du sacre ?), sur le socle de la statue du roi, sur la place. Des témoins courageux en ramassent quelques fragments, toujours conservés à Reims aujourd’hui.' } },
      { type: 'quiz',
        en: { q: 'How did a winemaker’s fault become a fashion?', answer: 2, options: [
          { t: 'Dom Pérignon invented a way to make bubbles on purpose', why: 'No: he spent his life trying to keep the bubbles out of his wine!' },
          { t: 'A king ordered every bottle to sparkle', why: 'No: even in the 1700s only about one bottle in ten sparkled. No law made it fizzy.' },
          { t: 'Sugar, stronger glass, bottles allowed to travel, and the court made it chic', why: 'Yes! The English showed how with sugar and strong bottles, the 1728 decree let it travel, and the Regent’s suppers made it the fashion.' } ] },
        fr: { q: 'Comment le défaut d’un vigneron est-il devenu une mode ?', answer: 2, options: [
          { t: 'Dom Pérignon a inventé une façon de faire des bulles exprès', why: 'Non : il a passé sa vie à essayer d’empêcher les bulles !' },
          { t: 'Un roi a ordonné que chaque bouteille pétille', why: 'Non : au XVIII<sup>e</sup> siècle, à peine une bouteille sur dix pétillait. Aucune loi ne l’a rendu mousseux.' },
          { t: 'Le sucre, un verre plus solide, des bouteilles autorisées à voyager, et la cour qui en a fait une mode', why: 'Oui ! Les Anglais ont montré la voie avec le sucre et des bouteilles solides, l’arrêt de 1728 l’a laissé voyager, et les soupers du Régent en ont fait la mode.' } ] } },
      { type: 'truth', truth: false, photo: 'history/bub_coupe_photo.jpg', paint: 'history/bub_coupe_paint.jpg', credit: 'Photo: Chatsam, the Queen’s Dairy at Rambouillet · CC BY-SA 3.0 · Wikimedia Commons',
        en: { claim: 'The coupe glass was modelled on Marie-Antoinette’s breast.', why: 'Myth! The wide, shallow coupe was made in England around <b>1663</b>, almost ninety years before she was born. The kernel of truth is here, in her dairy at <b>Rambouillet</b>: she had cups for milk made at Sèvres in the shape of a breast. The same story is told of Madame de Pompadour, Madame du Barry and the empress Joséphine.' },
        fr: { claim: 'La coupe à champagne a été moulée sur le sein de Marie-Antoinette.', why: 'Mythe ! La coupe large et peu profonde a été fabriquée en Angleterre vers <b>1663</b>, près de quatre-vingt-dix ans avant sa naissance. Le grain de vérité est ici, dans sa laiterie de <b>Rambouillet</b> : elle s’était fait faire à Sèvres des bols à lait en forme de sein. On raconte la même histoire de Madame de Pompadour, de Madame du Barry et de l’impératrice Joséphine.' } },
    ],
  },
  /* v1.104 (7 Dec 2026): Napoleon, « L'Empereur et le champagne », 1779–1815 (sketch v2 approved 7 Dec, MENU_IDEAS).
     Week 13. Core ideas the checks test: (1) Napoleon was Moët's friend and best-known customer, and Moët built the
     Trianon to receive him (reads 1–3, quiz 4); (2) the war of 1814 was fought across Champagne, and the officers who
     drank its cellars became its customers (dragmap 6, reads 7–8, flip 9); (3) the Civil Code shut married women out of
     business but not widows: the opening for the « grandes dames » (read 5 → women chapter).
     Sources (checked 6 Dec, web): Brienne 1779–1784; Moët « met » Bonaparte there (fellow pupil or salesman: sources
     differ, so neither is claimed); supplier from about 1801, imperial visit to Épernay 26 July 1807 (Project MUSE book
     excerpt); Trianon 1805–1817 (UMC, Moët); Code civil 21 March 1804, a wife needed her husband's consent to contract,
     a widow regained full capacity (Matchutadze, Univ. Belgrade law journal; VUB « Bending the Code civil »); Barbe-Nicole
     Clicquot widowed 1805; campaign of 1814: Brienne 29 Jan, Montmirail 11 Feb (Six Days 10–15 Feb), Reims 12–13 March
     (Saint-Priest, an émigré in Russian service, mortally wounded; no casualty figure: sources range 3,000–8,000),
     Arcis-sur-Aube 20–21 March, Paris surrenders 31 March, abdication 6 April; Moët's Légion d'honneur « in March 1814 »
     (Wikidata 18th, Kladstrup 14th); « these officers who ruin me today… » is attributed; the « victory/defeat » line has
     no source in Napoleon (Barry Popik, VinePair); Brut Impérial 1869, the centenary of his birth. Battle rings on
     geo2_rivers_map from the foi fit (x = 432 + (lon − 2.352) × 254.8, y = 521 − (lat − 48.297) × 390): Brienne 986,484 ·
     Montmirail 734,297 · Reims 860,137 · Arcis 888,429 (an Épernay dot at 841,230 was dropped: its name ran into Montmirail's). Paintings § TT (Brienne = TT1 v1, Consul = TT2b). */
  {
    id: 'nap', icon: '🎖️', feature: '2027-03-30',
    en: { title: 'Napoleon and champagne', sub: 'The emperor, his friend Moët and the war of 1814' },
    fr: { title: 'Napoléon et le champagne', sub: 'L’empereur, son ami Moët et la guerre de 1814' },
    chunks: [
      { type: 'read', photo: 'history/nap_brienne_photo.jpg', paint: 'history/nap_brienne_paint.jpg', credit: 'Job (J. M. G. Onfroy de Bréville), Napoleon at Brienne, 1910 · public domain · Wikimedia Commons',
        en: { h: 'A cadet at Brienne', t: 'In 1779 a nine-year-old boy from Corsica, <b>Napoleone Buonaparte</b>, arrived at the royal military school of <b>Brienne-le-Château</b>, in the south of Champagne. He stayed five years, a lonely, serious pupil who loved maths and history. Here, around 1782, he met <b>Jean-Rémy Moët</b>, a young man from a wine family of <b>Épernay</b>. Some say Moët was a fellow pupil, others that he came to the school to sell his wine; either way, a friendship began that would last all of Napoleon’s life.' },
        fr: { h: 'Un cadet à Brienne', t: 'En 1779, un garçon corse de neuf ans, <b>Napoleone Buonaparte</b>, entre à l’école militaire royale de <b>Brienne-le-Château</b>, dans le sud de la Champagne. Il y reste cinq ans, élève solitaire et sérieux, passionné de mathématiques et d’histoire. C’est là, vers 1782, qu’il rencontre <b>Jean-Rémy Moët</b>, un jeune homme d’une famille de vin d’<b>Épernay</b>. Certains disent que Moët était élève lui aussi, d’autres qu’il venait vendre son vin à l’école ; quoi qu’il en soit, une amitié commence, qui durera toute la vie de Napoléon.' } },
      { type: 'read', photo: 'history/nap_consul_photo.jpg', paint: 'history/nap_consul_paint.jpg', credit: 'J.-A.-D. Ingres, Bonaparte, First Consul, 1804 · Liège · public domain · Wikimedia Commons',
        en: { h: 'Champagne for the First Consul', t: 'Twenty years later the cadet ruled France: in 1799 <b>Bonaparte</b> became <b>First Consul</b>, and in 1804 <b>Emperor Napoleon I</b>. His old friend became his champagne merchant, sending wine to him from about <b>1801</b>. Moët’s bottles followed him to his palaces and, it is said, on campaign. When the emperor came to Épernay, it was at Moët’s house that he stayed: his first visit as emperor was on <b>26 July 1807</b>, and he came back again and again.' },
        fr: { h: 'Du champagne pour le Premier consul', t: 'Vingt ans plus tard, le cadet gouverne la France : en 1799, <b>Bonaparte</b> devient <b>Premier consul</b>, et en 1804 <b>empereur Napoléon I<sup>er</sup></b>. Son vieil ami devient son marchand de champagne et lui envoie du vin dès <b>1801</b> environ. Les bouteilles de Moët le suivent dans ses palais et, dit-on, en campagne. Quand l’empereur vient à Épernay, c’est chez Moët qu’il loge : sa première visite d’empereur date du <b>26 juillet 1807</b>, et il reviendra encore et encore.' } },
      { type: 'read', photo: 'history/nap_trianon_photo.jpg', paint: 'history/nap_trianon_paint.jpg', credit: 'Photo: Daniel Jolivet · CC BY 2.0 · Wikimedia Commons',
        en: { h: 'A Trianon for an emperor', t: 'To receive the emperor and empress <b>Joséphine</b> in style, Moët built two identical pavilions, with a formal garden between them, across the street from his house: the <b>Trianon</b>, named after the little palaces of Versailles. Work began in <b>1805</b> and ended in <b>1817</b>. They still stand on the <b>Avenue de Champagne</b> in Épernay, the street of the great champagne houses, which UNESCO listed in 2015 along with the hillsides and cellars of Champagne.' },
        fr: { h: 'Un Trianon pour un empereur', t: 'Pour recevoir l’empereur et l’impératrice <b>Joséphine</b> dignement, Moët fait bâtir, en face de sa maison, deux pavillons identiques séparés par un jardin à la française : le <b>Trianon</b>, du nom des petits palais de Versailles. Les travaux commencent en <b>1805</b> et s’achèvent en <b>1817</b>. Ils sont toujours là, sur l’<b>avenue de Champagne</b> à Épernay, la rue des grandes maisons de champagne, inscrite par l’UNESCO en 2015 avec les coteaux et les caves de Champagne.' } },
      { type: 'quiz',
        en: { q: 'Why was Moët’s house the emperor’s favourite stop in Champagne?', answer: 1, options: [
          { t: 'It was the oldest champagne house', why: 'No: Moët was founded in 1743, and Ruinart, in Reims, is older (1729). It was about friendship, not age.' },
          { t: 'Moët was an old friend from Brienne and his champagne supplier', why: 'Yes! A friendship from his school days at Brienne, and the man who kept his cellars full.' },
          { t: 'Épernay was the capital of Champagne', why: 'No: Épernay is a small town. Reims was the city of coronations and Troyes the old capital of the counts.' } ] },
        fr: { q: 'Pourquoi la maison Moët était-elle l’étape préférée de l’empereur en Champagne ?', answer: 1, options: [
          { t: 'C’était la plus ancienne maison de champagne', why: 'Non : Moët a été fondée en 1743, et Ruinart, à Reims, est plus ancienne (1729). C’était une question d’amitié, pas d’âge.' },
          { t: 'Moët était un vieil ami de Brienne et son fournisseur de champagne', why: 'Oui ! Une amitié née à l’école de Brienne, et l’homme qui remplissait ses caves.' },
          { t: 'Épernay était la capitale de la Champagne', why: 'Non : Épernay est une petite ville. Reims était la ville du sacre, et Troyes l’ancienne capitale des comtes.' } ] } },
      { type: 'read', photo: 'history/nap_code_photo.jpg', paint: 'history/nap_code_paint.jpg', credit: 'J.-B. Mauzaisse, Napoleon crowned by Time writes the Civil Code, 1833 · public domain · Wikimedia Commons',
        en: { h: 'The Civil Code, 1804', t: 'Napoleon was proudest of his <b>Civil Code</b>, the law book of 1804 that still shapes French law today. Here Time crowns him as he writes it. But it was hard on women: a <b>married woman</b> owed her husband obedience, and could not sign a contract, run a business or go to court without his consent. A <b>widow</b>, though, got all her rights back. So in Champagne the women who ran the great houses were widows, starting with <b>Barbe-Nicole Clicquot</b>, widowed in 1805 at twenty-seven, the « Veuve » of Veuve Clicquot.' },
        fr: { h: 'Le Code civil, 1804', t: 'Napoléon était plus fier que tout de son <b>Code civil</b>, le recueil de lois de 1804 qui façonne encore le droit français. Ici, le Temps le couronne pendant qu’il l’écrit. Mais il était dur pour les femmes : une <b>femme mariée</b> devait obéissance à son mari, et ne pouvait ni signer un contrat, ni diriger une affaire, ni aller en justice sans son accord. Une <b>veuve</b>, elle, retrouvait tous ses droits. Voilà pourquoi, en Champagne, les femmes à la tête des grandes maisons étaient des veuves, à commencer par <b>Barbe-Nicole Clicquot</b>, veuve en 1805 à vingt-sept ans : la « Veuve » de Veuve Clicquot.' } },
      { type: 'dragmap', plain: 'history/geo2_rivers_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors · armies’ routes simplified',
        marks: [
          { k: 'arrow', from: [1380, 250], to: [1060, 390], bend: -30, en: 'Allied armies', fr: 'Armées alliées' },
          { k: 'arrow', from: [700, 580], to: [470, 350], bend: 30, below: true, en: 'Paris, 31 March', fr: 'Paris, 31 mars' } ],
        dots: [
          { at: [432, 312], en: 'Paris', fr: 'Paris', size: 36, anchor: 'end' } ],
        targets: [
          { name: { en: 'Brienne', fr: 'Brienne' }, at: [986, 484], lab: 'down' },
          { name: { en: 'Montmirail', fr: 'Montmirail' }, at: [734, 297] },
          { name: { en: 'Reims', fr: 'Reims' }, at: [860, 137] },
          { name: { en: 'Arcis-sur-Aube', fr: 'Arcis-sur-Aube' }, at: [888, 429] } ],
        en: { h: '1814: war comes to Champagne', t: 'In January 1814 the armies of <b>Russia, Prussia and Austria</b> crossed into France from the east. For ten weeks Napoleon, with a much smaller army, fought them up and down Champagne: at <b>Brienne</b> on 29 January, in the very town of his old school; at <b>Montmirail</b> on 11 February, in a week of victories; at <b>Reims</b> on 13 March; and at <b>Arcis-sur-Aube</b> on 20–21 March, where he was beaten. Then the allies marched straight on Paris. Drag each battle onto its ring.', ok: 'All four! Paris surrendered on 31 March, and on 6 April 1814 Napoleon gave up his throne and was sent to the island of Elba.' },
        fr: { h: '1814 : la guerre arrive en Champagne', t: 'En janvier 1814, les armées de <b>Russie, de Prusse et d’Autriche</b> entrent en France par l’est. Pendant dix semaines, Napoléon, avec une armée bien plus petite, les combat d’un bout à l’autre de la Champagne : à <b>Brienne</b> le 29 janvier, dans la ville même de son ancienne école ; à <b>Montmirail</b> le 11 février, pendant une semaine de victoires ; à <b>Reims</b> le 13 mars ; et à <b>Arcis-sur-Aube</b> les 20 et 21 mars, où il est battu. Puis les alliés marchent droit sur Paris. Faites glisser chaque bataille sur son cercle.', ok: 'Les quatre ! Paris capitule le 31 mars, et le 6 avril 1814 Napoléon renonce au trône ; il est envoyé à l’île d’Elbe.' } },
      { type: 'read', photo: 'history/nap_reims_photo.jpg', paint: 'history/nap_reims_paint.jpg', credit: 'Detouche, Battle of Reims, 1814, lithograph, 1834 · public domain · Wikimedia Commons',
        en: { h: 'The Battle of Reims, 13 March 1814', t: 'On 12 March a Russian and Prussian force under <b>Saint-Priest</b>, a French nobleman who had fled the Revolution and joined the Russian army, took Reims. The very next evening Napoleon marched in, drove them out and took the city back. Saint-Priest was badly wounded and died two weeks later. Reims was Napoleon’s <b>last real victory</b> of the campaign; this print shows him riding into the city with the cathedral behind him.' },
        fr: { h: 'La bataille de Reims, 13 mars 1814', t: 'Le 12 mars, une troupe russe et prussienne commandée par <b>Saint-Priest</b>, un noble français qui avait fui la Révolution et servait dans l’armée russe, prend Reims. Dès le lendemain soir, Napoléon arrive, les chasse et reprend la ville. Saint-Priest, gravement blessé, meurt deux semaines plus tard. Reims est la <b>dernière vraie victoire</b> de Napoléon dans cette campagne ; cette gravure le montre entrant dans la ville, la cathédrale derrière lui.' } },
      { type: 'read', photo: 'history/nap_moet_photo.jpg', paint: 'history/nap_moet_paint.jpg', credit: '« 17 mars 1814 », Napoleon and Jean-Rémy Moët, 19th-century print · public domain · Wikimedia Commons',
        en: { h: 'A medal, then the looting', t: 'A few days after Reims, Napoleon stopped at Épernay to see his friend, as this old print shows, and in <b>March 1814</b> he made Jean-Rémy Moët a knight of the <b>Légion d’honneur</b>. Within weeks the Russian and Prussian armies were in Épernay and Reims, and their officers drank the cellars dry. Moët, it is said, took it calmly: « All these officers who are ruining me today will make my fortune tomorrow. »' },
        fr: { h: 'Une médaille, puis le pillage', t: 'Quelques jours après Reims, Napoléon s’arrête à Épernay pour voir son ami, comme le montre cette vieille gravure, et en <b>mars 1814</b> il fait de Jean-Rémy Moët un chevalier de la <b>Légion d’honneur</b>. En quelques semaines, les armées russes et prussiennes sont à Épernay et à Reims, et leurs officiers vident les caves. Moët, dit-on, reste calme : « Tous ces officiers qui me ruinent aujourd’hui feront ma fortune demain. »' } },
      { type: 'flip', emoji: '🍾',
        en: { q: 'How did an invasion end up selling champagne?', a: 'The officers who drank the cellars of Reims and Épernay went home with a taste for champagne and kept ordering it. Russia became one of its greatest markets, as the widow Clicquot would soon prove.' },
        fr: { q: 'Comment une invasion a-t-elle fini par faire vendre du champagne ?', a: 'Les officiers qui avaient vidé les caves de Reims et d’Épernay sont rentrés chez eux avec le goût du champagne et ont continué à en commander. La Russie est devenue l’un de ses plus grands marchés, comme la veuve Clicquot allait bientôt le montrer.' } },
      { type: 'truth', truth: false,
        en: { claim: 'Napoleon said: « In victory you deserve champagne; in defeat you need it. »', why: 'Myth! Nobody has found these words in anything Napoleon wrote or said. The line only turns up in the 20th century, and a version of it is credited to Winston Churchill. Moët remembered the emperor its own way: in 1869, a hundred years after his birth, it named its champagne <b>Brut Impérial</b>.' },
        fr: { claim: 'Napoléon a dit : « Dans la victoire, on mérite le champagne ; dans la défaite, on en a besoin. »', why: 'Mythe ! Personne n’a trouvé ces mots dans ce que Napoléon a écrit ou dit. La phrase n’apparaît qu’au XX<sup>e</sup> siècle, et une version en est attribuée à Winston Churchill. Moët a honoré l’empereur à sa façon : en 1869, cent ans après sa naissance, la maison a baptisé son champagne <b>Brut Impérial</b>.' } },
    ],
  },
  /* v1.108 (8 Dec 2026): Women, « Les grandes dames du champagne » (SKETCH v2 in MENU_IDEAS, fact-checked 7 Dec, approved
     « approved, fact-check it and generate the art »). Week 14. Ties to Steph's own bottles (Veuve Clicquot Brut and Rosé).
     Core ideas the checks test: (1) under the Civil Code a widow was the one woman who could run a business (link to nap);
     (2) the widows' inventions are in every bottle: riddling 1816, blended rosé 1818, brut 1874 (quiz 5); (3) « Veuve »
     became a selling word, and women are back in the cellars today (order 9, myth 10). Piece 9 was a chart of today's women
     cellar masters in the sketch; built as an order puzzle across two centuries (no flips, pieces that make her commit),
     with today's cellar masters in its text. Facts: Barbe-Nicole born Dec 1777, widowed Oct 1805 at 27; the Cogniet portrait
     shows her old; 1811 « comet » vintage; 1814 a Dutch ship (Le Havre vs Rouen: port left out), 10,550 bottles for
     Königsberg, agent Louis Bohne, a second ship (no figure); riddling table 1816 « is credited with »; the first BLENDED rosé
     1818, Bouzy red (earlier pinks tinted with elderberry); Pommery « widowed around 1860 » (1858 or 1860), cellars from 1868 in
     « dozens » of old chalk pits « said to be » Roman, ~18 km of galleries, carvings; Pommery Nature 1874 the first brut
     (« widely held »), cellar master Victor Lambert; Mathilde-Émilie Laurent-Perrier widowed 1887, ran it until 1925, « Veuve
     Laurent-Perrier », then her daughter Eugénie; Apolline Henriot, Veuve Henriot Aîné 1808; Lily Bollinger head 1941–1971,
     the bicycle « the story goes », her line paraphrased and « attributed »; cellar masters: Monique Charpentier 2000 « among
     the first », Sandrine Logette-Jardin Duval-Leroy 2005, Séverine Frerson Perrier-Jouët 2018 (first woman there), Julie
     Cavil Krug 2020; widows mostly growers: Kolleen Guy, When Champagne Became French (2003). Paintings § VV.
     NAMES MADAME POMMERY: commit, but don't push before 25 Dec (Steph's Christmas book). */
  {
    id: 'wom', icon: '👒', feature: '2027-04-06',
    en: { title: 'The women who built champagne', sub: 'Widows, inventors and cellar masters' },
    fr: { title: 'Les grandes dames du champagne', sub: 'Veuves, inventrices et cheffes de cave' },
    chunks: [
      { type: 'read', photo: 'history/wom_widow_photo.jpg', paint: 'history/wom_widow_paint.jpg', credit: 'Léon Cogniet, Madame Clicquot in old age, about 1860 · public domain · Wikimedia Commons',
        en: { h: 'A widow at twenty-seven', t: 'In October 1805 <b>Barbe-Nicole Ponsardin</b>, of Reims, lost her husband François Clicquot. She was <b>twenty-seven</b>. Remember Napoleon’s Civil Code? A married woman could not run a business, but a <b>widow</b> could. So instead of selling, she took over the family wine house, and the French word for widow, « veuve », went onto every label: <b>Veuve Clicquot</b>. This portrait shows her many years later, when she had become « la Grande Dame de la Champagne ».' },
        fr: { h: 'Veuve à vingt-sept ans', t: 'En octobre 1805, la Rémoise <b>Barbe-Nicole Ponsardin</b> perd son mari, François Clicquot. Elle a <b>vingt-sept ans</b>. Vous vous souvenez du Code civil de Napoléon ? Une femme mariée ne pouvait pas diriger une affaire, mais une <b>veuve</b>, si. Alors, au lieu de vendre, elle prend la tête de la maison de vin familiale, et le mot « veuve » s’inscrit sur chaque étiquette : <b>Veuve Clicquot</b>. Ce portrait la montre bien des années plus tard, devenue « la Grande Dame de la Champagne ».' } },
      { type: 'read', diagram: true, paint: 'history/wom_ship_paint.jpg',
        en: { h: 'The race to Russia, 1814', t: 'The great comet of <b>1811</b> lit up the sky over a superb harvest, and the widow kept that « comet wine » in her cellars while war closed the borders. In the spring of <b>1814</b>, as soon as Napoleon fell, she chartered <b>a Dutch ship</b> and sent <b>10,550 bottles</b> to Königsberg, in the Russian empire, weeks ahead of her rivals. Her agent, Louis Bohne, wrote back that the Russians could not get enough of it. A second ship soon followed, and Russia became her best market.' },
        fr: { h: 'La course vers la Russie, 1814', t: 'La grande comète de <b>1811</b> illumine le ciel au-dessus d’une vendange superbe, et la veuve garde ce « vin de la comète » dans ses caves pendant que la guerre ferme les frontières. Au printemps <b>1814</b>, dès la chute de Napoléon, elle affrète <b>un navire hollandais</b> et envoie <b>10 550 bouteilles</b> à Königsberg, dans l’empire russe, des semaines avant ses concurrents. Son agent, Louis Bohne, lui écrit que les Russes se l’arrachent. Un second navire suit bientôt, et la Russie devient son meilleur marché.' } },
      { type: 'read', diagram: true, paint: 'history/wom_riddle_paint.jpg',
        en: { h: 'The riddling table, 1816', t: 'Remember the riddlers, turning bottles by the thousand in the cellars? Their job began here. Before 1816, dead yeast from the second fermentation left champagne cloudy, and the only cure was to pour the wine from bottle to bottle, losing bubbles at every pour. Madame Clicquot is credited with the answer, in <b>1816</b>: an old kitchen table with <b>holes cut in it</b>, the bottles planted neck-down, so a daily turn could send the yeast into the neck and out with one pop. The result was a <b>crystal clear</b> champagne, and for years her rivals could not work out how she did it.' },
        fr: { h: 'La table de remuage, 1816', t: 'Vous vous souvenez des remueurs, qui tournent des milliers de bouteilles dans les caves ? Leur métier est né ici. Avant 1816, les levures mortes de la seconde fermentation troublaient le champagne, et le seul remède était de transvaser le vin de bouteille en bouteille, en perdant des bulles à chaque fois. On attribue la solution à Madame Clicquot, en <b>1816</b> : une vieille table de cuisine <b>percée de trous</b>, les bouteilles plantées tête en bas, pour qu’un petit tour chaque jour envoie les levures dans le goulot, d’où elles sortent d’un seul coup. Le résultat : un champagne <b>limpide</b>, et pendant des années ses concurrents n’ont pas compris comment elle faisait.' } },
      { type: 'read', diagram: true, paint: 'history/wom_rose_paint.jpg',
        en: { h: 'The first blended rosé, 1818', t: 'Pink champagne already existed, but it was tinted with <b>elderberries</b>. In <b>1818</b> the widow had a better idea: she blended in a little <b>still red wine</b> from the pinot noir vines of <b>Bouzy</b>, on the Montagne de Reims. It was the first <b>blended rosé</b> champagne, and most rosé champagne is still made that way today. Look at your glass of Veuve Clicquot Rosé: this is where it began.' },
        fr: { h: 'Le premier rosé d’assemblage, 1818', t: 'Le champagne rose existait déjà, mais on le colorait avec des <b>baies de sureau</b>. En <b>1818</b>, la veuve a une meilleure idée : elle y assemble un peu de <b>vin rouge tranquille</b> des pinots noirs de <b>Bouzy</b>, sur la Montagne de Reims. C’est le premier champagne <b>rosé d’assemblage</b>, et la plupart des champagnes rosés se font toujours ainsi. Regardez votre verre de Veuve Clicquot Rosé : c’est ici qu’il a commencé.' } },
      { type: 'quiz',
        en: { q: 'What did Madame Clicquot give the champagne world?', answer: 1, options: [
          { t: 'The champagne flute and the coupe', why: 'No: the coupe was made in England around 1663, long before her time.' },
          { t: 'The riddling table and the first blended rosé', why: 'Yes! Riddling made the wine clear, and blending in red wine from Bouzy made the first rosé of its kind. Both are still in every bottle today.' },
          { t: 'The first brut, a dry champagne', why: 'No: that came later, in 1874, from another widow, as you will see next.' } ] },
        fr: { q: 'Qu’a apporté Madame Clicquot au monde du champagne ?', answer: 1, options: [
          { t: 'La flûte et la coupe à champagne', why: 'Non : la coupe a été fabriquée en Angleterre vers 1663, bien avant elle.' },
          { t: 'La table de remuage et le premier rosé d’assemblage', why: 'Oui ! Le remuage a rendu le vin limpide, et l’assemblage avec le rouge de Bouzy a donné le premier rosé de ce genre. Les deux sont encore dans chaque bouteille aujourd’hui.' },
          { t: 'Le premier brut, un champagne sec', why: 'Non : il est venu plus tard, en 1874, d’une autre veuve, comme vous allez le voir.' } ] } },
      { type: 'read', diagram: true, paint: 'history/wom_pommery_paint.jpg',
        en: { h: 'Madame Pommery’s chalk palace', t: '<b>Louise Pommery</b> was widowed around 1860 and, like Barbe-Nicole, took over the family house in Reims. From <b>1868</b> she turned <b>dozens of old chalk pits</b> under the city, said to date back to the Romans, into cellars, linked by about <b>18 km</b> of galleries, and had great scenes carved into the chalk walls. And in <b>1874</b> her house made what is widely held to be the first <b>brut</b>: a dry champagne for the British. Remember the Golden age? Every brut since owes her something.' },
        fr: { h: 'Le palais de craie de Madame Pommery', t: '<b>Louise Pommery</b> devient veuve vers 1860 et, comme Barbe-Nicole, prend la tête de la maison familiale à Reims. À partir de <b>1868</b>, elle transforme en caves <b>des dizaines de vieilles crayères</b> sous la ville, que l’on dit romaines, reliées par environ <b>18 km</b> de galeries, et fait sculpter de grandes scènes dans les parois de craie. Et en <b>1874</b>, sa maison fait ce que l’on considère comme le premier <b>brut</b> : un champagne sec pour les Britanniques. Vous vous souvenez de la Belle Époque ? Chaque brut depuis lui doit quelque chose.' } },
      { type: 'read', diagram: true, paint: 'history/wom_laurent_paint.jpg',
        en: { h: 'More widows at the helm', t: '<b>Mathilde-Émilie Laurent-Perrier</b> was widowed in <b>1887</b> and ran her house for <b>38 years</b>, until 1925. She renamed it « Veuve Laurent-Perrier » and handed it on to her daughter, Eugénie. Earlier still, in <b>1808</b>, <b>Apolline Henriot</b> had founded her own house, « Veuve Henriot Aîné ». In nineteenth-century Champagne, being a widow was the one way for a woman to sign the contracts and run the house herself, and several of the great names were built by them.' },
        fr: { h: 'D’autres veuves aux commandes', t: '<b>Mathilde-Émilie Laurent-Perrier</b> devient veuve en <b>1887</b> et dirige sa maison pendant <b>38 ans</b>, jusqu’en 1925. Elle la rebaptise « Veuve Laurent-Perrier » et la transmet à sa fille, Eugénie. Plus tôt encore, en <b>1808</b>, <b>Apolline Henriot</b> avait fondé sa propre maison, « Veuve Henriot Aîné ». Dans la Champagne du XIX<sup>e</sup> siècle, être veuve était pour une femme le seul moyen de signer les contrats et de diriger elle-même la maison, et plusieurs grands noms leur doivent tout.' } },
      { type: 'read', diagram: true, paint: 'history/wom_bollinger_paint.jpg',
        en: { h: 'Lily Bollinger, 1941–1971', t: 'When her husband died in <b>1941</b>, in the middle of the German occupation, <b>Lily Bollinger</b> took over the house at <b>Aÿ</b>, and ran it for thirty years. She lived through the war above the cellars, and the story goes that she rode round the vineyards on her <b>bicycle</b> every day to check on the vines. After the war she travelled the world for her wine. She is credited with a famous joke: she drank champagne when she was happy and when she was sad, alone or in company, and otherwise never touched it, unless she was thirsty.' },
        fr: { h: 'Lily Bollinger, 1941-1971', t: 'À la mort de son mari, en <b>1941</b>, en pleine occupation allemande, <b>Lily Bollinger</b> prend la tête de la maison d’<b>Aÿ</b>, et la dirige pendant trente ans. Elle vit la guerre au-dessus de ses caves, et l’on raconte qu’elle faisait chaque jour le tour des vignes à <b>bicyclette</b>. Après la guerre, elle parcourt le monde pour son vin. On lui attribue une boutade célèbre : elle buvait du champagne quand elle était heureuse et quand elle était triste, seule ou en compagnie, et sinon jamais, sauf si elle avait soif.' } },
      { type: 'order', w: 460, font: 40,
        layers: [
          { h: 2, fill: 'gold', age: { en: '2005', fr: '2005' }, en: { short: 'A woman cellar master' }, fr: { short: 'Une cheffe de cave' } },
          { h: 2, fill: 'apricot', age: { en: '1941', fr: '1941' }, en: { short: 'Lily Bollinger' }, fr: { short: 'Lily Bollinger' } },
          { h: 2, fill: 'rose', age: { en: '1887', fr: '1887' }, en: { short: 'Mathilde-Émilie' }, fr: { short: 'Mathilde-Émilie' } },
          { h: 2, fill: 'sage', age: { en: '1868', fr: '1868' }, en: { short: 'Pommery’s cellars' }, fr: { short: 'Les caves Pommery' } },
          { h: 2, fill: 'paper', age: { en: '1805', fr: '1805' }, en: { short: 'Barbe-Nicole' }, fr: { short: 'Barbe-Nicole' } } ],
        en: { h: 'Two centuries of women', t: 'Today women are back in charge of the wine itself, as « chef de cave », the cellar master who decides each blend: Monique Charpentier was among the first, in 2000; Sandrine Logette-Jardin at Duval-Leroy since 2005; Séverine Frerson at Perrier-Jouët since 2018; Julie Cavil at Krug since 2020. Stack five moments in order: the first one you tap goes at the bottom.',
          ok: 'From the bottom up: Barbe-Nicole widowed in 1805; Louise Pommery’s chalk cellars from 1868; Mathilde-Émilie in charge from 1887; Lily Bollinger from 1941; and Sandrine Logette-Jardin, cellar master at Duval-Leroy from 2005.',
          no: 'The earliest goes at the bottom. The ones with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Deux siècles de femmes', t: 'Aujourd’hui, des femmes tiennent de nouveau le vin lui-même, comme « cheffes de cave », celles qui décident de chaque assemblage : Monique Charpentier a été parmi les premières, en 2000 ; Sandrine Logette-Jardin chez Duval-Leroy depuis 2005 ; Séverine Frerson chez Perrier-Jouët depuis 2018 ; Julie Cavil chez Krug depuis 2020. Empilez cinq moments dans l’ordre : le premier touché va en bas.',
          ok: 'De bas en haut : Barbe-Nicole veuve en 1805 ; les caves de craie de Louise Pommery dès 1868 ; Mathilde-Émilie aux commandes dès 1887 ; Lily Bollinger dès 1941 ; et Sandrine Logette-Jardin, cheffe de cave chez Duval-Leroy depuis 2005.',
          no: 'Le plus ancien va en bas. Ceux qui sont bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
      { type: 'truth', truth: false,
        en: { claim: '« Veuve » on a champagne label always meant that a widow ran the house.', why: 'Myth! « Veuve » sold so well that many houses put it on their labels just for its prestige. And the historian Kolleen Guy found that most widows in Champagne were <b>growers</b>, selling their grapes to the houses, not running them. Barbe-Nicole, Louise and Mathilde-Émilie were the exceptions, which is why we still remember them.' },
        fr: { claim: '« Veuve » sur une étiquette de champagne voulait toujours dire qu’une veuve dirigeait la maison.', why: 'Mythe ! « Veuve » faisait si bien vendre que bien des maisons l’ont mis sur leurs étiquettes, juste pour son prestige. Et l’historienne Kolleen Guy a montré que la plupart des veuves de Champagne étaient des <b>vigneronnes</b>, qui vendaient leur raisin aux maisons, sans les diriger. Barbe-Nicole, Louise et Mathilde-Émilie étaient des exceptions : c’est pour cela qu’on se souvient d’elles.' } },
    ],
  },
  /* v1.107 (7 Dec 2026): Golden age and crisis, « Belle Époque et colère », ~1840–1914 (SKETCH v2 in MENU_IDEAS, fact-checked
     7 Dec, approved « Approved, do the art »). Core ideas the checks test: (1) the railway, a sugar measure and big markets
     turned champagne into an industry (quiz 4); (2) taste changed from very sweet to dry (myth 10); (3) phylloxera, then
     cheap grapes from outside Champagne, drove the growers to riot in 1911 (flip 9; bridge to War years 1). Facts: Épernay
     station 26 Aug 1849 (Reims branch « a few years later », only one source says 1854); J.-B. François, Châlons, 1836
     (some say 1837), losses « sometimes most of a cellar »; Pasteur one clause; bars UMC shipments 1844–45 6.6 M,
     1899–1900 28.5 M, 1785 ~300,000 (secondary); Mucha's Ruinart poster 1896 (F. Champenois; BnF copy on Commons, margins
     trimmed); Russia ~300 g/L, the 1840s Baltic wreck ~150 g/L (Jeandet et al., PNAS 2015), brut today ~10 g/L;
     Perrier-Jouët's dry cuvée for Britain 1846, the 1848 London flop, dry by the 1874 vintage; phylloxera noticed 6 Aug
     1890 at Tréloup, Moët bought and burned the plot; 1908 decree left out the Aube; Jan 1911 Damery/Hautvillers, Aÿ
     11–12 April 1911, « thousands of soldiers » (12,000 in the press, 40,000 later); 1927 law. No house names in the
     paintings (§ WW); piece 5 names Ruinart, uncorked in week 12. Riot painting: WW5c (S & J sad, new clothes). */
  {
    id: 'ga', icon: '🎩', feature: '2027-04-13',
    en: { title: 'Golden age and crisis, 1840–1914', sub: 'Railways, sugar, posters, and the growers’ revolt' },
    fr: { title: 'Belle Époque et colère, 1840-1914', sub: 'Le train, le sucre, les affiches et la révolte des vignerons' },
    chunks: [
      { type: 'read', diagram: true, paint: 'history/ga_rail_paint.jpg',
        en: { h: 'The railway arrives, 1849', t: 'On <b>26 August 1849</b> the first trains of the new <b>Paris–Strasbourg</b> line stopped at <b>Épernay</b>, and a few years later a branch line reached <b>Reims</b>. Until then, cases of champagne had crept along the roads by cart, or down the Marne by barge. Now the bottles reached Paris and the Channel ports in <b>hours, not days</b>, and from there London, Brussels, Berlin and St Petersburg. A small, costly wine was about to become an industry.' },
        fr: { h: 'Le train arrive, 1849', t: 'Le <b>26 août 1849</b>, les premiers trains de la nouvelle ligne <b>Paris-Strasbourg</b> s’arrêtent à <b>Épernay</b>, et quelques années plus tard un embranchement atteint <b>Reims</b>. Jusque-là, les caisses de champagne voyageaient lentement en charrette, ou descendaient la Marne en péniche. Désormais, les bouteilles rejoignent Paris et les ports de la Manche en <b>quelques heures au lieu de plusieurs jours</b>, et de là Londres, Bruxelles, Berlin et Saint-Pétersbourg. Un vin rare et cher est sur le point de devenir une industrie.' } },
      { type: 'read', diagram: true, paint: 'history/ga_sugar_paint.jpg',
        en: { h: 'Science in the cellar, 1836', t: 'Bubbles come from sugar: a second fermentation in the bottle turns it into gas. But how much sugar? Too little and the wine stayed flat; too much and the bottles <b>exploded</b>, sometimes most of a cellar in a bad year. In <b>1836</b> <b>Jean-Baptiste François</b>, a pharmacist in <b>Châlons</b>, published a way to <b>measure the sugar</b> in the wine before bottling, the « réduction François ». Cellar masters could stop guessing, and far fewer bottles burst. Later, Pasteur showed that living yeasts make the fermentation.' },
        fr: { h: 'La science entre dans la cave, 1836', t: 'Les bulles viennent du sucre : une seconde fermentation en bouteille le transforme en gaz. Mais combien de sucre ? Trop peu, et le vin reste plat ; trop, et les bouteilles <b>explosent</b>, parfois la plus grande partie d’une cave les mauvaises années. En <b>1836</b>, <b>Jean-Baptiste François</b>, pharmacien à <b>Châlons</b>, publie une méthode pour <b>mesurer le sucre</b> du vin avant la mise en bouteille : la « réduction François ». Les chefs de cave n’ont plus à deviner, et bien moins de bouteilles éclatent. Plus tard, Pasteur montrera que ce sont des levures vivantes qui font la fermentation.' } },
      { type: 'chart', credit: 'Data: Union des Maisons de Champagne, shipments 1844–45 and 1899–1900 (April to April); 1785, an estimate',
        chart: { kind: 'bars', start: 0, unit: { en: 'bottles a year', fr: 'bouteilles par an' }, bars: [
          { v: 300000, color: '#C9A13B', en: { tag: '1785', h: '1785: about 300,000 bottles', t: 'Before the Revolution, sparkling champagne was a luxury for kings and courts: a few hundred thousand bottles a year.' }, fr: { tag: '1785', h: '1785 : environ 300 000 bouteilles', t: 'Avant la Révolution, le champagne mousseux est un luxe de rois et de cours : quelques centaines de milliers de bouteilles par an.' } },
          { v: 6600000, color: '#8DB86B', en: { tag: '1845', h: '1844–45: 6.6 million', t: 'With the sugar measure, fewer bottles burst, and the big houses of Reims and Épernay were selling millions a year.' }, fr: { tag: '1845', h: '1844-1845 : 6,6 millions', t: 'Grâce à la mesure du sucre, moins de bouteilles éclatent, et les grandes maisons de Reims et d’Épernay en vendent des millions par an.' } },
          { v: 28500000, color: '#E8772E', en: { tag: '1900', h: '1899–1900: 28.5 million', t: 'Trains, posters and the parties of the Belle Époque: almost a hundred times more than a century before.' }, fr: { tag: '1900', h: '1899-1900 : 28,5 millions', t: 'Le train, les affiches et les fêtes de la Belle Époque : presque cent fois plus qu’un siècle plus tôt.' } } ] },
        en: { h: 'From a luxury to an industry', t: 'Tap a bar. How many bottles of champagne were sold in a year, from the 1780s to 1900.' },
        fr: { h: 'Du luxe à l’industrie', t: 'Touchez une barre. Combien de bouteilles de champagne se vendaient par an, des années 1780 à 1900.' } },
      { type: 'quiz',
        en: { q: 'What turned champagne from a luxury into an industry in the 1800s?', answer: 2, options: [
          { t: 'A new grape from America', why: 'No: American vines came later, and only as roots, to save the vineyards from phylloxera. The grapes stayed the same.' },
          { t: 'A law that made it cheaper', why: 'No: nothing made it cheap. It was how it was made and moved that changed.' },
          { t: 'The railway, a way to measure the sugar, and big new markets', why: 'Yes! Trains carried it far and fast, the sugar measure stopped bottles bursting, and Russia, Britain and the rest of Europe wanted it.' } ] },
        fr: { q: 'Qu’est-ce qui a fait du champagne, de luxe qu’il était, une industrie au XIX<sup>e</sup> siècle ?', answer: 2, options: [
          { t: 'Un nouveau cépage venu d’Amérique', why: 'Non : les vignes américaines sont venues plus tard, seulement comme racines, pour sauver le vignoble du phylloxéra. Les raisins sont restés les mêmes.' },
          { t: 'Une loi qui l’a rendu moins cher', why: 'Non : rien ne l’a rendu bon marché. C’est la façon de le faire et de le transporter qui a changé.' },
          { t: 'Le train, la mesure du sucre et de grands marchés nouveaux', why: 'Oui ! Le train l’emporte loin et vite, la mesure du sucre empêche les bouteilles d’éclater, et la Russie, la Grande-Bretagne et toute l’Europe en veulent.' } ] } },
      { type: 'read', plain: 'history/ga_mucha_poster.jpg', credit: 'Alphonse Mucha, Champagne Ruinart, 1896 · lithograph, F. Champenois · BnF · public domain · Wikimedia Commons',
        en: { h: 'Posters and dreams, 1896', t: 'By the 1890s champagne was the drink of every celebration: weddings, launches, New Year, the cafés and theatres of Paris. The houses sold the dream with <b>posters</b>. In <b>1896</b> André Ruinart asked the Czech artist <b>Alphonse Mucha</b>, the star of Paris posters, for this one: a woman with flowing golden hair raises a glass of champagne as stars fizz out of it. It was shown at a poster exhibition in Reims that November. This was the <b>Belle Époque</b>, the « beautiful era » before 1914, and champagne was its sparkle.' },
        fr: { h: 'Affiches et rêves, 1896', t: 'Dans les années 1890, le champagne est la boisson de toutes les fêtes : mariages, inaugurations, Nouvel An, cafés et théâtres de Paris. Les maisons vendent le rêve avec des <b>affiches</b>. En <b>1896</b>, André Ruinart commande celle-ci à l’artiste tchèque <b>Alphonse Mucha</b>, la vedette de l’affiche parisienne : une femme aux longs cheveux dorés lève une coupe d’où s’échappent des étoiles. Elle est exposée à Reims, à une exposition d’affiches, en novembre. C’est la <b>Belle Époque</b>, avant 1914, et le champagne en est la bulle.' } },
      { type: 'read', diagram: true, paint: 'history/ga_london_paint.jpg',
        en: { h: 'Sweet for Russia, dry for London', t: 'Champagne used to be <b>very sweet</b>. Madame Clicquot’s letters suggest the Russians liked about <b>300 grams of sugar per litre</b>; bottles found in an 1840s shipwreck in the Baltic held about <b>150</b>. A brut today has about <b>10</b>. The British wanted it drier: in <b>1846</b> Perrier-Jouët made a lightly sweetened cuvée for them, and when the first completely dry champagne was shipped to London in <b>1848</b>, it was a flop, as these officers show. But tastes changed: by the <b>1874</b> vintage the big houses all made dry champagne, Pommery’s brut among them.' },
        fr: { h: 'Doux pour la Russie, sec pour Londres', t: 'Le champagne était autrefois <b>très sucré</b>. Les lettres de Madame Clicquot laissent penser que les Russes l’aimaient à environ <b>300 grammes de sucre par litre</b> ; des bouteilles retrouvées dans une épave des années 1840, en mer Baltique, en contenaient environ <b>150</b>. Un brut d’aujourd’hui en a environ <b>10</b>. Les Britanniques le voulaient plus sec : en <b>1846</b>, Perrier-Jouët fait pour eux une cuvée peu sucrée, et quand le premier champagne tout à fait sec arrive à Londres en <b>1848</b>, c’est un échec, comme le montrent ces officiers. Mais les goûts changent : dès le millésime <b>1874</b>, toutes les grandes maisons font du champagne sec, dont le brut de Pommery.' } },
      { type: 'read', diagram: true, paint: 'history/ga_phylloxera_paint.jpg',
        en: { h: 'Phylloxera reaches Champagne, 1890', t: 'Remember the tiny American insect that eats vine roots? It had already ruined the vineyards of the south of France. On <b>6 August 1890</b> it was found in Champagne, at <b>Tréloup</b> in the Marne valley. Moët bought the first infected plot and <b>burned</b> it, roots and all, hoping to stop it there. It spread anyway, and over the next decades the vines of Champagne were replanted, one by one, on <b>American roots</b> that the insect cannot harm.' },
        fr: { h: 'Le phylloxéra arrive en Champagne, 1890', t: 'Vous vous souvenez du minuscule insecte américain qui dévore les racines de la vigne ? Il avait déjà ruiné les vignobles du sud de la France. Le <b>6 août 1890</b>, on le découvre en Champagne, à <b>Tréloup</b>, dans la vallée de la Marne. Moët achète la première parcelle touchée et la <b>brûle</b>, racines comprises, pour l’arrêter là. Il se répand malgré tout, et au cours des décennies suivantes les vignes de Champagne sont replantées, une à une, sur des <b>racines américaines</b> que l’insecte ne peut pas abîmer.' } },
      { type: 'read', photo: 'history/ga_riot_photo.jpg', paint: 'history/ga_riot_paint.jpg', credit: 'Postcard, Aÿ, April 1911 · public domain · Wikimedia Commons',
        en: { h: '1911: the growers revolt', t: 'You met the revolt on the timeline in Social geography 2. Here is how it boiled over. After phylloxera, grapes were scarce and the growers poor, while some houses bought <b>cheap grapes and wine from outside Champagne</b> and sold it as champagne. A decree of <b>1908</b> drew a line around Champagne in the Marne and the Aisne, and left out the <b>Aube</b>, to the fury of its growers. In January 1911 growers at Damery and Hautvillers tipped outside grapes into the Marne. Then, on the night of <b>11–12 April 1911</b>, after news that the line might be dropped altogether, rioters at <b>Aÿ</b> burned cellars and houses: this postcard shows one the morning after. Thousands of soldiers were sent in. The Aube was later brought back in, and a law of <b>1927</b> fixed the map of Champagne that still holds today.' },
        fr: { h: '1911 : la révolte des vignerons', t: 'Vous avez croisé la révolte sur la frise de Géographie sociale 2. Voici comment elle a éclaté. Après le phylloxéra, le raisin est rare et les vignerons pauvres, tandis que certaines maisons achètent du <b>raisin et du vin bon marché venus d’ailleurs</b> et les vendent comme champagne. Un décret de <b>1908</b> trace une limite autour de la Champagne, dans la Marne et l’Aisne, et laisse l’<b>Aube</b> dehors, à la colère de ses vignerons. En janvier 1911, à Damery et à Hautvillers, des vignerons jettent dans la Marne du raisin venu d’ailleurs. Puis, dans la nuit du <b>11 au 12 avril 1911</b>, à l’annonce que la limite pourrait être supprimée, des émeutiers incendient caves et maisons à <b>Aÿ</b> : cette carte postale en montre une au lendemain. Des milliers de soldats sont envoyés. L’Aube sera réintégrée plus tard, et une loi de <b>1927</b> fixe la carte de la Champagne, toujours en vigueur aujourd’hui.' } },
      { type: 'flip', emoji: '🔥',
        en: { q: 'Why were the growers so angry in 1911?', a: 'Phylloxera had made them poor, and some houses were buying cheap grapes and wine from outside Champagne and selling it as champagne. And nobody could agree where Champagne ended: the Marne growers wanted the line kept, the Aube growers wanted in.' },
        fr: { q: 'Pourquoi les vignerons étaient-ils si en colère en 1911 ?', a: 'Le phylloxéra les avait appauvris, et certaines maisons achetaient du raisin et du vin bon marché venus d’ailleurs pour les vendre comme champagne. Et personne ne s’accordait sur l’endroit où finissait la Champagne : les vignerons de la Marne voulaient garder la limite, ceux de l’Aube voulaient y entrer.' } },
      { type: 'truth', truth: true,
        en: { claim: 'For most of the 1800s, champagne was a sweet wine.', why: 'True! Often very sweet: about 300 grams of sugar a litre for Russia, against about 10 in a brut today. Dry champagne only won after the 1874 vintage, thanks to the British.' },
        fr: { claim: 'Pendant presque tout le dix-neuvième siècle, le champagne était un vin doux.', why: 'Vrai ! Souvent très doux : environ 300 grammes de sucre par litre pour la Russie, contre environ 10 dans un brut aujourd’hui. Le champagne sec ne s’impose qu’après le millésime 1874, grâce aux Britanniques.' } },
    ],
  },
  /* v1.98 (5 Dec 2026): War years 1, « La Grande Guerre », 1914–1918 (outline in MENU_IDEAS). Core ideas the checks test:
     (1) for four years the front ran just north and east of Reims: the city was shelled but never taken again after
     September 1914 (drag-and-drop 1, quiz 3); the 1914 harvest, picked under fire, was a great vintage (read 2 → myth 10,
     v1.117: it was « Reims occupied the whole war », a second check on quiz 3's fact); (2) life went on underground, in the chalk cellars (flip 6, linking
     back to `craie`); (3) Reims was rebuilt between the wars (chart 8, read 9). S & J are quiet and respectful in sombre
     clothes in every painting (the user, 5 Dec). Figures checked 5 Dec: Germans in Reims 4–12 Sept 1914 (Britannica, France 3);
     the cathedral fire 19 Sept 1914, ~300 shells on it; 1,051 days of shelling (France 3); population 115,178 (1911), ~5,000
     (Feb 1918), evacuated 25 March 1918, 76,645 (1921), 116,687 (1936); « more than 60 % » destroyed (Wikipedia FR); the
     1914 vintage a great one; Carnegie library built 1921–28, opened 10 June 1928; cathedral reopened 10 July 1938
     (Smithsonian), Rockefeller money for the roof. Paintings: ART_PROMPTS_v2 § PP. Front line drawn by hand from the
     1915–18 positions (Chemin des Dames → Berry-au-Bac → Brimont → Berru → Prunay → Auberive → Tahure → Argonne), approximate. */
  {
    id: 'ww1', icon: '🕊️', feature: '2027-04-20'   /* v1.100: moved from week 9 to week 16 (history chapters in date order, the user 6 Dec) */,
    en: { title: 'War years 1: the Great War, 1914–1918', sub: 'Reims on the front line' },
    fr: { title: 'Les années de guerre 1 : la Grande Guerre, 1914-1918', sub: 'Reims sur la ligne de front' },
    chunks: [
      { type: 'dragmap', plain: 'history/ww1_front_map.jpg', credit: 'Map: EOX Terrain Light · © OpenStreetMap contributors · front line 1915–1918, approximate',
        dots: [
          { k: 'path', cls: 'front', d: 'M348,157 L668,206 L731,274 L826,343 L852,401 L999,401 L1112,372 L1209,401 L1336,421 L1412,401' },
          { at: [960, 635], en: 'Châlons', fr: 'Châlons', size: 36 } ],
        targets: [
          { name: { en: 'Reims', fr: 'Reims' }, at: [750, 342] },
          { name: { en: 'Épernay', fr: 'Épernay' }, at: [700, 555] },
          { name: { en: 'The front line', fr: 'La ligne de front' }, d: 'M348,157 L668,206 L731,274 L826,343 L852,401 L999,401 L1112,372 L1209,401 L1336,421 L1412,401', near: [1000, 401] },
          { name: { en: 'German side', fr: 'Côté allemand' }, at: [1050, 200] },
          { name: { en: 'French side', fr: 'Côté français' }, at: [430, 720] } ],
        en: { h: 'The line that didn’t move', t: 'In September 1914 the Battle of the Marne pushed the German army back to the hills north of Reims, and there both armies dug in. The red line is the front, for four long years. Drag each name onto its ring.', ok: 'Reims stayed on the French side, but the front ran just a few miles north and east of the city, well within range of the German guns on the hills.' },
        fr: { h: 'La ligne qui n’a pas bougé', t: 'En septembre 1914, la bataille de la Marne repousse l’armée allemande jusqu’aux collines au nord de Reims, et les deux armées s’y enterrent. La ligne rouge, c’est le front, pendant quatre longues années. Faites glisser chaque nom sur son cercle.', ok: 'Reims est restée du côté français, mais le front passait à quelques kilomètres au nord et à l’est de la ville, à portée des canons allemands postés sur les collines.' } },
      { type: 'read', photo: 'history/ww1_harvest_photo.jpg', paint: 'history/ww1_harvest_paint.jpg', credit: 'Photo, 1915 · uploaded by G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'The harvest under the shells', t: 'With the men at the front, the 1914 harvest was picked by <b>women, children and old men</b>, sometimes under shellfire, and some pickers were killed in the vines. Yet the wine turned out one of the <b>greatest vintages of the century</b>: as one champagne maker put it, « picked to the sound of guns, drunk to the sound of trumpets ». In the years that followed, soldiers resting behind the lines lent a hand, as here in 1915.' },
        fr: { h: 'Les vendanges sous les obus', t: 'Les hommes étant au front, les vendanges de 1914 sont faites par les <b>femmes, les enfants et les anciens</b>, parfois sous les obus, et des vendangeurs sont tués dans les vignes. Pourtant, le vin devient l’un des <b>plus grands millésimes du siècle</b> : comme l’a dit un producteur, « vendangé au son du canon, bu au son des trompettes ». Les années suivantes, des soldats au repos derrière les lignes donnent un coup de main, comme ici en 1915.' } },
      { type: 'quiz',
        en: { q: 'From the autumn of 1914 to 1918, where was Reims?', answer: 1, options: [
          { t: 'Behind the German lines, occupied', why: 'No: the Germans held Reims for only a few days in September 1914, then were pushed back to the hills.' },
          { t: 'On the French side, right next to the front line', why: 'Yes! The front ran just north and east of the city, so Reims was shelled for four years, but never taken again.' },
          { t: 'Far from the fighting, safe in the south', why: 'Far from it: the front line passed only a few miles from the cathedral.' } ] },
        fr: { q: 'De l’automne 1914 à 1918, où se trouvait Reims ?', answer: 1, options: [
          { t: 'Derrière les lignes allemandes, occupée', why: 'Non : les Allemands n’ont tenu Reims que quelques jours en septembre 1914, puis ont été repoussés sur les collines.' },
          { t: 'Du côté français, tout près de la ligne de front', why: 'Oui ! Le front passait juste au nord et à l’est de la ville : Reims a été bombardée pendant quatre ans, mais plus jamais prise.' },
          { t: 'Loin des combats, à l’abri dans le sud', why: 'Loin de là : la ligne de front passait à quelques kilomètres de la cathédrale.' } ] } },
      { type: 'read', photo: 'history/ww1_fire_photo.jpg', paint: 'history/ww1_fire_paint.jpg', credit: 'Postcard, 1914 · public domain · Wikimedia Commons',
        en: { h: 'The cathedral in flames, 19 September 1914', t: 'A week after the Germans left Reims, their guns on the hills opened fire on the city. On <b>19 September 1914</b> shells set light to the wooden scaffolding on the north tower; the flames spread to the straw laid in the nave for wounded prisoners and to the great oak roof frame, « the forest ». The roof burned, the lead melted and poured from the gargoyles, statues and stained glass shattered. The cathedral where the kings of France had been crowned became a <b>symbol around the world</b> of the war’s destruction. About 300 shells struck it before 1918.' },
        fr: { h: 'La cathédrale en flammes, 19 septembre 1914', t: 'Une semaine après le départ des Allemands, leurs canons postés sur les collines ouvrent le feu sur la ville. Le <b>19 septembre 1914</b>, des obus enflamment l’échafaudage de bois de la tour nord ; le feu gagne la paille étendue dans la nef pour des blessés prisonniers, puis la grande charpente de chêne, « la forêt ». Le toit brûle, le plomb fond et coule par les gargouilles, statues et vitraux éclatent. La cathédrale du sacre des rois de France devient, dans le monde entier, un <b>symbole</b> des destructions de la guerre. Environ 300 obus la frappent avant 1918.' } },
      { type: 'read', photo: 'history/ww1_cellar_photo.jpg', paint: 'history/ww1_cellar_paint.jpg', credit: 'Photo, 1916 · BnF Gallica · public domain · Wikimedia Commons',
        en: { h: 'A city underground', t: 'Reims was shelled for <b>1,051 days</b>. To survive, thousands of people moved <b>down into the chalk cellars</b> and the old crayères under the city. Families lived and slept there for months, even years; mass was said, offices kept working, and the champagne makers went on making wine. The <b>schools moved underground</b> too: this class was photographed in a cellar in 1916, lit by lamps, the pupils’ desks on the chalk floor. One cellar school had more than 200 pupils.' },
        fr: { h: 'Une ville sous terre', t: 'Reims a été bombardée pendant <b>1 051 jours</b>. Pour survivre, des milliers d’habitants <b>descendent dans les caves</b> et les vieilles crayères creusées sous la ville. Des familles y vivent et y dorment pendant des mois, voire des années ; on y dit la messe, des bureaux y travaillent, et les producteurs continuent d’y faire du champagne. Les <b>écoles descendent sous terre</b> elles aussi : cette classe a été photographiée dans une cave en 1916, éclairée à la lampe, les pupitres posés sur le sol de craie. Une école des caves comptait plus de 200 élèves.' } },
      { type: 'flip', emoji: '🕯️',
        en: { q: 'Why were the champagne cellars the safest place in Reims?', a: 'They were dug deep into the chalk: many metres of solid rock overhead stopped the shells. The cellars were already there, miles of them, and stayed cool and steady all year round.' },
        fr: { q: 'Pourquoi les caves de champagne étaient-elles l’endroit le plus sûr de Reims ?', a: 'Elles sont creusées profondément dans la craie : des mètres de roche au-dessus de la tête arrêtaient les obus. Elles existaient déjà, sur des kilomètres, et restaient fraîches et stables toute l’année.' } },
      { type: 'read', photo: 'history/ww1_pompelle_photo.jpg', paint: 'history/ww1_pompelle_paint.jpg', credit: 'Postcard, Fort de la Pompelle · public domain · Wikimedia Commons',
        en: { h: '1918: the last attack', t: 'In March 1918 the shelling grew so heavy that the last people of Reims were evacuated: the city stood empty. On <b>15 July 1918</b> Germany launched its last great offensive, on both sides of Reims: the <b>second battle of the Marne</b>. East of the city the French line held; the <b>Fort de la Pompelle</b>, on the plain just south-east of Reims, held out to the end. West of Reims the Germans crossed the Marne, but from 18 July French, American, British and Italian troops struck back, and by August they were pushed back to the Vesle. It was the turning point of the war; the armistice came on <b>11 November 1918</b>.' },
        fr: { h: '1918 : la dernière attaque', t: 'En mars 1918, les bombardements deviennent si violents que les derniers Rémois sont évacués : la ville est vide. Le <b>15 juillet 1918</b>, l’Allemagne lance sa dernière grande offensive, de part et d’autre de Reims : la <b>seconde bataille de la Marne</b>. À l’est de la ville, la ligne française tient ; le <b>fort de la Pompelle</b>, dans la plaine au sud-est de Reims, résiste jusqu’au bout. À l’ouest, les Allemands franchissent la Marne, mais dès le 18 juillet les troupes françaises, américaines, britanniques et italiennes contre-attaquent et les repoussent jusqu’à la Vesle en août. C’est le tournant de la guerre ; l’armistice est signé le <b>11 novembre 1918</b>.' } },
      { type: 'chart', credit: 'Data: censuses of 1911, 1921 and 1936; the city’s own counts in 1918',
        chart: { kind: 'bars', start: 0, unit: { en: 'people', fr: 'habitants' }, bars: [
          { v: 115200, color: '#8DB86B', en: { tag: '1911', h: '1911: about 115,000 people', t: 'Before the war, Reims was a busy city of wool mills, champagne houses and 115,000 people.' }, fr: { tag: '1911', h: '1911 : environ 115 000 habitants', t: 'Avant la guerre, Reims est une ville active, avec ses filatures de laine, ses maisons de champagne et 115 000 habitants.' } },
          { v: 5000, color: '#C0392B', en: { tag: '1918', h: 'February 1918: about 5,000', t: 'After three and a half years of shelling, only a few thousand people were left, most of them living in the cellars. A month later, on 25 March 1918, they too were evacuated.' }, fr: { tag: '1918', h: 'Février 1918 : environ 5 000', t: 'Après trois ans et demi de bombardements, il ne reste que quelques milliers d’habitants, presque tous dans les caves. Un mois plus tard, le 25 mars 1918, eux aussi sont évacués.' } },
          { v: 76600, color: '#F2A900', en: { tag: '1921', h: '1921: about 76,600', t: 'People came home to a city of ruins, many to wooden huts at first. Two-thirds of the pre-war population was back.' }, fr: { tag: '1921', h: '1921 : environ 76 600', t: 'Les Rémois rentrent dans une ville en ruines, beaucoup d’abord dans des baraques de bois. Les deux tiers de la population d’avant-guerre sont revenus.' } },
          { v: 116700, color: '#F3C6C0', en: { tag: '1936', h: '1936: about 116,700', t: 'Rebuilt, Reims had as many people as before the war.' }, fr: { tag: '1936', h: '1936 : environ 116 700', t: 'Reconstruite, Reims compte autant d’habitants qu’avant la guerre.' } } ] },
        en: { h: 'A city emptied and filled again', t: 'Tap a bar. How many people lived in Reims, before, during and after the war.' },
        fr: { h: 'Une ville vidée, puis repeuplée', t: 'Touchez une barre. Combien d’habitants vivaient à Reims, avant, pendant et après la guerre.' } },
      { type: 'read', photo: 'history/ww1_ruins_photo.jpg', paint: 'history/ww1_ruins_paint.jpg', credit: 'Photo, 1919 · BnF Gallica · public domain · Wikimedia Commons',
        en: { h: 'Rebuilding Reims', t: 'In 1919, the rue Gambetta looked like this, with the cathedral’s towers still standing at the end of the street. <b>More than half the city</b> had been destroyed. Rebuilding took twenty years, and much of it was done in the new <b>Art Deco</b> style of the 1920s: look up in Reims today and you will see its geometric façades everywhere. America helped: the Carnegie foundation paid for a new library, opened in <b>1928</b>, and John D. Rockefeller Jr gave millions to rebuild the cathedral’s roof. The cathedral reopened on <b>10 July 1938</b>.' },
        fr: { h: 'Reconstruire Reims', t: 'En 1919, la rue Gambetta ressemblait à cela, avec les tours de la cathédrale toujours debout au bout de la rue. <b>Plus de la moitié de la ville</b> était détruite. La reconstruction dure vingt ans, et elle se fait souvent dans le nouveau style <b>Art déco</b> des années 1920 : levez les yeux dans Reims aujourd’hui, vous verrez ses façades géométriques partout. L’Amérique aide : la fondation Carnegie offre une nouvelle bibliothèque, inaugurée en <b>1928</b>, et John D. Rockefeller Jr donne des millions pour refaire la toiture de la cathédrale. Celle-ci rouvre le <b>10 juillet 1938</b>.' } },
      { type: 'truth', truth: false,
        en: { claim: 'The 1914 champagne, picked under the shells, was a poor wine.', why: 'Myth! Picked by women, children and old men, sometimes under fire, it turned out one of the greatest vintages of the century: « picked to the sound of guns, drunk to the sound of trumpets ».' },
        fr: { claim: 'Le champagne de 1914, vendangé sous les obus, était un vin médiocre.', why: 'Mythe ! Vendangé par les femmes, les enfants et les anciens, parfois sous le feu, il est devenu l’un des plus grands millésimes du siècle : « vendangé au son du canon, bu au son des trompettes ».' } },
    ],
  },
  /* v1.99 (6 Dec 2026): War years 2, « La Seconde Guerre mondiale », 1939–1945 (outline approved as is, 5 Dec; facts
     checked on the web 5 Dec, see MENU_IDEAS). Core ideas the checks test: (1) this time Reims and Épernay were occupied
     for four years, June 1940 → August 1944, the opposite of 1914–18 (quiz 3); (2) the champagne world protected its wine
     and resisted: false walls, poorer wine for the occupier, the Resistance in the cellars (flip 5); (3) the war in Europe
     ended in Reims, 7 May 1945 (order 7, myth 10). Facts: Germans in Reims, Épernay, Châlons 11–14 June 1940 (Musée de la
     Résistance en ligne); Klaebisch, a wine man before the war, sonderführer for champagne; quota « hundreds of thousands
     of bottles a week » (sources give 400,000 or 500,000, no primary source); false walls and mislabelled bottles
     (Kladstrup, Wine & War); de Vogüé arrested 24 Nov 1943 in Klaebisch's office, death sentence commuted, deported 1944,
     freed 1945 (histoire-et-memoire51; UMC); Épernay freed 28 Aug, Reims 30 Aug 1944, US Third Army; surrender 7 May 1945,
     2:41 am, Jodl, map room of the Collège moderne et technique (SHAEF), fighting to stop 8 May 23:01; « little red
     schoolhouse » is a press nickname (the museum) → « a red-brick school »; Berlin signing 8 May; Te Deum 8 July 1962.
     Paintings: ART_PROMPTS_v2 § QQ. Piece 6 has no picture of its own yet: it borrows the cellar painting of piece 2. */
  {
    id: 'ww2', icon: '🔔', feature: '2027-04-27'   /* v1.100: week 17 (was 10) */,
    en: { title: 'War years 2: the Second World War, 1939–1945', sub: 'Occupied, resisting, and the end of the war in Reims' },
    fr: { title: 'Les années de guerre 2 : la Seconde Guerre mondiale, 1939-1945', sub: 'L’occupation, la résistance, et la fin de la guerre à Reims' },
    chunks: [
      { type: 'read', photo: 'history/ww2_exodus_photo.jpg', paint: 'history/ww2_exodus_paint.jpg', credit: 'Photo: Tritschler, 19 June 1940 · Bundesarchiv Bild 146-1971-083-01 · CC BY-SA 3.0 DE · Wikimedia Commons',
        en: { h: 'The exodus, June 1940', t: 'In May 1940 the German army broke through the French lines, and in a few weeks <b>millions of people</b> fled south along the roads, by car, by cart, on bicycles and on foot, with whatever they could carry. Champagne’s towns and villages emptied. Between <b>11 and 14 June 1940</b> German troops entered Reims, Épernay and Châlons. This time there was no front line outside the city: Champagne was <b>occupied</b>, and would stay occupied for four years.' },
        fr: { h: 'L’exode, juin 1940', t: 'En mai 1940, l’armée allemande perce les lignes françaises, et en quelques semaines des <b>millions de personnes</b> fuient vers le sud sur les routes, en voiture, en charrette, à vélo et à pied, avec ce qu’elles peuvent emporter. Les villes et les villages de Champagne se vident. Entre le <b>11 et le 14 juin 1940</b>, les troupes allemandes entrent à Reims, à Épernay et à Châlons. Cette fois, pas de ligne de front aux portes de la ville : la Champagne est <b>occupée</b>, et le restera quatre ans.' } },
      { type: 'read', photo: 'history/ww2_hidden_photo.jpg', paint: 'history/ww2_hidden_paint.jpg', credit: 'Photo, 1930–60 · Rijksmuseum RP-F-F19890 · CC0 · Wikimedia Commons',
        en: { h: 'Hiding the treasure', t: 'Before the Germans arrived, champagne makers and growers raced to save their best wine. Down in the chalk cellars they stacked their finest bottles at the end of a gallery and <b>built a new wall</b> in front of them, made to look as if it had always been there. Some of these false walls were so well done that the bottles behind them stayed hidden for the whole war.' },
        fr: { h: 'Cacher le trésor', t: 'Avant l’arrivée des Allemands, maisons et vignerons se dépêchent de sauver leurs meilleurs vins. Au fond des caves de craie, ils empilent leurs plus belles bouteilles au bout d’une galerie et <b>montent un mur neuf</b> devant elles, fait pour avoir l’air d’avoir toujours été là. Certains de ces faux murs étaient si réussis que les bouteilles cachées derrière le sont restées toute la guerre.' } },
      { type: 'quiz',
        en: { q: 'How was this war different for Reims from 1914–1918?', answer: 2, options: [
          { t: 'It was on the front line again, shelled for four years', why: 'That was the First World War. In 1940 the front swept past in a few weeks.' },
          { t: 'The Germans never reached it', why: 'They did: German troops entered Reims in June 1940.' },
          { t: 'It was occupied by the Germans for four years', why: 'Yes! In 1914–18 Reims stayed French but was shelled; in 1940–44 it was not shelled to ruins, but it was occupied.' } ] },
        fr: { q: 'En quoi cette guerre a-t-elle été différente de 1914-1918 pour Reims ?', answer: 2, options: [
          { t: 'Elle était de nouveau sur le front, bombardée pendant quatre ans', why: 'Ça, c’était la Première Guerre mondiale. En 1940, le front est passé en quelques semaines.' },
          { t: 'Les Allemands ne l’ont jamais atteinte', why: 'Si : les troupes allemandes sont entrées dans Reims en juin 1940.' },
          { t: 'Elle a été occupée par les Allemands pendant quatre ans', why: 'Oui ! En 1914-1918, Reims est restée française mais a été bombardée ; en 1940-1944, elle n’a pas été réduite en ruines, mais elle a été occupée.' } ] } },
      { type: 'read', photo: 'history/ww2_quota_photo.jpg', paint: 'history/ww2_quota_paint.jpg', credit: 'Photo, 1930–60 · Rijksmuseum RP-F-F19887 · CC0 · Wikimedia Commons',
        en: { h: 'The « Weinführer »', t: 'Berlin sent a wine merchant in uniform to Reims, <b>Otto Klaebisch</b>, to take champagne for the German army and its leaders. The champagne makers nicknamed him the « Weinführer ». His orders came to <b>hundreds of thousands of bottles a week</b>, carried off in crates from the cellars. The makers did what they could: they sent their <b>poorest wine</b>, and some slipped it into bottles labelled as something better.' },
        fr: { h: 'Le « Weinführer »', t: 'Berlin envoie à Reims un marchand de vin en uniforme, <b>Otto Klaebisch</b>, chargé de prendre du champagne pour l’armée allemande et ses chefs. Les producteurs le surnomment le « Weinführer ». Ses commandes atteignent des <b>centaines de milliers de bouteilles par semaine</b>, emportées en caisses depuis les caves. Les producteurs font ce qu’ils peuvent : ils envoient leur <b>vin le moins bon</b>, et certains le glissent dans des bouteilles étiquetées comme un vin meilleur.' } },
      { type: 'flip', emoji: '🧱',
        en: { q: 'How did champagne makers keep their best wine from the occupiers?', a: 'They hid it behind false walls in the chalk cellars, and they filled the Germans’ orders with their poorest wine, sometimes under a better label.' },
        fr: { q: 'Comment les producteurs ont-ils gardé leurs meilleurs vins hors de portée de l’occupant ?', a: 'Ils les ont cachés derrière de faux murs dans les caves de craie, et ils ont rempli les commandes allemandes avec leur vin le moins bon, parfois sous une meilleure étiquette.' } },
      { type: 'read', diagram: true, paint: 'history/ww2_resist_paint.jpg'   /* v1.103: its own painting (QQ6), was the hidden-bottles one */,
        en: { h: 'Resistance in the cellars', t: 'Miles of galleries under Reims and Épernay made good hiding places, and the Resistance used them for weapons, radios and people on the run. At the head of the champagne makers’ committee was <b>Robert-Jean de Vogüé</b>, who stood up to Klaebisch. On <b>24 November 1943</b> he was arrested in Klaebisch’s own office. He was sentenced to death; the sentence was changed to prison and in 1944 he was sent to camps in Germany. He survived, and was freed in 1945.' },
        fr: { h: 'La Résistance dans les caves', t: 'Les kilomètres de galeries sous Reims et Épernay font de bonnes cachettes, et la Résistance s’en sert pour des armes, des radios et des personnes en fuite. À la tête du comité des producteurs de champagne se trouve <b>Robert-Jean de Vogüé</b>, qui tient tête à Klaebisch. Le <b>24 novembre 1943</b>, il est arrêté dans le bureau même de Klaebisch. Condamné à mort, il voit sa peine commuée, puis il est déporté en 1944 dans des camps en Allemagne. Il survit et est libéré en 1945.' } },
      { type: 'order', w: 440, font: 42,
        layers: [
          { h: 2, fill: 'gold', age: { en: '7 May 1945', fr: '7 mai 1945' }, en: { short: 'Reims surrender' }, fr: { short: 'Reddition à Reims' } },
          { h: 2, fill: 'sage', age: { en: 'August 1944', fr: 'août 1944' }, en: { short: 'Liberation' }, fr: { short: 'La Libération' } },
          { h: 2, fill: 'rose', age: { en: 'November 1943', fr: 'novembre 1943' }, en: { short: 'De Vogüé arrested' }, fr: { short: 'De Vogüé arrêté' } },
          { h: 2, fill: 'apricot', age: { en: '1940–1944', fr: '1940-1944' }, en: { short: 'Bottle quotas' }, fr: { short: 'Les quotas' } },
          { h: 2, fill: 'paper', age: { en: 'June 1940', fr: 'juin 1940' }, en: { short: 'The exodus' }, fr: { short: 'L’exode' } } ],
        en: { h: 'Put the war in order', t: 'Five moments of the war in Champagne, jumbled. Tap them to stack them in the order they happened: the first one you tap goes at the bottom. Tap a stacked one to lift it off.',
          ok: 'From the bottom up: the exodus of June 1940, four years of quotas, de Vogüé’s arrest in 1943, the Liberation in August 1944, and the end of the war in Europe, signed in Reims.',
          no: 'The earliest goes at the bottom. The ones with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Remettez la guerre dans l’ordre', t: 'Cinq moments de la guerre en Champagne, mélangés. Touchez-les pour les empiler dans l’ordre où ils se sont passés : le premier touché va en bas. Touchez un moment empilé pour le retirer.',
          ok: 'De bas en haut : l’exode de juin 1940, quatre ans de quotas, l’arrestation de de Vogüé en 1943, la Libération en août 1944, et la fin de la guerre en Europe, signée à Reims.',
          no: 'Le plus ancien va en bas. Ceux qui sont bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
      { type: 'read', photo: 'history/ww2_liberation_photo.jpg', paint: 'history/ww2_liberation_paint.jpg', credit: 'Photo: 30 August 1944, Reims · photographer unknown · uploaded by G. Garitan · CC BY-SA 4.0 · Wikimedia Commons',
        en: { h: 'Liberation, August 1944', t: 'In the summer of 1944, after the landings in Normandy, General Patton’s <b>US Third Army</b> raced east towards the Marne. Épernay was freed on <b>28 August</b>, and two days later, on <b>30 August 1944</b>, American tanks like this one rolled into Reims. After four years, the occupation of Champagne was over.' },
        fr: { h: 'La Libération, août 1944', t: 'À l’été 1944, après le débarquement de Normandie, la <b>3e armée américaine</b> du général Patton fonce vers l’est, jusqu’à la Marne. Épernay est libérée le <b>28 août</b>, et deux jours plus tard, le <b>30 août 1944</b>, des chars américains comme celui-ci entrent dans Reims. Après quatre ans, l’occupation de la Champagne est finie.' } },
      { type: 'read', photo: 'history/ww2_surrender_photo.jpg', paint: 'history/ww2_surrender_paint.jpg', credit: 'Photo: US Army, 7 May 1945 · US National Archives 195338 · public domain · Wikimedia Commons',
        en: { h: '7 May 1945, 2:41 am: the war in Europe ends in Reims', t: 'General Eisenhower had made his headquarters in a <b>red-brick technical school</b> near Reims station. There, in a classroom turned map room, at <b>2:41 in the morning of 7 May 1945</b>, General Jodl signed Germany’s <b>unconditional surrender</b>. The fighting was to stop at one minute past eleven on the night of 8 May. The room is kept just as it was: today it is the <b>Musée de la Reddition</b>, the Surrender Museum.' },
        fr: { h: '7 mai 1945, 2 h 41 : la guerre en Europe s’achève à Reims', t: 'Le général Eisenhower avait installé son quartier général dans une <b>école technique en brique rouge</b>, près de la gare de Reims. C’est là, dans une salle de classe devenue salle des cartes, qu’à <b>2 h 41 du matin, le 7 mai 1945</b>, le général Jodl signe la <b>capitulation sans conditions</b> de l’Allemagne. Les combats doivent cesser le 8 mai à 23 h 01. La salle est restée telle quelle : c’est aujourd’hui le <b>musée de la Reddition</b>.' } },
      { type: 'truth', truth: true,
        en: { claim: 'The German surrender that ended the war in Europe was first signed in Reims.', why: 'True! It was signed in Reims on 7 May 1945. Stalin wanted a ceremony of his own, so it was signed again in Berlin on 8 May, the date most of Europe remembers. Reims has a last chapter too: on 8 July 1962, de Gaulle and the German chancellor Adenauer attended a mass of reconciliation together in Reims cathedral.' },
        fr: { claim: 'La capitulation allemande qui a mis fin à la guerre en Europe a d’abord été signée à Reims.', why: 'Vrai ! Elle a été signée à Reims le 7 mai 1945. Staline voulait sa propre cérémonie : elle a donc été signée une seconde fois à Berlin, le 8 mai, la date dont se souvient presque toute l’Europe. Reims a aussi un dernier chapitre : le 8 juillet 1962, de Gaulle et le chancelier allemand Adenauer assistent ensemble à une messe de réconciliation dans la cathédrale de Reims.' } },
    ],
  },
  /* v1.108 (8 Dec 2026): Books, « Le champagne dans les livres » (NEW 6 Dec, fact-checked 8 Dec, approved « Approved, do
     the art »; MENU_IDEAS). Week 18. Core ideas the checks test: (1) in fiction champagne stands for luxury, celebration
     and seduction (the classics); (2) the true stories of the widows and the wars became books, some true, some novels
     (quiz 4, quiz 8); (3) a novel mixes fact and invention: tell them apart (the map 7, the stack 10). Truth 6 (v1.117) is
     Agatha Christie's Sparkling Cyanide, 1945, French title « Meurtre au champagne »: it was « families lived in the
     cellars », a full retelling of ww1 read 5. Facts:
     Onegin ch. 4 st. XLV « Veuve Clicquot or Moët »; Nana ch. IV champagne in the piano; Bel-Ami ch. V « nothing but
     champagne »; Gatsby ch. 3 glasses « bigger than finger-bowls » (phrases only); Mazzeo 2008, basis of the 2023 film;
     Rosenberg's Champagne Widows opens 1800 (no publication year: sources differ), Madame Pommery opens 1860 (Lion Heart,
     2023); MacIntosh, The Champagne Letters, 10 Dec 2024, a Vancouver author; Harmel 2019, Champagne 1940, the fictional
     Maison Chauveau; McIntosh, The Champagne War, 2020, summer 1914, Épernay; Juliet Blackwell, The Vineyards of
     Champagne, 2020, Reims 1916; Kladstrup, Champagne (2005). Map: bk_map_paint is 1344×756, the targets are in the
     1600×900 frame (×1.19). The sketch's « fact or fiction » sort is a true-or-myth card here.
     NAMES MADAME POMMERY (Steph's Christmas book): commit, but don't push before 25 Dec. Paintings § XX. */
  {
    id: 'bk', icon: '📚', feature: '2027-05-04',
    en: { title: 'Champagne in books', sub: 'Classics, widows and war romances' },
    fr: { title: 'Le champagne dans les livres', sub: 'Classiques, veuves et romans de guerre' },
    chunks: [
      { type: 'read', diagram: true, paint: 'history/bk_classics_paint.jpg',
        en: { h: 'Champagne in the classics', t: 'Writers reach for champagne when they want luxury, celebration or seduction. In Pushkin’s <b>Eugene Onegin</b> (1833) the blessed wine is « <b>Veuve Clicquot or Moët</b> »: your own house, in Russia’s great poem. In Zola’s <b>Nana</b> (1880) a tipsy guest pours champagne <b>into the piano</b>. In Maupassant’s <b>Bel-Ami</b> (1885) a lady tells the waiter that for the women it is « nothing but champagne », and flirts over her glass. And at Gatsby’s first party, in Fitzgerald’s <b>The Great Gatsby</b> (1925), champagne comes in glasses « bigger than finger-bowls ». Even crime writers use it: in Agatha Christie’s <b>Sparkling Cyanide</b> (1945), the poison is in a birthday toast.' },
        fr: { h: 'Le champagne chez les classiques', t: 'Les écrivains font appel au champagne pour dire le luxe, la fête ou la séduction. Dans <b>Eugène Onéguine</b> de Pouchkine (1833), le vin béni, c’est « <b>Veuve Clicquot ou Moët</b> » : votre propre maison, dans le grand poème russe. Dans <b>Nana</b> de Zola (1880), un invité éméché verse du champagne <b>dans le piano</b>. Dans <b>Bel-Ami</b> de Maupassant (1885), une dame annonce au garçon que pour ces dames, ce sera du champagne et rien d’autre, puis flirte par-dessus son verre. Et à la première fête de Gatsby, dans <b>Gatsby le Magnifique</b> de Fitzgerald (1925), le champagne est servi dans des verres plus grands que des rince-doigts. Même les auteurs de romans policiers s’en servent : dans <b>Meurtre au champagne</b> d’Agatha Christie (1945), le poison est dans un toast d’anniversaire.' } },
      { type: 'read', diagram: true, paint: 'history/bk_letters_paint.jpg',
        en: { h: 'The widows on the page', t: 'Remember Barbe-Nicole? Her story fills a shelf. Tilar Mazzeo’s <b>The Widow Clicquot</b> (2008) is a true <b>biography</b>, built from letters and archives; it became a bestseller and then the 2023 film <i>Widow Clicquot</i>. Rebecca Rosenberg turned the widows into <b>novels</b>: <b>Champagne Widows</b> opens in <b>1800</b>, with Barbe-Nicole aged twenty. And in <b>The Champagne Letters</b> (2024), by Kate MacIntosh, a writer from Vancouver, a modern woman finds Madame Clicquot’s letters at a Paris book stall.' },
        fr: { h: 'Les veuves dans les livres', t: 'Vous vous souvenez de Barbe-Nicole ? Son histoire remplit une étagère. <b>The Widow Clicquot</b> de Tilar Mazzeo (2008) est une vraie <b>biographie</b>, tirée de lettres et d’archives ; un best-seller, devenu le film <i>Veuve Clicquot</i> en 2023. Rebecca Rosenberg a fait des veuves des héroïnes de <b>romans</b> : <b>Champagne Widows</b> s’ouvre en <b>1800</b>, quand Barbe-Nicole a vingt ans. Et dans <b>The Champagne Letters</b> (2024), de Kate MacIntosh, une écrivaine de Vancouver, une femme d’aujourd’hui trouve les lettres de Madame Clicquot chez un bouquiniste parisien.' } },
      { type: 'read', diagram: true, paint: 'history/bk_pommery_paint.jpg',
        en: { h: 'The book under your tree', t: 'Rosenberg’s second novel is <b>Madame Pommery: Creator of Brut Champagne</b> (2023): yes, the book you found under the tree at Christmas. It opens in <b>1860</b>, when Louise Pommery is widowed and takes over the house in Reims. Now you know the real story behind it: the chalk pits turned into cellars from 1868, and the first <b>brut</b> in 1874. As you read, see which parts the novelist invented, and which ones you can now check for yourself.' },
        fr: { h: 'Le livre sous le sapin', t: 'Le deuxième roman de Rosenberg s’appelle <b>Madame Pommery: Creator of Brut Champagne</b> (2023) : eh oui, le livre trouvé sous le sapin à Noël. Il commence en <b>1860</b>, quand Louise Pommery devient veuve et prend la tête de la maison de Reims. Vous connaissez maintenant la vraie histoire derrière : les crayères devenues caves à partir de 1868, et le premier <b>brut</b> en 1874. En lisant, cherchez ce que la romancière a inventé, et ce que vous pouvez désormais vérifier vous-même.' } },
      { type: 'quiz',
        en: { q: 'Which of these books is a true biography, not a novel?', answer: 1, options: [
          { t: 'Champagne Widows, by Rebecca Rosenberg', why: 'No: it is a novel, based on Barbe-Nicole’s life but with invented scenes and dialogue.' },
          { t: 'The Widow Clicquot, by Tilar Mazzeo', why: 'Yes! Mazzeo worked from letters and archives. Her book became the 2023 film Widow Clicquot.' },
          { t: 'The Champagne Letters, by Kate MacIntosh', why: 'No: it is a novel, with a modern heroine who finds the widow’s letters.' } ] },
        fr: { q: 'Lequel de ces livres est une vraie biographie, et non un roman ?', answer: 1, options: [
          { t: 'Champagne Widows, de Rebecca Rosenberg', why: 'Non : c’est un roman, tiré de la vie de Barbe-Nicole, mais avec des scènes et des dialogues inventés.' },
          { t: 'The Widow Clicquot, de Tilar Mazzeo', why: 'Oui ! Mazzeo a travaillé à partir de lettres et d’archives. Son livre est devenu le film Veuve Clicquot, en 2023.' },
          { t: 'The Champagne Letters, de Kate MacIntosh', why: 'Non : c’est un roman, dont l’héroïne d’aujourd’hui trouve les lettres de la veuve.' } ] } },
      { type: 'read', diagram: true, paint: 'history/bk_cellars_paint.jpg',
        en: { h: 'Love and war in the cellars', t: 'The war years you have met became romances too. In Fiona McIntosh’s <b>The Champagne War</b> (2020), the summer of <b>1914</b> sends Jerome off to the front while Sophie keeps the champagne going around <b>Épernay</b>. In Juliet Blackwell’s <b>The Vineyards of Champagne</b> (2020), Lucie’s family hides in the caves under their vines in <b>Reims, 1916</b>. And in Kristin Harmel’s <b>The Winemaker’s Wife</b> (2019), it is <b>1940</b>: at an invented house near Reims, Maison Chauveau, the cellars hide bottles, weapons and people from the occupiers.' },
        fr: { h: 'L’amour et la guerre dans les caves', t: 'Les années de guerre que vous avez découvertes sont devenues des romans, elles aussi. Dans <b>The Champagne War</b> de Fiona McIntosh (2020), l’été <b>1914</b> envoie Jérôme au front pendant que Sophie fait tourner la maison, près d’<b>Épernay</b>. Dans <b>The Vineyards of Champagne</b> de Juliet Blackwell (2020), la famille de Lucie se cache dans les caves sous ses vignes, à <b>Reims, en 1916</b>. Et dans <b>The Winemaker’s Wife</b> de Kristin Harmel (2019), on est en <b>1940</b> : dans une maison inventée près de Reims, la maison Chauveau, les caves cachent des bouteilles, des armes et des gens recherchés par l’occupant.' } },
      { type: 'truth', truth: true,
        en: { claim: 'Agatha Christie wrote a murder mystery in which the poison is in a glass of champagne.', why: 'True! In <b>Sparkling Cyanide</b> (1945), a young woman raises her glass at her own birthday party in a smart London restaurant, and dies. Rest assured: no such plot is planned for this birthday.' },
        fr: { claim: 'Agatha Christie a écrit un roman policier où le poison est dans une coupe de champagne.', why: 'Vrai ! Dans <b>Meurtre au champagne</b> (1945), une jeune femme lève son verre à sa propre fête d’anniversaire, dans un restaurant chic de Londres, et meurt. Rassurez-vous : rien de tel n’est prévu pour cet anniversaire.' } },
      { type: 'dragmap', plain: 'history/bk_map_paint.jpg',
        targets: [
          { name: { en: 'Barbe-Nicole takes over the Clicquot house', fr: 'Barbe-Nicole reprend la maison Clicquot' }, short: { en: 'The Clicquot house', fr: 'La maison Clicquot' }, at: [536, 482] },
          { name: { en: 'Louise Pommery turns chalk pits into cellars', fr: 'Louise Pommery fait des crayères ses caves' }, short: { en: 'Pommery’s chalk pits', fr: 'Les crayères Pommery' }, at: [935, 762] },
          { name: { en: 'Lucie’s family hides in the caves under the vines, 1916', fr: 'La famille de Lucie se cache sous les vignes, 1916' }, short: { en: 'Caves under the vines', fr: 'Les caves sous les vignes' }, at: [595, 744], lab: 'down' },
          { name: { en: 'Maison Chauveau, a house outside Reims, 1940', fr: 'La maison Chauveau, hors de Reims, 1940' }, short: { en: 'Maison Chauveau', fr: 'Maison Chauveau' }, at: [190, 500] },
          { name: { en: 'Sophie keeps the champagne going in Épernay, 1914', fr: 'Sophie fait tourner la maison à Épernay, 1914' }, short: { en: 'Épernay', fr: 'Épernay' }, at: [1321, 476] } ],
        en: { h: 'Where the stories happen', t: 'Most of these books are set in or around <b>Reims</b>, and one in <b>Épernay</b>, in the corner of the map. Each name says what happens there in the book: drag it onto its ring.', ok: 'The Clicquot house in the old town, Pommery’s chalk pits on the edge of the city, the caves under the vines, a house in the country to the west, and Épernay, down the road. You will see several of these places for real.' },
        fr: { h: 'Où se passent les histoires', t: 'La plupart de ces livres se passent à <b>Reims</b> ou tout près, et un à <b>Épernay</b>, dans le coin de la carte. Chaque nom dit ce qui s’y passe dans le livre : faites-le glisser sur son cercle.', ok: 'La maison Clicquot dans la vieille ville, les crayères de Pommery au bord de la ville, les caves sous les vignes, une maison à la campagne vers l’ouest, et Épernay, un peu plus loin. Vous verrez plusieurs de ces lieux pour de vrai.' } },
      { type: 'quiz',
        en: { q: 'Why do novelists keep coming back to the champagne widows and the war cellars?', answer: 0, options: [
          { t: 'The real stories are already dramatic, and well recorded', why: 'Yes! Widows who ran businesses when almost no woman could, and whole towns living underground under the shells: the drama is real, and the letters and records are there to build on.' },
          { t: 'The champagne houses pay them to write', why: 'No: these are independent novels. The houses do tell their own histories, but in their own books and museums.' },
          { t: 'Nothing else ever happened in Champagne', why: 'No: you have seen Romans, kings, fairs and revolutions here. The widows and the wars just make the best love stories.' } ] },
        fr: { q: 'Pourquoi les romanciers reviennent-ils sans cesse aux veuves du champagne et aux caves en guerre ?', answer: 0, options: [
          { t: 'Les vraies histoires sont déjà dramatiques, et bien documentées', why: 'Oui ! Des veuves à la tête d’une affaire quand presque aucune femme ne le pouvait, des villes entières vivant sous terre sous les obus : le drame est réel, et les lettres et les archives sont là pour s’en servir.' },
          { t: 'Les maisons de champagne les paient pour écrire', why: 'Non : ce sont des romans indépendants. Les maisons racontent leur propre histoire, mais dans leurs livres et leurs musées.' },
          { t: 'Il ne s’est jamais rien passé d’autre en Champagne', why: 'Non : vous avez vu ici des Romains, des rois, des foires et des révolutions. Les veuves et les guerres font simplement les plus belles histoires d’amour.' } ] } },
      { type: 'read', diagram: true, paint: 'history/bk_shelf_paint.jpg',
        en: { h: 'A reading list for the trip', t: 'Two true books to start with. <b>The Widow Clicquot</b>, by Tilar Mazzeo, for Barbe-Nicole. And <b>Champagne: How the World’s Most Glamorous Wine Triumphed Over War and Hard Times</b> (2005), by Don and Petie Kladstrup, from the Middle Ages to both world wars, with the families in the cellars at its heart. Then the novels, for the plane: the widows (Rosenberg, MacIntosh) and the war romances (McIntosh, Blackwell, Harmel). And for a classic, a few pages of Onegin, to toast « Veuve Clicquot or Moët ».' },
        fr: { h: 'Une liste de lecture pour le voyage', t: 'Deux livres vrais pour commencer. <b>The Widow Clicquot</b>, de Tilar Mazzeo, pour Barbe-Nicole. Et <b>Champagne: How the World’s Most Glamorous Wine Triumphed Over War and Hard Times</b> (2005), de Don et Petie Kladstrup, du Moyen Âge aux deux guerres mondiales, avec au cœur les familles réfugiées dans les caves. Puis les romans, pour l’avion : les veuves (Rosenberg, MacIntosh) et les romans de guerre (McIntosh, Blackwell, Harmel). Et pour un classique, quelques pages d’Onéguine, pour trinquer « Veuve Clicquot ou Moët ».' } },
      // v1.113 (the user, 9 Dec): Vineyards of Champagne starts in place, dotted places, and the Goodreads ratings (out of 5,
      // read 9 Dec 2026 on each book's goodreads.com page) left of the stack once it's solved; the years stay on the right
      { type: 'order', w: 460, font: 38, fixed: [1], holes: true, ratingsHead: { en: 'Goodreads', fr: 'Goodreads' },
        layers: [
          { h: 2, fill: 'gold', rating: { en: '4.23', fr: '4,23' }, age: { en: '1940', fr: '1940' }, en: { short: 'The Winemaker’s Wife' }, fr: { short: 'The Winemaker’s Wife' } },
          { h: 2, fill: 'apricot', rating: { en: '3.99', fr: '3,99' }, age: { en: '1916', fr: '1916' }, en: { short: 'Vineyards of Champagne' }, fr: { short: 'Vineyards of Champagne' } },
          { h: 2, fill: 'rose', rating: { en: '4.03', fr: '4,03' }, age: { en: 'summer 1914', fr: 'été 1914' }, en: { short: 'The Champagne War' }, fr: { short: 'The Champagne War' } },
          { h: 2, fill: 'sage', rating: { en: '4.41', fr: '4,41' }, age: { en: '1860', fr: '1860' }, en: { short: 'Madame Pommery' }, fr: { short: 'Madame Pommery' } },
          { h: 2, fill: 'paper', rating: { en: '4.28', fr: '4,28' }, age: { en: '1800', fr: '1800' }, en: { short: 'Champagne Widows' }, fr: { short: 'Champagne Widows' } } ],
        en: { h: 'Stack the stories', t: 'Five novels. Stack them by the year their story opens, using the history you know. One is already in place, with a gold edge; each one you tap fills the lowest empty space, so start with the earliest. Tap a stacked one to lift it off.',
          ok: 'From the bottom up: Barbe-Nicole at twenty in 1800 (The women); Louise Pommery widowed in 1860; the war arriving in summer 1914 (War years 1); Reims under the shells in 1916; and the occupation of 1940 (War years 2). On the left, each book’s Goodreads rating, out of 5.',
          no: 'The earliest goes at the bottom. The ones with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Empilez les histoires', t: 'Cinq romans. Empilez-les selon l’année où commence leur histoire, grâce à l’histoire que vous connaissez. L’un d’eux est déjà à sa place, bordé d’or ; chacun que vous touchez remplit la place libre la plus basse, alors commencez par le plus ancien. Touchez un roman empilé pour le retirer.',
          ok: 'De bas en haut : Barbe-Nicole à vingt ans, en 1800 (Les grandes dames) ; Louise Pommery veuve en 1860 ; la guerre qui arrive à l’été 1914 (Les années de guerre 1) ; Reims sous les obus en 1916 ; et l’occupation de 1940 (Les années de guerre 2). À gauche, la note de chaque livre sur Goodreads, sur 5.',
          no: 'Le plus ancien va en bas. Ceux qui sont bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
    ],
  },
  /* v1.108 (8 Dec 2026): Films, « Le champagne fait son cinéma » (SKETCH v2, fact-checked and APPROVED by the user 8 Dec;
     MENU_IDEAS). Week 19. Core ideas the checks test: (1) champagne is screen shorthand for celebration, romance and luxury
     (MC 9); (2) some appearances are story choices, some are paid deals (quiz 5, myth 7); (3) a film's fame and its rating
     are not the same thing (order 10). Facts: Hitchcock's Champagne 1928, Betty Balfour, the father PRETENDS to be ruined
     (BFI, TCM), the giant glass with a lens (BFI; Alfred Roome), « one of his least favourites » (Truffaut); Casablanca:
     the Veuve Clicquot '26 order and the Mumm in the Paris flashback come from secondary sources only → « fans point out »,
     « the story goes »; Bond: Taittinger in the 1953 novel, Bollinger in the films from 1973, in every film since 1979
     (Jancis Robinson; Bollinger); Gigi: 9 Oscars from 9 nominations (1959), Best Song went to « Gigi », Colette's 1944
     novella; Widow Clicquot 2023 from Mazzeo's biography, shot mostly around Chablis, plus Reims; Champagne ! 2022 (Reims,
     Épernay, Aÿ, Villers-Allerand); Champagne Problems, Netflix Nov 2025, Château Comtesse Lafond on the Avenue de
     Champagne; TV Meurtres en Champagne. Order 10: IMDb, read 8 Dec 2026 (the user chose IMDb); the two films at 6.3 share
     `tie` and may swap (history.js v1.108). Piece 7 (a chart in the sketch) is a true-or-myth card; no real actors' faces.
     Paintings § YY. */
  {
    id: 'fm', icon: '🎬', feature: '2027-05-11',
    en: { title: 'Champagne on screen', sub: 'From Hitchcock to Bond to Netflix' },
    fr: { title: 'Le champagne fait son cinéma', sub: 'D’Hitchcock à James Bond et Netflix' },
    chunks: [
      { type: 'read', diagram: true, paint: 'history/fm_hitchcock_paint.jpg',
        en: { h: 'Hitchcock’s Champagne, 1928', t: 'Before he was the master of suspense, Alfred Hitchcock made a silent comedy called simply <b>Champagne</b>. Betty, played by Betty Balfour, Britain’s biggest star of the 1920s, is a spoiled heiress whose father made his fortune in champagne. To teach her a lesson, he <b>pretends he has lost everything</b>, and Betty, broke in Paris, takes a job as a flower girl in a nightclub. The film opens and ends with a view <b>through the bottom of a champagne glass</b>: Hitchcock had a giant glass made, with a lens in its base. He later called it one of his least favourite films.' },
        fr: { h: 'Champagne, d’Hitchcock, 1928', t: 'Avant d’être le maître du suspense, Alfred Hitchcock a tourné une comédie muette intitulée tout simplement <b>Champagne</b>. Betty, jouée par Betty Balfour, la plus grande vedette britannique des années 1920, est une héritière gâtée dont le père a fait fortune dans le champagne. Pour lui donner une leçon, il <b>fait semblant d’avoir tout perdu</b>, et Betty, sans le sou à Paris, devient vendeuse de fleurs dans une boîte de nuit. Le film s’ouvre et se termine sur une vue <b>à travers le fond d’une coupe de champagne</b> : Hitchcock avait fait fabriquer un verre géant, avec une lentille dans le pied. Plus tard, il l’a rangé parmi ses films les moins aimés.' } },
      { type: 'read', diagram: true, paint: 'history/fm_casablanca_paint.jpg',
        en: { h: 'Casablanca, 1942', t: 'In <b>Casablanca</b>, champagne marks the happy days and the sad ones. In the flashback to Paris, Rick and Ilsa drink champagne together before the Germans arrive (the story goes it is <b>Mumm Cordon Rouge</b>), and they finish the bottle rather than leave it for the occupiers. Later, at Rick’s café, fans of the film point out a bottle of <b>Veuve Clicquot ’26</b> ordered for the German officer’s table: your own house, in one of the most famous films ever made.' },
        fr: { h: 'Casablanca, 1942', t: 'Dans <b>Casablanca</b>, le champagne accompagne les jours heureux comme les jours tristes. Dans le retour en arrière à Paris, Rick et Ilsa boivent du champagne ensemble avant l’arrivée des Allemands (on raconte que c’est du <b>Mumm Cordon Rouge</b>), et ils finissent la bouteille plutôt que de la laisser à l’occupant. Plus tard, au café de Rick, les amateurs du film relèvent une bouteille de <b>Veuve Clicquot 1926</b> commandée pour la table de l’officier allemand : votre propre maison, dans l’un des films les plus célèbres de tous les temps.' } },
      { type: 'read', diagram: true, paint: 'history/fm_spy_paint.jpg',
        en: { h: 'Shaken, not stirred… and a glass of champagne', t: 'In the very first James Bond novel, Ian Fleming’s <b>Casino Royale</b> (1953), Bond orders <b>Taittinger</b> Blanc de Blancs. In the films it is a different house: <b>Bollinger</b> appears from <b>Live and Let Die</b> (1973), and since <b>Moonraker</b> (1979) Bollinger has been in every Bond film. Remember Lily Bollinger, who ran the house for thirty years? The partnership began just after her time, and it is one of the longest in cinema.' },
        fr: { h: 'Au shaker, pas à la cuillère… et une coupe de champagne', t: 'Dans le tout premier roman de James Bond, <b>Casino Royale</b> d’Ian Fleming (1953), Bond commande du <b>Taittinger</b> Blanc de Blancs. Au cinéma, c’est une autre maison : le <b>Bollinger</b> apparaît dans <b>Vivre et laisser mourir</b> (1973), et depuis <b>Moonraker</b> (1979), il est dans chaque film de James Bond. Vous vous souvenez de Lily Bollinger, qui a dirigé la maison pendant trente ans ? Le partenariat a commencé juste après elle, et c’est l’un des plus longs du cinéma.' } },
      { type: 'read', diagram: true, paint: 'history/fm_gigi_paint.jpg',
        en: { h: 'Gigi, 1958', t: 'The musical <b>Gigi</b>, set in Belle Époque Paris and based on a 1944 novella by <b>Colette</b>, has a whole song in praise of champagne: « The Night They Invented Champagne ». The film won <b>nine Oscars</b> out of nine nominations, a record at the time. The Oscar for best song, though, went to its title song, « Gigi ». Remember the Golden age chapter? This is the Belle Époque champagne dream, on the big screen.' },
        fr: { h: 'Gigi, 1958', t: 'La comédie musicale <b>Gigi</b>, qui se passe dans le Paris de la Belle Époque et s’inspire d’une nouvelle de <b>Colette</b> parue en 1944, consacre une chanson entière au champagne : « The Night They Invented Champagne ». Le film a remporté <b>neuf Oscars</b> pour neuf nominations, un record à l’époque. L’Oscar de la meilleure chanson est pourtant allé à la chanson-titre, « Gigi ». Vous vous souvenez de la Belle Époque ? Voici le rêve du champagne de cette époque, sur grand écran.' } },
      { type: 'quiz',
        en: { q: 'James Bond’s champagne: which is right?', answer: 2, options: [
          { t: 'Bollinger in the novels and in every film', why: 'Not quite: in Fleming’s first novel, Casino Royale, Bond orders Taittinger.' },
          { t: 'Taittinger in every film since 1979', why: 'No: Taittinger is the novel. The films have poured Bollinger since Moonraker, in 1979.' },
          { t: 'Taittinger in the first novel, Bollinger in the films', why: 'Yes! Fleming chose Taittinger in 1953; on screen it has been Bollinger since 1973, and in every film since 1979.' } ] },
        fr: { q: 'Le champagne de James Bond : quelle réponse est juste ?', answer: 2, options: [
          { t: 'Du Bollinger dans les romans et dans tous les films', why: 'Pas tout à fait : dans Casino Royale, le premier roman de Fleming, Bond commande du Taittinger.' },
          { t: 'Du Taittinger dans tous les films depuis 1979', why: 'Non : le Taittinger, c’est le roman. Les films servent du Bollinger depuis Moonraker, en 1979.' },
          { t: 'Du Taittinger dans le premier roman, du Bollinger dans les films', why: 'Oui ! Fleming a choisi le Taittinger en 1953 ; à l’écran, c’est du Bollinger depuis 1973, et dans chaque film depuis 1979.' } ] } },
      { type: 'read', diagram: true, paint: 'history/fm_bookfilm_paint.jpg',
        en: { h: 'From the book to the film', t: 'Remember Tilar Mazzeo’s biography, <b>The Widow Clicquot</b>, from the books chapter? In <b>2023</b> it became a film, <b>Widow Clicquot</b>, directed by Thomas Napper, with Haley Bennett as Barbe-Nicole. It tells of her marriage, her husband’s death and her fight to keep the house. It was shot mostly around <b>Chablis</b>, in Burgundy, with a few scenes in <b>Reims</b>, so not every vineyard you see is in Champagne. Watch it before the trip, and see how much history you can now spot.' },
        fr: { h: 'Du livre au film', t: 'Vous vous souvenez de la biographie de Tilar Mazzeo, <b>The Widow Clicquot</b>, du chapitre des livres ? En <b>2023</b>, elle est devenue un film, <b>Veuve Clicquot</b>, réalisé par Thomas Napper, avec Haley Bennett dans le rôle de Barbe-Nicole. Il raconte son mariage, la mort de son mari et son combat pour garder la maison. Il a surtout été tourné autour de <b>Chablis</b>, en Bourgogne, avec quelques scènes à <b>Reims</b> : toutes les vignes que vous voyez ne sont donc pas en Champagne. Regardez-le avant le voyage, et voyez combien d’histoire vous savez maintenant y repérer.' } },
      { type: 'truth', truth: false,
        en: { claim: 'When a famous character drinks a famous champagne, the film-makers just picked their favourite.', why: 'Not always! Some are <b>paid deals</b>: Bollinger and the Bond producers have been partners since 1979, and the bottle on screen is part of the deal. Others are <b>story choices</b>: Casablanca’s champagne says « Paris before the war », and Gigi’s says « the Belle Époque ». So when you see a label on screen, ask: art, or advert?' },
        fr: { claim: 'Quand un personnage célèbre boit un champagne célèbre, les cinéastes ont simplement choisi leur préféré.', why: 'Pas toujours ! Certains sont des <b>accords payés</b> : Bollinger et les producteurs de James Bond sont partenaires depuis 1979, et la bouteille à l’écran fait partie de l’accord. D’autres sont des <b>choix de récit</b> : le champagne de Casablanca dit « Paris avant la guerre », celui de Gigi dit « la Belle Époque ». Alors, quand vous voyez une étiquette à l’écran, demandez-vous : art, ou publicité ?' } },
      { type: 'read', diagram: true, paint: 'history/fm_avenue_paint.jpg',
        en: { h: 'Filmed in Champagne today', t: 'Champagne itself is now a film set. The French comedy <b>Champagne !</b> (2022), by Nicolas Vanier, was shot in <b>Reims</b>, <b>Épernay</b>, <b>Aÿ</b> and the hills around them. Netflix’s romance <b>Champagne Problems</b> (2025) gave its invented « Château Cassell » the face of a real house on the <b>Avenue de Champagne</b> in Épernay. And on French television, the murder mystery <b>Meurtres en Champagne</b> filmed in Épernay’s wine museum. On the trip, you may walk past a few of these spots.' },
        fr: { h: 'Tourné en Champagne aujourd’hui', t: 'La Champagne elle-même est devenue un décor de cinéma. La comédie française <b>Champagne !</b> (2022), de Nicolas Vanier, a été tournée à <b>Reims</b>, à <b>Épernay</b>, à <b>Aÿ</b> et sur les coteaux alentour. Pour sa romance <b>Champagne Problems</b> (2025), Netflix a prêté à son « château Cassell » imaginaire la façade d’une vraie maison de l’<b>avenue de Champagne</b>, à Épernay. Et à la télévision française, le polar <b>Meurtres en Champagne</b> a tourné dans le musée du vin d’Épernay. Pendant le voyage, vous passerez peut-être devant certains de ces lieux.' } },
      { type: 'quiz',
        en: { q: 'Why do film-makers put champagne on screen?', answer: 0, options: [
          { t: 'One glass says celebration, romance or luxury, without a word', why: 'Yes! A popping cork tells the audience that something is being celebrated, two glasses that this is romance, a bottle on ice that these people are rich: Casablanca, Gigi and Bond all use it that way.' },
          { t: 'Only because the champagne houses pay for it', why: 'Sometimes, as with Bond and Bollinger, but Casablanca and Gigi used champagne because the story needed it.' },
          { t: 'Because bubbles are easy to film', why: 'No: Hitchcock had to build a giant glass with a lens to film through one! It is about what champagne means, not how it looks.' } ] },
        fr: { q: 'Pourquoi les cinéastes mettent-ils du champagne à l’écran ?', answer: 0, options: [
          { t: 'Un verre dit la fête, l’amour ou le luxe, sans un mot', why: 'Oui ! Un bouchon qui saute dit au public qu’on fête quelque chose, deux coupes qu’il s’agit d’amour, une bouteille dans un seau que ces gens sont riches : Casablanca, Gigi et James Bond s’en servent tous ainsi.' },
          { t: 'Seulement parce que les maisons de champagne paient', why: 'Parfois, comme Bollinger avec James Bond, mais Casablanca et Gigi ont mis du champagne parce que l’histoire en avait besoin.' },
          { t: 'Parce que les bulles sont faciles à filmer', why: 'Non : Hitchcock a dû faire construire un verre géant avec une lentille pour filmer à travers ! C’est une question de sens, pas d’image.' } ] } },
      // v1.112 (the user, 9 Dec): Live and Let Die, Meurtres en Champagne and Champagne ! start in place; the ratings show
      // left of the stack once solved
      { type: 'order', w: 520, font: 32, fixed: [1, 4, 7], holes: true, agesLeft: true, agesHead: { en: 'IMDb', fr: 'IMDb' },
        layers: [
          { h: 1.5, fill: 'gold', age: { en: '8.5', fr: '8,5' }, en: { short: 'Casablanca' }, fr: { short: 'Casablanca' } },
          { h: 1.5, fill: 'apricot', age: { en: '6.7', fr: '6,7' }, en: { short: 'Live and Let Die' }, fr: { short: 'Vivre et laisser mourir' } },
          { h: 1.5, fill: 'rose', age: { en: '6.6', fr: '6,6' }, en: { short: 'Gigi' }, fr: { short: 'Gigi' } },
          { h: 1.5, fill: 'sage', tie: 63, age: { en: '6.3', fr: '6,3' }, en: { short: 'Widow Clicquot' }, fr: { short: 'Veuve Clicquot' } },
          { h: 1.5, fill: 'paper', tie: 63, age: { en: '6.3', fr: '6,3' }, en: { short: 'Meurtres en Champagne' }, fr: { short: 'Meurtres en Champagne' } },
          { h: 1.5, fill: 'sand', age: { en: '6.0', fr: '6,0' }, en: { short: 'Champagne Problems' }, fr: { short: 'Champagne Problems' } },
          { h: 1.5, fill: 'chalk2', age: { en: '5.4', fr: '5,4' }, en: { short: 'Champagne (Hitchcock)' }, fr: { short: 'Champagne (Hitchcock)' } },
          { h: 1.5, fill: 'limestone', age: { en: '4.8', fr: '4,8' }, en: { short: 'Champagne !' }, fr: { short: 'Champagne !' } } ],
        en: { h: 'Rate the films', t: 'Eight films and shows from this chapter, by their viewers’ rating on <b>IMDb</b> (out of 10, December 2026). Three are already in place, with a gold edge. Guess where the other five go: each one you tap fills the lowest empty space, so start with the one you think viewers liked least. Two are tied, so they can go either way.',
          ok: 'Casablanca is still far ahead, at 8.5. Then two old favourites, Live and Let Die and Gigi, just ahead of Widow Clicquot. The TV mystery Meurtres en Champagne ties with it at 6.3, but from only 91 votes. Hitchcock’s own least favourite sits near the bottom, and the newest French comedy, Champagne !, comes last.',
          no: 'The lowest-rated goes at the bottom. The ones with a red edge are in the wrong place: tap one to lift it off.' },
        fr: { h: 'Notez les films', t: 'Huit films et séries de ce chapitre, selon la note des spectateurs sur <b>IMDb</b> (sur 10, décembre 2026). Trois sont déjà à leur place, bordés d’or. Devinez où vont les cinq autres : chacun que vous touchez remplit la place libre la plus basse, alors commencez par celui que les spectateurs ont le moins aimé, selon vous. Deux sont à égalité : l’ordre entre eux est libre.',
          ok: 'Casablanca reste loin devant, à 8,5. Puis deux classiques, Vivre et laisser mourir et Gigi, juste devant Veuve Clicquot. Le polar télévisé Meurtres en Champagne est à égalité avec lui, à 6,3, mais avec seulement 91 votes. Le film qu’Hitchcock aimait le moins est près du bas, et la comédie française la plus récente, Champagne !, arrive dernière.',
          no: 'Le moins bien noté va en bas. Ceux qui sont bordés de rouge ne sont pas à leur place : touchez-en un pour le retirer.' } },
    ],
  },
];

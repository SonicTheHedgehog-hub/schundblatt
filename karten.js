// Alle Begriffe und Sätze. Beides könnt ihr einfach ergänzen.
//
// BEGRIFFE: Geschlecht (m, f, n, p = Mehrzahl), dann der Begriff. Artikel immer als „ein“ oder „der“ schreiben, das Programm beugt selbst.
//   *  nach einem Eigenschaftswort: „m ein nass* Socken“ wird zu nasser, nassen
//   ~  Endung in „einen“ und „einem“: „m ein Nachbar~n“      +  Endung in der Mehrzahl hinter „mit“: „p kalt* Füße+n“
//   @  Name einer Person aus der Runde
// SÄTZE: {N} wer? (ein Mops)   {A} wen? (einen Mops)   {D} wem? (einem Mops)   {P} Name aus der Runde   [ist|sind] richtet sich nach der ersten Lücke
export const THEMEN = { a: 'Alltag und Zuhause', t: 'Tiere', e: 'Essen und Trinken', k: 'Körper und Peinliches', g: 'Arbeit und Geld', p: 'Party', l: 'Liebe und Erotik', w: 'Völliger Unsinn', n: 'Leute aus der Runde' };
export const RESSORT = { T: 'Titelseite', R: 'Ratgeber', K: 'Kleinanzeigen', H: 'Horoskop', G: 'Klatsch', S: 'Sport', W: 'Wissenschaft', B: 'Leserbriefe', E: 'Genuss', L: 'Lokales', X: 'Liebe und Triebe', Z: 'Werbung' };
const B = {
  '1a': `m ein nass* Socken / m ein quietschend* Gartenstuhl / f ein kaputt* Kaffeemaschine / m ein Staubsauger mit Minderwertigkeitskomplex / f ein Schublade voller Kabel / m ein Schlüssel, der zu nichts passt / n ein Spannbettlaken / f ein Topfpflanze namens Günther / m ein Regenschirm ohne Stoff / p drei übrig* Schrauben / n ein Klappbett mit Eigenleben / f ein selbst gestrickt* Unterhose / m Opas alt* Bademantel / f die Fernbedienung vom Nachbarn / m ein Toaster mit Gefühlen / n ein leer* Marmeladenglas / m ein Gartenzwerg in Uniform / f ein Wärmflasche in Form eines Koalas / p neunzehn Kissen / m ein Duschvorhang mit Bergmotiv / f ein Luftmatratze mit Loch / n ein halb fertig* Puzzle / m ein tropfend* Wasserhahn / f ein Anleitung auf Finnisch / m ein Rasenmäher zum Draufsetzen / f die gut* Schere / m ein Kleiderschrank mit Echo / f ein Matschhose in Größe 58 / m ein Türstopper mit Abitur / p sieben einzeln* Socken / f ein Klingel, die nur flüstert / n ein Sofa mit Verspätung / m ein Akkuschrauber ohne Akku`,
  '1t': `m ein beleidigt* Mops / f ein Ziege mit Führerschein / m ein Hamster im Ruhestand / m ein Goldfisch mit Meinung / f ein Kuh auf dem Balkon / m ein übermotiviert* Dackel / p dreizehn Enten / n ein Alpaka mit Dauerwelle / m ein Tintenfisch in Gummistiefeln / f ein Katze, die alles gesehen hat / n ein sprechend* Meerschweinchen / m ein Pinguin mit Aktentasche / f ein Möwe mit Pommes / m ein sehr klein* Esel / p gewerkschaftlich organisiert* Ameisen / f ein verwirrt* Taube / n ein Faultier unter Zeitdruck / m ein Waschbär~en in der Besteckschublade / f ein Schnecke auf der Überholspur / m ein Papagei, der petzt / n ein Huhn mit Sonnenbrille / m ein Biber mit Bauplan / m ein Hahn mit Schlafstörung / f ein Giraffe im Kleinwagen / n ein Pony auf Rolltreppen / m ein Regenwurm mit Ambitionen / f ein Biene mit Burnout / m ein Karpfen in der Badewanne`,
  '1e': `m ein lauwarm* Kartoffelsalat / f ein Bockwurst in Unterzahl / m ein Eimer Mayonnaise / n ein Käsebrot mit Geschichte / f die letzt* Scheibe Salami / p zwölf hart gekocht* Eier+n / m ein Teller Rosenkohl / f ein Torte in Form von Bielefeld / m ein vegan* Leberkäse / n ein Fischbrötchen von gestern / f ein Dose Ravioli / m ein Löffel Nudelwasser / p kalt* Pommes / f ein Gurke mit Ausstrahlung / m ein Joghurt aus dem letzten Jahr / n ein Kilo Zwiebeln / f ein Familienpackung Fischstäbchen / m ein Schokoweihnachtsmann im Juli / f ein Suppe ohne Eigenschaften / n ein Fondue für eine Person / m ein Käseigel / f ein Brezel zum Umhängen / m ein Berg Grünkohl / f ein Tüte Luft mit drei Chips / n ein Glas Gurkenwasser / m ein Pudding mit Haut / f ein Lasagne vom Vorvorgestern / p sechs trocken* Brötchen / m ein Toast Hawaii ohne Hawaii`,
  '1g': `f ein Excel-Tabelle mit 40 Farben / f ein Besprechung über Besprechungen / m ein Drucker mit Papierstau / n ein Formular in dreifacher Ausfertigung / m ein Kugelschreiber vom Zahnarzt / f ein Steuererklärung in Reimform / m ein Chef auf Rollschuhen / p 4000 ungelesen* E-Mails / m ein Gutschein von 2009 / f ein Kaffeekasse mit 80 Cent / m ein Praktikant~en im Mantel / n ein Seminar über Seminare / f ein Kündigung in Schnörkelschrift / m ein Lottoschein ohne Treffer / f ein Warteschleife mit Panflöte / m ein sehr wichtig* Ordner / f ein Stempelkarte für Stempel / m ein Aktenvernichter mit Gewissen / f ein Mittagspause von vier Stunden / m ein Azubi mit Taktstock / n ein Whiteboard voller Pfeile / f ein Präsentation mit 300 Folien`,
  '1w': `f ein Panflöte / m ein Laubbläser / n ein Raumschiff aus Alufolie / m ein Zauberer ohne Kaninchen / f ein Blaskapelle im Treppenhaus / m ein mittelmäßig* Superheld~en / n ein Ufo mit Parkschein / f die Stadt Bielefeld / m ein Gerichtsvollzieher auf Stelzen / f ein Zeitmaschine mit Wackelkontakt / p unsichtbar* Handschuhe+n / m ein Vulkan im Hobbykeller / n ein Akkordeon ohne Knöpfe / f ein Geheimtür zum Supermarkt / m ein Astronaut~en mit Höhenangst / f ein Hüpfburg für Erwachsene / m ein Dudelsack / n das Ende der Welt / f ein Rakete aus Klopapierrollen / m ein Geist mit Knieproblemen / n ein Denkmal aus Butter / m ein Wikinger im Finanzamt / m ein Kreisverkehr im Wohnzimmer / f ein Statue von Tante Gerda / m ein Seemann ohne See / n ein Loch im Loch / f ein Kutsche mit Tempomat / m ein Wetterhahn mit Meinung / n ein Alphorn im Handgepäck / m ein Detektiv, der alles verrät`,
  '1k': `m ein eingewachsen* Zehennagel / p kalt* Füße+n / f ein Frisur aus den Achtzigern / m ein Schluckauf seit Dienstag / n ein nervös* Augenzucken / f ein laufend* Nase / m ein Muskelkater im Gesicht / p Omas dritt* Zähne+n / m ein Schnurrbart aus dem Internet / n ein Niesen in Orkanstärke / m ein Sonnenbrand in T-Shirt-Form / m ein Bauchnabel voller Fusseln / p zwei link* Hände+n / m ein Niesanfall im Theater / f ein Glatze mit Seitenscheitel / m ein Gang wie ein Pinguin / p Augenbrauen wie zwei Raupen`,
  '1n': `x @ im Bademantel / x @ auf einem Einrad / x @ mit Blockflöte / x @ in einem Froschkostüm / n das Zeugnis von @ / x @ beim Ausparken`,
  '2a': `f die Unterwäsche der Nachbarn / m ein Nachbar~n im Tanga / n ein Bett, das petzt / m ein Klodeckel mit Heizung / f ein verdächtig* Matratze / p getragen* Tennissocken / m ein Bademantel ohne Gürtel / f ein Klobürste mit Autogramm / m ein Schlüpfer in Übergröße / n ein Badezimmer ohne Schloss / f ein durchgesessen* Couch / m ein Wäschekorb voller Geheimnisse / f die Schwiegermutter im Gästezimmer / m der Schwiegervater im Whirlpool / n ein fremd* Haar in der Suppe / f ein sehr dünn* Schlafzimmerwand / m ein Vorhang, der nicht ganz schließt / n ein Tagebuch ohne Schloss`,
  '2e': `f ein Zwiebelmettwurst in Herzform / m ein Döner mit alles / p drei Teller Bohneneintopf / f ein Knoblauchfahne / m ein Mettigel in Lebensgröße / n ein Ei aus der Hosentasche / f ein angelutscht* Salzstange / m ein Schluck aus der Blumenvase / f ein überreif* Banane / m ein Käse, der schon läuft / n ein Schnitzel im Handschuhfach / f ein Bratwurst mit Lebenserfahrung / p kalt* Ravioli aus der Dose / m ein Spargel mit Selbstbewusstsein`,
  '2k': `m ein Pups im Fahrstuhl / m ein offen* Hosenstall / f ein Arschbombe / p haarig* Zehen / m ein Bierbauch / f ein fleischfarben* Radlerhose / n ein Toupet im Gegenwind / m ein nackt* Oberkörper im Baumarkt / f ein Bikinizone aus dem Mittelalter / m ein feucht* Händedruck / m ein Rülpser in Konzertlautstärke / f ein Sauna voller Kollegen / p Schweißränder+n in Herzform / m ein Hintern wie ein Uhrwerk / f ein Blähung mit Nachhall / n ein Rückenhaar-Toupet / m ein Furz, der ein Fehler war / f ein Körperstelle ohne Zuständigkeit / n ein Doppelkinn mit eigenem Instagram-Profil / n ein Tattoo mit Rechtschreibfehler`,
  '2p': `m ein Filmriss / f ein Karaokemaschine / m ein Kater mit Ansage / f ein Polonaise durchs Finanzamt / m ein Eierlikör vom Vorjahr / p elf Kurze auf nüchternen Magen / m ein DJ namens Bernd / f ein Bowle mit Bodensatz / m ein Kasten Bier / n ein Verkehrshütchen im Bett / f ein Theke ohne Ende / m ein Türsteher mit Lavendelduft / f ein Schnapsidee / m ein Junggesellenabschied in Castrop-Rauxel / n ein Trinkspiel, das keiner versteht / f ein Afterhour beim Bäcker / m ein Barhocker mit Vergangenheit / f ein Runde Tequila um elf Uhr morgens`,
  '2g': `m ein Chef in Leggings / f die Betriebsweihnachtsfeier / m ein Kopierer mit Beweisfotos / f ein Affäre mit dem Snackautomaten / n ein Mitarbeitergespräch in der Sauna / m ein Beamt* mit Tempo / f ein Krankmeldung vom Strand / p zwei Stunden Klo auf Firmenkosten / m ein Verkäufer ohne Hose / f ein Dienstreise ins Ungewisse / n ein Großraumbüro voller Knoblauch / m ein Bankberater mit Augenringen`,
  '2l': `m ein Liebesbrief an den Falschen / n ein Date mit Taschenrechner / m ein Korb vor Publikum / f die Ex auf der Gästeliste / m der Ex im Partnerlook / n ein Herz aus Hackfleisch / m ein Kuss mit Zwiebelgeschmack / f ein Hochzeit mit Selbstbedienung / m ein Heiratsantrag per Fax / n ein Candle-Light-Dinner in der Frittenbude / f ein Anmache aus dem Jahr 1974 / m ein Luftkuss mit Nebenwirkungen / n ein Dating-Profil mit Karpfen / f ein Knutscherei im Heizungskeller / m ein Playboy aus Paderborn / n ein Liebesnest im Kombi`,
  '2w': `m ein nackt* Kegelverein / f ein Orgel, die nur Schlager kann / m ein Hypnotiseur mit Schluckauf / n ein Trampolin im Schlafzimmer / f ein Wahrsagerin mit Wackelkamera / m ein Rentner beim Speed-Dating / p zwölf Kilo Konfetti / m ein Trommelkurs um Mitternacht / f ein Nudistengruppe auf Kaffeefahrt / m ein aufblasbar* Bürgermeister / n ein Ganzkörperkostüm aus Frottee / f ein Reisegruppe aus Wanne-Eickel / m ein Schlagersänger im Dachstuhl / n ein sehr persönlich* Gulasch`,
  '2n': `x @ ohne Hose / x @ nach drei Gläsern Wein / m der Suchverlauf von @ / f die Playlist von @ / x @ in der Sauna / x @ im Partnerlook mit dem Chef / p die Ausreden von @`,
  '3l': `m ein Quickie im Baumarkt / p Handschellen aus Plüsch / m ein Vibrator mit Bluetooth / f ein Stellung mit Warnhinweis / m ein Dreier mit Terminproblemen / n ein Vorspiel in drei Akten / m ein Orgasmus mit Ansage / f ein Peitsche aus dem Sonderangebot / n ein Rollenspiel als Heizungsableser / m ein Tanga aus Zuckerperlen / f ein Nacht mit Nebenwirkungen / m ein Swingerclub mit Salatbar / n ein Kondom mit Käsegeschmack / f ein Dessous-Party im Vereinsheim / m ein Stripper mit Hexenschuss / p nackt* Tatsachen / f ein Massage mit Happy End / m ein Knutschfleck am Knie / n ein Sextoy mit Gebrauchsspuren / f ein Tube Gleitgel / m ein Softporno mit Untertiteln / n ein Bett mit TÜV-Plakette / f ein Erektion zur falschen Zeit / m ein Seitensprung ins Schwimmbecken / n ein erotisch* Knistern im Knie / m ein Liebhaber mit Stoppuhr / f ein Geliebt* mit Dauerkarte / n das erst* Mal seit 2014 / f ein Flaute im Schlafzimmer / m ein Reizwäsche-Katalog von 1986 / n ein Telefonat für 1,99 die Minute / m ein Lustschrei auf Schwäbisch / f ein Matratze mit Kilometerzähler / n ein Schäferstündchen im Gartenhaus`,
  '3k': `m ein nackt* Hintern / p zwei prall* Pobacken / f ein Morgenlatte / m ein Hintern aus Marzipan / f ein Intimrasur mit dem Brotmesser / m ein Schniedel im Winterschlaf / p nackt* Kniekehlen / n ein Piercing an ungeahnter Stelle / f ein Unterhose zum Aufessen / m ein Penis aus Pappmaschee / n ein Arschgeweih / f ein Ganzkörpermassage mit Leberwurst / m ein String mit Überlänge / n ein nackt* Selfie im Treppenhaus / p rasiert* Beine+n bis zum Bauchnabel / f ein Badehose aus dem letzten Jahrhundert / m ein Hodensack im Reißverschluss / n ein Brusthaar in Herzform / f ein Beule in der Badehose / m ein Schritt, der spannt`,
  '3p': `m ein Lapdance vom Steuerberater / f ein Runde Strip-Poker / m ein Bodyshot aus dem Bauchnabel / f ein Sexparty mit Garderobenmarke / m ein betrunken* Anruf um halb vier / m ein Kater im fremden Bett / f ein Nacktpolonaise / m ein Dirty Talk mit Lallen / n ein Flaschendrehen im Vereinsheim / f ein Stange im Partykeller / m ein Junggeselle~n in Sahne / n ein Wet-T-Shirt-Wettbewerb der Feuerwehr`,
  '3e': `f ein Gurke mit eindeutiger Absicht / p zwei Melonen im Netz / f die Sprühsahne im Nachttisch / m ein Spargel in Handarbeit / n ein Würstchen im Schlafrock / f ein sehr erotisch* Zucchini / m ein Schokobrunnen im Schlafzimmer / f ein Pflaume mit Schuss / p dick* Eier+n / m ein Bananen schälend* Verehrer`,
  '3w': `m ein FKK-Zeltplatz im Regen / f ein Domina mit Pollenallergie / m ein Pornodarsteller mit Lesebrille / n ein Erotikkino mit Kaffee und Kuchen / f ein aufblasbar* Freundin / m ein aufblasbar* Freund / n ein Liebesspielzeug mit Notstromaggregat / f ein Erotikmesse in der Mehrzweckhalle / m ein nackt* Heizungsmonteur / f ein nackt* Zumba-Gruppe / m ein Yogakurs mit unklaren Absichten / n ein Tantra-Seminar bei der Volkshochschule`,
  '3n': `x @ in Strapsen / x @ mit Handschellen und ohne Plan / f die Nachttischschublade von @ / m ein Lapdance von @ / x @ nackt im Schnee / n das Stöhnen von @`
};
const S = {
  1: `T Sensation im Rathaus: Bürgermeister heiratet {A}!
T Millionär vererbt alles an {A}
T Ganz Deutschland spricht über {A}
T Feuerwehr rettet {A} aus Freibad
T Dorf im Ausnahmezustand wegen eines einzigen Fotos von {D}
T Museum zahlt fünf Millionen für {A}
T Eilmeldung: {N} [legt|legen] den gesamten Bahnverkehr lahm
T Kanzleramt bestätigt: Das neue Wappentier [ist|sind] {N}
T Mann verwechselt Ehefrau mit {D}
T Rentner baut sich im Garten {A}
T Urlauberin findet im Koffer {A} statt Badehose
T Nach 40 Ehejahren: Er verlässt sie für {A}
T Autobahn gesperrt: Lkw verliert {A}
T {N} [wird|werden] neues Pflichtfach an Volkshochschulen
R Gegen Schlaflosigkeit [hilft|helfen] nur {N}
R So entfernen Sie {A} ganz ohne Hausmittel
R Der Arzt rät: Täglich {A}, am besten vor dem Frühstück
R Endlich Ordnung! Was Sie sofort wegwerfen sollten: {A}
R Einsam? Reden Sie doch mal mit {D}
R Beim Vorstellungsgespräch niemals {A} erwähnen
R Rückenschmerzen? Legen Sie sich einfach auf {A}
R Drei Dinge gehören in jeden Notfallkoffer: Pflaster, Taschenlampe und {N}
R Warum erfolgreiche Menschen morgens zuerst an {A} denken
K Tausche Schwiegereltern gegen {A}
K Verkaufe {A}, nur einmal benutzt, Nichtraucherhaushalt
K Suche dringend {A}, zahle in Naturalien, bevorzugt Kartoffeln
K Vermiete Wohnung mit Balkon, Keller und {D}
K Zu verschenken an Selbstabholer: {N}
K Verloren zwischen Supermarkt und Kirmes: {N}. Hoher Finderlohn!
K Wer hat meinen Wagen gerammt und als Entschuldigung {A} hinterlassen?
H Widder: Heute [begegnet|begegnen] Ihnen {N}. Nicht wegrennen
H Stier: Finanziell setzen Sie voll auf {A}. Mutig
H Zwillinge: Ihr Glücksbringer heute [ist|sind] {N}
H Krebs: Die Sterne warnen eindringlich vor {D}
H Löwe: Sie strahlen heute wie {N}
H Jungfrau: Venus schickt Ihnen {A}. Umtausch ausgeschlossen
H Waage: Trennen Sie sich endlich von {D}
H Skorpion: Ein Fremder schenkt Ihnen {A}. Fragen Sie nicht, warum
H Steinbock: Ihr Chef vergleicht Sie heute mit {D}
H Fische: Mit {D} im Gepäck gelingt Ihnen alles
G {P} zeigt stolz {A}
G Exklusiv: Ohne {A} geht {P} nicht mehr aus dem Haus
G {P} verrät: „Mein größtes Vorbild [ist|sind] {N}“
G Nachbarn packen aus: Bei {P} im Keller [wohnt|wohnen] {N}
G {P} bricht Schweigen über {A}
G Royals entsetzt: Prinz erscheint mit {D} zum Staatsbankett
G Zu Weihnachten wünscht sich {P} nur {A}
G Im Lebenslauf von {P} steht wirklich: „Erfahrung mit {D}“
S Neue olympische Disziplin: Weitwurf mit {D}
S Trainer entlassen, Nachfolger [wird|werden] {N}
S Torwart hält alles, nur nicht {A}
S Doping-Skandal: Spuren von {D} im Müsli gefunden
S Marathon in Rekordzeit: Läufer verfolgt von {D}
S Statt Pokal bekommt der Sieger {A}
S Schiedsrichter zeigt erstmals {A} statt Roter Karte
W Forscher beweisen: Das Universum besteht zu 80 Prozent aus {D}
W Studie: Wer täglich {A} sieht, lebt länger
W Archäologen finden in Pyramide {A}
W Erste Marsmission nimmt nur das Nötigste mit: Sauerstoff und {A}
W Bewiesen: Die Dinosaurier starben an {D}
W Neues Element im Periodensystem entdeckt: {N}
B „Früher war alles besser, da gab es noch {A}!“ (H. Krause, 81)
B „Ich habe 30 Jahre eingezahlt und bekomme jetzt {A}?“
B „Seit der Zeitumstellung [steht|stehen] bei uns {N} im Flur.“
E Sternekoch schwört auf {A} in der Suppe
E Das perfekte Sonntagsessen: Klöße, Rotkohl und {N}
E Pizza-Trend aus Neapel: belegt mit {D}
E Getestet: Dieser Wein passt am besten zu {D}
L Stadtrat beschließt Denkmal für {A}
L Schützenfest eskaliert: {N} [wird|werden] Schützenkönig
L Gemeinde streitet seit 1987 um {A}
L Bäckerei verklagt Kundin wegen Vergleich mit {D}
L Neuer Kreisverkehr eröffnet, in der Mitte: {N}
Z Jetzt neu! {N} für unterwegs
Z Nur heute: Beim Kauf von zwei Matratzen gibt es {A} gratis
Z Waschmittel im Test: Entfernt sogar {A}
Z Reisen Sie mit {D} ans Mittelmeer, ab 199 Euro
T Mann tauscht {A} gegen {A} und bereut es sofort
G Bei {P} zu Hause: Links im Regal: {N}. Rechts im Regal: {N}
R Gute Laune in zwei Schritten: erst {A} umarmen, dann {A} anschreien
W Labor kreuzt {A} mit {D}. Nobelpreis so gut wie sicher
K Suche {A}, biete {A}. Nur ernst gemeinte Zuschriften
E Rezept der Woche: Man nehme {A} und fülle alles mit {D}
L Seniorin tröstet {A} mit {D}
S Finale verschoben: Zuschauer werfen {A} und {A} aufs Spielfeld`,
  2: `T Hausmeister erwischt Kollegen im Heizungskeller mit {D}
T Oma (79) schwärmt: „Nichts geht über {A}“
T Bürgermeister vergisst Mikrofon und lobt laut {A}
T Hochzeit geplatzt: Bräutigam hatte {A} in der Hosentasche
T Notaufnahme überfüllt: Immer mehr Deutsche unterschätzen {A}
T Peinlich! Minister hält Rede und auf der Leinwand [erscheint|erscheinen] {N}
T Kreuzfahrt abgebrochen: {N} [blockiert|blockieren] das Buffet
T Scheidungsgrund Nummer eins laut Umfrage: {N}
T Ehemann beichtet nach 30 Jahren seine Schwäche für {A}
T Kegelclub verirrt sich und überlebt dank {D}
R Wenn der Partner schnarcht, [hilft|helfen] {N} unter dem Kopfkissen
R Peinliche Stille beim ersten Date? Einfach über {A} reden
R So überlebt Ihre Ehe {A}
R Was Männer wirklich wollen: Ruhe und {A}
R Was Frauen wirklich wollen: Ruhe und {A}
R Hilfe, mein Chef riecht nach {D}
R Betrunken einkaufen: Diese Leserin besitzt jetzt {A}
R Nie wieder Streit: Paartherapeutin empfiehlt {A}
R Wie Sie auf jeder Party auffallen: Kommen Sie als {N}
R Kater am Morgen? Der Trick mit {D}
K Verkaufe {A} wegen Trennung. Ex ist im Preis inbegriffen
K Er, 54, sportlich im Sitzen, sucht Sie mit {D}
K Sie, 49, Humor wie ein Lkw-Fahrer, sucht Ihn ohne {A}
K Tausche Fitnessgerät, unbenutzt, gegen {A}
K Biete Massage, nehme als Bezahlung auch {A}
K Dringend! Muss vor Heimkehr meiner Frau {A} loswerden
H Widder: Heute Nacht träumen Sie von {D}. Schon wieder
H Stier: Finger weg von {D}, zumindest in der Öffentlichkeit
H Zwillinge: Ihr Liebesleben gleicht heute {D}
H Löwe: Beim Ausziehen [kommt|kommen] {N} zum Vorschein
H Waage: Heute [durchschaut|durchschauen] Sie {N}
H Schütze: Ihre Mutter erfährt heute von {D}
H Wassermann: Alkohol, Leichtsinn und {N}. Es wird ein guter Tag
G {P} im Interview: „Ich schlafe seit Jahren neben {D}“
G Paparazzi erwischen {A} am Pool von {P}
G {P} gesteht: „Betrunken bestelle ich immer {A}“
G Darum riecht das Auto von {P} nach {D}
G Skandalfoto: {P} knutscht mit {D}
G Auf der Tanzfläche verwandelt sich {P} in {A}
G Peinliche Beichte von {P}: „Beim Zahnarzt musste ich an {A} denken“
G Die Ex von {P} packt aus: „Am schlimmsten [war|waren] {N}“
G Neues Tattoo! {P} trägt jetzt {A} auf dem Rücken
G Testament geändert: {P} hinterlässt der Welt nur {A}
S Flitzer stürmt Stadion, bekleidet nur mit {D}
S Skandal in der Umkleide: Kapitän duscht mit {D}
S Kegelverein Ost gewinnt dank {D} auf Bahn 3
S Ringer gibt auf: „Ich konnte {A} spüren“
W Studie: Jeder dritte Deutsche denkt beim Küssen an {A}
W Forscher ratlos: Woher [kommt|kommen] plötzlich {N} in der Waschmaschine?
W Neue Umfrage: 62 Prozent würden für {A} ihren Partner eintauschen
W Mediziner staunen: Patient lebt seit Jahren mit {D} im Ohr
B „Unmöglich! Meine Nachbarin sonnt sich täglich mit {D}.“
B „Mein Mann nennt mich neuerdings {A}. Ist das ein Kompliment?“
B „Wir saßen friedlich beim Kaffee, da [platzte|platzten] {N} herein.“
E Oma verrät ihr Geheimnis: In die Bowle [kommt|kommen] {N}
E Aphrodisiakum entdeckt: Es [ist|sind] {N}
E Restaurantkritik: „Der Kellner servierte uns {A}. Wir gingen nicht.“
L FKK-Strand geräumt: Badegäste erschrecken vor {D}
L Polterabend endet mit {D} im Vorgarten
L Fahrschüler fällt durch: {N} auf der Rückbank
L Freiwillige Feuerwehr sammelt Spenden für {A}
L Volkshochschule bietet neuen Kurs an: „Töpfern mit {D}“
Z Neu im Sortiment: {N}, jetzt auch in Familiengröße
Z Schenken Sie zum Muttertag doch mal {A}
Z Unser Hotel bietet Meerblick, Minibar und {A} auf jedem Zimmer
T Nach Streit um {A}: Paar trennt sich und teilt sich jetzt {A}
G So lief der Abend bei {P}: erst {N}, dann {N}
R Zu viel getrunken? Verstecken Sie {A} und entschuldigen Sie sich bei {D}
K Suche Mitbewohner. Vorhanden: {N}. Unerwünscht: {N}
W Experiment gescheitert: {N} [verträgt|vertragen] sich nicht mit {D}
E Partysnack des Jahres: {N} im Mantel aus {D}
S Boxkampf des Jahrhunderts: {N} gegen {A}
L Karneval: Umzugswagen zeigt {A} im Clinch mit {D}`,
  3: `X Paar verrät: Unser Sexleben wurde erst durch {A} richtig gut
X Frust im Bett? Therapeutin schwört auf {A}
X Stiftung Bettentest warnt vor {D} auf dem Nachttisch
X Umfrage: Beim Sex denken 40 Prozent heimlich an {A}
X Das heimliche Codewort der Deutschen im Bett: „{N}“
X So stöhnt Deutschland: Ganz vorne [liegt|liegen] {N}
X Dr. Lust antwortet: „Ja, {A} darf man auch gebraucht zurückgeben“
X Ehe gerettet: Sie überrascht ihn nackt mit {D}
X Trend im Schlafzimmer: Liebe machen auf {D}
X Nach dem Sex greifen Männer am liebsten zu {D}
X Nach dem Sex wollen Frauen vor allem {A}
X Neue Stellung entdeckt! Name: „{N}“
X Erotikroman des Jahres: „Gefesselt an {A}“
X Tantra-Lehrer verrät: Der G-Punkt fühlt sich an wie {N}
X Blind Date eskaliert: Unter dem Mantel trug er nur {A}
X Der Höhepunkt des Abends [war|waren] ganz klar {N}
X Sexflaute besiegt: Paar tauscht Fernseher gegen {A}
X Leser fragen: „Darf ich beim Vorspiel an {A} denken?“
T Porno-Dreh im Vereinsheim gestoppt: {N} [stand|standen] im Bild
T Sexshop ausverkauft: Alle wollen {A}
T Bürgermeister nackt im Dienstwagen, auf dem Beifahrersitz: {N}
T Nacktwanderer bleiben stecken: Rettung nur dank {D}
T Swingerclub führt Hausordnung ein: Verboten [ist|sind] ab sofort {N}
T Ehefrau öffnet Nachttisch und findet {A}
T Nacktputzer packt aus: „Unter jedem Bett [liegt|liegen] {N}“
G {P} beim Strip-Poker: Am Ende [blieb|blieben] nur {N}
G Unter der Dusche singt {P} am liebsten über {A}
G {P} über Sex: „Ohne {A} fange ich gar nicht erst an“
G Schmuddelfund! In der Schublade von {P} [lag|lagen] {N}
G Das steht im Dating-Profil von {P}: „Vorlieben: Kerzenschein und {N}“
G Intime Beichte: {P} wurde mitten im Vorspiel unterbrochen von {D}
G {P} plant erotischen Kalender. Motiv im Mai: {N}
G Der Kosename von {P} im Bett: „{N}“
G Neuer Fetisch? {P} schwärmt öffentlich von {D}
K Er, 58, sucht unkomplizierte Sie für Nächte mit {D}
K Sie, 44, unartig, sucht starken Mann oder ersatzweise {A}
K Paar, aufgeschlossen, sucht Dritten. Vorhanden: Couch, Snacks und {N}
K Verkaufe {A}. Desinfiziert. Fragen Sie nicht
K Latexanzug abzugeben, innen noch {N}
H Widder: Heute im Bett: erst Hektik, dann {N}
H Stier: Beim Vorspiel [stört|stören] {N}
H Krebs: Venus steht im Haus der Lust, dort [wartet|warten] {N}
H Löwe: Sie glauben, Sie seien im Bett {N}. Fragen Sie besser nicht nach
H Jungfrau: Sie werden heute verführt von {D}
H Skorpion: Sex auf der Waschmaschine? Achten Sie auf {A}
H Schütze: Ihr Pfeil trifft heute {A}
H Fische: Es wird feucht. Schuld [ist|sind] {N}
R Handschellen klemmen? Versuchen Sie es mit {D}
R So sagen Sie Ihrem Partner, dass Sie auf {A} stehen
R Der Knigge fürs Schlafzimmer: Niemals ungefragt {A} auspacken
R Sexting für Anfänger: Schicken Sie ihr ein Foto von {D}
R Eltern zu Besuch? So verstecken Sie {A} in zehn Sekunden
R Zu früh fertig? Denken Sie an {A}
W Studie belegt: {N} [steigert|steigern] die Potenz um 300 Prozent
W Sexforscher warnen: Zu viel Reibung mit {D} macht Funken
W Umfrage: Jeder Zweite hatte schon einmal etwas mit {D}
B „Seit unser Nachbar {A} hat, schläft hier keiner mehr.“
B „Mein Mann wollte Latex, ich habe ihm {A} mitgebracht.“
Z Gönnen Sie Ihrem Po {A}
Z Jetzt im Erotikfachhandel: {N}, abwaschbar
Z Für die Frau von heute: {N}, diskret verpackt
Z Für den Mann ab 50: {N}, einfach aufschrauben
L Nackedei am Baggersee flüchtet vor {D}
L Whirlpool im Hotel gesperrt: Verstopfung durch {A}
L Tag der offenen Tür im Swingerclub: Kaffee, Kuchen und {N}
X Mein schönster Dreier: ich, {N} und {N}
X Erst {A} auspacken, dann {A} einölen: So geht Romantik
T Nacktfoto-Panne: Statt {D} verschickt Beamter {A}
G Heiße Nacht mit Folgen: {P} erwacht zwischen {D} und {D}
R Für mehr Spannung im Bett: Verbinden Sie {A} mit {D}`
};
// Beugung: [wer, wen, wem]
const EIN = { m: ['ein', 'einen', 'einem'], f: ['eine', 'eine', 'einer'], n: ['ein', 'ein', 'einem'] }, DER = { m: ['der', 'den', 'dem'], f: ['die', 'die', 'der'], n: ['das', 'das', 'dem'], p: ['die', 'die', 'den'] };
const ADJ = { ein: { m: ['er', 'en', 'en'], f: ['e', 'e', 'en'], n: ['es', 'es', 'en'] }, der: { m: ['e', 'en', 'en'], f: ['e', 'e', 'en'], n: ['e', 'e', 'en'], p: ['en', 'en', 'en'] }, 0: { m: ['er', 'en', 'em'], f: ['e', 'e', 'er'], n: ['es', 'es', 'em'], p: ['e', 'e', 'en'] } };
export function beuge(g, t) {
  if (g === 'x') return [t, t, t]; const m = t.match(/^(ein|der|die|das) /), a = !m ? 0 : m[1] === 'ein' ? 'ein' : 'der', rest = m ? t.slice(m[0].length) : t;
  return [0, 1, 2].map(k => (m ? (a === 'ein' ? EIN : DER)[g][k] + ' ' : '') + rest.replace(/\*/g, ADJ[a][g][k]).replace(/~(\p{L}+)/gu, k ? '$1' : '').replace(/\+(\p{L}+)/gu, k === 2 ? '$1' : ''));
}
export const kid = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export const BEGRIFFE = Object.entries(B).flatMap(([k, z]) => z.split(' / ').map(x => ({ s: +k[0], k: k[1], g: x[0], t: x.slice(2), f: beuge(x[0], x.slice(2)), id: kid(x) })));
export const SAETZE = Object.entries(S).flatMap(([s, z]) => z.split('\n').map(x => ({ s: +s, r: x[0], t: x.slice(2), id: kid(x), l: (x.match(/\{[NAD]\}/g) || []).length })));
// Setzt Begriffe in den Satz. Gefüllte Stellen stehen zwischen \u0001 und \u0002, leere als \u0003
export function setze(t, F) {
  let i = 0; const pl = F[0] && F[0].g === 'p';
  let o = t.replace(/\{([NAD])\}/g, (_, c) => { const f = F[i++]; return f ? '\u0001' + f.f['NAD'.indexOf(c)] + '\u0002' : '\u0003'; }).replace(/\[([^|\]]*)\|([^\]]*)\]/g, pl ? '$2' : '$1');
  return o.replace(/(^|[:!?] |„)\u0001(\p{Ll})/gu, (_, a, b) => a + '\u0001' + b.toUpperCase());
}

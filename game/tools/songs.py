"""Writes the ACE-Step song spec for Rideiculous (lyrics are ours). Usage: python3 songs.py OUT/songs.json, then ff-songs/gen.py on it."""
import json, sys
S = []
def song(id, title, lang, bpm, key, secs, caption, lyrics, takes=5):
    S.append(dict(id=id, campaign="Rideiculous", title=title, role="race", lyrics=lyrics.strip(), candidates=[dict(id=f"{id}-{k}", round=1, caption=caption, lang=lang, format="wav", bpm=bpm, keyscale=key, timesig=4, seconds=secs, seed=7100 + 100 * len(S) + k) for k in range(1, takes + 1)]))
song("menu", "No Cars Allowed", "en", 152, "D minor", 120, "English comic ska song, Balkan brass band, trumpets and tuba, upbeat offbeat guitar, stomping drums, cheeky male lead vocal, clear lead vocal, shouting gang choir in the chorus, hilarious party mood, bright polished mix, 152 bpm", """
[intro - brass]

[verse]
I came to the race with a licence and a car,
they laughed and they told me I would not get far.
A man in a bathtub went galloping past,
with soap in his eyes, and he's still going fast!

[chorus]
No cars! No cars! No cars allowed!
Get on your ostrich and wave to the crowd!
No brakes! No belts! No dignity!
Rideiculous! Rideiculous! You and me!

[verse]
The snail has a rocket, the goat has a plan,
the octopus carries a seafaring man.
There's oil on the corner and geese in the sky,
and somebody's grandmother just told me goodbye!

[chorus]
No cars! No cars! No cars allowed!
Get on your ostrich and wave to the crowd!
No brakes! No belts! No dignity!
Rideiculous! Rideiculous! You and me!

[outro - brass]
""")
song("island", "Η κατσίκα στο καρότσι", "el", 138, "D minor", 125, "Greek-language comic hasapiko party song, fast bouzouki, baglamas, accordion, clapping, upright bass and light drums, playful male lead vocal, clear lead vocal, cheering taverna choir answers, sunny island festival, funny and joyful, warm polished mix, 138 bpm", """
[intro - bouzouki]

[verse]
Μια κατσίκα στο καρότσι κατεβαίνει το νησί,
δίχως φρένα, δίχως δίπλωμα, με γυαλιά και με κρασί.
Της φωνάζει ο αστυνόμος «Κάνε δεξιά, κυρά»,
κι η κατσίκα απαντάει «Μεε!» και φεύγει σαν φωτιά.

[chorus]
Όπα, όπα, η κατσίκα, όπα, πάει με εκατό,
σπάει πιάτα, σπάει στάμνες, σπάει και το ραδιό.
Όπα, όπα, η κατσίκα, όπα, πρώτη θα βγει,
κι η γιαγιά με το χαλί της τρέχει πίσω απ' το πρωί.

[verse]
Ο κυρ Σταύρος στη μπανιέρα ξέχασε να ντυθεί,
με σαπούνι και με πάπια πάει βόλτα στη γιορτή.
Κι ένας κροκόδειλος πεινάει, θέλει μια τυρόπιτα,
του τη φέρνει ένα χταπόδι μ' οχτώ χέρια ανοιχτά.

[chorus]
Όπα, όπα, η κατσίκα, όπα, πάει με εκατό,
σπάει πιάτα, σπάει στάμνες, σπάει και το ραδιό.
Όπα, όπα, η κατσίκα, όπα, πρώτη θα βγει,
κι η γιαγιά με το χαλί της τρέχει πίσω απ' το πρωί.

[outro - bouzouki]
""", 8)
song("alps", "Die Kuh hat Vorfahrt", "de", 144, "F major", 120, "German-language comic Bavarian polka, accordion, tuba, clarinet, cowbells, slapping drums, jolly male lead vocal, clear lead vocal, yodeling female backing, beer tent choir singing along, silly and festive, bright polished mix, 144 bpm", """
[intro - accordion, cowbells]

[verse]
Ich fuhr hinab ins grüne Tal, die Straße, die war frei,
da stand die Kuh, die Liselotte, und frühstückte für drei.
Ich hupte laut, ich hupte leis, sie schaute nur so schwer,
sie sagte „Muh", das heißt bei uns: „Hier fährt heut keiner mehr!"

[chorus]
Die Kuh hat Vorfahrt, holladio!
Die Kuh hat Vorfahrt, das ist halt so!
Ob Schnecke, ob Kutsche, ob Krokodil,
die Kuh macht immer, was sie will!

[verse]
Der Bürgermeister kam herbei mit Stempel und Papier,
er sprach: „Das Parken auf der Straß ist hier verboten, Tier!"
Die Liselotte kaute nur und dachte sich dabei:
Das Formular schmeckt wunderbar, und fraß auch Nummer zwei.

[chorus]
Die Kuh hat Vorfahrt, holladio!
Die Kuh hat Vorfahrt, das ist halt so!
Ob Schnecke, ob Kutsche, ob Krokodil,
die Kuh macht immer, was sie will!

[outro - yodel]
""")
song("kitchen", "You Look Thin", "en", 160, "A minor", 120, "English comic swing tarantella, mandolin, clarinet, accordion, walking double bass, brushed drums, pots and pans percussion, bossy funny older woman lead vocal, clear lead vocal, male choir answering, frantic kitchen comedy, polished mix, 160 bpm", """
[intro - clarinet]

[verse]
I only came to say hello, I only had a minute,
she put a plate in front of me with half a mountain in it.
I said, I ate at home today. She clutched her heart and cried:
The neighbour's boy ate seven plates, and only nearly died!

[chorus]
Eat! Eat! You look thin!
Open the door and the food comes in!
Moussaka, pastitsio, one more pie,
nobody leaves here hungry, don't even try!

[verse]
I ran across the tablecloth, I hid behind the bread,
she found me with a wooden spoon and filled my plate instead.
I'm rolling down the kitchen floor, I cannot find the brake,
and somewhere in the distance I can hear her cutting cake!

[chorus]
Eat! Eat! You look thin!
Open the door and the food comes in!
Moussaka, pastitsio, one more pie,
nobody leaves here hungry, don't even try!

[outro]
""")
song("olympus", "Disco Zeus", "en", 124, "E minor", 130, "English comic seventies disco funk song, four on the floor live drums, slap bass, wah guitar, string section, electric bouzouki solo, deep dramatic male lead vocal, clear lead vocal, glamorous female backing choir, glitter ball, over the top and funny, polished mix, 124 bpm", """
[intro - strings, bass]

[verse]
Up on the mountain, a quarter past nine,
Dionysus is spilling the wine.
Hera is dancing, she's stealing the show,
then thunder rolls in with a golden afro!

[chorus]
Disco Zeus! He's on the loose!
Lightning in his platform shoes!
Disco Zeus! No excuse!
Shake your toga, shake it loose!

[verse]
Hermes delivered the pizza too late,
Atlas is juggling the world on a plate.
Poseidon is making the dance floor all wet,
Apollo's the DJ, the sun hasn't set!

[chorus]
Disco Zeus! He's on the loose!
Lightning in his platform shoes!
Disco Zeus! No excuse!
Shake your toga, shake it loose!

[bridge - electric bouzouki solo]

[chorus]
Disco Zeus! He's on the loose!
Lightning in his platform shoes!

[outro]
""")
song("results", "Eighth Place", "en", 84, "C major", 80, "English comic soul ballad, gospel piano, hammond organ, slow drums, tearful dramatic male lead vocal, clear lead vocal, big gospel choir, hilariously overemotional about losing a race, warm polished mix, 84 bpm", """
[verse]
I trained every morning, I polished my snail,
I told all my cousins I never could fail.
Then came a watermelon, straight to my face,
and that's how I ended in beautiful eighth place.

[chorus]
Eighth place! Glory, eighth place!
Somebody has to be last in the race!
Eighth place! Lift up your face!
There's nobody behind me, so look at the space!

[outro - choir]
""", 4)
json.dump({"songs": S}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)

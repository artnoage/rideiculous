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
song("canyon", "El burro de papel", "es", 150, "A major", 120, "Spanish-language comic mariachi ska song, blazing trumpets, violins, vihuela, guitarron, galloping drums, dramatic male lead vocal, clear lead vocal, laughing grito shouts, fiesta choir in the chorus, hilarious and fast, bright polished mix, 150 bpm", """
[intro - trumpets]

[verse]
Soy un burro de papel, me colgaron de un nopal,
con la panza de caramelos y sonrisa de cristal.
Viene un niño con un palo, viene un toro por detrás,
¡ay, mamita, yo me bajo, yo no quiero fiesta más!

[chorus]
¡Corre, burro, corre, corre, que te pegan otra vez!
¡Corre, burro, corre, corre, con las patas al revés!
Si te rompen la barriga, caramelos lloverán,
¡ay, ay, ay, burrito mío, cuántos golpes te darán!

[verse]
Un cocodrilo con sombrero me ha pedido un buen mezcal,
y una cabra en un carrito va cantando muy formal.
Un luchador enmascarado en un cactus se sentó,
y cantó tan alto y claro que hasta el toro le aplaudió.

[chorus]
¡Corre, burro, corre, corre, que te pegan otra vez!
¡Corre, burro, corre, corre, con las patas al revés!
Si te rompen la barriga, caramelos lloverán,
¡ay, ay, ay, burrito mío, cuántos golpes te darán!

[outro - trumpets]
""")
song("moon", "Moon Cheese Boogie", "en", 124, "E minor", 125, "English comic seventies space disco funk song, four on the floor live drums, slap bass, wah guitar, string section, squelchy analog synthesizer, theremin, deep smooth male lead vocal, clear lead vocal, glamorous female backing choir, over the top and funny, polished mix, 124 bpm", """
[intro - strings, bass]

[verse]
One small step for a goat on wheels,
one giant leap for dairy meals!
They told us the moon was a lump of grey stone,
I took one bite, and I'm not going home!

[chorus]
Moon cheese boogie! Get on down!
Slice of the party, best in town!
Moon cheese boogie! Shake that brie!
There's no gravity, so dance with me!

[verse]
The mice have a spaceship, the mice have a band,
they're running the finest fondue in the land.
The aliens landed at quarter past three,
they asked for our leader, we gave them some tea!

[chorus]
Moon cheese boogie! Get on down!
Slice of the party, best in town!
Moon cheese boogie! Shake that brie!
There's no gravity, so dance with me!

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
song("sushi", "わさび特急", "ja", 156, "B minor", 115, "Japanese-language comic festival pop song, shamisen, taiko drums, shinobue flute, funky bass, bright brass, energetic female lead vocal, clear lead vocal, shouting matsuri choir answers, silly sushi bar party, very fast and catchy, polished mix, 156 bpm", """
[intro - shamisen, taiko]

[verse]
まわる まわる おさらが まわる
えびの うえには ねこが のる
たいしょう ブレーキ どこですか
そんなの うちには ありません

[chorus]
わさび わさび わさび とっきゅう
はなが ツーンで なみだが ぴゅう
わさび わさび とまらない
おちゃを ください もう いっぱい

[verse]
ワニも ならんで まっている
タコは なんだか おちつかない
まねきねこさん てを ふって
おかんじょうは あちらです

[chorus]
わさび わさび わさび とっきゅう
はなが ツーンで なみだが ぴゅう
わさび わさび とまらない
おちゃを ください もう いっぱい

[outro - taiko]
""", 6)
song("jungle", "No Parking", "en", 164, "E major", 115, "English comic fifties rock and roll surf song, twangy tremolo guitar, honking saxophone, jungle tom drums, slap double bass, rowdy male lead vocal, clear lead vocal, doo-wop choir answering, dinosaur roars, hilarious and wild, polished mix, 164 bpm", """
[intro - drums, saxophone]

[verse]
I parked my dinosaur at eight, I only bought some bread,
now there's a ticket on his tail, a clamp upon his head!
The warden has a tiny hat, the warden has big teeth,
I had to talk to both his knees, 'cause I was underneath!

[chorus]
No parking! No parking! Not here, not there, not you!
No parking! No parking! Since a million years BC or two!
You can roar, you can stomp, you can cry and you can beg,
but move that triceratops off my leg!

[verse]
There's a meteor above us, it's been circling since noon,
it cannot find a parking space, it's going to the moon!
The volcano took the last one and it's leaking on the floor,
and somebody's old pterodactyl scratched my brand new door!

[chorus]
No parking! No parking! Not here, not there, not you!
No parking! No parking! Since a million years BC or two!
You can roar, you can stomp, you can cry and you can beg,
but move that triceratops off my leg!

[outro - saxophone]
""")
song("venice", "Mamma mia, che corsa!", "it", 150, "A minor", 120, "Italian-language comic tarantella pop song, fast mandolins, accordion, tambourine, pizzicato strings, upright bass, light drums, cheerful male lead vocal, clear lead vocal, shouting gang choir in the chorus, hilarious party mood, bright polished mix, 150 bpm", """
[intro - mandolin]

[verse]
Sono partito da Venezia con la gondola in salita,
il gondoliere canta forte, ma la strada è già finita.
Un piccione sul cappello, una pizza nel motore,
e la nonna sulla Vespa mi sorpassa con amore!

[chorus]
Mamma mia, che corsa! Mamma mia, che follia!
Senza freni sul canale, arrivederci e così sia!
Spaghetti nelle ruote, mozzarella sul sedile,
Gondola Gran Premio, oggi vinco con lo stile!

[verse]
Ho girato sul ponte, sono finito nel canale,
un turista mi fotografa, dice che non è normale.
Il campanile suona, la pizza va nel forno,
e se perdo questa gara, cambio nome e non ritorno!

[chorus]
Mamma mia, che corsa! Mamma mia, che follia!
Senza freni sul canale, arrivederci e così sia!
Spaghetti nelle ruote, mozzarella sul sedile,
Gondola Gran Premio, oggi vinco con lo stile!

[outro - accordion]
""")
song("pyramid", "Pyramid Scheme", "en", 140, "E minor", 120, "English comic Egyptian shaabi surf rock song, darbuka drums, mizmar and oud riffs, twangy surf guitar, hand claps, upright bass, cheeky male lead vocal, clear lead vocal, shouting gang choir in the chorus, hilarious party mood, bright polished mix, 140 bpm", """
[intro - oud]

[verse]
I met a man beside the Nile who sold me something grand,
a pyramid, a golden one, just slightly made of sand.
He said bring two more friends along and they'll bring two of theirs,
now half of Egypt's racing me on camels and on chairs!

[chorus]
Pyramid scheme! Pyramid scheme!
Get in early, live the dream!
Wrap me up and roll me down,
I'm the fastest mummy in town!

[verse]
The sphinx has lost her nose again, she's looking in the sand,
a mummy on a scooter has a bandage in his hand.
The pharaoh wants his money back, the crocodile wants lunch,
and I've been going round this tomb since Thursday after brunch!

[chorus]
Pyramid scheme! Pyramid scheme!
Get in early, live the dream!
Wrap me up and roll me down,
I'm the fastest mummy in town!

[outro - mizmar]
""")
song("loch", "Loch Mess", "en", 150, "D major", 120, "English comic Scottish ceilidh folk rock song, bagpipes, fiddle, accordion, bodhran and stomping drums, Scottish-accented male lead vocal, clear lead vocal, shouting pub choir in the chorus, hilarious party mood, bright polished mix, 150 bpm", """
[intro - bagpipes]

[verse]
I set off up the Highlands with a haggis in my bag,
the rain came down so sideways that it blew away my flag.
A hairy coo was standing in the middle of the lane,
I asked her for directions and she mooed at me again.

[chorus]
Och aye! What a Loch Mess!
Wet socks, wet kilt and a soggy vest!
Round the castle, over the hill,
if Nessie's hungry, we're racing still!

[verse]
The piper on the hilltop played the only tune he knew,
the sheep began to dance and then the hairy coos did too.
And then the loch went bubbling and a long neck said hello,
and every racer screamed at once and none of us went slow!

[chorus]
Och aye! What a Loch Mess!
Wet socks, wet kilt and a soggy vest!
Round the castle, over the hill,
if Nessie's hungry, we're racing still!

[outro - fiddle]
""")
song("rio", "Carnaval não pode parar", "pt", 150, "G major", 120, "Brazilian Portuguese-language comic samba carnival song, batucada drums, surdo, tamborim, cuica, cavaquinho, brass stabs, whistles, joyful male lead vocal, clear lead vocal, big shouting choir in the chorus, hilarious party mood, bright polished mix, 150 bpm", """
[intro - batucada]

[verse]
Saí de casa atrasado, com a fantasia ao contrário,
montei numa capivara que não tinha horário.
Na avenida do samba, sem freio e sem juízo,
o carro alegórico passou e me deixou no prejuízo!

[chorus]
Olê olê, olê olá! Carnaval não pode parar!
Sem freio na ladeira, com confete no olhar!
Olê olê, olê olá! A bola vai curvar!
Quem chegar primeiro samba até o sol raiar!

[verse]
Passei por Copacabana na calçada de ondinha,
o Cristo abriu os braços e gritou: devagarinho!
Subi o Pão de Açúcar num bondinho sem motor,
e a minha avó de plumas me passou no corredor!

[chorus]
Olê olê, olê olá! Carnaval não pode parar!
Sem freio na ladeira, com confete no olhar!
Olê olê, olê olá! A bola vai curvar!
Quem chegar primeiro samba até o sol raiar!

[outro - whistles and drums]
""")
json.dump({"songs": S}, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)

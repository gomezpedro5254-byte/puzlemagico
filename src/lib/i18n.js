import { createStore, useStore } from './store'

// Idiomas: español, italiano e inglés. Lo cambia un adulto desde los ajustes.
export const LANGS = [
  { id: 'es', name: 'Español', flag: ['#74acdf', '#fff', '#74acdf'] },
  { id: 'it', name: 'Italiano', flag: ['#009246', '#fff', '#ce2b37'], vertical: true },
  { id: 'en', name: 'English', flag: ['#012169', '#fff', '#c8102e'] },
]

function detect() {
  const saved = localStorage.getItem('pm.lang')
  if (saved && LANGS.some((l) => l.id === saved)) return saved
  const nav = (navigator.language || 'es').slice(0, 2).toLowerCase()
  return LANGS.some((l) => l.id === nav) ? nav : 'es'
}
export const langStore = createStore(detect())
export function setLang(l) {
  langStore.set(l)
  try { localStorage.setItem('pm.lang', l) } catch { /* */ }
  document.documentElement.lang = l
}
document.documentElement.lang = langStore.get()

const D = {
  es: {
    world: 'Mundo Mágico', puzzle: 'PuzleMágico', pet: 'Mi Mascota', learn: 'Aprendo', pipes: 'Tuberías', aquarium: 'Acuario',
    // juegos de PuzleMágico
    g_jigsaw: 'Puzle', g_cube: 'Cubo', g_strips: 'Rodillo', g_sliding: 'Deslizar', g_memory: 'Parejas', g_scratch: 'Pincel', g_paint: 'Pintar',
    g_shadows: 'Sombras', g_bubbles: 'Burbujas', g_mirror: 'Espejo', g_stickers: 'Stickers', g_magic: 'Magia', g_detective: 'Lupa',
    // mascota
    whoCare: '¿A quién querés cuidar?', cat: 'Gatito', dog: 'Perrito',
    // descanso
    rest: '¡A descansar!', moreTime: 'Dar más tiempo', howMuch: '¿Cuánto tiempo más?', keepResting: 'Seguir descansando',
    // control de adultos
    adultsOnly: 'Solo para adultos', enterPin: 'Ingresá el PIN de padres.', howMuchIs: '¿Cuánto es {a} × {b}?',
    adultSettings: 'Ajustes para adultos', language: 'Idioma', voice: 'Voz', voiceHint: 'Las voces son las que trae este dispositivo (no usan internet).', noVoice: 'Este dispositivo no tiene voces en este idioma. Se pueden instalar desde los ajustes del sistema (texto a voz).', tryVoice: 'Probar', autoVoice: 'Automática', tone: 'Tono', tone_normal: 'Normal', tone_happy: 'Alegre', tone_kid: 'De nene/nena', voiceInstall: 'Para sumar voces (por ejemplo en italiano o inglés): en Windows, Configuración → Hora e idioma → Voz → Agregar voces. En Android, Ajustes → Texto a voz → Motor de Google → Instalar datos de voz. Después, cerrá y abrí la app.',
    playTime: 'Tiempo de juego por día', playedToday: 'Hoy jugó {m} min.', leftMin: 'Le quedan {m} min.', timeOver: 'Ya se terminó el tiempo de hoy.', noLimit: 'Sin límite', noLimitDot: 'Sin límite.', sleepNote: 'Cuando se termina, el gatito y el perrito se van a dormir.',
    plusToday: '+{m} min hoy', resetDay: 'Reiniciar el día',
    parentPin: 'PIN de padres', pinOn: 'Hay un PIN configurado. Se pide para entrar acá y para dar más tiempo.', pinOff: 'Sin PIN, se pide resolver una multiplicación. Con un PIN de 4 números es más seguro.',
    pinDigits: '4 números', pinSaved: 'PIN guardado.', pinRemoved: 'PIN quitado.', changePin: 'Cambiar PIN', savePin: 'Guardar PIN', removePin: 'Quitar PIN',
    savedPhotos: 'Fotos guardadas', photosCount: '{n} en este dispositivo. Toca una para borrarla.', noPhotos: 'No hay fotos guardadas. Las ilustraciones incluidas no se pueden borrar.',
    sureDelete: '¿Seguro? Toca otra vez para borrar todas', deleteAll: 'Borrar todas las fotos',
    // aprendo
    l_letters: 'Letras', l_numbers: 'Números', l_count: 'Contar', l_first: '¿Con qué empieza?',
    s_letterWord: '{L}... de {w}', s_zero: 'cero. ¡No hay nada!', s_howMany: '¿Cuántos hay? ¡Tocalos para contar!', s_yesNum: '¡Sí! ¡{n}!', s_countAgain: 'Mmm, ¡contemos otra vez!',
    s_whichLetter: '¿Con qué letra empieza {w}?', s_yesLetter: '¡Muy bien! {w} empieza con {L}', s_noLetter: '{L}... no. Escuchá: {w}', s_voiceTest: '¡Hola! ¡Vamos a jugar!',
    // compu de juguete
    clock: 'Reloj', paint: 'Pintar', calc: 'Calculadora', walls: 'Fondos', start: 'Inicio', shutdown: 'Apagar',
    compuOf: 'La compu de {name}', myCompu: 'Mi compu', compuName: 'Nombre de la compu', compuNameHint: 'Aparece arriba en el escritorio. Por ejemplo, el nombre de la nena.', namePh: 'Nombre',
    c_explore: 'Mover agujas', c_quiz: '¿Qué hora es?', c_set: 'Poné la hora',
    s_whatTime: '¿Qué hora es?', s_setTime: 'Poné el reloj en: {time}', s_yesTime: '¡Sí! {time}', s_tryTime: '¡Casi! Probemos otra vez',
    s_plus: 'más', s_minus: 'menos', s_equals: 'es', s_saved: '¡Lo guardé! Ahora lo podés usar en el puzle', s_wallpaper: '¡Qué lindo fondo!', s_bye: '¡Chau! ¡Hasta luego!',
    music: 'Música', m_piano: 'Piano', m_songs: 'Canciones', m_drums: 'Batería', m_beat: 'Ritmo',
    i_piano: 'Piano', i_bells: 'Campanitas', i_trumpet: 'Trompeta', i_cat: 'Gatito', i_dog: 'Perrito', i_robot: 'Robot',
    song_twinkle: 'Estrellita', song_joy: 'Himno de la alegría', song_lamb: 'La ovejita', song_john: 'Martinillo',
    s_yourTurn: '¡Ahora vos! Tocá la tecla que brilla', s_songDone: '¡Bravo! ¡Tocaste {song}!',
    write: 'Escribir', w_copy: 'Copiar', w_free: 'Libre', s_youWrote: '¡Muy bien! Escribiste {w}', s_yourName: '¡Escribiste tu nombre! {name}',
    stuff: 'Mis cosas', st_photos: 'Dibujos y fotos', st_fish: 'Peces', st_songs: 'Canciones', st_empty: 'Todavía no hay nada acá. ¡A crear!',
    paths: 'Caminitos', p_maze: 'Laberintos', p_dots: 'Unir puntos', s_mazeDone: '¡Llegaste!', s_dotsDone: '¡Es {w}!',
  },
  it: {
    world: 'Mondo Magico', puzzle: 'PuzzleMagico', pet: 'Il mio Cucciolo', learn: 'Imparo', pipes: 'Tubi', aquarium: 'Acquario',
    g_jigsaw: 'Puzzle', g_cube: 'Cubo', g_strips: 'Rullo', g_sliding: 'Scorri', g_memory: 'Coppie', g_scratch: 'Pennello', g_paint: 'Colora',
    g_shadows: 'Ombre', g_bubbles: 'Bolle', g_mirror: 'Specchio', g_stickers: 'Adesivi', g_magic: 'Magia', g_detective: 'Lente',
    whoCare: 'Di chi vuoi prenderti cura?', cat: 'Gattino', dog: 'Cagnolino',
    rest: 'Tutti a nanna!', moreTime: 'Dare più tempo', howMuch: 'Quanto tempo in più?', keepResting: 'Continua a riposare',
    adultsOnly: 'Solo per adulti', enterPin: 'Inserisci il PIN dei genitori.', howMuchIs: 'Quanto fa {a} × {b}?',
    adultSettings: 'Impostazioni per adulti', language: 'Lingua', voice: 'Voce', voiceHint: 'Le voci sono quelle di questo dispositivo (non usano internet).', noVoice: 'Questo dispositivo non ha voci in questa lingua. Si possono installare dalle impostazioni di sistema (sintesi vocale).', tryVoice: 'Prova', autoVoice: 'Automatica', tone: 'Tono', tone_normal: 'Normale', tone_happy: 'Allegro', tone_kid: 'Da bambino', voiceInstall: 'Per aggiungere voci (per esempio in spagnolo o inglese): su Windows, Impostazioni → Data/ora e lingua → Voce → Aggiungi voci. Su Android, Impostazioni → Sintesi vocale → Motore Google → Installa dati vocali. Poi chiudi e riapri l’app.',
    playTime: 'Tempo di gioco al giorno', playedToday: 'Oggi ha giocato {m} min.', leftMin: 'Restano {m} min.', timeOver: 'Il tempo di oggi è finito.', noLimit: 'Senza limite', noLimitDot: 'Senza limite.', sleepNote: 'Quando finisce, il gattino e il cagnolino vanno a dormire.',
    plusToday: '+{m} min oggi', resetDay: 'Ricomincia la giornata',
    parentPin: 'PIN dei genitori', pinOn: 'C’è un PIN. Serve per entrare qui e per dare più tempo.', pinOff: 'Senza PIN si chiede di risolvere una moltiplicazione. Con un PIN di 4 cifre è più sicuro.',
    pinDigits: '4 cifre', pinSaved: 'PIN salvato.', pinRemoved: 'PIN tolto.', changePin: 'Cambia PIN', savePin: 'Salva PIN', removePin: 'Togli PIN',
    savedPhotos: 'Foto salvate', photosCount: '{n} su questo dispositivo. Toccane una per cancellarla.', noPhotos: 'Nessuna foto salvata. I disegni inclusi non si possono cancellare.',
    sureDelete: 'Sicuro? Tocca di nuovo per cancellarle tutte', deleteAll: 'Cancella tutte le foto',
    l_letters: 'Lettere', l_numbers: 'Numeri', l_count: 'Contare', l_first: 'Con che lettera inizia?',
    s_letterWord: '{L}... come {w}', s_zero: 'zero. Non c’è niente!', s_howMany: 'Quanti sono? Toccali per contare!', s_yesNum: 'Sì! {n}!', s_countAgain: 'Mmm, contiamo di nuovo!',
    s_whichLetter: 'Con che lettera inizia {w}?', s_yesLetter: 'Bravissima! {w} inizia con la {L}', s_noLetter: '{L}... no. Ascolta: {w}', s_voiceTest: 'Ciao! Giochiamo insieme!',
    clock: 'Orologio', paint: 'Disegno', calc: 'Calcolatrice', walls: 'Sfondi', start: 'Start', shutdown: 'Spegni',
    compuOf: 'Il computer di {name}', myCompu: 'Il mio computer', compuName: 'Nome del computer', compuNameHint: 'Appare in alto sulla scrivania. Per esempio, il nome della bambina.', namePh: 'Nome',
    c_explore: 'Muovi le lancette', c_quiz: 'Che ore sono?', c_set: 'Metti l’ora',
    s_whatTime: 'Che ore sono?', s_setTime: 'Metti l’orologio su: {time}', s_yesTime: 'Sì! {time}', s_tryTime: 'Quasi! Riproviamo',
    s_plus: 'più', s_minus: 'meno', s_equals: 'fa', s_saved: 'Salvato! Ora puoi usarlo nel puzzle', s_wallpaper: 'Che bello sfondo!', s_bye: 'Ciao! A presto!',
    music: 'Musica', m_piano: 'Pianoforte', m_songs: 'Canzoni', m_drums: 'Batteria', m_beat: 'Ritmo',
    i_piano: 'Piano', i_bells: 'Campanelli', i_trumpet: 'Tromba', i_cat: 'Gattino', i_dog: 'Cagnolino', i_robot: 'Robot',
    song_twinkle: 'Brilla brilla stellina', song_joy: 'Inno alla gioia', song_lamb: 'La pecorella', song_john: 'Fra Martino',
    s_yourTurn: 'Ora tocca a te! Premi il tasto che brilla', s_songDone: 'Bravissima! Hai suonato {song}!',
    write: 'Scrivere', w_copy: 'Copia', w_free: 'Libero', s_youWrote: 'Bravissima! Hai scritto {w}', s_yourName: 'Hai scritto il tuo nome! {name}',
    stuff: 'Le mie cose', st_photos: 'Disegni e foto', st_fish: 'Pesci', st_songs: 'Canzoni', st_empty: 'Qui non c’è ancora niente. Creiamo qualcosa!',
    paths: 'Percorsi', p_maze: 'Labirinti', p_dots: 'Unisci i punti', s_mazeDone: 'Sei arrivata!', s_dotsDone: 'È {w}!',
  },
  en: {
    world: 'Magic World', puzzle: 'MagicPuzzle', pet: 'My Pet', learn: 'Learn', pipes: 'Pipes', aquarium: 'Aquarium',
    g_jigsaw: 'Puzzle', g_cube: 'Cube', g_strips: 'Roller', g_sliding: 'Slide', g_memory: 'Pairs', g_scratch: 'Brush', g_paint: 'Paint',
    g_shadows: 'Shadows', g_bubbles: 'Bubbles', g_mirror: 'Mirror', g_stickers: 'Stickers', g_magic: 'Magic', g_detective: 'Magnifier',
    whoCare: 'Who do you want to look after?', cat: 'Kitty', dog: 'Puppy',
    rest: 'Time to rest!', moreTime: 'Give more time', howMuch: 'How much more time?', keepResting: 'Keep resting',
    adultsOnly: 'Grown-ups only', enterPin: 'Enter the parent PIN.', howMuchIs: 'What is {a} × {b}?',
    adultSettings: 'Grown-up settings', language: 'Language', voice: 'Voice', voiceHint: 'These are the voices on this device (no internet used).', noVoice: 'This device has no voices for this language. You can install one in the system settings (text-to-speech).', tryVoice: 'Try', autoVoice: 'Automatic', tone: 'Tone', tone_normal: 'Normal', tone_happy: 'Cheerful', tone_kid: 'Kid-like', voiceInstall: 'To add voices (for example Spanish or Italian): on Windows, Settings → Time & language → Speech → Add voices. On Android, Settings → Text-to-speech → Google engine → Install voice data. Then close and reopen the app.',
    playTime: 'Play time per day', playedToday: 'Played {m} min today.', leftMin: '{m} min left.', timeOver: 'Today’s time is over.', noLimit: 'No limit', noLimitDot: 'No limit.', sleepNote: 'When it’s over, the kitty and the puppy go to sleep.',
    plusToday: '+{m} min today', resetDay: 'Reset the day',
    parentPin: 'Parent PIN', pinOn: 'A PIN is set. It’s asked to come in here and to give more time.', pinOff: 'Without a PIN, a multiplication is asked. A 4-digit PIN is safer.',
    pinDigits: '4 digits', pinSaved: 'PIN saved.', pinRemoved: 'PIN removed.', changePin: 'Change PIN', savePin: 'Save PIN', removePin: 'Remove PIN',
    savedPhotos: 'Saved photos', photosCount: '{n} on this device. Tap one to delete it.', noPhotos: 'No saved photos. The included drawings can’t be deleted.',
    sureDelete: 'Sure? Tap again to delete them all', deleteAll: 'Delete all photos',
    l_letters: 'Letters', l_numbers: 'Numbers', l_count: 'Counting', l_first: 'Which letter?',
    s_letterWord: '{L}... for {w}', s_zero: 'zero. There’s nothing!', s_howMany: 'How many are there? Tap them to count!', s_yesNum: 'Yes! {n}!', s_countAgain: 'Hmm, let’s count again!',
    s_whichLetter: 'What letter does {w} start with?', s_yesLetter: 'Great job! {w} starts with {L}', s_noLetter: '{L}... no. Listen: {w}', s_voiceTest: 'Hi there! Let’s play!',
    clock: 'Clock', paint: 'Paint', calc: 'Calculator', walls: 'Wallpapers', start: 'Start', shutdown: 'Turn off',
    compuOf: '{name}’s computer', myCompu: 'My computer', compuName: 'Computer name', compuNameHint: 'Shows at the top of the desktop. For example, your child’s name.', namePh: 'Name',
    c_explore: 'Move the hands', c_quiz: 'What time is it?', c_set: 'Set the time',
    s_whatTime: 'What time is it?', s_setTime: 'Set the clock to: {time}', s_yesTime: 'Yes! {time}', s_tryTime: 'Almost! Let’s try again',
    s_plus: 'plus', s_minus: 'minus', s_equals: 'is', s_saved: 'Saved! Now you can use it in the puzzle', s_wallpaper: 'What a pretty background!', s_bye: 'Bye bye! See you soon!',
    music: 'Music', m_piano: 'Piano', m_songs: 'Songs', m_drums: 'Drums', m_beat: 'Beat',
    i_piano: 'Piano', i_bells: 'Bells', i_trumpet: 'Trumpet', i_cat: 'Kitty', i_dog: 'Puppy', i_robot: 'Robot',
    song_twinkle: 'Twinkle Twinkle', song_joy: 'Ode to Joy', song_lamb: 'Mary Had a Little Lamb', song_john: 'Brother John',
    s_yourTurn: 'Your turn! Press the key that shines', s_songDone: 'Bravo! You played {song}!',
    write: 'Write', w_copy: 'Copy', w_free: 'Free', s_youWrote: 'Great job! You wrote {w}', s_yourName: 'You wrote your name! {name}',
    stuff: 'My stuff', st_photos: 'Drawings & photos', st_fish: 'Fish', st_songs: 'Songs', st_empty: 'Nothing here yet. Let’s make something!',
    paths: 'Paths', p_maze: 'Mazes', p_dots: 'Dot to dot', s_mazeDone: 'You made it!', s_dotsDone: 'It’s {w}!',
  },
}

export function tr(lang, key, vars) {
  let s = D[lang]?.[key] ?? D.es[key] ?? key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v)
  return s
}
export const t = (key, vars) => tr(langStore.get(), key, vars)
export function useT() {
  const lang = useStore(langStore)
  const f = (key, vars) => tr(lang, key, vars)
  f.lang = lang
  return f
}

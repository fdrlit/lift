'use strict';
/* Lift — дневник тренировок. Данные: localStorage, всё офлайн. */

// ---------- каталог упражнений: [id фото, название, группа, тип (w вес / bw свой вес / t время), подсказка]
// [id, название, группа, тип (w вес / bw свой вес / t время), подсказка, медиа {p: фото, v: видео}]
// фото по умолчанию — img/<id>_0/1.jpg (free-exercise-db), видео — vid/<v>.mp4 (Pexels / Mixkit, свободная лицензия)
const MY_LEGS = [
 ['Barbell_Hip_Thrust','Ягодичный мостик со штангой','glutes','w','Лопатки на скамье, подбородок к груди, голени вертикально вверху. Сожми ягодицы в верхней точке на секунду.'],
 ['step_down','Сшагивания','glutes','w','Шаг назад с платформы, корпус чуть наклонён вперёд. Вес на пятке передней ноги, поднимайся толчком через неё.',{p:null,v:'step_down'}],
 ['Romanian_Deadlift','Румынская тяга со штангой','glutes','w','Колени чуть согнуты и неподвижны, таз уходит назад, гриф скользит по бёдрам. Спина ровная, опускай до растяжения задней поверхности.',{v:'Romanian_Deadlift'}],
 ['Split_Squat_with_Dumbbells','Болгарские выпады','glutes','w','Задняя нога на скамье, передняя достаточно далеко. Корпус с наклоном вперёд — больше нагрузки на ягодицу.',{v:'Split_Squat_with_Dumbbells'}],
 ['Lying_Leg_Curls','Сгибание бедра лёжа','legs','w','Таз прижат к скамье, без рывков. Медленно опускай 2–3 секунды.'],
 ['Seated_Leg_Curl','Сгибание бедра сидя','legs','w','Колено на оси тренажёра, бёдра зафиксированы. Полная амплитуда, пауза внизу.'],
 ['glute_hyper','Гиперэкстензия на ягодицы','glutes','w','Валик ниже тазовых косточек, спина слегка округлена, носки врозь. Поднимайся за счёт ягодиц, без переразгибания в пояснице.',{p:'Hyperextensions_Back_Extensions'}],
 ['cable_kickback','Кикбэки в кроссовере','glutes','w','Манжета на щиколотке, корпус наклонён, опора на тренажёр. Отводи ногу назад-вверх ягодицей, поясница не прогибается.',{p:'One-Legged_Cable_Kickback'}],
 ['Thigh_Abductor','Разведение ягодиц в тренажёре','glutes','w','Наклонись корпусом вперёд — больше работает ягодица. Разводи с паузой, сводить медленно.'],
 ['single_leg_rdl','Журавлик','glutes','w','Опорное колено чуть согнуто, таз смотрит в пол — не раскрывай его. Наклон вперёд, свободная нога уходит назад одной линией с корпусом.',{p:'Kettlebell_One-Legged_Deadlift'}],
 ['Leg_Press','Жим ногами лёжа в тренажёре','legs','w','Поясница прижата, колени по линии носков. Стопы выше на платформе — больше работают ягодицы.',{v:'Leg_Press'}],
 ['Barbell_Squat','Приседания со штангой','legs','w','Гриф на трапеции, колени по линии носков, таз назад. Глубина — до параллели и ниже, если позволяет мобильность.',{v:'Barbell_Squat'}],
];
const MY_UPPER = [
 ['cable_oh_triceps','Трицепс с косичкой французский в кроссовере','arms','w','Спиной к блоку, локти у головы и смотрят вперёд. Разгибай руки полностью, локти не разводи.',{p:'Cable_Rope_Overhead_Triceps_Extension'}],
 ['machine_curl','Бицепс в тренажёре','arms','w','Подмышки плотно на подушке, без рывков. Не разгибай руки до конца внизу.',{p:'Machine_Bicep_Curl'}],
 ['straight_arm_pulldown','Пулловер в кроссовере с прямой рукоятью','back','w','Руки почти прямые, лёгкий наклон вперёд. Тяни рукоять дугой к бёдрам за счёт широчайших.',{p:'Straight-Arm_Pulldown'}],
 ['Wide-Grip_Lat_Pulldown','Вертикальная тяга широким хватом','back','w','Гриф к верху груди, лопатки вниз и назад. Не отклоняйся сильно, локти тянутся к рёбрам.',{v:'Wide-Grip_Lat_Pulldown'}],
 ['close_pulldown','Вертикальная тяга узким хватом с W-ручкой','back','w','Грудь вперёд, тяни рукоять к солнечному сплетению. Локти идут вниз вдоль корпуса.',{p:'Wide-Grip_Lat_Pulldown',v:'close_pulldown'}],
 ['band_pullup','Подтягивания с резинкой','back','bw','Резинка под колено или стопу. Тяни грудь к перекладине, опускайся медленно до полного выпрямления рук.',{p:'Band_Assisted_Pull-Up'}],
 ['machine_shoulder_press','Жим плечами в тренажёре','shoulders','w','Спина прижата, рукояти на уровне ушей внизу. Выжимай вверх без запрокидывания головы.',{p:'Machine_Shoulder_Military_Press',v:'machine_shoulder_press'}],
 ['knee_pushup','Отжимания с колен','chest','bw','От колен до головы — прямая линия, ладони чуть шире плеч. Опускайся грудью к полу, локти под 45°.',{p:'Pushups',v:'knee_pushup'}],
 ['Pushups','Отжимания','chest','bw','Тело — прямая линия, пресс и ягодицы напряжены. Грудь почти касается пола.',{v:'Pushups'}],
 ['machine_chest_press','Жим грудью в тренажёре','chest','w','Лопатки сведены и прижаты к спинке, рукояти на уровне середины груди. Не разгибай локти до щелчка.',{p:'Machine_Bench_Press',v:'machine_chest_press'}],
];
const MINE = [...MY_LEGS, ...MY_UPPER].map(r => r[0]);
const EX_RAW = [...MY_LEGS, ...MY_UPPER,
 ['Barbell_Bench_Press_-_Medium_Grip','Жим штанги лёжа','chest','w','Лопатки сведены, гриф опускай к низу груди, стопы плотно в пол.'],
 ['Barbell_Incline_Bench_Press_-_Medium_Grip','Жим штанги на наклонной','chest','w','Скамья 30°, гриф к верху груди, локти под 45° к корпусу.'],
 ['Dumbbell_Bench_Press','Жим гантелей лёжа','chest','w','Опускай гантели до уровня груди, вверху своди без удара.'],
 ['Incline_Dumbbell_Press','Жим гантелей на наклонной','chest','w','Наклон 30–45°, медленно вниз, мощно вверх.'],
 ['Dumbbell_Flyes','Разводка гантелей','chest','w','Локти слегка согнуты, почувствуй растяжение внизу.'],
 ['Cable_Crossover','Сведение в кроссовере','chest','w','Сводишь руки дугой, задержись на секунду в точке сведения.'],
 ['Butterfly','Бабочка','chest','w','Спина прижата, своди медленно и подконтрольно.',{v:'Butterfly'}],
 ['Dips_-_Chest_Version','Отжимания на брусьях','chest','bw','Корпус наклонён вперёд — нагрузка уходит в грудь.'],
 ['Barbell_Deadlift','Становая тяга','back','w','Спина нейтральная, гриф скользит по ногам, толкай пол.'],
 ['Pullups','Подтягивания','back','bw','Тяни локти вниз к рёбрам, без раскачки.'],
 ['Chin-Up','Подтягивания обратным хватом','back','bw','Ладони к себе, подбородок над перекладиной.'],
 ['Bent_Over_Barbell_Row','Тяга штанги в наклоне','back','w','Наклон ~45°, тяни гриф к низу живота.'],
 ['Seated_Cable_Rows','Тяга нижнего блока','back','w','Спина ровная, своди лопатки в конце движения.'],
 ['One-Arm_Dumbbell_Row','Тяга гантели одной рукой','back','w','Тяни гантель к поясу, локоть вдоль корпуса.'],
 ['T-Bar_Row_with_Handle','Тяга Т-грифа','back','w','Грудь раскрыта, тяни к животу, не округляй спину.'],
 ['Hyperextensions_Back_Extensions','Гиперэкстензия','back','bw','Поднимайся до прямой линии, без переразгибания.'],
 ['Barbell_Shrug','Шраги со штангой','back','w','Поднимай плечи вверх к ушам, без вращения.'],
 ['Front_Barbell_Squat','Фронтальные приседания','legs','w','Локти высоко, корпус вертикальный.'],
 ['Goblet_Squat','Гоблет-присед','legs','w','Гантель у груди, садись глубоко между коленями.'],
 ['Hack_Squat','Гакк-присед','legs','w','Спина прижата, опускайся подконтрольно.'],
 ['Dumbbell_Lunges','Выпады с гантелями','legs','w','Шаг широкий, заднее колено почти касается пола.'],
 ['Leg_Extensions','Разгибание ног','legs','w','Задержись вверху на секунду, опускай медленно.',{v:'Leg_Extensions'}],
 ['Standing_Calf_Raises','Подъёмы на носки стоя','legs','w','Максимально вверх, растяжка внизу.'],
 ['Seated_Calf_Raise','Подъёмы на носки сидя','legs','w','Пауза вверху и внизу каждого повтора.'],
 ['Thigh_Adductor','Сведение ног в тренажёре','legs','w','Своди подконтрольно, не бросай вес.'],
 ['Barbell_Glute_Bridge','Ягодичный мостик','glutes','w','Толкай пятками, таз до прямой линии.'],
 ['Sumo_Deadlift','Становая сумо','glutes','w','Широкая стойка, носки врозь, колени наружу.'],
 ['Glute_Kickback','Отведение ноги назад','glutes','w','Без прогиба в пояснице, работает только ягодица.'],
 ['Standing_Military_Press','Армейский жим','shoulders','w','Пресс напряжён, гриф над головой по прямой.'],
 ['Seated_Dumbbell_Press','Жим гантелей сидя','shoulders','w','Спина прижата, гантели до уровня ушей.'],
 ['Arnold_Dumbbell_Press','Жим Арнольда','shoulders','w','Разворачивай ладони во время подъёма.'],
 ['Side_Lateral_Raise','Махи в стороны','shoulders','w','Локти чуть выше кистей, до уровня плеч.',{v:'Side_Lateral_Raise'}],
 ['Front_Dumbbell_Raise','Подъём гантелей перед собой','shoulders','w','До уровня глаз, без раскачки корпусом.'],
 ['Reverse_Flyes','Обратная разводка','shoulders','w','Наклон вперёд, разводи руки, своди лопатки.'],
 ['Face_Pull','Тяга к лицу','shoulders','w','Канат к лицу, локти высоко, разводи концы.'],
 ['Upright_Barbell_Row','Тяга штанги к подбородку','shoulders','w','Локти ведут движение, не выше плеч.'],
 ['Barbell_Curl','Подъём штанги на бицепс','arms','w','Локти прижаты, без раскачки корпусом.'],
 ['EZ-Bar_Curl','Подъём EZ-грифа на бицепс','arms','w','Медленная негативная фаза — 2–3 секунды.'],
 ['Dumbbell_Bicep_Curl','Сгибания с гантелями','arms','w','Супинируй кисть вверху, локти неподвижны.'],
 ['Hammer_Curls','Молотки','arms','w','Нейтральный хват, ладони друг к другу.'],
 ['Preacher_Curl','Сгибания на скамье Скотта','arms','w','Не разгибай руку до конца внизу.'],
 ['Concentration_Curls','Концентрированные сгибания','arms','w','Локоть упирается в бедро, пик-сокращение вверху.'],
 ['Triceps_Pushdown_-_Rope_Attachment','Разгибание на блоке с канатом','arms','w','Внизу разводи концы каната, локти прижаты.'],
 ['Lying_Triceps_Press','Французский жим','arms','w','Двигаются только предплечья, локти смотрят вверх.'],
 ['Standing_Dumbbell_Triceps_Extension','Разгибание гантели из-за головы','arms','w','Локти близко к голове, полная растяжка.'],
 ['Close-Grip_Barbell_Bench_Press','Жим узким хватом','arms','w','Хват на ширине плеч, локти вдоль корпуса.'],
 ['Bench_Dips','Обратные отжимания от скамьи','arms','bw','Спина близко к скамье, локти назад.'],
 ['Plank','Планка','core','t','Тело прямое, пресс и ягодицы напряжены.'],
 ['Crunches','Скручивания','core','bw','Отрывай лопатки, поясница прижата.'],
 ['Hanging_Leg_Raise','Подъём ног в висе','core','bw','Подкручивай таз, без раскачки.',{v:'Hanging_Leg_Raise'}],
 ['Russian_Twist','Русский твист','core','w','Поворачивай корпус, а не только руки.'],
 ['Cable_Crunch','Скручивания на блоке','core','w','Скручивайся рёбрами к тазу, бёдра неподвижны.'],
 ['Ab_Roller','Ролик для пресса','core','bw','Не прогибай поясницу, катись насколько держишь.'],
];
const EX = EX_RAW.map(([id,name,g,k,cue,m={}]) => ({id,name,g,k,cue,p:m.p === undefined ? id : m.p,v:m.v || null}));
const GROUPS = {glutes:'Ягодицы',legs:'Ноги',back:'Спина',chest:'Грудь',shoulders:'Плечи',arms:'Руки',core:'Пресс'};
// [ключ, название, фон, текст, акцент] — полные токены в index.html
const THEMES = [
  ['auto','Как в системе','#FFFFFF','#0F1013','#2F54EB'], ['light','Светлая','#FFFFFF','#0F1013','#2F54EB'], ['dark','Тёмная','#0B0C0E','#F2F3F5','#8197FF'],
  ['blush','Пудра','#F9F5F6','#3A2228','#D9668A'], ['sakura','Сакура','#FCF8F9','#4A1F33','#E4579A'], ['peony','Пион','#F9F4F5','#5B1730','#C2185B'],
  ['marsh','Зефир','#FDFAFB','#2E2430','#F07FA8'], ['rosegold','Розовое золото','#F7F3F2','#3B2420','#C9776B'], ['flamingo','Фламинго','#FBF5F6','#4D0F22','#FF4F7B'],
  ['nightrose','Ночная роза','#171315','#FBE9EF','#FF8FB1'],
];

// ---------- утилиты
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('ru-RU');
const fVol = v => v >= 10000 ? f1(v / 1000) + ' т' : Math.round(v).toLocaleString('ru-RU') + ' кг';
const pad = n => String(n).padStart(2, '0');
const fClock = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
const fDur = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' мин' : Math.floor(m / 60) + ' ч' + (m % 60 ? ' ' + (m % 60) + ' мин' : ''); };
const fDate = (t, o = {day:'numeric', month:'long'}) => new Date(t).toLocaleDateString('ru-RU', o);
const cap = s => s[0].toUpperCase() + s.slice(1);
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };
const dayStart = t => { const d = new Date(t); d.setHours(0,0,0,0); return d; };
const weekStart = t => { const d = dayStart(t); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
const e1 = (w, r) => r > 0 && w > 0 ? (r === 1 ? w : w * (1 + r / 30)) : 0; // Эпли

const IC = {
 home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 cal:'<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
 dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 drop:'<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
 grip:'<circle cx="9" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.5" fill="currentColor" stroke="none"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 down:'<path d="m6 9 6 6 6-6"/>', left:'<path d="m15 6-6 6 6 6"/>', right:'<path d="m9 6 6 6-6 6"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
 more:'<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 flame:'<path d="M12 22c4 0 7-2.7 7-6.8 0-4-3-6.2-4-9.2-1.5 1.5-2 3-2 4.5C11 9 9 7 9 3c-3 2-4 6-4 9.5C5 18 8 22 12 22z"/>',
 play:'<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
 repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 share:'<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
 load:'<path d="M12 15V3M7 10l5 5 5-5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
 scale:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 10a5 5 0 0 1 8 0l-3 2.5"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
};
const ico = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${IC[n]}</svg>`;

const PR = `<span class="pr" role="img" aria-label="рекорд">${ico('trophy')}</span>`;

// ---------- хранилище
const KEY = 'lift.v1';
function fresh() {
  return { v:1, workouts:[], custom:[], body:[], period:[], inbody:[], meas:[], notes:{}, active:null,
    templates:[
      {id:uid(), name:'Ноги и ягодицы', ex:MY_LEGS.map(r => r[0])},
      {id:uid(), name:'Верх тела', ex:MY_UPPER.map(r => r[0])},
    ],
    settings:{name:'', goal:3, rest:90, theme:'blush', sound:true, wake:true, hint:true, backup:0, mine:[...MINE], seenReport:'', swipeTip:false, pair:{}, cloud:'', cloudSaved:false, cloudHide:false, pushAsk:false} };
}
// Надёжность: битые данные не затираются (копия в lift.v1.broken), раз в день — автокопия
// прошлого состояния (lift.v1.bak), запись сразу при сворачивании/закрытии приложения.
const BAK = KEY + '.bak';
let loadProblem = '';
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return true; } catch { return null; } }
function hydrate(d) { const f = fresh(); return {...f, ...d, settings:{...f.settings, ...d.settings}}; }
function load() {
  const raw = ls(KEY);
  if (raw) {
    try { const d = JSON.parse(raw); if (d && Array.isArray(d.workouts)) return hydrate(d); throw 0; }
    catch {
      if (ls(KEY + '.broken') !== raw) ls(KEY + (ls(KEY + '.broken') ? '.broken.' + Date.now() : '.broken'), raw); // не теряем ничего и не плодим одинаковые копии
      try { const b = JSON.parse(ls(BAK) || 'null'); if (b && Array.isArray(b.data.workouts)) { loadProblem = 'restored'; return hydrate(b.data); } } catch {}
      loadProblem = 'broken';
    }
  }
  return fresh();
}
let db = load();
if (loadProblem === 'restored') ls(KEY, JSON.stringify(db));
(function dailyBackup() {
  const today = new Date().toDateString(), raw = ls(KEY);
  try {
    const old = ls(BAK), b = JSON.parse(old || 'null'); if (b && b.day === today) return;
    // тренировок стало заметно меньше, чем в прошлой автокопии, — её не затираем, а откладываем
    if (b && raw && b.data.workouts.length > db.workouts.length + 2) ls(BAK + '.big', old);
  } catch {}
  if (raw && !loadProblem) ls(BAK, JSON.stringify({day:today, t:Date.now(), data:JSON.parse(raw)}));
})();
let saveT, saveFail = false, underKey = '', cloudT;
function save() {
  underKey = null; // данные изменились — копия прошлой вкладки устарела
  clearTimeout(saveT); saveT = null;
  const ok = ls(KEY, JSON.stringify(db));
  if (!ok && !saveFail) toast('Не получилось сохранить: память телефона заполнена. Сделай копию в профиле.');
  saveFail = !ok;
  cloudSoon();
}
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 300); }
const flush = () => { if (saveT) save(); };
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

const ui = { tab:'home', sheets:[], q:'', grp:'mine', woOpen:false, back:[], tops:{} };

// ---------- доменная логика
const allEx = () => [...EX, ...db.custom.filter(e => !e.del)];
const exById = id => EX.find(e => e.id === id) || db.custom.find(e => e.id === id) || {id, name:'Удалённое упражнение', g:'core', k:'w', cue:''};
const workSets = it => it.sets.filter(s => !s.wu);
const setVol = (s, k) => k === 't' ? 0 : (s.w || 0) * (s.r || 0);
const score = (s, k) => k === 'w' ? e1(s.w, s.r) : k === 'bw' ? (s.w || 0) * 1000 + (s.r || 0) : (s.r || 0);
const woVol = w => w.items.reduce((a, it) => a + workSets(it).reduce((b, s) => b + setVol(s, exById(it.ex).k), 0), 0);
const woSets = w => w.items.reduce((a, it) => a + workSets(it).length, 0);
const woPRs = w => w.items.reduce((a, it) => a + it.sets.filter(s => s.pr).length, 0);
// Гантели: s.w в базе ВСЕГДА общий вес. settings.pair[id] меняет только ввод и показ: «по 14» — это 28 в базе.
const isPair = id => !!db.settings.pair?.[id];
const fw = n => (Math.round(n * 100) / 100).toLocaleString('ru-RU');
const fWt = (w, id) => isPair(id) ? 'по ' + fw(w / 2) : f1(w);
const wView = (w, id) => w == null ? null : isPair(id) ? w / 2 : w;
const ONE_DB = ['One-Arm_Dumbbell_Row', 'Standing_Dumbbell_Triceps_Extension'];
const canPair = e => e.k === 'w' && !ONE_DB.includes(e.id) && (e.id.startsWith('c_') || /гантел|выпады|сшагивания|молотки|арнольда|махи в стороны|обратная разводка/i.test(e.name));
function fSet(s, e) {
  if (e.k === 't') return (s.r || 0) + ' сек';
  if (e.k === 'bw') return (s.w ? '+' + f1(s.w) + ' × ' : '') + (s.r || 0);
  return fWt(s.w || 0, e.id) + ' × ' + (s.r || 0);
}
function lastSession(ex, skipId, before = Infinity) {
  for (const w of db.workouts) { if (w.id === skipId || w.start >= before) continue; const it = w.items.find(i => i.ex === ex); if (it) return it; }
  return null;
}
// дни цикла: отмечаются по дате; тренировки в эти дни не портят цели и сравнения
const isPer = t => (db.period || []).includes(isoDay(t));
function lastClean(ex, skipId, before = Infinity) {
  for (const w of db.workouts) { if (w.id === skipId || w.start >= before || isPer(w.start)) continue; const it = w.items.find(i => i.ex === ex); if (it) return it; }
  return null;
}
function bestScore(ex, skipId) {
  let b = 0;
  for (const w of db.workouts) { if (w.id === skipId) continue; for (const it of w.items) if (it.ex === ex) for (const s of workSets(it)) b = Math.max(b, score(s, exById(ex).k)); }
  return b;
}
function exSessions(ex) { // по возрастанию времени
  const k = exById(ex).k, out = [];
  for (const w of db.workouts) for (const it of w.items) if (it.ex === ex) {
    const ws = workSets(it); if (!ws.length) continue;
    out.push({t:w.start, wid:w.id, per:isPer(w.start), sets:it.sets, maxW:Math.max(...ws.map(s => s.w || 0)), best:Math.max(...ws.map(s => k === 'w' ? e1(s.w, s.r) : s.r || 0)), vol:ws.reduce((a, s) => a + setVol(s, k), 0), reps:Math.max(...ws.map(s => s.r || 0))});
  }
  return out.reverse();
}
function sortWo() { db.workouts.sort((a, b) => b.start - a.start); }

// ---------- график (SVG без библиотек)
let gid = 0;
function chart(pts, unit = '') {
  if (pts.length < 2) return `<p class="ce">${pts.length ? 'Нужна ещё одна запись, чтобы построить график' : 'Данных пока нет'}</p>`;
  const W = 340, H = 150, px = 6, pt = 24, pb = 24;
  const xs = pts.map(p => p.t), ys = pts.map(p => p.v);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys); if (y0 === y1) { y0 -= 1; y1 += 1; }
  const py = (y1 - y0) * .08; y0 -= py; y1 += py;
  const X = t => px + (x1 === x0 ? .5 : (t - x0) / (x1 - x0)) * (W - 2 * px), Y = v => pt + (1 - (v - y0) / (y1 - y0)) * (H - pt - pb);
  const P = pts.map(p => [+X(p.t).toFixed(1), +Y(p.v).toFixed(1)]);
  // линия — по обычным тренировкам; дни цикла — отдельные точки, без «провала» линии
  const L = pts.filter(p => !p.m).length >= 2 ? P.filter((_, i) => !pts[i].m) : P;
  let d = `M${L[0]}`;
  // сглаживание без перехлёста: опорные точки не выходят за высоту соседних замеров
  const cl = (v, a, b) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));
  for (let i = 0; i < L.length - 1; i++) {
    const p0 = L[i - 1] || L[i], p1 = L[i], p2 = L[i + 1], p3 = L[i + 2] || p2;
    const c1y = cl(p1[1] + (p2[1] - p0[1]) / 6, p1[1], p2[1]), c2y = cl(p2[1] - (p3[1] - p1[1]) / 6, p1[1], p2[1]);
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${c1y.toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${c2y.toFixed(1)} ${p2}`;
  }
  const mi = ys.lastIndexOf(Math.max(...ys)), last = P.at(-1), mp = P[mi];
  const lx = v => Math.min(W - 22, Math.max(22, v));
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График прогресса">
   <line x1="0" x2="${W}" y1="${H - pb + 6}" y2="${H - pb + 6}" stroke="var(--line)"/>
   <path class="ln" pathLength="1" d="${d}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
   ${L.length <= 14 ? L.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="var(--acc)" opacity=".55"/>`).join('') : ''}
   ${pts.map((p, i) => p.m ? `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="3.5" fill="var(--bg)" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="2 1.5"/>` : '').join('')}
   <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="var(--acc)"/>
   <circle cx="${mp[0]}" cy="${mp[1]}" r="3" fill="var(--bg)" stroke="var(--tx)" stroke-width="1.5"/>
   <text class="lab" x="${lx(mp[0])}" y="${mp[1] - 10}" text-anchor="middle">${f1(ys[mi])}${unit}</text>
   <text x="${px}" y="${H - 2}">${fDate(x0, {day:'numeric', month:'short'})}</text>
   <text x="${W - px}" y="${H - 2}" text-anchor="end">${fDate(x1, {day:'numeric', month:'short'})}</text>
  </svg>${pts.some(p => p.m) ? '<p class="legend"><i></i>тренировки в дни цикла</p>' : ''}`;
}
const numU = (v, u) => `${v}<small>${u}</small>`;
const volParts = v => v >= 10000 ? [f1(v / 1000), 'т'] : [Math.round(v).toLocaleString('ru-RU'), 'кг'];

// штанга недели: каждая тренировка вешает пару блинов, пустые места — сколько осталось до цели
function weekBar(n, goal, streak) {
  const slots = Math.min(7, Math.max(goal, n)), H = [92, 92, 78, 66, 56, 48, 40], pw = slots > 5 ? 13 : 17, step = pw + 3, cy = 50, W = 353, sleeve = 7 * 16 + 14, mid = W / 2, inn = mid - sleeve - 6;
  const col = i => i % 3 === 0 ? 'var(--acc)' : i % 3 === 1 ? 'var(--tx)' : 'color-mix(in srgb,var(--acc) 45%,var(--tx))';
  const plate = (i, side) => {
    const h = H[i], x = side > 0 ? mid + inn + 12 + i * step : mid - inn - 12 - i * step - pw, y = cy - h / 2;
    if (i >= n) return `<rect x="${x + .5}" y="${y + .5}" width="${pw - 1}" height="${h - 1}" rx="4" fill="none" stroke="var(--mut2)"/>`;
    return `<g class="pl ${side > 0 ? 'r' : 'l'}" style="animation-delay:${.12 + i * .05}s"><rect x="${x}" y="${y}" width="${pw}" height="${h}" rx="4" fill="${col(i)}"/><rect x="${x}" y="${y}" width="${pw}" height="${h}" rx="4" fill="url(#plg)"/><rect x="${x + pw / 2 - .75}" y="${y + 6}" width="1.5" height="${h - 12}" rx=".75" fill="#fff" opacity=".16"/></g>`;
  };
  const both = Array.from({length:slots}, (_, i) => plate(i, 1) + plate(i, -1)).join('');
  const left = goal - n;
  return `<div class="wbar"><svg viewBox="0 0 ${W} 100" role="img" aria-label="${n} из ${goal} тренировок на этой неделе">
    <defs><linearGradient id="plg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <pattern id="knr" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4 4 0M0 0l4 4" stroke="#000" stroke-opacity=".22" stroke-width=".7"/></pattern></defs>
    <rect x="2" y="${cy - 5}" width="${W - 4}" height="10" rx="3" fill="var(--mut2)"/><rect x="2" y="${cy - 5}" width="${W - 4}" height="10" rx="3" fill="url(#plg)"/>
    <rect x="${mid - inn}" y="${cy - 3.5}" width="${inn * 2}" height="7" fill="var(--mut)"/><rect x="${mid - inn + 8}" y="${cy - 3.5}" width="${inn * 2 - 16}" height="7" fill="url(#knr)"/>
    <rect x="${mid - inn - 8}" y="${cy - 10}" width="8" height="20" rx="2" fill="var(--mut)"/><rect x="${mid + inn}" y="${cy - 10}" width="8" height="20" rx="2" fill="var(--mut)"/>
    ${both}</svg>
    <p><span><b>${n} из ${goal}</b> на этой неделе</span><span>${left <= 0 ? 'Цель выполнена' : streak > 1 ? `${streak} ${plural(streak, 'неделя', 'недели', 'недель')} подряд` : ''}</span></p></div>`;
}

// ---------- экраны
function vHome() {
  const S = db.settings, now = Date.now(), wk = weekStart(now), day = 864e5;
  const wkW = db.workouts.filter(w => w.start >= wk);
  const trained = new Set(db.workouts.map(w => dayStart(w.start).toDateString()));
  const today = dayStart(now);
  const wkSet = new Set(db.workouts.map(w => weekStart(w.start)));
  let streak = 0; for (let ws = wkW.length ? wk : weekStart(wk - day); wkSet.has(ws); ws = weekStart(ws - day)) streak++;
  const mStart = new Date(today); mStart.setDate(1);
  const mW = db.workouts.filter(w => w.start >= mStart.getTime());
  const [vv, vu] = volParts(mW.reduce((x, w) => x + woVol(w), 0));
  const left = S.goal - wkW.length;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const prs = [];
  for (const w of db.workouts) { for (const it of w.items) for (const s of it.sets) if (s.pr) prs.push({ex:it.ex, s, t:w.start}); if (prs.length >= 4) break; }
  prs.length = Math.min(prs.length, 4);
  const a = db.active, cyr = cycle(), cy = cyr && !cyr.stale ? cyr : null;
  const days = Array.from({length:7}, (_, i) => { const d = new Date(wk); d.setDate(d.getDate() + i); return d; });
  return `
  <h1>${cap(fDate(now, {weekday:'long'}))}, ${fDate(now)}</h1>
  ${weekBar(wkW.length, S.goal, streak)}
  <div class="week">${days.map((d, i) => `<button class="wd ${trained.has(d.toDateString()) ? 'on' : ''} ${d > today ? 'fut' : ''} ${d.getTime() === today.getTime() ? 'today' : ''}" data-a="day" data-t="${d.getTime()}" aria-label="${fDate(d)}"><span>${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]}</span><b class="n">${d.getDate()}</b>${isPer(d) ? '<i class="cyc" aria-label="месячные"></i>' : cy && +d >= Math.max(cy.from, +today) && +d <= cy.to ? '<i class="cyc pre" aria-label="возможны месячные"></i>' : ''}</button>`).join('')}</div>
  ${cy && cy.from - today <= 7 * day && cy.to >= +today && !isPer(now) ? `<button class="cycn" data-a="day" data-t="${+today}">Цикл ожидается ${fRange(cy.from, cy.to)}. В эти дни веса можно взять полегче</button>` : ''}
  ${a ? `<button class="btn" data-a="openWo">Вернуться к тренировке</button>` : `<button class="btn" data-a="startMenu">Начать тренировку</button>`}
  ${notices(ios, standalone)}
  ${db.workouts.length ? `<div class="sec" style="margin-top:34px"><h2>В ${MONTHS_PREP[new Date().getMonth()]}</h2></div><div class="figs" style="margin-top:0;border:0;padding-top:4px">
    <div><b class="n">${mW.length}</b><span>${plural(mW.length, 'тренировка', 'тренировки', 'тренировок')}</span></div>
    <div><b class="n">${numU(vv, vu)}</b><span>поднято</span></div>
    <div><b class="n">${mW.reduce((x, w) => x + woPRs(w), 0)}</b><span>${plural(mW.reduce((x, w) => x + woPRs(w), 0), 'рекорд', 'рекорда', 'рекордов')}</span></div>
  </div>
  ${monthCard()}` : `<ol class="steps">
    <li><b>Выбери шаблон</b> ниже — и отметь, что делаешь сегодня.</li>
    <li><b>Отмечай подход</b> галочкой — таймер отдыха запустится сам.</li>
    <li><b>В следующий раз</b> увидишь прошлые веса и подсказку, сколько попробовать.</li>
  </ol><button class="more" data-a="cloudIn">Уже есть код копии? Вернуть данные</button>`}
  <div class="sec"><h2>Шаблоны</h2><button data-a="newTpl">Создать</button></div>
  <div class="list">${db.templates.map(t => `<div class="li tpl"><button class="grow" data-a="startTpl" data-id="${t.id}" style="min-width:0"><div class="t ell">${esc(t.name || 'Без названия')}</div><div class="s ell">${t.ex.length} ${plural(t.ex.length, 'упражнение', 'упражнения', 'упражнений')}${lastTpl(t) ? ' · ' + lastTpl(t) : ''}</div></button><button class="ib mut" data-a="tplEdit" data-id="${t.id}" aria-label="Изменить «${esc(t.name)}»">${ico('edit')}</button><button class="go" data-a="startTpl" data-id="${t.id}" aria-label="Начать «${esc(t.name)}»">${ico('play')}</button></div>`).join('') || `<p class="empty">Шаблон — это готовый список упражнений. Создай, чтобы начинать тренировку в одно касание.</p>`}</div>
  ${prs.length ? `<div class="sec"><h2>Последние рекорды</h2></div><div class="list">${prs.map(p => { const e = exById(p.ex); return `<button class="li" data-a="exInfo" data-id="${e.id}"><div class="grow"><div class="t ell">${esc(e.name)}</div><div class="s">${fDate(p.t)}</div></div><span class="v n">${fSet(p.s, e)}${PR}</span></button>`; }).join('')}</div>` : ''}
  ${db.workouts.length ? `<div class="sec"><h2>Активность</h2><span class="mut" style="font-size:14px">${db.workouts.length} ${plural(db.workouts.length, 'тренировка', 'тренировки', 'тренировок')}</span></div>
  ${heat()}` : ''}`;
}
// важные предупреждения про сохранность данных
function notices(ios, standalone) {
  const S = db.settings, out = [];
  if (loadProblem === 'restored') out.push(['warn', 'Данные были повреждены — восстановила последнюю автокопию. Проверь последние тренировки.', 'hideProblem']);
  if (loadProblem === 'broken') out.push(['warn', 'Сохранённые данные повреждены, копии нет. Если у тебя есть файл копии — восстанови его в профиле.', 'hideProblem']);
  if (ios && !standalone && S.hint) out.push(['info', 'Ты в Safari. Данные здесь и в приложении на экране «Домой» хранятся отдельно — пользуйся только приложением. Добавить: «Поделиться» → «На экран „Домой“».', 'hideHint']);
  const fresh14 = t => Date.now() - (t || 0) < 14 * 864e5, old = !fresh14(S.backup) && !(S.cloud && fresh14(cloudSt().t)), offer = !S.cloud && !S.cloudHide && db.workouts.length > 0;
  if (offer) out.push(['info', 'Все записи только на этом телефоне. Включи копию, и на новом телефоне они вернутся по коду.', 'hideCloud', 'cloud', 'Включить копию']);
  if (S.cloud && !S.cloudSaved) out.push(['info', 'Копия включена. Осталось сохранить код: без него её не открыть.', null, 'cloud', 'Показать код']);
  if (db.workouts.length >= 4 && old && !offer) out.push(['info', `${S.backup ? 'Последняя копия была давно' : 'У тебя ещё нет копии данных'}. Сохрани её в «Файлы» или iCloud — на случай смены телефона.`, null, 'export', 'Сохранить копию']);
  return out.map(([kind, text, hide, act, label]) => `<div class="notice ${kind}"><p>${text}</p>${act ? `<button class="btn sm" data-a="${act}">${label}</button>` : ''}${hide ? `<button class="ib" data-a="${hide}" aria-label="Скрыть">${ico('x')}</button>` : ''}</div>`).join('');
}
function monthCard() {
  const now = mKey(Date.now()), pk = now - 1;
  const prevHas = db.workouts.some(w => mKey(w.start) === pk);
  if (prevHas && db.settings.seenReport !== pk) return `<button class="mcard new" data-a="month" data-k="${pk}"><span class="grow"><span class="eyebrow">Готовы итоги</span><b>${MONTHS[pk % 12][0].toUpperCase() + MONTHS[pk % 12].slice(1)}: как ты прогрессировала</b></span>${ico('right')}</button>`;
  if (!db.workouts.length) return '';
  return `<button class="mcard" data-a="month" data-k="${now}"><span class="grow"><span class="eyebrow">Итоги месяца</span><b>${mName(now)} — разбор прогресса</b></span>${ico('right')}</button>`;
}
function lastTpl(t) {
  const w = db.workouts.find(w => w.tpl === t.id);
  if (!w) return '';
  const d = Math.round((dayStart(Date.now()) - dayStart(w.start)) / 864e5);
  return d === 0 ? 'сегодня' : d === 1 ? 'вчера' : d + ' ' + plural(d, 'день', 'дня', 'дней') + ' назад';
}
function heat() {
  const weeks = 18, today = dayStart(Date.now()), start = new Date(weekStart(today)); start.setDate(start.getDate() - (weeks - 1) * 7);
  const map = {};
  for (const w of db.workouts) { const k = dayStart(w.start).toDateString(); map[k] = (map[k] || 0) + woVol(w) + 1; }
  const vals = Object.values(map).sort((a, b) => a - b), q = p => vals[Math.floor(p * (vals.length - 1))] || 0;
  const t1 = q(.33), t2 = q(.66);
  let cells = '', months = [], lastM = -1;
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    if (i % 7 === 0 && d.getMonth() !== lastM) { months.push(d.toLocaleDateString('ru-RU', {month:'short'}).replace('.', '')); lastM = d.getMonth(); }
    const v = map[d.toDateString()] || 0;
    cells += `<i class="${!v ? '' : v <= t1 ? 'l1' : v <= t2 ? 'l2' : 'l3'}${d > today ? ' f' : ''}${d.getTime() === today.getTime() ? ' t' : ''}" data-a="day" data-t="${d.getTime()}"></i>`;
  }
  return `<div class="heat">${cells}</div><div class="heatm">${months.map(m => `<span>${m}</span>`).join('')}</div>`;
}

function vHist() {
  let out = `<div class="head"><h1>История</h1>${db.workouts.length ? `<button class="chipb" data-a="month">Итоги месяцев</button>` : ''}</div>`;
  if (!db.workouts.length) return out + `<p class="empty"><b>Пока пусто</b>Завершённые тренировки появятся здесь — с весами, подходами и рекордами.</p>`;
  const [tv, tu] = volParts(db.workouts.reduce((a, w) => a + woVol(w), 0));
  const hrs = Math.round(db.workouts.reduce((a, w) => a + (w.end - w.start), 0) / 3600e3);
  out += `<div class="figs" style="margin-top:0;border:0;padding:0"><div><b class="n">${db.workouts.length}</b><span>тренировок</span></div><div><b class="n">${numU(tv, tu)}</b><span>поднято</span></div><div><b class="n">${numU(hrs, 'ч')}</b><span>в зале</span></div></div>`;
  let m = '';
  for (const w of db.workouts) {
    const mm = fDate(w.start, {month:'long', year:'numeric'}).replace(' г.', '');
    if (mm !== m) { out += `<div class="month">${mm}</div>`; m = mm; }
    const prs = woPRs(w), [v, u] = volParts(woVol(w));
    out += `<button class="hrow" data-a="woInfo" data-id="${w.id}">
      <div class="d"><b class="n">${new Date(w.start).getDate()}</b><span>${fDate(w.start, {weekday:'short'})}</span></div>
      <div style="min-width:0"><h3 class="ell">${esc(w.name)}</h3>
      <div class="m">${isPer(w.start) ? '<span class="cyct" style="margin:0 6px 0 0">цикл</span>' : ''}${fDur(w.end - w.start)} · ${v} ${u}${prs ? '' : ` · ${woSets(w)} ${plural(woSets(w), 'подход', 'подхода', 'подходов')}`}${prs ? ` · <span class="acc">${prs} ${plural(prs, 'рекорд', 'рекорда', 'рекордов')}</span>` : ''}</div>
      ${w.items.slice(0, 4).map(it => { const e = exById(it.ex), ws = workSets(it), b = ws.reduce((x, s) => score(s, e.k) > score(x, e.k) ? s : x, ws[0] || it.sets[0]); return `<div class="x"><span class="ell">${esc(e.name)}</span><span class="n">${b ? fSet(b, e) : ''}</span></div>`; }).join('')}
      ${w.items.length > 4 ? `<div class="x mut">ещё ${w.items.length - 4}</div>` : ''}</div>
    </button>`;
  }
  return out;
}

const mineIds = () => { const ok = new Set(allEx().map(e => e.id)); return (db.settings.mine || MINE).filter(id => ok.has(id)); };
const isMine = id => mineIds().includes(id);
const GORDER = Object.keys(GROUPS);
const norm = t => t.toLowerCase().replace(/ё/g, 'е');
function exFiltered(q, g) {
  const words = norm(q).split(/\s+/).filter(Boolean), hit = e => { const n = norm(e.name + ' ' + GROUPS[e.g]); return words.every(w => n.includes(w)); };
  if (g === 'mine') return mineIds().map(exById).filter(hit);
  return allEx().filter(e => (g === 'all' || e.g === g) && hit(e));
}
// «Мои» сверху, остальные по группам мышц
function exSections(q, g) {
  if (q.trim() && g !== 'all' && !exFiltered(q, g).length) g = 'all'; // в выбранной группе нет — ищем среди всех
  const list = exFiltered(q, g);
  if (g !== 'all') return [[g === 'mine' ? '' : null, list]];
  const mine = mineIds().map(exById).filter(e => list.includes(e));
  const rest = list.filter(e => !isMine(e.id)).sort((a, b) => GORDER.indexOf(a.g) - GORDER.indexOf(b.g));
  const out = [];
  if (mine.length) out.push(['Мои упражнения', mine]);
  for (const k of GORDER) { const r = rest.filter(e => e.g === k); if (r.length) out.push([GROUPS[k], r]); }
  return out;
}
const filters = (cur, act) => `<div class="filters">${['mine', 'all', ...GORDER].map(g => `<button class="${cur === g ? 'on' : ''}" data-a="${act}" data-v="${g}">${g === 'mine' ? 'Мои' : g === 'all' ? 'Все' : GROUPS[g]}</button>`).join('')}</div>`;
function vEx() {
  return `<div class="head"><h1>Упражнения</h1><button class="ib" data-a="newEx" aria-label="Своё упражнение">${ico('plus')}</button></div>
  <label class="search">${ico('search')}<input id="q" type="search" placeholder="Найти упражнение" value="${esc(ui.q)}" autocomplete="off"></label>
  ${filters(ui.grp, 'grp')}
  <div id="exlist">${exList()}</div>`;
}
function exList() {
  const secs = exSections(ui.q, ui.grp);
  if (!secs.some(([, l]) => l.length)) return ui.grp === 'mine' && !ui.q ? `<p class="empty"><b>Здесь будут твои упражнения</b>Открой любое упражнение и нажми «Добавить в мои».</p>` : `<p class="empty"><b>Ничего не нашлось</b>Можно добавить своё упражнение.</p><button class="btn sec2" data-a="newEx" data-n="${esc(ui.q.trim())}">${ico('plus')} Создать «${esc(ui.q.trim())}»</button>`;
  const best = id => { let b = 0; for (const w of db.workouts) for (const it of w.items) if (it.ex === id) for (const s of workSets(it)) b = Math.max(b, s.w || 0); return b; };
  const row = e => { const b = e.k === 'w' ? best(e.id) : 0; return `<button class="li" data-a="exInfo" data-id="${e.id}"><div class="grow t ell">${esc(e.name)}</div>${e.v ? `<span class="vtag" aria-label="есть видео">${ico('play')}</span>` : ''}${b ? `<span class="v n">${fWt(b, e.id)}<small class="mut" style="font-family:Onest;font-size:13px;font-stretch:100%"> кг</small></span>` : ''}${ico('right', 'chev')}</button>`; };
  return secs.map(([h, l]) => (h ? `<div class="grp${h === 'Мои упражнения' ? ' mine' : ''}">${h}</div>` : '') + `<div class="${h ? '' : 'list'}">${l.map(row).join('')}</div>`).join('');
}

function vMe() {
  const S = db.settings, bw = [...db.body].sort((a, b) => a.t - b.t), lastBw = bw.at(-1);
  const diff = bw.length > 1 ? lastBw.v - bw[0].v : 0;
  const bk = S.backup ? fDate(S.backup, {day:'numeric', month:'short'}) : 'не было';
  const r = (k, v, a, extra = '', cls = '') => { const tag = a ? 'button' : 'div'; return `<${tag} class="set-r ${cls}" ${a ? `data-a="${a}"` : ''} ${extra}><span class="k">${k}</span>${v}</${tag}>`; };
  const restL = v => v ? (v < 60 ? v + ' с' : String(v / 60).replace('.', ',') + ' мин') : 'Выкл';
  return `<input class="namein" id="pname" placeholder="Как тебя зовут?" value="${esc(S.name)}" maxlength="24" enterkeyhint="done">
  <p class="mut" style="font-size:14px;margin-top:4px">${db.workouts.length ? `${db.workouts.length} ${plural(db.workouts.length, 'тренировка', 'тренировки', 'тренировок')} с ${fDate(db.workouts.at(-1).start, {day:'numeric', month:'long', year:'numeric'})}` : 'Первая тренировка впереди'}</p>
  <div class="sec"><h2>Состав тела</h2></div>
  ${ibProfileCard()}
  <div class="sec"><h2>Вес тела</h2><button data-a="addBw">Записать</button></div>
  ${lastBw ? `<div class="row" style="align-items:baseline;margin-top:6px"><b class="n" style="font-size:44px;line-height:1">${f1(lastBw.v)}</b><span class="mut">кг</span>${bw.length > 1 ? `<span class="n" style="font-size:18px;margin-left:6px">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${f1(Math.abs(diff))}</span><span class="mut" style="font-size:13px">с ${fDate(bw[0].t, {day:'numeric', month:'short'})}</span>` : ''}</div>` : ''}
  ${chart(bw.map(p => ({t:p.t, v:p.v})))}
  ${bw.length ? `<button class="more" data-a="bwAll">Все записи · ${bw.length}</button>` : ''}
  <div class="sec"><h2>Объёмы тела</h2><button data-a="measAdd">Записать</button></div>
  ${measRows()}
  ${cycleBlock()}
  <div class="sec"><h2>Тренировки</h2></div>
  <div class="group">
    ${r('Цель в неделю', `<span class="step"><button data-a="goal" data-v="-1" aria-label="Меньше">−</button><b class="n">${S.goal}</b><button data-a="goal" data-v="1" aria-label="Больше">+</button></span>`)}
    ${r('Отдых между подходами', `<span class="v">${restL(S.rest)}</span>`)}
    <div class="opts">${[0, 45, 60, 90, 120, 180, 240].map(v => `<button class="${S.rest === v ? 'on' : ''}" data-a="restDef" data-v="${v}">${restL(v)}</button>`).join('')}</div>
    ${r('Звук в конце отдыха', `<span class="tg ${S.sound ? 'on' : ''}"></span>`, 'tgl', 'data-v="sound"')}
    ${pushCan() ? r('Уведомление о конце отдыха', `<span class="tg ${pushOn() ? 'on' : ''}"></span>`, 'pushTgl') : ''}
    ${r('Не гасить экран', `<span class="tg ${S.wake ? 'on' : ''}"></span>`, 'tgl', 'data-v="wake"')}
  </div>
  <div class="sec"><h2>Оформление</h2></div>
  <div class="group">
    <div class="themes">${THEMES.map(([k, n, bg, tx, ac]) => `<button class="th ${(S.theme || 'auto') === k ? 'on' : ''}" style="background:${k === 'auto' ? `linear-gradient(225deg,#0B0C0E 26%,#FFFFFF 26%)` : bg};color:${k === 'auto' ? '#0F1013' : tx}" data-a="theme" data-v="${k}"><i><b style="background:${tx}"></b><b style="background:${ac}"></b></i><span>${n}</span></button>`).join('')}</div>
  </div>
  <div class="sec"><h2>Инструменты</h2></div>
  <div class="group">
    ${r('Калькулятор блинов', ico('right', 'chev mut'), 'plates')}
    ${r('Расчёт разового максимума', ico('right', 'chev mut'), 'orm')}
  </div>
  <div class="sec"><h2>Данные</h2></div>
  <div class="group">
    ${r('Копия на сервере', `<span class="v">${S.cloud ? (cloudSt().t ? fWhen(cloudSt().t) : 'ждёт связи') : 'выключена'}</span>`, 'cloud')}
    ${r('Сохранить копию в файл', `<span class="v">${bk}</span>`, 'export')}
    ${r('Восстановить из файла копии', '', 'import')}
    ${(b => b ? r('Вернуть автокопию', `<span class="v">${fDate(b.t, {day:'numeric', month:'short'})}</span>`, 'restoreBak') : '')((() => { try { return JSON.parse(ls(BAK) || 'null'); } catch { return null; } })())}
    ${r('Удалить все данные', '', 'wipe', '', 'red')}
  </div>
  <p class="foot">${S.cloud ? 'Всё хранится на этом телефоне, а зашифрованная копия — на сервере. Открыть её можно только по твоему коду.' : 'Всё хранится только на этом телефоне и сохраняется сразу. Раз в день приложение само делает автокопию. На случай потери телефона включи копию на сервере.'}</p>`;
}

// ---------- тренировка
const actBefore = () => db.active?.wid ? db.active.start : Infinity;
function newSets(ex, before = actBefore()) {
  const last = lastSession(ex, null, before);
  const n = last ? last.sets.length : 3;
  return Array.from({length:Math.max(1, Math.min(n, 10))}, (_, i) => ({w:null, r:null, d:false, wu:!!(last && last.sets[i] && last.sets[i].wu)}));
}
async function startWo(exIds, name, tpl, back) {
  if (db.active && !await ask(db.active.wid ? 'Ты редактируешь другую тренировку' : 'Уже идёт тренировка', db.active.wid ? 'Изменения в ней не сохранятся.' : `«${db.active.name}» удалится вместе с отмеченными подходами.`, db.active.wid ? 'Не сохранять и начать новую' : 'Удалить её и начать новую', 'Оставить как есть')) return;
  db.active = {start:Date.now(), name:name || defName(), tpl:tpl || null, items:exIds.map(ex => ({ex, sets:newSets(ex, back ? back.start : Infinity)})), restEnd:0, restTot:0};
  if (back) Object.assign(db.active, {wid:uid(), back:true, start:back.start, end:back.end, name:name || 'Тренировка'});
  clearSheets(); ui.woOpen = true; save(); render(); wake();
}
function defName() { const h = new Date().getHours(); return h < 12 ? 'Утренняя тренировка' : h < 17 ? 'Дневная тренировка' : 'Вечерняя тренировка'; }
function prevSet(ex, si) { const l = lastSession(ex, db.active?.wid, actBefore()); return l ? l.sets[si] || l.sets.at(-1) : null; }
function placeholder(it, si) {
  const p = prevSet(it.ex, si); if (p) return p;
  for (let i = si - 1; i >= 0; i--) { const s = it.sets[i]; if (s.r) return s; }
  return null;
}
function woStatHTML() {
  const a = db.active;
  const [v, u] = volParts(woVol({items:a.items.map(it => ({...it, sets:it.sets.filter(s => s.d)}))}));
  const done = a.items.reduce((x, it) => x + it.sets.filter(s => s.d && !s.wu).length, 0);
  return `<span><span class="n">${v}</span> ${u}</span><span><span class="n">${done}</span> ${plural(done, 'подход', 'подхода', 'подходов')}</span>`;
}
function vWo() {
  const a = db.active; if (!a) return '';
  return `<div class="wohd">
    <button class="ib" data-a="minWo" aria-label="Свернуть">${ico('down')}</button>
    <div class="clock n">${a.wid ? fDate(a.start) + `<small>${a.back ? 'задним числом' : 'редактирование'}</small>` : `<span data-clock>${fClock(Date.now() - a.start)}</span><small>идёт тренировка</small>`}</div>
    <div class="row" style="gap:2px">${a.wid ? '' : `<button class="ib" data-a="restStart" aria-label="Таймер отдыха">${ico('timer')}</button>`}<button class="btn sm" data-a="finish">${a.wid ? 'Сохранить' : 'Завершить'}</button></div>
  </div>
  <div class="wobody" id="wobody" data-sort="wo">
    <input class="woname" id="woname" value="${esc(a.name)}" maxlength="40" enterkeyhint="done" aria-label="Название тренировки">
    <div class="wostat" id="wostat">${woStatHTML()}</div>
    ${!a.wid && Date.now() - (a.last || a.start) > 3 * 3600e3 ? `<div class="notice"><p>${a.last ? `Последний подход был ${fDate(a.last)} в ${new Date(a.last).toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'})}.` : 'Тренировка начата давно.'} Забыла завершить? Лишнее время не посчитается.</p><button class="btn sm" data-a="finish">Завершить</button></div>` : ''}
    ${!a.wid && a.last && !db.settings.pushAsk && pushCan() && !pushOn() && Notification.permission !== 'denied' ? `<div class="notice"><p>Прислать уведомление, когда отдых закончится? Пригодится, если экран заблокирован.</p><button class="ib" data-a="pushNo" aria-label="Не нужно">${ico('x')}</button><button class="btn sm" data-a="pushTgl">Включить</button></div>` : ''}
    <button class="chipb cycb ${isPer(a.start) ? 'on' : ''}" data-a="perToggle" data-t="${a.start}">${isPer(a.start) ? ico('check') + 'Дни цикла — цели мягче' : ico('drop') + 'Отметить месячные'}</button>
    ${a.items.map((it, ei) => wex(it, ei)).join('')}
    ${!a.items.length ? `<p class="empty">Добавь упражнения — можно выбрать сразу несколько.</p>` : ''}
    <div class="acts" style="margin-top:30px">
      <button class="btn sec2" data-a="addEx">${ico('plus')} Добавить упражнения</button>
      <button class="btn del" data-a="cancelWo">${a.wid ? 'Отменить изменения' : 'Удалить тренировку'}</button>
    </div>
  </div>`;
}
// двойная прогрессия: все рабочие подходы на максимальном весе с одинаковыми повторами — прибавь вес, иначе добей повторы
// прошлый раз целиком: «30 × 10·10·9», если вес во всех рабочих подходах одинаковый
function wasStr(last, e) {
  const k = e.k, ws = workSets(last); if (!ws.length) return '';
  if (k === 't') return ws.map(x => x.r).join('·') + ' сек';
  const w = ws[0].w || 0;
  if (!ws.every(x => (x.w || 0) === w)) return '';
  return (k === 'bw' ? (w ? '+' + f1(w) + ' × ' : '') : fWt(w, e.id) + ' × ') + ws.map(x => x.r).join('·');
}
// оценка упражнения it.f: 1 легко, 2 нормально, 3 тяжело — сдвигает цель на следующий раз
const FEEL = {1:'Легко', 2:'Нормально', 3:'Тяжело'};
function suggest(last, e) {
  const k = e.k, f = last.f, ws = workSets(last); if (!ws.length) return '';
  const reps = r => r + '</span> ' + plural(r, 'повтор', 'повтора', 'повторов') + '<span>', maxR = Math.max(...ws.map(x => x.r || 0));
  const add = f === 3 ? 0 : f === 1 ? 2 : 1; // после тяжёлого — закрепить, после лёгкого — шаг больше
  if (k === 't') return maxR + add * 5 + ' сек';
  const top = Math.max(...ws.map(x => x.w || 0));
  if (k === 'bw') return top ? '+' + f1(top) + ' × ' + (maxR + add) : reps(maxR + add);
  if (!top) return reps(maxR + add);
  const at = ws.filter(x => x.w === top), lo = Math.min(...at.map(x => x.r)), hi = Math.max(...at.map(x => x.r));
  if (f === 3) return fWt(top, e.id) + ' × ' + Math.min(hi, lo + 1) + '</span> в каждом подходе<span>';
  if (f === 1 || (lo === hi && at.length > 1)) return fWt(wUp(top, e.id), e.id) + ' × ' + lo;
  return fWt(top, e.id) + ' × ' + hi + '</span> в каждом подходе<span>';
}
function wex(it, ei) {
  const e = exById(it.ex), k = e.k;
  const last = lastSession(it.ex, db.active.wid, actBefore()), base = lastClean(it.ex, db.active.wid, actBefore()) || last, per = isPer(db.active.start);
  const lb = last && (workSets(last).reduce((x, s) => score(s, k) > score(x, k) ? s : x, workSets(last)[0]) || last.sets[0]);
  let n = 0;
  return `<section class="wex" data-e="${ei}">
    <div class="hd"><span class="grip" aria-label="Зажми и перетащи">${ico('grip')}</span><button class="nm" data-a="exInfo" data-id="${e.id}"><h3>${esc(e.name)}</h3><small>${lb ? `Было <span class="n">${wasStr(last, e) || fSet(lb, e)}</span>${last.f && last.f !== 2 ? ' · было ' + FEEL[last.f].toLowerCase() : ''}${db.active.wid ? '' : per ? `<span class="goal">Дни цикла: держи вес или легче</span>` : (sg => sg ? `<span class="goal">Цель <span class="n">${sg}</span></span>` : '')(suggest(base, e))}` : GROUPS[e.g] + ' · первый раз'}</small></button>
      <button class="ib" data-a="exMenu" data-e="${ei}" aria-label="Действия с упражнением" style="margin-right:-8px">${ico('more')}</button></div>
    ${db.notes[e.id] ? `<button class="nt" data-a="note" data-id="${e.id}" aria-label="Изменить заметку">${ico('edit')}<span>${esc(db.notes[e.id])}</span></button>` : ''}
    <div class="sets">
      <div class="sh"><span></span><span>Прошлый</span><span>${k === 'bw' ? '+кг' : k === 't' ? '' : isPair(e.id) ? 'гантель' : 'кг'}</span><span>${k === 't' ? 'сек' : 'повт'}</span><span></span></div>
      ${it.sets.map((s, si) => { const p = prevSet(it.ex, si), ph = placeholder(it, si); if (!s.wu) n++;
        return `<div class="set ${s.d ? 'done' : ''} ${s.wu ? 'wu' : ''}${ui.fx === ei + ':' + si ? s.d ? ' just' + (s.pr ? ' rec' : '') : ' add' : ''}">
          <button class="sn n" data-a="setType" data-e="${ei}" data-s="${si}" aria-label="Разминка или рабочий">${s.wu ? 'Р' : n}</button>
          <button class="prev n" data-a="usePrev" data-e="${ei}" data-s="${si}">${p ? fSet(p, e) : '—'}${s.pr ? PR : ''}</button>
          ${k === 't' ? '<span class="na">—</span>' : `<input class="in n" inputmode="decimal" data-f="w" data-e="${ei}" data-s="${si}" value="${s.w == null ? '' : String(wView(s.w, e.id)).replace('.', ',')}" placeholder="${ph && ph.w != null ? fw(wView(ph.w, e.id)).replace(/\s/g, '') : k === 'bw' ? '0' : ''}" aria-label="${isPair(e.id) ? 'Вес одной гантели' : 'Вес'}">`}
          <input class="in n" inputmode="numeric" pattern="[0-9]*" data-f="r" data-e="${ei}" data-s="${si}" value="${s.r ?? ''}" placeholder="${ph && ph.r ? ph.r : ''}" aria-label="${k === 't' ? 'Секунды' : 'Повторы'}">
          <button class="ck" data-a="check" data-e="${ei}" data-s="${si}" aria-label="Подход выполнен">${ico('check')}</button>
        </div>`; }).join('')}
    </div>
    ${it.sets.every(s => s.d) && workSets(it).length ? `<div class="feel" role="group" aria-label="Как было?"><span>Как было?</span>${[1, 2, 3].map(f => `<button class="${it.f === f ? 'on' : ''}" aria-pressed="${it.f === f}" data-a="feel" data-e="${ei}" data-v="${f}">${FEEL[f]}</button>`).join('')}</div>` : ''}
    <div class="ft"><button data-a="addSet" data-e="${ei}">+ Подход</button>${it.sets.length > 1 ? `<button class="m" data-a="delSet" data-e="${ei}">Убрать последний</button>` : ''}</div>
  </section>`;
}
function woStatUpdate() { const el = $('#wostat'); if (db.active && el) el.innerHTML = woStatHTML(); }
function renderWo() {
  const el = $('#wo'), a = db.active;
  if (!a) { el.classList.remove('on'); setTimeout(() => { if (!db.active) el.innerHTML = ''; }, 450); return; }
  const top = $('#wobody')?.scrollTop || 0;
  el.innerHTML = vWo();
  $('#wobody').scrollTop = top;
  ui.fx = null;
  el.classList.toggle('on', ui.woOpen);
}
// забыла нажать «Завершить»: если после последнего подхода прошло больше 40 минут, конец — последний подход
const endOf = a => a.last ? (Date.now() - a.last > 40 * 60000 ? a.last + 60000 : Date.now()) : Math.min(Date.now(), Date.now() - a.start > 5 * 3600e3 ? a.start + 3600e3 : Infinity);
// вес не вписан, но серым подсказан прошлый — берём его, а не 0
function fillW(it, si) { const s = it.sets[si]; if (s.r > 0 && s.w == null && exById(it.ex).k !== 't') s.w = placeholder(it, si)?.w ?? 0; }
async function finish(sure) {
  const a = db.active; if (!a) return;
  const all = a.items.flatMap(it => it.sets), done = all.filter(s => s.d).length, open = all.filter(s => !s.d), filled = open.filter(s => s.r > 0).length;
  if (a.wid) {
    a.items.forEach(it => it.sets.forEach((_, si) => fillW(it, si)));
    const half = all.filter(s => s.w > 0 && !(s.r > 0)).length;
    if (half && !await ask('Не везде вписаны повторы', `${half} ${plural(half, 'подход', 'подхода', 'подходов')} без повторов не ${half === 1 ? 'сохранится' : 'сохранятся'}.`, 'Сохранить без них', 'Дописать', false)) return;
  } else if (!sure && open.length && (done || filled)) return openSheet({t:'fin', filled, done});
  const items = a.items.map(it => ({ex:it.ex, sets:it.sets.filter(s => s.r > 0 && (s.d || (a.wid && !s.off))).map(s => ({w:s.w || 0, r:s.r || 0, wu:!!s.wu, pr:!!s.pr})), ...(it.f && {f:it.f})})).filter(it => it.sets.length);
  if (!items.length) {
    if (await ask(a.wid ? 'Подходы не заполнены' : 'Ни один подход не отмечен', a.wid ? 'Сохранять пока нечего.' : 'Без подходов тренировка не сохранится.', a.wid ? 'Выйти без сохранения' : 'Удалить тренировку', 'Продолжить')) { db.active = null; ui.woOpen = false; save(); releaseWake(); render(); }
    return;
  }
  if (db.active !== a) return;
  const w = {id:a.wid || uid(), name:a.name.trim() || defName(), start:a.start, end:a.wid ? a.end : endOf(a), tpl:a.tpl, items};
  db.workouts = db.workouts.filter(x => x.id !== w.id); db.workouts.push(w); sortWo();
  recomputePR();
  db.active = null; ui.woOpen = false; save(); releaseWake(); cloudSoon(500);
  render();
  if (!a.wid) openSheet({t:'sum', id:w.id}); else toast(a.back ? `Тренировка за ${fDate(w.start)} добавлена` : 'Изменения сохранены');
}
function recomputePR() { // рекорды пересчитываются хронологически — правки и удаления не ломают отметки
  const best = {};
  for (const w of [...db.workouts].reverse()) for (const it of w.items) {
    const k = exById(it.ex).k; let top = null;
    for (const s of it.sets) { s.pr = false; if (!s.wu && (!top || score(s, k) > score(top, k))) top = s; }
    if (!top) continue;
    const sc = score(top, k); // одна отметка на упражнение за тренировку — лучший подход
    if (best[it.ex] !== undefined && sc > best[it.ex]) top.pr = true;
    best[it.ex] = Math.max(best[it.ex] ?? 0, sc);
  }
}

// ---------- таймер отдыха и звук
let ac;
function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} } // iPhone после сворачивания: 'interrupted'
function beep() {
  if (!db.settings.sound || !ac) return;
  [0, .2, .4].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d;
    o.type = 'sine'; o.frequency.value = i === 2 ? 1318 : 988;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.45, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); });
  navigator.vibrate?.([120, 80, 120]);
}
function startRest(sec) {
  const a = db.active; if (!a || !sec) return;
  a.restTot = sec; a.restEnd = Date.now() + sec * 1000; save(); tick();
}
function tick() {
  const a = db.active, now = Date.now(), r = $('#rest'); syncRest();
  if (!a) { r.classList.remove('on'); return; }
  if (!a.wid) document.querySelectorAll('[data-clock]').forEach(el => el.textContent = fClock(now - a.start));
  if (a.restEnd) {
    const left = a.restEnd - now;
    if (left <= 0) { a.restEnd = 0; save(); beep(); haptic(); toast('Отдых закончился'); r.classList.remove('on'); return; }
    if (!r.firstChild) r.innerHTML = `<div class="bar" id="rbar"></div><div class="t"><b class="n" id="rtime"></b><span>отдых</span></div>
      <button class="n" data-a="restAdd" data-v="-15" aria-label="Минус 15 секунд">−15</button><button class="n" data-a="restAdd" data-v="15" aria-label="Плюс 15 секунд">+15</button><button data-a="restSkip">Пропустить</button>`;
    $('#rtime').textContent = fClock(left + 999);
    $('#rbar').style.transform = 'scaleX(' + (1 - left / (a.restTot * 1000)).toFixed(4) + ')';
    r.classList.add('on'); r.classList.toggle('inwo', ui.woOpen);
  } else r.classList.remove('on');
}
setInterval(() => db.active && tick(), 1000);

// Уведомление о конце отдыха: сервер шлёт его в нужный момент, если приложение свёрнуто или экран заблокирован.
// Пока приложение на экране, за 4 секунды до конца отправка отменяется — хватает звука.
const VAPID = 'BAzkWxPhfio22iSkYcpf3_k0mMgKgJNq6ryzWmW5QGC7bsfbWbIDKIl4lpYQ5mYDZoeoe4lGYH3VCXTo_5E3YCo', PUSH = KEY + '.push'; // PUSH — про этот телефон, поэтому не в db
let pushSt = (() => { try { return JSON.parse(ls(PUSH) || 'null'); } catch { return null; } })(), sentRest = 0;
const pushCan = () => 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator;
const pushOn = () => !!pushSt && pushCan() && Notification.permission === 'granted';
function syncRest() {
  if (!pushOn()) return;
  const now = Date.now(), end = db.active?.restEnd || 0;
  if (end && end <= now) { sentRest = 0; return; } // уже ушло, отменять нечего
  const want = end && !(document.visibilityState === 'visible' && end - now < 4000) ? end : 0;
  if (want === sentRest) return;
  sentRest = want;
  fetch(API + '/rest', {method:'POST', keepalive:true, headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:pushSt.id, endpoint:pushSt.ep, sec:want ? (want - now) / 1000 : 0, n:now})}).catch(() => {});
}
async function pushSub() {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:Uint8Array.from(atob(VAPID.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))});
  pushSt = {id:pushSt?.id || hex(crypto.getRandomValues(new Uint8Array(16))), ep:sub.endpoint}; ls(PUSH, JSON.stringify(pushSt));
}

let wl = null, wlBusy = false;
const wantWake = () => db.active && !db.active.wid && db.settings.wake;
async function wake() { // одна блокировка за раз: иначе вторая остаётся висеть и экран не гаснет после тренировки
  if (!wantWake() || !('wakeLock' in navigator) || wl || wlBusy || document.visibilityState !== 'visible') return;
  wlBusy = true;
  try { const l = await navigator.wakeLock.request('screen'); if (!wantWake()) l.release(); else { wl = l; l.addEventListener('release', () => { if (wl === l) wl = null; }); } } catch {}
  wlBusy = false;
}
function releaseWake() { wl?.release().catch(() => {}); wl = null; }
let hidAt = 0, shownDay = new Date().toDateString();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { hidAt = Date.now(); syncRest(); return; }
  if (pushOn()) navigator.serviceWorker.ready.then(r => r.getNotifications()).then(l => l.forEach(n => n.close())).catch(() => {});
  // долго не открывали и ничего не начато — перезагрузка: свежая версия и сегодняшняя дата (данные уже сохранены)
  if (hidAt && Date.now() - hidAt > 3 * 3600e3 && !db.active && !ui.sheets.length) { location.reload(); return; }
  const day = new Date().toDateString();
  if (day !== shownDay) { shownDay = day; if (!/^(INPUT)$/.test(document.activeElement?.tagName || '')) render(); }
  wake(); tick(); cloudSoon(3000); if (ui.tab === 'me' || topS()?.t === 'ib') ibSync(true);
});

// ---------- шторки
const SH = {};
// ---------- итоги месяца
const mKey = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); };
const mStart = k => new Date(Math.floor(k / 12), k % 12, 1).getTime();
const MONTHS = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MONTHS_ACC = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MONTHS_PREP = ['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const mName = k => cap(MONTHS[k % 12]);
const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
const sgn = v => v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0';
// рост в %: у «своего веса» с добавкой score не пропорционален силе, считаем через условные 60 кг
function growth(k, a, b, sa, sb) {
  if (k === 'bw') { const f = x => (a.w || b.w) ? (60 + (x.w || 0)) * (1 + x.r / 30) : x.r; return pct(f(a), f(b)); }
  return pct(sa, sb);
}
const wStep = w => w >= 10 ? 2.5 : 1;
const wUp = (w, id) => isPair(id) ? (w / 2 + wStep(w / 2)) * 2 : w + wStep(w); // следующий вес
function monthData(k) {
  const a = mStart(k), b = mStart(k + 1);
  const ws = db.workouts.filter(w => w.start >= a && w.start < b);
  const prevAll = db.workouts.filter(w => w.start >= mStart(k - 1) && w.start < a);
  // незаконченный месяц сравниваем с теми же днями прошлого, а не с целым — иначе в начале месяца всегда «минус»
  const prev = k === mKey(Date.now()) ? prevAll.filter(w => w.start < mStart(k - 1) + (Date.now() - a)) : prevAll;
  const vol = ws.reduce((x, w) => x + woVol(w), 0), pvol = prev.reduce((x, w) => x + woVol(w), 0);
  const time = ws.reduce((x, w) => x + (w.end - w.start), 0);
  // прогресс: лучший подход месяца против лучшего за всё время до него
  const ex = {};
  for (const w of ws) for (const it of w.items) { const e = exById(it.ex), cl = !isPer(w.start); for (const st of workSets(it)) { const sc = score(st, e.k); if (!ex[it.ex] || sc > ex[it.ex].sc) ex[it.ex] = {sc, st, e, clean:(ex[it.ex] && ex[it.ex].clean) || cl}; else if (cl) ex[it.ex].clean = true; } }
  const prog = Object.entries(ex).map(([id, o]) => {
    let before = 0, bst = null;
    for (const w of db.workouts) if (w.start < a) for (const it of w.items) if (it.ex === id) for (const st of workSets(it)) { const sc = score(st, o.e.k); if (sc > before) { before = sc; bst = st; } }
    let fromStart = false;
    if (!before) { // первый месяц с упражнением: сравниваем с первой тренировкой месяца
      const ses = [...ws].reverse().filter(w => w.items.some(it => it.ex === id));
      if (ses.length > 1) { for (const st of workSets(ses[0].items.find(it => it.ex === id))) { const sc = score(st, o.e.k); if (sc > before) { before = sc; bst = st; } } fromStart = true; }
    }
    return {...o, id, before, bst, fromStart, p:before ? growth(o.e.k, o.st, bst, o.sc, before) : null};
  }).sort((x, y) => (y.p ?? -1e9) - (x.p ?? -1e9));
  const prs = []; ws.forEach(w => w.items.forEach(it => it.sets.forEach(st => st.pr && prs.push({e:exById(it.ex), st, t:w.start}))));
  const groups = {}; let total = 0;
  ws.forEach(w => w.items.forEach(it => { const n = workSets(it).length, g = exById(it.ex).g; groups[g] = (groups[g] || 0) + n; total += n; }));
  const dow = [0, 0, 0, 0, 0, 0, 0]; ws.forEach(w => dow[(new Date(w.start).getDay() + 6) % 7]++);
  const weeks = {}; ws.forEach(w => { const wk = weekStart(w.start); weeks[wk] = (weeks[wk] || 0) + 1; });
  const body = db.body.filter(x => x.t >= a && x.t < b).sort((x, y) => x.t - y.t);
  const perN = ws.filter(w => isPer(w.start)).length;
  return {k, a, b, ws, prev, prevAll, vol, pvol, time, prog, prs, perN, groups, total, dow, bestWeek:Math.max(0, ...Object.values(weeks)), body};
}
function monthKeys() {
  const now = mKey(Date.now());
  const first = db.workouts.length ? Math.min(now, mKey(db.workouts.at(-1).start)) : now;
  return Array.from({length:now - first + 1}, (_, i) => first + i);
}
SH.month = s => {
  const keys = monthKeys(), k = s.k ?? keys.at(-1), M = monthData(k), cur = k === mKey(Date.now());
  const idx = keys.indexOf(k);
  const withBase = M.prog.filter(x => x.p !== null), up = withBase.filter(x => x.p > 0);
  const [v, u] = volParts(M.vol), vp = M.prev.length ? pct(M.vol, M.pvol) : null, cp = M.ws.length - M.prev.length;
  const head = !M.ws.length ? (cur ? 'Месяц только начинается' : 'В этом месяце тренировок не было')
    : !withBase.length ? 'Точка отсчёта'
    : withBase.every(x => x.fromStart) ? (up.length ? `Первый месяц: рост в ${up.length} из ${withBase.length} ${plural(withBase.length, 'упражнения', 'упражнений', 'упражнений')}` : 'Первый месяц — точка отсчёта')
    : up.length ? `Сильнее в ${up.length} из ${withBase.length} ${plural(withBase.length, 'упражнения', 'упражнений', 'упражнений')}`
    : 'Месяц на удержание формы';
  const sub = !M.ws.length ? (cur ? 'После первой тренировки здесь появится разбор.' : 'Бывает. Главное — вернуться.')
    : !withBase.length ? 'Первый месяц с этими упражнениями. В следующем будет с чем сравнить.'
    : up.length ? `Лучший рост — ${esc(up[0].e.name)}: ${sgn(up[0].p)}%${up[0].fromStart ? ' с первой тренировки' : ''}.`
    : 'Веса держатся на уровне. Попробуй добавить повтор или 2,5 кг в ключевых упражнениях.';
  const days = new Date(M.b - 1).getDate(), off = (new Date(M.a).getDay() + 6) % 7;
  const trained = new Set(M.ws.map(w => new Date(w.start).getDate()));
  const DOW = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
  const topDow = M.dow.indexOf(Math.max(...M.dow));
  const maxG = Math.max(1, ...Object.values(M.groups));
  const bodyD = M.body.length > 1 ? M.body.at(-1).v - M.body[0].v : null;
  // цели — из данных, а не общие слова
  const goals = [];
  const tg = cur ? M.prevAll.length : M.ws.length; // текущий месяц обгоняет прошлый, прошедший — цель для следующего
  if (tg && (!cur || M.ws.length <= tg)) goals.push(`<b class="n">${tg + 1}</b> ${plural(tg + 1, 'тренировка', 'тренировки', 'тренировок')} — на одну больше, чем в ${MONTHS_PREP[(cur ? k + 11 : k) % 12]}`);
  for (const x of M.prog.filter(x => x.e.k === 'w' && x.st.w).slice(0, 2)) goals.push(`${esc(x.e.name)}: <b class="n">${fWt(wUp(x.st.w, x.id), x.id)} × ${x.st.r}</b> вместо <span class="n">${fSet(x.st, x.e)}</span>`);
  for (const x of withBase.filter(x => x.p <= 0 && x.clean).slice(0, 1)) goals.push(`${esc(x.e.name)}: вес стоит — добавь подход или +1 повтор`);
  const hrs = M.time / 3600e3;
  return `<div class="mhead"><button class="ib" data-a="mNav" data-v="-1" ${idx > 0 ? '' : 'style="visibility:hidden"'} aria-label="Предыдущий месяц">${ico('left')}</button>
    <div><span class="eyebrow">Итоги месяца</span><h3>${mName(k)} ${Math.floor(k / 12)}</h3></div>
    <button class="ib" data-a="mNav" data-v="1" ${idx < keys.length - 1 ? '' : 'style="visibility:hidden"'} aria-label="Следующий месяц">${ico('right')}</button></div>
  <div class="mhero"><h2>${head}</h2><p>${sub}</p></div>
  <div class="figs" style="margin-top:22px">
    <div><b class="n">${M.ws.length}</b><span>${plural(M.ws.length, 'тренировка', 'тренировки', 'тренировок')}${M.prev.length ? ` <em class="${cp >= 0 ? 'up' : 'dn'}">${sgn(cp)}</em>` : ''}</span></div>
    <div><b class="n">${numU(v, u)}</b><span>поднято${vp !== null ? ` <em class="${vp >= 0 ? 'up' : 'dn'}">${sgn(vp)}%</em>` : ''}</span></div>
    <div><b class="n">${numU(hrs < 10 ? f1(hrs) : Math.round(hrs), 'ч')}</b><span>в зале</span></div>
  </div>
  ${M.prev.length ? `<p class="note" style="margin-top:10px">${cur ? 'В сравнении с теми же днями месяца' : 'В сравнении с месяцем'} «${MONTHS_ACC[(k + 11) % 12]}»</p>` : ''}
  ${M.prog.length ? `<div class="sec"><h2>Прогресс в упражнениях</h2></div><div class="list">${M.prog.slice(0, 10).map(x => `<button class="mrow" data-a="exInfo" data-id="${x.id}">
      <div class="row"><span class="grow t ell">${esc(x.e.name)}</span>${x.p === null ? '<span class="tagn">новое</span>' : `<b class="n pc ${x.p > 0 ? 'acc' : 'mut'}">${sgn(x.p)}%</b>`}</div>
      <div class="s n">${x.bst ? fSet(x.bst, x.e) + '  →  ' : ''}${fSet(x.st, x.e)}</div>
      ${x.p !== null ? `<i class="mbar"><b style="width:${Math.min(100, Math.max(4, 50 + x.p * 2.5))}%"></b></i>` : ''}
    </button>`).join('')}</div>` : ''}
  ${M.prs.length ? `<div class="sec"><h2>Рекорды месяца</h2><span class="n acc" style="font-size:24px">${M.prs.length}</span></div><div class="list">${M.prs.slice(0, 8).map(p => `<div class="li" style="min-height:52px"><div class="grow"><div class="t ell">${esc(p.e.name)}</div><div class="s">${fDate(p.t)}</div></div><span class="v n">${fSet(p.st, p.e)}${PR}</span></div>`).join('')}</div>` : ''}
  ${M.ws.length ? `<div class="sec"><h2>Регулярность</h2></div>
  <div class="mcal">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => `<span>${d}</span>`).join('')}${'<i></i>'.repeat(off)}${Array.from({length:days}, (_, i) => `<b class="n ${trained.has(i + 1) ? 'on' : ''}${isPer(new Date(M.a).setDate(i + 1)) ? ' cy' : ''}" data-a="day" data-t="${new Date(M.a).setDate(i + 1)}">${i + 1}</b>`).join('')}</div>
  <p class="note" style="margin-top:12px">Чаще всего — ${DOW[topDow]}. Лучшая неделя: ${M.bestWeek} ${plural(M.bestWeek, 'тренировка', 'тренировки', 'тренировок')}.${M.perN ? ` В дни цикла: ${M.perN} — они не тянут прогресс вниз.` : ''}</p>` : ''}
  ${M.total ? `<div class="sec"><h2>Нагрузка по группам</h2><span class="mut" style="font-size:14px">${M.total} ${plural(M.total, 'подход', 'подхода', 'подходов')}</span></div>
  ${GORDER.filter(g => M.groups[g]).sort((x, y) => M.groups[y] - M.groups[x]).map(g => `<div class="gbar"><span>${GROUPS[g]}</span><i class="mbar"><b style="width:${M.groups[g] / maxG * 100}%"></b></i><span class="n">${Math.round(M.groups[g] / M.total * 100)}%</span></div>`).join('')}` : ''}
  ${bodyD !== null ? `<div class="sec"><h2>Вес тела</h2></div><div class="row" style="align-items:baseline"><b class="n" style="font-size:30px">${f1(M.body[0].v)} → ${f1(M.body.at(-1).v)}</b><span class="mut">кг</span><span class="n" style="font-size:18px;margin-left:auto">${bodyD > 0 ? '+' : bodyD < 0 ? '−' : ''}${f1(Math.abs(bodyD))}</span></div>` : ''}
  ${goals.length ? `<div class="sec"><h2>${cur ? 'Чтобы закончить месяц сильно' : 'Цели на ' + MONTHS_ACC[(k + 1) % 12]}</h2></div><ol class="goals">${goals.map(g => `<li>${g}</li>`).join('')}</ol>` : ''}`;
};

SH.start = () => { const w = db.workouts[0], ts = db.templates.filter(t => t.ex.length); return `<div class="shd"><h3>Новая тренировка</h3></div>
  ${ts.length ? `<div class="list">${ts.map(t => `<button class="li" data-a="startTpl" data-id="${t.id}"><div class="grow" style="min-width:0"><div class="t ell">${esc(t.name || 'Без названия')}</div><div class="s ell">${t.ex.map(id => exById(id).name).join(', ')}</div></div><span class="go">${ico('play')}</span></button>`).join('')}</div>` : ''}
  <div class="acts">${w ? `<button class="btn sec2" data-a="repeat" data-id="${w.id}"><span class="ell">Повторить «${esc(w.name)}», ${fDate(w.start, {day:'numeric', month:'short'})}</span></button>` : ''}
  <button class="btn sec2" data-a="startEmpty">Выбрать упражнения по ходу</button>
  <button class="btn link" data-a="backOpen">Записать прошедшую тренировку</button></div>`; };

// видео девушки (Pexels/Mixkit) или два кадра фото, сменяющие друг друга
function media(e) {
  if (e.v) return `<div class="photo vid"><video src="vid/${e.v}.mp4" poster="vid/${e.v}.jpg" autoplay muted loop playsinline preload="auto" onloadedmetadata="this.parentNode.classList.toggle('tall', this.videoHeight > this.videoWidth)"></video></div>`;
  if (e.p) return `<div class="photo"><img src="img/${e.p}_0.jpg" alt=""><img src="img/${e.p}_1.jpg" alt=""></div>`;
  return '';
}
SH.ex = s => {
  const e = exById(s.id), k = e.k, ses = exSessions(e.id);
  const mode = s.mode || (k === 'w' ? 'e1' : 'reps');
  const pts = ses.map(x => ({t:x.t, m:x.per, v:mode === 'e1' ? wView(x.best, e.id) : mode === 'w' ? wView(x.maxW, e.id) : mode === 'vol' ? x.vol : x.reps}));
  const best = ses.reduce((a, x) => Math.max(a, x.maxW), 0), b1 = ses.reduce((a, x) => Math.max(a, k === 'w' ? x.best : 0), 0);
  const maxR = ses.reduce((a, x) => Math.max(a, x.reps), 0);
  const tabs = k === 'w' ? [['e1', 'Сила'], ['w', 'Вес'], ['vol', 'Объём']] : [['reps', k === 't' ? 'Время' : 'Повторы'], ['w', 'Доп. вес']];
  const fig = (v, u, l) => `<div><b class="n">${v === '—' ? v : numU(v, u)}</b><span>${l}</span></div>`;
  const custom = e.id.startsWith('c_');
  const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.name + ' техника выполнения');
  return `${media(e)}
  <div class="shd"><div><h3>${esc(e.name)}</h3><p>${GROUPS[e.g]}${custom ? ' · своё упражнение' : ''}</p></div></div>
  ${e.cue ? `<p class="cue">${esc(e.cue)}</p>` : ''}
  <div class="exacts"><button class="chipb ${isMine(e.id) ? 'on' : ''}" data-a="toggleMine" data-id="${e.id}">${isMine(e.id) ? ico('check') + 'В моих' : ico('plus') + 'Добавить в мои'}</button><a class="chipb" href="${yt}" target="_blank" rel="noopener">${ico('play')}Видео с техникой</a>${db.notes[e.id] ? '' : `<button class="chipb" data-a="note" data-id="${e.id}">${ico('edit')}Заметка</button>`}</div>
  ${db.notes[e.id] ? `<button class="nt" data-a="note" data-id="${e.id}" aria-label="Изменить заметку">${ico('edit')}<span>${esc(db.notes[e.id])}</span></button>` : ''}
  ${canPair(e) ? `<div class="lab2">Какой вес вписываешь</div><div class="seg" style="margin-top:0"><button class="${isPair(e.id) ? '' : 'on'}" data-a="pair" data-id="${e.id}" data-v="0">Общий</button><button class="${isPair(e.id) ? 'on' : ''}" data-a="pair" data-id="${e.id}" data-v="1">Одной гантели</button></div>${isPair(e.id) ? '<p class="note">Вторую гантель приложение прибавит само</p>' : ''}` : ''}
  <div class="figs" style="margin-top:22px">
    ${k === 'w' ? fig(best ? fw(wView(best, e.id)) : '—', 'кг', isPair(e.id) ? 'лучшая гантель' : 'лучший вес') + fig(b1 ? f1(wView(b1, e.id)) : '—', 'кг', 'хватит на 1 раз') : k === 't' ? fig(maxR || '—', 'с', 'лучшее время') + fig(best ? '+' + f1(best) : '—', 'кг', 'доп. вес') : fig(maxR || '—', '', 'макс. повторов') + fig(best ? '+' + f1(best) : '—', 'кг', 'доп. вес')}
    ${fig(ses.length, '', plural(ses.length, 'тренировка', 'тренировки', 'тренировок'))}
  </div>
  <div class="seg">${tabs.map(([v, l]) => `<button class="${mode === v ? 'on' : ''}" data-a="exMode" data-v="${v}">${l}</button>`).join('')}</div>
  <p class="note segn">${{e1:'Сколько ты подняла бы на 1 повтор — расчёт по лучшему подходу', w:k === 'w' ? 'Самый тяжёлый вес за тренировку' : 'Дополнительный вес', vol:isPair(e.id) ? 'Обе гантели × повторы за тренировку' : 'Вес × повторы, всё вместе за тренировку', reps:k === 't' ? 'Самый долгий подход, секунды' : 'Больше всего повторов за подход'}[mode]}</p>
  ${chart(pts)}
  ${db.active && !db.active.items.some(i => i.ex === e.id) ? `<button class="btn" data-a="addOne" data-id="${e.id}" style="margin-top:18px">Добавить в тренировку</button>` : ''}
  ${ses.length ? `<div class="sec" style="margin-top:30px"><h2>Все подходы</h2></div><div class="list">${[...ses].reverse().slice(0, 30).map(x => `<button class="li" data-a="woInfo" data-id="${x.wid}" style="align-items:flex-start"><div class="grow"><div class="t">${fDate(x.t, {day:'numeric', month:'long', year:'numeric'})}${x.per ? '<span class="cyct">цикл</span>' : ''}</div><div class="s n" style="font-size:16px;margin-top:3px;color:var(--tx)">${x.sets.filter(st => !st.wu).map(st => fSet(st, e) + (st.pr ? PR : '')).join('<span class="mut">  ·  </span>')}</div></div></button>`).join('')}</div>` : ''}
  ${custom ? `<button class="btn del" data-a="delEx" data-id="${e.id}" style="margin-top:14px">Удалить упражнение</button>` : ''}`;
};

SH.tplStart = s => {
  const t = db.templates.find(x => x.id === s.id); if (!t) return '';
  s.sel = s.sel.filter(id => t.ex.includes(id));
  const last = t.ex.length > 5 && db.workouts.some(w => w.tpl === t.id);
  return `<div class="shd"><div><h3>${esc(t.name)}</h3><p>${s.back ? 'Что было на тренировке?' : 'Что делаешь сегодня?'}${last ? ' Отмечено то, что было в прошлый раз.' : ''}</p></div><button class="btn sm sec2" data-a="tsAll">${s.sel.length === t.ex.length ? 'Снять все' : 'Все'}</button></div>
  ${t.ex.map(id => { const e = exById(id), l = lastSession(id); const b = l && workSets(l).reduce((x, st) => score(st, e.k) > score(x, e.k) ? st : x, workSets(l)[0]);
    return `<button class="pick ${s.sel.includes(id) ? 'on' : ''}" data-a="tsT" data-id="${id}"><div class="grow"><div style="font-size:16.5px;font-weight:500">${esc(e.name)}</div><div class="mut" style="font-size:13.5px">${b ? 'В прошлый раз <span class="n" style="font-size:15px">' + fSet(b, e) + '</span>' : GROUPS[e.g]}</div></div><span class="cb">${ico('check')}</span></button>`; }).join('')}
  <button class="btn link" data-a="tplEdit" data-id="${t.id}">Изменить шаблон</button>
  <div class="stick"><button class="btn" data-a="tsGo" ${s.sel.length ? '' : 'disabled'}>${s.sel.length ? `Начать · ${s.sel.length} ${plural(s.sel.length, 'упражнение', 'упражнения', 'упражнений')}` : 'Отметь упражнения'}</button></div>`;
};
SH.day = s => {
  const ws = db.workouts.filter(w => dayStart(w.start).getTime() === s.d);
  const per = isPer(s.d), nextFree = [1, 2, 3, 4].filter(i => !isPer(s.d + i * 864e5 + 3600e3)).length;
  return `<div class="shd"><div><h3>${cap(fDate(s.d, {weekday:'long', day:'numeric', month:'long'}))}</h3><p>${ws.length ? ws.length + ' ' + plural(ws.length, 'тренировка', 'тренировки', 'тренировок') : 'Тренировок не было'}</p></div></div>
  <div class="group" style="margin-bottom:22px"><button class="set-r" data-a="perToggle" data-t="${s.d}"><span class="k">Месячные</span><span class="tg ${per ? 'on' : ''}"></span></button>
  ${per && nextFree ? `<button class="set-r" data-a="perFill" data-t="${s.d}"><span class="k acc">Отметить ещё 4 дня</span></button>` : ''}</div>
  ${ws.length ? `<div class="list">${ws.map(w => `<button class="li" data-a="woInfo" data-id="${w.id}"><div class="grow"><div class="t ell">${esc(w.name)}</div><div class="s">${new Date(w.start).toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'})} · ${fDur(w.end - w.start)} · ${volParts(woVol(w)).join(' ')}</div></div>${ico('right', 'chev')}</button>`).join('')}</div>` : ''}
  <div class="sec" style="margin-top:${ws.length ? 30 : 4}px"><h2>Добавить тренировку за этот день</h2></div>
  <div class="backrow"><label><span class="lab3">Начало</span><input id="daytime" class="field n" type="time" value="${s.time}"></label>
    <div><span class="lab3">Длилась</span><div class="opts" style="padding:0">${[30, 45, 60, 75, 90, 120].map(v => `<button class="${s.dur === v ? 'on' : ''}" data-a="dayDur" data-v="${v}">${v % 60 ? v + ' мин' : v / 60 + ' ч'}</button>`).join('')}</div></div></div>
  <div class="list" style="margin-top:16px">${db.templates.filter(t => t.ex.length).map(t => `<button class="li" data-a="backTpl" data-id="${t.id}"><div class="grow"><div class="t ell">${esc(t.name || 'Без названия')}</div><div class="s">${t.ex.length} ${plural(t.ex.length, 'упражнение', 'упражнения', 'упражнений')}</div></div><span class="go">${ico('plus')}</span></button>`).join('')}
  <button class="li" data-a="backEmpty"><div class="grow t">Пустая — выберу упражнения сама</div><span class="go">${ico('plus')}</span></button></div>
  <p class="note" style="margin-top:12px">Дальше просто впиши вес и повторы — подходы отметятся сами.</p>`;
};
const isoDay = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }; // местная дата, не UTC
SH.backDate = () => `<div class="shd"><div><h3>Тренировка задним числом</h3><p>Выбери день, когда она была</p></div></div>
  <input id="backdate" class="field" type="date" max="${isoDay(Date.now())}" value="${isoDay(Date.now() - 864e5)}">
  <button class="btn" data-a="backPick" style="margin-top:6px">Дальше</button>`;
SH.wo = s => {
  const w = db.workouts.find(x => x.id === s.id); if (!w) return '<p class="empty">Тренировка удалена</p>';
  const [v, u] = volParts(woVol(w));
  return `<div class="shd"><div><h3>${esc(w.name)}</h3><p>${cap(fDate(w.start, {weekday:'long', day:'numeric', month:'long'}))}, ${new Date(w.start).toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'})}</p></div></div>
  <div class="figs" style="margin-top:0;border:0;padding:0"><div><b class="n">${numU(Math.max(1, Math.round((w.end - w.start) / 60000)), 'мин')}</b><span>время</span></div><div><b class="n">${numU(v, u)}</b><span>поднято</span></div><div><b class="n">${woPRs(w)}</b><span>рекордов</span></div></div>
  ${w.items.map(it => { const e = exById(it.ex); let n = 0; return `<section class="wex"><button class="row" data-a="exInfo" data-id="${e.id}" style="width:100%;margin-bottom:6px"><h3 class="grow" style="font-size:17px;font-weight:500">${esc(e.name)}</h3>${it.f ? `<span class="mut" style="font-size:14px">${FEEL[it.f].toLowerCase()}</span>` : ''}${ico('right', 'chev mut')}</button>
    ${it.sets.map(st => `<div class="row" style="height:34px;border-top:1px solid var(--line)"><span class="n" style="width:22px;color:${st.wu ? 'var(--acc)' : 'var(--mut)'}">${st.wu ? 'Р' : ++n}</span><span class="grow n" style="font-size:18px">${fSet(st, e)}${st.pr ? PR : ''}</span></div>`).join('')}</section>`; }).join('')}
  <div class="acts h" style="margin-top:28px"><button class="btn sec2" data-a="repeat" data-id="${w.id}">Повторить</button><button class="btn sec2" data-a="editWo" data-id="${w.id}">Изменить</button></div>
  <div class="acts" style="margin-top:6px"><button class="btn link" data-a="saveTpl" data-id="${w.id}">Сохранить как шаблон</button><button class="btn del" data-a="delWo" data-id="${w.id}">Удалить тренировку</button></div>`;
};

SH.pick = s => `<div class="shd"><h3>${s.mode === 'tpl' ? 'Упражнения шаблона' : 'Добавить упражнения'}</h3><button class="ib" data-a="newEx" aria-label="Своё упражнение" style="margin:-6px -8px 0 0">${ico('plus')}</button></div>
  <label class="search">${ico('search')}<input id="pq" type="search" placeholder="Найти упражнение" value="${esc(s.q || '')}" autocomplete="off"></label>
  ${filters(s.g || 'mine', 'pgrp')}
  <div id="plist">${pickList(s)}</div>
  <div class="stick"><button class="btn" data-a="pickDone" ${s.sel.length ? '' : 'disabled'}>${pickLabel(s)}</button></div>`;
const pickLabel = s => s.sel.length ? `Добавить ${s.sel.length} ${plural(s.sel.length, 'упражнение', 'упражнения', 'упражнений')}` : 'Выбери упражнения';
function pickList(s) {
  const secs = exSections(s.q || '', s.g || 'mine');
  const row = e => `<button class="pick ${s.sel.includes(e.id) ? 'on' : ''}" data-a="pickT" data-id="${e.id}"><div class="grow"><div style="font-size:16.5px;font-weight:500">${esc(e.name)}</div><div class="mut" style="font-size:13.5px">${GROUPS[e.g]}</div></div><span class="cb">${ico('check')}</span></button>`;
  return secs.map(([h, l]) => (h ? `<div class="grp${h === 'Мои упражнения' ? ' mine' : ''}">${h}</div>` : '') + l.map(row).join('')).join('') || ((s.q || '').trim() ? `<p class="empty"><b>Ничего не нашлось</b>Можно добавить своё упражнение.</p><button class="btn sec2" data-a="newEx" data-n="${esc(s.q.trim())}">${ico('plus')} Создать «${esc(s.q.trim())}»</button>` : '<p class="empty">Здесь пока пусто. Открой «Все».</p>');
}

SH.sum = s => {
  const w = db.workouts.find(x => x.id === s.id); if (!w) return '';
  const prs = []; w.items.forEach(it => it.sets.forEach(st => st.pr && prs.push({e:exById(it.ex), st})));
  const [v, u] = volParts(woVol(w));
  // сравнение с прошлым разом: та же тренировка (шаблон или название) и каждое упражнение отдельно
  const per = isPer(w.start);
  const prev = db.workouts.find(x => x.start < w.start && !isPer(x.start) && (w.tpl ? x.tpl === w.tpl : x.name === w.name));
  const same = prev && prev.items.length === w.items.length && w.items.every(it => prev.items.some(i => i.ex === it.ex));
  const dv = same ? pct(woVol(w), woVol(prev)) : null;
  let better = 0, cmp = 0;
  for (const it of w.items) {
    const e = exById(it.ex), before = db.workouts.find(x => x.start < w.start && !isPer(x.start) && x.items.some(i => i.ex === it.ex)); if (!before) continue;
    const best = arr => Math.max(0, ...workSets(arr).map(st => score(st, e.k)));
    cmp++; if (best(it) > best(before.items.find(i => i.ex === it.ex))) better++;
  }
  const wk = db.workouts.filter(x => x.start >= weekStart(w.start)).length, goal = db.settings.goal;
  const head = db.workouts.length === 1 ? 'Первая тренировка в дневнике' : prs.length ? `${prs.length} ${plural(prs.length, 'новый рекорд', 'новых рекорда', 'новых рекордов')}` : better ? `Сильнее в ${better} из ${cmp} ${plural(cmp, 'упражнения', 'упражнений', 'упражнений')}` : dv > 0 ? 'Больше, чем в прошлый раз' : per ? 'Ты пришла — и это главное' : cmp ? 'Держишь уровень' : 'Тренировка засчитана';
  return `<div class="sum"><p class="mut" style="font-size:15px">Сохранено · ${db.workouts.length}-я тренировка</p>
    <h2 class="sumh">${head}</h2>
    <div class="big n" style="margin-top:18px">${v}<small>${u}</small></div><p class="mut" style="font-size:14px">поднято за тренировку${dv > 0 ? ` · <span class="acc">${sgn(dv)}%</span> к прошлому разу` : ''}</p></div>
  <div class="figs"><div><b class="n">${numU(Math.max(1, Math.round((w.end - w.start) / 60000)), 'мин')}</b><span>время</span></div><div><b class="n">${woSets(w)}</b><span>подходов</span></div><div><b class="n">${wk}/${goal}</b><span>${wk >= goal ? 'цель недели выполнена' : 'цель недели'}</span></div></div>
  ${per ? '<p class="note cycnote">Дни цикла: сила в это время обычно ниже — это физиология, не откат. Такие тренировки не участвуют в сравнениях и целях, прогресс не страдает.</p>' : ''}
  <p class="note" style="margin-top:12px">${wk >= goal ? 'Цель недели выполнена. Всё, что дальше, — сверх плана.' : `Ещё ${goal - wk} ${plural(goal - wk, 'тренировка', 'тренировки', 'тренировок')} — и неделя закрыта.`}</p>
  ${prs.length ? `<div class="sec" style="margin-top:30px"><h2>Новые рекорды</h2></div><div class="list">${prs.map(p => `<div class="li"><div class="grow t ell">${esc(p.e.name)}</div><span class="v n">${fSet(p.st, p.e)}${PR}</span></div>`).join('')}</div>` : ''}
  <div class="acts"><button class="btn" data-a="close">Готово</button>${w.tpl ? '' : `<button class="btn link" data-a="saveTpl" data-id="${w.id}">Сохранить как шаблон</button>`}</div>`;
};

SH.text = s => `<div class="shd"><div><h3>${esc(s.title)}</h3>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div></div>
  <input class="field ${s.numeric ? 'n' : ''}" id="tx" value="${esc(s.value ?? '')}" placeholder="${esc(s.ph || '')}" ${s.numeric ? 'inputmode="decimal" style="font-size:24px"' : ''} maxlength="${s.max || 40}" enterkeyhint="done">
  <button class="btn" data-a="textOk" style="margin-top:6px">Сохранить</button>`;

SH.tpl = s => {
  const t = db.templates.find(x => x.id === s.id); if (!t) return '';
  return `<input class="namein" id="tplname" value="${esc(t.name)}" placeholder="Название шаблона" maxlength="40" style="margin:6px 0 18px">
  <div class="list" data-sort="tpl">${t.ex.map((id, i) => `<div class="li" data-e="${i}" style="min-height:52px"><span class="grip" aria-label="Зажми и перетащи">${ico('grip')}</span><div class="grow t ell">${esc(exById(id).name)}</div><button class="ib" data-a="tplRm" data-i="${i}" aria-label="Убрать" style="margin-right:-8px">${ico('x')}</button></div>`).join('') || '<p class="empty">В шаблоне пока нет упражнений.</p>'}</div>
  <button class="btn link" data-a="tplAdd" style="margin-top:6px">+ Добавить упражнения</button>
  <div class="acts"><button class="btn" data-a="startTpl" data-id="${t.id}" ${t.ex.length ? '' : 'disabled'}>Начать тренировку</button><button class="btn del" data-a="tplDel">Удалить шаблон</button></div>`;
};

// вопрос с понятными кнопками; закрытие шторки = «нет»
const ask = (title, text, ok, no = 'Отмена', red = true) => new Promise(res => openSheet({t:'ask', title, text, ok, no, red, res}));
SH.ask = s => `<div class="askb"><h3>${esc(s.title)}</h3>${s.text ? `<p>${esc(s.text)}</p>` : ''}</div>
  <div class="acts"><button class="btn ${s.red ? 'danger' : ''}" data-a="askOk">${esc(s.ok)}</button><button class="btn sec2" data-a="close">${esc(s.no)}</button></div>`;
SH.fin = s => `<div class="askb"><h3>Завершить тренировку?</h3><p>${s.filled ? `${s.filled} ${plural(s.filled, 'подход заполнен', 'подхода заполнены', 'подходов заполнены')}, но не ${s.filled === 1 ? 'отмечен' : 'отмечены'} галочкой.` : 'Пустые подходы просто не попадут в дневник. Отмеченные сохранятся.'}</p></div>
  <div class="acts">${s.filled ? '<button class="btn" data-a="finMark">Сохранить и их тоже</button>' + (s.done ? '<button class="btn sec2" data-a="finGo">Сохранить только отмеченные</button>' : '') : '<button class="btn" data-a="finGo">Завершить</button>'}<button class="btn ${s.filled ? 'link' : 'sec2'}" data-a="close">Продолжить тренировку</button></div>`;
SH.bw = () => `<div class="shd"><h3>Записи веса</h3></div><div class="list">${[...db.body].sort((a, b) => b.t - a.t).map(x => `<div class="li" style="min-height:52px"><span class="grow t">${fDate(x.t, {day:'numeric', month:'long', year:'numeric'})}</span><span class="v n">${f1(x.v)}<small class="u">кг</small></span><button class="ib mut" data-a="bwDel" data-t="${x.t}" aria-label="Удалить запись">${ico('trash')}</button></div>`).join('') || '<p class="empty">Записей пока нет</p>'}</div>`;
SH.menu = s => `<div class="menu">${s.items.map(([a, icon, label, red]) => `<button data-a="${a}" class="${red ? 'red' : ''}">${ico(icon)}${label}</button>`).join('')}</div>`;

// похожие движения: сначала то же самое движение, потом остальные на эту группу мышц
const KIN = [
  ['Barbell_Hip_Thrust','Barbell_Glute_Bridge','glute_hyper','cable_kickback','Glute_Kickback','Thigh_Abductor'],
  ['Romanian_Deadlift','single_leg_rdl','Barbell_Deadlift','Sumo_Deadlift','Lying_Leg_Curls','Seated_Leg_Curl','Hyperextensions_Back_Extensions'],
  ['step_down','Split_Squat_with_Dumbbells','Dumbbell_Lunges','Leg_Press','Barbell_Squat','Front_Barbell_Squat','Goblet_Squat','Hack_Squat','Leg_Extensions'],
  ['Standing_Calf_Raises','Seated_Calf_Raise'],
  ['Wide-Grip_Lat_Pulldown','close_pulldown','band_pullup','Pullups','Chin-Up','straight_arm_pulldown'],
  ['Bent_Over_Barbell_Row','Seated_Cable_Rows','One-Arm_Dumbbell_Row','T-Bar_Row_with_Handle'],
  ['machine_chest_press','knee_pushup','Pushups','Barbell_Bench_Press_-_Medium_Grip','Barbell_Incline_Bench_Press_-_Medium_Grip','Dumbbell_Bench_Press','Incline_Dumbbell_Press','Dips_-_Chest_Version'],
  ['Dumbbell_Flyes','Cable_Crossover','Butterfly'],
  ['machine_shoulder_press','Standing_Military_Press','Seated_Dumbbell_Press','Arnold_Dumbbell_Press'],
  ['Side_Lateral_Raise','Front_Dumbbell_Raise','Upright_Barbell_Row'], ['Reverse_Flyes','Face_Pull'],
  ['machine_curl','Barbell_Curl','EZ-Bar_Curl','Dumbbell_Bicep_Curl','Hammer_Curls','Preacher_Curl','Concentration_Curls'],
  ['cable_oh_triceps','Triceps_Pushdown_-_Rope_Attachment','Lying_Triceps_Press','Standing_Dumbbell_Triceps_Extension','Close-Grip_Barbell_Bench_Press','Bench_Dips'],
];
SH.swap = s => {
  const it = db.active?.items[s.e]; if (!it) return '';
  const e = exById(it.ex), kin = KIN.find(l => l.includes(e.id)) || [], used = new Set(db.active.items.map(i => i.ex));
  const rank = x => (lastSession(x.id) ? 0 : 2) + (isMine(x.id) ? 0 : 1); // сначала то, что она уже делала
  const all = allEx().filter(x => !used.has(x.id)).sort((a, b) => rank(a) - rank(b));
  const near = all.filter(x => kin.includes(x.id)), rest = all.filter(x => x.g === e.g && !kin.includes(x.id));
  const row = x => { const l = lastSession(x.id), ws = l && workSets(l), b = ws && ws.reduce((p, q) => score(q, x.k) > score(p, x.k) ? q : p, ws[0]); return `<button class="li" data-a="swapTo" data-id="${x.id}"><div class="grow" style="min-width:0"><div class="t ell">${esc(x.name)}</div><div class="s">${b ? 'В прошлый раз ' + fSet(b, x) : 'Ещё не делала'}</div></div><span class="go">${ico('repeat')}</span></button>`; };
  return `<div class="shd"><div><h3>Чем заменить</h3><p>${esc(e.name)}${it.sets.some(x => x.d) ? '. Сделанные подходы останутся' : ''}</p></div></div>
  ${near.length ? `<div class="grp mine">Похожее движение</div>${near.map(row).join('')}` : ''}
  ${rest.length ? `<div class="grp">${near.length ? 'Ещё на эту группу' : GROUPS[e.g]}</div>${rest.map(row).join('')}` : ''}
  ${near.length || rest.length ? '' : '<p class="empty">Похожих упражнений не осталось: все уже в тренировке.</p>'}`;
};
SH.pair = s => { const e = exById(s.id), w = exSets(s.id).at(0).w; return `<div class="askb"><h3>Что ты вписывала раньше?</h3><p>${esc(e.name)}: в записях есть, например, ${f1(w)} кг. Это вес одной гантели или обеих вместе?</p></div>
  <div class="acts"><button class="btn sec2" data-a="pairGo" data-v="2">Одной: посчитать как ${f1(w * 2)} кг</button><button class="btn sec2" data-a="pairGo" data-v="1">Обеих: теперь это по ${fw(w / 2)} кг</button><button class="btn link" data-a="close">Отмена</button></div>`; };

// ---------- объёмы тела, см: db.meas = [{t, waist, glutes, thigh, arm, chest}]
const MEAS = {waist:['Талия', 'самое узкое место'], glutes:['Ягодицы', 'самая широкая часть'], thigh:['Бедро', 'одна нога, верхняя часть'], arm:['Рука', 'середина плеча'], chest:['Грудь', 'самая выступающая часть']};
const measOf = k => db.meas.filter(m => m[k] > 0).sort((a, b) => a.t - b.t);
const dSign = d => (d > 0 ? '+' : d < 0 ? '−' : '±') + f1(Math.abs(d));
const measRows = () => { const ks = Object.keys(MEAS).filter(k => measOf(k).length); return ks.length ? `<div class="ibrows" style="margin-top:4px">${ks.map(k => { const l = measOf(k), d = l.at(-1)[k] - l[0][k]; return `<button data-a="measOpen" data-v="${k}"><span>${MEAS[k][0]}</span><b class="n">${f1(l.at(-1)[k])}<small class="u">см</small></b><em class="dl neu">${l.length > 1 ? dSign(d) : ''}</em></button>`; }).join('')}</div>` : '<p class="note">Форма часто меняется, даже когда вес стоит. Достаточно раз в 2–4 недели.</p>'; };
SH.meas = s => {
  const ks = Object.keys(MEAS).filter(k => measOf(k).length); if (!ks.length) return '<p class="empty">Замеров пока нет</p>';
  const m = ks.includes(s.m) ? s.m : ks[0], l = measOf(m);
  return `<div class="shd"><div><h3>${MEAS[m][0]}</h3><p>${cap(MEAS[m][1])}</p></div></div>
  ${ks.length > 1 ? `<div class="seg">${ks.map(k => `<button class="${k === m ? 'on' : ''}" data-a="measTab" data-v="${k}">${MEAS[k][0]}</button>`).join('')}</div>` : ''}
  ${chart(l.map(x => ({t:x.t, v:x[m]})), ' см')}
  <div class="list" style="margin-top:16px">${[...l].reverse().map((x, i, r) => `<div class="li" style="min-height:52px"><span class="grow t">${fDate(x.t, {day:'numeric', month:'long', year:'numeric'})}</span>${r[i + 1] ? `<em class="dl neu">${dSign(x[m] - r[i + 1][m])}</em>` : ''}<span class="v n">${f1(x[m])}<small class="u">см</small></span><button class="ib mut" data-a="measDel" data-t="${x.t}" data-v="${m}" aria-label="Удалить замер">${ico('trash')}</button></div>`).join('')}</div>
  <div class="acts"><button class="btn" data-a="measAdd">Записать замеры</button></div>`;
};
SH.measIn = () => `<div class="shd"><div><h3>Замеры, см</h3><p>Заполни то, что измерила. Остальное можно пропустить</p></div></div>
  <input id="msdate" class="field" type="date" aria-label="Дата замера" max="${isoDay(Date.now())}" value="${isoDay(Date.now())}">
  ${Object.entries(MEAS).map(([k, [n, h]]) => { const l = measOf(k).at(-1); return `<label class="msr"><span class="grow">${n}<small>${h}</small></span><input class="field n" data-ms="${k}" inputmode="decimal" placeholder="${l ? f1(l[k]) : ''}" maxlength="5"></label>`; }).join('')}
  <div class="acts"><button class="btn" data-a="measSave">Сохранить</button></div>`;

// ---------- прогноз цикла по отмеченным дням
function cycle() {
  const day = 864e5, starts = []; let prev = 0;
  for (const t of [...(db.period || [])].sort().map(d => Date.parse(d + 'T12:00:00'))) { if (!prev || t - prev > 10 * day) starts.push(t); prev = t; }
  const gaps = starts.slice(1).map((t, i) => Math.round((t - starts[i]) / day)).filter(g => g >= 18 && g <= 45).slice(-6); // длиннее — скорее всего, месяц не отметили
  if (!gaps.length) return null;
  const avg = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length), dev = gaps.length < 2 ? 2 : Math.min(5, Math.max(1, Math.ceil((Math.max(...gaps) - Math.min(...gaps)) / 2)));
  const at = n => { const d = new Date(starts.at(-1)); d.setDate(d.getDate() + n); return dayStart(d).getTime(); };
  const from = at(avg - dev), to = at(avg + dev);
  return {avg, from, to, stale:dayStart(Date.now()).getTime() > to + 7 * day, n:gaps.length};
}
const fRange = (a, b) => new Date(a).getMonth() === new Date(b).getMonth() ? `${new Date(a).getDate()}–${fDate(b)}` : `${fDate(a, {day:'numeric', month:'short'})} – ${fDate(b, {day:'numeric', month:'short'})}`;
function cycleBlock() {
  if (!db.period?.length) return '';
  const y = cycle(), row = (k, v) => `<div class="set-r"><span class="k">${k}</span><span class="v">${v}</span></div>`;
  if (!y || y.stale) return `<div class="sec"><h2>Цикл</h2></div><p class="note">${y ? 'Отметь начало последнего цикла, и прогноз обновится.' : 'Прогноз появится, когда будут отмечены два цикла подряд.'} Отметить можно, нажав на день на главной.</p>`;
  const wk = weekStart((y.from + y.to) / 2), end = new Date(wk); end.setDate(end.getDate() + 6);
  return `<div class="sec"><h2>Цикл</h2></div><div class="group">${row('Следующий примерно', fRange(y.from, y.to))}${row('Неделя полегче', fRange(wk, end.getTime()))}${row(y.n > 1 ? 'В среднем длится' : 'Прошлый длился', y.avg + ' ' + plural(y.avg, 'день', 'дня', 'дней'))}</div>
  <p class="note" style="margin-top:8px">Расчёт приблизительный и не подходит для контрацепции.</p>`;
}

// ---------- копия на сервере: шифруется на телефоне, сервер видит только шифротекст
const API = 'https://lift-inbody.fdrlitt.workers.dev/api', CLOUD = KEY + '.cloud'; // CLOUD: {h — отпечаток отправленного, t — когда}
const cloudSt = () => { try { return JSON.parse(ls(CLOUD) || '{}'); } catch { return {}; } };
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const showCode = c => c.match(/.{4}/g).join('-');
const readCode = v => (String(v).toUpperCase().match(/(?:[A-HJ-NP-Z2-9]{4}[\s-]*){5}/) || [''])[0].replace(/[\s-]/g, '');
const utf = x => new TextEncoder().encode(x), hex = b => [...new Uint8Array(b)].map(x => pad(x.toString(16))).join('');
const sha = x => crypto.subtle.digest('SHA-256', utf(x));
const viaStream = async (u8, tr) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(tr)).arrayBuffer());
const cloudId = async code => hex(await sha('lift-id:' + code));
const cloudKey = async code => crypto.subtle.importKey('raw', await sha('lift-key:' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(code, text) { // [сжато?][12 байт iv][шифротекст]
  const gz = 'CompressionStream' in window, iv = crypto.getRandomValues(new Uint8Array(12));
  const body = gz ? await viaStream(utf(text), new CompressionStream('gzip')) : utf(text);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, await cloudKey(code), body));
  const out = new Uint8Array(13 + ct.length); out[0] = gz ? 1 : 0; out.set(iv, 1); out.set(ct, 13); return out;
}
async function unseal(code, u8) {
  const pt = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:u8.slice(1, 13)}, await cloudKey(code), u8.slice(13)));
  return new TextDecoder().decode(u8[0] ? await viaStream(pt, new DecompressionStream('gzip')) : pt);
}
async function cloudReq(code, method, q = '', body) {
  const r = await fetch(API + '/backup' + q, {method, body, cache:'no-store', headers:{'X-Lift-Id':await cloudId(code)}});
  if (!r.ok) throw new Error('http ' + r.status); return r;
}
let cloudBusy = false;
function cloudSoon(ms = 15000) { if (!db.settings.cloud) return; clearTimeout(cloudT); cloudT = setTimeout(cloudPush, ms); }
async function cloudPush() {
  const code = db.settings.cloud; if (!code) return false;
  if (cloudBusy) { cloudSoon(); return false; }
  cloudBusy = true;
  try {
    const text = JSON.stringify({...db, active:null}), h = hex(await sha(text)); // текущая тренировка не в копии: иначе отправка после каждого подхода
    if (cloudSt().h === h) return true;
    await cloudReq(code, 'PUT', '', await seal(code, text));
    if (db.settings.cloud === code) ls(CLOUD, JSON.stringify({h, t:Date.now()}));
    if (topS()?.t === 'cloud') refreshTop();
    if (ui.tab === 'me' && document.activeElement?.id !== 'pname') refreshMain();
    return true;
  } catch { return false; } finally { cloudBusy = false; }
}
const fWhen = t => { const d = Math.round((dayStart(Date.now()) - dayStart(t)) / 864e5); return (d === 0 ? 'сегодня' : d === 1 ? 'вчера' : fDate(t, {day:'numeric', month:'short'})) + ' в ' + new Date(t).toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'}); };
SH.cloud = () => {
  const c = db.settings.cloud, t = cloudSt().t;
  if (!c) return `<div class="shd"><div><h3>Копия на сервере</h3></div></div>
    <ol class="steps" style="margin-top:0"><li><b>Включи один раз</b>, и копия будет обновляться сама после каждой тренировки.</li><li><b>Сохрани код.</b> По нему всё вернётся на новом телефоне.</li><li><b>Читать копию можешь только ты.</b> Данные шифруются на телефоне, без кода их не открыть.</li></ol>
    <div class="acts"><button class="btn" data-a="cloudOn">Включить копию</button><button class="btn link" data-a="cloudIn">У меня уже есть код</button></div>`;
  return `<div class="shd"><div><h3>Копия на сервере</h3><p>${t ? 'Обновлена ' + fWhen(t) : 'Ещё не отправлена'}</p></div></div>
    <div class="code n" aria-label="Код копии">${showCode(c)}</div>
    <p class="note">Сохрани код в Заметки или отправь себе. Без него копию не открыть, и восстановить код нельзя.</p>
    <div class="acts"><button class="btn" data-a="cloudShare">Сохранить код</button><button class="btn sec2" data-a="cloudNow">Обновить копию сейчас</button><button class="btn link" data-a="cloudIn">Вернуть данные из копии</button><button class="btn del" data-a="cloudOff">Выключить и удалить с сервера</button></div>`;
};
SH.cloudIn = s => `<div class="shd"><div><h3>Вернуть данные</h3><p>${s.list ? 'Выбери, на какой день вернуться' : 'Код из 20 букв и цифр'}</p></div></div>
  ${s.list ? `<div class="list">${s.list.map((x, i) => `<button class="li" data-a="cloudGet" data-v="${x.day}"><span class="grow t">${cap(fWhen(x.t))}</span>${i ? '' : '<span class="mut" style="font-size:14px">последняя</span>'}${ico('right', 'chev')}</button>`).join('')}</div>`
  : `<input class="field n" id="ccode" value="${esc(s.v || '')}" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Код копии" style="font-size:20px"><div class="acts"><button class="btn" data-a="cloudFind">Найти копию</button></div>`}`;

SH.newEx = s => `<div class="shd"><h3>Своё упражнение</h3></div>
  <input class="field" id="nxname" placeholder="Например, тяга в гравитроне" value="${esc(s.name || '')}" maxlength="40">
  <div class="lab2">Группа мышц</div><div class="filters" style="flex-wrap:wrap;margin:0;padding:0">${Object.keys(GROUPS).map(g => `<button class="${s.g === g ? 'on' : ''}" data-a="nxG" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div>
  <div class="lab2">Что записывать</div><div class="seg" style="margin-top:0">${[['w', 'Вес и повторы'], ['bw', 'Свой вес'], ['t', 'Время']].map(([v, l]) => `<button class="${s.k === v ? 'on' : ''}" data-a="nxK" data-v="${v}">${l}</button>`).join('')}</div>
  <button class="btn" data-a="nxSave" style="margin-top:22px">Создать упражнение</button>`;

SH.plates = s => {
  const bar = s.bar ?? 20, t = num(s.v) || 0, per = Math.max(0, (t - bar) / 2), P = [[25, '#D93A2B'], [20, '#2F54EB'], [15, '#E8B21E'], [10, '#0F8A5F'], [5, '#C9CCD2'], [2.5, '#4B4F57'], [1.25, '#9AA0A8']];
  let rest = per; const used = [];
  for (const [p, c] of P) while (rest >= p - 1e-9) { used.push([p, c]); rest -= p; }
  return `<div class="shd"><div><h3>Калькулятор блинов</h3><p>Сколько вешать на каждую сторону грифа</p></div></div>
  <input class="field n" id="plv" inputmode="decimal" placeholder="Вес на штанге, кг" value="${esc(s.v || '')}" style="font-size:26px;text-align:center;height:60px">
  <div class="seg">${[20, 15, 10, 0].map(b => `<button class="${bar === b ? 'on' : ''}" data-a="plBar" data-v="${b}">${b ? 'Гриф ' + b : 'Без грифа'}</button>`).join('')}</div>
  <div id="plout">${t ? `<div class="plates"><div class="bar"></div><div class="col"></div>${used.map(([p, c]) => `<div class="pl n" style="background:${c};height:${46 + p * 4}px;width:${p >= 10 ? 22 : 16}px;${p === 5 ? 'color:#0F1013' : ''}">${String(p).replace('.', ',')}</div>`).join('')}</div>
    <p style="text-align:center;font-size:16px">${used.length ? 'На сторону: <span class="n" style="font-size:19px">' + used.map(u => String(u[0]).replace('.', ',')).join(' + ') + '</span>' : 'Только гриф'}</p>
    ${rest > 1e-9 ? `<p class="note" style="text-align:center;margin-top:4px">Точно не собрать — ближайший вес ${f1(t - rest * 2)} кг</p>` : ''}` : '<p class="ce">Введи вес — покажу раскладку</p>'}</div>`;
};

// ---------- состав тела (InBody из DDX через бота @LiftDdxBot)
// Ключ связки живёт в settings.ibKey; замеры кэшируются в db.inbody (работают офлайн).
const IB_API = 'https://lift-inbody.fdrlitt.workers.dev/api/inbody', IB_BOT = 'LiftDdxBot';
const ibList = () => db.inbody || [];
const ibFull = () => ibList().filter(r => r.kind === 'full');
const ibT = r => Date.parse(r.date + 'T12:00:00');
const f2 = n => n < 100 ? n.toFixed(2).replace(/0$/, '').replace('.', ',') : f1(n);
const ibD = iso => iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(2, 4);
let ibSyncAt = 0, ibBusy = false;
async function ibSync(force) {
  const k = db.settings.ibKey; if (!k || ibBusy || (!force && Date.now() - ibSyncAt < 20000)) return;
  ibBusy = true;
  try {
    const r = await fetch(IB_API + '?k=' + k, {cache:'no-store'}); if (!r.ok) throw 0;
    const d = await r.json(); if (!Array.isArray(d.reports) || (!d.linked && !d.reports.length && ibList().length)) throw 0; // сбой сервера не стирает замеры на телефоне
    const changed = JSON.stringify(d.reports) !== JSON.stringify(db.inbody) || !!d.linked !== !!db.settings.ibLinked;
    ibSyncAt = Date.now(); db.inbody = d.reports; db.settings.ibLinked = !!d.linked;
    if (changed) { save(); if (ui.tab === 'me' && document.activeElement?.id !== 'pname') refreshMain(); if (topS()?.t === 'ib') refreshTop(); }
  } catch {} finally { ibBusy = false; }
}
// какие изменения — хорошие: мышцы вверх, жир вниз и т.д.; вес — нейтрально
const IB_GOOD = {muscle:1, fatPct:-1, fatKg:-1, visceral:-1, score:1, water:1, protein:1, bones:1, ffm:1, weight:0, bmi:0};
const ibV = (r, k) => r ? (k === 'fatKg' || k === 'score' || k === 'bmr' ? r[k] : r[k] && r[k].v) : null;
function ibDelta(cur, base, k, unit = '') {
  const a = ibV(cur, k), b = ibV(base, k); if (a == null || b == null) return '';
  const d = Math.round((a - b) * 10) / 10; if (!d) return `<em class="dl neu">±0</em>`;
  const good = IB_GOOD[k] ? Math.sign(d) === IB_GOOD[k] : null;
  return `<em class="dl ${good === null ? 'neu' : good ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${f1(Math.abs(d))}${unit}</em>`;
}
function ibPair(s) { // текущий замер и база сравнения
  const all = ibList(), full = ibFull(); if (!full.length) return [null, null];
  const cur = full.find(r => r.date === s.cur) || full.at(-1);
  const earlier = all.filter(r => r.date < cur.date);
  const base = s.vs === 'first' ? earlier[0] : earlier.at(-1);
  return [cur, base || null];
}
function ibHeadline(cur, base) {
  if (!base) return ['Первый замер', 'Это точка отсчёта. Со следующим отчётом здесь появится, что изменилось.'];
  const dm = ibV(cur, 'muscle') - ibV(base, 'muscle'), df = ibV(cur, 'fatPct') - ibV(base, 'fatPct');
  const days = Math.round((ibT(cur) - ibT(base)) / 864e5);
  const per = `За ${days} ${plural(days, 'день', 'дня', 'дней')}: `;
  const m = `мышцы ${dm >= 0 ? '+' : '−'}${f1(Math.abs(dm))} кг`, f = `жир ${df >= 0 ? '+' : '−'}${f1(Math.abs(df))} %`;
  if (dm > 0 && df < 0) return ['Мышцы растут, жир уходит', per + m + ', ' + f + '.'];
  if (dm > 0) return ['Мышцы растут', per + m + '. Жир ' + (df ? `${df > 0 ? '+' : '−'}${f1(Math.abs(df))} %` : 'на месте') + ', при наборе это нормально.'];
  if (df < 0) return ['Жир уходит', per + f + ', ' + m + '.'];
  if (dm === 0 && df === 0) return ['Стабильно', per + 'состав тела держится на месте.'];
  return ['Небольшой откат', per + m + ', ' + f + '. Такое бывает — смотри на тренд за несколько замеров, а не на один.'];
}
function ibRange(r, k, label, unit) { // шкала нормы: зона нормы подсвечена, точка — ты
  const x = r && r[k]; if (!x || x.v == null) return '';
  if (!(x.hi > x.lo)) return `<div class="rg"><div class="row"><span class="grow">${label}</span><b class="n">${String(x.v).replace('.', ',')}<small>${unit}</small></b></div></div>`;
  const lo = x.lo, hi = x.hi, min = lo - (hi - lo) * .6, max = hi + (hi - lo) * .6;
  const pos = Math.max(3, Math.min(97, (x.v - min) / (max - min) * 100)), zl = (lo - min) / (max - min) * 100, zh = (hi - min) / (max - min) * 100;
  const st = x.v < lo ? 'lo' : x.v > hi ? 'hi' : 'ok', lowGood = k === 'visceral' && st === 'lo'; // мало висцерального жира — хорошо
  const ex = n => String(n).replace('.', ','); // точно как в отчёте: 3,03, а не 3
  return `<div class="rg"><div class="row"><span class="grow">${label}</span><b class="n">${ex(x.v)}<small>${unit}</small></b><span class="rgs ${st === 'ok' || lowGood ? 'ok' : st}">${st === 'ok' ? 'норма' : lowGood ? 'ниже — хорошо' : st === 'lo' ? 'ниже' : 'выше'}</span></div>
    <i class="rbar"><i style="left:${zl}%;width:${zh - zl}%"></i><b class="${st === 'ok' || lowGood ? 'ok' : st}" style="left:${pos}%"></b><span style="left:${zl}%">${ex(lo)}</span><span style="left:${zh}%">${ex(hi)}</span></i></div>`;
}
// мини-график для карточки показателя
function ibSpark(k) {
  const v = ibList().map(r => ibV(r, k)).filter(x => x != null); if (v.length < 2) return '';
  const W = 76, H = 26, a = Math.min(...v), b = Math.max(...v), y = x => b === a ? H / 2 : 3 + (1 - (x - a) / (b - a)) * (H - 6);
  const P = v.map((x, i) => [(i / (v.length - 1) * (W - 4) + 2).toFixed(1), y(x).toFixed(1)]);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polyline pathLength="1" points="${P.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${P.at(-1)[0]}" cy="${P.at(-1)[1]}" r="2.4" fill="currentColor"/></svg>`;
}
// силуэт: значения у рук, ног и торса; насыщенность — % от нормы, подпись — изменение
function ibBody(cur, base, kind) {
  const k = kind === 'fat' ? 'segFat' : 'segMuscle', seg = cur[k]; if (!seg) return '';
  const fill = sg => { const p = seg[sg].pct; return `color-mix(in srgb,var(--acc) ${Math.round(Math.max(18, Math.min(85, (p - 70) * 1.6)))}%,var(--bg2))`; };
  const d = sg => { const a = seg[sg].kg, b = base && base[k] && base[k][sg] && base[k][sg].kg; if (b == null) return ''; const x = Math.round((a - b) * 100) / 100; if (!x) return '<em class="dl neu">±0</em>'; const good = kind === 'fat' ? x < 0 : x > 0; return `<em class="dl ${good ? 'up' : 'dn'}">${x > 0 ? '+' : '−'}${String(Math.abs(x)).replace('.', ',')}</em>`; };
  const lab = (sg, n, cls) => `<div class="bl ${cls}"><span>${n}</span><b class="n">${f2(seg[sg].kg)}<small> кг</small></b>${d(sg)}<i>${f1(seg[sg].pct)} %</i></div>`;
  return `<div class="body">
    ${lab('la', 'Левая рука', 'l1')}${lab('ra', 'Правая рука', 'r1')}
    <svg class="fig" viewBox="0 0 120 250" aria-hidden="true">
      <circle cx="60" cy="17" r="14" fill="var(--bg3)"/>
      <rect x="54" y="28" width="12" height="12" rx="5" fill="var(--bg3)"/>
      <rect x="33" y="38" width="54" height="96" rx="19" fill="${fill('tr')}"/>
      <rect x="14" y="43" width="17" height="86" rx="8.5" fill="${fill('la')}" transform="rotate(7 22 43)"/>
      <rect x="89" y="43" width="17" height="86" rx="8.5" fill="${fill('ra')}" transform="rotate(-7 98 43)"/>
      <rect x="36" y="138" width="22" height="106" rx="11" fill="${fill('ll')}"/>
      <rect x="62" y="138" width="22" height="106" rx="11" fill="${fill('rl')}"/>
    </svg>
    ${lab('ll', 'Левая нога', 'l2')}${lab('rl', 'Правая нога', 'r2')}
    <div class="bl tr"><span>Торс</span><b class="n">${f2(seg.tr.kg)}<small> кг</small></b>${d('tr')}<i>${f1(seg.tr.pct)} %</i></div>
  </div>`;
}
// «Что заметно»: короткие выводы из цифр, хорошее — первым
function ibNotes(cur, base) {
  const out = [], SEGN = {la:'левой руке', ra:'правой руке', tr:'торсе', ll:'левой ноге', rl:'правой ноге'};
  if (base && cur.segMuscle && base.segMuscle) {
    const best = Object.keys(SEGN).map(s => [s, cur.segMuscle[s].kg - base.segMuscle[s].kg]).sort((a, b) => b[1] - a[1])[0];
    if (best[1] >= .03) out.push(['up', `Больше всего мышц прибавилось на ${SEGN[best[0]]}: <b class="n">+${String(Math.round(best[1] * 100) / 100).replace('.', ',')} кг</b>`]);
  }
  if (base && ibV(base, 'score') != null && cur.score > base.score) out.push(['up', `Оценка InBody выросла до <b class="n">${cur.score}</b>`]);
  if (cur.muscle && cur.muscle.lo && cur.muscle.v < cur.muscle.lo) out.push(['goal', `До нормы мышц осталось <b class="n">${f1(cur.muscle.lo - cur.muscle.v)} кг</b>`]);
  if (cur.segFat && cur.segFat.tr.pct > 115) out.push(['info', `Жир на торсе чуть выше нормы — <b class="n">${f1(cur.segFat.tr.pct)} %</b>`]);
  const low = [['water', 'вода'], ['protein', 'белок'], ['bones', 'кости']].filter(([k]) => cur[k] && cur[k].v < cur[k].lo).map(x => x[1]);
  if (low.length) out.push(['info', `Ниже нормы: ${low.join(', ')}`]);
  return out.slice(0, 4);
}
SH.ib = s => {
  const key = db.settings.ibKey, all = ibList(), full = ibFull();
  if (!key || !full.length) return `<div class="shd" style="margin-top:14px"><div><h3>Состав тела</h3><p>InBody · DDX Fitness</p></div></div>
    <ol class="steps" style="margin-top:6px">
      <li><b>Подключи бота</b> — откроется Telegram, нажми «Запустить».</li>
      <li><b>Пришли PDF-отчёт</b> InBody, который выдаёт DDX. Можно сразу несколько и старые — каждый встанет по дате.</li>
      <li><b>Здесь появится</b>, что изменилось: мышцы, жир, части тела, нормы.</li>
    </ol>
    <a class="btn" href="https://t.me/${IB_BOT}?start=${key || ''}" target="_blank" rel="noopener" data-a="ibConnect" style="margin-top:20px;text-decoration:none">${key && db.settings.ibLinked ? 'Открыть бота' : 'Подключить бота'}</a>
    ${key ? `<p class="note" style="margin-top:12px;text-align:center">${db.settings.ibLinked ? 'Бот подключён. Пришли ему PDF — данные появятся здесь.' : 'После «Запустить» в Telegram вернись сюда.'}</p>` : ''}`;
  const [cur, base] = ibPair(s), [h, sub] = ibHeadline(cur, base);
  const mode = s.chart || 'muscle', body = s.body || 'muscle';
  const MET = {muscle:['Мышцы', ' кг'], fatPct:['Жир', ' %'], fatKg:['Жир', ' кг'], weight:['Вес', ' кг'], visceral:['Висцеральный', ''], score:['Оценка InBody', '']};
  const pts = all.filter(r => ibV(r, mode) != null).map(r => ({t:ibT(r), v:ibV(r, mode)}));
  const card = k => { const [l, u] = MET[k]; return `<button class="ibc ${mode === k ? 'on' : ''}" data-a="ibChart" data-v="${k}"><span>${l}${u.trim() === '%' ? ', %' : u.trim() === 'кг' ? ', кг' : ''}</span><b class="n" ${ibV(cur, k) == null ? '' : `data-cnt="${Math.round(ibV(cur, k) * 10) / 10}"`}>${ibV(cur, k) == null ? '—' : f1(ibV(cur, k))}</b>${ibDelta(cur, base, k) || '<em class="dl"></em>'}</button>`; };
  // полоса состава: мышцы, жир, остальное (вода, кости, органы)
  const W = ibV(cur, 'weight'), M = ibV(cur, 'muscle'), F = cur.fatKg, R = W && M && F ? W - M - F : null;
  const comp = R > 0 ? `<div class="comp"><i style="width:${M / W * 100}%"></i><i style="width:${F / W * 100}%"></i><i style="width:${R / W * 100}%"></i></div>
    <div class="compl"><span><em><i class="c1"></i>Мышцы</em><b class="n">${f1(M)}<small> кг</small></b></span><span><em><i class="c2"></i>Жир</em><b class="n">${f1(F)}<small> кг</small></b></span><span><em><i class="c3"></i>Остальное</em><b class="n">${f1(R)}<small> кг</small></b><em class="h">вода, кости, органы</em></span></div>` : '';
  const notes = ibNotes(cur, base), anim = s._new || s.anim; s.anim = false;
  return `<div class="ibv ${anim ? 'anim' : ''}"><div class="ibhead"><div><h3>Состав тела</h3><p>InBody · DDX</p></div></div>
  <div class="ibdates">${full.map(r => `<button class="${r.date === cur.date ? 'on' : ''}" data-a="ibCur" data-v="${r.date}"><b class="n">${+r.date.slice(8, 10)}</b><span>${MONTHS_ACC[+r.date.slice(5, 7) - 1].slice(0, 3)}</span></button>`).join('')}</div>
  <section class="ibhero">
    <h2>${h}</h2><p>${sub}</p>
    ${comp}
    ${base ? `<div class="ibvs"><span>Сравниваю с ${ibD(base.date)}</span><button data-a="ibVs" data-v="${s.vs === 'first' ? 'prev' : 'first'}">${s.vs === 'first' ? 'с прошлым' : 'с самым первым'}</button></div>` : ''}
  </section>
  <div class="ibgrid two">${['muscle', 'fatPct'].map(card).join('')}</div>
  <div class="ibrows">${['weight', 'fatKg', 'visceral', 'score'].map(k => `<button class="${mode === k ? 'on' : ''}" data-a="ibChart" data-v="${k}"><span>${{fatKg:'Жир', weight:'Вес', visceral:'Висцеральный жир', score:'Оценка InBody'}[k]}</span><b class="n">${ibV(cur, k) == null ? '—' : f1(ibV(cur, k))}${MET[k][1] ? `<small class="u">${MET[k][1].trim()}</small>` : ''}</b>${ibDelta(cur, base, k) || '<em class="dl"></em>'}</button>`).join('')}</div>
  <div class="ibchart"><div class="row"><b>${MET[mode][0]}${MET[mode][1] ? ',' + MET[mode][1] : ''}</b><span class="mut grow" style="text-align:right;font-size:13px">все замеры</span></div>${chart(pts, MET[mode][1])}</div>
  ${notes.length ? `<div class="sec"><h2>Что заметно</h2></div><ul class="notes">${notes.map(([c, t]) => `<li class="${c}">${t}</li>`).join('')}</ul>` : ''}
  ${cur.segMuscle ? `<div class="sec"><h2>По частям тела</h2></div>
  <div class="seg" style="margin-top:4px"><button class="${body === 'muscle' ? 'on' : ''}" data-a="ibBodyK" data-v="muscle">Мышцы</button><button class="${body === 'fat' ? 'on' : ''}" data-a="ibBodyK" data-v="fat">Жир</button></div>
  ${ibBody(cur, base, body)}
  <p class="note" style="text-align:center;margin-top:6px">Чем ярче цвет — тем выше % от нормы</p>` : ''}
  <div class="sec"><h2>Нормы</h2></div>
  <div class="rgs-wrap">${ibRange(cur, 'muscle', 'Мышцы', ' кг')}${ibRange(cur, 'fatPct', 'Жир', ' %')}${ibRange(cur, 'water', 'Вода', ' л')}${ibRange(cur, 'protein', 'Белок', ' кг')}${ibRange(cur, 'bones', 'Кости', ' кг')}${ibRange(cur, 'ffm', 'Безжировая масса', ' кг')}${ibRange(cur, 'visceral', 'Висцеральный жир', '')}${ibRange(cur, 'bmi', 'Индекс массы тела', '')}</div>
  ${cur.bmr ? `<div class="sec"><h2>Энергия</h2></div><div class="ibgrid e">
    <div class="ibc"><span>Обмен веществ</span><b class="n">${cur.bmr}</b><span>ккал в покое</span></div>
    <div class="ibc"><span>Суточная норма</span><b class="n">${cur.kcal || '—'}</b><span>ккал</span></div></div>` : ''}
  <button class="sec ibmore" data-a="ibAll"><h2>Все замеры · ${all.length}</h2>${ico(s.all ? 'up' : 'down')}</button>
  ${s.all ? `<div class="list">${[...all].reverse().map(r => `<div class="li" style="min-height:52px"><div class="grow"><div class="t">${ibD(r.date)}${r.kind === 'hist' ? '<span class="cyct" style="color:var(--mut);border-color:var(--line)">из истории</span>' : ''}</div><div class="s">${[['muscle', ' кг мышц'], ['fatPct', ' % жира'], ['weight', ' кг']].filter(([k]) => ibV(r, k) != null).map(([k, u]) => f1(ibV(r, k)) + u).join(' · ')}</div></div><button class="ib" style="color:var(--mut2)" data-a="ibDel" data-v="${r.date}" aria-label="Удалить замер">${ico('trash')}</button></div>`).join('')}</div>` : ''}
  <a class="btn sec2" href="https://t.me/${IB_BOT}" target="_blank" rel="noopener" style="margin-top:22px;text-decoration:none">Прислать новый отчёт в бот</a></div>`;
};
// цифры в карточках досчитываются до значения (только при появлении, без «Уменьшения движения»)
function ibCount() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('#sheets .ibv.anim [data-cnt]').forEach(el => {
    const to = +el.dataset.cnt, dec = (el.dataset.cnt.split('.')[1] || '').length, t0 = performance.now(), dur = 650;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function ibProfileCard() {
  const full = ibFull(), key = db.settings.ibKey;
  if (!key || !full.length) return `<button class="mcard" data-a="ibOpen" style="margin-top:0"><span class="grow"><span class="eyebrow">InBody · DDX</span><b>${key && db.settings.ibLinked ? 'Бот подключён — пришли ему PDF' : 'Подключить отчёты InBody'}</b></span>${ico('right')}</button>`;
  const cur = full.at(-1), base = ibList().filter(r => r.date < cur.date).at(-1);
  const W = ibV(cur, 'weight'), M = ibV(cur, 'muscle'), F = cur.fatKg;
  return `<button class="ibcard" data-a="ibOpen"><span class="row"><span class="eyebrow grow" style="margin:0">InBody · ${ibD(cur.date)}</span>${ico('right')}</span>
    <span class="ibmrow"><span><b class="n">${M == null ? '—' : f1(M)}</b><small>кг мышц</small>${ibDelta(cur, base, 'muscle')}</span><span><b class="n">${ibV(cur, 'fatPct') == null ? '—' : f1(ibV(cur, 'fatPct'))}</b><small>% жира</small>${ibDelta(cur, base, 'fatPct')}</span><span><b class="n">${cur.score ?? '—'}</b><small>оценка</small>${ibDelta(cur, base, 'score')}</span></span>
    ${F && M && W ? `<span class="comp sm"><i style="width:${M / W * 100}%"></i><i style="width:${F / W * 100}%"></i><i style="width:${(W - M - F) / W * 100}%"></i></span>` : ''}</button>`;
}

SH.orm = s => {
  const w = num(s.w), r = num(s.r), one = w && r ? e1(w, Math.round(r)) : 0;
  return `<div class="shd"><div><h3>Разовый максимум</h3><p>Сколько ты подняла бы на 1 повтор (формула Эпли)</p></div></div>
  <div class="row" style="gap:10px"><input class="field n" id="ormw" inputmode="decimal" placeholder="Вес, кг" value="${esc(s.w || '')}" style="font-size:22px"><input class="field n" id="ormr" inputmode="numeric" placeholder="Повторы" value="${esc(s.r || '')}" style="font-size:22px"></div>
  <div id="ormout">${one ? `<div class="sum"><div class="big n">${f1(one)}<small>кг</small></div></div>
  <div class="list" style="margin-top:16px">${[[95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [60, 15]].map(([p, n]) => `<div class="row" style="height:44px;border-bottom:1px solid var(--line)"><span class="mut" style="width:52px">${p}%</span><b class="grow n" style="font-size:20px">${f1(Math.round(one * p / 100 / 2.5) * 2.5)}</b><span class="mut" style="font-size:14px">≈ ${n} ${plural(n, 'повтор', 'повтора', 'повторов')}</span></div>`).join('')}</div>` : ''}</div>`;
};

function renderSheets() {
  const box = $('#sheets'), live = new Set();
  ui.sheets.forEach((s, i) => {
    const force = s._new || s.anim, body = SH[s.t](s), plain = body.replace('ibv anim', 'ibv '), deep = i > 0;
    let el = s._el;
    if (!el) {
      el = s._el = document.createElement('div'); el.className = 'sw in'; box.appendChild(el);
      el.innerHTML = `<div class="scrim" data-a="close"></div><div class="sheet ${s.full ? 'full' : ''}" role="dialog" aria-modal="true"><div class="grab ${['menu', 'ask', 'fin'].includes(s.t) || (deep && !s.full) ? '' : 'tall'}">${deep && s.full ? `<button class="shb" data-a="close">${ico('left')}Назад</button>` : ''}${!deep && !['menu', 'ask', 'fin'].includes(s.t) ? `<button class="shx" data-a="close" aria-label="Закрыть">${ico('x')}</button>` : ''}</div><div class="shc"></div></div>`;
      setTimeout(() => el.classList.remove('in'), 1300);
    }
    el.style.zIndex = 100 + i; live.add(el); delete s._new;
    if (!force && el._h === plain) return;
    const c = el.querySelector('.shc'), sh = el.firstChild.nextSibling, top = sh.scrollTop, media = c.querySelector('.photo');
    if (el._h !== undefined) el.classList.remove('in');
    c.innerHTML = body; el._h = plain;
    const fresh = c.querySelector('.photo'); if (media && fresh && fresh.innerHTML === media._src) { fresh.replaceWith(media); media.querySelector('video')?.play().catch(() => {}); } else if (fresh) fresh._src = fresh.innerHTML;
    sh.scrollTop = top;
  });
  [...box.children].forEach(el => live.has(el) || el.remove());
  showOn();
}
// выбранный фильтр или дата не уезжает за край после перерисовки
function showOn() {
  document.querySelectorAll('.filters .on,.ibdates .on').forEach(el => {
    const p = el.parentNode; if (p.scrollWidth <= p.clientWidth) return;
    const a = el.getBoundingClientRect(), b = p.getBoundingClientRect(); p.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  });
}
// мягкое появление содержимого вкладки — только при переходе, не при каждой перерисовке
function enter() { const m = $('#main'); m.classList.remove('enter'); void m.offsetWidth; m.classList.add('enter'); clearTimeout(enter.t); enter.t = setTimeout(() => m.classList.remove('enter'), 700); }
const VIEWS = {home:vHome, hist:vHist, ex:vEx, me:vMe};
function refreshMain() { const m = $('#main'), st = m.scrollTop; m.innerHTML = VIEWS[ui.tab](); m.scrollTop = st; showOn(); }
function openSheet(s) { s._new = true; ui.sheets.push(s); renderSheets(); }
const topS = () => ui.sheets.filter(s => !s._out).at(-1);
function dropSheets(gone) {
  let tpl = false;
  for (const s of gone) if (s.t === 'tpl') { // безымянный шаблон получает имя, созданный и оставленный пустым — убирается
    tpl = true; const t = db.templates.find(x => x.id === s.id); if (!t || t.name.trim()) continue;
    if (s.isNew && !t.ex.length) db.templates = db.templates.filter(x => x !== t); else t.name = 'Шаблон ' + db.templates.length;
    save();
  }
  ui.sheets = ui.sheets.filter(s => !gone.includes(s)); renderSheets(); if (tpl) refreshMain();
  gone.forEach(s => s.res?.(!!s.yes));
}
const clearSheets = () => { if (ui.sheets.length) dropSheets([...ui.sheets]); };
function closeSheet(n = 1) {
  const gone = ui.sheets.filter(s => !s._out).slice(-n);
  gone.forEach(s => { s._out = true; s._el?.classList.add('out'); });
  return new Promise(r => setTimeout(() => { dropSheets(gone); r(); }, 250));
}
const refreshTop = () => renderSheets();

// ---------- жесты: шторка вниз и «назад» вправо
// Палец ведёт слой напрямую (не чаще кадра), после отпускания слой доезжает с той же скоростью, с какой его вели.
const GLIDE = 'cubic-bezier(.25,.8,.3,1)', GLIDE_SLOPE = 3.2; // начальный наклон кривой .8/.25
let gest = null, settle = null;
function glide(set, left, v, done) { // set(время) — включить переход к конечной точке; left — сколько px осталось
  const ms = Math.round(Math.min(360, Math.max(170, v > .05 ? left * GLIDE_SLOPE / v : 320)));
  set(`${ms}ms ${GLIDE}`);
  const end = () => { if (settle !== end) return; settle = null; clearTimeout(t); done(); }, t = setTimeout(end, ms + 20);
  settle = end;
}
// прошлая вкладка заранее лежит под текущей, чтобы первый кадр свайпа не ждал отрисовки
function primeUnder() {
  const u = $('#under'), v = ui.tab === 'home' ? '' : prevTab(); if (underKey === v) return;
  underKey = v; u.innerHTML = v ? VIEWS[v]() : ''; u.style.paddingBottom = $('#main').style.paddingBottom; u.scrollTop = v ? ui.tops[v] || 0 : 0;
}
document.addEventListener('touchstart', e => {
  settle?.(); gest = null;
  const t = e.touches[0], at = q => e.target.closest(q), edge = t.clientX <= 30;
  if (e.touches.length > 1 || sortSt || at('.grip,#rest,#toast,#tabs,#mini,.sw.out')) return;
  const s = topS(), kind = s ? 'sheet' : ui.woOpen && db.active ? 'wo' : ui.tab !== 'home' ? 'tab' : '', free = !at('input,.filters,.ibdates');
  if (!kind) return;
  const el = s ? s._el.querySelector('.sheet') : $(kind === 'wo' ? '#wo' : '#main');
  if (kind === 'tab') primeUnder();
  gest = {kind, s, el, right:kind === 'wo' ? edge : edge || free, down:!!s && free && el.scrollTop <= 0, x:t.clientX, y:t.clientY, dir:'', d:0, raf:0, log:[]};
}, {passive:true});
function gestDraw() {
  const g = gest; if (!g) return; g.raf = 0;
  const p = Math.min(1, g.d / g.size);
  g.el.style.transform = g.dir === 'x' ? `translate3d(${g.d}px,0,0)` : `translate3d(0,${g.d}px,0)`;
  if (g.s) g.s._el.firstChild.style.opacity = 1 - p;
  if (g.kind === 'tab') { $('#under').style.transform = `translate3d(${(p - 1) * 25}%,0,0)`; $('#dim').style.opacity = (1 - p) * .1; }
}
document.addEventListener('touchmove', e => {
  const g = gest; if (!g) return; if (sortSt) { gest = null; return; }
  const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (!g.dir) {
    if (Math.hypot(dx, dy) < 7) return;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (g.right && dx > 0 && ax > ay * 1.2) g.dir = 'x';
    else if (g.down && dy > 0 && ay > ax) g.dir = 'y';
    else { gest = null; return; } // обычная прокрутка
    g.x = t.clientX; g.y = t.clientY; // отсчёт с этого места — слой не прыгает под палец
    g.size = g.dir === 'x' ? innerWidth : g.el.offsetHeight;
    cancelPress(); if (/INPUT/.test(document.activeElement?.tagName)) document.activeElement.blur();
    g.s?._el.classList.remove('in'); if (g.s) g.s._el.firstChild.style.transition = 'none';
    g.el.style.transition = 'none'; g.el.style.willChange = 'transform'; document.body.classList.add('swiping');
  }
  if (e.cancelable) e.preventDefault();
  g.d = Math.max(0, g.dir === 'x' ? t.clientX - g.x : t.clientY - g.y);
  g.log.push([performance.now(), g.d]); if (g.log.length > 6) g.log.shift();
  if (!g.raf) g.raf = requestAnimationFrame(gestDraw);
}, {passive:false});
function gestEnd(ok) {
  const g = gest; gest = null; if (!g || !g.dir) return; cancelAnimationFrame(g.raf);
  const {kind, s, el, dir, d, size, log} = g, now = performance.now();
  // скорость — по последним 100 мс: важно, как отпустили, а не сколько вели
  const a = log.find(x => now - x[0] < 100), b = log.at(-1), v = a && b && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
  const go = ok && (v > .35 || (d > size * (dir === 'x' ? .4 : .3) && v > -.1));
  const u = $('#under'), dim = $('#dim');
  if (go && s) { s._out = true; s._el.style.pointerEvents = 'none'; }
  glide(tr => {
    el.style.transition = 'transform ' + tr; el.style.transform = dir === 'x' ? `translate3d(${go ? '100%' : 0},0,0)` : `translate3d(0,${go ? '100%' : 0},0)`;
    if (s) { const sc = s._el.firstChild; sc.style.transition = 'opacity ' + tr; sc.style.opacity = go ? 0 : 1; }
    if (kind === 'tab') { u.style.transition = 'transform ' + tr; dim.style.transition = 'opacity ' + tr; u.style.transform = `translate3d(${go ? 0 : -25}%,0,0)`; dim.style.opacity = go ? 0 : .1; }
  }, go ? size - d : d, Math.abs(v), () => {
    const clean = () => {
      el.style.transition = 'none'; el.style.transform = ''; el.style.willChange = ''; void el.offsetWidth; el.style.transition = '';
      u.style.transition = u.style.transform = dim.style.transition = dim.style.opacity = ''; document.body.classList.remove('swiping');
    };
    if (go && s) { dropSheets([s]); document.body.classList.remove('swiping'); return; }
    if (go && kind === 'wo') { ui.woOpen = false; render(); }
    if (go && kind === 'tab') { // новая вкладка рисуется за краем экрана, и только готовая встаёт на место своей копии
      const y = u.scrollTop, v = prevTab(); ui.back.pop(); goTab(v); $('#main').scrollTop = y;
      let once = false; const put = () => { if (once) return; once = true; if (settle === put) settle = null; clean(); primeSoon(); };
      settle = put; requestAnimationFrame(() => requestAnimationFrame(put)); setTimeout(put, 80); return;
    }
    clean();
  });
}
const primeSoon = () => setTimeout(() => { if (!gest && !settle) primeUnder(); }, 500);
document.addEventListener('touchend', () => gestEnd(true)); document.addEventListener('touchcancel', () => gestEnd(false));

// лёгкий отклик: Android — vibrate, iPhone (iOS 18+) — переключатель-switch даёт системный тактильный щелчок
const hapticEl = (() => { const l = document.createElement('label'); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(l); return l; })();
function haptic() { try { if (!(navigator.vibrate && navigator.vibrate(12))) hapticEl.click(); } catch {} }
let toastT, undoFn;
function toast(html, undo) { const t = $('#toast'); undoFn = undo; t.innerHTML = html + (undo ? '<button data-a="undo">Вернуть</button>' : ''); t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', undo ? 5000 : 2600); }

// ---------- главный рендер
function renderTabs() {
  const t = [['home', 'home', 'Сегодня'], ['hist', 'cal', 'История'], ['ex', 'dumb', 'Упражнения'], ['me', 'user', 'Профиль']];
  const nav = $('#tabs'); // кнопки создаются один раз: иначе подложка и цвет не успевают плавно перейти
  if (!nav.firstChild) nav.innerHTML = '<i class="pill"></i>' + t.map(x => `<button data-a="tab" data-v="${x[0]}">${ico(x[1])}${x[2]}</button>`).join('');
  nav.style.setProperty('--i', t.findIndex(x => x[0] === ui.tab));
  nav.querySelectorAll('button').forEach(b => { const on = b.dataset.v === ui.tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  const m = $('#mini'), a = db.active;
  const mini = !!a && !ui.woOpen && ui.tab !== 'home'; // на «Сегодня» есть большая кнопка
  m.classList.toggle('on', mini);
  m.innerHTML = mini ? `<span class="dot"></span><button class="grow ell" data-a="openWo" style="text-align:left"><b>${esc(a.name)}</b></button>${a.wid ? '' : `<span class="n" data-clock>${fClock(Date.now() - a.start)}</span>`}<button class="btn sm" data-a="openWo">Открыть</button>` : '';
}
function applyTheme() {
  const th = db.settings.theme || 'auto', r = document.documentElement;
  if (th === 'auto') r.removeAttribute('data-theme'); else r.dataset.theme = th;
  const bg = (THEMES.find(t => t[0] === th) || THEMES[0])[2];
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => m.content = th === 'auto' ? (i ? '#0B0C0E' : '#FFFFFF') : bg);
}
function render() {
  applyTheme();
  $('#main').innerHTML = VIEWS[ui.tab]();
  renderTabs(); renderWo(); renderSheets(); tick();
  showOn();
  $('#main').style.paddingBottom = `calc(var(--sb) + ${db.active && !ui.woOpen && ui.tab !== 'home' ? 170 : 110}px)`;
}

// ---------- действия
const A = {};
A.undo = () => { const f = undoFn; undoFn = null; $('#toast').className = ''; f?.(); };
A.month = el => { const k = el.dataset.k ? +el.dataset.k : undefined; openSheet({t:'month', k, full:true}); if (k !== undefined && k < mKey(Date.now())) { db.settings.seenReport = k; save(); setTimeout(refreshMain, 300); } };
A.mNav = el => { const s = topS(), keys = monthKeys(), i = keys.indexOf(s.k ?? keys.at(-1)) + +el.dataset.v; if (keys[i] === undefined) return; s.k = keys[i]; if (s.k === mKey(Date.now()) - 1 && db.settings.seenReport !== s.k) { db.settings.seenReport = s.k; save(); } renderSheets(); document.querySelector('#sheets .sw:last-child .sheet').scrollTop = 0; };
A.tab = el => {
  const v = el.dataset.v; if (v === 'me') ibSync();
  if (ui.tab === v) { $('#main').scrollTo({top:0, behavior:'smooth'}); return; }
  ui.back = [...ui.back.filter(x => x !== v), ui.tab].slice(-6); goTab(v); enter(); primeSoon();
};
function goTab(v) { ui.tops[ui.tab] = $('#main').scrollTop; ui.tab = v; render(); $('#main').scrollTop = ui.tops[v] || 0; underKey = null; }
const prevTab = () => ui.back.at(-1) || 'home';
A.close = el => {
  const tip = topS()?.full && el?.closest('.grab') && !db.settings.swipeTip;
  closeSheet(); if (tip) { db.settings.swipeTip = true; save(); toast('Назад можно и свайпом вправо'); }
};
A.hideProblem = () => { loadProblem = ''; render(); };
A.hideHint = () => { db.settings.hint = false; save(); render(); };
A.startMenu = () => openSheet({t:'start'});
A.startEmpty = () => startWo([], '');
A.backOpen = () => closeSheet().then(() => openSheet({t:'backDate'}));
A.day = el => {
  const t = +el.dataset.t, today = dayStart(Date.now()).getTime();
  if (t > today) return toast('Этот день ещё впереди');
  const ws = db.workouts.filter(w => dayStart(w.start).getTime() === t);
  openSheet({t:'day', d:t, time:dayTime(t), dur:60, full:ws.length > 0});
};
const dayTime = t => { const n = new Date(Date.now() - 3600e3); return t === dayStart(Date.now()).getTime() && n.getHours() < 18 ? pad(dayStart(n).getTime() === t ? n.getHours() : 0) + ':' + pad(dayStart(n).getTime() === t ? n.getMinutes() : 0) : '18:00'; };
A.perToggle = el => {
  const key = isoDay(+el.dataset.t), p = db.period || (db.period = []), i = p.indexOf(key);
  i < 0 ? p.push(key) : p.splice(i, 1); save(); haptic();
  refreshTop(); if (db.active) renderWo();
  refreshMain();
};
A.perFill = el => { const t = +el.dataset.t, p = db.period || (db.period = []); for (let i = 1; i <= 4; i++) { const k = isoDay(t + i * 864e5 + 3600e3); if (!p.includes(k)) p.push(k); } save(); refreshTop(); refreshMain(); toast('Отмечено 5 дней'); };
A.dayDur = el => { const s = topS(); s.time = $('#daytime').value || s.time; s.dur = +el.dataset.v; refreshTop(); };
const backRange = s => { const [h, m] = (($('#daytime') && $('#daytime').value) || s.time).split(':').map(Number); const st = new Date(s.d); st.setHours(h || 0, m || 0, 0, 0); const t = Math.max(s.d, Math.min(st.getTime(), Date.now() - s.dur * 60000)); return {start:t, end:t + s.dur * 60000}; };
A.backTpl = el => {
  const s = topS(), t = db.templates.find(x => x.id === el.dataset.id), back = backRange(s);
  if (!t || !t.ex.length) return;
  openSheet({t:'tplStart', id:t.id, sel:tplSel(t), full:true, back});
};
A.backEmpty = () => startWo([], '', null, backRange(topS()));
A.backPick = () => { const v = $('#backdate').value; if (!v) return toast('Выбери дату'); const [y, m, d] = v.split('-').map(Number); const t = new Date(y, m - 1, d).getTime(); if (t > Date.now()) return toast('Этот день ещё впереди'); closeSheet().then(() => openSheet({t:'day', d:t, time:dayTime(t), dur:60})); };
A.startTpl = el => {
  const t = db.templates.find(x => x.id === el.dataset.id); if (!t) return;
  if (!t.ex.length) return A.tplEdit(el);
  if (!t.name.trim()) { t.name = 'Шаблон ' + db.templates.length; save(); }
  if (ui.sheets.some(x => x.t === 'tplStart' && x.id === t.id && !x._out)) return closeSheet(); // правили шаблон из выбора — вернуться к нему
  openSheet({t:'tplStart', id:t.id, sel:tplSel(t), full:true});
};
// короткий шаблон отмечен целиком; длинный — список на выбор, отмечено то, что было в прошлый раз
const tplSel = t => { const last = db.workouts.find(w => w.tpl === t.id); return t.ex.length <= 5 ? [...t.ex] : last ? t.ex.filter(id => last.items.some(i => i.ex === id)) : []; };
A.tsT = el => { const s = topS(), id = el.dataset.id, i = s.sel.indexOf(id); i < 0 ? s.sel.push(id) : s.sel.splice(i, 1); refreshTop(); };
A.tsAll = () => { const s = topS(), t = db.templates.find(x => x.id === s.id); s.sel = s.sel.length === t.ex.length ? [] : [...t.ex]; refreshTop(); };
A.tsGo = () => { const s = topS(), t = db.templates.find(x => x.id === s.id); startWo(t.ex.filter(id => s.sel.includes(id)), t.name, t.id, s.back); };
A.repeat = el => { const w = db.workouts.find(x => x.id === el.dataset.id); if (w) startWo(w.items.map(i => i.ex), w.name, w.tpl); };
A.openWo = () => { ui.woOpen = true; clearSheets(); render(); wake(); };
A.minWo = () => { ui.woOpen = false; render(); };
A.grp = el => { ui.grp = el.dataset.v; render(); };
A.exInfo = el => openSheet({t:'ex', id:el.dataset.id, full:true});
A.exMode = el => { topS().mode = el.dataset.v; refreshTop(); };
A.woInfo = el => openSheet({t:'wo', id:el.dataset.id, full:true});
A.addEx = () => openSheet({t:'pick', mode:'wo', sel:[], full:true});
A.addOne = el => { db.active.items.push({ex:el.dataset.id, sets:newSets(el.dataset.id)}); save(); clearSheets(); ui.woOpen = true; render(); toast('Упражнение добавлено'); };
A.pickT = el => { const s = topS(), id = el.dataset.id, i = s.sel.indexOf(id); i < 0 ? s.sel.push(id) : s.sel.splice(i, 1); el.classList.toggle('on'); const b = document.querySelector('#sheets .sw:last-child [data-a="pickDone"]'); b.disabled = !s.sel.length; b.textContent = pickLabel(s); };
A.pgrp = el => { topS().g = el.dataset.v; refreshTop(); };
A.pickDone = () => {
  const s = topS(); if (!s.sel.length) return;
  if (s.mode === 'tpl') { const t = db.templates.find(x => x.id === s.tpl); t.ex.push(...s.sel.filter(id => !t.ex.includes(id))); save(); closeSheet().then(refreshTop); render(); return; }
  s.sel.forEach(id => db.active.items.push({ex:id, sets:newSets(id)})); save();
  closeSheet().then(() => { renderWo(); const b = $('#wobody'); b.scrollTo({top:b.scrollHeight, behavior:'smooth'}); });
};
A.setType = el => { const s = db.active.items[el.dataset.e].sets[el.dataset.s]; s.wu = !s.wu; if (s.wu) s.pr = false; save(); renderWo(); toast(s.wu ? 'Разминка — не идёт в рекорды' : 'Рабочий подход'); };
A.usePrev = el => { const it = db.active.items[el.dataset.e], s = it.sets[el.dataset.s], p = prevSet(it.ex, +el.dataset.s); if (!p) return; s.w = p.w ?? null; s.r = p.r; delete s.off; save(); renderWo(); };
A.addSet = el => { const it = db.active.items[el.dataset.e], l = it.sets.at(-1); it.sets.push({w:l?.w ?? null, r:l?.r ?? null, d:!!(db.active.wid && l?.r)}); ui.fx = el.dataset.e + ':' + (it.sets.length - 1); save(); renderWo(); };
A.delSet = el => { const it = db.active.items[el.dataset.e]; if (it.sets.length < 2) return; const x = it.sets.pop(); save(); renderWo(); if (x.d || x.r) toast('Подход убран', () => { it.sets.push(x); save(); if (db.active) renderWo(); }); };
A.check = el => {
  unlockAudio();
  const ei = +el.dataset.e, si = +el.dataset.s, it = db.active.items[ei], s = it.sets[si], e = exById(it.ex);
  if (s.d) { s.d = false; s.pr = false; if (db.active.wid) s.off = true; db.active.restEnd = 0; save(); renderWo(); tick(); return; } // off: снятая при правке галочка убирает подход
  const ph = placeholder(it, si);
  if (s.w == null && e.k !== 't') s.w = ph?.w ?? (e.k === 'bw' ? 0 : null);
  if (s.r == null) s.r = ph?.r ?? null;
  if (!s.r) { toast(e.k === 't' ? 'Впиши время в секундах' : 'Впиши количество повторов'); return; }
  if (e.k === 'w' && s.w == null) { toast('Впиши вес. Без веса — поставь 0'); return; }
  s.d = true; delete s.off; if (!db.active.wid) db.active.last = Date.now(); haptic();
  if (!s.wu && !db.active.wid) {
    const prev = bestScore(it.ex, db.active.wid), cur = Math.max(...it.sets.filter((x, i) => x.d && !x.wu && i !== si).map(x => score(x, e.k)), 0);
    if (prev > 0 && score(s, e.k) > Math.max(prev, cur)) { it.sets.forEach(x => x.pr = false); s.pr = true; toast(`${PR}${esc(e.name)} — <span class="n">${fSet(s, e)}</span>`); }
  }
  ui.fx = ei + ':' + si; save(); renderWo(); woStatUpdate();
  if (!db.active.wid && db.settings.rest) startRest(s.wu ? Math.min(60, db.settings.rest) : db.settings.rest);
};
A.restStart = () => { unlockAudio(); startRest(db.settings.rest || 90); };
A.restAdd = el => { const a = db.active; if (!a.restEnd) return; a.restEnd = Math.max(Date.now() + 1000, a.restEnd + el.dataset.v * 1000); a.restTot = Math.max(a.restTot, (a.restEnd - Date.now()) / 1000); save(); tick(); };
A.restSkip = () => { db.active.restEnd = 0; save(); tick(); };
A.exMenu = el => { ui.menuE = +el.dataset.e; const e = exById(db.active.items[ui.menuE].ex); openSheet({t:'menu', items:[['menuInfo', 'info', 'Техника и прогресс'], ['menuSwap', 'repeat', 'Тренажёр занят, заменить'], ['menuNote', 'edit', db.notes[e.id] ? 'Изменить заметку' : 'Добавить заметку'], ...(canPair(e) ? [['menuPair', 'dumb', isPair(e.id) ? 'Вписывать общий вес' : 'Вписывать вес одной гантели']] : []), ['menuUp', 'up', 'Переместить выше'], ['menuDown', 'down', 'Переместить ниже'], ['menuDel', 'trash', 'Убрать из тренировки', 1]]}); };
A.menuInfo = () => { const id = db.active.items[ui.menuE].ex; closeSheet().then(() => openSheet({t:'ex', id, full:true})); };
A.menuNote = () => { const id = db.active.items[ui.menuE].ex; closeSheet().then(() => editNote(id)); };
A.menuPair = () => { const id = db.active.items[ui.menuE].ex; closeSheet().then(() => setPair(id, !isPair(id))); };
A.menuSwap = () => { const e = ui.menuE; closeSheet().then(() => openSheet({t:'swap', e, full:true})); };
A.note = el => editNote(el.dataset.id);
function editNote(id) {
  openSheet({t:'text', title:'Заметка', sub:exById(id).name, value:db.notes[id] || '', ph:'Сиденье на 4, узкий хват', max:120, ok:v => { if (v) db.notes[id] = v; else delete db.notes[id]; save(); render(); }});
}
A.feel = el => { const it = db.active.items[el.dataset.e], v = +el.dataset.v; if (it.f === v) delete it.f; else it.f = v; save(); haptic(); renderWo(); };
// способ ввода веса гантелей; прошлые записи меняются только по прямому ответу
A.pair = el => { const on = el.dataset.v === '1'; if (on !== isPair(el.dataset.id)) setPair(el.dataset.id, on); };
const exSets = id => [...db.workouts, ...(db.active ? [db.active] : [])].flatMap(w => w.items.filter(i => i.ex === id).flatMap(i => i.sets)).filter(s => s.w > 0);
function setPair(id, on) {
  if (on && exSets(id).length) return openSheet({t:'pair', id});
  db.settings.pair[id] = on; save(); render(); toast(on ? 'Вписывай вес одной гантели' : 'Вписывай общий вес');
}
A.pairGo = el => {
  const id = topS().id, sets = el.dataset.v === '2' ? exSets(id) : [], was = sets.map(s => s.w);
  db.settings.pair[id] = true; sets.forEach(s => { s.w *= 2; }); recomputePR(); save();
  closeSheet().then(render);
  toast(sets.length ? 'Прошлые веса удвоены' : 'Вписывай вес одной гантели', () => { db.settings.pair[id] = false; sets.forEach((s, i) => { s.w = was[i]; }); recomputePR(); save(); render(); });
};
A.swapTo = el => {
  const a = db.active, i = topS().e, old = a?.items[i]; if (!old) return closeSheet();
  const before = [...a.items], done = old.sets.filter(s => s.d), id = el.dataset.id;
  a.items.splice(i, 1, ...(done.length ? [{...old, sets:done}] : []), {ex:id, sets:newSets(id)}); // сделанные подходы остаются
  save(); closeSheet().then(renderWo);
  toast('Упражнение заменено', () => { if (db.active === a) { a.items = before; save(); renderWo(); } });
};
const mv = d => { const it = db.active.items, i = ui.menuE, j = i + d; if (j < 0 || j >= it.length) return closeSheet(); [it[i], it[j]] = [it[j], it[i]]; save(); closeSheet().then(renderWo); };
A.menuUp = () => mv(-1); A.menuDown = () => mv(1);
A.menuDel = () => { const a = db.active, i = ui.menuE, [x] = a.items.splice(i, 1); save(); closeSheet().then(renderWo); toast('Упражнение убрано', () => { if (db.active === a) { a.items.splice(i, 0, x); save(); renderWo(); } }); };
A.finish = () => finish();
A.askOk = () => { topS().yes = true; closeSheet(); };
A.finGo = () => closeSheet().then(() => finish(true));
A.finMark = () => { db.active.items.forEach(it => it.sets.forEach((s, si) => { if (!s.d && s.r > 0) { fillW(it, si); s.d = true; } })); save(); closeSheet().then(() => finish(true)); };
A.bwAll = () => openSheet({t:'bw'});
A.bwDel = el => { const i = db.body.findIndex(x => x.t === +el.dataset.t); if (i < 0) return; const [x] = db.body.splice(i, 1); save(); render(); toast('Запись удалена', () => { db.body.push(x); save(); render(); }); };
A.cancelWo = async () => { if (!await (db.active.wid ? ask('Выйти без сохранения?', 'Тренировка останется такой, какой была.', 'Не сохранять', 'Продолжить') : ask('Удалить эту тренировку?', 'Отмеченные подходы не сохранятся.', 'Удалить', 'Продолжить тренировку'))) return; db.active = null; ui.woOpen = false; save(); releaseWake(); render(); };
A.editWo = el => {
  if (db.active) { toast('Сначала заверши текущую тренировку'); return; }
  const w = db.workouts.find(x => x.id === el.dataset.id);
  db.active = {wid:w.id, start:w.start, end:w.end, name:w.name, tpl:w.tpl, items:w.items.map(it => ({ex:it.ex, f:it.f, sets:it.sets.map(s => ({...s, d:true}))})), restEnd:0, restTot:0};
  clearSheets(); ui.woOpen = true; save(); render();
};
A.delWo = async el => { if (db.active?.wid === el.dataset.id) { toast('Сначала закончи её редактирование'); return; } const w = db.workouts.find(x => x.id === el.dataset.id); if (!w || !await ask('Удалить тренировку?', `${w.name}, ${fDate(w.start)}. Все её подходы пропадут из истории.`, 'Удалить')) return; db.workouts = db.workouts.filter(x => x !== w); recomputePR(); save(); closeSheet().then(render); toast('Тренировка удалена', () => { db.workouts.push(w); sortWo(); recomputePR(); save(); render(); }); };
A.saveTpl = el => { const w = db.workouts.find(x => x.id === el.dataset.id); openSheet({t:'text', title:'Название шаблона', value:w.name, ok:v => { const t = {id:uid(), name:v || w.name, ex:w.items.map(i => i.ex)}; db.templates.push(t); w.tpl = t.id; save(); render(); toast('Шаблон сохранён'); }}); };
A.textOk = () => { const s = topS(), v = $('#tx').value.trim(), bad = s.bad?.(v); if (bad) return toast(bad); closeSheet().then(() => s.ok(v)); };
A.newTpl = () => { const t = {id:uid(), name:'', ex:[]}; db.templates.push(t); save(); render(); openSheet({t:'tpl', id:t.id, full:true, isNew:true}); };
A.tplEdit = el => openSheet({t:'tpl', id:el.dataset.id, full:true});
const curTpl = () => db.templates.find(x => x.id === topS()?.id);
A.tplAdd = () => openSheet({t:'pick', mode:'tpl', tpl:topS().id, sel:[], full:true});
A.tplRm = el => { const t = curTpl(), i = +el.dataset.i, [x] = t.ex.splice(i, 1); save(); render(); toast('Упражнение убрано из шаблона', () => { t.ex.splice(i, 0, x); save(); render(); }); };
A.tplMv = el => { const ex = curTpl().ex, i = +el.dataset.i; if (i > 0) { [ex[i - 1], ex[i]] = [ex[i], ex[i - 1]]; save(); refreshTop(); } };
A.tplDel = async () => { const id = topS().id; if (!await ask('Удалить шаблон?', 'Прошлые тренировки останутся в истории.', 'Удалить')) return; db.templates = db.templates.filter(x => x.id !== id); save(); closeSheet().then(() => { dropSheets(ui.sheets.filter(x => x.t === 'tplStart' && x.id === id)); render(); }); };
A.newEx = el => openSheet({t:'newEx', g:'legs', k:'w', name:cap(el?.dataset?.n || ' ').trim()});
A.nxG = el => { const s = topS(); s.name = $('#nxname').value; s.g = el.dataset.v; refreshTop(); };
A.nxK = el => { const s = topS(); s.name = $('#nxname').value; s.k = el.dataset.v; refreshTop(); };
A.nxSave = () => {
  const s = topS(), name = $('#nxname').value.trim(); if (!name) { toast('Впиши название'); return; }
  const e = {id:'c_' + uid(), name, g:s.g, k:s.k, cue:''}; db.custom.push(e); db.settings.mine = [...mineIds(), e.id]; save(); // сразу в «Мои», иначе в списке по умолчанию его не видно
  closeSheet().then(() => { const p = topS(); if (p && p.t === 'pick') { p.sel.push(e.id); refreshTop(); } render(); });
  toast('Упражнение создано');
};
A.toggleMine = el => { const id = el.dataset.id, m = [...mineIds()], i = m.indexOf(id); i < 0 ? m.push(id) : m.splice(i, 1); db.settings.mine = m; save(); refreshTop(); refreshMain(); toast(i < 0 ? 'Добавлено в мои упражнения' : 'Убрано из моих'); };
A.delEx = async el => { if (!await ask('Удалить упражнение?', 'Записи в прошлых тренировках останутся.', 'Удалить')) return; const id = el.dataset.id, e = db.custom.find(x => x.id === id); if (e) e.del = true; db.settings.mine = mineIds(); db.templates.forEach(t => t.ex = t.ex.filter(x => x !== id)); save(); closeSheet().then(render); };
A.goal = el => { db.settings.goal = Math.min(7, Math.max(1, db.settings.goal + +el.dataset.v)); save(); render(); };
A.restDef = el => { db.settings.rest = +el.dataset.v; save(); render(); };
A.tgl = el => { const k = el.dataset.v; db.settings[k] = !db.settings[k]; save(); haptic(); el.querySelector('.tg').classList.toggle('on', db.settings[k]); if (k === 'wake') db.settings.wake ? wake() : releaseWake(); };
A.pushNo = () => { db.settings.pushAsk = true; save(); renderWo(); };
A.pushTgl = async () => {
  if (pushOn()) { try { await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); } catch {} pushSt = null; ls(PUSH, 'null'); render(); return toast('Уведомления выключены'); }
  const p = await Notification.requestPermission(); db.settings.pushAsk = true; save();
  if (p !== 'granted') { render(); return toast('Уведомления запрещены. Разрешить: Настройки → Уведомления → Lift'); }
  try { await pushSub(); sentRest = 0; syncRest(); toast('Уведомления включены'); } catch { toast('Не получилось включить. Проверь интернет'); }
  render();
};
A.theme = el => { db.settings.theme = el.dataset.v; save(); haptic(); document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(render) : render(); };
A.ibOpen = () => { openSheet({t:'ib', full:true, vs:'prev'}); ibCount(); ibSync(true); };
A.ibConnect = el => {
  if (!db.settings.ibKey) { const a = new Uint8Array(18); crypto.getRandomValues(a); db.settings.ibKey = [...a].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[b % 57]).join('') + 'Lf'; save(); }
  el.href = `https://t.me/${IB_BOT}?start=${db.settings.ibKey}`; // ссылка открывается штатно (в PWA iOS — в Telegram)
  setTimeout(() => refreshTop(), 300);
};
A.ibCur = el => { const s = topS(); if (s.cur === el.dataset.v) return; s.cur = el.dataset.v; s.anim = true; refreshTop(); ibCount(); haptic(); };
A.ibVs = el => { const s = topS(); s.vs = el.dataset.v; s.anim = true; refreshTop(); ibCount(); };
A.ibChart = el => { topS().chart = el.dataset.v; refreshTop(); };
A.ibBodyK = el => { topS().body = el.dataset.v; refreshTop(); };
A.ibAll = () => { const t = topS(); t.all = !t.all; refreshTop(); };
A.ibDel = async el => {
  const d = el.dataset.v; if (!await ask(`Удалить замер от ${ibD(d)}?`, 'Его можно будет снова прислать боту.', 'Удалить')) return;
  try { const r = await fetch(IB_API + '?k=' + db.settings.ibKey + '&date=' + d, {method:'DELETE'}); const j = await r.json(); if (!r.ok || !Array.isArray(j.reports)) throw 0; db.inbody = j.reports; save(); refreshTop(); toast('Замер удалён'); }
  catch { toast('Нет связи — попробуй, когда будет интернет'); }
};
A.addBw = () => openSheet({t:'text', title:'Вес тела, кг', numeric:true, value:db.body.length ? String([...db.body].sort((a, b) => b.t - a.t)[0].v).replace('.', ',') : '', bad:v => { const n = num(v); return !n || n < 20 || n > 400 ? 'Проверь число: от 20 до 400 кг' : ''; }, ok:v => { const n = num(v), today = dayStart(Date.now()).getTime(); db.body = db.body.filter(b => dayStart(b.t).getTime() !== today); db.body.push({t:Date.now(), v:n}); save(); render(); }});
A.plates = () => openSheet({t:'plates', bar:20, v:''});
A.plBar = el => { const s = topS(); s.bar = +el.dataset.v; s.v = $('#plv').value; refreshTop(); };
A.orm = () => openSheet({t:'orm'});
A.export = async () => {
  const blob = new Blob([JSON.stringify({...db, settings:{...db.settings, cloud:''}})], {type:'application/json'});
  const name = `lift-${isoDay(Date.now())}.json`;
  const file = new File([blob], name, {type:'application/json'});
  const done = () => { db.settings.backup = Date.now(); save(); render(); toast('Копия сохранена'); };
  if (navigator.canShare?.({files:[file]})) { try { await navigator.share({files:[file], title:'Lift — копия данных'}); done(); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); done();
};
// код копии в файл не попадает: файл могут переслать, а код открывает и будущие копии
const validDb = d => d && Array.isArray(d.workouts) && d.workouts.every(w => w && w.id && w.start > 0 && w.end > 0 && Array.isArray(w.items) && w.items.every(i => i && i.ex && Array.isArray(i.sets))) && Array.isArray(d.templates) && d.templates.every(t => t && Array.isArray(t.ex));
function replaceDb(d, code = db.settings.cloud) { // прежние данные остаются в .before-restore
  const saved = db.settings.cloudSaved;
  ls(KEY + '.before-restore', JSON.stringify(db)); db = hydrate(d); db.settings.cloud = code || ''; db.settings.cloudSaved = saved;
  sortWo(); recomputePR(); ls(CLOUD, '{}'); save(); clearSheets(); ui.woOpen = false; render();
}
const NONET = 'Нет связи. Попробуй, когда будет интернет';
A.cloud = () => openSheet({t:'cloud'});
A.cloudIn = () => openSheet({t:'cloudIn'});
A.cloudOn = async el => {
  el.disabled = true; el.textContent = 'Отправляю…';
  const a = crypto.getRandomValues(new Uint8Array(20)); db.settings.cloud = [...a].map(b => ABC[b % 32]).join(''); db.settings.cloudSaved = false; ls(CLOUD, '{}');
  if (!await cloudPush()) { db.settings.cloud = ''; save(); el.disabled = false; el.textContent = 'Включить копию'; return toast(NONET); }
  save(); render(); toast('Копия включена. Сохрани код');
};
A.cloudShare = async () => {
  const text = 'Код копии дневника: ' + showCode(db.settings.cloud), ok = () => { db.settings.cloudSaved = true; save(); refreshMain(); };
  if (navigator.share) { try { await navigator.share({text}); return ok(); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); ok(); toast('Код скопирован. Вставь его в Заметки'); } catch { toast('Перепиши код вручную'); }
};
A.cloudNow = async () => { ls(CLOUD, JSON.stringify({...cloudSt(), h:''})); toast(await cloudPush() ? 'Копия обновлена' : NONET); };
A.cloudOff = async () => {
  if (!await ask('Выключить копию?', 'Копии на сервере удалятся. Всё, что на телефоне, останется.', 'Выключить и удалить')) return;
  try { await cloudReq(db.settings.cloud, 'DELETE'); } catch { return toast(NONET); }
  clearTimeout(cloudT); db.settings.cloud = ''; db.settings.cloudSaved = false; ls(CLOUD, '{}'); save(); render(); toast('Копия удалена с сервера');
};
A.cloudFind = async () => {
  const s = topS(), code = readCode($('#ccode').value); s.v = $('#ccode').value;
  if (!code) return toast('Проверь код: в нём 20 букв и цифр');
  try { const d = await (await cloudReq(code, 'GET')).json(); if (!d.copies.length) return toast('По этому коду копий нет. Проверь код'); s.code = code; s.list = d.copies; refreshTop(); } catch { toast(NONET); }
};
A.cloudGet = async el => {
  const s = topS(); let d;
  try { d = JSON.parse(await unseal(s.code, new Uint8Array(await (await cloudReq(s.code, 'GET', '?day=' + el.dataset.v)).arrayBuffer()))); if (!validDb(d)) throw 0; } catch (e) { return toast(e instanceof TypeError ? NONET : 'Эту копию не получилось открыть. Выбери другую'); }
  const n = d.workouts.length, m = db.workouts.length;
  if ((m || db.active) && !await ask('Заменить текущие данные?', `В копии ${n} ${plural(n, 'тренировка', 'тренировки', 'тренировок')}, на телефоне ${m}.${db.active ? ' Начатая тренировка пропадёт.' : ''}`, 'Заменить')) return;
  releaseWake(); replaceDb(d, s.code); ls(CLOUD, JSON.stringify({h:'', t:s.list[0].t})); db.settings.cloudSaved = true; save(); toast('Данные вернулись');
};
A.hideCloud = () => { db.settings.cloudHide = true; save(); render(); };
A.measAdd = () => openSheet({t:'measIn', full:true});
A.measOpen = el => openSheet({t:'meas', m:el.dataset.v, full:true});
A.measTab = el => { topS().m = el.dataset.v; refreshTop(); };
A.measSave = () => {
  const day = $('#msdate').value; if (!day || day > isoDay(Date.now())) return toast('Проверь дату');
  const rec = {}; for (const i of document.querySelectorAll('[data-ms]')) { if (!i.value.trim()) continue; const n = num(i.value); if (!n || n < 15 || n > 200) { i.focus(); return toast(`${MEAS[i.dataset.ms][0]}: проверь число, от 15 до 200 см`); } rec[i.dataset.ms] = n; }
  if (!Object.keys(rec).length) return toast('Впиши хотя бы один замер');
  const same = db.meas.find(m => isoDay(m.t) === day); if (same) Object.assign(same, rec); else db.meas.push({t:Date.parse(day + 'T12:00:00'), ...rec});
  save(); closeSheet().then(render); toast('Замеры сохранены');
};
A.measDel = el => {
  const m = db.meas.find(x => x.t === +el.dataset.t), k = el.dataset.v; if (!m) return; const v = m[k]; delete m[k];
  db.meas = db.meas.filter(x => Object.keys(MEAS).some(q => x[q] > 0)); save(); render();
  if (!db.meas.length) closeSheet();
  toast('Замер удалён', () => { m[k] = v; if (!db.meas.includes(m)) db.meas.push(m); save(); render(); });
};
A.restoreBak = async () => {
  let b; try { b = JSON.parse(ls(BAK)); } catch { return; }
  if (!await ask(`Вернуть автокопию от ${fDate(b.t, {day:'numeric', month:'long'})}?`, `В ней ${b.data.workouts.length} ${plural(b.data.workouts.length, 'тренировка', 'тренировки', 'тренировок')}, сейчас — ${db.workouts.length}. Всё, что записано после копии, пропадёт.`, 'Вернуть автокопию')) return;
  replaceDb(b.data); toast('Данные возвращены к автокопии');
};
A.import = () => $('#file').click();
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!validDb(d)) throw 0;
    if (!await ask('Заменить текущие данные копией?', `В копии ${d.workouts.length} ${plural(d.workouts.length, 'тренировка', 'тренировки', 'тренировок')}, сейчас — ${db.workouts.length}.`, 'Заменить')) return;
    replaceDb(d); toast('Данные восстановлены');
  } catch { toast('Этот файл не похож на копию Lift'); }
});
A.wipe = async () => { if (!await ask('Удалить все данные?', 'Пропадут все тренировки, шаблоны, вес и настройки.', 'Удалить всё')) return; if (!await ask('Точно удалить?', db.settings.cloud ? 'Вернуть их можно будет только по коду копии или из файла.' : 'Вернуть их можно будет только из сохранённого файла копии.', 'Да, удалить навсегда', 'Нет, оставить')) return; releaseWake(); clearTimeout(cloudT); ls(CLOUD, '{}'); db = fresh(); save(); ui.tab = 'home'; render(); };

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled || Date.now() - sortEndAt < 400) return;
  if (el.closest('.sw.out') || (!db.active && el.closest('#wo,#rest'))) return; // шторка уже закрывается / тренировка уже завершена
  if (el.tagName === 'A') { A[el.dataset.a]?.(el); return; } // ссылка: обновили href и даём браузеру перейти
  A[el.dataset.a]?.(el);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) {
    if (!db.active) return;
    const s = db.active.items[t.dataset.e].sets[t.dataset.s];
    let v = num(t.value); if (v != null && t.dataset.f === 'r') v = Math.round(v);
    if (v != null && t.dataset.f === 'w' && isPair(db.active.items[t.dataset.e].ex)) v *= 2;
    s[t.dataset.f] = v == null ? null : Math.max(0, v); delete s.off;
    if (db.active.wid) { s.d = s.r > 0; t.closest('.set').classList.toggle('done', s.d); woStatUpdate(); }
    else if (s.d) woStatUpdate();
    saveSoon(); return;
  }
  switch (t.id) {
    case 'q': ui.q = t.value; $('#exlist').innerHTML = exList(); break;
    case 'pq': { const s = topS(); s.q = t.value; $('#plist').innerHTML = pickList(s); break; }
    case 'woname': if (!db.active) break; db.active.name = t.value; saveSoon(); break;
    case 'pname': db.settings.name = t.value.trim(); saveSoon(); break;
    case 'tplname': { const c = curTpl(); if (c) { c.name = t.value; saveSoon(); } break; }
    case 'daytime': { const s = topS(); if (s && t.value) s.time = t.value; break; }
    case 'plv': { const s = topS(); s.v = t.value; const tmp = document.createElement('div'); tmp.innerHTML = SH.plates(s); $('#plout').replaceWith(tmp.querySelector('#plout')); break; }
    case 'ormw': case 'ormr': { const s = topS(); s.w = $('#ormw').value; s.r = $('#ormr').value; const tmp = document.createElement('div'); tmp.innerHTML = SH.orm(s); $('#ormout').replaceWith(tmp.querySelector('#ormout')); break; }
  }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.dataset.f || !db.active?.wid) return;
  const it = db.active.items[t.dataset.e]; fillW(it, +t.dataset.s); saveSoon(); woStatUpdate();
  const w = t.closest('.set').querySelector('[data-f=w]'), v = wView(it.sets[t.dataset.s].w, it.ex); if (w && w !== document.activeElement && v != null) w.value = String(v).replace('.', ',');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && topS()) return closeSheet();
  if (e.key !== 'Enter') return;
  if (e.target.id === 'tx') A.textOk(); else if (e.target.id === 'nxname') e.target.blur(); else if (e.target.id === 'ccode') A.cloudFind();
  else if (e.target.dataset.f || ['woname', 'pname', 'tplname'].includes(e.target.id)) e.target.blur();
});
document.addEventListener('focusin', e => { if (e.target.classList?.contains('in')) setTimeout(() => { try { e.target.setSelectionRange(0, 99); } catch {} }, 0); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);


// ---------- перетаскивание порядка (тренировка, шаблон)
// ручка ⋮⋮ — сразу, заголовок упражнения — долгим нажатием. Список сворачивается, карточка приподнимается,
// соседи мягко разъезжаются (FLIP), отрисовка и автопрокрутка — по кадрам, при отпускании карточка «садится» на место.
const EASE = 'cubic-bezier(.2,.8,.2,1)';
let sortSt = null, lpT = null, lpY = 0, lpItem = null, sortEndAt = 0;
const sortKids = box => [...box.children].filter(el => el.dataset.e !== undefined);
function sortBegin(item, y) {
  const box = item.parentNode, scroller = box.closest('.wobody, .sheet') || box;
  gest = null; if (lpItem) { lpItem.classList.remove('pressing'); lpItem = null; }
  box.classList.add('sorting'); item.classList.add('dragging');
  const r = item.getBoundingClientRect(); scroller.scrollTop += (r.top + r.height / 2) - y;
  sortSt = {item, box, scroller, y, t0:performance.now(), swapAt:0, raf:0};
  haptic(); sortFrame();
}
function sortFrame() {
  const st = sortSt; if (!st) return;
  const {item, box, scroller} = st;
  // автопрокрутка: чем ближе палец к краю, тем быстрее
  const sr = scroller.getBoundingClientRect(), zone = 90;
  const up = sr.top + zone - st.y, down = st.y - (sr.bottom - zone - 40);
  if (up > 0) scroller.scrollTop -= Math.min(18, up / zone * 18);
  else if (down > 0) scroller.scrollTop += Math.min(18, down / zone * 18);
  // позиция пальца в координатах списка (offsetTop не зависит от анимаций)
  const yIn = st.y - box.getBoundingClientRect().top + box.scrollTop;
  for (let guard = 0; guard < 30; guard++) {
    const kids = sortKids(box), i = kids.indexOf(item), prev = kids[i - 1], next = kids[i + 1];
    const mid = el => el.offsetTop + el.offsetHeight / 2;
    let moved = null;
    if (prev && yIn < mid(prev)) moved = prev; else if (next && yIn > mid(next)) moved = next;
    if (!moved) break;
    const before = moved.getBoundingClientRect().top;          // FLIP: где сосед виден сейчас
    moved.style.animation = 'none'; // переставленный узел иначе заново проигрывает появление и мигает
    moved === prev ? box.insertBefore(prev, item.nextSibling) : box.insertBefore(next, item);
    const dy = before - moved.getBoundingClientRect().top;     // насколько он «прыгнул»
    moved.style.transition = 'none'; moved.style.transform = `translateY(${dy}px)`;
    moved.getBoundingClientRect();                             // зафиксировать стартовую точку
    moved.style.transition = `transform .26s ${EASE}`; moved.style.transform = '';
    const now = performance.now(); if (now - st.swapAt > 70) { haptic(); st.swapAt = now; }
  }
  const lift = Math.min(1, (performance.now() - st.t0) / 160);
  const dy = yIn - (item.offsetTop + item.offsetHeight / 2);
  item.style.transform = `translateY(${dy.toFixed(1)}px) scale(${(1 + .03 * lift).toFixed(4)})`;
  st.raf = requestAnimationFrame(sortFrame);
}
function sortMove(y) { if (sortSt) sortSt.y = y; }
function sortEnd() {
  const st = sortSt; sortSt = null; sortEndAt = Date.now(); cancelAnimationFrame(st.raf);
  const {item, box} = st;
  item.style.transition = `transform .24s ${EASE}`; item.style.transform = ''; // мягкая посадка
  item.classList.add('settling'); item.classList.remove('dragging');
  setTimeout(() => {
    sortKids(box).forEach(el => { el.style.transition = ''; el.style.transform = ''; el.style.animation = ''; });
    item.classList.remove('settling'); box.classList.remove('sorting');
    const order = sortKids(box).map(el => +el.dataset.e);
    const changed = !order.every((v, i) => v === i);
    if (box.dataset.sort === 'wo') {
      if (!db.active || order.length !== db.active.items.length) return;
      if (changed) { const it = db.active.items; db.active.items = order.map(i => it[i]); save(); }
      renderWo(); const wb = $('#wobody'); if (wb) { wb.classList.add('reveal'); setTimeout(() => wb.classList.remove('reveal'), 320); }
    } else if (changed) { const t = curTpl(); if (t) { t.ex = order.map(i => t.ex[i]); save(); refreshTop(); } }
  }, 240);
}
const sortItem = el => el.closest('[data-sort] > [data-e]');
const cancelPress = () => { clearTimeout(lpT); lpT = null; if (lpItem) { lpItem.classList.remove('pressing'); lpItem = null; } };
document.addEventListener('touchstart', e => {
  const item = sortItem(e.target); if (!item || sortSt) return;
  const y = e.touches[0].clientY;
  if (e.target.closest('.grip')) return sortBegin(item, y);
  if (!e.target.closest('.wex > .hd')) return; // долгое нажатие — только по заголовку упражнения
  cancelPress(); lpY = y; lpItem = item; item.classList.add('pressing'); // карточка чуть «вдавливается» — видно, что сейчас поднимется
  lpT = setTimeout(() => { lpT = null; sortBegin(item, lpY); }, 420);
}, {passive:true});
document.addEventListener('touchmove', e => {
  const y = e.touches[0].clientY;
  if (lpT && Math.abs(y - lpY) > 8) cancelPress();
  if (sortSt) { e.preventDefault(); sortMove(y); }
}, {passive:false});
const touchDone = () => { cancelPress(); if (sortSt) sortEnd(); };
document.addEventListener('touchend', touchDone); document.addEventListener('touchcancel', touchDone);
// мышь (для проверки на компьютере)
document.addEventListener('mousedown', e => { const item = sortItem(e.target); if (item && !sortSt && e.target.closest('.grip')) { e.preventDefault(); sortBegin(item, e.clientY); } });
document.addEventListener('mousemove', e => sortMove(e.clientY));
document.addEventListener('mouseup', () => { if (sortSt) sortEnd(); });

// ---------- запуск
recomputePR();
if (db.active && !db.active.wid) ui.woOpen = true;
render(); enter(); wake();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
if (pushOn()) pushSub().catch(() => {}); // адрес подписки может смениться
cloudSoon(3000);

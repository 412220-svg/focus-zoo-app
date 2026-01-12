import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  Modal,
  Animated,
  Dimensions,
  Easing,
  TextInput,
  StatusBar,
  Switch,
  FlatList,
} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

// === 🎨 色票系統 ===
const COLORS_LIGHT = {
  bg: '#FDFBF7',
  primary: '#4A6C56',
  secondary: '#E8F5E9',
  accent: '#F4A261',
  textMain: '#2C3E50',
  textSub: '#7F8C8D',
  card: '#FFFFFF',
  shadow: '#1e2820',
  gold: '#FFD700',
  chartBar: '#5DADE2',
  lockedBg: '#F4F6F7',
  lockedBorder: '#BDC3C7',
  lockedText: '#95A5A6',
  tagBg: '#F2F4F6',
  inputBg: '#EAECEE',
  border: '#EEE',
  danger: '#E74C3C',
  heat0: '#EBEDF0',
  heat1: '#C6E48B',
  heat2: '#7BC96F',
  heat3: '#239A3B',
  heat4: '#196127', // 熱力圖顏色 (淺色)
};

const COLORS_DARK = {
  bg: '#121212',
  primary: '#81C784',
  secondary: '#1E2820',
  accent: '#FFB74D',
  textMain: '#E0E0E0',
  textSub: '#A0A0A0',
  card: '#1E1E1E',
  shadow: '#000000',
  gold: '#FFD700',
  chartBar: '#4FC3F7',
  lockedBg: '#2C2C2C',
  lockedBorder: '#444',
  lockedText: '#666',
  tagBg: '#333',
  inputBg: '#333',
  border: '#333',
  danger: '#FF6B6B',
  heat0: '#2D333B',
  heat1: '#0E4429',
  heat2: '#006D32',
  heat3: '#26A641',
  heat4: '#39D353', // 熱力圖顏色 (深色)
};

const RARITY_COLORS = {
  Common: '#8D6E63',
  Wild: '#3498DB',
  Epic: '#9B59B6',
  Legendary: '#F1C40F',
};
const { width } = Dimensions.get('window');

// === 📚 學習科目 ===
const SUBJECTS = [
  { id: 'chi', zh: '🖌️ 國文', en: 'Chinese' },
  { id: 'math', zh: '📐 數學', en: 'Math' },
  { id: 'eng', zh: '🇬🇧 英文', en: 'English' },
  { id: 'phy', zh: '⚛️ 物理', en: 'Physics' },
  { id: 'chem', zh: '🧪 化學', en: 'Chemistry' },
  { id: 'bio', zh: '🧬 生物', en: 'Biology' },
  { id: 'earth', zh: '🌍 地科', en: 'Earth Sci' },
  { id: 'his', zh: '📜 歷史', en: 'History' },
  { id: 'geo', zh: '🧭 地理', en: 'Geography' },
  { id: 'civ', zh: '⚖️ 公民', en: 'Civics' },
  { id: 'other', zh: '🖊️ 其他', en: 'Other' },
];

// === 🌍 雙語介面 ===
const UI_TEXT = {
  zh: {
    appTitle: '專注森林',
    ready: '準備學習',
    focusing: '深度學習中',
    hatching: '能量轉化中',
    resting: '大腦休息室',
    success: '知識吸收完成!',
    newDiscovery: '✨ 新的知識夥伴 ✨',
    failed: '學習中斷',
    minutes: '分鐘',
    adjustHint: '長按調整時間',
    restBtn: '休息一下 ☕',
    newFocusBtn: '繼續學習',
    newBadge: '🎉 首次發現！',
    owned: '已收集:',
    rankTitle: '學習歷程',
    rankView: 'ℹ️ 查看詳情',
    totalFocus: '累積學習 (分)',
    totalSessions: '專注回合 (次)',
    reset: '重置所有紀錄',
    zooTitle: '生態圖鑑',
    zooProgress: '圖鑑完成度:',
    modalGreat: '收入圖鑑',
    modalClose: '關閉',
    modalUnderstand: '了解',
    alertRestEnd: '休息結束',
    alertRestEndMsg: '準備好繼續學習了嗎？',
    alertGiveUp: '要放棄這次的學習嗎？',
    alertSkipRest: '要跳過休息嗎？',
    alertReset: '確定要清空所有學習紀錄嗎？這將無法復原。',
    cancel: '取消',
    confirm: '確定',
    delete: '確定刪除',
    chartTitleMin: '近 7 日學習時數 (分)',
    chartTitleCount: '近 7 日專注次數 (次)',
    tiers: {
      l1: { t: '🌱 淺層學習', s: '適合碎片時間' },
      l2: { t: '🌿 深度學習', s: '適合完整章節' },
      l3: { t: '🌋 沉浸心流', s: '挑戰高難度課題' },
    },
    studying: '研讀: ',
    otherPlaceholder: '輸入自定義科目...',
    subjectChartTitle: '科目偏好',
    heatmapTitle: '學習熱力圖 (近90天)',
    streak: '連續',
    day: '天',
    todayGoal: '今日目標',
    goalDone: '達成!',
    settingsTitle: '系統設定',
    langLabel: '語言 (Language)',
    themeLabel: '夜間模式',
    dataLabel: '資料管理',
    version: 'v3.3 Heatmap',
  },
  en: {
    appTitle: 'Focus Zoo',
    ready: 'Ready to Learn',
    focusing: 'Deep Learning',
    hatching: 'Transforming',
    resting: 'Brain Rest',
    success: 'Session Complete!',
    newDiscovery: '✨ New Companion ✨',
    failed: 'Focus Broken',
    minutes: 'min',
    adjustHint: 'Hold to adjust time',
    restBtn: 'Take a Break ☕',
    newFocusBtn: 'Continue Learning',
    newBadge: '🎉 First Discovery!',
    owned: 'Collected:',
    rankTitle: 'Study Profile',
    rankView: 'ℹ️ Details',
    totalFocus: 'Total Mins',
    totalSessions: 'Total Sessions',
    reset: 'Reset All Data',
    zooTitle: 'Ecological Log',
    zooProgress: 'Completion:',
    modalGreat: 'Keep It',
    modalClose: 'Close',
    modalUnderstand: 'Got it',
    alertRestEnd: 'Break Over',
    alertRestEndMsg: 'Ready to focus again?',
    alertGiveUp: 'Give up this session?',
    alertSkipRest: 'Skip break?',
    alertReset: 'Delete all study records? This cannot be undone.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    chartTitleMin: 'Last 7 Days (Mins)',
    chartTitleCount: 'Last 7 Days (Count)',
    tiers: {
      l1: { t: '🌱 Light Study', s: 'Good for quick tasks' },
      l2: { t: '🌿 Deep Work', s: 'Good for chapters' },
      l3: { t: '🌋 Flow State', s: 'For hard challenges' },
    },
    studying: 'Study: ',
    otherPlaceholder: 'Type custom subject...',
    subjectChartTitle: 'Subject Dist.',
    heatmapTitle: 'Focus Heatmap (90 Days)',
    streak: 'Streak',
    day: 'Day(s)',
    todayGoal: "Today's Goal",
    goalDone: 'Done!',
    settingsTitle: 'Settings',
    langLabel: 'Language',
    themeLabel: 'Dark Mode',
    dataLabel: 'Data Management',
    version: 'v3.3 Heatmap',
  },
};

// === 🦁 完整資料庫 (102隻，依照 CSV 轉換) ===
const PET_DATABASE = [
  // C1-C45 (Common)
  {
    id: 'c1',
    emoji: '🐕',
    name: { zh: '柴犬', en: 'Shiba Inu' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '牠是現代家犬中，DNA 與狼最接近的品種之一。',
      en: 'One of the closest genetic relatives to the gray wolf.',
    },
    phrase: {
      zh: '保持野性，忠於本能。',
      en: 'Stay wild, stay true to your instincts.',
    },
  },
  {
    id: 'c2',
    emoji: '🐈',
    name: { zh: '橘貓', en: 'Orange Tabby' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '由於基因遺傳規則，每五隻橘貓中，有四隻是公的。',
      en: 'About 80% of orange tabby cats are male.',
    },
    phrase: {
      zh: '吃飽睡好，也是一種本事。',
      en: 'Eating well and sleeping well is a skill.',
    },
  },
  {
    id: 'c3',
    emoji: '🐩',
    name: { zh: '貴賓狗', en: 'Poodle' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '獨特的捲毛樣式原本是為了保護關節，方便在冰水中獵鴨。',
      en: 'Haircut originally designed to protect joints while hunting.',
    },
    phrase: {
      zh: '優雅的外表下，藏著獵人的靈魂。',
      en: "Under elegance lies a hunter's soul.",
    },
  },
  {
    id: 'c4',
    emoji: '🐈‍⬛',
    name: { zh: '黑貓', en: 'Black Cat' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '大航海時代的水手爭相飼養，相信牠們能預知風暴。',
      en: 'Sailors believed they could predict storms.',
    },
    phrase: {
      zh: '在風暴來臨前，保持平靜。',
      en: 'Stay calm before the storm.',
    },
  },
  {
    id: 'c5',
    emoji: '🐹',
    name: { zh: '黃金倉鼠', en: 'Hamster' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '頰囊彈性極佳，延伸範圍甚至能達臀部，可搬運體重 20% 的食物。',
      en: 'Cheek pouches can stretch to their hips.',
    },
    phrase: {
      zh: '把收穫存起來，留給更重要的時刻。',
      en: 'Save your harvest for moments that matter.',
    },
  },
  {
    id: 'c6',
    emoji: '🐇',
    name: { zh: '家兔', en: 'Rabbit' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '為了更廣的視野，牠們不用轉頭就能看見背後的東西。',
      en: 'See behind themselves without turning.',
    },
    phrase: {
      zh: '隨時覺察，但只對目標出擊。',
      en: 'Be aware, but strike only at the goal.',
    },
  },
  {
    id: 'c7',
    emoji: '🐢',
    name: { zh: '巴西龜', en: 'Slider Turtle' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '牠們有痛覺，龜殼上佈滿神經，能感覺到你的觸摸。',
      en: 'Shells have nerves and can feel touch.',
    },
    phrase: {
      zh: '堅強不代表麻木，而是懂得保護柔軟。',
      en: 'Strength is protecting what is soft.',
    },
  },
  {
    id: 'c8',
    emoji: '🦜',
    name: { zh: '虎皮鸚鵡', en: 'Parakeet' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '能看見人類看不見的紫外線，以此判斷伴侶的羽毛是否健康。',
      en: "Can see UV light to judge mate's health.",
    },
    phrase: { zh: '看見別人看不見的細節。', en: 'See details others miss.' },
  },
  {
    id: 'c9',
    emoji: '🐠',
    name: { zh: '孔雀魚', en: 'Guppy' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '雌魚可將精子儲存體內數月，分多次受精產子。',
      en: 'Can store sperm for months to reproduce.',
    },
    phrase: {
      zh: '生命的延續，需要長遠的準備。',
      en: 'Legacy requires preparation.',
    },
  },
  {
    id: 'c10',
    emoji: '🦎',
    name: { zh: '壁虎', en: 'Gecko' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '斷尾求生後，新長出的尾巴內部是軟骨，而非硬骨。',
      en: 'Regenerated tails are cartilage, not bone.',
    },
    phrase: {
      zh: '失去不是終結，是新生的開始。',
      en: 'Loss is a new beginning.',
    },
  },
  {
    id: 'c11',
    emoji: '🐓',
    name: { zh: '公雞', en: 'Rooster' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '為了不被自己的啼叫聲震聾，張嘴時耳道會自動關閉一半。',
      en: 'Ears close when crowing to avoid deafness.',
    },
    phrase: {
      zh: '有時候，你需要對外界的噪音充耳不聞。',
      en: 'Block out the noise.',
    },
  },
  {
    id: 'c12',
    emoji: '🐔',
    name: { zh: '母雞', en: 'Hen' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '在蛋孵化前，母雞就會對蛋說話，雛鳥也會在蛋裡回應。',
      en: 'Talks to chicks before they hatch.',
    },
    phrase: {
      zh: '溝通，從還沒看見對方就開始了。',
      en: 'Communication starts early.',
    },
  },
  {
    id: 'c13',
    emoji: '🐣',
    name: { zh: '小雞', en: 'Chick' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '出生後幾天內就有數字概念，能分辨小數量的物品多寡。',
      en: 'Has number sense within days of birth.',
    },
    phrase: {
      zh: '潛力，往往比你想像的更早展現。',
      en: 'Potential shows early.',
    },
  },
  {
    id: 'c14',
    emoji: '🦆',
    name: { zh: '綠頭鴨', en: 'Mallard' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '睡覺時可讓「半個大腦」關機休息，另一半保持清醒。',
      en: 'Sleeps with half a brain alert.',
    },
    phrase: {
      zh: '休息與警覺，可以並行不悖。',
      en: 'Rest and vigilance coexist.',
    },
  },
  {
    id: 'c15',
    emoji: '🦢',
    name: { zh: '鵝', en: 'Goose' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '眼睛構造讓牠們看到的物體比實際還小，所以牠們誰都不怕。',
      en: 'See things smaller, so they fear nothing.',
    },
    phrase: {
      zh: '自信，源於看待世界的角度。',
      en: 'Confidence comes from perspective.',
    },
  },
  {
    id: 'c16',
    emoji: '🐄',
    name: { zh: '乳牛', en: 'Cow' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '牠們會結交「好朋友」，若被迫分開，心跳會加速並焦慮。',
      en: 'Has best friends and misses them.',
    },
    phrase: { zh: '陪伴，讓心跳回歸平穩。', en: 'Company calms the heart.' },
  },
  {
    id: 'c17',
    emoji: '🐂',
    name: { zh: '黃牛', en: 'Ox' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '科學家發現，牛群休息時身體傾向順著地球磁場南北排列。',
      en: 'Aligns body with magnetic fields.',
    },
    phrase: { zh: '順應自然的磁場，找到安身之處。', en: 'Align with nature.' },
  },
  {
    id: 'c18',
    emoji: '🐖',
    name: { zh: '小豬', en: 'Piglet' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '其實非常愛乾淨，會在泥漿打滾是因為沒有汗腺，需要散熱。',
      en: 'Rolls in mud only to cool down.',
    },
    phrase: {
      zh: '被誤解沒關係，自己知道真相就好。',
      en: 'Know your own truth.',
    },
  },
  {
    id: 'c19',
    emoji: '🐑',
    name: { zh: '綿羊', en: 'Sheep' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '擁有驚人的面部辨識能力，能記住至少 50 張不同的臉。',
      en: 'Remembers 50 distinct faces.',
    },
    phrase: {
      zh: '誰說合群就是失去自我？我認得每一個你。',
      en: "Unity doesn't mean losing self.",
    },
  },
  {
    id: 'c20',
    emoji: '🐐',
    name: { zh: '山羊', en: 'Goat' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '矩形的瞳孔賦予牠們 320 度的全景視野，能及早發現威脅。',
      en: 'Rectangular pupils give 320-degree vision.',
    },
    phrase: {
      zh: '廣闊的視野，是為了看清前路。',
      en: 'Broad vision sees the way.',
    },
  },
  {
    id: 'c21',
    emoji: '🐎',
    name: { zh: '馬', en: 'Horse' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '只能透過鼻子呼吸，構造上無法用嘴巴呼吸。',
      en: 'Can only breathe through nose.',
    },
    phrase: {
      zh: '專注於一種呼吸方式，就能跑得更遠。',
      en: 'Focus on one way.',
    },
  },
  {
    id: 'c22',
    emoji: '🫏',
    name: { zh: '驢子', en: 'Donkey' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '聽覺敏銳，大耳朵能讓牠們聽見 100 公里外同伴的呼喚。',
      en: 'Hears calls from 100km away.',
    },
    phrase: {
      zh: '願意傾聽遠方的聲音，也是一種智慧。',
      en: 'Listen to distant wisdom.',
    },
  },
  {
    id: 'c23',
    emoji: '🦃',
    name: { zh: '火雞', en: 'Turkey' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '單性生殖在火雞中是有可能的，雌性不需要雄性也能產出後代。',
      en: 'Can reproduce without males.',
    },
    phrase: {
      zh: '獨處時，依然擁有創造奇蹟的能力。',
      en: 'Create miracles alone.',
    },
  },
  {
    id: 'c24',
    emoji: '🐦',
    name: { zh: '麻雀', en: 'Sparrow' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '雖然看起來很輕，但頸椎骨的數量其實比長頸鹿還要多。',
      en: 'More neck vertebrae than giraffes.',
    },
    phrase: {
      zh: '看似平凡的小事，往往藏著驚人的結構。',
      en: 'Small things hide structure.',
    },
  },
  {
    id: 'c25',
    emoji: '🕊️',
    name: { zh: '鴿子', en: 'Pigeon' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '少數能通過「鏡像測試」的動物，代表牠們認得出鏡子裡的是自己。',
      en: 'Recognizes self in mirror.',
    },
    phrase: { zh: '認清自己，是智慧的開端。', en: 'Know yourself first.' },
  },
  {
    id: 'c26',
    emoji: '🐦‍⬛',
    name: { zh: '烏鴉', en: 'Crow' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '懂得利用路過汽車的輪胎來壓碎果殼，還會看紅綠燈取食。',
      en: 'Uses traffic to crack nuts.',
    },
    phrase: {
      zh: '規則是用來利用的，不是用來被困住的。',
      en: 'Rules are tools.',
    },
  },
  {
    id: 'c27',
    emoji: '🐿️',
    name: { zh: '松鼠', en: 'Squirrel' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '會為了欺騙小偷，假裝埋藏堅果，實際上卻什麼都沒放。',
      en: 'Fakes burying nuts to trick thieves.',
    },
    phrase: {
      zh: '適度的隱藏，是為了守護珍貴的成果。',
      en: 'Hide to protect.',
    },
  },
  {
    id: 'c28',
    emoji: '🐀',
    name: { zh: '溝鼠', en: 'Rat' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '當牠們被搔癢或玩耍時，會發出人類聽不到的超音波「笑聲」。',
      en: 'Laughs ultrasonically when tickled.',
    },
    phrase: {
      zh: '即使在陰暗角落，也別忘了快樂的能力。',
      en: 'Joy in dark corners.',
    },
  },
  {
    id: 'c29',
    emoji: '🐁',
    name: { zh: '小白鼠', en: 'Mouse' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '鬍鬚以每秒 25 次頻率擺動，在大腦中建立環境的 3D 地圖。',
      en: 'Whiskers map world in 3D.',
    },
    phrase: {
      zh: '用觸覺感知世界，在黑暗中也不迷路。',
      en: 'Feel to find your way.',
    },
  },
  {
    id: 'c30',
    emoji: '🐌',
    name: { zh: '蝸牛', en: 'Snail' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '如果環境太過乾旱，牠們能縮進殼裡「夏眠」長達三年。',
      en: 'Can sleep for 3 years if dry.',
    },
    phrase: { zh: '累了就休息，多久都沒關係。', en: 'Rest as long as needed.' },
  },
  {
    id: 'c31',
    emoji: '🐸',
    name: { zh: '青蛙', en: 'Frog' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '吞嚥時必須閉眼，因為眼球會向內縮，幫助將食物推入喉嚨。',
      en: 'Swallows with eyes closed.',
    },
    phrase: {
      zh: '全身心地投入，連眨眼都是為了目標。',
      en: 'Fully commit to the goal.',
    },
  },
  {
    id: 'c32',
    emoji: '🪱',
    name: { zh: '蚯蚓', en: 'Earthworm' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '沒有肺，完全靠皮膚呼吸，雨後必須鑽出泥土以免溺斃。',
      en: 'Breathes through skin.',
    },
    phrase: {
      zh: '柔軟的身段，也能在大地上鑽出康莊大道。',
      en: 'Softness carves paths.',
    },
  },
  {
    id: 'c33',
    emoji: '🐜',
    name: { zh: '螞蟻', en: 'Ant' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '擁有兩個胃，一個給自己消化，另一個是為了儲存食物分享給同伴。',
      en: 'Two stomachs, one for sharing.',
    },
    phrase: { zh: '分享，讓群體走得更遠。', en: 'Sharing helps us go far.' },
  },
  {
    id: 'c34',
    emoji: '🐝',
    name: { zh: '蜜蜂', en: 'Bee' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '一隻蜜蜂終其一生，產出的蜂蜜量大約只有 1/12 茶匙。',
      en: 'Makes 1/12 tsp honey in life.',
    },
    phrase: {
      zh: '渺小的累積，終將匯聚成巨大的甜蜜。',
      en: 'Small efforts add up.',
    },
  },
  {
    id: 'c35',
    emoji: '🦋',
    name: { zh: '白粉蝶', en: 'Cabbage White' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '牠們是用「腳」來嚐味道的，停在葉子上就能知道能不能吃。',
      en: 'Tastes with feet.',
    },
    phrase: {
      zh: '站穩腳步，你就能品嚐世界的滋味。',
      en: 'Stand firm to taste life.',
    },
  },
  {
    id: 'c36',
    emoji: '🐞',
    name: { zh: '瓢蟲', en: 'Ladybug' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '遇險時會從膝蓋分泌難聞液體，以此裝死嚇退敵人。',
      en: 'Bleeds from knees to fake death.',
    },
    phrase: {
      zh: '示弱，有時是最高明的生存智慧。',
      en: 'Weakness can be strategy.',
    },
  },
  {
    id: 'c37',
    emoji: '🕷️',
    name: { zh: '蜘蛛', en: 'Spider' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '為了回收蛋白質，許多蜘蛛每天會把舊網吃掉，再織新的。',
      en: 'Eats old web to recycle.',
    },
    phrase: {
      zh: '推翻昨天的自己，是為了織出更好的明天。',
      en: 'Rebuild a better self.',
    },
  },
  {
    id: 'c38',
    emoji: '🪰',
    name: { zh: '蒼蠅', en: 'Fly' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '大腦處理影像速度是人類的 7 倍，在牠眼中你的動作像慢動作。',
      en: 'Sees in slow motion.',
    },
    phrase: {
      zh: '在你眼中的瞬間，是我眼中的永恆。',
      en: 'Your instant, my eternity.',
    },
  },
  {
    id: 'c39',
    emoji: '🦗',
    name: { zh: '蚱蜢', en: 'Grasshopper' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '耳朵不是長在頭上，而是長在腹部的第一節。',
      en: 'Ears on their belly.',
    },
    phrase: { zh: '用心去聽，聲音未必來自頭腦。', en: 'Listen with your gut.' },
  },
  {
    id: 'c40',
    emoji: '🪲',
    name: { zh: '金龜子', en: 'Beetle' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '雖然外殼厚重，但利用空氣動力學原理，飛行效率其實相當高。',
      en: 'Heavy shell, good flier.',
    },
    phrase: {
      zh: '別人說你飛不起來，飛給他們看就對了。',
      en: 'Fly despite doubts.',
    },
  },
  {
    id: 'c41',
    emoji: '🐛',
    name: { zh: '毛毛蟲', en: 'Caterpillar' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '體內肌肉數量比人類還多，單單頭部就有 200 多條肌肉。',
      en: 'More muscles than humans.',
    },
    phrase: {
      zh: '所有的積蓄與沉重，都是為了蛻變那一刻。',
      en: 'Prepare for metamorphosis.',
    },
  },
  {
    id: 'c42',
    emoji: '🦟',
    name: { zh: '蚊子', en: 'Mosquito' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '雨滴砸在身上像公車撞人，但牠懂得順著水流「側身卸力」毫髮無傷。',
      en: 'Rides rain to survive impact.',
    },
    phrase: {
      zh: '面對巨大的衝擊，順勢而為就能毫髮無傷。',
      en: 'Flow with the impact.',
    },
  },
  {
    id: 'c43',
    emoji: '🪳',
    name: { zh: '蟑螂', en: 'Cockroach' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '就算頭部被切除，身體仍能存活一週，最終死因是無法喝水。',
      en: 'Lives a week without head.',
    },
    phrase: {
      zh: '頑強的生命力，本身就是一種優雅。',
      en: 'Persistence is elegance.',
    },
  },
  {
    id: 'c44',
    emoji: '🐟',
    name: { zh: '金魚', en: 'Goldfish' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '記憶力不止 7 秒，牠們能記住迷宮路徑甚至分辨主人長達數月。',
      en: 'Memory lasts months.',
    },
    phrase: {
      zh: '別小看我的記憶，我也記得誰對我好。',
      en: 'I remember kindness.',
    },
  },
  {
    id: 'c45',
    emoji: '🦐',
    name: { zh: '溪蝦', en: 'Shrimp' },
    rarity: { zh: '常見', en: 'Common' },
    desc: {
      zh: '心臟位於頭部，這有助於在較小的體型中快速輸送血液。',
      en: 'Heart is in the head.',
    },
    phrase: {
      zh: '思考與熱情，本就該在同一個地方。',
      en: 'Head and heart united.',
    },
  },

  // --- Wild (40隻) ---
  {
    id: 'w1',
    emoji: '🦁',
    name: { zh: '非洲獅', en: 'Lion' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '獅子的吼聲非常巨大，在空曠的草原上，聲音可以傳播到 8 公里遠。',
      en: 'Roar heard 8km away.',
    },
    phrase: {
      zh: '既然要發聲，就讓世界都聽見。',
      en: 'Let the world hear you.',
    },
  },
  {
    id: 'w2',
    emoji: '🐅',
    name: { zh: '老虎', en: 'Tiger' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牠們的條紋不只長在毛上，連剃掉毛後的皮膚也有同樣的條紋圖案。',
      en: 'Stripes are on the skin.',
    },
    phrase: { zh: '真實的本質，是刻在骨子裡的。', en: 'Nature is skin deep.' },
  },
  {
    id: 'w3',
    emoji: '🐘',
    name: { zh: '非洲象', en: 'Elephant' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '腳底對震動非常敏感，能透過地面感知幾公里外其他象群的腳步聲。',
      en: 'Senses vibes through feet.',
    },
    phrase: { zh: '傾聽大地，你會知道方向。', en: 'Listen to the earth.' },
  },
  {
    id: 'w4',
    emoji: '🦒',
    name: { zh: '長頸鹿', en: 'Giraffe' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '雖然脖子那麼長，但頸椎骨的數量和人類一樣，只有七塊。',
      en: '7 neck vertebrae like us.',
    },
    phrase: {
      zh: '結構相同，也能活出不同的高度。',
      en: 'Same bones, new heights.',
    },
  },
  {
    id: 'w5',
    emoji: '🦓',
    name: { zh: '斑馬', en: 'Zebra' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '每一隻斑馬的條紋都是獨一無二的，就像人類的指紋一樣。',
      en: 'Stripes are like fingerprints.',
    },
    phrase: { zh: '即使在群體中，你依然獨特。', en: 'Unique in the crowd.' },
  },
  {
    id: 'w6',
    emoji: '🦛',
    name: { zh: '河馬', en: 'Hippo' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '皮膚會分泌一種紅色的液體，既是強效防曬乳，也是天然抗生素。',
      en: 'Sweats red sunscreen.',
    },
    phrase: {
      zh: '懂得保護自己柔軟的地方，是強者的特權。',
      en: 'Protect your soft spots.',
    },
  },
  {
    id: 'w7',
    emoji: '🦏',
    name: { zh: '犀牛', en: 'Rhino' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '看起來無堅不摧的犀牛角，成分其實和你的指甲與頭髮（角蛋白）完全一樣。',
      en: 'Horn is made of hair/nails.',
    },
    phrase: {
      zh: '價值不在於材質，而在於如何使用。',
      en: 'Value is in utility.',
    },
  },
  {
    id: 'w8',
    emoji: '🐆',
    name: { zh: '獵豹', en: 'Cheetah' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '雖然跑得快，但無法吼叫，只能發出像家貓一樣的「喵喵」聲。',
      en: 'Meows like a house cat.',
    },
    phrase: { zh: '真正的速度，不需要大聲張揚。', en: 'True speed is quiet.' },
  },
  {
    id: 'w9',
    emoji: '🐃',
    name: { zh: '水牛', en: 'Buffalo' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牛群在遇到獅子時通常不會逃跑，而是會集體反擊，甚至將獅子趕上樹。',
      en: 'Mob lions to defend herd.',
    },
    phrase: {
      zh: '當我們站在一起，恐懼的便是敵人。',
      en: 'Unity creates fearlessness.',
    },
  },
  {
    id: 'w10',
    emoji: '🐗',
    name: { zh: '疣豬', en: 'Warthog' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '為了保護自己在進食時能隨時逃跑，牠們習慣跪著吃草，而不是趴著。',
      en: 'Kneels to eat, ready to run.',
    },
    phrase: {
      zh: '即使低頭，也要做好隨時衝刺的準備。',
      en: 'Bow, but be ready.',
    },
  },
  {
    id: 'w11',
    emoji: '🐒',
    name: { zh: '獼猴', en: 'Macaque' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牠們會把石頭當作「調味罐」，在吃番薯前用海水洗過，增加鹹味。',
      en: 'Washes food for salt.',
    },
    phrase: {
      zh: '生活的滋味，來自於你的創造。',
      en: "Create your life's flavor.",
    },
  },
  {
    id: 'w12',
    emoji: '🦍',
    name: { zh: '大猩猩', en: 'Gorilla' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '每一隻大猩猩都有獨特的「鼻紋」，可以用來辨識身分。',
      en: 'Unique nose prints.',
    },
    phrase: { zh: '細節決定了你是誰。', en: 'Details define you.' },
  },
  {
    id: 'w13',
    emoji: '🦧',
    name: { zh: '紅毛猩猩', en: 'Orangutan' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牠們每晚都會在樹上用枝葉搭建一個全新的「床」，一輩子可能蓋三萬個窩。',
      en: 'Builds new nest daily.',
    },
    phrase: { zh: '每天，都是新的安身之處。', en: 'Every day is a new home.' },
  },
  {
    id: 'w14',
    emoji: '🦥',
    name: { zh: '樹懶', en: 'Sloth' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '其實是游泳健將，在水中的閉氣時間可達 40 分鐘，比海豚還久。',
      en: 'Swims well, holds breath long.',
    },
    phrase: {
      zh: '別用陸地上的標準，來衡量水中的我。',
      en: "Don't misjudge ability.",
    },
  },
  {
    id: 'w15',
    emoji: '🐨',
    name: { zh: '無尾熊', en: 'Koala' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '指紋與人類極度相似，甚至連顯微鏡都很難分辨兩者的差異。',
      en: 'Fingerprints like humans.',
    },
    phrase: { zh: '萬物生靈，本就同源。', en: 'We are all connected.' },
  },
  {
    id: 'w16',
    emoji: '🦘',
    name: { zh: '袋鼠', en: 'Kangaroo' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '身體結構讓牠們無法倒退走，只能不斷向前跳躍。',
      en: 'Cannot walk backwards.',
    },
    phrase: {
      zh: '如果無法後退，那就只能勇往直前。',
      en: 'Only move forward.',
    },
  },
  {
    id: 'w17',
    emoji: '🐺',
    name: { zh: '灰狼', en: 'Wolf' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '狼嚎不只是為了集合，有時僅僅是為了表達情緒或鞏固社會連結。',
      en: 'Howls for emotion too.',
    },
    phrase: { zh: '孤獨時，讓聲音連結彼此。', en: 'Let voice connect us.' },
  },
  {
    id: 'w18',
    emoji: '🦊',
    name: { zh: '紅狐', en: 'Red Fox' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '狩獵時會利用地球磁場來計算距離，當牠們面朝東北方跳躍時成功率最高。',
      en: 'Hunts using magnetic fields.',
    },
    phrase: {
      zh: '找到屬於你的磁場，成功率會加倍。',
      en: 'Find your magnetic field.',
    },
  },
  {
    id: 'w19',
    emoji: '🐻',
    name: { zh: '棕熊', en: 'Brown Bear' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '冬眠期間完全不進食也不排泄，靠回收尿液中的氮來維持肌肉量。',
      en: 'Recycles waste in hibernation.',
    },
    phrase: {
      zh: '沉潛，是為了將能量轉化為實力。',
      en: 'Rest converts to power.',
    },
  },
  {
    id: 'w20',
    emoji: '🦌',
    name: { zh: '梅花鹿', en: 'Sika Deer' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '公鹿每年都會脫落鹿角並重新生長，是哺乳動物中再生速度最快的器官。',
      en: 'Antlers regrow fast.',
    },
    phrase: {
      zh: '捨棄舊的榮耀，才能長出新的鋒芒。',
      en: 'Shed old glory for new.',
    },
  },
  {
    id: 'w21',
    emoji: '🦝',
    name: { zh: '浣熊', en: 'Raccoon' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '前爪的觸覺神經極其發達，打溼後靈敏度會更高，所以看起來像在洗東西。',
      en: 'Wets paws to feel better.',
    },
    phrase: { zh: '看清真相前，先仔細感受。', en: 'Feel before you see.' },
  },
  {
    id: 'w22',
    emoji: '🦨',
    name: { zh: '臭鼬', en: 'Skunk' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '在噴射臭液前，會先倒立或跺腳發出警告，真的不想打才會開火。',
      en: 'Warns before spraying.',
    },
    phrase: {
      zh: '設定界線，是為了避免不必要的傷害。',
      en: 'Set boundaries first.',
    },
  },
  {
    id: 'w23',
    emoji: '🦡',
    name: { zh: '獾', en: 'Badger' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '皮膚非常鬆垮且厚實，被咬住時能在皮內轉身反咬攻擊者。',
      en: 'Loose skin allows turning.',
    },
    phrase: { zh: '保持彈性，你就沒有死角。', en: 'Stay flexible.' },
  },
  {
    id: 'w24',
    emoji: '🦔',
    name: { zh: '刺蝟', en: 'Hedgehog' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牠們對許多蛇毒具有天然免疫力，有時甚至會把蟾蜍毒液塗在刺上當武器。',
      en: 'Uses toxins as defense.',
    },
    phrase: {
      zh: '把外界的毒素，轉化為自己的防禦。',
      en: 'Turn poison into defense.',
    },
  },
  {
    id: 'w25',
    emoji: '🦇',
    name: { zh: '蝙蝠', en: 'Bat' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '雖然視力不佳，但回聲定位的精度能讓牠們在全黑中閃避一根頭髮絲。',
      en: 'Dodges hair in dark.',
    },
    phrase: { zh: '心中有地圖，閉上眼也能飛翔。', en: 'Fly by inner map.' },
  },
  {
    id: 'w26',
    emoji: '🦉',
    name: { zh: '貓頭鷹', en: 'Owl' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '眼球是管狀的無法轉動，但頸部血管有緩衝設計，讓頭能轉 270 度而不斷血。',
      en: 'Head turns 270 degrees.',
    },
    phrase: {
      zh: '換個角度看世界，既然眼睛轉不了，就轉頭吧。',
      en: 'Turn your perspective.',
    },
  },
  {
    id: 'w27',
    emoji: '🦅',
    name: { zh: '老鷹', en: 'Eagle' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '視網膜擁有兩處中央凹（人類只有一處），能同時看清前方與側面的細節。',
      en: 'Sees front and side.',
    },
    phrase: { zh: '專注目標，同時不忘周遭。', en: 'Focus and awareness.' },
  },
  {
    id: 'w28',
    emoji: '🐍',
    name: { zh: '眼鏡蛇', en: 'Cobra' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '直立並撐開頸部皮褶是為了讓自己看起來更大，這是一種避免戰鬥的警告。',
      en: 'Hoods to avoid fights.',
    },
    phrase: {
      zh: '展現氣勢，是為了不戰而屈人之兵。',
      en: 'Posturing prevents war.',
    },
  },
  {
    id: 'w29',
    emoji: '🐊',
    name: { zh: '鱷魚', en: 'Crocodile' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '雖然咬合力驚人，但負責張嘴的肌肉卻很弱，用一條橡皮筋就能封住牠的嘴。',
      en: 'Strong bite, weak opening.',
    },
    phrase: {
      zh: '強大的力量，往往伴隨著意想不到的弱點。',
      en: 'Strength has weakness.',
    },
  },
  {
    id: 'w30',
    emoji: '🦎',
    name: { zh: '變色龍', en: 'Chameleon' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '變色主要不是為了偽裝，而是為了調節體溫或表達情緒（例如生氣變紅）。',
      en: 'Color reflects mood.',
    },
    phrase: { zh: '顏色的變化，是我情緒的語言。', en: 'Color is my language.' },
  },
  {
    id: 'w31',
    emoji: '🐧',
    name: { zh: '國王企鵝', en: 'King Penguin' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '為了孵蛋，企鵝爸爸可以站立長達兩個月不吃不喝，完全燃燒脂肪。',
      en: 'Dads starve to protect eggs.',
    },
    phrase: {
      zh: '守護，需要燃燒自我的覺悟。',
      en: 'Protection requires sacrifice.',
    },
  },
  {
    id: 'w32',
    emoji: '🦭',
    name: { zh: '海豹', en: 'Seal' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '血液中的血紅素含量極高，讓牠們能像天然氧氣瓶一樣深潛。',
      en: 'Blood stores oxygen.',
    },
    phrase: {
      zh: '潛得越深，越需要內在的氧氣。',
      en: 'Deep dives need reserves.',
    },
  },
  {
    id: 'w33',
    emoji: '🦫',
    name: { zh: '河貍', en: 'Beaver' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '門牙含有鐵質所以呈現橘色，這讓牙齒比木頭還硬，終身生長。',
      en: 'Orange iron teeth.',
    },
    phrase: { zh: '咬緊牙關，築起你的堡壘。', en: 'Build your fortress.' },
  },
  {
    id: 'w34',
    emoji: '🦦',
    name: { zh: '水獺', en: 'Otter' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '牠們皮毛的密度是動物界最高的，睡覺時會手牽手以免被水流沖散。',
      en: 'Hold hands while sleeping.',
    },
    phrase: { zh: '在洪流中，抓緊你珍視的存在。', en: 'Hold on to love.' },
  },
  {
    id: 'w35',
    emoji: '🦈',
    name: { zh: '鯊魚', en: 'Shark' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '鯊魚沒有魚鰾，一旦停止游動就會下沉，所以部分種類必須終生游動。',
      en: 'Sink if they stop.',
    },
    phrase: {
      zh: '停止努力的那一刻，就是下墜的開始。',
      en: 'Keep moving or sink.',
    },
  },
  {
    id: 'w36',
    emoji: '🐬',
    name: { zh: '海豚', en: 'Dolphin' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '會給自己取獨特的「名字」（哨音），並用這個名字呼喚朋友。',
      en: 'Has unique names.',
    },
    phrase: { zh: '名字，是靈魂的迴響。', en: "A name is soul's echo." },
  },
  {
    id: 'w37',
    emoji: '🐋',
    name: { zh: '鯨魚', en: 'Whale' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '鯨魚死後沉入海底形成的「鯨落」，能供養深海生態系統長達百年。',
      en: 'Whale fall feeds ocean.',
    },
    phrase: { zh: '即使離去，溫柔依然延續。', en: 'Kindness lasts forever.' },
  },
  {
    id: 'w38',
    emoji: '🐙',
    name: { zh: '章魚', en: 'Octopus' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '擁有三顆心臟和九個大腦（八隻腳各一個），觸手可以獨立思考。',
      en: '3 hearts, 9 brains.',
    },
    phrase: {
      zh: '感性與理性並存，思考遍布全身。',
      en: 'Think with your whole body.',
    },
  },
  {
    id: 'w39',
    emoji: '🦑',
    name: { zh: '烏賊', en: 'Cuttlefish' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '眼球構造比人類還先進，沒有盲點，能看見光的偏振方向。',
      en: 'Eyes have no blind spots.',
    },
    phrase: { zh: '消除盲點，看見光的本質。', en: 'See the truth clearly.' },
  },
  {
    id: 'w40',
    emoji: '🦀',
    name: { zh: '螃蟹', en: 'Crab' },
    rarity: { zh: '野生', en: 'Wild' },
    desc: {
      zh: '脫殼是生命中最危險的時刻，但唯有脫去硬殼，才能長得更大。',
      en: 'Molting is dangerous but needed.',
    },
    phrase: {
      zh: '脆弱，是成長的必經之路。',
      en: 'Growth requires vulnerability.',
    },
  },

  // --- Epic (12隻) ---
  {
    id: 'e1',
    emoji: '🐼',
    name: { zh: '大熊貓', en: 'Panda' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '為了抓握竹子，手腕骨特化出了一根「偽拇指」，讓牠有了六根手指的功能。',
      en: 'Grew false thumb for bamboo.',
    },
    phrase: {
      zh: '為了適應環境，長出全新的能力。',
      en: 'Adapt to your environment.',
    },
  },
  {
    id: 'e2',
    emoji: '🐻‍❄️',
    name: { zh: '北極熊', en: 'Polar Bear' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '毛髮其實是透明中空的（看起來白是因為折射），而底下的皮膚是黑色的，為了吸熱。',
      en: 'White fur, black skin.',
    },
    phrase: { zh: '外表只是偽裝，內在才是本質。', en: 'Essence lies beneath.' },
  },
  {
    id: 'e3',
    emoji: '🐋',
    name: { zh: '藍鯨', en: 'Blue Whale' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '地球已知體型最大的動物，光是一條舌頭的重量，就相當於一隻大象。',
      en: 'Tongue weighs as much as an elephant.',
    },
    phrase: {
      zh: '巨大的格局，需要巨大的能量支撐。',
      en: 'Greatness needs support.',
    },
  },
  {
    id: 'e4',
    emoji: '🦈',
    name: { zh: '大白鯊', en: 'Great White' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '吻部佈滿「勞倫氏壺腹」，能感應獵物肌肉收縮產生的微弱電場。',
      en: "Senses prey's electric field.",
    },
    phrase: {
      zh: '即使看不見，也能感知真相的微動。',
      en: 'Sense the unseen truth.',
    },
  },
  {
    id: 'e5',
    emoji: '🦩',
    name: { zh: '紅鶴', en: 'Flamingo' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '牠們原本不是粉紅色的，是因為吃了富含類胡蘿蔔素的藻類和蝦子才變色。',
      en: 'Pink from eating shrimp.',
    },
    phrase: {
      zh: '你所攝取的，構成了你的模樣。',
      en: 'You are what you consume.',
    },
  },
  {
    id: 'e6',
    emoji: '🦚',
    name: { zh: '孔雀', en: 'Peacock' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '羽毛中其實沒有綠色色素，那絢麗的光澤來自於奈米結構對光線的物理折射。',
      en: 'Color is from light physics.',
    },
    phrase: { zh: '光芒，來自於你內在的結構。', en: 'Shine from within.' },
  },
  {
    id: 'e7',
    emoji: '🐡',
    name: { zh: '河豚', en: 'Pufferfish' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '體內的神經毒素比氰化物強 1200 倍，且目前沒有解毒劑。',
      en: 'More toxic than cyanide.',
    },
    phrase: {
      zh: '越美麗的東西，往往越危險。',
      en: 'Beauty can be dangerous.',
    },
  },
  {
    id: 'e8',
    emoji: '🦞',
    name: { zh: '龍蝦', en: 'Lobster' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '在生物學上擁有「可忽略的衰老」，如果沒有意外或疾病，牠們理論上不會老死。',
      en: 'Biologically immortal.',
    },
    phrase: { zh: '年齡只是數字，狀態才是關鍵。', en: 'Age is just a number.' },
  },
  {
    id: 'e9',
    emoji: '🦋',
    name: { zh: '大藍閃蝶', en: 'Morpho' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '著名的藍色翅膀並非色素，而是鱗片結構干涉光線造成的物理色（結構色）。',
      en: 'Blue is structural color.',
    },
    phrase: { zh: '有些美麗，是物理學的奇蹟。', en: 'Beauty is a miracle.' },
  },
  {
    id: 'e10',
    emoji: '🦡',
    name: { zh: '蜜獾', en: 'Honey Badger' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '皮膚極厚且鬆弛，被咬住時能在皮內轉身反擊，對蛇毒有極強抵抗力。',
      en: 'Skin allows turning to bite.',
    },
    phrase: {
      zh: '臉皮厚一點，有時是為了生存。',
      en: 'Thick skin ensures survival.',
    },
  },
  {
    id: 'e11',
    emoji: '🦂',
    name: { zh: '蠍子', en: 'Scorpion' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '在紫外線（UV）照射下，外殼會發出明亮的藍綠色螢光，原因至今成謎。',
      en: 'Glows under UV light.',
    },
    phrase: {
      zh: '在黑暗的照射下，才會顯露原本的光芒。',
      en: 'Glow in the dark.',
    },
  },
  {
    id: 'e12',
    emoji: '🐫',
    name: { zh: '雙峰駱駝', en: 'Camel' },
    rarity: { zh: '珍稀', en: 'Epic' },
    desc: {
      zh: '駝峰裡儲存的不是水，而是脂肪，讓牠們能在沙漠中一個月不進食。',
      en: 'Humps store fat, not water.',
    },
    phrase: {
      zh: '儲備能量，是為了走過荒原。',
      en: 'Store energy for the journey.',
    },
  },

  // --- Legendary (5隻) ---
  {
    id: 'l1',
    emoji: '🦖',
    name: { zh: '暴龍', en: 'T-Rex' },
    rarity: { zh: '傳說', en: 'Legendary' },
    desc: {
      zh: '根據骨骼結構分析，現存與暴龍親緣關係最近的動物，其實是「雞」。',
      en: 'Chicken is closest relative.',
    },
    phrase: {
      zh: '偉大的血統，往往藏在平凡的外表下。',
      en: 'Greatness hides in plain sight.',
    },
  },
  {
    id: 'l2',
    emoji: '🦕',
    name: { zh: '雷龍', en: 'Brontosaurus' },
    rarity: { zh: '傳說', en: 'Legendary' },
    desc: {
      zh: '牠們不咀嚼食物，而是吞下大量的石頭（胃石），在胃裡將植物磨碎。',
      en: 'Swallowed stones to grind food.',
    },
    phrase: {
      zh: '當難關無法咀嚼時，就用更硬的意志去磨碎它。',
      en: 'Grind down obstacles.',
    },
  },
  {
    id: 'l3',
    emoji: '🦣',
    name: { zh: '猛獁象', en: 'Mammoth' },
    rarity: { zh: '傳說', en: 'Legendary' },
    desc: {
      zh: '猛獁象直到 4000 年前才完全滅絕，當時埃及人已經在建造金字塔了。',
      en: 'Lived during pyramid building.',
    },
    phrase: {
      zh: '歷史比你想像的更近，時間是相對的。',
      en: 'History is closer than you think.',
    },
  },
  {
    id: 'l4',
    emoji: '🦤',
    name: { zh: '渡渡鳥', en: 'Dodo' },
    rarity: { zh: '傳說', en: 'Legendary' },
    desc: {
      zh: '牠們滅絕的主因是因為生活在孤島沒有天敵，導致牠們「忘記了恐懼」。',
      en: 'Extinct due to lack of fear.',
    },
    phrase: { zh: '適度的恐懼，是生存的必要條件。', en: 'Fear is necessary.' },
  },
  {
    id: 'l5',
    emoji: '🐚',
    name: { zh: '菊石', en: 'Ammonite' },
    rarity: { zh: '傳說', en: 'Legendary' },
    desc: {
      zh: '牠們殼內的隔間類似潛水艇的壓載艙，能透過充氣與排水來控制浮力。',
      en: 'Shell worked like a submarine.',
    },
    phrase: {
      zh: '懂得控制內在的虛實，就能在洪流中升降自如。',
      en: 'Control your buoyancy.',
    },
  },
];

const RANKS = [
  {
    name: { zh: '🥚 見習探險家', en: '🥚 Novice Explorer' },
    threshold: 0,
    desc: { zh: '踏出第一步', en: 'Take the first step' },
  },
  {
    name: { zh: '🔍 資深觀察員', en: '🔍 Senior Observer' },
    threshold: 100,
    desc: { zh: '累計專注 100 分鐘', en: 'Focus 100 mins' },
  },
  {
    name: { zh: '🌲 森林守護者', en: '🌲 Forest Guardian' },
    threshold: 500,
    desc: { zh: '累計專注 500 分鐘', en: 'Focus 500 mins' },
  },
  {
    name: { zh: '🏆 生態大師', en: '🏆 Ecology Master' },
    threshold: 1000,
    desc: { zh: '累計專注 1000 分鐘', en: 'Focus 1000 mins' },
  },
  {
    name: { zh: '👑 傳說級獵人', en: '👑 Legendary Hunter' },
    threshold: 5000,
    desc: { zh: '累計專注 5000 分鐘', en: 'Focus 5000 mins' },
  },
];

export default function App() {
  const IS_PRODUCTION_MODE = false;

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [lang, setLang] = useState('zh');
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [selectedSubject, setSelectedSubject] = useState('chi');
  const [customSubjectText, setCustomSubjectText] = useState('');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [status, setStatus] = useState('idle');
  const [currentPet, setCurrentPet] = useState(null);
  const [myZoo, setMyZoo] = useState([]);
  const [screen, setScreen] = useState('home');
  const [stats, setStats] = useState({ totalFocusTime: 0, totalSessions: 0 });
  const [history, setHistory] = useState([]);

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [rankModalVisible, setRankModalVisible] = useState(false);
  const [chartModalVisible, setChartModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [chartType, setChartType] = useState('minutes');
  const [selectedPetDetail, setSelectedPetDetail] = useState(null);
  const [isNewDiscovery, setIsNewDiscovery] = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef(null);

  const C = isDarkMode ? COLORS_DARK : COLORS_LIGHT;

  const t = (key) => UI_TEXT[lang][key] || key;
  const getLocalized = (obj, field) => {
    if (!obj || !obj[field]) return '';
    if (typeof obj[field] === 'string') return obj[field];
    return obj[field][lang] || obj[field]['zh'];
  };

  const triggerHaptic = (type = 'light') => {
    try {
      if (Platform.OS === 'web') return;
      if (type === 'light')
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (type === 'medium')
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (type === 'heavy')
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      else if (type === 'success')
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === 'error')
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      console.log('Haptic error:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);
  useEffect(() => {
    if (myZoo.length > 0 || stats.totalSessions > 0) saveData();
  }, [myZoo, stats, history, lang, isDarkMode]);

  const saveData = async () => {
    try {
      const dataToSave = { myZoo, stats, history, lang, isDarkMode };
      await AsyncStorage.setItem(
        '@focus_zoo_data_v33',
        JSON.stringify(dataToSave)
      );
    } catch (e) {
      console.error(e);
    }
  };

  const loadData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@focus_zoo_data_v33');
      if (jsonValue != null) {
        const savedData = JSON.parse(jsonValue);
        setMyZoo(savedData.myZoo || []);
        setStats(savedData.stats || { totalFocusTime: 0, totalSessions: 0 });
        setHistory(savedData.history || []);
        if (savedData.lang) setLang(savedData.lang);
        if (savedData.isDarkMode !== undefined)
          setIsDarkMode(savedData.isDarkMode);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const clearData = async () => {
    Alert.alert('⚠️ ' + t('alertReset'), '', [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem('@focus_zoo_data_v33');
            setMyZoo([]);
            setStats({ totalFocusTime: 0, totalSessions: 0 });
            setHistory([]);
            triggerHaptic('medium');
            setSettingsModalVisible(false);
          } catch (e) {}
        },
      },
    ]);
  };

  useEffect(() => {
    let interval = null;
    if ((status === 'growing' || status === 'resting') && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (status === 'growing') startHatchingAnimation();
      else if (status === 'resting') finishRest();
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [status, timeLeft]);

  useEffect(() => {
    if (status === 'growing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathAnim, {
            toValue: 1.15,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(breathAnim, {
            toValue: 1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      breathAnim.setValue(1);
    }
  }, [status]);

  const startAdjusting = (delta) => {
    triggerHaptic('light');
    adjustTime(delta);
    intervalRef.current = setInterval(() => {
      triggerHaptic('light');
      adjustTime(delta);
    }, 250);
  };
  const stopAdjusting = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const adjustTime = (delta) => {
    setSelectedMinutes((prev) => {
      let newTime = prev + delta;
      if (newTime < 15) return 15;
      if (newTime > 120) return 120;
      setTimeLeft(newTime * 60);
      return newTime;
    });
  };

  const startHatchingAnimation = () => {
    setStatus('hatching');
    breathAnim.setValue(1);
    const shakeHaptic = setInterval(() => triggerHaptic('medium'), 150);
    setTimeout(() => clearInterval(shakeHaptic), 600);
    const shake = Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }),
    ]);
    Animated.sequence([
      shake,
      shake,
      shake,
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      finishFocus();
    });
  };

  const startFocus = () => {
    triggerHaptic('success');
    shakeAnim.setValue(0);
    scaleAnim.setValue(1);

    let chanceCommon = 60,
      chanceWild = 30,
      chanceRare = 9,
      chanceLegendary = 1;
    if (selectedMinutes >= 30) {
      chanceCommon = 40;
      chanceWild = 40;
      chanceRare = 18;
      chanceLegendary = 2;
    }
    if (selectedMinutes >= 80) {
      chanceCommon = 20;
      chanceWild = 30;
      chanceRare = 40;
      chanceLegendary = 10;
    }

    const diceRoll = Math.floor(Math.random() * 100);
    let targetRarityEn = 'Common';
    let cumulative = 0;
    if (diceRoll < (cumulative += chanceLegendary))
      targetRarityEn = 'Legendary';
    else if (diceRoll < (cumulative += chanceRare)) targetRarityEn = 'Epic';
    else if (diceRoll < (cumulative += chanceWild)) targetRarityEn = 'Wild';

    const pool = PET_DATABASE.filter((pet) => pet.rarity.en === targetRarityEn);
    const finalPool = pool.length > 0 ? pool : PET_DATABASE;
    const randomPet = finalPool[Math.floor(Math.random() * finalPool.length)];

    setCurrentPet(randomPet);

    if (IS_PRODUCTION_MODE) setTimeLeft(selectedMinutes * 60);
    else setTimeLeft(3);
    setStatus('growing');
  };

  const finishFocus = () => {
    setStatus('success');
    if (currentPet && currentPet.rarity) {
      if (currentPet.rarity.en === 'Legendary') triggerHaptic('heavy');
      else if (currentPet.rarity.en === 'Epic') triggerHaptic('medium');
      else triggerHaptic('success');
    }
    const isNew = !myZoo.some((pet) => pet.id === currentPet.id);
    setIsNewDiscovery(isNew);
    setMyZoo((prev) => [currentPet, ...prev]);
    setStats((prev) => ({
      totalFocusTime: prev.totalFocusTime + selectedMinutes,
      totalSessions: prev.totalSessions + 1,
    }));

    const today = new Date().toISOString().split('T')[0];
    const finalSubject =
      selectedSubject === 'other'
        ? customSubjectText || 'Other'
        : selectedSubject;
    setHistory((prev) => [
      ...prev,
      { date: today, minutes: selectedMinutes, subject: finalSubject },
    ]);
  };

  const startRest = () => {
    triggerHaptic('light');
    if (IS_PRODUCTION_MODE) setTimeLeft(5 * 60);
    else setTimeLeft(3);
    setStatus('resting');
  };

  const finishRest = () => {
    setStatus('idle');
    triggerHaptic('success');
    Alert.alert(t('alertRestEnd'), t('alertRestEndMsg'));
    setTimeLeft(selectedMinutes * 60);
  };

  const handlePressCircle = () => {
    if (status === 'idle') startFocus();
    else if (status === 'growing')
      confirmAction(t('alertGiveUp'), () => {
        triggerHaptic('error');
        setStatus('failed');
      });
    else if (status === 'resting')
      confirmAction(t('alertSkipRest'), () => {
        setStatus('idle');
        setTimeLeft(selectedMinutes * 60);
      });
    else if (status === 'failed') {
      triggerHaptic('light');
      setStatus('idle');
      setTimeLeft(selectedMinutes * 60);
    }
  };

  const confirmAction = (msg, action) => {
    triggerHaptic('medium');
    if (Platform.OS === 'web') {
      if (confirm(msg)) action();
    } else {
      Alert.alert('Tip', msg, [
        { text: t('cancel'), style: 'cancel' },
        { text: t('confirm'), onPress: action },
      ]);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const getFocusTier = (mins) => {
    const tiers = UI_TEXT[lang].tiers;
    if (mins >= 80)
      return {
        text: tiers.l3.t,
        sub: tiers.l3.s,
        color: RARITY_COLORS['Legendary'],
      };
    if (mins >= 30)
      return { text: tiers.l2.t, sub: tiers.l2.s, color: '#2980B9' };
    return { text: tiers.l1.t, sub: tiers.l1.s, color: C.primary };
  };

  const getRankInfo = () => {
    const mins = stats.totalFocusTime;
    let currentRankIndex = 0;
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (mins >= RANKS[i].threshold) {
        currentRankIndex = i;
        break;
      }
    }
    const current = RANKS[currentRankIndex];
    const next = RANKS[currentRankIndex + 1] || null;
    let progress = 100;
    let nextText = lang === 'zh' ? '已達最高榮譽' : 'Max Rank';
    if (next) {
      const range = next.threshold - current.threshold;
      const currentProgress = mins - current.threshold;
      progress = Math.min(Math.floor((currentProgress / range) * 100), 100);
      nextText =
        lang === 'zh'
          ? `距離下一級還差 ${next.threshold - mins} 分鐘`
          : `${next.threshold - mins} mins to next rank`;
    }
    return {
      title: getLocalized(current, 'name'),
      progress,
      nextText,
      currentRankIndex,
    };
  };

  const getPetCount = (id) => myZoo.filter((p) => p.id === id).length;
  const getUniquePetCount = () => {
    const uniqueIds = new Set(myZoo.map((p) => p.id));
    return uniqueIds.size;
  };

  const getStreakData = () => {
    if (history.length === 0) return 0;
    const dates = [...new Set(history.map((h) => h.date))].sort();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .split('T')[0];
    let currentCheck = dates.includes(today) ? today : yesterday;
    if (!dates.includes(currentCheck)) return 0;
    for (let i = dates.length - 1; i >= 0; i--) {
      if (dates[i] === currentCheck) {
        streak++;
        const d = new Date(currentCheck);
        d.setDate(d.getDate() - 1);
        currentCheck = d.toISOString().split('T')[0];
      } else {
        break;
      }
    }
    return streak;
  };

  const getTodayProgress = () => {
    const today = new Date().toISOString().split('T')[0];
    const mins = history
      .filter((h) => h.date === today)
      .reduce((acc, curr) => acc + curr.minutes, 0);
    const goal = 120;
    return { mins, goal, percent: Math.min(mins / goal, 1) };
  };

  const getLast7DaysData = () => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ date: dateStr, label: dayLabel, minutes: 0, count: 0 });
    }
    history.forEach((item) => {
      const day = days.find((d) => d.date === item.date);
      if (day) {
        day.minutes += item.minutes;
        day.count += 1;
      }
    });
    return days;
  };

  // 🔥 產生熱力圖資料 (最近 90 天)
  const getHeatmapData = () => {
    const data = [];
    const today = new Date();
    // 建立 13 週 x 7 天的網格 (約 90 天)
    for (let i = 0; i < 91; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - (90 - i)); // 從 90 天前開始
      const dateStr = d.toISOString().split('T')[0];
      const mins = history
        .filter((h) => h.date === dateStr)
        .reduce((acc, curr) => acc + curr.minutes, 0);
      let level = 0;
      if (mins > 0) level = 1;
      if (mins >= 30) level = 2;
      if (mins >= 60) level = 3;
      if (mins >= 120) level = 4;
      data.push({ date: dateStr, level });
    }
    return data;
  };

  const getSubjectDistribution = () => {
    const dist = {};
    let total = 0;
    history.forEach((h) => {
      let key = h.subject || 'chi';
      const isStandard = SUBJECTS.some((s) => s.id === key);
      if (!isStandard) key = 'other';
      if (!dist[key]) dist[key] = 0;
      dist[key] += h.minutes;
      total += h.minutes;
    });
    return Object.keys(dist)
      .map((key) => {
        const subjectObj = SUBJECTS.find((s) => s.id === key);
        return {
          key,
          label: subjectObj
            ? lang === 'zh'
              ? subjectObj.zh
              : subjectObj.en
            : key,
          minutes: dist[key],
          percent: total > 0 ? (dist[key] / total) * 100 : 0,
        };
      })
      .sort((a, b) => b.minutes - a.minutes);
  };

  const renderSubjectSelector = () => (
    <View style={{ marginBottom: 10 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.subjectContainer}
        contentContainerStyle={{ paddingHorizontal: 0 }}>
        {SUBJECTS.map((sub) => (
          <TouchableOpacity
            key={sub.id}
            style={[
              styles.subjectTag,
              {
                backgroundColor:
                  selectedSubject === sub.id ? C.primary : C.tagBg,
                borderColor: C.border,
              },
            ]}
            onPress={() => {
              triggerHaptic('light');
              setSelectedSubject(sub.id);
            }}>
            <Text
              style={[
                styles.subjectText,
                { color: selectedSubject === sub.id ? '#fff' : C.textMain },
              ]}>
              {lang === 'zh' ? sub.zh : sub.en}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {selectedSubject === 'other' && (
        <View style={{ marginTop: 5 }}>
          <TextInput
            style={[
              styles.customInput,
              { backgroundColor: C.inputBg, color: C.textMain },
            ]}
            placeholder={t('otherPlaceholder')}
            placeholderTextColor={C.textSub}
            value={customSubjectText}
            onChangeText={setCustomSubjectText}
            maxLength={10}
          />
        </View>
      )}
    </View>
  );

  const renderSettingsModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={settingsModalVisible}
      onRequestClose={() => setSettingsModalVisible(false)}>
      <View style={styles.modalOverlay}>
        <View
          style={[styles.modalCard, { backgroundColor: C.card, width: '85%' }]}>
          <Text style={[styles.modalTitle, { color: C.textMain }]}>
            {t('settingsTitle')}
          </Text>

          <View style={[styles.settingRow, { borderBottomColor: C.border }]}>
            <Text style={[styles.settingLabel, { color: C.textMain }]}>
              {t('langLabel')}
            </Text>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity
                onPress={() => setLang('zh')}
                style={[
                  styles.langBtn,
                  lang === 'zh' && { backgroundColor: C.primary },
                ]}>
                <Text style={{ color: lang === 'zh' ? '#fff' : C.textSub }}>
                  中
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setLang('en')}
                style={[
                  styles.langBtn,
                  lang === 'en' && { backgroundColor: C.primary },
                ]}>
                <Text style={{ color: lang === 'en' ? '#fff' : C.textSub }}>
                  EN
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingRow, { borderBottomColor: C.border }]}>
            <Text style={[styles.settingLabel, { color: C.textMain }]}>
              {t('themeLabel')}
            </Text>
            <Switch
              trackColor={{ false: '#767577', true: C.primary }}
              thumbColor={isDarkMode ? '#f4f3f4' : '#f4f3f4'}
              onValueChange={() => setIsDarkMode((prev) => !prev)}
              value={isDarkMode}
            />
          </View>

          <View
            style={[
              styles.settingRow,
              { borderBottomColor: 'transparent', marginTop: 20 },
            ]}>
            <Text style={[styles.settingLabel, { color: C.danger }]}>
              {t('dataLabel')}
            </Text>
            <TouchableOpacity
              style={[styles.dangerBtn, { borderColor: C.danger }]}
              onPress={clearData}>
              <Text style={{ color: C.danger, fontSize: 12 }}>
                {t('reset')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ marginTop: 30, width: '100%' }}>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: C.bg }]}
              onPress={() => setSettingsModalVisible(false)}>
              <Text style={{ color: C.textMain }}>{t('modalClose')}</Text>
            </TouchableOpacity>
            <Text
              style={{
                textAlign: 'center',
                fontSize: 10,
                color: C.textSub,
                marginTop: 10,
              }}>
              {t('version')}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderHomeScreen = () => {
    const tier = getFocusTier(selectedMinutes);
    const count = currentPet ? getPetCount(currentPet.id) : 0;
    const animatedStyle = {
      transform: [
        { scale: status === 'growing' ? breathAnim : scaleAnim },
        {
          rotate: shakeAnim.interpolate({
            inputRange: [-10, 10],
            outputRange: ['-10deg', '10deg'],
          }),
        },
      ],
    };
    const currentSubLabel = SUBJECTS.find((s) => s.id === selectedSubject);
    const subText =
      selectedSubject === 'other'
        ? customSubjectText || (lang === 'zh' ? '其他' : 'Other')
        : lang === 'zh'
        ? currentSubLabel?.zh
        : currentSubLabel?.en;
    const streak = getStreakData();
    const todayData = getTodayProgress();

    return (
      <View style={[styles.homeContainer, { backgroundColor: C.bg }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

        <View style={styles.header}>
          <TouchableOpacity
            style={[
              styles.iconButton,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}
            onPress={() => {
              triggerHaptic('light');
              setSettingsModalVisible(true);
            }}>
            <Text style={styles.iconText}>⚙️</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: C.textMain }]}>
            {t('appTitle')}
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity
              style={[
                styles.iconButton,
                {
                  backgroundColor: C.card,
                  shadowColor: C.shadow,
                  marginRight: 10,
                },
              ]}
              onPress={() => {
                triggerHaptic('light');
                setScreen('stats');
              }}>
              <Text style={styles.iconText}>📊</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.iconButton,
                { backgroundColor: C.card, shadowColor: C.shadow },
              ]}
              onPress={() => {
                triggerHaptic('light');
                setScreen('zoo');
              }}>
              <Text style={styles.iconText}>📖</Text>
            </TouchableOpacity>
          </View>
        </View>

        {status === 'idle' && (
          <View style={styles.pillsContainer}>
            <View style={[styles.pill, { backgroundColor: C.tagBg }]}>
              <Text style={{ fontSize: 12, color: C.textSub }}>
                🔥 {streak} {t('day')}
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: C.tagBg,
                  flexDirection: 'row',
                  alignItems: 'center',
                },
              ]}>
              <Text style={{ fontSize: 12, color: C.textSub, marginRight: 5 }}>
                🎯 {todayData.mins}/120m
              </Text>
              <View
                style={{
                  width: 30,
                  height: 4,
                  backgroundColor: C.border,
                  borderRadius: 2,
                }}>
                <View
                  style={{
                    width: `${todayData.percent * 100}%`,
                    height: '100%',
                    backgroundColor: C.primary,
                    borderRadius: 2,
                  }}
                />
              </View>
            </View>
          </View>
        )}

        <View style={styles.mainContent}>
          <View style={{ flex: 1 }} />

          <Text style={[styles.statusTitle, { color: C.textSub }]}>
            {status === 'idle' && t('ready')}
            {status === 'growing' && `${t('studying')}${subText}`}
            {status === 'hatching' && t('hatching')}
            {status === 'resting' && t('resting')}
            {status === 'success' &&
              (isNewDiscovery ? t('newDiscovery') : t('success'))}
            {status === 'failed' && t('failed')}
          </Text>

          <TouchableOpacity
            onPress={handlePressCircle}
            activeOpacity={0.9}
            style={[styles.eggContainer, { shadowColor: C.shadow }]}>
            <Animated.View
              style={[
                styles.eggCircle,
                status === 'idle' && {
                  borderColor: C.lockedBg,
                  backgroundColor: C.card,
                },
                status === 'growing' && {
                  borderColor: C.primary,
                  backgroundColor: C.secondary,
                },
                status === 'resting' && {
                  borderColor: C.accent,
                  backgroundColor: C.bg,
                },
                status === 'failed' && {
                  borderColor: '#E74C3C',
                  backgroundColor: '#FDEDEC',
                },
                status === 'success' &&
                  isNewDiscovery && {
                    borderColor: C.gold,
                    backgroundColor: C.card,
                  },
                animatedStyle,
              ]}>
              <Text style={styles.mainEmoji}>
                {(status === 'idle' ||
                  status === 'growing' ||
                  status === 'hatching') &&
                  '🥚'}
                {status === 'resting' && '☕'}
                {status === 'success' && currentPet?.emoji}
                {status === 'failed' && '🥀'}
              </Text>
            </Animated.View>
          </TouchableOpacity>

          <Text
            style={[
              styles.timerText,
              (status === 'growing' || status === 'resting') && {
                color: C.primary,
              },
              { color: C.textMain },
            ]}>
            {status === 'growing' || status === 'resting'
              ? formatTime(timeLeft)
              : status === 'success'
              ? getLocalized(currentPet, 'name')
              : status === 'idle'
              ? `${selectedMinutes} ${t('minutes')}`
              : '--:--'}
          </Text>

          {status === 'success' && (
            <View style={styles.successInfo}>
              {isNewDiscovery ? (
                <Text style={[styles.newBadgeText, { color: C.gold }]}>
                  {t('newBadge')}
                </Text>
              ) : (
                <Text style={[styles.dupText, { color: C.textSub }]}>
                  {t('owned')} {count}
                </Text>
              )}
            </View>
          )}

          <View style={{ flex: 1 }} />

          {status === 'idle' && (
            <View
              style={[
                styles.controlCard,
                { backgroundColor: C.card, shadowColor: C.shadow },
              ]}>
              {renderSubjectSelector()}
              <View style={styles.timeControls}>
                <TouchableOpacity
                  onPressIn={() => startAdjusting(-5)}
                  onPressOut={stopAdjusting}
                  style={[styles.adjustBtn, { backgroundColor: C.tagBg }]}>
                  <Text style={[styles.adjustText, { color: C.textMain }]}>
                    -
                  </Text>
                </TouchableOpacity>
                <View
                  style={[styles.progressBar, { backgroundColor: C.border }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: C.primary,
                        width: `${(selectedMinutes / 120) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <TouchableOpacity
                  onPressIn={() => startAdjusting(+5)}
                  onPressOut={stopAdjusting}
                  style={[styles.adjustBtn, { backgroundColor: C.tagBg }]}>
                  <Text style={[styles.adjustText, { color: C.textMain }]}>
                    +
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.tierInfo}>
                <Text style={[styles.tierTitle, { color: tier.color }]}>
                  {tier.text}
                </Text>
                <Text style={[styles.tierSub, { color: C.textSub }]}>
                  {tier.sub}
                </Text>
              </View>
            </View>
          )}

          {status === 'success' && (
            <View
              style={{ width: '100%', alignItems: 'center', marginBottom: 30 }}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: C.primary }]}
                onPress={startRest}>
                <Text style={styles.btnText}>{t('restBtn')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => {
                  setStatus('idle');
                  setTimeLeft(selectedMinutes * 60);
                }}>
                <Text style={[styles.secondaryBtnText, { color: C.textSub }]}>
                  {t('newFocusBtn')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderStatsScreen = () => {
    const rankInfo = getRankInfo();
    return (
      <View style={[styles.pageContainer, { backgroundColor: C.bg }]}>
        <View
          style={[
            styles.pageHeader,
            { backgroundColor: C.card, borderBottomColor: C.border },
          ]}>
          <TouchableOpacity
            onPress={() => {
              triggerHaptic('light');
              setScreen('home');
            }}
            style={styles.backBtn}>
            <Text style={[styles.backText, { color: C.textMain }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.pageTitle, { color: C.textMain }]}>
            {t('rankTitle')}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 20 }}>
          {/* Rank Card */}
          <TouchableOpacity
            style={[
              styles.rankCard,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}
            onPress={() => {
              triggerHaptic('light');
              setRankModalVisible(true);
            }}
            activeOpacity={0.8}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                width: '100%',
              }}>
              <Text style={styles.rankLabel}>CURRENT RANK</Text>
              <Text style={styles.rankLabel}>{t('rankView')}</Text>
            </View>
            <Text style={[styles.rankTitle, { color: C.primary }]}>
              {rankInfo.title}
            </Text>
            <View
              style={[
                styles.rankProgressContainer,
                { backgroundColor: C.border },
              ]}>
              <View
                style={[
                  styles.rankProgressFill,
                  { width: `${rankInfo.progress}%`, backgroundColor: C.gold },
                ]}
              />
            </View>
            <Text style={[styles.rankNextText, { color: C.textSub }]}>
              {rankInfo.nextText}
            </Text>
          </TouchableOpacity>

          {/* Simple Stats */}
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={[
                styles.statCard,
                { backgroundColor: C.card, shadowColor: C.shadow },
              ]}
              onPress={() => {
                triggerHaptic('light');
                setChartType('minutes');
                setChartModalVisible(true);
              }}>
              <Text style={[styles.statVal, { color: C.textMain }]}>
                {stats.totalFocusTime}
              </Text>
              <Text style={[styles.statKey, { color: C.textSub }]}>
                {t('totalFocus')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statCard,
                { backgroundColor: C.card, shadowColor: C.shadow },
              ]}
              onPress={() => {
                triggerHaptic('light');
                setChartType('count');
                setChartModalVisible(true);
              }}>
              <Text style={[styles.statVal, { color: C.textMain }]}>
                {stats.totalSessions}
              </Text>
              <Text style={[styles.statKey, { color: C.textSub }]}>
                {t('totalSessions')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 🔥 學習熱力圖 (New!) */}
          <View
            style={[
              styles.chartSection,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: 'bold',
                color: C.textMain,
                marginBottom: 10,
              }}>
              {t('heatmapTitle')}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'flex-start',
              }}>
              {getHeatmapData().map((day, idx) => (
                <View
                  key={idx}
                  style={{
                    width: (width - 80) / 14,
                    height: (width - 80) / 14,
                    margin: 1,
                    borderRadius: 2,
                    backgroundColor:
                      day.level === 0
                        ? C.heat0
                        : day.level === 1
                        ? C.heat1
                        : day.level === 2
                        ? C.heat2
                        : day.level === 3
                        ? C.heat3
                        : C.heat4,
                  }}
                />
              ))}
            </View>
          </View>

          {/* Subject Chart */}
          <View
            style={[
              styles.chartSection,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}>
            {renderSubjectChart()}
          </View>

          <TouchableOpacity
            style={[
              styles.collectionCard,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}
            onPress={() => {
              triggerHaptic('light');
              setScreen('zoo');
            }}>
            <View>
              <Text style={[styles.collectionTitle, { color: C.textMain }]}>
                {t('zooTitle')}
              </Text>
              <Text style={[styles.collectionSub, { color: C.textSub }]}>
                {t('zooProgress')} {getUniquePetCount()} / {PET_DATABASE.length}
              </Text>
            </View>
            <Text style={{ fontSize: 24, color: C.primary }}>→</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  };

  const renderSubjectChart = () => {
    const data = getSubjectDistribution();
    return (
      <View>
        <Text
          style={{
            fontSize: 16,
            fontWeight: 'bold',
            color: C.textMain,
            marginBottom: 15,
          }}>
          {t('subjectChartTitle')}
        </Text>
        {data.length === 0 ? (
          <Text style={{ color: C.textSub, fontSize: 12 }}>No Data Yet</Text>
        ) : (
          data.map((item, index) => (
            <View key={index} style={{ marginBottom: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                }}>
                <Text style={{ fontSize: 13, color: C.textMain }}>
                  {item.label}
                </Text>
                <Text style={{ fontSize: 12, color: C.textSub }}>
                  {Math.round(item.percent)}% ({item.minutes}m)
                </Text>
              </View>
              <View
                style={{
                  height: 8,
                  backgroundColor: C.border,
                  borderRadius: 4,
                  width: '100%',
                }}>
                <View
                  style={{
                    height: '100%',
                    backgroundColor: C.primary,
                    borderRadius: 4,
                    width: `${item.percent}%`,
                  }}
                />
              </View>
            </View>
          ))
        )}
      </View>
    );
  };

  const renderZooScreen = () => {
    const zooList = PET_DATABASE.map((pet) => {
      const count = getPetCount(pet.id);
      return { ...pet, count, isUnlocked: count > 0 };
    });

    return (
      <View style={[styles.pageContainer, { backgroundColor: C.bg }]}>
        <View
          style={[
            styles.pageHeader,
            { backgroundColor: C.card, borderBottomColor: C.border },
          ]}>
          <TouchableOpacity
            onPress={() => {
              triggerHaptic('light');
              setScreen('home');
            }}
            style={styles.backBtn}>
            <Text style={[styles.backText, { color: C.textMain }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.pageTitle, { color: C.textMain }]}>
            {t('zooTitle')}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={[styles.zooProgress, { backgroundColor: C.card }]}>
          <Text style={[styles.zooProgressText, { color: C.textSub }]}>
            {t('zooProgress')} {getUniquePetCount()} / {PET_DATABASE.length}
          </Text>
          <View style={[styles.zooProgressBar, { backgroundColor: C.border }]}>
            <View
              style={[
                styles.zooProgressFill,
                {
                  backgroundColor: C.primary,
                  width: `${
                    (getUniquePetCount() / PET_DATABASE.length) * 100
                  }%`,
                },
              ]}
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.zooGrid}>
          {zooList.map((pet, index) => {
            const rarityColor = RARITY_COLORS[pet.rarity.en] || '#eee';
            const rarityName = getLocalized(pet, 'rarity');
            const name = getLocalized(pet, 'name');

            if (pet.isUnlocked) {
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.zooCard,
                    {
                      backgroundColor: C.card,
                      borderColor: rarityColor,
                      shadowColor: C.shadow,
                    },
                  ]}
                  onPress={() => {
                    triggerHaptic('light');
                    setSelectedPetDetail(pet);
                    setDetailModalVisible(true);
                  }}>
                  <Text style={styles.zooEmoji}>{pet.emoji}</Text>
                  <Text
                    style={[styles.zooName, { color: C.textMain }]}
                    numberOfLines={1}>
                    {name}
                  </Text>

                  <View
                    style={[styles.zooTag, { backgroundColor: rarityColor }]}>
                    <Text style={styles.zooTagText}>{rarityName}</Text>
                  </View>
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>x{pet.count}</Text>
                  </View>
                </TouchableOpacity>
              );
            } else {
              return (
                <View
                  key={index}
                  style={[
                    styles.zooCard,
                    {
                      backgroundColor: C.lockedBg,
                      borderColor: C.lockedBorder,
                      borderStyle: 'dashed',
                    },
                  ]}>
                  <Text
                    style={[styles.zooEmojiLocked, { color: C.lockedText }]}>
                    ?
                  </Text>
                </View>
              );
            }
          })}
        </ScrollView>
      </View>
    );
  };

  const renderDetailModal = () => {
    const rarityColor = selectedPetDetail
      ? RARITY_COLORS[selectedPetDetail.rarity.en]
      : '#ccc';
    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={detailModalVisible}
        onRequestClose={() => setDetailModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: C.card, shadowColor: C.shadow },
            ]}>
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 90, marginBottom: 10 }}>
                {selectedPetDetail?.emoji}
              </Text>
              <Text
                style={{ fontSize: 26, fontWeight: 'bold', color: C.textMain }}>
                {selectedPetDetail
                  ? getLocalized(selectedPetDetail, 'name')
                  : ''}
              </Text>
              <View
                style={[
                  styles.tagWrap,
                  { backgroundColor: rarityColor, marginTop: 10 },
                ]}>
                <Text style={[styles.modalTag, { color: '#fff' }]}>
                  {selectedPetDetail
                    ? getLocalized(selectedPetDetail, 'rarity')
                    : ''}
                </Text>
              </View>
            </View>

            <ScrollView
              style={{ maxHeight: 200, width: '100%', marginBottom: 20 }}>
              <View
                style={{
                  borderLeftWidth: 4,
                  borderLeftColor: rarityColor,
                  paddingLeft: 12,
                  marginBottom: 15,
                }}>
                <Text
                  style={{
                    fontStyle: 'italic',
                    fontSize: 16,
                    color: C.textSub,
                    lineHeight: 24,
                  }}>
                  "
                  {selectedPetDetail
                    ? getLocalized(selectedPetDetail, 'phrase')
                    : ''}
                  "
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 15,
                  color: C.textMain,
                  lineHeight: 24,
                  textAlign: 'justify',
                }}>
                {selectedPetDetail
                  ? getLocalized(selectedPetDetail, 'desc')
                  : ''}
              </Text>
            </ScrollView>

            <TouchableOpacity
              style={[
                styles.modalBtn,
                { backgroundColor: C.primary, width: '100%' },
              ]}
              onPress={() => setDetailModalVisible(false)}>
              <Text style={styles.modalBtnText}>
                {selectedPetDetail?.isUnlocked
                  ? t('modalClose')
                  : t('modalGreat')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderRankModal = () => {
    const { currentRankIndex } = getRankInfo();
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={rankModalVisible}
        onRequestClose={() => setRankModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { height: '70%', padding: 0, backgroundColor: C.card },
            ]}>
            <View
              style={{
                padding: 20,
                borderBottomWidth: 1,
                borderColor: C.border,
                width: '100%',
                alignItems: 'center',
              }}>
              <Text
                style={{ fontSize: 18, fontWeight: 'bold', color: C.primary }}>
                {t('rankTitle')}
              </Text>
            </View>
            <ScrollView style={{ width: '100%', padding: 20 }}>
              {RANKS.map((rank, index) => {
                const isUnlocked = index <= currentRankIndex;
                const isCurrent = index === currentRankIndex;
                return (
                  <View
                    key={index}
                    style={[styles.rankRow, !isUnlocked && { opacity: 0.5 }]}>
                    <Text style={{ fontSize: 24, marginRight: 15 }}>
                      {isUnlocked ? '✅' : '🔒'}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.rankRowTitle,
                          {
                            color: isCurrent ? C.primary : C.textMain,
                            fontWeight: isCurrent ? 'bold' : 'normal',
                          },
                        ]}>
                        {getLocalized(rank, 'name')} {isCurrent && '(Now)'}
                      </Text>
                      <Text style={[styles.rankRowDesc, { color: C.textSub }]}>
                        {getLocalized(rank, 'desc')}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={[
                styles.modalBtn,
                { backgroundColor: C.primary, margin: 20 },
              ]}
              onPress={() => setRankModalVisible(false)}>
              <Text style={styles.modalBtnText}>{t('modalUnderstand')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderChartModal = () => {
    const days = getLast7DaysData();
    const isMinutes = chartType === 'minutes';
    const dataKey = isMinutes ? 'minutes' : 'count';
    const titleText = isMinutes ? t('chartTitleMin') : t('chartTitleCount');
    const maxValue = Math.max(...days.map((d) => d[dataKey]), 1);
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={chartModalVisible}
        onRequestClose={() => setChartModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { width: '90%', backgroundColor: C.card },
            ]}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 20,
                color: C.textMain,
              }}>
              {titleText}
            </Text>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                height: 200,
              }}>
              {days.map((day, index) => {
                const heightPct = (day[dataKey] / maxValue) * 100;
                return (
                  <View
                    key={index}
                    style={{ alignItems: 'center', width: '13%' }}>
                    <Text
                      style={{
                        fontSize: 10,
                        color: C.textSub,
                        marginBottom: 5,
                      }}>
                      {day[dataKey]}
                    </Text>
                    <View
                      style={{
                        width: '100%',
                        height: `${Math.max(heightPct, 5)}%`,
                        backgroundColor: C.chartBar,
                        borderRadius: 4,
                      }}
                    />
                    <Text
                      style={{ fontSize: 10, color: C.textMain, marginTop: 5 }}>
                      {day.label}
                    </Text>
                  </View>
                );
              })}
            </View>
            <TouchableOpacity
              style={[
                styles.modalBtn,
                { backgroundColor: C.primary, marginTop: 30 },
              ]}
              onPress={() => setChartModalVisible(false)}>
              <Text style={styles.modalBtnText}>{t('modalClose')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {screen === 'home' && renderHomeScreen()}
      {screen === 'stats' && renderStatsScreen()}
      {screen === 'zoo' && renderZooScreen()}
      {renderDetailModal()}
      {renderRankModal()}
      {renderChartModal()}
      {renderSettingsModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  homeContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  pageContainer: { flex: 1, paddingTop: Platform.OS === 'android' ? 40 : 0 },
  header: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  iconButton: {
    padding: 10,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconText: { fontSize: 20 },

  // Status Pills
  pillsContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-evenly',
    marginVertical: 5,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mainContent: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    marginBottom: 15,
    fontWeight: '600',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  eggContainer: {
    marginBottom: 10,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  eggCircle: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: (width * 0.55) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 8,
  },
  mainEmoji: { fontSize: 70 },
  timerText: {
    fontSize: 40,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
    marginBottom: 5,
  },

  subjectContainer: { flexDirection: 'row', marginBottom: 5, maxHeight: 45 },
  subjectTag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    justifyContent: 'center',
  },
  subjectText: { fontSize: 14, fontWeight: '600' },
  customInput: { borderRadius: 10, padding: 10, fontSize: 14 },

  controlCard: {
    width: '90%',
    borderRadius: 25,
    padding: 20,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  tierInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  tierTitle: { fontSize: 14, fontWeight: 'bold' },
  tierSub: { fontSize: 12 },
  timeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
    marginTop: 5,
  },
  adjustBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustText: { fontSize: 24, lineHeight: 28 },
  progressBar: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 5 },

  primaryBtn: {
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginBottom: 15,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  secondaryBtn: { paddingVertical: 15, paddingHorizontal: 40 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  secondaryBtnText: { fontSize: 16 },
  successInfo: { alignItems: 'center', marginBottom: 20 },
  newBadgeText: { fontWeight: 'bold', fontSize: 16, marginTop: 5 },
  dupText: { marginTop: 5 },

  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 10 },
  backText: { fontSize: 24 },
  pageTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: 'bold' },

  rankCard: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  rankLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#aaa',
    marginBottom: 5,
  },
  rankTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  rankProgressContainer: {
    height: 8,
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  rankProgressFill: { height: '100%' },
  rankNextText: { fontSize: 12, textAlign: 'right' },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  statVal: { fontSize: 28, fontWeight: 'bold', marginBottom: 5 },
  statKey: { fontSize: 12 },

  chartSection: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },

  collectionCard: {
    padding: 20,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  collectionTitle: { fontSize: 18, fontWeight: 'bold' },
  collectionSub: { fontSize: 14, marginTop: 4 },

  // Settings Modal Styles
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    width: '100%',
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  settingLabel: { fontSize: 16, fontWeight: '500' },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginLeft: 10,
  },
  dangerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
  },

  zooProgress: { padding: 20 },
  zooProgressText: { fontSize: 14, marginBottom: 10 },
  zooProgressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  zooProgressFill: { height: '100%' },
  zooGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    paddingBottom: 50,
    justifyContent: 'flex-start',
  },
  zooCard: {
    width: (width - 60) / 3,
    height: (width - 60) / 3,
    margin: 5,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  zooCardLocked: { borderWidth: 1, borderStyle: 'dashed' },
  zooEmoji: { fontSize: 32, marginBottom: 5 },
  zooEmojiLocked: { fontSize: 24 },
  zooName: { fontSize: 10, paddingHorizontal: 2, textAlign: 'center' },
  zooTag: {
    position: 'absolute',
    top: 5,
    right: 5,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  zooTagText: { fontSize: 6, color: '#fff', fontWeight: 'bold' },
  countBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  countText: { fontSize: 8 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '85%',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    maxHeight: '80%',
  },
  modalTag: { fontSize: 14, fontWeight: 'bold' },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
  },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  rankRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  rankRowTitle: { fontSize: 16, marginBottom: 4 },
  rankRowDesc: { fontSize: 12 },
});

const LANG_KEY = 'santa_photonic_lang';

const MODULE_I18N = {
  granite: {
    zh: { village: '巨石採礦村', label: '花崗岩主基準與雙側墊塊' },
    en: { village: 'Granite Quarry Shrine', label: 'Master Granite Datum & Risers' },
  },
  cabinet: {
    zh: { village: '馴鹿發電站', label: '電控設備（3開關解鎖）' },
    en: { village: 'Reindeer Power Sanctum', label: 'Control Cabinet (3-Switch Lock)' },
  },
  laser: {
    zh: { village: '極光冰川村', label: '雷射腔體光源模組' },
    en: { village: 'Aurora Glacier Shrine', label: 'UV Picosecond Laser Cavity' },
  },
  optics: {
    zh: { village: '水晶工坊', label: '光路系統與擴束鏡' },
    en: { village: 'Crystal Optics Shrine', label: 'Beam Expander & Optics' },
  },
  controller: {
    zh: { village: '精靈時計村', label: '精密運動控制系統' },
    en: { village: 'Elf Clockwork Shrine', label: 'Precision Motion Controller' },
  },
  gantry: {
    zh: { village: '齒輪木屋村', label: '微米龍門與X軸滑座' },
    en: { village: 'Gear Cabin Shrine', label: 'Dual-Drive Gantry & X-Carriage' },
  },
  galvo: {
    zh: { village: '鐘樓天文台', label: 'Z軸與掃描振鏡系統' },
    en: { village: 'Bell Tower Observatory', label: 'Z-Axis & 2D/3D Galvo Head' },
  },
};

const MODULE_INFO_I18N = {
  base: {
    tag: 'WORKSHOP BASE // 01_BASE_STAND',
    zh: {
      title: '焊接鋼管腳座與氣浮隔振器',
      desc: '穩固承載整座機台，有效隔離地板震動，是微米精度的第一道防線。',
    },
    en: {
      title: 'Welded Steel Base & Isolators',
      desc: 'Rigid steel frame that supports the system and isolates floor vibrations.',
    },
  },
  granite: {
    tag: 'SHRINE 01 // 02_MASTER_GRANITE_DATUM',
    zh: {
      title: '花崗岩結構',
      desc: '超高剛性與極低熱膨脹係數，確保長期加工不變形、不飄移。',
    },
    en: {
      title: 'Master Granite Structure',
      desc: 'Ultra-stable granite base with low thermal expansion to prevent drift.',
    },
  },
  cabinet: {
    tag: 'SHRINE 02 // CONTROL_CABINET',
    zh: {
      title: '電控設備（高壓穩壓配電）',
      desc: '穩定供給機台電力並隔絕干擾，確保微米雷射全天候穩定運作。',
    },
    en: {
      title: 'Control Cabinet & Power Unit',
      desc: 'Delivers clean regulated power and shields the laser system from noise.',
    },
  },
  laser: {
    tag: 'SHRINE 03 // LASER_CAVITY',
    zh: {
      title: '雷射源腔體系統',
      desc: '產生高能量 355 nm 脈衝雷射，提供微米級雕刻的純淨光源核心。',
    },
    en: {
      title: 'UV Picosecond Laser Source',
      desc: 'Generates high-energy 355 nm pulses as the core source for micro-engraving.',
    },
  },
  optics: {
    tag: 'SHRINE 04 // BEAM_EXPANDER_AND_OPTICS',
    zh: {
      title: '雷射光路與擴束鏡系統',
      desc: '精準擴束並整形雷射光斑，透過光學鏡組穩定導引至加工頭。',
    },
    en: {
      title: 'Beam Expander & Optics Path',
      desc: 'Shapes beam quality and guides high-energy pulses cleanly to the target.',
    },
  },
  controller: {
    tag: 'SHRINE 05 // PRECISION_CONTROLLER',
    zh: {
      title: '運動控制系統',
      desc: '整座機台的大腦，同步協調平台移動與雷射振鏡的毫秒級脈衝。',
    },
    en: {
      title: 'Precision Motion Controller',
      desc: "The system's brain, synchronizing stage motion and laser firing in real time.",
    },
  },
  gantry: {
    tag: 'SHRINE 06 // 03_MOVING_GANTRY_XY',
    zh: {
      title: '線性馬達奈米 XY 龍門平台',
      desc: '無背隙直驅運動，實現高速移動與次微米級的精準定位。',
    },
    en: {
      title: 'Linear-Motor Nano XY Stage',
      desc: 'Backlash-free direct drive delivering high speed and sub-micron positioning.',
    },
  },
  galvo: {
    tag: 'SHRINE 07 // 05_Z_AXIS_AND_GALVO',
    zh: {
      title: 'Z 軸平台與雷射掃描振鏡',
      desc: '精準微調焦距並以高速擺動反射鏡，瞬間畫出 300 萬個微米圖騰。',
    },
    en: {
      title: 'Z-Axis Focus & Laser Galvo',
      desc: 'Fine-tunes focus while high-speed tilting mirrors draw 3M micro-patterns.',
    },
  },
};

const DICT = {
  zh: {
    pageTitle: '聖誕光電：300萬微米的奇蹟 | Santa\'s Photonic Precision',
    // Comic Title Menu
    menuTitleLine1: '聖誕光電：',
    menuTitleLine2: '300萬微米的奇蹟',
    menuSubtitle: 'SANTA\'S PHOTONIC PRECISION: PROJECT 3M',
    btnContinue: '繼續遊戲',
    btnNewGame: '重新開始遊戲',
    btnTour: '參觀工作室',
    btnExit: '離開遊戲',
    subNoSave: '無存檔',
    subStart: '開始任務',
    subTour: '3D 參觀',
    subQuit: '結束',
    subCollectProgress: '收集 {n}/7',
    subAssembleProgress: '組裝 {n}/7',
    subSaveProgress: '存檔 {n}/7',
    // Exit Modal
    exitTitle: '🚪 離開《聖誕光電》？',
    exitDesc: '你的收集與組裝進度會自動保留於本機瀏覽器。確定要結束本次北極光電工程任務嗎？',
    exitConfirm: '確認離開',
    exitCancel: '返回主選單',
    exitFarewellTitle: '🎄 感謝遊玩《聖誕光電》！',
    exitFarewellDesc: '祝你聖誕快樂、光電微加工順利！隨時可以按下下方按鈕重返漫畫主選單。',
    exitReturn: '🔄 返回漫畫主選單',
    // Workshop Tour HUD
    tourBack: '← 返回主選單',
    tourReset: '🎥 重置視角',
    tourBadge: '3D WORKSHOP TOUR // 聖誕光電工作室自由參觀',
    tourHint: '🖱️ 左鍵旋轉 · 右鍵平移 · 滾輪縮放 — 自由欣賞 3D 工作室與機台藍圖（靜置 3 秒自動環繞）',
    // In-Game Header & Phases
    hudTitle: '聖誕光電：300萬微米的奇蹟',
    phase1Label: '第一階段：7大村落探索收集',
    phase2Label: '第二階段：工作室藍圖吸附組裝',
    phase3Label: '第三階段：微米級餅乾雕刻',
    phase1Obj: '走出木屋遠眺雪原高塔，按住 Shift 爆氣衝刺前往 7 座神殿收集精密組件！',
    phase2Obj: '已收集 {c}/7、已組裝 {a}/7。靠近工作室底座按 [E] 將部件精準吸附到位！',
    phase2HomingObj: '機台正在進行龍門與 X/Z 軸歸零自檢（Homing），請稍候...',
    phase3Obj: '靠近真空吸盤載台按 [E] 放上薑餅人餅乾，按下 START LASER 見證 300 萬微米的奇蹟！',
    // Checklist
    pillProgress: '進度 {n}/7',
    pillAssemble: '組裝 {n}/7',
    checklistTitle: '機台模組收集與組裝清單',
    countCollect: '收集 {n}/7',
    countAssemble: '組裝 {n}/7',
    badgeAssembled: '已組裝',
    badgePending: '待組裝',
    badgeMissing: '未收集',
    btnReturnWorkshop: '🏠 快速返回工作室門口 [H]',
    // Radar & Speedometer & Crush Combo
    locWorkshop: '聖誕老人木造工作室',
    locPlains: '北極曠野雪原疾馳中',
    workshopSignTitle: '聖誕老人木造工作室',
    workshopSignSub: 'PHOTONICS ASSEMBLY LAB',
    speedHeader: '移動時速',
    speedIdle: '待機',
    speedRun: '疾馳',
    speedSprint: '爆氣衝刺',
    speedAir: '空中滑翔',
    crushCombo: '💥 粉碎連擊 x{n}!',
    // Controls Legend
    ctrlMove: '疾走',
    ctrlSprint: '爆氣衝刺',
    ctrlJump: '超級二段跳',
    ctrlInteract: '互動',
    ctrlList: '清單',
    ctrlHome: '回工作室',
    ctrlMenu: '主選單',
    camFollow: '🎥 追隨視角',
    camFree: '🔄 自由視角',
    // Interaction Prompts
    interactBreaker: '開啟配電盤開關（解鎖 {label}）',
    interactCollect: '收集【{label}】',
    interactAssemble: '吸附組裝【{label}】',
    interactCookie: '放置剛烤好的薑餅人餅乾至真空吸盤載台',
    // Breaker Modal
    breakerTitle: '⚡ 馴鹿發電站 — 配電盤解鎖',
    breakerDesc: '請依序開啟 3 組高壓斷路開關（點選開關或按鍵盤 1 / 2 / 3），待三盞指示燈全部轉綠即可解除電控設備鎖定。',
    breakerClose: '暫時關閉 [ESC]',
    // Laser Console & Engraving & Microscope
    laserConsoleTitle: '光電微加工雷射控制台',
    laserStatusReady: '歸零完成 · 就緒',
    laserStartBtn: '⚡ 啟動雷射 START LASER (3,000,000 微米聖誕老人)',
    engraveSub: 'UV 355 nm 皮秒雷射高速微加工中',
    scopeZoomTitle: '放大倍率',
    scopeScaleUnit: '{u} µm · 微米級聖誕老人浮雕',
    missionBadge: '認證完成 · 已精雕 3,000,000 組微米圖騰',
    missionTitle: 'MISSION COMPLETE: 聖誕光電工程師認證達成！',
    missionDesc: '你成功整合了精密花崗岩氣浮雙驅動龍門與高速振鏡光學系統，在剛烤好的薑餅人餅乾上刻出 300 萬個微米級聖誕老人浮雕！拖動上方倍率滑桿可細看微米結構。',
    btnReplay: '🔄 重新遊玩',
    btnInspect3D: '🔍 回到 3D 展示廳欣賞',
    // Module Info Card
    infoStatusMissing: '未收集',
    infoStatusCollected: '已收集 ✓',
    infoStatusAssembled: '已組裝 ✓',
    infoStatusInstalled: '已就位 ✓',
    infoCloseHint: '點擊空白處或按 ESC 關閉',
    // Demo Input Visualizer
    ivStandby: '操作教學 // 即時按鍵顯示',
    ivMove: '移動疾走',
    ivSprint: '爆氣衝刺',
    ivJump: '超級二段跳',
    ivCam: '視角切換',
    ivInteract: '神殿互動',
    ivKeyShift: '衝刺',
    ivKeySpace: '二段跳',
    ivKeyCam: '視角',
    ivKeyAct: '互動',
    // Mission Briefing Dialog & Speedrun Timer
    briefingRole: '總工程師 聖誕老人',
    briefingTitle: '緊急任務：300萬微米的奇蹟',
    briefingSkip: '跳過',
    briefingClickTip: '點擊對話框可立即顯示全文',
    briefingTimerHold: '⏱ 計時待命中：00:00.00',
    briefingStartBtn: '出發收集！',
    briefingBodyHtml:
      '今年的聖誕薑餅乾，我們要挑戰在表面雕刻出 <strong>300 萬個微米級圖騰</strong>！但關鍵的 <strong>7 大精密光電模組</strong> 還分散在北極雪原的 7 座神殿裡。<br><br>快衝出工作室、翻越雪山、<strong>撞碎擋路的木箱</strong>，把所有模組全部收集回來，組裝成終極雷射機台吧！計時將在你踏出門的那一刻正式開始！',
    timerLabelRun: '競速計時',
    timerLabelStandby: '待命暫停',
    timerLabelClear: '通關紀錄',
    missionClearTime: '⏱ 最終通關時間：{time}',
    // Scores & Records Modal
    btnMenuScores: '查看戰績',
    recordsTitle: '🏆 光電工程師戰績榜',
    recordsBestLabel: '個人最佳 (PB)',
    recordsCratesLabel: '木箱粉碎',
    recordsTop5Label: '歷史前 5 名紀錄',
    recordsColRank: '名次',
    recordsColTime: '通關時間',
    recordsColCrates: '木箱數',
    recordsColDate: '日期',
    recordsEmpty: '尚無通關紀錄，快點擊 New Game 挑戰吧！',
    recordsCopyBtn: '📋 複製最佳戰績',
    recordsCopiedBtn: '✓ 已複製戰績！',
    recordsResetBtn: '🗑 清除紀錄',
    recordsResetPrompt: '確定要清除所有本機戰績紀錄嗎？',
    recordsResetConfirm: '確認清除',
    recordsResetCancel: '取消',
    recordsShareText: '🎅《聖誕光電：300萬微米的奇蹟》🏆 個人最佳：{time}｜💥 粉碎木箱：{crates} 個｜一起來挑戰 300 萬微米！',
    muteTipOn: '靜音所有音效與環境音',
    muteTipOff: '開啟音效與環境音',
    starFlightPill: '★ 光電星飛行：{s}s',
    starFlightHint: '按住 Space 升空 · Shift 加速',
    toastStarPickup: '★ 發現隱藏彩蛋【光電無敵星星】！按住 Space 升空飛行、Shift 加速滑翔 12 秒！',
    // Toasts
    toastWelcome: '按住 Shift 爆氣衝刺、Space 二段跳！一路撞破木箱探索 7 座雪原光電神殿！',
    toastContinue: '📂 已載入上次存檔進度，歡迎回到北極光電工作室！',
    toastReset: '🔄 遊戲已重置！按住 Shift 爆氣衝刺探索 7 座雪原光電神殿吧！',
    toastReturnWorkshop: '🏠 已快速返回聖誕老人木造工作室！',
    toastCamFree: '🔄 已切換：自由旋轉視角（滑鼠拖曳自由環繞觀賞）',
    toastCamFollow: '🎥 已切換：第三人稱追隨視角（純 WASD 移動自動跟隨背後）',
    toastCabinetUnlocked: '⚡ 三組電源全部就緒！已成功解鎖並收集【Control_Cabinet 電控設備】！',
    toastAllCollected: '🎉 7 大模組全數收集完成！按 [H] 或衝刺返回中央工作室進行藍圖組裝！',
    toastCollectedOne: '✅ 已收集：{label} ({n}/7)',
    toastAllAssembled: '🔧 全部 7 組精密模組組裝完成！龍門與 X/Z 軸開始歸零自檢（Homing）...',
    toastHomingDone: '✅ 歸零自檢完成！靠近真空吸盤載台按 [E] 放上剛烤好的薑餅人餅乾！',
    toastAssembledOne: '🔩 精準吸附到位：{label} ({n}/7)',
    toastCookiePlaced: '🍪 剛烤好的薑餅人餅乾已吸附固定於載台中央！請按下 START LASER！',
    toastLaserStarted: '⚡ UV 355 nm 皮秒雷射啟動！正在高速振鏡掃描 300 萬個微米聖誕老人...',
    toastEngraveDone: '✨ 3,000,000 微米級聖誕老人雕刻完成！正在切換顯微鏡視角...',
    toastInspect3D: '滑鼠左鍵拖曳可 360° 欣賞暗色展示廳機台與餅乾！按 [M] 可重新開啟顯微鏡。',
  },

  en: {
    pageTitle: 'Santa\'s Photonic Precision: Project 3M',
    // Comic Title Menu
    menuTitleLine1: 'SANTA PHOTONICS:',
    menuTitleLine2: '3,000,000 MICRONS',
    menuSubtitle: 'SANTA\'S PHOTONIC PRECISION: PROJECT 3M',
    btnContinue: 'Continue',
    btnNewGame: 'New Game',
    btnTour: 'Visit Workshop',
    btnExit: 'Exit',
    subNoSave: 'NO SAVE',
    subStart: 'START',
    subTour: '3D TOUR',
    subQuit: 'QUIT',
    subCollectProgress: 'FOUND {n}/7',
    subAssembleProgress: 'BUILT {n}/7',
    subSaveProgress: 'SAVE {n}/7',
    // Exit Modal
    exitTitle: '🚪 Exit Santa Photonics?',
    exitDesc: 'Your collection and assembly progress is saved locally in your browser. Ready to wrap up this Arctic photonic mission?',
    exitConfirm: 'Confirm Exit',
    exitCancel: 'Back to Menu',
    exitFarewellTitle: '🎄 Thanks for Playing!',
    exitFarewellDesc: 'Merry Christmas & precision micromachining! Click below anytime to return to the comic title screen.',
    exitReturn: '🔄 Back to Title Screen',
    // Workshop Tour HUD
    tourBack: '← Back to Menu',
    tourReset: '🎥 Reset View',
    tourBadge: '3D WORKSHOP TOUR // FREE CAMERA EXPLORATION',
    tourHint: '🖱️ Left-Drag Rotate · Right-Drag Pan · Scroll Zoom — Explore the 3D Workshop (Auto-orbit after 3s idle)',
    // In-Game Header & Phases
    hudTitle: 'Santa\'s Photonic Precision: Project 3M',
    phase1Label: 'PHASE 1: EXPLORE 7 ARCTIC SHRINES',
    phase2Label: 'PHASE 2: WORKSHOP BLUEPRINT ASSEMBLY',
    phase3Label: 'PHASE 3: MICRON COOKIE ENGRAVING',
    phase1Obj: 'Sprint across the snowy hills (hold Shift) to collect all 7 precision gantry modules from the 7 Shrines!',
    phase2Obj: 'Collected {c}/7 · Assembled {a}/7. Walk near the workshop base and press [E] to snap-assemble modules!',
    phase2HomingObj: 'Running dual-drive gantry & X/Z-axis Homing calibration. Please wait...',
    phase3Obj: 'Approach the Vacuum Chuck and press [E] to load the freshly baked gingerbread cookie, then click START LASER!',
    // Checklist
    pillProgress: 'PROGRESS {n}/7',
    pillAssemble: 'ASSEMBLED {n}/7',
    checklistTitle: 'GANTRY MODULE CHECKLIST',
    countCollect: 'FOUND {n}/7',
    countAssemble: 'BUILT {n}/7',
    badgeAssembled: 'BUILT',
    badgePending: 'READY',
    badgeMissing: 'MISSING',
    btnReturnWorkshop: '🏠 Return to Workshop Entrance [H]',
    // Radar & Speedometer & Crush Combo
    locWorkshop: 'Santa\'s Wooden Workshop',
    locPlains: 'Arctic Snow Hills',
    workshopSignTitle: 'SANTA\'S WORKSHOP',
    workshopSignSub: 'PHOTONICS ASSEMBLY LAB',
    speedHeader: 'VELOCITY',
    speedIdle: 'IDLE',
    speedRun: 'RUN',
    speedSprint: 'SPRINT',
    speedAir: 'AIR GLIDE',
    crushCombo: '💥 CRUSH x{n}!',
    // Controls Legend
    ctrlMove: 'Move',
    ctrlSprint: 'Sprint',
    ctrlJump: 'Double Jump',
    ctrlInteract: 'Interact',
    ctrlList: 'Checklist',
    ctrlHome: 'Workshop',
    ctrlMenu: 'Menu',
    camFollow: '🎥 Follow Cam',
    camFree: '🔄 Free Cam',
    // Interaction Prompts
    interactBreaker: 'Open Breaker Panel (Unlock {label})',
    interactCollect: 'Collect [{label}]',
    interactAssemble: 'Snap-Assemble [{label}]',
    interactCookie: 'Place Fresh Gingerbread Cookie on Vacuum Chuck',
    // Breaker Modal
    breakerTitle: '⚡ Reindeer Power Sanctum — Breaker Panel',
    breakerDesc: 'Flip all 3 high-voltage breaker switches ON (click or press 1 / 2 / 3) until all lamps turn green to unlock the Control Cabinet.',
    breakerClose: 'Close [ESC]',
    // Laser Console & Engraving & Microscope
    laserConsoleTitle: 'PHOTONIC MICRO-MACHINING CONSOLE',
    laserStatusReady: 'HOMED & READY',
    laserStartBtn: '⚡ START LASER (3,000,000 Micro-Santas)',
    engraveSub: 'ACTIVE UV 355 nm PICOSECOND MICROMACHINING',
    scopeZoomTitle: 'MAGNIFICATION',
    scopeScaleUnit: '{u} µm · Micro-Santa Relief',
    missionBadge: 'CERTIFICATION VERIFIED · 3,000,000 UNITS ENGRAVED',
    missionTitle: 'MISSION COMPLETE: Certified Santa Photonics Engineer!',
    missionDesc: 'You assembled the precision granite dual-drive gantry and high-speed Galvo scanner to engrave 3,000,000 micron-scale Santas onto a gingerbread cookie! Drag the magnification slider to inspect the micro-relief.',
    btnReplay: '🔄 Play Again',
    btnInspect3D: '🔍 Inspect 3D Studio',
    // Module Info Card
    infoStatusMissing: 'NOT COLLECTED',
    infoStatusCollected: 'COLLECTED ✓',
    infoStatusAssembled: 'ASSEMBLED ✓',
    infoStatusInstalled: 'INSTALLED ✓',
    infoCloseHint: 'Click empty space or press ESC to close',
    // Demo Input Visualizer
    ivStandby: 'TUTORIAL // LIVE INPUT',
    ivMove: 'MOVE / RUN',
    ivSprint: 'MUSOU SPRINT',
    ivJump: 'DOUBLE JUMP',
    ivCam: 'TOGGLE CAM',
    ivInteract: 'SHRINE INTERACT',
    ivKeyShift: 'SPRINT',
    ivKeySpace: 'JUMP ×2',
    ivKeyCam: 'CAM',
    ivKeyAct: 'ACT',
    // Mission Briefing Dialog & Speedrun Timer
    briefingRole: 'CHIEF ENGINEER SANTA',
    briefingTitle: 'MISSION: PROJECT 3M MICRONS',
    briefingSkip: 'Skip',
    briefingClickTip: 'Click text to reveal instantly',
    briefingTimerHold: '⏱ TIMER PAUSED: 00:00.00',
    briefingStartBtn: "LET'S GO!",
    briefingBodyHtml:
      'This Christmas, we\'re engraving <strong>3 million micron-scale patterns</strong> onto a single gingerbread cookie! But the <strong>7 core photonic modules</strong> are scattered across the 7 snowfield shrines.<br><br>Storm out of the workshop, cross the mountains, <strong>smash through the crates</strong>, and bring every module back to assemble the ultimate laser machine! The timer starts the moment you roll out!',
    timerLabelRun: 'SPEEDRUN',
    timerLabelStandby: 'STANDBY',
    timerLabelClear: 'CLEAR TIME',
    missionClearTime: '⏱ FINAL CLEAR TIME: {time}',
    // Scores & Records Modal
    btnMenuScores: 'SCORES',
    recordsTitle: '🏆 HALL OF RECORDS',
    recordsBestLabel: 'BEST TIME (PB)',
    recordsCratesLabel: 'CRATES',
    recordsTop5Label: 'TOP 5 RUNS',
    recordsColRank: 'RANK',
    recordsColTime: 'TIME',
    recordsColCrates: 'CRATES',
    recordsColDate: 'DATE',
    recordsEmpty: 'No records yet. Hit New Game to set a time!',
    recordsCopyBtn: '📋 Copy Best',
    recordsCopiedBtn: '✓ Copied!',
    recordsResetBtn: '🗑 Reset',
    recordsResetPrompt: 'Clear all local records permanently?',
    recordsResetConfirm: 'Confirm Reset',
    recordsResetCancel: 'Cancel',
    recordsShareText: "🎅 Santa's Photonic Precision 🏆 Best Time: {time} | 💥 Crates Smashed: {crates} | Try to beat my PB!",
    muteTipOn: 'Mute all audio & ambience',
    muteTipOff: 'Unmute audio & ambience',
    starFlightPill: '★ STAR FLIGHT: {s}s',
    starFlightHint: 'Hold Space Ascend · Shift Boost',
    toastStarPickup: '★ Secret Easter Egg: PHOTONIC STAR! Hold Space to ascend & Shift to boost for 12s!',
    // Toasts
    toastWelcome: 'Hold Shift to Sprint, Space ×2 to Double Jump! Smash crates & explore all 7 Shrines!',
    toastContinue: '📂 Save data loaded — welcome back to Santa\'s Photonics Lab!',
    toastReset: '🔄 Game reset! Sprint out across the snow hills to explore all 7 Shrines!',
    toastReturnWorkshop: '🏠 Returned to Santa\'s Wooden Workshop!',
    toastCamFree: '🔄 Camera: Free Orbit Mode (drag mouse to rotate freely)',
    toastCamFollow: '🎥 Camera: Third-Person Follow Mode (auto-follows behind WASD movement)',
    toastCabinetUnlocked: '⚡ All 3 breakers ON! Unlocked & collected [Control Cabinet]!',
    toastAllCollected: '🎉 All 7 modules collected! Press [H] or sprint back to the Workshop to assemble!',
    toastCollectedOne: '✅ Collected: {label} ({n}/7)',
    toastAllAssembled: '🔧 All 7 modules assembled! Running Gantry & X/Z-axis Homing calibration...',
    toastHomingDone: '✅ Homing complete! Press [E] near the Vacuum Chuck to place the gingerbread cookie!',
    toastAssembledOne: '🔩 Snap-assembled: {label} ({n}/7)',
    toastCookiePlaced: '🍪 Fresh gingerbread cookie locked on Vacuum Chuck! Click START LASER!',
    toastLaserStarted: '⚡ 355 nm UV Picosecond Laser firing! Scanning 3,000,000 Micro-Santas...',
    toastEngraveDone: '✨ 3,000,000 Micro-Santas engraved! Zooming into SEM Microscope view...',
    toastInspect3D: 'Drag left mouse to orbit the dark Exhibition Studio! Press [M] to reopen Microscope.',
  },
};

let currentLang = 'zh';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = localStorage.getItem(LANG_KEY);
  if (urlLang === 'en' || urlLang === 'zh') {
    currentLang = urlLang;
    localStorage.setItem(LANG_KEY, currentLang);
  } else if (saved === 'en' || saved === 'zh') {
    currentLang = saved;
  }
} catch {
  // Ignore URL / storage restrictions
}

const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (lang !== 'zh' && lang !== 'en') return;
  if (lang === currentLang) return;
  currentLang = lang;
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch {
    // Ignore storage restrictions
  }
  for (const fn of listeners) fn(currentLang);
}

export function toggleLang() {
  setLang(currentLang === 'zh' ? 'en' : 'zh');
  return currentLang;
}

export function onLangChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function t(key, params = null) {
  const table = DICT[currentLang] || DICT.zh;
  let str = table[key] ?? DICT.zh[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function getModuleText(id) {
  const entry = MODULE_I18N[id];
  if (!entry) return { village: id, label: id };
  return entry[currentLang] || entry.zh;
}

export function getModuleInfo(id) {
  const entry = MODULE_INFO_I18N[id];
  if (!entry) {
    const fallback = getModuleText(id);
    return { tag: id.toUpperCase(), title: fallback.label, desc: '' };
  }
  const localized = entry[currentLang] || entry.zh;
  return {
    tag: entry.tag,
    title: localized.title,
    desc: localized.desc,
  };
}

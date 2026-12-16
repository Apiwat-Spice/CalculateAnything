/* ==========================================================================
   CalculateAnything Preferences: Themes (Dark / Light / Latte) & i18n (TH / EN)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'calculate_anything_prefs_v1';

  const THEMES = Object.freeze({
    dark: 'dark',
    light: 'light',
    latte: 'latte'
  });

  const LANGS = Object.freeze({
    th: 'th',
    en: 'en'
  });

  const THEME_META_COLORS = Object.freeze({
    dark: '#151820',
    light: '#e9eef5',
    latte: '#ebe1d4'
  });

  const I18N = Object.freeze({
    th: Object.freeze({
      'doc.title': 'CalculateAnything — เครื่องคิดเลขวิทยาศาสตร์และกราฟ',

      'nav.openMenu': 'เปิดเมนูนำทาง',
      'nav.closeMenu': 'ปิดเมนูนำทาง',
      'nav.dialogLabel': 'เมนูเปลี่ยนหน้าและตั้งค่า',
      'nav.pagesLabel': 'หน้าเครื่องมือ',
      'nav.subtitle': 'สลับหน้า ธีม และภาษา',
      'nav.section.pages': 'เครื่องมือ',
      'nav.section.theme': 'ธีมสี',
      'nav.section.language': 'ภาษา',
      'nav.calc.short': 'เครื่องคิดเลข',
      'nav.calc.label': 'เครื่องคิดเลขวิทยาศาสตร์',
      'nav.calc.desc': 'COMP / CMPLX / BASE-N / ELEC',
      'nav.graph.short': 'เขียนกราฟ',
      'nav.graph.label': 'เขียนกราฟ (Desmos)',
      'nav.graph.desc': '2D / 3D / เรขาคณิต / วิทยาศาสตร์',
      'nav.health.short': 'แคลอรี่',
      'nav.health.label': 'คำนวณแคลอรี่และสุขภาพ',
      'nav.health.desc': 'BMI / TDEE / BMR / Body Fat / Pace / Pregnancy',

      'health.toolsLabel': 'เลือกเครื่องมือคำนวณสุขภาพ',
      'health.tool.bmi': 'BMI',
      'health.tool.tdee': 'แคลอรี่ (TDEE)',
      'health.tool.bmr': 'BMR',
      'health.tool.bodyfat': 'ไขมันร่างกาย',
      'health.tool.idealweight': 'น้ำหนักเหมาะสม',
      'health.tool.pace': 'เพซวิ่ง',
      'health.tool.pregnancy': 'อายุครรภ์',
      'health.tool.conception': 'วันปฏิสนธิ',
      'health.tool.duedate': 'กำหนดคลอด',

      'health.title.bmi': 'คำนวณดัชนีมวลกาย (BMI)',
      'health.title.tdee': 'คำนวณแคลอรี่ต่อวัน (TDEE)',
      'health.title.bmr': 'อัตราการเผาผลาญพื้นฐาน (BMR)',
      'health.title.bodyfat': 'คำนวณเปอร์เซ็นต์ไขมันในร่างกาย',
      'health.title.idealweight': 'คำนวณน้ำหนักที่เหมาะสม',
      'health.title.pace': 'คำนวณเพซวิ่งและเวลา (Pace)',
      'health.title.pregnancy': 'คำนวณอายุครรภ์',
      'health.title.conception': 'คำนวณวันปฏิสนธิ',
      'health.title.duedate': 'คำนวณวันกำหนดคลอด',

      'health.unit.metric': 'เมตริก (kg, cm)',
      'health.unit.us': 'สหรัฐฯ (lb, ft/in)',
      'health.unit.kg': 'กก.',
      'health.unit.lb': 'ปอนด์',
      'health.unit.cm': 'ซม.',
      'health.unit.in': 'นิ้ว',
      'health.unit.ft': 'ฟุต',
      'health.unit.kcalDay': 'แคลอรี่/วัน',
      'health.unit.km': 'กม.',
      'health.unit.mi': 'ไมล์',
      'health.unit.kmh': 'กม./ชม.',
      'health.unit.mph': 'ไมล์/ชม.',
      'health.unit.perKm': '/กม.',
      'health.unit.perMi': '/ไมล์',
      'health.unit.days': 'วัน',
      'health.unit.weeks': 'สัปดาห์',
      'health.unit.years': 'ปี',

      'health.btn.calculate': 'คำนวณ',
      'health.btn.reset': 'ค่าเริ่มต้น',
      'health.section.inputs': 'ข้อมูลนำเข้า',
      'health.section.results': 'ผลการคำนวณ',
      'health.field.gender': 'เพศ',
      'health.gender.male': 'ชาย',
      'health.gender.female': 'หญิง',
      'health.field.age': 'อายุ',
      'health.field.weight': 'น้ำหนัก',
      'health.field.height': 'ส่วนสูง',
      'health.field.heightFt': 'ฟุต',
      'health.field.heightIn': 'นิ้ว',
      'health.field.neck': 'รอบคอ',
      'health.field.waist': 'รอบเอว',
      'health.field.hip': 'รอบสะโพก',
      'health.field.formula': 'สูตรคำนวณ',
      'health.field.bodyFatPct': 'ไขมันในร่างกาย (%)',
      'health.field.activity': 'ระดับกิจกรรม',
      'health.formula.mifflin': 'Mifflin-St Jeor',
      'health.formula.harris': 'Revised Harris-Benedict',
      'health.formula.katch': 'Katch-McArdle',

      'health.activity.sedentary': 'นั่งทำงาน ไม่ออกกำลังกาย (×1.2)',
      'health.activity.light': 'ออกกำลังกายเบา 1–3 วัน/สัปดาห์ (×1.375)',
      'health.activity.moderate': 'ออกกำลังกายปานกลาง 4–5 วัน/สัปดาห์ (×1.465)',
      'health.activity.active': 'ออกกำลังกายทุกวัน หรือหนัก 3–4 วัน/สัปดาห์ (×1.55)',
      'health.activity.veryActive': 'ออกกำลังกายหนักมาก 6–7 วัน/สัปดาห์ (×1.725)',
      'health.activity.extraActive': 'ฝึกซ้อมหนักทุกวัน / งานใช้แรงมาก (×1.9)',

      'health.activityShort.sedentary': 'นั่งทำงาน',
      'health.activityShort.light': 'เบา (1–3 วัน/สัปดาห์)',
      'health.activityShort.moderate': 'ปานกลาง (4–5 วัน/สัปดาห์)',
      'health.activityShort.active': 'สม่ำเสมอ (ทุกวัน)',
      'health.activityShort.veryActive': 'หนักมาก (6–7 วัน/สัปดาห์)',
      'health.activityShort.extraActive': 'ฝึกซ้อมหนักมาก',

      'health.bmi.label': 'ดัชนีมวลกาย (BMI)',
      'health.bmi.prime': 'BMI Prime',
      'health.bmi.ponderal': 'ดัชนี Ponderal',
      'health.bmi.healthyRange': 'ช่วงน้ำหนักมาตรฐาน',
      'health.bmi.cat.severeThin': 'ผอมระดับรุนแรง',
      'health.bmi.cat.moderateThin': 'ผอมระดับปานกลาง',
      'health.bmi.cat.mildThin': 'น้ำหนักน้อยกว่าเกณฑ์',
      'health.bmi.cat.normal': 'น้ำหนักปกติ',
      'health.bmi.cat.overweight': 'น้ำหนักเกิน',
      'health.bmi.cat.obese1': 'อ้วนระดับ 1',
      'health.bmi.cat.obese2': 'อ้วนระดับ 2',
      'health.bmi.cat.obese3': 'อ้วนระดับ 3',

      'health.tdee.maintain': 'คงน้ำหนัก (TDEE)',
      'health.tdee.bmrNote': 'พลังงานพื้นฐาน (BMR)',
      'health.tdee.loseGroup': 'เป้าหมายลดน้ำหนัก',
      'health.tdee.gainGroup': 'เป้าหมายเพิ่มน้ำหนัก',
      'health.tdee.mildLoss': 'ลดช้า (−0.25 กก./สัปดาห์)',
      'health.tdee.loss': 'ลดมาตรฐาน (−0.5 กก./สัปดาห์)',
      'health.tdee.extremeLoss': 'ลดเร็ว (−1 กก./สัปดาห์)',
      'health.tdee.mildGain': 'เพิ่มช้า (+0.25 กก./สัปดาห์)',
      'health.tdee.gain': 'เพิ่มมาตรฐาน (+0.5 กก./สัปดาห์)',
      'health.tdee.fastGain': 'เพิ่มเร็ว (+1 กก./สัปดาห์)',
      'health.tdee.belowMin': 'ต่ำกว่าเกณฑ์แนะนำ',

      'health.bmr.tableHeading': 'พลังงานที่ต้องการตามระดับกิจกรรม',
      'health.bmr.colActivity': 'ระดับกิจกรรม',
      'health.bmr.colCalories': 'แคลอรี่/วัน',

      'health.bodyfat.navyLabel': 'เปอร์เซ็นต์ไขมัน (U.S. Navy)',
      'health.bodyfat.bmiMethod': 'ประมาณการจาก BMI',
      'health.bodyfat.fatMass': 'มวลไขมัน',
      'health.bodyfat.leanMass': 'มวลไร้ไขมัน',
      'health.bodyfat.cat.belowEssential': 'ต่ำกว่าไขมันจำเป็น',
      'health.bodyfat.cat.essential': 'ไขมันจำเป็น',
      'health.bodyfat.cat.athletes': 'นักกีฬา',
      'health.bodyfat.cat.fitness': 'ฟิตเนส / สมส่วน',
      'health.bodyfat.cat.average': 'เกณฑ์ปกติ',
      'health.bodyfat.cat.obese': 'เกณฑ์อ้วน',

      'health.ideal.healthyBmi': 'ช่วงน้ำหนักมาตรฐานตาม BMI (18.5–25)',
      'health.ideal.tableHeading': 'เปรียบเทียบ 4 สูตรมาตรฐาน',
      'health.ideal.colFormula': 'สูตรคำนวณ',
      'health.ideal.colWeight': 'น้ำหนักที่เหมาะสม',
      'health.ideal.robinson': 'Robinson (1983)',
      'health.ideal.miller': 'Miller (1983)',
      'health.ideal.devine': 'Devine (1974)',
      'health.ideal.hamwi': 'Hamwi (1964)',

      'health.pace.solveFor': 'ต้องการคำนวณ',
      'health.pace.mode.pace': 'เพซ (Pace)',
      'health.pace.mode.time': 'เวลา (Time)',
      'health.pace.mode.distance': 'ระยะทาง (Distance)',
      'health.pace.distance': 'ระยะทาง',
      'health.pace.time': 'เวลา (ชม. : นาที : วินาที)',
      'health.pace.paceInput': 'เพซ (นาที : วินาที)',
      'health.pace.presets': 'ระยะแข่งขันยอดนิยม',
      'health.pace.preset.5k': '5K',
      'health.pace.preset.10k': '10K',
      'health.pace.preset.half': 'ฮาล์ฟ 21.1K',
      'health.pace.preset.full': 'มาราธอน 42.2K',
      'health.pace.hours': 'ชม.',
      'health.pace.minutes': 'นาที',
      'health.pace.seconds': 'วินาที',
      'health.pace.resultPaceKm': 'เพซต่อ กม.',
      'health.pace.resultPaceMi': 'เพซต่อ ไมล์',
      'health.pace.resultSpeed': 'ความเร็วเฉลี่ย',
      'health.pace.resultTime': 'เวลารวม',
      'health.pace.resultDistance': 'ระยะทางรวม',
      'health.pace.splitsHeading': 'เวลาคาดการณ์ตามระยะแข่ง',

      'health.preg.basis': 'คำนวณจาก',
      'health.preg.basis.lmp': 'วันแรกของประจำเดือนครั้งสุดท้าย (LMP)',
      'health.preg.basis.duedate': 'วันกำหนดคลอด (Due Date)',
      'health.preg.basis.conception': 'วันปฏิสนธิ',
      'health.preg.basis.ultrasound': 'ผลอัลตราซาวด์',
      'health.preg.basis.ivf': 'วันย้ายตัวอ่อน (IVF)',
      'health.preg.date': 'วันที่อ้างอิง',
      'health.preg.cycleLength': 'ความยาวรอบเดือน (วัน)',
      'health.preg.usWeeks': 'อายุครรภ์จากอัลตราซาวด์ (สัปดาห์)',
      'health.preg.usDays': 'วันเพิ่มเติม (0–6)',
      'health.preg.ivfDay': 'อายุตัวอ่อนที่ย้าย',
      'health.preg.ivfDay3': 'ตัวอ่อนวันที่ 3 (Day 3)',
      'health.preg.ivfDay5': 'ตัวอ่อนวันที่ 5 (Day 5)',
      'health.preg.currentAge': 'อายุครรภ์ปัจจุบัน',
      'health.preg.trimester': 'ไตรมาส',
      'health.preg.trimester1': 'ไตรมาสที่ 1',
      'health.preg.trimester2': 'ไตรมาสที่ 2',
      'health.preg.trimester3': 'ไตรมาสที่ 3',
      'health.preg.progress': 'ความคืบหน้าการตั้งครรภ์',
      'health.preg.daysRemaining': 'เหลืออีก',
      'health.preg.pastDue': 'เลยกำหนดคลอด',
      'health.preg.dueDate': 'วันกำหนดคลอด',
      'health.preg.conceptionDate': 'วันปฏิสนธิโดยประมาณ',
      'health.preg.lmpDate': 'วันแรกของประจำเดือนครั้งสุดท้าย',
      'health.preg.mostProbable': 'ช่วงปฏิสนธิที่เป็นไปได้มากที่สุด',
      'health.preg.possible': 'ช่วงปฏิสนธิที่เป็นไปได้',
      'health.preg.t1End': 'สิ้นสุดไตรมาสที่ 1 (สัปดาห์ที่ 13)',
      'health.preg.t2End': 'สิ้นสุดไตรมาสที่ 2 (สัปดาห์ที่ 27)',
      'health.preg.milestones': 'กรอบเวลาสำคัญ',

      'health.error.invalidInput': 'กรุณากรอกค่าตัวเลขที่มากกว่า 0 ให้ครบถ้วน',
      'health.error.invalidBodyFat': 'เปอร์เซ็นต์ไขมันต้องอยู่ระหว่าง 1% ถึง 70%',
      'health.error.invalidMeasurements': 'สัดส่วนรอบเอว/คอ/สะโพกไม่สอดคล้องกัน กรุณาตรวจสอบค่าที่กรอก',
      'health.error.invalidDate': 'กรุณาเลือกวันที่ที่ถูกต้อง',
      'health.error.invalidCycle': 'ความยาวรอบเดือนต้องอยู่ระหว่าง 20 ถึง 45 วัน',

      'theme.groupLabel': 'เลือกธีมสี',
      'theme.dark': 'ดำ',
      'theme.light': 'ขาว',
      'theme.latte': 'ลาเต้',
      'theme.aria.dark': 'เปลี่ยนเป็นธีมสีดำ',
      'theme.aria.light': 'เปลี่ยนเป็นธีมสีขาว',
      'theme.aria.latte': 'เปลี่ยนเป็นธีมลาเต้',

      'lang.code': 'TH',
      'lang.toggleTitle': 'สลับภาษา (ไทย / English)',
      'lang.th': 'ไทย',
      'lang.en': 'English',

      'graph.modesLabel': 'เลือกโหมดเครื่องมือกราฟ',
      'graph.mode.2d': '2D กราฟ',
      'graph.mode.3d': '3D กราฟ',
      'graph.mode.geometry': 'เรขาคณิต',
      'graph.mode.scientific': 'วิทยาศาสตร์',
      'graph.reset': 'ล้างกราฟ',
      'graph.resetTitle': 'ล้างข้อมูลในโหมดนี้',
      'graph.loading': 'กำลังโหลดเครื่องมือกราฟ...',
      'graph.error': 'ไม่สามารถโหลด Desmos ได้',
      'graph.errorHint': 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
      'graph.retry': 'ลองใหม่',

      'calc.historyTitle': 'ประวัติการคำนวณ (History)',
      'calc.backlightTitle': 'สลับแสงหน้าจอ LCD',
      'calc.guideTitle': 'คู่มือการใช้งาน',
      'calc.replayUp': 'ย้อนดูประวัติขึ้น',
      'calc.replayDown': 'ดูประวัติลง',
      'calc.replayLeft': 'เลื่อนเคอร์เซอร์ซ้าย',
      'calc.replayRight': 'เลื่อนเคอร์เซอร์ขวา',

      'history.title': 'ประวัติการคำนวณ',
      'history.clearAll': 'ล้างทั้งหมด',
      'history.empty': 'ยังไม่มีประวัติการคำนวณ',
      'drawer.close': 'ปิด',

      'guide.title': 'คู่มือ CalculateAnything',
      'guide.modes.heading': 'โหมดการทำงาน (MODE)',
      'guide.modes.comp': 'คำนวณวิทยาศาสตร์ทั่วไป, เศษส่วน (S⇔D), สัญกรณ์วิศวกรรม (ENG)',
      'guide.modes.cmplx': 'จำนวนเชิงซ้อนและเฟสเซอร์ไฟฟ้า เช่น 3+4i, 10∠30 กด S⇔D หรือ CMPLX เพื่อสลับ Polar ⇔ Rect',
      'guide.modes.base': 'เลขฐาน DEC / HEX / BIN / OCT พร้อม AND / OR / XOR (ใช้ปุ่ม A–F ในแถวบน)',
      'guide.elec.heading': 'ฟังก์ชันวิศวกรรมไฟฟ้า',
      'guide.elec.parallelTitle': 'ความต้านทานขนาน (∥)',
      'guide.elec.parallelDesc': 'กด SHIFT + hyp เช่น 100∥100 = 50',
      'guide.elec.engTitle': 'สัญกรณ์วิศวกรรม (ENG)',
      'guide.elec.engDesc': 'กด ENG หรือ SHIFT+ENG เลื่อนหน่วย p, n, µ, m, k, M, G, T',
      'guide.elec.constTitle': 'ค่าคงที่ (CONST)',
      'guide.elec.constDesc': 'กด CONST หรือ SHIFT+7 เช่น c, ε₀, μ₀, e, h, k_B',
      'guide.elec.convTitle': 'แปลงหน่วย (CONV)',
      'guide.elec.convDesc': 'กด SHIFT+8 เช่น dB↔ratio, °C↔°F, W↔dBm, rad↔deg',
      'guide.elec.toolsTitle': 'เครื่องมือไฟฟ้า (ELEC)',
      'guide.elec.toolsDesc': 'กด SHIFT+1 ช่วยคำนวณค่าอิมพีแดนซ์ X_L, X_C, f₀, dB',
      'guide.keys.heading': 'การใช้งานปุ่มและคีย์บอร์ด',
      'guide.keys.shiftDesc': 'เรียกฟังก์ชันสีทองด้านบนปุ่ม /',
      'guide.keys.alphaDesc': 'เรียกตัวแปร A–F, X, Y, M, i, e',
      'guide.keys.memory': 'STO (SHIFT+RCL) + ตัวแปร เพื่อบันทึกค่า, RCL + ตัวแปร เพื่อเรียกค่า',
      'guide.keys.replay': 'REPLAY ◀ ▶ เลื่อนเคอร์เซอร์แก้ไขสมการ, ▲ ▼ ย้อนดูประวัติ',
      'guide.keys.keyboard': 'คีย์บอร์ดคอมพิวเตอร์: พิมพ์ตัวเลข, + - * / ^ ( ), Enter (=), Backspace (DEL), Esc (AC)',

      'menu.mode.title': 'MODE (โหมดการคำนวณ)',
      'menu.mode.hint': 'กด 1-4 / AC ออก',
      'menu.mode.comp': '1: COMP (ทั่วไป)',
      'menu.mode.cmplx': '2: CMPLX (เชิงซ้อน)',
      'menu.mode.base': '3: BASE-N (เลขฐาน)',
      'menu.mode.elec': '4: ELEC (สูตรไฟฟ้า)',

      'menu.setup.title': 'SETUP (ตั้งค่า)',
      'menu.setup.hint': 'กด 1-8 / AC ออก',
      'menu.setup.fracSuffix': 'เศษส่วน',
      'menu.setup.soundPrefix': 'เสียงปุ่ม',

      'menu.digits.hint': 'เลือก 0-9',
      'menu.digits.unit': 'ตำแหน่ง',

      'menu.const.title': 'CONST (ค่าคงที่ฟิสิกส์/ไฟฟ้า)',
      'menu.const.hint': 'แตะหรือกดเลข',

      'menu.conv.title': 'CONV (แปลงหน่วยจากผลลัพธ์)',
      'menu.conv.hint': 'แปลง Ans ปัจจุบัน',

      'menu.cmplx.title': 'CMPLX (จำนวนเชิงซ้อน/เฟสเซอร์)',
      'menu.cmplx.hint': 'กด 1-6',
      'menu.cmplx.arg': '1: arg( มุมเฟส',
      'menu.cmplx.conjg': '2: Conjg( สังยุค',
      'menu.cmplx.polar': '3: ▸r∠θ (Polar)',
      'menu.cmplx.rect': '4: ▸a+bi (Rect)',
      'menu.cmplx.rep': '5: ReP( ส่วนจริง',
      'menu.cmplx.imp': '6: ImP( ส่วนจินตภาพ',

      'menu.base.title': 'BASE-N (ลอจิกและเลขฐาน)',
      'menu.base.hint': 'กด 1-6',
      'menu.base.toggle': '6: สลับ DEC/HEX',

      'menu.elec.title': 'ELEC (ฟังก์ชันวิศวกรรมไฟฟ้า)',
      'menu.elec.hint': 'กด 1-6',
      'menu.elec.parallel': '1: R₁∥R₂ (ขนาน)',

      'menu.clr.title': 'CLR (ล้างหน่วยความจำ)',
      'menu.clr.hint': 'กด 1-3',
      'menu.clr.setup': '1: Setup (ตั้งค่า)',
      'menu.clr.memory': '2: Memory (ตัวแปร)',
      'menu.clr.all': '3: All (รีเซ็ตทั้งหมด)'
    }),

    en: Object.freeze({
      'doc.title': 'CalculateAnything — Scientific Calculator & Graphing',

      'nav.openMenu': 'Open navigation menu',
      'nav.closeMenu': 'Close navigation menu',
      'nav.dialogLabel': 'Navigation and settings menu',
      'nav.pagesLabel': 'Tool pages',
      'nav.subtitle': 'Switch pages, themes & language',
      'nav.section.pages': 'Workspace',
      'nav.section.theme': 'Theme',
      'nav.section.language': 'Language',
      'nav.calc.short': 'Calculator',
      'nav.calc.label': 'Scientific Calculator',
      'nav.calc.desc': 'COMP / CMPLX / BASE-N / ELEC',
      'nav.graph.short': 'Graphing',
      'nav.graph.label': 'Graphing Studio (Desmos)',
      'nav.graph.desc': '2D / 3D / Geometry / Scientific',
      'nav.health.short': 'Health',
      'nav.health.label': 'Fitness & Health',
      'nav.health.desc': 'BMI / TDEE / BMR / Body Fat / Pace / Pregnancy',

      'health.toolsLabel': 'Select fitness and health calculator',
      'health.tool.bmi': 'BMI',
      'health.tool.tdee': 'Calorie',
      'health.tool.bmr': 'BMR',
      'health.tool.bodyfat': 'Body Fat',
      'health.tool.idealweight': 'Ideal Weight',
      'health.tool.pace': 'Pace',
      'health.tool.pregnancy': 'Pregnancy',
      'health.tool.conception': 'Conception',
      'health.tool.duedate': 'Due Date',

      'health.title.bmi': 'BMI Calculator',
      'health.title.tdee': 'Calorie & TDEE Calculator',
      'health.title.bmr': 'BMR Calculator',
      'health.title.bodyfat': 'Body Fat Calculator',
      'health.title.idealweight': 'Ideal Weight Calculator',
      'health.title.pace': 'Pace Calculator',
      'health.title.pregnancy': 'Pregnancy Calculator',
      'health.title.conception': 'Conception Calculator',
      'health.title.duedate': 'Due Date Calculator',

      'health.unit.metric': 'Metric (kg, cm)',
      'health.unit.us': 'US (lb, ft/in)',
      'health.unit.kg': 'kg',
      'health.unit.lb': 'lb',
      'health.unit.cm': 'cm',
      'health.unit.in': 'in',
      'health.unit.ft': 'ft',
      'health.unit.kcalDay': 'kcal/day',
      'health.unit.km': 'km',
      'health.unit.mi': 'mi',
      'health.unit.kmh': 'km/h',
      'health.unit.mph': 'mph',
      'health.unit.perKm': '/km',
      'health.unit.perMi': '/mi',
      'health.unit.days': 'days',
      'health.unit.weeks': 'weeks',
      'health.unit.years': 'yrs',

      'health.btn.calculate': 'Calculate',
      'health.btn.reset': 'Reset',
      'health.section.inputs': 'Inputs',
      'health.section.results': 'Results',
      'health.field.gender': 'Gender',
      'health.gender.male': 'Male',
      'health.gender.female': 'Female',
      'health.field.age': 'Age',
      'health.field.weight': 'Weight',
      'health.field.height': 'Height',
      'health.field.heightFt': 'Feet',
      'health.field.heightIn': 'Inches',
      'health.field.neck': 'Neck',
      'health.field.waist': 'Waist',
      'health.field.hip': 'Hip',
      'health.field.formula': 'Formula',
      'health.field.bodyFatPct': 'Body Fat (%)',
      'health.field.activity': 'Activity Level',
      'health.formula.mifflin': 'Mifflin-St Jeor',
      'health.formula.harris': 'Revised Harris-Benedict',
      'health.formula.katch': 'Katch-McArdle',

      'health.activity.sedentary': 'Sedentary: little or no exercise (×1.2)',
      'health.activity.light': 'Light: exercise 1–3 times/week (×1.375)',
      'health.activity.moderate': 'Moderate: exercise 4–5 times/week (×1.465)',
      'health.activity.active': 'Active: daily or intense 3–4 times/week (×1.55)',
      'health.activity.veryActive': 'Very Active: intense 6–7 times/week (×1.725)',
      'health.activity.extraActive': 'Extra Active: very intense daily / physical job (×1.9)',

      'health.activityShort.sedentary': 'Sedentary',
      'health.activityShort.light': 'Light (1–3 days/wk)',
      'health.activityShort.moderate': 'Moderate (4–5 days/wk)',
      'health.activityShort.active': 'Active (daily)',
      'health.activityShort.veryActive': 'Very Active (6–7 days/wk)',
      'health.activityShort.extraActive': 'Extra Active',

      'health.bmi.label': 'Body Mass Index (BMI)',
      'health.bmi.prime': 'BMI Prime',
      'health.bmi.ponderal': 'Ponderal Index',
      'health.bmi.healthyRange': 'Healthy Weight Range',
      'health.bmi.cat.severeThin': 'Severe Thinness',
      'health.bmi.cat.moderateThin': 'Moderate Thinness',
      'health.bmi.cat.mildThin': 'Mild Thinness',
      'health.bmi.cat.normal': 'Normal',
      'health.bmi.cat.overweight': 'Overweight',
      'health.bmi.cat.obese1': 'Obese Class I',
      'health.bmi.cat.obese2': 'Obese Class II',
      'health.bmi.cat.obese3': 'Obese Class III',

      'health.tdee.maintain': 'Maintain Weight (TDEE)',
      'health.tdee.bmrNote': 'Basal Metabolic Rate (BMR)',
      'health.tdee.loseGroup': 'Weight Loss Targets',
      'health.tdee.gainGroup': 'Weight Gain Targets',
      'health.tdee.mildLoss': 'Mild Loss (−0.25 kg/wk)',
      'health.tdee.loss': 'Weight Loss (−0.5 kg/wk)',
      'health.tdee.extremeLoss': 'Extreme Loss (−1 kg/wk)',
      'health.tdee.mildGain': 'Mild Gain (+0.25 kg/wk)',
      'health.tdee.gain': 'Weight Gain (+0.5 kg/wk)',
      'health.tdee.fastGain': 'Fast Gain (+1 kg/wk)',
      'health.tdee.belowMin': 'Below recommended min',

      'health.bmr.tableHeading': 'Daily Calorie Needs by Activity',
      'health.bmr.colActivity': 'Activity Level',
      'health.bmr.colCalories': 'Calories / Day',

      'health.bodyfat.navyLabel': 'Body Fat (U.S. Navy)',
      'health.bodyfat.bmiMethod': 'BMI Method Estimate',
      'health.bodyfat.fatMass': 'Body Fat Mass',
      'health.bodyfat.leanMass': 'Lean Body Mass',
      'health.bodyfat.cat.belowEssential': 'Below Essential Fat',
      'health.bodyfat.cat.essential': 'Essential Fat',
      'health.bodyfat.cat.athletes': 'Athletes',
      'health.bodyfat.cat.fitness': 'Fitness',
      'health.bodyfat.cat.average': 'Average',
      'health.bodyfat.cat.obese': 'Obese',

      'health.ideal.healthyBmi': 'Healthy BMI Range (18.5–25)',
      'health.ideal.tableHeading': '4 Clinical Formula Comparison',
      'health.ideal.colFormula': 'Formula',
      'health.ideal.colWeight': 'Ideal Weight',
      'health.ideal.robinson': 'Robinson (1983)',
      'health.ideal.miller': 'Miller (1983)',
      'health.ideal.devine': 'Devine (1974)',
      'health.ideal.hamwi': 'Hamwi (1964)',

      'health.pace.solveFor': 'Solve For',
      'health.pace.mode.pace': 'Pace',
      'health.pace.mode.time': 'Time',
      'health.pace.mode.distance': 'Distance',
      'health.pace.distance': 'Distance',
      'health.pace.time': 'Time (hh : mm : ss)',
      'health.pace.paceInput': 'Pace (mm : ss)',
      'health.pace.presets': 'Race Presets',
      'health.pace.preset.5k': '5K',
      'health.pace.preset.10k': '10K',
      'health.pace.preset.half': 'Half 21.1K',
      'health.pace.preset.full': 'Marathon 42.2K',
      'health.pace.hours': 'hr',
      'health.pace.minutes': 'min',
      'health.pace.seconds': 'sec',
      'health.pace.resultPaceKm': 'Pace per km',
      'health.pace.resultPaceMi': 'Pace per mile',
      'health.pace.resultSpeed': 'Average Speed',
      'health.pace.resultTime': 'Total Time',
      'health.pace.resultDistance': 'Total Distance',
      'health.pace.splitsHeading': 'Projected Race Splits',

      'health.preg.basis': 'Calculate Based On',
      'health.preg.basis.lmp': 'Last Period (LMP)',
      'health.preg.basis.duedate': 'Due Date',
      'health.preg.basis.conception': 'Conception Date',
      'health.preg.basis.ultrasound': 'Ultrasound',
      'health.preg.basis.ivf': 'IVF Transfer Date',
      'health.preg.date': 'Reference Date',
      'health.preg.cycleLength': 'Cycle Length (days)',
      'health.preg.usWeeks': 'Ultrasound Age (weeks)',
      'health.preg.usDays': 'Extra Days (0–6)',
      'health.preg.ivfDay': 'Embryo Transfer Day',
      'health.preg.ivfDay3': 'Day 3 Embryo',
      'health.preg.ivfDay5': 'Day 5 Embryo',
      'health.preg.currentAge': 'Current Gestational Age',
      'health.preg.trimester': 'Trimester',
      'health.preg.trimester1': '1st Trimester',
      'health.preg.trimester2': '2nd Trimester',
      'health.preg.trimester3': '3rd Trimester',
      'health.preg.progress': 'Pregnancy Progress',
      'health.preg.daysRemaining': 'Remaining',
      'health.preg.pastDue': 'Past due date by',
      'health.preg.dueDate': 'Estimated Due Date',
      'health.preg.conceptionDate': 'Estimated Conception Date',
      'health.preg.lmpDate': 'Last Menstrual Period',
      'health.preg.mostProbable': 'Most Probable Conception Window',
      'health.preg.possible': 'Possible Conception Window',
      'health.preg.t1End': 'End of 1st Trimester (Week 13)',
      'health.preg.t2End': 'End of 2nd Trimester (Week 27)',
      'health.preg.milestones': 'Key Milestones',

      'health.error.invalidInput': 'Please enter valid positive numbers.',
      'health.error.invalidBodyFat': 'Body fat percentage must be between 1% and 70%.',
      'health.error.invalidMeasurements': 'Measurements are out of valid range (check waist, neck, and hip values).',
      'health.error.invalidDate': 'Please select a valid date.',
      'health.error.invalidCycle': 'Cycle length must be between 20 and 45 days.',

      'theme.groupLabel': 'Select color theme',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'theme.latte': 'Latte',
      'theme.aria.dark': 'Switch to Dark theme',
      'theme.aria.light': 'Switch to Light theme',
      'theme.aria.latte': 'Switch to Latte theme',

      'lang.code': 'EN',
      'lang.toggleTitle': 'Switch language (Thai / English)',
      'lang.th': 'ไทย',
      'lang.en': 'English',

      'graph.modesLabel': 'Select graphing studio mode',
      'graph.mode.2d': '2D Graph',
      'graph.mode.3d': '3D Graph',
      'graph.mode.geometry': 'Geometry',
      'graph.mode.scientific': 'Scientific',
      'graph.reset': 'Reset',
      'graph.resetTitle': 'Reset current graphing mode',
      'graph.loading': 'Loading graphing studio...',
      'graph.error': 'Unable to load Desmos',
      'graph.errorHint': 'Check your internet connection and try again',
      'graph.retry': 'Retry',

      'calc.historyTitle': 'Calculation History',
      'calc.backlightTitle': 'Toggle LCD Backlight',
      'calc.guideTitle': 'Quick Guide',
      'calc.replayUp': 'Previous history entry',
      'calc.replayDown': 'Next history entry',
      'calc.replayLeft': 'Move cursor left',
      'calc.replayRight': 'Move cursor right',

      'history.title': 'History',
      'history.clearAll': 'Clear all',
      'history.empty': 'No calculation history yet',
      'drawer.close': 'Close',

      'guide.title': 'CalculateAnything Guide',
      'guide.modes.heading': 'Calculation Modes (MODE)',
      'guide.modes.comp': 'General scientific math, exact fractions (S⇔D), engineering prefixes (ENG)',
      'guide.modes.cmplx': 'Complex numbers & electrical phasors like 3+4i, 10∠30. Press S⇔D or CMPLX to toggle Polar ⇔ Rect',
      'guide.modes.base': 'Base-N math (DEC / HEX / BIN / OCT) with AND / OR / XOR (use A–F on the upper row)',
      'guide.elec.heading': 'Electrical Engineering Tools',
      'guide.elec.parallelTitle': 'Parallel Impedance (∥)',
      'guide.elec.parallelDesc': 'Press SHIFT + hyp, e.g. 100∥100 = 50',
      'guide.elec.engTitle': 'Engineering Notation (ENG)',
      'guide.elec.engDesc': 'Press ENG or SHIFT+ENG to step SI prefixes p, n, µ, m, k, M, G, T',
      'guide.elec.constTitle': 'Constants (CONST)',
      'guide.elec.constDesc': 'Press CONST or SHIFT+7 for c, ε₀, μ₀, e, h, k_B',
      'guide.elec.convTitle': 'Unit Conversions (CONV)',
      'guide.elec.convDesc': 'Press SHIFT+8 for dB↔ratio, °C↔°F, W↔dBm, rad↔deg',
      'guide.elec.toolsTitle': 'Electrical Formulas (ELEC)',
      'guide.elec.toolsDesc': 'Press SHIFT+1 for X_L, X_C, f₀, and dB helpers',
      'guide.keys.heading': 'Keys & Keyboard Shortcuts',
      'guide.keys.shiftDesc': 'accesses gold upper labels /',
      'guide.keys.alphaDesc': 'accesses variables A–F, X, Y, M, i, e',
      'guide.keys.memory': 'STO (SHIFT+RCL) + variable to store, RCL + variable to recall',
      'guide.keys.replay': 'REPLAY ◀ ▶ moves cursor in expression, ▲ ▼ browses history',
      'guide.keys.keyboard': 'Keyboard: type digits, + - * / ^ ( ), Enter (=), Backspace (DEL), Esc (AC)',

      'menu.mode.title': 'MODE (Calculation Mode)',
      'menu.mode.hint': 'Press 1-4 / AC exit',
      'menu.mode.comp': '1: COMP (General)',
      'menu.mode.cmplx': '2: CMPLX (Complex)',
      'menu.mode.base': '3: BASE-N (Radix)',
      'menu.mode.elec': '4: ELEC (Electrical)',

      'menu.setup.title': 'SETUP (Settings)',
      'menu.setup.hint': 'Press 1-8 / AC exit',
      'menu.setup.fracSuffix': 'Fraction',
      'menu.setup.soundPrefix': 'Key Sound',

      'menu.digits.hint': 'Choose 0-9',
      'menu.digits.unit': 'digits',

      'menu.const.title': 'CONST (Physics / EE)',
      'menu.const.hint': 'Tap or press digit',

      'menu.conv.title': 'CONV (Convert Ans)',
      'menu.conv.hint': 'Converts current Ans',

      'menu.cmplx.title': 'CMPLX (Complex / Phasor)',
      'menu.cmplx.hint': 'Press 1-6',
      'menu.cmplx.arg': '1: arg( Phase angle',
      'menu.cmplx.conjg': '2: Conjg( Conjugate',
      'menu.cmplx.polar': '3: ▸r∠θ (Polar)',
      'menu.cmplx.rect': '4: ▸a+bi (Rect)',
      'menu.cmplx.rep': '5: ReP( Real part',
      'menu.cmplx.imp': '6: ImP( Imag part',

      'menu.base.title': 'BASE-N (Logic & Radix)',
      'menu.base.hint': 'Press 1-6',
      'menu.base.toggle': '6: Toggle DEC/HEX',

      'menu.elec.title': 'ELEC (Electrical Tools)',
      'menu.elec.hint': 'Press 1-6',
      'menu.elec.parallel': '1: R₁∥R₂ (Parallel)',

      'menu.clr.title': 'CLR (Clear Memory)',
      'menu.clr.hint': 'Press 1-3',
      'menu.clr.setup': '1: Setup (Settings)',
      'menu.clr.memory': '2: Memory (Vars)',
      'menu.clr.all': '3: All (Full Reset)'
    })
  });

  const state = {
    theme: THEMES.dark,
    lang: LANGS.th
  };

  function isValidTheme(id) {
    return Object.prototype.hasOwnProperty.call(THEMES, id);
  }

  function isValidLang(id) {
    return Object.prototype.hasOwnProperty.call(LANGS, id);
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        lang: state.lang
      }));
    } catch (_) {
      // Ignore storage quota / private mode failures
    }
  }

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && isValidTheme(parsed.theme)) {
        state.theme = parsed.theme;
      }
      if (parsed && isValidLang(parsed.lang)) {
        state.lang = parsed.lang;
      }
    } catch (_) {
      // Ignore malformed persisted data
    }
  }

  function t(key, fallback) {
    const dict = I18N[state.lang] || I18N.th;
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    if (Object.prototype.hasOwnProperty.call(I18N.en, key)) {
      return I18N.en[key];
    }
    return fallback !== undefined ? fallback : key;
  }

  function syncThemeUI() {
    document.documentElement.dataset.theme = state.theme;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[state.theme] || THEME_META_COLORS.dark);
    }

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      const active = btn.dataset.themeChoice === state.theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function syncLangUI() {
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.lang = state.lang;
    document.title = t('doc.title', document.title);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n, el.textContent);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle, el.getAttribute('title') || ''));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria, el.getAttribute('aria-label') || ''));
    });

    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      const active = btn.dataset.langChoice === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const langBtn = document.getElementById('btn-lang');
    if (langBtn) {
      const codeEl = langBtn.querySelector('.lang-code');
      if (codeEl) {
        codeEl.textContent = t('lang.code', state.lang.toUpperCase());
      } else {
        langBtn.textContent = t('lang.code', state.lang.toUpperCase());
      }
      langBtn.setAttribute('title', t('lang.toggleTitle'));
      langBtn.setAttribute('aria-label', t('lang.toggleTitle'));
    }
  }

  function setTheme(themeId) {
    if (!isValidTheme(themeId)) return false;
    const changed = state.theme !== themeId;
    state.theme = themeId;
    syncThemeUI();
    persist();
    if (changed) {
      window.dispatchEvent(new CustomEvent('app:themechange', { detail: { theme: themeId } }));
    }
    return true;
  }

  function setLang(langId) {
    if (!isValidLang(langId)) return false;
    const changed = state.lang !== langId;
    state.lang = langId;
    syncLangUI();
    persist();
    if (changed) {
      window.dispatchEvent(new CustomEvent('app:langchange', { detail: { lang: langId } }));
    }
    return true;
  }

  function toggleLang() {
    return setLang(state.lang === LANGS.th ? LANGS.en : LANGS.th);
  }

  function bindEvents() {
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTheme(btn.dataset.themeChoice);
      });
    });

    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.langChoice);
      });
    });

    const langBtn = document.getElementById('btn-lang');
    if (langBtn) {
      langBtn.addEventListener('click', toggleLang);
    }
  }

  window.AppPrefs = Object.freeze({
    THEMES,
    LANGS,
    getTheme: () => state.theme,
    setTheme,
    getLang: () => state.lang,
    setLang,
    toggleLang,
    t
  });

  loadPersisted();
  syncThemeUI();
  syncLangUI();
  bindEvents();
})();

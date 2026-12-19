/* ==========================================================================
   CalculateAnything Health & Fitness Engine (Pure Math & UTC Date Functions)
   Zero DOM dependencies — safe for browser and Node testing
   ========================================================================== */

(function (root) {
  'use strict';

  const KG_PER_LB = 0.45359237;
  const CM_PER_INCH = 2.54;
  const KM_PER_MILE = 1.609344;
  const MS_PER_DAY = 86400000;
  const GESTATION_DAYS = 280;
  const CONCEPTION_TO_DUE_DAYS = 266;

  const ACTIVITY_LEVELS = Object.freeze([
    Object.freeze({ key: 'sedentary',   factor: 1.2 }),
    Object.freeze({ key: 'light',       factor: 1.375 }),
    Object.freeze({ key: 'moderate',    factor: 1.465 }),
    Object.freeze({ key: 'active',      factor: 1.55 }),
    Object.freeze({ key: 'veryActive',  factor: 1.725 }),
    Object.freeze({ key: 'extraActive', factor: 1.9 })
  ]);

  const BMI_THRESHOLDS = Object.freeze([
    Object.freeze({ max: 16,       key: 'severeThin' }),
    Object.freeze({ max: 17,       key: 'moderateThin' }),
    Object.freeze({ max: 18.5,     key: 'mildThin' }),
    Object.freeze({ max: 25,       key: 'normal' }),
    Object.freeze({ max: 30,       key: 'overweight' }),
    Object.freeze({ max: 35,       key: 'obese1' }),
    Object.freeze({ max: 40,       key: 'obese2' }),
    Object.freeze({ max: Infinity, key: 'obese3' })
  ]);

  const ACE_THRESHOLDS = Object.freeze({
    male: Object.freeze([
      Object.freeze({ max: 2,        key: 'belowEssential' }),
      Object.freeze({ max: 6,        key: 'essential' }),
      Object.freeze({ max: 14,       key: 'athletes' }),
      Object.freeze({ max: 18,       key: 'fitness' }),
      Object.freeze({ max: 25,       key: 'average' }),
      Object.freeze({ max: Infinity, key: 'obese' })
    ]),
    female: Object.freeze([
      Object.freeze({ max: 10,       key: 'belowEssential' }),
      Object.freeze({ max: 14,       key: 'essential' }),
      Object.freeze({ max: 21,       key: 'athletes' }),
      Object.freeze({ max: 25,       key: 'fitness' }),
      Object.freeze({ max: 32,       key: 'average' }),
      Object.freeze({ max: Infinity, key: 'obese' })
    ])
  });

  const RACE_DISTANCES = Object.freeze([
    Object.freeze({ key: '5k',   label: '5K',            distanceKm: 5 }),
    Object.freeze({ key: '10k',  label: '10K',           distanceKm: 10 }),
    Object.freeze({ key: 'half', label: 'Half Marathon', distanceKm: 21.0975 }),
    Object.freeze({ key: 'full', label: 'Marathon',      distanceKm: 42.195 })
  ]);

  function isPositive(n) {
    return typeof n === 'number' && Number.isFinite(n) && n > 0;
  }

  function isFiniteNum(n) {
    return typeof n === 'number' && Number.isFinite(n);
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function lbToKg(lb) {
    return lb * KG_PER_LB;
  }

  function kgToLb(kg) {
    return kg / KG_PER_LB;
  }

  function ftInToCm(ft, inches = 0) {
    return (ft * 12 + inches) * CM_PER_INCH;
  }

  function cmToInches(cm) {
    return cm / CM_PER_INCH;
  }

  function cmToFtIn(cm) {
    const totalInches = cmToInches(cm);
    let ft = Math.floor(totalInches / 12);
    let inches = Math.round((totalInches - ft * 12) * 10) / 10;
    if (inches >= 12) {
      ft += 1;
      inches = 0;
    }
    return { ft, inches };
  }

  function parseUtcDate(yyyyMmDd) {
    if (typeof yyyyMmDd !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yyyyMmDd.trim());
    if (!m) return null;
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const d = new Date(Date.UTC(year, month - 1, day));
    if (
      d.getUTCFullYear() !== year ||
      d.getUTCMonth() !== month - 1 ||
      d.getUTCDate() !== day
    ) {
      return null;
    }
    return d;
  }

  function addUtcDays(date, days) {
    return new Date(date.getTime() + Math.trunc(days) * MS_PER_DAY);
  }

  function formatUtcDate(date) {
    const y = date.getUTCFullYear();
    const m = pad2(date.getUTCMonth() + 1);
    const d = pad2(date.getUTCDate());
    return `${y}-${m}-${d}`;
  }

  function diffUtcDays(a, b) {
    return Math.round((a.getTime() - b.getTime()) / MS_PER_DAY);
  }

  function daysInUtcMonth(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  function addUtcMonthsClamped(date, monthsToAdd) {
    const totalMonths = date.getUTCFullYear() * 12 + date.getUTCMonth() + monthsToAdd;
    const year = Math.floor(totalMonths / 12);
    const monthIndex = ((totalMonths % 12) + 12) % 12;
    const day = Math.min(date.getUTCDate(), daysInUtcMonth(year, monthIndex));
    return new Date(Date.UTC(year, monthIndex, day));
  }

  function todayUtcDate() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  function formatDuration(sec) {
    if (!isFiniteNum(sec) || sec < 0) return '0:00';
    const total = Math.round(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return `${h}:${pad2(m)}:${pad2(s)}`;
    }
    return `${m}:${pad2(s)}`;
  }

  function lookupThreshold(table, value) {
    for (let i = 0; i < table.length; i += 1) {
      if (value < table[i].max) return table[i].key;
    }
    return table[table.length - 1].key;
  }

  function calcBMI({ weightKg, heightCm } = {}) {
    if (!isPositive(weightKg) || !isPositive(heightCm)) {
      return { error: 'invalidInput' };
    }
    const heightM = heightCm / 100;
    const heightSq = heightM * heightM;
    const bmi = weightKg / heightSq;
    const bmiPrime = bmi / 25;
    const ponderalIndex = weightKg / (heightSq * heightM);
    const healthyMinKg = 18.5 * heightSq;
    const healthyMaxKg = 25 * heightSq;
    const categoryKey = lookupThreshold(BMI_THRESHOLDS, bmi);

    return {
      bmi,
      bmiPrime,
      ponderalIndex,
      healthyMinKg,
      healthyMaxKg,
      categoryKey
    };
  }

  function calcBMR({ gender = 'male', age, weightKg, heightCm, formula = 'mifflin', bodyFatPct } = {}) {
    if (!isPositive(age) || !isPositive(weightKg) || !isPositive(heightCm)) {
      return { error: 'invalidInput' };
    }
    const isMale = gender !== 'female';
    let bmr;

    if (formula === 'harris') {
      bmr = isMale
        ? 13.397 * weightKg + 4.799 * heightCm - 5.677 * age + 88.362
        : 9.247 * weightKg + 3.098 * heightCm - 4.330 * age + 447.593;
    } else if (formula === 'katch') {
      if (!isFiniteNum(bodyFatPct) || bodyFatPct < 1 || bodyFatPct > 70) {
        return { error: 'invalidBodyFat' };
      }
      bmr = 370 + 21.6 * (1 - bodyFatPct / 100) * weightKg;
    } else {
      formula = 'mifflin';
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (isMale ? 5 : -161);
    }

    if (!isPositive(bmr)) {
      return { error: 'invalidInput' };
    }

    const activityTable = ACTIVITY_LEVELS.map((lvl) => ({
      key: lvl.key,
      factor: lvl.factor,
      calories: bmr * lvl.factor
    }));

    return { bmr, formula, activityTable };
  }

  function calcTDEE({
    gender = 'male',
    age,
    weightKg,
    heightCm,
    formula = 'mifflin',
    bodyFatPct,
    activityFactor = 1.465
  } = {}) {
    if (!isPositive(activityFactor)) {
      return { error: 'invalidInput' };
    }
    const bmrRes = calcBMR({ gender, age, weightKg, heightCm, formula, bodyFatPct });
    if (bmrRes.error) return bmrRes;

    const tdee = bmrRes.bmr * activityFactor;
    const minRecommended = gender === 'female' ? 1200 : 1500;

    function buildGoal(delta) {
      const raw = tdee + delta;
      return {
        calories: Math.max(0, raw),
        delta,
        belowRecommended: raw < minRecommended
      };
    }

    return {
      bmr: bmrRes.bmr,
      tdee,
      activityFactor,
      formula: bmrRes.formula,
      minRecommended,
      goals: {
        maintain:    buildGoal(0),
        mildLoss:    buildGoal(-250),
        loss:        buildGoal(-500),
        extremeLoss: buildGoal(-1000),
        mildGain:    buildGoal(250),
        gain:        buildGoal(500),
        fastGain:    buildGoal(1000)
      }
    };
  }

  function calcBodyFat({ gender = 'male', age, weightKg, heightCm, neckCm, waistCm, hipCm } = {}) {
    if (
      !isPositive(age) ||
      !isPositive(weightKg) ||
      !isPositive(heightCm) ||
      !isPositive(neckCm) ||
      !isPositive(waistCm)
    ) {
      return { error: 'invalidInput' };
    }

    const isMale = gender !== 'female';
    let bodyFatPct;

    if (isMale) {
      if (waistCm <= neckCm) {
        return { error: 'invalidMeasurements' };
      }
      const denom =
        1.0324 -
        0.19077 * Math.log10(waistCm - neckCm) +
        0.15456 * Math.log10(heightCm);
      bodyFatPct = 495 / denom - 450;
    } else {
      if (!isPositive(hipCm) || waistCm + hipCm <= neckCm) {
        return { error: 'invalidMeasurements' };
      }
      const denom =
        1.29579 -
        0.35004 * Math.log10(waistCm + hipCm - neckCm) +
        0.22100 * Math.log10(heightCm);
      bodyFatPct = 495 / denom - 450;
    }

    if (!isFiniteNum(bodyFatPct) || bodyFatPct < 1 || bodyFatPct > 70) {
      return { error: 'invalidMeasurements' };
    }

    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    const bmiBodyFatPct = 1.20 * bmi + 0.23 * age - (isMale ? 16.2 : 5.4);
    const fatMassKg = weightKg * (bodyFatPct / 100);
    const leanMassKg = weightKg - fatMassKg;
    const categoryKey = lookupThreshold(
      isMale ? ACE_THRESHOLDS.male : ACE_THRESHOLDS.female,
      bodyFatPct
    );

    return {
      bodyFatPct,
      bmiBodyFatPct,
      fatMassKg,
      leanMassKg,
      categoryKey
    };
  }

  function calcIdealWeight({ gender = 'male', heightCm } = {}) {
    if (!isPositive(heightCm)) {
      return { error: 'invalidInput' };
    }
    const isMale = gender !== 'female';
    const inchesOver5Ft = Math.max(0, cmToInches(heightCm) - 60);
    const heightM = heightCm / 100;
    const heightSq = heightM * heightM;

    const robinson = (isMale ? 52 : 49) + (isMale ? 1.9 : 1.7) * inchesOver5Ft;
    const miller   = (isMale ? 56.2 : 53.1) + (isMale ? 1.41 : 1.36) * inchesOver5Ft;
    const devine   = (isMale ? 50.0 : 45.5) + 2.3 * inchesOver5Ft;
    const hamwi    = (isMale ? 48.0 : 45.5) + (isMale ? 2.7 : 2.2) * inchesOver5Ft;

    return {
      robinson,
      miller,
      devine,
      hamwi,
      healthyBmiMinKg: 18.5 * heightSq,
      healthyBmiMaxKg: 25 * heightSq
    };
  }

  function buildRaceSplits(secPerKm) {
    return RACE_DISTANCES.map((r) => {
      const splitSec = secPerKm * r.distanceKm;
      return {
        key: r.key,
        label: r.label,
        distanceKm: r.distanceKm,
        timeSec: splitSec,
        formatted: formatDuration(splitSec)
      };
    });
  }

  function calcPace({
    solveFor = 'pace',
    distance,
    distanceUnit = 'km',
    timeSec,
    paceSec,
    paceUnit = 'km'
  } = {}) {
    if (solveFor === 'time') {
      if (!isPositive(distance) || !isPositive(paceSec)) {
        return { error: 'invalidInput' };
      }
      const distanceKm = distanceUnit === 'mi' ? distance * KM_PER_MILE : distance;
      const distanceMi = distanceKm / KM_PER_MILE;
      const secPerKm = paceUnit === 'mi' ? paceSec / KM_PER_MILE : paceSec;
      const secPerMi = secPerKm * KM_PER_MILE;
      const totalTimeSec = secPerKm * distanceKm;
      return {
        solveFor: 'time',
        distanceKm,
        distanceMi,
        totalTimeSec,
        secPerKm,
        secPerMi,
        speedKmh: 3600 / secPerKm,
        speedMph: 3600 / secPerMi,
        splits: buildRaceSplits(secPerKm)
      };
    }

    if (solveFor === 'distance') {
      if (!isPositive(timeSec) || !isPositive(paceSec)) {
        return { error: 'invalidInput' };
      }
      const secPerKm = paceUnit === 'mi' ? paceSec / KM_PER_MILE : paceSec;
      const secPerMi = secPerKm * KM_PER_MILE;
      const distanceKm = timeSec / secPerKm;
      const distanceMi = distanceKm / KM_PER_MILE;
      return {
        solveFor: 'distance',
        distanceKm,
        distanceMi,
        totalTimeSec: timeSec,
        secPerKm,
        secPerMi,
        speedKmh: 3600 / secPerKm,
        speedMph: 3600 / secPerMi,
        splits: buildRaceSplits(secPerKm)
      };
    }

    if (!isPositive(distance) || !isPositive(timeSec)) {
      return { error: 'invalidInput' };
    }
    const distanceKm = distanceUnit === 'mi' ? distance * KM_PER_MILE : distance;
    const distanceMi = distanceKm / KM_PER_MILE;
    const secPerKm = timeSec / distanceKm;
    const secPerMi = timeSec / distanceMi;
    return {
      solveFor: 'pace',
      distanceKm,
      distanceMi,
      totalTimeSec: timeSec,
      secPerKm,
      secPerMi,
      speedKmh: 3600 / secPerKm,
      speedMph: 3600 / secPerMi,
      splits: buildRaceSplits(secPerKm)
    };
  }

  function resolvePregnancyDates({
    basis,
    dateStr,
    cycleLength = 28,
    ultrasoundWeeks = 8,
    ultrasoundDays = 0,
    ivfDay = 5
  }) {
    const inputDate = parseUtcDate(dateStr);
    if (!inputDate) return { error: 'invalidDate' };

    let lmpDate;
    let conceptionDate;
    let dueDate;

    if (basis === 'lmp') {
      if (!isFiniteNum(cycleLength) || cycleLength < 20 || cycleLength > 45) {
        return { error: 'invalidCycle' };
      }
      const cycleOffset = Math.round(cycleLength) - 28;
      lmpDate = inputDate;
      conceptionDate = addUtcDays(inputDate, 14 + cycleOffset);
      dueDate = addUtcDays(inputDate, GESTATION_DAYS + cycleOffset);
    } else if (basis === 'duedate') {
      dueDate = inputDate;
      conceptionDate = addUtcDays(dueDate, -CONCEPTION_TO_DUE_DAYS);
      lmpDate = addUtcDays(dueDate, -GESTATION_DAYS);
    } else if (basis === 'conception') {
      conceptionDate = inputDate;
      dueDate = addUtcDays(conceptionDate, CONCEPTION_TO_DUE_DAYS);
      lmpDate = addUtcDays(conceptionDate, -14);
    } else if (basis === 'ultrasound') {
      if (
        !isFiniteNum(ultrasoundWeeks) || ultrasoundWeeks < 0 || ultrasoundWeeks > 42 ||
        !isFiniteNum(ultrasoundDays) || ultrasoundDays < 0 || ultrasoundDays > 6
      ) {
        return { error: 'invalidInput' };
      }
      const gestDays = Math.trunc(ultrasoundWeeks) * 7 + Math.trunc(ultrasoundDays);
      lmpDate = addUtcDays(inputDate, -gestDays);
      dueDate = addUtcDays(lmpDate, GESTATION_DAYS);
      conceptionDate = addUtcDays(lmpDate, 14);
    } else if (basis === 'ivf') {
      if (!isFiniteNum(ivfDay) || ivfDay < 1 || ivfDay > 7) {
        return { error: 'invalidInput' };
      }
      const dayOffset = Math.trunc(ivfDay);
      dueDate = addUtcDays(inputDate, CONCEPTION_TO_DUE_DAYS - dayOffset);
      conceptionDate = addUtcDays(inputDate, -dayOffset);
      lmpDate = addUtcDays(dueDate, -GESTATION_DAYS);
    } else {
      return { error: 'invalidInput' };
    }

    return { lmpDate, conceptionDate, dueDate };
  }

  function calcPregnancy({
    basis = 'lmp',
    dateStr,
    cycleLength = 28,
    ultrasoundWeeks = 8,
    ultrasoundDays = 0,
    todayStr
  } = {}) {
    if (basis === 'ivf') return { error: 'invalidInput' };
    const dates = resolvePregnancyDates({
      basis,
      dateStr,
      cycleLength,
      ultrasoundWeeks,
      ultrasoundDays
    });
    if (dates.error) return dates;

    const todayDate = todayStr ? parseUtcDate(todayStr) : todayUtcDate();
    if (!todayDate) return { error: 'invalidDate' };

    const gestStart = addUtcDays(dates.dueDate, -GESTATION_DAYS);
    const daysElapsed = diffUtcDays(todayDate, gestStart);
    const daysRemaining = diffUtcDays(dates.dueDate, todayDate);
    const clampedElapsed = Math.max(0, daysElapsed);
    const weeks = Math.floor(clampedElapsed / 7);
    const days = clampedElapsed % 7;
    const trimester = daysElapsed < 91 ? 1 : (daysElapsed < 189 ? 2 : 3);
    const progressPct = Math.max(0, Math.min(100, (daysElapsed / GESTATION_DAYS) * 100));

    return {
      basis,
      lmpDate: formatUtcDate(dates.lmpDate),
      conceptionDate: formatUtcDate(dates.conceptionDate),
      dueDate: formatUtcDate(dates.dueDate),
      todayDate: formatUtcDate(todayDate),
      daysElapsed,
      weeks,
      days,
      daysRemaining,
      trimester,
      progressPct
    };
  }

  function calcConception({
    basis = 'duedate',
    dateStr,
    cycleLength = 28,
    ultrasoundWeeks = 8,
    ultrasoundDays = 0
  } = {}) {
    if (basis !== 'duedate' && basis !== 'lmp' && basis !== 'ultrasound') {
      return { error: 'invalidInput' };
    }
    const dates = resolvePregnancyDates({
      basis,
      dateStr,
      cycleLength,
      ultrasoundWeeks,
      ultrasoundDays
    });
    if (dates.error) return dates;

    return {
      basis,
      conceptionDate: formatUtcDate(dates.conceptionDate),
      dueDate: formatUtcDate(dates.dueDate),
      lmpDate: formatUtcDate(dates.lmpDate),
      mostProbableStart: formatUtcDate(addUtcDays(dates.conceptionDate, -2)),
      mostProbableEnd: formatUtcDate(addUtcDays(dates.conceptionDate, 2)),
      possibleStart: formatUtcDate(addUtcDays(dates.conceptionDate, -5)),
      possibleEnd: formatUtcDate(addUtcDays(dates.conceptionDate, 4))
    };
  }

  function calcDueDate({
    basis = 'lmp',
    dateStr,
    cycleLength = 28,
    ivfDay = 5,
    ultrasoundWeeks = 8,
    ultrasoundDays = 0
  } = {}) {
    if (
      basis !== 'lmp' &&
      basis !== 'conception' &&
      basis !== 'ivf' &&
      basis !== 'ultrasound'
    ) {
      return { error: 'invalidInput' };
    }
    const dates = resolvePregnancyDates({
      basis,
      dateStr,
      cycleLength,
      ivfDay,
      ultrasoundWeeks,
      ultrasoundDays
    });
    if (dates.error) return dates;

    return {
      basis,
      dueDate: formatUtcDate(dates.dueDate),
      conceptionDate: formatUtcDate(dates.conceptionDate),
      lmpDate: formatUtcDate(dates.lmpDate),
      trimester1End: formatUtcDate(addUtcDays(dates.lmpDate, 13 * 7)),
      trimester2End: formatUtcDate(addUtcDays(dates.lmpDate, 27 * 7))
    };
  }

  function calcAge({ birthDateStr, asOfDateStr } = {}) {
    const birthDate = parseUtcDate(birthDateStr);
    if (!birthDate) return { error: 'invalidDate' };

    const asOfDate = asOfDateStr ? parseUtcDate(asOfDateStr) : todayUtcDate();
    if (!asOfDate) return { error: 'invalidDate' };

    if (birthDate.getTime() > asOfDate.getTime()) {
      return { error: 'birthInFuture' };
    }

    const by = birthDate.getUTCFullYear();
    const bm = birthDate.getUTCMonth();
    const bd = birthDate.getUTCDate();
    const ty = asOfDate.getUTCFullYear();
    const tm = asOfDate.getUTCMonth();

    let totalMonths = (ty - by) * 12 + (tm - bm);
    let anchor = addUtcMonthsClamped(birthDate, totalMonths);
    if (anchor.getTime() > asOfDate.getTime()) {
      totalMonths -= 1;
      anchor = addUtcMonthsClamped(birthDate, totalMonths);
    }

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const days = diffUtcDays(asOfDate, anchor);
    const totalDays = diffUtcDays(asOfDate, birthDate);
    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysAfterWeeks = totalDays % 7;
    const totalHours = totalDays * 24;

    const thisYearBday = new Date(Date.UTC(ty, bm, Math.min(bd, daysInUtcMonth(ty, bm))));
    let isBirthdayToday = false;
    let nextBirthday;
    if (thisYearBday.getTime() === asOfDate.getTime()) {
      isBirthdayToday = true;
      nextBirthday = thisYearBday;
    } else if (thisYearBday.getTime() > asOfDate.getTime()) {
      nextBirthday = thisYearBday;
    } else {
      const nextYear = ty + 1;
      nextBirthday = new Date(Date.UTC(nextYear, bm, Math.min(bd, daysInUtcMonth(nextYear, bm))));
    }
    const daysUntilNextBirthday = diffUtcDays(nextBirthday, asOfDate);

    return {
      birthDate: formatUtcDate(birthDate),
      asOfDate: formatUtcDate(asOfDate),
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      remainingDaysAfterWeeks,
      totalDays,
      totalHours,
      nextBirthdayDate: formatUtcDate(nextBirthday),
      daysUntilNextBirthday,
      isBirthdayToday
    };
  }

  const MACRO_PRESETS = Object.freeze({
    balanced:    Object.freeze({ proteinPct: 30, carbsPct: 40, fatPct: 30 }),
    highProtein: Object.freeze({ proteinPct: 35, carbsPct: 40, fatPct: 25 }),
    lowCarb:     Object.freeze({ proteinPct: 35, carbsPct: 20, fatPct: 45 }),
    keto:        Object.freeze({ proteinPct: 25, carbsPct: 5,  fatPct: 70 })
  });

  function calcMacros({ calories, preset = 'balanced', proteinPct, carbsPct, fatPct } = {}) {
    if (!isPositive(calories)) return { error: 'invalidInput' };
    let p;
    let c;
    let f;
    if (preset === 'custom') {
      if (!isFiniteNum(proteinPct) || !isFiniteNum(carbsPct) || !isFiniteNum(fatPct)) {
        return { error: 'invalidInput' };
      }
      if (proteinPct < 0 || carbsPct < 0 || fatPct < 0) return { error: 'invalidInput' };
      const sum = proteinPct + carbsPct + fatPct;
      if (Math.abs(sum - 100) > 0.5) return { error: 'macroSumNot100' };
      p = proteinPct;
      c = carbsPct;
      f = fatPct;
    } else {
      const cfg = MACRO_PRESETS[preset] || MACRO_PRESETS.balanced;
      p = cfg.proteinPct;
      c = cfg.carbsPct;
      f = cfg.fatPct;
    }

    const proteinKcal = calories * (p / 100);
    const carbsKcal = calories * (c / 100);
    const fatKcal = calories * (f / 100);
    return {
      calories,
      preset,
      proteinPct: p,
      carbsPct: c,
      fatPct: f,
      proteinGrams: proteinKcal / 4,
      carbsGrams: carbsKcal / 4,
      fatGrams: fatKcal / 9,
      proteinKcal,
      carbsKcal,
      fatKcal
    };
  }

  function calcWater({ weightKg, exerciseMin = 0, climate = 'normal' } = {}) {
    if (!isPositive(weightKg) || !isFiniteNum(exerciseMin) || exerciseMin < 0) {
      return { error: 'invalidInput' };
    }
    const baseMl = weightKg * 33;
    const exerciseMl = (exerciseMin / 30) * 350;
    const climateMl = climate === 'hot' ? 500 : (climate === 'warm' ? 250 : 0);
    const totalMl = baseMl + exerciseMl + climateMl;
    return {
      baseMl,
      exerciseMl,
      climateMl,
      totalMl,
      liters: totalMl / 1000,
      glasses250: Math.ceil(totalMl / 250),
      bottles600: totalMl / 600
    };
  }

  function calcSleep({ mode = 'wakeAt', hour = 7, minute = 0, fallAsleepMin = 15 } = {}) {
    if (
      !isFiniteNum(hour) || hour < 0 || hour > 23 ||
      !isFiniteNum(minute) || minute < 0 || minute > 59 ||
      !isFiniteNum(fallAsleepMin) || fallAsleepMin < 0 || fallAsleepMin > 90
    ) {
      return { error: 'invalidInput' };
    }
    const baseMinutes = Math.trunc(hour) * 60 + Math.trunc(minute);
    const latency = Math.trunc(fallAsleepMin);
    const cycleCounts = [6, 5, 4, 3];
    const suggestions = cycleCounts.map((cycles) => {
      const sleepMin = cycles * 90;
      const delta = mode === 'sleepAt' ? (sleepMin + latency) : -(sleepMin + latency);
      const targetMin = ((baseMinutes + delta) % 1440 + 1440) % 1440;
      const th = Math.floor(targetMin / 60);
      const tm = targetMin % 60;
      const quality = cycles >= 5 ? 'optimal' : (cycles === 4 ? 'good' : 'short');
      return {
        cycles,
        hours: sleepMin / 60,
        time: `${pad2(th)}:${pad2(tm)}`,
        quality
      };
    });
    return {
      mode,
      inputTime: `${pad2(Math.trunc(hour))}:${pad2(Math.trunc(minute))}`,
      fallAsleepMin: latency,
      suggestions
    };
  }

  const HealthEngine = Object.freeze({
    KM_PER_MILE,
    ACTIVITY_LEVELS,
    RACE_DISTANCES,
    MACRO_PRESETS,
    lbToKg,
    kgToLb,
    ftInToCm,
    cmToInches,
    cmToFtIn,
    parseUtcDate,
    addUtcDays,
    formatUtcDate,
    diffUtcDays,
    todayUtcDate,
    formatDuration,
    calcBMI,
    calcBMR,
    calcTDEE,
    calcBodyFat,
    calcIdealWeight,
    calcPace,
    calcPregnancy,
    calcConception,
    calcDueDate,
    calcAge,
    calcMacros,
    calcWater,
    calcSleep
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = HealthEngine;
  }
  if (root && typeof root === 'object') {
    root.HealthEngine = HealthEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);

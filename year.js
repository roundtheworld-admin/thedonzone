    const ANN_DAYS = 364;
    const ANN_WINDOW_DAYS = 7;
    const ANN_PRICE_PER_UNIT = 2; // $ per usage unit
    const ANN_SPIKES = [
      { week: 12, mult: 2.2, tag: "PRODUCT LAUNCH SPIKE" },
      { week: 33, mult: 1.8, tag: "VIRAL MOMENT" }
    ];
    const ANN_HOLIDAY_WEEK = 51;
    const ANN_HOLIDAY_TAG = "HOLIDAY DIP";

    function annRand32(seed) {
      return function () {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function annBuildYear() {
      const rand = annRand32(20261016);
      const weekdayFactor = [1.0, 1.08, 1.12, 1.05, 0.95, 0.62, 0.55]; // Mon..Sun
      const data = [];
      for (let d = 0; d < ANN_DAYS; d++) {
        const week = Math.floor(d / 7);
        let m = 1 + (d / ANN_DAYS) * 0.15;   // ~15% annual growth trend
        m *= weekdayFactor[d % 7];            // B2B weekly seasonality
        for (const s of ANN_SPIKES) if (week === s.week) m *= s.mult;
        if (week === ANN_HOLIDAY_WEEK) m *= 0.45;                 // holiday dip
        if (week === ANN_HOLIDAY_WEEK - 1 && (d % 7) >= 5) m *= 0.7; // Christmas weekend softens early
        data.push(Math.round(1000 * m * (0.92 + rand() * 0.16))); // ±8% noise
      }
      return data;
    }

    const ANN_YEAR = annBuildYear();
    const ANN_TRUE_ARR = ANN_YEAR.reduce((a, b) => a + b, 0) * ANN_PRICE_PER_UNIT;
    const ANN_MAX_DAY = Math.max.apply(null, ANN_YEAR);

    function annFmtK(v) { return "$" + Math.round(v / 1000) + "K"; }
    function annFmtInt(v) { return Math.round(v).toLocaleString("en-US"); }

    function annWindowStats(start) {
      let total = 0;
      for (let d = start; d < start + ANN_WINDOW_DAYS; d++) total += ANN_YEAR[d];
      const annualized = total * 52 * ANN_PRICE_PER_UNIT;
      const pct = ((annualized - ANN_TRUE_ARR) / ANN_TRUE_ARR) * 100;
      return { total: total, annualized: annualized, pct: pct };
    }

    function annWindowTag(start) {
      const end = start + ANN_WINDOW_DAYS - 1;
      for (const s of ANN_SPIKES) {
        if (start <= s.week * 7 + 6 && end >= s.week * 7) return s.tag;
      }
      if (start <= ANN_HOLIDAY_WEEK * 7 + 6 && end >= ANN_HOLIDAY_WEEK * 7) return ANN_HOLIDAY_TAG;
      // Otherwise grade the window against the median week.
      const weeks = [];
      for (let w = 0; w < 52; w++) {
        let t = 0;
        for (let d = w * 7; d < w * 7 + 7; d++) t += ANN_YEAR[d];
        weeks.push(t);
      }
      weeks.sort((a, b) => a - b);
      const median = weeks[26];
      let total = 0;
      for (let d = start; d < start + ANN_WINDOW_DAYS; d++) total += ANN_YEAR[d];
      const r = total / median;
      if (r >= 1.35) return "BUSY WEEK";
      if (r <= 0.75) return "QUIET WEEK";
      return "TYPICAL WEEK";
    }


// Run: node tests/calc.test.js   (no dependencies)
const assert = require('node:assert/strict');
const FL = require('../js/fl-calc.js');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= (tol || 0.01), `${msg || ''} got ${a}, want ${b}`);
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('SE tax $60k profit', () => { const s = FL.seTax(60000, 0, 'single'); near(s.se, 8477.73, 0.01); near(s.half, 4238.865, 0.001); });
t('SE tax below $400 net earnings is zero', () => assert.equal(FL.seTax(400, 0).se, 0));
t('SE tax respects Social Security cap', () => { const s = FL.seTax(300000, 0); near(s.ss, 184500 * 0.124, 0.01); near(s.med, 300000 * 0.9235 * 0.029, 0.01); });
t('SE tax uses W-2 wages against the cap', () => { const s = FL.seTax(50000, 170000); near(s.ss, (184500 - 170000) * 0.124, 0.01); });
t('Additional Medicare only on SE earnings above threshold', () => { const s = FL.seTax(100000, 200000, 'single'); near(s.addl, 0.009 * 92350, 0.01); });
t('Income tax single $31,728.91 taxable', () => near(FL.incomeTax(31728.91, 'single'), 3559.47, 0.01));
t('Income tax MFJ top of 12% band', () => near(FL.incomeTax(100800, 'mfj'), 2480 + 0.12 * (100800 - 24800), 0.01));
t('Quarterly: single $60k profit, no other income', () => {
  const q = FL.quarterly({ status: 'single', profit: 60000 });
  near(q.agi, 55761.135, 0.001); near(q.taxableBefore, 39661.135, 0.001); near(q.qbiDed, 7932.23, 0.01);
  near(q.taxable, 31728.905, 0.01); near(q.incomeTax, 3559.47, 0.01); near(q.federal, 12037.20, 0.01);
  near(q.currentYear90, 10833.48, 0.01); near(q.perFull, 12037.20 / 4, 0.01);
});
t('Quarterly: prior-year safe harbor is the smaller number', () => {
  const q = FL.quarterly({ status: 'single', profit: 60000, priorTax: 5000 }); near(q.safeAnnual, 5000, 0.001);
  const q2 = FL.quarterly({ status: 'single', profit: 60000, priorTax: 5000, priorAgiOver150k: true }); near(q2.safeAnnual, 5500, 0.001);
});
t('Quarterly: under $1,000 owed needs no estimates', () => { const q = FL.quarterly({ profit: 3000 }); assert.equal(q.noEstimatesNeeded, true); assert.equal(q.safeEstimates, 0); });
t('Quarterly: withholding reduces estimates', () => {
  const a = FL.quarterly({ profit: 60000 }), b = FL.quarterly({ profit: 60000, withholding: 4000 });
  near(a.fullEstimates - b.fullEstimates, 4000, 0.001);
});
t('Quarterly: QBI skipped above approximate threshold (conservative)', () => { const q = FL.quarterly({ profit: 300000 }); assert.equal(q.qbiDed, 0); assert.equal(q.qbiNote, 'over'); });
t('Quarterly: payments made reduce remaining', () => { const q = FL.quarterly({ profit: 60000, paid: 3000, left: 2 }); near(q.perFull, (12037.20 - 3000) / 2, 0.01); });
t('Mileage 2026 two-rate split', () => { const m = FL.mileage(1000, 1000, 25); near(m.d1, 725, 0.001); near(m.d2, 760, 0.001); near(m.total, 1485, 0.001); near(m.saving, 371.25, 0.001); });
t('Mileage 2027 flat rate 76.5c and 36c depreciation factor', () => { const m = FL.mileage(1000, 1000, 25, 2027); near(m.d1, 765, 0.001); near(m.d2, 765, 0.001); near(m.total, 1530, 0.001); near(m.saving, 382.5, 0.001); const z = FL.mileage(-5, '', 25, 2027); near(z.total, 0, 0.001); assert.equal(FL.MORT.depRate[2027], 0.36); });
t('Home office simplified caps at 300 sq ft', () => { const h = FL.homeOffice({ office: 400, home: 2000, profit: 50000 }); assert.equal(h.simplified, 1500); });
t('Home office simplified limited by profit', () => assert.equal(FL.homeOffice({ office: 200, home: 1000, profit: 600 }).simplified, 600));
t('Home office actual method', () => { const h = FL.homeOffice({ office: 150, home: 1500, profit: 50000, rent: 18000, utilities: 3000, insurance: 600 }); near(h.pct, 0.1, 1e-9); near(h.actual, 2160, 0.001); });
t('Profit First amounts and sum check', () => { const p = FL.profitFirst(10000, { profit: 5, owner: 50, tax: 15, opex: 30 }); assert.ok(p.ok); assert.equal(p.amounts.owner, 5000); assert.equal(FL.profitFirst(100, { a: 50, b: 40 }).ok, false); });
t('Runway scenarios', () => {
  const r = FL.runway({ cash: 20000, reserve: 5000, expenses: 4000, slow: 1000, avg: 4000 });
  assert.equal(r.usable, 15000); near(r.none.months, 3.75, 1e-9); near(r.slow.months, 5, 1e-9); assert.equal(r.avg.months, Infinity);
});
t('Solo 401(k) / SEP at $100k profit', () => {
  const s = FL.solo(100000, 'under50');
  near(s.se, 14129.55, 0.01); near(s.netEarn, 92935.225, 0.001); near(s.employer, 18587.045, 0.001);
  near(s.soloTotal, 43087.045, 0.001); near(s.sep, 18587.045, 0.001);
});
t('Solo 401(k) total capped at $72,000 base', () => { const s = FL.solo(500000, 'under50'); assert.equal(s.soloBase, 72000); assert.equal(s.sep, 72000); });
t('Solo 401(k) catch-up added on top of the limit', () => { const s = FL.solo(500000, '60-63'); assert.equal(s.soloTotal, 72000 + 11250); });
t('Solo 401(k) low earnings cannot exceed net earnings', () => { const s = FL.solo(10000, 'under50'); near(s.soloTotal, s.netEarn, 0.001); });
t('Invoice totals in cents', () => {
  const v = FL.invoice([{ desc: 'a', qty: 3, price: 33.33 }, { desc: 'b', qty: 1.5, price: 100 }], 8.25, 10);
  assert.equal(v.sub, 9999 + 15000); assert.equal(v.disc, 1000); assert.equal(v.tax, Math.round((24999 - 1000) * 0.0825)); assert.equal(v.total, 24999 - 1000 + v.tax);
});
t('ICS has valid structure', () => { const s = FL.ics([{ date: '2027-01-15', title: 'Pay', desc: 'x, y' }]); assert.ok(s.startsWith('BEGIN:VCALENDAR')); assert.ok(s.includes('DTSTART;VALUE=DATE:20270115')); assert.ok(s.includes('DTEND;VALUE=DATE:20270116')); assert.ok(s.includes('x\\, y')); });
t('Due-date list covers 8 payments in order', () => { assert.equal(FL.DUE.length, 8); for (let i = 1; i < 8; i++) assert.ok(FL.DUE[i][0] > FL.DUE[i - 1][0]); });
t('Set-aside table: single $50k and $100k federal share of profit', () => {
  const a = FL.quarterly({ profit: 50000 }), b = FL.quarterly({ profit: 100000 }), c = FL.quarterly({ status: 'mfj', profit: 100000 });
  near(a.federal, 9732.07, 0.01); near(b.federal, 22364.55, 0.01); near(c.federal, 19464.13, 0.01);
  near(a.federal / 50000, 0.195, 0.0005); near(b.federal / 100000, 0.224, 0.0005);
});
t('S corp: $60k profit, $30k salary, $1,500 costs (hand-checked)', () => {
  const r = FL.scorp({ status: 'single', profit: 60000, salary: 30000, costs: 1500 });
  near(r.s.employerFica, 2295, 0.001); near(r.s.futa, 42, 0.001); near(r.s.distribution, 26163, 0.001);
  near(r.s.qbiDed, 5232.6, 0.001); near(r.s.incomeTax, 3931.65, 0.01); near(r.s.total, 10063.65, 0.01);
  near(r.sole.total, 12037.20, 0.01); near(r.savings, 1973.55, 0.01);
});
t('S corp: salary capped so wages + employer taxes fit in profit', () => {
  const r = FL.scorp({ profit: 50000, salary: 80000, costs: 1500 }); assert.equal(r.s.capped, true);
  near(r.s.salary + r.s.employerFica + r.s.futa, 48500, 0.01); near(r.s.distribution, 0, 0.01);
});
t('S corp: costs alone make it a loss at zero profit', () => near(FL.scorp({ profit: 0, salary: 0, costs: 2000 }).savings, -2000, 0.001));
t('Solo 401(k) / SEP 2027 limits (IR-2026-136, Notice 2026-66)', () => {
  const s = FL.solo(100000, 'under50', 2027); near(s.soloTotal, 44087.045, 0.001); near(s.sep, 18587.045, 0.001);
  assert.equal(FL.solo(500000, 'under50', 2027).soloBase, 75000); assert.equal(FL.solo(500000, 'under50', 2027).sep, 75000);
  assert.equal(FL.solo(500000, '60-63', 2027).soloTotal, 75000 + 11750); assert.equal(FL.solo(500000, '50+', 2027).soloTotal, 75000 + 8500);
  assert.equal(FL.solo(100000, 'under50').year, 2026);
});
t('QBI: single $60k profit, income limit binds', () => { const q = FL.qbi({ status: 'single', profit: 60000 });
  near(q.half, 4238.87, 0.001); near(q.qbi, 55761.13, 0.001); near(q.taxableBefore, 39661.13, 0.001); near(q.full, 11152.23, 0.001);
  near(q.cap, 7932.23, 0.001); near(q.deduction, 7932.23, 0.001); assert.equal(q.limitedBy, 'income'); near(q.taxSaved, 951.87, 0.01); });
t('QBI: $10k SEP cuts QBI and the deduction by $2,000', () => { const q = FL.qbi({ status: 'single', profit: 60000, adjustments: 10000 }); near(q.deduction, 5932.23, 0.001); });
t('QBI: W-2 $70k + $15k side gig, full 20%', () => { const q = FL.qbi({ status: 'single', profit: 15000, w2: 70000 });
  near(q.deduction, 2788.06, 0.001); assert.equal(q.limitedBy, 'full'); near(q.taxSaved, 613.37, 0.01); });
t('QBI: $400 minimum for small active business', () => { const q = FL.qbi({ status: 'single', profit: 2000, w2: 50000 });
  near(q.beforeMin, 371.74, 0.001); assert.equal(q.deduction, 400); assert.equal(q.limitedBy, 'minimum');
  assert.equal(FL.qbi({ status: 'single', profit: 2000, w2: 50000, active: false }).deduction, 371.74); });
t('QBI: phase-in halfway for SSTB, zero above range', () => {
  const q = FL.qbi({ status: 'single', profit: 0, w2: 0, other: 255350, adjustments: 0 }); // no QBI -> 0
  assert.equal(q.deduction, 0);
  const p = FL.qbi({ status: 'single', profit: 250000, other: 0, sstb: true });
  assert.ok(p.phase === 'phase' || p.phase === 'above');
  const a = FL.qbi({ status: 'single', profit: 400000, sstb: true }); assert.equal(a.phase, 'above'); assert.equal(a.deduction, 0);
  const b = FL.qbi({ status: 'single', profit: 400000, sstb: false }); assert.equal(b.deduction, 400);
});
t('QBI: MFJ threshold $403,500 and $150k range', () => { const q = FL.qbi({ status: 'mfj', profit: 0, other: 0 }); assert.equal(q.threshold, 403500); assert.equal(q.top, 553500); });

t('Late fee: 1.5% per started 30-day period, 45 days late', () => {
  const r = FL.lateFee({ amount: 2500, days: 45, rate: 1.5, method: 'periods' });
  assert.equal(r.periods, 2); near(r.fee, 75, 0.001); near(r.total, 2575, 0.001); near(r.apr, 24.3333, 0.001); assert.equal(r.overFlUsury, true);
});
t('Late fee: 1.5%/month accrued daily equals 18% a year (not over)', () => {
  const r = FL.lateFee({ amount: 2500, days: 45, rate: 1.5, method: 'daily' }), a = FL.lateFee({ amount: 2500, days: 45, rate: 18, method: 'annual' });
  near(r.fee, 55.48, 0.001); near(a.fee, 55.48, 0.001); near(r.apr, 18, 1e-9); assert.equal(r.overFlUsury, false);
});
t('Late fee: grace period and flat fee', () => {
  const r = FL.lateFee({ amount: 2500, days: 45, grace: 10, rate: 1, method: 'periods', flat: 35 });
  assert.equal(r.chargeDays, 35); assert.equal(r.periods, 2); near(r.fee, 85, 0.001);
  const z = FL.lateFee({ amount: 2500, days: 10, grace: 10, rate: 1, method: 'periods', flat: 35 }); near(z.fee, 0, 0.001);
});
t('Late fee: statutory comparisons (FL 7.81%, CA 10%, NY 9%, TX 6% from day 30)', () => {
  const r = FL.lateFee({ amount: 2500, days: 45, method: 'none' });
  near(r.statutory.fl, 24.07, 0.001); near(r.statutory.ca, 30.82, 0.001); near(r.statutory.ny, 27.74, 0.001); near(r.statutory.tx, 6.58, 0.001);
  assert.equal(FL.lateFee({ amount: 2500, days: 29 }).statutory.tx, 0);
});
t('Late fee: 30-day periods for 90 days annualize to 18.25%', () => near(FL.lateFee({ amount: 2500, days: 90, rate: 1.5, method: 'periods' }).apr, 18.25, 1e-9));

const Y25 = { year: 2025, profit: 62000, depreciation: 2400, miles: 4000, home: 1500, meals: 600 };
const Y26 = { year: 2026, profit: 70000, depreciation: 1800, miles: 5000, home: 1500, meals: 800 };
t('SE mortgage income: Form 1084 Schedule C add-backs incl. mileage depreciation 33c (2025) / 35c (2026)', () => {
  const r = FL.seMortgage({ years: [Y25, Y26] });
  near(r.older.mileDep, 1320, 1e-9); near(r.recent.mileDep, 1750, 1e-9); near(r.older.total, 66620, 1e-9); near(r.recent.total, 74250, 1e-9);
  near(r.avgMonthly, 5869.58, 0.001); assert.equal(r.declining, false); near(r.qualifying, 5869.58, 0.001);
});
t('SE mortgage income: declining year uses the lower recent-year figure', () => {
  const r = FL.seMortgage({ years: [Object.assign({}, Y26, { year: 2025, miles: 0 }), Object.assign({}, Y25, { year: 2026, miles: 0 })] });
  assert.equal(r.declining, true); near(r.avgMonthly, (72500 + 65300) / 24, 0.01); near(r.qualifying, 65300 / 12, 0.01);
});
t('SE mortgage income: DTI room after debts (36/45/50%) and one-year option', () => {
  const r = FL.seMortgage({ years: [Y25, Y26], debts: 450 });
  near(r.room[0].housing, 1663.05, 0.001); near(r.room[1].housing, 2191.31, 0.001); near(r.room[2].housing, 2484.79, 0.001);
  const o = FL.seMortgage({ oneYear: true, years: [null, Y26] }); near(o.qualifying, 6187.5, 1e-9);
  const z = FL.seMortgage({ years: [{ profit: -5000 }, { profit: -1000 }] }); assert.equal(z.qualifying, 0);
});

console.log(`\n${n} tests passed`);

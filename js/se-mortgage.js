/* Self-employed mortgage income calculator. Uses FL.seMortgage (tested in tests/calc.test.js). Estimate only, not a loan decision. */
(function () {
  var U = FLUI, F = FL, M = F.MORT;
  var fields = ['profit', 'nonrecurring', 'depletion', 'depreciation', 'miles', 'meals', 'home', 'amort'];
  var ids = ['recentYear', 'oneYear', 'debts'];
  ['a', 'b'].forEach(function (p) { fields.forEach(function (f) { ids.push(p + '_' + f); }); });
  function yr(p, year) {
    var o = { year: year };
    fields.forEach(function (f) { o[f] = U.n(p + '_' + f); });
    return o;
  }
  function run() {
    var f0 = function (x) { return U.fmt(x, 0); }, f2 = function (x) { return U.fmt(x, 2); };
    var recentYear = parseInt(U.$('recentYear').value, 10) || 2026, olderYear = recentYear - 1;
    var one = U.$('oneYear').checked;
    U.$('hA').textContent = olderYear + ' return'; U.$('hB').textContent = recentYear + ' return';
    U.$('colA').style.opacity = one ? '0.45' : '1';
    var r = F.seMortgage({ oneYear: one, years: [one ? null : yr('a', olderYear), yr('b', recentYear)], debts: U.n('debts') });
    var rate = function (y) { return ((M.depRate[y] || 0) * 100).toFixed(0) + '&cent;'; };
    var out = [];
    out.push('<p>Estimated qualifying income from your business</p><p class="big">' + f2(r.qualifying) + ' a month</p>');
    var rows = '<tr><th>Item</th>' + (one ? '' : '<th>' + olderYear + '</th>') + '<th>' + recentYear + '</th></tr>';
    var row = function (label, a, b) { return '<tr><td>' + label + '</td>' + (one ? '' : '<td>' + a + '</td>') + '<td>' + b + '</td></tr>'; };
    rows += row('Net profit (Schedule C line 31)', f0(r.older ? r.older.profit : 0), f0(r.recent.profit));
    rows += row('Mileage depreciation added back', r.older ? f0(r.older.mileDep) + ' (' + rate(olderYear) + '/mi)' : '', f0(r.recent.mileDep) + ' (' + rate(recentYear) + '/mi)');
    rows += row('Total adjustments', r.older ? f0(r.older.addBacks) : '', f0(r.recent.addBacks));
    rows += row('<strong>Cash flow for the year</strong>', r.older ? '<strong>' + f0(r.older.total) + '</strong>' : '', '<strong>' + f0(r.recent.total) + '</strong>');
    out.push('<table>' + rows + '</table>');
    out.push('<table><tr><th>Monthly figure</th><th></th></tr>' +
      (one ? '' : '<tr><td>24-month average</td><td>' + f2(r.avgMonthly) + '</td></tr>') +
      '<tr><td>Most recent year &divide; 12</td><td>' + f2(r.recentMonthly) + '</td></tr></table>');
    if (r.declining) out.push('<div class="warnbox">Your ' + recentYear + ' cash flow is ' + Math.abs(r.change).toFixed(1) + '% lower than ' + olderYear + '. Lenders generally won&rsquo;t average income across a decline, so the estimate above uses the lower ' + recentYear + ' figure. A lender will want to know why it dropped and whether it has stabilized, and may not count it at all if it&rsquo;s still falling.</div>');
    else if (!one && r.older.total > 0 && r.change >= 25) out.push('<div class="warnbox">Income rose ' + r.change.toFixed(1) + '%. The estimate uses the two-year average rather than the higher year alone. A big jump can also prompt questions: Freddie Mac requires lenders to justify that significantly increased or decreased income is likely to continue.</div>');
    if (r.qualifying <= 0) out.push('<div class="warnbox">This shows no usable self-employment income. A lender would not count a loss as income, and a business loss can reduce your other qualifying income.</div>');
    var t = '<p><strong>How much room that leaves for a housing payment</strong> (principal, interest, taxes, insurance, HOA), after ' + f0(r.debts) + ' a month of other debts:</p><table><tr><th>Debt-to-income limit</th><th>All debts</th><th>Housing payment</th></tr>';
    var lbl = { 36: '36% (manual underwriting)', 45: '45% (manual, with credit score and reserves)', 50: '50% (Desktop Underwriter maximum)' };
    r.room.forEach(function (x) { t += '<tr><td>' + lbl[x.dti] + '</td><td>' + f2(x.total) + '</td><td>' + f2(x.housing) + '</td></tr>'; });
    out.push(t + '</table><p><small>Fannie Mae limits; other loan programs and lenders set their own. Use the <a href="/mortgage-calculator.html">mortgage calculator</a> to turn a payment into a price.</small></p>');
    U.$('result').innerHTML = out.join('');
  }
  U.on(ids, run);
})();

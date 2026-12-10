/* QBI deduction estimator. Uses FL.qbi (2026, draft Forms 8995/8995-A). Estimates only. */
(function () {
  var U = FLUI, F = FL;
  var ids = ['status', 'profit', 'w2', 'other', 'adjustments', 'itemized', 'capGains', 'sstb', 'active'];
  function pct(x) { return (Math.round(x * 1000) / 10).toFixed(1) + '%'; }
  function run() {
    var f = function (x) { return U.fmt(x, 2); };
    var q = F.qbi({ status: U.$('status').value, profit: U.n('profit'), w2: U.n('w2'), other: U.n('other'), adjustments: U.n('adjustments'),
      itemized: U.n('itemized'), capGains: U.n('capGains'), sstb: U.$('sstb').checked, active: U.$('active').checked });
    var why = {
      full: 'You get the full 20% of qualified business income.',
      income: 'Limited by the taxable income cap: 20% of taxable income before the deduction (minus capital gains) is smaller than 20% of your QBI. Common when the business is most of your income.',
      phase: 'Your taxable income is inside the 2026 phase-in range (' + U.fmt(q.threshold) + '&ndash;' + U.fmt(q.top) + '), so the deduction is reduced (we assume no employee wages and no qualified property).',
      minimum: 'The $400 minimum deduction for active qualified business income applies (you have at least $1,000 of it and materially participate).',
      none: q.qbi <= 0 ? 'Your qualified business income is zero or a loss, so there is no deduction; a loss carries forward to next year.' :
        'Your taxable income is above ' + U.fmt(q.top) + '. With no employee W-2 wages or qualified property, the deduction is $0' + (U.$('sstb').checked ? ' (and a specified service business is fully excluded)' : '') + '.'
    };
    var out = [];
    out.push('<p>Estimated 2026 QBI deduction</p><p class="big">' + f(q.deduction) + '</p>');
    out.push('<p>' + why[q.limitedBy] + '</p>');
    out.push('<table><tr><th>Step</th><th></th></tr>' +
      '<tr><td>Self-employment tax (deductible half)</td><td>' + f(q.se) + ' (' + f(q.half) + ')</td></tr>' +
      '<tr><td>Qualified business income (profit minus half SE tax and your other adjustments)</td><td>' + f(q.qbi) + '</td></tr>' +
      '<tr><td>Taxable income before the QBI deduction</td><td>' + f(q.taxableBefore) + '</td></tr>' +
      '<tr><td>20% of QBI</td><td>' + f(q.full) + '</td></tr>' +
      (q.phase === 'phase' ? '<tr><td>After the phase-in reduction (' + pct(q.pct) + ' kept)</td><td>' + f(q.component) + '</td></tr>' : '') +
      '<tr><td>Taxable income cap (20% of taxable income minus capital gains)</td><td>' + f(q.cap) + '</td></tr>' +
      '<tr><td><strong>QBI deduction</strong></td><td><strong>' + f(q.deduction) + '</strong></td></tr>' +
      '<tr><td>Federal income tax it saves (2026 brackets)</td><td>' + f(q.taxSaved) + '</td></tr></table>');
    out.push('<p><small>Form to use: ' + (q.taxableBefore <= q.threshold ? 'Form 8995 (simplified)' : 'Form 8995-A') + '. Estimate only: one business, no employee wages, no qualified property, no REIT/PTP income, no prior-year loss carryforwards.</small></p>');
    U.$('result').innerHTML = out.join('');
  }
  U.on(ids, run);
})();

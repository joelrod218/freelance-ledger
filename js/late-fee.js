/* Invoice late fee calculator. Uses FL.lateFee (tested in tests/calc.test.js). Estimates only, not legal advice. */
(function () {
  var U = FLUI, F = FL, L = F.LATE;
  var ids = ['amount', 'days', 'grace', 'method', 'rate', 'flat'];
  function pct(x) { return (Math.round(x * 100) / 100).toFixed(2) + '%'; }
  function run() {
    var f = function (x) { return U.fmt(x, 2); }, m = U.$('method').value;
    var r = F.lateFee({ amount: U.n('amount'), days: U.n('days'), grace: U.n('grace'), rate: U.n('rate'), flat: U.n('flat'), method: m });
    var rateLbl = U.$('rateLbl'); if (rateLbl) rateLbl.textContent = m === 'annual' ? 'Rate (% per year)' : 'Rate (% per month)';
    var out = [];
    out.push('<p>Late fee after ' + r.days + ' day' + (r.days === 1 ? '' : 's') + ' late</p><p class="big">' + f(r.fee) + '</p>');
    out.push('<table><tr><th>Item</th><th></th></tr>' +
      '<tr><td>Invoice amount</td><td>' + f(r.amount) + '</td></tr>' +
      '<tr><td>Days charged (after ' + Math.max(0, Math.floor(U.n('grace'))) + '-day grace period)</td><td>' + r.chargeDays + (m === 'periods' ? ' (' + r.periods + ' period' + (r.periods === 1 ? '' : 's') + ' of 30 days)' : '') + '</td></tr>' +
      (r.flatFee ? '<tr><td>One-time flat fee</td><td>' + f(r.flatFee) + '</td></tr>' : '') +
      (m !== 'none' ? '<tr><td>Percentage fee</td><td>' + f(r.pctFee) + '</td></tr>' : '') +
      '<tr><td><strong>Total now due</strong></td><td><strong>' + f(r.total) + '</strong></td></tr>' +
      '<tr><td>What the fee works out to per year (simple, over ' + r.days + ' days)</td><td>' + (r.days ? pct(r.apr) : '&ndash;') + '</td></tr></table>');
    if (r.overFlUsury && r.fee > 0) out.push('<div class="warnbox">Annualized, this fee is above 18% a year, the general limit in Florida&rsquo;s usury statute (s. 687.03). Whether a usury limit applies to a late fee on an invoice depends on your state and the facts. Read the limits section below, and check your state before you charge it.</div>');
    out.push('<p><strong>If your contract has no late fee or interest rate</strong>, the default rate set by law for the same ' + r.days + ' days:</p>' +
      '<table><tr><th>State default</th><th>Rate</th><th>Interest</th></tr>' +
      '<tr><td>Florida (s. 687.01 &rarr; s. 55.03)</td><td>' + L.FL + '% a year*</td><td>' + f(r.statutory.fl) + '</td></tr>' +
      '<tr><td>California (Civil Code 3289(b))</td><td>' + L.CA + '% a year</td><td>' + f(r.statutory.ca) + '</td></tr>' +
      '<tr><td>New York (CPLR 5004)</td><td>' + L.NY + '% a year</td><td>' + f(r.statutory.ny) + '</td></tr>' +
      '<tr><td>Texas (Finance Code 302.002)</td><td>' + L.TX + '% a year from day 30</td><td>' + f(r.statutory.tx) + '</td></tr></table>' +
      '<p><small>*Florida&rsquo;s rate for January 1 to March 31, 2027 (it was ' + L.FL_PREV + '% for October to December 2026; the CFO resets it every quarter). Simple interest on the invoice amount, 365-day year.</small></p>');
    U.$('result').innerHTML = out.join('');
    var amt = r.amount ? f(r.amount) : '$[amount]', g = Math.max(0, Math.floor(U.n('grace'))), rt = U.n('rate'), fl = U.n('flat'), txt;
    var when = g ? ' that remains unpaid ' + g + ' days after the due date' : ' not paid by the due date';
    if (m === 'periods') txt = 'A late fee of ' + rt + '% of the unpaid balance will be charged on any invoice' + when + ', and again for each additional 30 days it remains unpaid.';
    else if (m === 'daily') txt = 'Any invoice' + when + ' accrues a late charge of ' + rt + '% per month (' + (Math.round(rt * 12 * 100) / 100) + '% per year), calculated daily on the unpaid balance' + (g ? ' for each day after that' : '') + ' until paid.';
    else if (m === 'annual') txt = 'Any invoice' + when + ' accrues simple interest at ' + rt + '% per year, calculated daily on the unpaid balance' + (g ? ' for each day after that' : '') + ' until paid.';
    else txt = '';
    if (fl) txt = (txt ? txt + ' ' : '') + 'A one-time late fee of ' + f(fl) + ' applies to any invoice' + when + '.';
    if (!txt) txt = 'Enter a flat fee or choose a percentage method above to generate wording.';
    U.$('clause').textContent = 'Payment terms: Invoices are due within [30] days of the invoice date. ' + txt + ' Late fees will not exceed the maximum amount allowed by law.';
  }
  U.on(ids, run);
})();

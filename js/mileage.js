(function () {
  var U = FLUI, F = FL;
  U.on(['year', 'h1', 'h2', 'rate'], function () {
    var y = U.$('year'), year = y && y.value === '2027' ? 2027 : 2026;
    var rates = year === 2027 ? F.T.mileage2027 : F.T.mileage;
    var m = F.mileage(Math.max(0, U.n('h1')), Math.max(0, U.n('h2')), U.n('rate'), year), f = U.fmt;
    var cents = function (r) { return +(r * 100).toFixed(1) + '¢'; };
    U.$('result').innerHTML = '<p>Standard mileage deduction for ' + year + '</p><p class="big">' + f(m.total, 2) + '</p>' +
      '<table><tr><th>Period</th><th>Miles</th><th>Rate</th><th>Deduction</th></tr>' +
      '<tr><td>Jan 1 – Jun 30</td><td>' + Math.max(0, U.n('h1')).toLocaleString() + '</td><td>' + cents(rates.h1) + '</td><td>' + f(m.d1, 2) + '</td></tr>' +
      '<tr><td>Jul 1 – Dec 31</td><td>' + Math.max(0, U.n('h2')).toLocaleString() + '</td><td>' + cents(rates.h2) + '</td><td>' + f(m.d2, 2) + '</td></tr></table>' +
      '<p>Rough tax saving at ' + U.n('rate') + '% combined rate: <strong>' + f(m.saving, 2) + '</strong>. Add parking and tolls on top; they are deductible separately.</p>';
  });
})();

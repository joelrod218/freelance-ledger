(function () {
  var U = FLUI, F = FL;
  U.on(['profit', 'age', 'year'], function () {
    var y = U.$('year') ? U.$('year').value : '2026';
    var s = F.solo(U.n('profit'), U.$('age').value, y), f = U.fmt;
    U.$('result').innerHTML = '<table><tr><th></th><th>Maximum for ' + y + '</th></tr>' +
      '<tr><td><strong>Solo 401(k)</strong>: employee deferral (up to ' + f(s.limits.k401) + ') plus employer share (20% of net earnings, ' + f(s.employer) + ')' + (s.catchUp ? ' plus catch-up (' + f(s.catchUp) + ')' : '') + '</td><td><strong>' + f(s.soloTotal) + '</strong></td></tr>' +
      '<tr><td><strong>SEP IRA</strong>: employer contribution only (20% of net earnings)</td><td><strong>' + f(s.sep) + '</strong></td></tr></table>' +
      '<p><small>Net earnings used: ' + f(s.netEarn) + ' (profit minus half of self-employment tax of ' + f(s.se) + ', using the ' + y + ' Social Security wage base of ' + f(s.limits.ssWageBase) + '). Total contributions cannot exceed your net earnings. This is a ceiling, not advice on what to contribute.</small></p>';
  });
})();

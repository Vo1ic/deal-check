(function (root) {
  "use strict";

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) throw new Error("некоректне число: " + name);
    return n;
  }

  function evaluate(raw) {
    raw = raw || {};
    var target = num(raw.target, "цільова ставка");
    var tax = num(raw.tax == null ? 0 : raw.tax, "податок і збори") / 100;
    var risk = num(raw.risk == null ? 0 : raw.risk, "ризик невиплати") / 100;
    var hours = num(raw.hours == null ? 0 : raw.hours, "години роботи");
    var rounds = num(raw.rounds == null ? 0 : raw.rounds, "раунди правок");
    var hoursPerRound = num(raw.hoursPerRound == null ? 0 : raw.hoursPerRound, "години на правки");
    var expenses = num(raw.expenses == null ? 0 : raw.expenses, "витрати");
    var offer = num(raw.offer == null ? 0 : raw.offer, "сума пропозиції");

    if (target <= 0) throw new Error("цільова ставка має бути більше нуля");
    if (tax >= 1) throw new Error("податок має бути менше 100%");
    if (risk >= 1) throw new Error("ризик має бути менше 100%");

    var totalHours = hours + rounds * hoursPerRound;
    var keep = (1 - tax) * (1 - risk);
    var net = offer * keep - expenses;
    var effectiveHourly = totalHours > 0 ? net / totalHours : null;
    var requiredOffer = (target * totalHours + expenses) / keep;
    var breakEvenHours = target > 0 ? (offer * keep - expenses) / target : null;
    var taxCost = offer * tax;
    var riskCost = offer * (1 - tax) * risk;
    var verdict = effectiveHourly === null ? "unknown" : (effectiveHourly >= target ? "go" : "no");

    return {
      totalHours: totalHours,
      net: net,
      effectiveHourly: effectiveHourly,
      requiredOffer: requiredOffer,
      breakEvenHours: breakEvenHours,
      taxCost: taxCost,
      riskCost: riskCost,
      verdict: verdict,
      gap: effectiveHourly === null ? null : effectiveHourly - target
    };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { evaluate: evaluate };
  root.DealCheck = { evaluate: evaluate };
})(typeof window !== "undefined" ? window : globalThis);

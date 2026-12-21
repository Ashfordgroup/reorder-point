// Reorder Point, Plain — local logic only. No network, storage, or upload.
// Math (all in the buyer's own entered numbers):
//   leadTimeDemand = average daily use x longest realistic lead time (days)
//   safetyStock    = average daily use x extra buffer days the buyer chooses
//   reorderPoint   = leadTimeDemand + safetyStock
//   daysOfCover    = on-hand / average daily use (when daily use > 0)
(function (root) {
  function posNum(v) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return null;
    return n;
  }
  function evaluate(input) {
    input = input || {};
    var dailyUse = posNum(input.dailyUse);
    var leadDays = posNum(input.leadDays);
    var bufferDays = posNum(input.bufferDays);
    var onHand = posNum(input.onHand);
    if (dailyUse === null || leadDays === null || bufferDays === null || onHand === null || dailyUse === 0) {
      return { verdict: 'INCOMPLETE', headline: 'Enter average daily use (above zero), the longest realistic lead time in days, buffer days (0 or more), and units on hand (0 or more).' };
    }
    var leadTimeDemand = dailyUse * leadDays;
    var safetyStock = dailyUse * bufferDays;
    var reorderPoint = leadTimeDemand + safetyStock;
    var daysOfCover = onHand / dailyUse;
    var verdict, headline;
    if (onHand <= reorderPoint) {
      verdict = 'ORDER NOW';
      headline = 'On hand is at or below the reorder point on your own numbers. Place the order now, or write down why this part can wait.';
    } else if (daysOfCover <= leadDays + bufferDays + 3) {
      verdict = 'ORDER SOON';
      headline = 'On hand covers the lead time plus your buffer, with only a few days to spare. Put the order on this week\'s list.';
    } else {
      verdict = 'COVERED';
      headline = 'On hand covers the lead time plus your buffer with room to spare. Recheck when use changes or the supplier\'s lead time moves.';
    }
    function r(n) { return Math.round(n * 100) / 100; }
    return {
      verdict: verdict, headline: headline,
      leadTimeDemand: r(leadTimeDemand), safetyStock: r(safetyStock),
      reorderPoint: r(reorderPoint), daysOfCover: r(daysOfCover)
    };
  }
  var api = { evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ReorderPoint = api;
})(typeof window !== 'undefined' ? window : globalThis);

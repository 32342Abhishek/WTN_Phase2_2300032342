// A local CommonJS module: exports are imported with require().
function add(a, b) { return a + b; }
function average(values) { return values.reduce((a, b) => a + b, 0) / values.length; }
module.exports = { add, average };

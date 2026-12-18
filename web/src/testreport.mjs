// The report of a page's tests, in the form `cheby test` writes it (D-541):
// a line for each test, then the failure blocks and the summary.

/**
 * The outcome of every test of `built`, the response of the compiler's
 * `test` op, given `failures`, what the program's `run` gave: one entry per
 * test, null when it passed and otherwise its failure block.
 *
 * Gives `{ results, text, passed, failed }`, where each result is
 * `{ module, name, failure }` in the report's order, the judged examples
 * among the tests.
 */
export const report = (built, failures) => {
  const results = [];
  const judged = [...built.judged];
  const takeJudged = (count) => {
    while (judged.length > 0 && judged[0].after <= count) {
      const one = judged.shift();
      results.push({ module: one.module, name: one.name, failure: one.failure });
    }
  };
  built.tests.forEach((test, i) => {
    takeJudged(i);
    results.push({
      module: test.module,
      name: test.name,
      failure: outcome(test, failures[i], built.noPanic),
    });
  });
  takeJudged(Infinity);
  const passed = results.filter((one) => one.failure === null).length;
  const failed = results.length - passed;
  const lines = results.map(
    (one) => `test ${one.module} "${one.name}" ... ${one.failure === null ? "ok" : "FAILED"}\n`,
  );
  const blocks = results
    .filter((one) => one.failure !== null)
    .map((one) => `\n---- ${one.module} "${one.name}" ----\n${one.failure}`);
  const verdict = failed === 0 ? "ok" : "FAILED";
  const summary = `test result: ${verdict}. ${passed} passed; ${failed} failed; ${built.filteredOut} filtered out\n`;
  const text = `${lines.join("")}${blocks.join("")}${results.length > 0 ? "\n" : ""}${summary}`;
  return { results, text, passed, failed };
};

/** The failure of `test` that ended with `failure`, as `should_panic` reads it (D-197). */
const outcome = (test, failure, noPanic) => {
  if (failure === undefined) return "not run\n";
  if (!test.shouldPanic) return failure;
  if (failure === null) return noPanic;
  return failure.startsWith("panicked at ") ? null : failure;
};

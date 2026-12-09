import "server-only";

import vm from "node:vm";

type TestCase = { args: unknown[]; expected: unknown };

function deepEqual(actual: unknown, expected: unknown) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

export function runJavaScript(sourceCode: string, functionName: string, testCases: TestCase[]) {
  const started = performance.now();
  let passed = 0;

  try {
    const context = vm.createContext({
      Array,
      Object,
      String,
      Number,
      Boolean,
      Math,
      JSON,
      Map,
      Set,
      console: { log: () => undefined },
    });
    new vm.Script(sourceCode, { filename: "submission.js" }).runInContext(context, { timeout: 500 });
    const candidate = context as unknown as Record<string, unknown>;
    let solution = candidate[functionName];

    if (typeof solution !== "function" && candidate.Solution) {
      const Solution = candidate.Solution as new () => Record<string, unknown>;
      const instance = new Solution();
      solution = instance[functionName];
    }

    if (typeof solution !== "function") {
      return { status: "COMPILATION_ERROR", passed: 0, total: testCases.length, runtimeMs: Math.round(performance.now() - started), message: `Function "${functionName}" was not found.` };
    }

    for (const testCase of testCases) {
      let actual: unknown;
      try {
        actual = Reflect.apply(solution as (...args: unknown[]) => unknown, undefined, testCase.args);
      } catch (error) {
        throw error;
      }
      if (deepEqual(actual, testCase.expected)) passed += 1;
    }

    return {
      status: passed === testCases.length ? "ACCEPTED" : "WRONG_ANSWER",
      passed,
      total: testCases.length,
      runtimeMs: Math.round(performance.now() - started),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Execution failed";
    const status = /timeout|timed out|execution/i.test(message) ? "TIME_LIMIT_EXCEEDED" : "RUNTIME_ERROR";
    return { status, passed, total: testCases.length, runtimeMs: Math.round(performance.now() - started), message };
  }
}

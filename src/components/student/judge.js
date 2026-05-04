const { spawn } = require("child_process");

function normalize(text) {
  return text.trim().replace(/\s+/g, " ");
}

function validateInput(input) {
  if (!input || input.trim().length === 0) throw new Error("Empty testcase input");
  if (input.length > 100000) throw new Error("Input too large");
}

function runProgram(language, file, input, timeout = 3000) {
  return new Promise((resolve) => {
    let command, args;
    switch (language) {
      case "python": command = "python"; args = [file]; break;
      case "javascript": command = "node"; args = [file]; break;
      case "cpp": command = "./a.out"; args = []; break;
      case "java": command = "java"; args = [file]; break;
      default: resolve({ error: "Unsupported language" }); return;
    }
    // Always provide at least a newline to stdin if input is empty or only whitespace
    const safeInput = input && input.trim().length > 0 ? input : "\n";
    const proc = spawn(command, args);
    let stdout = "", stderr = "";
    const timer = setTimeout(() => { proc.kill(); resolve({ error: "Time Limit Exceeded" }); }, timeout);
    proc.stdout.on("data", (data) => { stdout += data.toString(); });
    proc.stderr.on("data", (data) => { stderr += data.toString(); });
    proc.on("close", () => { clearTimeout(timer); resolve({ output: stdout.trim(), error: stderr.trim() }); });
    proc.stdin.write(safeInput);
    proc.stdin.end();
  });
}

async function judge(language, file, tests) {
  for (let i = 0; i < tests.length; i++) {
    try { validateInput(tests[i].input); } catch (e) { console.log(`Test ${i+1}: Error\n${e.message}`); continue; }
    const result = await runProgram(language, file, tests[i].input);
    if (result.error) { console.log(`Test ${i+1}: Error\n${result.error}`); continue; }
    if (normalize(result.output) === normalize(tests[i].expected)) {
      console.log(`Test ${i+1}: PASSED`);
    } else {
      console.log(`Test ${i+1}: FAILED`);
      console.log("Expected:", tests[i].expected);
      console.log("Got:", result.output);
    }
  }
}

// Example usage:
// const testcases = [
//   { input: "sample input", expected: "sample output" }
// ];
// judge("python", "solution.py", testcases);

module.exports = { runProgram, judge, normalize, validateInput };
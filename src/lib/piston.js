export async function executeCode(sourceCode, language, input) {
  try {
    // We seamlessly switched to Wandbox API because Piston's public API is now whitelist-only.
    const compilerMap = {
      'cpp': 'gcc-head',
      'c++': 'gcc-head',
      'python': 'cpython-head',
      'javascript': 'nodejs-head'
    };
    
    const compiler = compilerMap[language] || 'gcc-head';

    const response = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code: sourceCode,
        compiler: compiler,
        stdin: input || ""
      })
    });

    const result = await response.json();
    
    // Map Wandbox output format to the previously expected Piston structure
    return {
       run: {
           output: result.program_output || result.compiler_error || result.program_error || 'No output.',
           code: result.status === "0" ? 0 : 1,
           stderr: result.compiler_error || result.program_error || ""
       }
    };
  } catch (error) {
    console.error('Execution Failed:', error);
    return {
      run: {
        output: 'Error executing code: ' + error.message,
        stderr: error.message,
        code: 1
      }
    };
  }
}


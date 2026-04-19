async function testWandbox() {
  const sourceCode = "#include <iostream>\nint main() { std::cout << \"Hello World\\n\"; return 0; }";

  try {
    const response = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code: sourceCode,
        compiler: 'gcc-head',
        stdin: ""
      })
    });

    const result = await response.json();
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("Fetch error", err);
  }
}

testWandbox();

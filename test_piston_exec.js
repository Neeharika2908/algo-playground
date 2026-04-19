const PISTON_VERSIONS = {
  'cpp': '10.2.0',
  'c++': '10.2.0',
};

async function testExecute() {
  const sourceCode = "#include <iostream>\nint main() { std::cout << \"Hello World\\n\"; return 0; }";
  const language = 'c++'; // let's try exactly 'c++'
  const version = PISTON_VERSIONS[language] || '*';

  try {
    const response = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language: language,
        version: version,
        files: [
          {
            content: sourceCode
          }
        ],
        stdin: ""
      })
    });

    const result = await response.json();
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("Fetch error", err);
  }
}

testExecute();

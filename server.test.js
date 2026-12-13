const test = require("node:test");
const assert = require("node:assert");
const http = require("http");
const { requestHandler } = require("./server");

test("GET / responds with 200 and greeting", async () => {
  const server = http.createServer(requestHandler);
  await new Promise((resolve) => server.listen(0, resolve));

  const { port } = server.address();
  const res = await fetch(`http://localhost:${port}`);
  const body = await res.text();

  assert.strictEqual(res.status, 200);
  assert.match(body, /Hello from Node\.js in Docker/);

  await new Promise((resolve) => server.close(resolve));
});

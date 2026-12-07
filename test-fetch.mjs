async function test() {
  try {
    const res = await fetch("http://localhost:3000/", { signal: AbortSignal.timeout(10000) });
    console.log("Status:", res.status);
    console.log("OK:", res.ok);
  } catch (e) {
    console.log("Error:", e.message);
  }
}
test();

// Submit only verified, live URLs from the Colorstrology domain.
const key = process.env.INDEXNOW_KEY;
if (!key || !/^indexnow-[a-f0-9]{48}$/.test(key)) {
  console.error("Set INDEXNOW_KEY privately before running this command.");
  process.exit(1);
}
const origin = "https://colorstrology.ru";
const urls = [...new Set(process.argv.slice(2).map(value => {
  const url = new URL(value, origin);
  if (url.origin !== origin || url.username || url.password || url.search || url.hash) {
    throw new Error("Use canonical URLs on https://colorstrology.ru only.");
  }
  return url.href;
}))];
if (urls.length === 0 || urls.length > 10000) {
  throw new Error("Provide 1–10000 unique URLs (full URLs or paths).");
}
const keyLocation = origin + "/" + key + ".txt";
const confirmation = await fetch(keyLocation, { redirect: "error", signal: AbortSignal.timeout(15000) });
if (!confirmation.ok || (await confirmation.text()).trim() !== key) {
  throw new Error("The verification file is not live. Configure the production variable and deploy first.");
}
// Avoid accidentally notifying search about paths which have not been published.
for (const url of urls) {
  const result = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  if (result.status !== 200) throw new Error("Not live (HTTP " + result.status + "): " + url);
  await result.body?.cancel();
}
const response = await fetch("https://yandex.com/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "colorstrology.ru", key, keyLocation, urlList: urls }),
  redirect: "error",
  signal: AbortSignal.timeout(20000),
});
console.log("IndexNow HTTP " + response.status + "; URLs: " + urls.length);
if (response.status === 202) console.log("Accepted; key validation pending. This is not confirmation of indexing.");
else if (response.status === 200) console.log("Notification accepted. This is not confirmation of indexing.");
else process.exitCode = 1;

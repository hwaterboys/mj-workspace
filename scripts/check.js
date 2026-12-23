#!/usr/bin/env node
"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "projects.json"), "utf8"));
const PORT = 4174;
const SLOT = path.join(ROOT, "authenticallyyou");

function request(urlPath, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: PORT,
        path: urlPath,
        method: options.method || "GET",
        headers: options.headers || {}
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks)
          });
        });
      }
    );
    req.on("error", reject);
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await request("/");
      if (res.status === 200) return;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("Server did not start");
}

function writeFixture() {
  const backup = fs.mkdtempSync(path.join(os.tmpdir(), "ay-slot-"));
  fs.cpSync(SLOT, backup, { recursive: true });
  fs.rmSync(SLOT, { recursive: true, force: true });
  fs.mkdirSync(path.join(SLOT, "assets"), { recursive: true });
  fs.mkdirSync(path.join(SLOT, "models"), { recursive: true });
  fs.mkdirSync(path.join(SLOT, "about"), { recursive: true });

  fs.writeFileSync(
    path.join(SLOT, "index.html"),
    "<!DOCTYPE html><title>Authentically You export</title><h1>Authentically You export</h1>"
  );
  fs.writeFileSync(
    path.join(SLOT, "about", "index.html"),
    "<!DOCTYPE html><title>About</title><h1>About Authentically You</h1>"
  );
  fs.writeFileSync(path.join(SLOT, "assets", "index-AbCdEf.js"), "console.log('vite asset');");
  fs.writeFileSync(path.join(SLOT, "models", "face.onnx"), Buffer.alloc(1024 * 1024, 7));

  return backup;
}

function restoreFixture(backup) {
  fs.rmSync(SLOT, { recursive: true, force: true });
  fs.cpSync(backup, SLOT, { recursive: true });
  fs.rmSync(backup, { recursive: true, force: true });
}

async function main() {
  const child = spawn(process.execPath, ["server.js"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" },
    stdio: ["ignore", "pipe", "pipe"]
  });

  try {
    await waitForServer();

    const home = await request("/");
    const homeBody = home.body.toString("utf8");
    assert(home.status === 200, "Homepage should return 200");
    assert(homeBody.includes("MJ Workspace"), "Homepage should include the brand");
    assert(homeBody.includes("Projects in progress"), "Homepage should include projects section");
    assert(homeBody.includes("Live websites"), "Homepage should include live websites section");

    for (const project of config.projects) {
      assert(homeBody.includes(`href="/${project.slug}/"`), `Homepage should link to /${project.slug}/`);
      assert(homeBody.includes(project.name), `Homepage should show ${project.name}`);
      assert(fs.existsSync(path.join(ROOT, project.slug, "index.html")), `Missing slot for ${project.slug}`);

      const slashless = await request(`/${project.slug}`);
      assert(slashless.status === 301, `/${project.slug} should redirect to the trailing slash`);
      assert(slashless.headers.location === `/${project.slug}/`, `/${project.slug} should land on /${project.slug}/`);

      const page = await request(`/${project.slug}/`);
      assert(page.status === 200, `/${project.slug}/ should return 200`);
      assert(
        page.body.toString("utf8").toLowerCase().includes(project.name.toLowerCase()),
        `/${project.slug}/ should show the project name`
      );

      const mixed = `/${project.slug.replace(/[a-z]/, (ch) => ch.toUpperCase())}`;
      if (mixed !== `/${project.slug}`) {
        const redirect = await request(mixed);
        assert(redirect.status === 301, `${mixed} should redirect to the canonical path`);
        assert(redirect.headers.location === `/${project.slug}/`, `${mixed} should land on /${project.slug}/`);
      }
    }

    const example = await request("/AuthenticallyYou");
    assert(example.status === 301, "/AuthenticallyYou should redirect");
    assert(example.headers.location === "/authenticallyyou/", "/AuthenticallyYou should go to /authenticallyyou/");

    for (const site of config.liveSites) {
      assert(homeBody.includes(site.name), `Homepage should show ${site.name}`);
      assert(homeBody.includes(`href="${site.externalUrl}"`), `Homepage should link to ${site.externalUrl}`);
      assert(homeBody.includes('target="_blank"'), "Live tiles should open in a new tab");
    }

    const missing = await request("/does-not-exist");
    assert(missing.status === 404, "Unknown paths should 404");

    const slotIndex = fs.readFileSync(path.join(SLOT, "index.html"), "utf8");
    const realExport = !slotIndex.includes("placeholder-body");

    if (realExport) {
      const slashless = await request("/authenticallyyou");
      assert(slashless.status === 301, "/authenticallyyou should redirect to the trailing slash");
      assert(slashless.headers.location === "/authenticallyyou/", "/authenticallyyou should land on /authenticallyyou/");

      const exportHome = await request("/authenticallyyou/");
      assert(exportHome.status === 200, "Dropped export index should return 200");
      assert(exportHome.body.toString("utf8").includes("Authentically You"), "Dropped export should be served as-is");

      for (const route of ["/authenticallyyou/color/", "/authenticallyyou/guides/", "/authenticallyyou/privacy/"]) {
        const deep = await request(route);
        assert(deep.status === 200, `${route} should return 200`);
        assert(deep.body.toString("utf8").includes("<html"), `${route} should serve prerendered HTML`);
      }

      const spa = await request("/authenticallyyou/session/today");
      assert(spa.status === 200, "Unknown client route should fall back to the SPA shell");
      assert(spa.body.toString("utf8").includes('id="root"'), "SPA fallback should serve the export shell");

      const asset = await request("/authenticallyyou/assets/index-pEscnAdA.js");
      assert(asset.status === 200, "Hashed JS asset should be served");
      assert(asset.headers["content-type"].includes("javascript"), "Hashed JS should use a JavaScript content type");

      const mixedAsset = await request("/AuthenticallyYou/assets/index-pEscnAdA.js");
      assert(mixedAsset.status === 301, "Mixed-case project path should redirect");
      assert(
        mixedAsset.headers.location === "/authenticallyyou/assets/index-pEscnAdA.js",
        "Redirect should lowercase only the project slug"
      );

      const modelPath = "/authenticallyyou/models/face_landmarker.task";
      const model = await request(modelPath);
      assert(model.status === 200, "Model file should return 200");
      assert(model.body.length === fs.statSync(path.join(SLOT, "models", "face_landmarker.task")).size, "Model file should be served in full");

      const ranged = await request(modelPath, { headers: { Range: "bytes=0-15" } });
      assert(ranged.status === 206, "Model file should support byte ranges");
      assert(ranged.body.length === 16, "Range response should return the requested bytes");

      const wasm = await request("/authenticallyyou/mediapipe/wasm/vision_wasm_internal.wasm");
      assert(wasm.status === 200, "WASM runtime should return 200");
      assert(wasm.headers["content-type"] === "application/wasm", "WASM should use application/wasm");

      const missingAsset = await request("/authenticallyyou/assets/missing.js");
      assert(missingAsset.status === 404, "Missing assets should 404 instead of falling back to index.html");
    } else {
      const backup = writeFixture();
      try {
        const exportHome = await request("/authenticallyyou/");
        assert(exportHome.status === 200, "Dropped export index should return 200");
        assert(exportHome.body.toString("utf8").includes("Authentically You export"), "Dropped export should be served as-is");

        const deep = await request("/authenticallyyou/about/");
        assert(deep.status === 200, "Prerendered deep link should return 200");
        assert(deep.body.toString("utf8").includes("About Authentically You"), "Prerendered deep link should serve its own HTML");

        const spa = await request("/authenticallyyou/session/today");
        assert(spa.status === 200, "Unknown client route should fall back to the export index");
        assert(spa.body.toString("utf8").includes("Authentically You export"), "SPA fallback should serve the export index.html");

        const asset = await request("/authenticallyyou/assets/index-AbCdEf.js");
        assert(asset.status === 200, "Mixed-case hashed asset should be served");
        assert(asset.body.toString("utf8").includes("vite asset"), "Hashed asset contents should be unchanged");

        const mixedAsset = await request("/AuthenticallyYou/assets/index-AbCdEf.js");
        assert(mixedAsset.status === 301, "Mixed-case project path should redirect");
        assert(
          mixedAsset.headers.location === "/authenticallyyou/assets/index-AbCdEf.js",
          "Redirect should lowercase only the project slug"
        );

        const model = await request("/authenticallyyou/models/face.onnx");
        assert(model.status === 200, "Model file should return 200");
        assert(model.headers["content-type"] === "application/octet-stream", "Model file should use a binary content type");
        assert(model.body.length === 1024 * 1024, "Model file should be served in full");

        const ranged = await request("/authenticallyyou/models/face.onnx", {
          headers: { Range: "bytes=0-15" }
        });
        assert(ranged.status === 206, "Model file should support byte ranges");
        assert(ranged.body.length === 16, "Range response should return the requested bytes");

        const missingAsset = await request("/authenticallyyou/assets/missing.js");
        assert(missingAsset.status === 404, "Missing assets should 404 instead of falling back to index.html");
      } finally {
        restoreFixture(backup);
      }
    }

    console.log("All checks passed.");
  } finally {
    child.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});

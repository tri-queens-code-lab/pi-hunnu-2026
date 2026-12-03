// Restore the official Pi 1.5.2 model snapshot without regenerating live catalogs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const version = "1.5.2";
const expectedHash = "da14b72e5d674959b64fc541e4a9241ac9fcdfa243431479119d3edb598b2231";
const url = `https://github.com/earendil-works/pi/releases/download/v${version}/pi-${version}-source.tar.gz`;
const packageJson = JSON.parse(await readFile(join(repo, "packages/ai/package.json"), "utf8"));
if (packageJson.version !== version) throw new Error("Update the course snapshot pin before building another Pi version.");

let archive;
if (process.argv[2]) {
	archive = await readFile(resolve(process.argv[2]));
} else {
	console.log(`Downloading official Pi ${version} source snapshot: ${url}`);
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Snapshot download failed: HTTP ${response.status}`);
	archive = Buffer.from(await response.arrayBuffer());
}
const actualHash = createHash("sha256").update(archive).digest("hex");
if (actualHash !== expectedHash) throw new Error(`Snapshot checksum mismatch: ${actualHash}`);

const temporaryDirectory = await mkdtemp(join(tmpdir(), "pi-course-models-"));
try {
	await writeFile(join(temporaryDirectory, "source.tar.gz"), archive);
	const dataDirectory = join(repo, "packages/ai/src/providers/data");
	await mkdir(dataDirectory, { recursive: true });
	// Only the verified archive's JSON data is extracted; downloaded source code is not executed.
	// A relative archive name also avoids GNU tar interpreting Windows C: as a remote host.
	execFileSync(
		"tar",
		[
			"-xzf", "source.tar.gz", "--strip-components=6", "-C", dataDirectory,
			`pi-${version}/packages/ai/src/providers/data`,
		],
		{ cwd: temporaryDirectory, stdio: "inherit" },
	);
	execFileSync(process.execPath, ["packages/ai/scripts/check-model-data.ts"], { cwd: repo, stdio: "inherit" });
	console.log(`Restored official Pi ${version} model data; archive SHA-256 ${actualHash}`);
} finally {
	// This directory is exclusively owned by the mkdtemp call above.
	await rm(temporaryDirectory, { recursive: true, force: true });
}

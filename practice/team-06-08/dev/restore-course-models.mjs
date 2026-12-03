// Restore the group's verified course model data without regenerating live catalogs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const version = "1.5.2";
const expectedHash = "ef613ea45a04bcfdc6362d671adb7581b5039219ff1372084c0df689e84f762f";
const url = "https://github.com/tri-queens-code-lab/pi-hunnu-2026/releases/download/course-model-data-20261123/course-model-data-20261123.tar.gz";
const packageJson = JSON.parse(await readFile(join(repo, "packages/ai/package.json"), "utf8"));
if (packageJson.version !== version) throw new Error("Update the course snapshot pin before building another Pi version.");

let archive;
if (process.argv[2]) {
	archive = await readFile(resolve(process.argv[2]));
} else {
	console.log(`Downloading verified course model snapshot: ${url}`);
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
			"-xzf", "source.tar.gz", "--strip-components=2", "-C", dataDirectory,
			"course-model-data/providers",
		],
		{ cwd: temporaryDirectory, stdio: "inherit" },
	);
	execFileSync(process.execPath, ["packages/ai/scripts/check-model-data.ts"], { cwd: repo, stdio: "inherit" });
	console.log(`Restored course model data for Pi ${version}; archive SHA-256 ${actualHash}`);
} finally {
	// This directory is exclusively owned by the mkdtemp call above.
	await rm(temporaryDirectory, { recursive: true, force: true });
}

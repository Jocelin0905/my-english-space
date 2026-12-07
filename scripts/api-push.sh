#!/usr/bin/env bash
# 当 git push 被代理阻断时，用 GitHub Git Data API 提交一个 commit。
# 差异计算不依赖本地 git 对象（远端 commit 可能没 fetch 下来），
# 而是把远端 tree 的 blob sha 与本地文件的 git hash-object 逐一对齐。
set -euo pipefail

GH="/c/Program Files/GitHub CLI/gh.exe"
REPO="Jocelin0905/my-english-space"
BRANCH="main"

cd "$(dirname "$0")/.."

head_sha=$("$GH" api "repos/$REPO/git/ref/heads/$BRANCH" --jq .object.sha)
base_tree=$("$GH" api "repos/$REPO/git/commits/$head_sha" --jq .tree.sha)
echo "remote head=$head_sha  tree=$base_tree"

# 远端每个文件的 blob sha
remote_json=$("$GH" api "repos/$REPO/git/trees/$base_tree?recursive=1")

# 本地文件的 blob sha（统一 LF，和上传时保持一致）
local_json=$(
  while IFS= read -r f; do
    [ -f "$f" ] || continue
    sha=$(sed 's/\r$//' "$f" | git hash-object --stdin)
    printf '%s\t%s\n' "$f" "$sha"
  done < <(git ls-files)
)

# node 负责比对：差异清单写到临时文件，变更明细打到 stderr
node -e '
  const fs = require("fs");
  const [remoteRaw, localRaw, out] = process.argv.slice(1);
  const remote = new Map();
  for (const e of JSON.parse(remoteRaw).tree) if (e.type === "blob") remote.set(e.path, e.sha);
  const local = new Map();
  for (const line of localRaw.split("\n")) {
    if (!line.trim()) continue;
    const [p, s] = line.split("\t");
    local.set(p, s);
  }
  const changed = [];
  for (const [p, s] of local) if (remote.get(p) !== s) { changed.push({ path: p, deleted: false }); console.error("  M " + p); }
  for (const p of remote.keys()) if (!local.has(p)) { changed.push({ path: p, deleted: true }); console.error("  D " + p); }
  fs.writeFileSync(out, JSON.stringify(changed));
' "$remote_json" "$local_json" /tmp/changed.json

if [ "$(cat /tmp/changed.json)" = "[]" ]; then
  echo "没有差异，跳过"
  exit 0
fi

# 远端没有的 blob 必须先创建，不能直接引用本地 hash
: > /tmp/blobs.tsv
while IFS=$'\t' read -r p deleted; do
  [ "$deleted" = "true" ] && continue
  payload=$(node -e '
    const fs = require("fs");
    const body = fs.readFileSync(process.argv[1], "utf8").replace(/\r\n/g, "\n");
    process.stdout.write(JSON.stringify({ content: Buffer.from(body, "utf8").toString("base64"), encoding: "base64" }));
  ' "$p")
  blob=$(printf '%s' "$payload" | "$GH" api "repos/$REPO/git/blobs" --input - --jq .sha)
  printf '%s\t%s\n' "$p" "$blob" >> /tmp/blobs.tsv
done < <(node -e '
  const list = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  for (const c of list) process.stdout.write(c.path + "\t" + String(c.deleted) + "\n");
' /tmp/changed.json)

entries=$(node -e '
  const fs = require("fs");
  const list = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const blobs = new Map();
  for (const line of fs.readFileSync(process.argv[2], "utf8").split("\n")) {
    if (!line.trim()) continue;
    const [p, s] = line.split("\t");
    blobs.set(p, s);
  }
  const tree = list.map((c) => ({ path: c.path, mode: "100644", type: "blob", sha: c.deleted ? null : blobs.get(c.path) }));
  process.stdout.write(JSON.stringify(tree));
' /tmp/changed.json /tmp/blobs.tsv)

tree_payload=$(node -e 'process.stdout.write(JSON.stringify({base_tree:process.argv[1],tree:JSON.parse(process.argv[2])}))' "$base_tree" "$entries")
new_tree=$(printf '%s' "$tree_payload" | "$GH" api "repos/$REPO/git/trees" --input - --jq .sha)
echo "new tree=$new_tree"

msg=$(git log -1 --format=%B HEAD)
commit_payload=$(node -e '
  const [msg, tree, parent] = process.argv.slice(1);
  process.stdout.write(JSON.stringify({ message: msg, tree, parents: [parent] }));
' "$msg" "$new_tree" "$head_sha")
new_commit=$(printf '%s' "$commit_payload" | "$GH" api "repos/$REPO/git/commits" --input - --jq .sha)

printf '{"sha":"%s","force":false}' "$new_commit" | "$GH" api -X PATCH "repos/$REPO/git/refs/heads/$BRANCH" --input - --jq .object.sha >/dev/null
echo "pushed: https://github.com/$REPO/commit/$new_commit"

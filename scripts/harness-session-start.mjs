#!/usr/bin/env node
import { basename } from "path";
import { existsSync } from "fs";
import { spawnSync } from "child_process";

export function rulesText(repo, env = process.env, exists = existsSync) {
  const header = `HARNESS ${repo} (luật chung BlueSkyz, đọc lại sau mỗi lần nén ngữ cảnh):`;
  const list = [
    "1 Việc tay chân (code, test, sửa chữ, kịch bản, kể cả việc nhỏ) giao sgps harness; Claude chỉ chia việc, gác cổng, kiểm.",
    "2 Mỗi phiên tự gõ tối đa khoảng 150 dòng code; quá hạn thì hook từ chối Edit/Write, giao harness rồi áp bản nháp (mỗi bản nháp harness nâng hạn thêm 300 dòng). Việc tiền, đăng nhập, bảo mật, riêng tư do lead viết.",
    "3 Commit trên 30 dòng code cần `Drafted-by: <pool> <id>` hoặc `No-Go: <loại> <lý do>`; `No-Go: money` chỉ hợp lệ khi diff thật sự chạm đường dẫn tiền (payment, billing, invoice, refund, pricing, ledger...).",
    "4 Không đọc, chép hay gửi secret, token, dữ liệu khách ra model ngoài.",
    "5 Báo Tony bằng tiếng Việt đơn giản, giờ GMT+7, việc dở kèm ETA; thiếu key, pool hay quyền thì báo ngay trong lượt đó, không lặng lẽ chuyển sang Claude trả tiền.",
  ].join("\n");

  const n = [1, 2, 3].reduce(
    (c, i) => c + (env[`OPENCODE_GO_API_KEY_${i}`]?.trim() ? 1 : 0),
    0,
  );
  const mistral = env.MISTRAL_API_KEY?.trim() ? "có" : "THIẾU";
  const groq = env.GROQ_API_KEY?.trim() ? "có" : "THIẾU";

  const dirs = [env.SGPS_CORE_DIR, "/home/user/sgps-core"].filter(Boolean);
  let corePath = "KHÔNG THẤY";
  for (const d of dirs) {
    const file = `${d}/tools/harness/finops/go_first.py`;
    if (exists(file)) {
      corePath = d;
      break;
    }
  }

  const status = `Khóa worker: Go ${n}/3, Mistral ${mistral}, Groq ${groq}; harness sgps-core: ${corePath}`;
  return `${header}\n${list}\n${status}`;
}

/** AMG 1.3: the log index opens every session (stdlib only, no graph, no model call). */
export function memoryIndexText(
  run = () =>
    spawnSync("python3", ["scripts/sgps_memory.py", "index", "-n", "40"], {
      encoding: "utf8",
      timeout: 10000,
    }),
) {
  try {
    const r = run();
    const out = String(r.stdout ?? "").trim();
    return r.status === 0 && out
      ? out
      : "không đọc được mục lục (chạy `python3 scripts/sgps_memory.py index`)";
  } catch (e) {
    return `không đọc được mục lục (${e.message})`;
  }
}

function main() {
  try {
    const env = process.env;
    const repo = basename(env.CLAUDE_PROJECT_DIR ?? process.cwd());
    const text = `${rulesText(repo, env)}
Mục lục trí nhớ dự án (đọc trước, đối chiếu repo trước khi làm theo). Mất ngữ cảnh hoặc sắp hỏi lại một việc đã chốt: chạy 'python3 scripts/sgps_memory.py find <từ khóa>' trước. Chốt một quyết định: 'sgps_memory.py add':
${memoryIndexText()}`;
    if (process.argv.includes("--text")) {
      console.log(text);
    } else {
      console.log(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "SessionStart",
            additionalContext: text,
          },
        }),
      );
    }
  } catch {
    // a broken hook must never block a session
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();

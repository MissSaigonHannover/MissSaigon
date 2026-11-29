"""Claude Code PostToolUse hook: after an edit to a .js or .py file, refresh the graphify code graph.
Runs `python -m graphify update .` (AST only, no LLM, ~2 s). Prints nothing, so it costs no model tokens."""
import json, subprocess, sys
from pathlib import Path

try:
    data = json.load(sys.stdin)
    f = (data.get("tool_input") or {}).get("file_path") or (data.get("tool_response") or {}).get("filePath") or ""
except Exception:
    sys.exit(0)
if Path(f).suffix.lower() in (".js", ".py") and "graphify-out" not in f:
    root = Path(__file__).resolve().parents[2]
    subprocess.run([sys.executable, "-m", "graphify", "update", "."], cwd=root,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)

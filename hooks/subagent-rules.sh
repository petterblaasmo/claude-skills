#!/bin/sh
# Helper agents only take context as JSON, so wrap the rules file instead of keeping a second copy of it.
awk '
  BEGIN { printf "{\"hookSpecificOutput\":{\"hookEventName\":\"SubagentStart\",\"additionalContext\":\"" }
  { gsub(/\\/, "\\\\"); gsub(/"/, "\\\""); gsub(/\t/, "\\t"); gsub(/\r/, ""); printf "%s\\n", $0 }
  END { print "\"}}" }
' "$(dirname "$0")/../rules/speed.md"

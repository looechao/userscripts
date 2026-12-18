#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
label=com.looechao.userscripts
agents="$HOME/Library/LaunchAgents"
mkdir -p "$agents"
plist="$agents/$label.plist"
python3 - "$plist" "$label" "$(command -v node)" "$PWD/tools/serve.mjs" "$(dirname "$(command -v git)")" <<'PY'
import plistlib, sys
_, file, label, node, server, gitdir = sys.argv
with open(file, 'wb') as out:
    plistlib.dump(dict(Label=label, ProgramArguments=[node, server],
                       EnvironmentVariables=dict(PATH=gitdir+':/usr/bin:/bin'),
                       RunAtLoad=True, KeepAlive=True), out)
PY
domain="gui/$(id -u)"
launchctl bootout "$domain/$label" 2>/dev/null || true
launchctl bootstrap "$domain" "$plist"

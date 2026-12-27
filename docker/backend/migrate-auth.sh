#!/bin/sh
set -eu

echo "Running Better Auth database migrations..."
./node_modules/.bin/better-auth migrate --config ./dist/index.js --yes

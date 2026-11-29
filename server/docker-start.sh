#!/bin/sh
# Container start: create the tables, then run the API.
# With arguments, run that command instead, for example: sh docker-start.sh npm run seed
set -e

# Without a JWT_SECRET, use a random one. Logins then end when the container restarts.
if [ -z "$JWT_SECRET" ]; then
  JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
  export JWT_SECRET
fi

if [ "$#" -gt 0 ]; then
  exec "$@"
fi

npm run --silent migrate
exec node dist/server.js

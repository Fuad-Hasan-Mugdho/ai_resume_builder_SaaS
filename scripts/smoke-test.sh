#!/usr/bin/env sh
set -eu

API="${API_URL:-http://localhost:4000/api}"
EMAIL="smoke-$(date +%s)@resumeai.local"
PASSWORD="SmokePass123!"

echo "Checking health..."
curl -fsS "$API/health" >/dev/null

echo "Registering test user..."
REGISTER=$(curl -fsS -H 'Content-Type: application/json' -d "{\"name\":\"Smoke User\",\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" "$API/auth/register")
TOKEN=$(printf '%s' "$REGISTER" | sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p')
USER_ID=$(printf '%s' "$REGISTER" | sed -n 's/.*"user":{"id":"\([^"]*\)".*/\1/p')
test -n "$TOKEN"
test -n "$USER_ID"

AUTH="Authorization: Bearer $TOKEN"
echo "Checking dashboard and templates..."
curl -fsS -H "$AUTH" "$API/dashboard" >/dev/null
curl -fsS "$API/templates" >/dev/null
curl -fsS -X PATCH -H "$AUTH" -H 'Content-Type: application/json' -d '{"name":"Smoke User Updated"}' "$API/auth/profile" >/dev/null

echo "Creating resume..."
RESUME=$(curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d '{"title":"Smoke Resume","resumeDataJson":{"summary":"Engineer","skills":["TypeScript"]}}' "$API/resumes")
RESUME_ID=$(printf '%s' "$RESUME" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
test -n "$RESUME_ID"

echo "Confirming unpaid CV export is blocked..."
UNPAID_STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST -H "$AUTH" "$API/resumes/$RESUME_ID/export-authorize")
test "$UNPAID_STATUS" = "403"

echo "Submitting manual ৳20 payment..."
TRX="SMOKE$(date +%s)"
PAYMENT=$(curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d "{\"resumeId\":\"$RESUME_ID\",\"provider\":\"BKASH\",\"senderNumber\":\"01700000000\",\"transactionId\":\"$TRX\"}" "$API/payments/manual")
PAYMENT_ID=$(printf '%s' "$PAYMENT" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
test -n "$PAYMENT_ID"

echo "Confirming pending payment still blocks export..."
PENDING_STATUS=$(curl -sS -o /dev/null -w '%{http_code}' -X POST -H "$AUTH" "$API/resumes/$RESUME_ID/export-authorize")
test "$PENDING_STATUS" = "403"

echo "Approving payment as admin..."
ADMIN=$(curl -fsS -H 'Content-Type: application/json' -d '{"email":"admin@resumeai.local","password":"ResumeAI-Admin-2026"}' "$API/auth/login")
ADMIN_TOKEN=$(printf '%s' "$ADMIN" | sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p')
test -n "$ADMIN_TOKEN"
ADMIN_AUTH="Authorization: Bearer $ADMIN_TOKEN"
curl -fsS -X PATCH -H "$ADMIN_AUTH" -H 'Content-Type: application/json' -d '{"status":"APPROVED"}' "$API/admin/manual-payments/$PAYMENT_ID" >/dev/null
curl -fsS -H "$ADMIN_AUTH" "$API/admin/analytics" >/dev/null
curl -fsS -H "$ADMIN_AUTH" "$API/admin/content" >/dev/null

echo "Authorizing paid PDF export..."
curl -fsS -X POST -H "$AUTH" "$API/resumes/$RESUME_ID/export-authorize" >/dev/null
echo "Confirming repeat download during active access..."
curl -fsS -X POST -H "$AUTH" "$API/resumes/$RESUME_ID/export-authorize" >/dev/null

echo "Checking local ATS engine..."
curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d '{"resumeText":"Summary skills TypeScript experience education projects","jobDescription":"TypeScript NestJS PostgreSQL API development"}' "$API/ai/ats-check" >/dev/null
curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d '{"jobRole":"Backend Engineer","years":"3","skills":"TypeScript, PostgreSQL","language":"en"}' "$API/ai/generate-summary" >/dev/null
curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d '{"bullet":"maintained web applications","jobRole":"Backend Engineer"}' "$API/ai/enhance-bullet" >/dev/null
curl -fsS -H "$AUTH" -H 'Content-Type: application/json' -d '{"jobRole":"Backend Engineer","currentSkills":"TypeScript"}' "$API/ai/recommend-skills" >/dev/null

echo "Deleting test resume..."
curl -fsS -X DELETE -H "$AUTH" "$API/resumes/$RESUME_ID" >/dev/null

echo "Checking admin-assisted secure password reset..."
RESET=$(curl -fsS -X POST -H "$ADMIN_AUTH" "$API/admin/users/$USER_ID/reset-token")
RESET_TOKEN=$(printf '%s' "$RESET" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
test -n "$RESET_TOKEN"
NEW_PASSWORD="SmokePass456!"
curl -fsS -H 'Content-Type: application/json' -d "{\"token\":\"$RESET_TOKEN\",\"newPassword\":\"$NEW_PASSWORD\"}" "$API/auth/reset-password" >/dev/null
curl -fsS -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"password\":\"$NEW_PASSWORD\"}" "$API/auth/login" >/dev/null
echo "Smoke test passed."

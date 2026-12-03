#!/usr/bin/env sh
# End-to-end API smoke test against the running stack.
# Usage: ADMIN_PASSWORD=... sh scripts/smoke-test.sh   (or: make smoke)
set -eu

API="${API_URL:-http://localhost:3001/api}"
ORIGIN="${ORIGIN:-http://localhost:3001}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@resumeai.local}"
: "${ADMIN_PASSWORD:?Set ADMIN_PASSWORD}"
EMAIL="smoke-$(date +%s)@resumeai.local"
PASSWORD="SmokePass123"
WORK=$(mktemp -d)
USER_JAR="$WORK/user"
ADMIN_JAR="$WORK/admin"
PDF="$WORK/cv.pdf"
cleanup() { rm -f "$USER_JAR" "$ADMIN_JAR" "$PDF"; rmdir "$WORK" 2>/dev/null || true; }
trap cleanup EXIT

req() { jar=$1; shift; curl -fsS -b "$jar" -c "$jar" -H "Origin: $ORIGIN" -H 'Content-Type: application/json' "$@"; }
code() { jar=$1; shift; curl -sS -o /dev/null -w '%{http_code}' -b "$jar" -c "$jar" -H "Origin: $ORIGIN" -H 'Content-Type: application/json' "$@"; }
field() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" | head -n1; }

echo "1. Health & config"
curl -fsS "$API/health" >/dev/null
curl -fsS "$API/config" | grep -q '"price"'

echo "2. Register (session cookie)"
req "$USER_JAR" -d "{\"name\":\"Smoke User\",\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" "$API/auth/register" >/dev/null
req "$USER_JAR" "$API/auth/me" | grep -q "$EMAIL"
req "$USER_JAR" "$API/dashboard" >/dev/null

echo "3. Create resume"
RESUME_ID=$(req "$USER_JAR" -d '{"title":"Smoke Resume","templateId":"modern"}' "$API/resumes/blank" | field id)
test -n "$RESUME_ID"
req "$USER_JAR" -X PUT -d '{"resumeDataJson":{"personal":{"fullName":"Smoke User","headline":"Backend Engineer","email":"smoke@example.com"},"summary":"Backend engineer.","skills":[{"id":"s1","name":"Core","items":["TypeScript","PostgreSQL"]}]}}' "$API/resumes/$RESUME_ID" >/dev/null

echo "4. Writing assistant"
req "$USER_JAR" -d "{\"resumeId\":\"$RESUME_ID\",\"jobRole\":\"Backend Engineer\"}" "$API/ai/summary" | grep -q summaries
req "$USER_JAR" -d '{"text":"worked on the api","jobRole":"Backend Engineer"}' "$API/ai/enhance-bullet" | grep -q variants
req "$USER_JAR" -d "{\"resumeId\":\"$RESUME_ID\",\"jobDescription\":\"TypeScript NestJS PostgreSQL API development\"}" "$API/ai/ats" | grep -q overallScore
req "$USER_JAR" -d "{\"resumeId\":\"$RESUME_ID\",\"tone\":\"professional\",\"jobTitle\":\"Backend Engineer\",\"companyName\":\"Acme\"}" "$API/ai/cover-letter" | grep -q content

echo "5. Unpaid PDF is blocked"
test "$(code "$USER_JAR" "$API/resumes/$RESUME_ID/pdf")" = "403"

echo "6. Submit payment"
TRX="SMOKE$(date +%s)"
PAYMENT_ID=$(req "$USER_JAR" -d "{\"resumeId\":\"$RESUME_ID\",\"provider\":\"BKASH\",\"senderNumber\":\"01700000000\",\"transactionId\":\"$TRX\"}" "$API/payments/manual" | field id)
test -n "$PAYMENT_ID"
test "$(code "$USER_JAR" "$API/resumes/$RESUME_ID/pdf")" = "403"

echo "7. Admin approves"
req "$ADMIN_JAR" -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" "$API/auth/login" >/dev/null
req "$ADMIN_JAR" -X PATCH -d '{"status":"APPROVED"}' "$API/admin/manual-payments/$PAYMENT_ID" >/dev/null
req "$ADMIN_JAR" "$API/admin/analytics" >/dev/null
test "$(code "$USER_JAR" "$API/admin/analytics")" = "403"

echo "8. Paid PDF downloads"
curl -fsS -b "$USER_JAR" -o "$PDF" "$API/resumes/$RESUME_ID/pdf"
head -c 4 "$PDF" | grep -q '%PDF'

echo "9. Logout"
req "$USER_JAR" -X POST "$API/auth/logout" >/dev/null
test "$(code "$USER_JAR" "$API/auth/me")" = "401"

echo "All smoke tests passed"

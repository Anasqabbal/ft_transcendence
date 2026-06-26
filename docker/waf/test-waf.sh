#!/bin/bash

BASE_URL="https://localhost:8443"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "========================================="
echo "  WAF Automated Security Test"
echo "========================================="
echo ""

# Function to test attack patterns
test_attack() {
    local name="$1"
    local url="$2"
    
    status=$(curl -k -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$status" = "403" ] || [ "$status" = "400" ]; then
        echo -e "${GREEN}✓${NC} $name: BLOCKED ($status)"
        return 0
    else
        echo -e "${RED}✗${NC} $name: NOT BLOCKED ($status)"
        return 1
    fi
}
# Function to test legitimate traffic
test_legit() {
    local name="$1"
    local url="$2"
    
    status=$(curl -k -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$status" != "403" ]; then
        echo -e "${GREEN}✓${NC} $name: ALLOWED ($status)"
        return 0
    else
        echo -e "${RED}✗${NC} $name: BLOCKED (should allow)"
        return 1
    fi
}

passed=0
failed=0

echo "--- Legitimate Traffic Tests ---"
test_legit "Homepage" "$BASE_URL/" && ((passed++)) || ((failed++))
test_legit "API endpoint" "$BASE_URL/api/me" && ((passed++)) || ((failed++))
test_legit "Static files" "$BASE_URL/_next/static/test.js" && ((passed++)) || ((failed++))
echo ""

echo "--- SQL Injection Tests ---"
test_attack "SQL: OR statement" "$BASE_URL/?id=1' OR '1'='1" && ((passed++)) || ((failed++))
test_attack "SQL: UNION" "$BASE_URL/?id=1' UNION SELECT NULL--" && ((passed++)) || ((failed++))
test_attack "SQL: Comment" "$BASE_URL/?user=admin'--" && ((passed++)) || ((failed++))
echo ""

echo "--- XSS Tests ---"
test_attack "XSS: Script tag" "$BASE_URL/?q=<script>alert(1)</script>" && ((passed++)) || ((failed++))
test_attack "XSS: Event handler" "$BASE_URL/?x=<img src=x onerror=alert(1)>" && ((passed++)) || ((failed++))
test_attack "XSS: JavaScript protocol" "$BASE_URL/?url=javascript:alert(1)" && ((passed++)) || ((failed++))
echo ""

echo "--- Command Injection Tests ---"
test_attack "CMD: Semicolon" "$BASE_URL/?cmd=test;ls" && ((passed++)) || ((failed++))
test_attack "CMD: Pipe" "$BASE_URL/?cmd=test|cat /etc/passwd" && ((passed++)) || ((failed++))
echo ""

echo "--- Path Traversal Tests ---"
test_attack "Path: Dot-dot-slash" "$BASE_URL/../../etc/passwd" && ((passed++)) || ((failed++))
test_attack "Path: Encoded" "$BASE_URL/?file=%2e%2e%2fetc%2fpasswd" && ((passed++)) || ((failed++))
echo ""

echo "========================================="
echo -e "Results: ${GREEN}$passed passed${NC}, ${RED}$failed failed${NC}"
echo "========================================="

if [ $failed -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed!${NC}"
    exit 1
fi
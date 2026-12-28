#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/backend"
mvn clean package -DskipTests
echo "BUILD SUCCESS"

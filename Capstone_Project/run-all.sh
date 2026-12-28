#!/usr/bin/env bash
# Run all ShopKart backend services in background (logs in ./logs)
set -e
cd "$(dirname "$0")"
mkdir -p logs
for s in eureka-server auth-service product-service cart-service order-service payment-service inventory-service delivery-service api-gateway; do
  jar=$(ls backend/$s/target/*.jar | grep -v original | head -1)
  echo "Starting $s ($jar)"
  nohup java -jar "$jar" > "logs/$s.log" 2>&1 &
  if [ "$s" = "eureka-server" ]; then sleep 20; else sleep 8; fi
done
echo "Eureka: http://localhost:8761   Gateway health: http://localhost:8080/actuator/health"
echo "Frontend: cd frontend && npm install && npm run dev"

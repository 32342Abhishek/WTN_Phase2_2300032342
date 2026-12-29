#!/usr/bin/env bash
# Run all ShopKart backend services in background (logs in ./logs)
set -e
cd "$(dirname "$0")"
mkdir -p logs
# OTP mode (presence only - secret values are never printed).
# Real OTP setup guide: documentation/otp-setup.md
if [ -n "$MAIL_USERNAME" ] && [ -n "$MAIL_PASSWORD" ]; then
  echo "Email OTP: REAL (MAIL_USERNAME + MAIL_PASSWORD set) - OTP will arrive by email."
else
  echo "Email OTP: DEMO (MAIL_USERNAME/MAIL_PASSWORD not set) - OTP shown on screen. See documentation/otp-setup.md"
fi
if [ -n "$MSG91_AUTH_KEY" ]; then
  echo "Phone OTP: REAL (MSG91_AUTH_KEY set) - OTP will arrive by SMS via MSG91."
elif [ -n "$TWILIO_ACCOUNT_SID" ] && [ -n "$TWILIO_AUTH_TOKEN" ] && [ -n "$TWILIO_FROM_NUMBER" ]; then
  echo "Phone OTP: REAL (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER set) - OTP will arrive by SMS via Twilio."
else
  echo "Phone OTP: DEMO (MSG91_AUTH_KEY / TWILIO_* not set) - OTP shown on screen. See documentation/otp-setup.md"
fi
echo "Payment OTP: follows the same Email/Phone OTP modes above (CARD/UPI checkout step)."
if [ -n "$RAZORPAY_KEY_ID" ] && [ -n "$RAZORPAY_KEY_SECRET" ]; then
  echo "Razorpay: TEST MODE (RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET set) - real Razorpay test checkout. See documentation/payment-setup.md"
else
  echo "Razorpay: DISABLED (RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET not set) - mock card/UPI + payment OTP checkout. See documentation/payment-setup.md"
fi
if [ -n "$MAIL_USERNAME" ] && [ -n "$MAIL_PASSWORD" ]; then
  echo "Email notifications: ON (order placed, payment success, delivery updates)."
else
  echo "Email notifications: OFF (MAIL_USERNAME/MAIL_PASSWORD not set)."
fi
if [ -z "$DB_PASSWORD" ]; then
  echo "WARNING: DB_PASSWORD is not set. Services use MySQL (root) by default and may fail."
  echo "  export DB_PASSWORD='your-mysql-password'   # and ensure MySQL is running"
  echo "  No MySQL? start jars with --spring.profiles.active=demo (H2 demo mode)."
fi
for s in eureka-server auth-service product-service cart-service order-service payment-service inventory-service delivery-service api-gateway; do
  jar=$(ls backend/$s/target/*.jar | grep -v original | head -1)
  echo "Starting $s ($jar)"
  nohup java -jar "$jar" > "logs/$s.log" 2>&1 &
  if [ "$s" = "eureka-server" ]; then sleep 20; else sleep 8; fi
done
echo "Eureka: http://localhost:8761   Gateway health: http://localhost:8080/actuator/health"
echo "Frontend: cd frontend && npm install && npm run dev"

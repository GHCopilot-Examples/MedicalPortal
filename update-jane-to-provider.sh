#!/bin/bash

# Update Jane Smith to be a provider account
echo "🔄 Updating Jane Smith to provider role..."

docker exec -i monas-health-mysql mysql -uroot -pYourSecurePassword123! monas_health_demo -e "UPDATE Users SET role = 'provider', member_id = 'PRV002' WHERE email = 'jane.smith@email.com';"

echo "✅ Jane Smith updated to provider!"
echo ""
echo "📋 Verifying update:"

docker exec -i monas-health-mysql mysql -uroot -pYourSecurePassword123! monas_health_demo -e "SELECT id, first_name, last_name, email, role, member_id FROM Users WHERE email = 'jane.smith@email.com';"

echo ""
echo "🎉 Done! Now:"
echo "   1. Log out of the portal"
echo "   2. Log back in with jane.smith@email.com / Password123!"
echo "   3. You should see the Analytics tab in the sidebar!"

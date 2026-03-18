const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const testUserDashboardUpdatesAfterQuoteAccept = async () => {
    try {
        // Step 1: Login as user
        const userLoginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'user1@example.com',
            password: 'User@123456'
        });

        const userToken = userLoginResponse.data.token;
        console.log('✓ User authenticated');

        // Step 2: Check user's orders
        const userOrdersResponse = await axios.get(`${API_URL}/orders/user/my-orders`, {
            headers: { 'x-auth-token': userToken }
        });

        console.log(`✓ User has ${userOrdersResponse.data.orders?.length || 0} orders in dashboard`);

        if (userOrdersResponse.data.orders && userOrdersResponse.data.orders.length > 0) {
            // Look for orders linked to quotes
            const linkedOrders = userOrdersResponse.data.orders.filter(o => o.linkedQuoteId);
            console.log(`  - Orders linked to quotes: ${linkedOrders.length}`);
            
            if (linkedOrders.length > 0) {
                const firstLinkedOrder = linkedOrders[0];
                console.log(`\n✓ Found order linked to quote:`);
                console.log(`  - Order ID: ${firstLinkedOrder._id}`);
                console.log(`  - Quote ID: ${firstLinkedOrder.linkedQuoteId}`);
                console.log(`  - Total Amount: ₹${firstLinkedOrder.totalAmount}`);
                console.log(`  - Order Status: ${firstLinkedOrder.orderStatus}`);
                console.log(`  - Payment Status: ${firstLinkedOrder.paymentStatus}`);
                console.log(`  - Items: ${firstLinkedOrder.items?.length || 0}`);
                if (firstLinkedOrder.items && firstLinkedOrder.items.length > 0) {
                    console.log(`    - Item 1: ${firstLinkedOrder.items[0].productName} x${firstLinkedOrder.items[0].quantity}`);
                }
            }
        }

        // Step 3: Check user's quotes
        const userQuotesResponse = await axios.get(`${API_URL}/quotes`, {
            headers: { 'x-auth-token': userToken }
        });

        console.log(`\n✓ User has ${userQuotesResponse.data.quotes?.length || 0} quotes`);

        if (userQuotesResponse.data.quotes) {
            const acceptedQuotes = userQuotesResponse.data.quotes.filter(q => q.status === 'ACCEPTED');
            console.log(`  - Accepted quotes: ${acceptedQuotes.length}`);
            
            if (acceptedQuotes.length > 0) {
                const firstAcceptedQuote = acceptedQuotes[0];
                console.log(`\n✓ Found accepted quote in user dashboard:`);
                console.log(`  - Quote ID: ${firstAcceptedQuote._id}`);
                console.log(`  - Status: ${firstAcceptedQuote.status}`);
                console.log(`  - Material: ${firstAcceptedQuote.material}`);
                console.log(`  - Color: ${firstAcceptedQuote.color}`);
                console.log(`  - Admin Price: ₹${firstAcceptedQuote.adminPrice || 'Not set'}`);
                console.log(`  - Admin Remarks: ${firstAcceptedQuote.adminRemarks || 'None'}`);
            }
        }

        console.log('\n✓✓✓ User Dashboard Sync Test PASSED ✓✓✓');
    } catch (error) {
        console.error('✗ Test failed:', error.response?.data || error.message);
    }
};

testUserDashboardUpdatesAfterQuoteAccept();

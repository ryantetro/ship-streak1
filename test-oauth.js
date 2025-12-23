#!/usr/bin/env node

/**
 * Diagnostic script to test Supabase Twitter OAuth
 * Run with: node test-oauth.js
 */

const https = require('https');

const SUPABASE_URL = 'https://mdbykpnicwzuohekwebl.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kYnlrcG5pY3d6dW9oZWt3ZWJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0MTg1NDQsImV4cCI6MjA4MTk5NDU0NH0.9Rwg2KYqROiD1CfASs9DnGw_SqRY3AdPu4gfrjRWp7g';

console.log('🔍 Testing Supabase OAuth Configuration\n');

// Test 1: Health check
function testHealth() {
    return new Promise((resolve) => {
        console.log('1️⃣  Testing Auth Service Health...');
        https.get(`${SUPABASE_URL}/auth/v1/health`, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                console.log(`   Status: ${res.statusCode}`);
                console.log(`   Response: ${data}\n`);
                resolve();
            });
        });
    });
}

// Test 2: OAuth authorize endpoint
function testOAuthEndpoint() {
    return new Promise((resolve) => {
        console.log('2️⃣  Testing OAuth Authorize Endpoint...');
        const redirectTo = encodeURIComponent('http://localhost:3000/api/auth/callback');
        const url = `${SUPABASE_URL}/auth/v1/authorize?provider=twitter&redirect_to=${redirectTo}`;

        console.log(`   URL: ${url}\n`);

        const options = {
            method: 'GET',
            headers: {
                'apikey': ANON_KEY,
                'Authorization': `Bearer ${ANON_KEY}`
            }
        };

        const req = https.request(url, options, (res) => {
            let data = '';

            console.log(`   Status Code: ${res.statusCode}`);
            console.log(`   Headers:`, res.headers);

            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                console.log(`   Response Body: ${data}\n`);

                if (res.statusCode === 302 || res.statusCode === 301) {
                    console.log(`   ✅ Redirect detected to: ${res.headers.location}\n`);
                } else {
                    console.log(`   ❌ Expected redirect (302), got ${res.statusCode}\n`);
                }
                resolve();
            });
        });

        req.on('error', (error) => {
            console.error(`   ❌ Error: ${error.message}\n`);
            resolve();
        });

        req.end();
    });
}

// Test 3: Settings endpoint
function testSettings() {
    return new Promise((resolve) => {
        console.log('3️⃣  Testing Auth Settings...');
        const url = `${SUPABASE_URL}/auth/v1/settings`;

        const options = {
            method: 'GET',
            headers: {
                'apikey': ANON_KEY,
                'Authorization': `Bearer ${ANON_KEY}`
            }
        };

        const req = https.request(url, options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                console.log(`   Status: ${res.statusCode}`);
                try {
                    const settings = JSON.parse(data);
                    console.log(`   External Providers:`, settings.external);
                    console.log(`   Twitter Enabled:`, settings.external?.twitter || 'NOT FOUND');
                } catch (e) {
                    console.log(`   Response: ${data}`);
                }
                console.log('\n');
                resolve();
            });
        });

        req.on('error', (error) => {
            console.error(`   ❌ Error: ${error.message}\n`);
            resolve();
        });

        req.end();
    });
}

// Run all tests
async function runTests() {
    await testHealth();
    await testSettings();
    await testOAuthEndpoint();

    console.log('✨ Diagnostic complete!\n');
    console.log('📋 Next steps:');
    console.log('   - If Twitter is NOT in external providers, enable it in Supabase Dashboard');
    console.log('   - If OAuth endpoint returns 302, the issue is in the browser');
    console.log('   - If OAuth endpoint returns error, check Twitter API credentials in Supabase');
}

runTests().catch(console.error);

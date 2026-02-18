// Paste your API key between the quotes below
const API_KEY = 'AIzaSyAYCrWGutauHYxwl8rUDjR6nGWuz8sRMN8';

async function testApiKey() {
    console.log('\n🔍 Testing Gemini API Key...');
    console.log('Key ends with:', API_KEY.slice(-4));
    console.log('─'.repeat(60));

    try {
        console.log('\n📋 Fetching available models...\n');
        const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
        
        const response = await fetch(listUrl);
        
        if (!response.ok) {
            console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error('Response:', text);
            
            if (response.status === 400) {
                console.error('\n💡 Your API key is INVALID');
                console.error('Create a NEW key at: https://aistudio.google.com/app/apikey');
            }
            return;
        }

        const data = await response.json();
        
        if (!data.models || data.models.length === 0) {
            console.log('❌ No models available');
            return;
        }

        console.log(`✅ Found ${data.models.length} models:\n`);
        
        const usableModels = [];
        
        for (const model of data.models) {
            const name = model.name.replace('models/', '');
            const methods = model.supportedGenerationMethods || [];
            
            if (methods.includes('generateContent')) {
                console.log(`✅ ${name}`);
                usableModels.push(name);
            }
        }

        if (usableModels.length === 0) {
            console.log('\n❌ No usable models!');
            return;
        }

        // Test first model
        console.log('\n' + '─'.repeat(60));
        console.log(`\n🧪 Testing: ${usableModels[0]}\n`);
        
        const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/${usableModels[0]}:generateContent?key=${API_KEY}`;
        
        const testResponse = await fetch(testUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: 'Say "OK"' }]
                }]
            })
        });

        if (!testResponse.ok) {
            console.error(`❌ Test failed: ${testResponse.status}`);
            const text = await testResponse.text();
            console.error('Error:', text);
            return;
        }

        const testData = await testResponse.json();
        const reply = testData.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
        
        console.log(`✅ Model works! Response: "${reply}"`);
        console.log('\n' + '─'.repeat(60));
        console.log('\n✨ SUCCESS! Use this model name:\n');
        console.log(`"${usableModels[0]}"`);
        console.log('\n' + '─'.repeat(60));
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
    }
}

testApiKey();

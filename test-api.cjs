// 简单的API测试脚本
const http = require('http');

function makeRequest(options) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        data: JSON.parse(data)
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        data: data
                    });
                }
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (options.body) {
            req.write(JSON.stringify(options.body));
        }
        req.end();
    });
}

async function testAPI() {
    console.log('开始API测试...\n');

    // 1. 测试获取时间记录
    try {
        console.log('1. 测试获取时间记录...');
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8081,
            path: '/api/time-logs',
            method: 'GET'
        });
        console.log('✅ 获取时间记录成功，状态码:', result.status);
        console.log('数据量:', result.data.length);
        if (result.data.length > 0) {
            console.log('最新记录:', JSON.stringify(result.data[0], null, 2));
        }
    } catch (error) {
        console.log('❌ 获取时间记录失败:', error.message);
    }

    // 2. 测试创建时间记录
    try {
        console.log('\n2. 测试创建时间记录...');
        const now = new Date();
        const startTime = new Date(now.getTime() - 60000); // 1分钟前
        const endTime = now;

        const newLog = {
            taskName: '测试任务',
            projectId: 1,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            duration: 1
        };

        const result = await makeRequest({
            hostname: 'localhost',
            port: 8081,
            path: '/api/time-logs',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: newLog
        });
        console.log('✅ 创建时间记录成功，状态码:', result.status);
        console.log('保存的记录:', JSON.stringify(result.data, null, 2));
    } catch (error) {
        console.log('❌ 创建时间记录失败:', error.message);
    }

    // 3. 再次获取时间记录验证
    try {
        console.log('\n3. 验证时间记录...');
        const result = await makeRequest({
            hostname: 'localhost',
            port: 8081,
            path: '/api/time-logs',
            method: 'GET'
        });
        console.log('✅ 验证成功，状态码:', result.status);
        console.log('当前总记录数:', result.data.length);
    } catch (error) {
        console.log('❌ 验证失败:', error.message);
    }

    console.log('\n测试完成！');
}

// 运行测试
testAPI().catch(console.error);
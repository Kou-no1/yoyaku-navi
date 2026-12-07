const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tests',testMatch:'browser.spec.cjs',workers:1,use:{baseURL:'http://127.0.0.1:8765/yoyaku/',browserName:'chromium',headless:true},webServer:{command:'node tests/server.cjs',url:'http://127.0.0.1:8765/yoyaku/',timeout:30000}});

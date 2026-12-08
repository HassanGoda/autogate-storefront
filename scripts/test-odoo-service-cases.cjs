/* eslint-disable no-console */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/services/commerce/odooServiceCaseContract.ts'),'utf8'),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2019},
}).outputText;
const mod = { exports: {} };
vm.runInNewContext(code,{module:mod,exports:mod.exports,Date,Number});
const policy=mod.exports;
const genuine={
 caseId:57,orderId:123,kind:'return',status:'under_review',
 updatedAt:'2026-12-08T14:00:00Z',
 customerAuthorized:true,sourceVerifiedServerSide:true,
};
const valid=policy.parseVerifiedServiceCase(genuine);
assert.ok(valid,'trusted service case accepted');
assert.strictEqual(policy.mayShowServiceCase(valid,[123]),true);
assert.strictEqual(policy.mayShowServiceCase(valid,[124]),false,'other customers case hidden');
for(const invalid of [
 null,{}, {...genuine,caseId:0}, {...genuine,caseId:'57'},
 {...genuine,orderId:0},{...genuine,customerAuthorized:false},
 {...genuine,sourceVerifiedServerSide:false},{...genuine,kind:'cash'},
 {...genuine,status:'money_refunded'}, {...genuine,updatedAt:'invalid'},
]) assert.strictEqual(policy.parseVerifiedServiceCase(invalid),null);
const gate={
 actualOdooRefundOrExchangeApi:true,
 verifiedApprovedCase:true,
 authorizedBackOfficeDecision:true,
 onlinePaymentRefundRouteVerified:true,
};
assert.strictEqual(policy.canTriggerFinancialAdjustment(gate),true);
for(const key of Object.keys(gate)){
 assert.strictEqual(policy.canTriggerFinancialAdjustment({...gate,[key]:false}),false,key);
}
assert.strictEqual(Array.from(policy.SERVICE_CASE_STATUSES).length,7);
console.log('PASS customer-owned verified after-sales tickets; reject fake and unauthorized statuses');
console.log('PASS financial actions require actual Odoo API, approved case and verified online refund route');

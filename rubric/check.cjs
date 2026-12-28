const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const load=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const {schedule,move,best,DAY}=vm.runInNewContext(load('../inputs/day.js')+'\n'+load('../reference/route.js')+'\n;({schedule,move,best,DAY})')
function test(id,value,expected){
 const ok=JSON.stringify(value)===JSON.stringify(expected);
 console.log(JSON.stringify({id,value,expected,ok}));
 if(!ok)process.exitCode=1;
}
let plan=structuredClone(DAY.plan);
for(const [t,id,gap,start,end] of [[640,'Q1',-5,645,665+5],[645,'Q2',0,645,670],[650,'Q3',5,650,675]]){
 plan[1][1]=t;
 let [a,b,c]=schedule(plan).rows;
 test(id,[a.end,b.leg,b.arrive,b.gap,b.start,b.end,c.arrive,b.issues.length],[620,25,645,process.argv.includes('--wrong')&&id==='Q1'?-4:gap,start,end,end+15,+(t===640)]);
}
test('Q4',schedule(plan).drive,40);
test('Q5',schedule([['C',695],['D',750]]).rows.map(r=>[r.leave,r.start,r.end]),[[570,695,720],[750,780,800]]);
test('Q6',best(plan),[['A',570],['B',625],['C',680]]);
test('Q7',Array.isArray(best(DAY.listings.map(h=>[h[0],0]))),false)
test('Q8',schedule(move(plan,0,1)).rows[1].leg,23);
test('Q9',schedule([['A',615],['B',650],['C',695]]).rows.map(r=>r.end),[635,685,775]);
test('Q10',Boolean(best([...plan,['D',750]])),false);
for(let h of DAY.listings.slice(0,2)){h[7]=570;h[8]=720};test('Q11',best(plan.slice(0,2)),[['B',570],['A',618]]);

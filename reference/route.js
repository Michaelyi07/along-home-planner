const {family:cal,listings:homes,minutes:roads}=DAY;
const home=id=>homes.find(h=>h[0]===id);
const time=t=>[Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':');
function free(t,len){
 for(const [a,b] of cal.busy)if(t<b&&t+len>a)t=b;
 return t;
}
function schedule(plan,auto=false){
 let end=cal.from,drive=0;
 const rows=plan.map(([id,book],i)=>{
  const h=home(id),[,name,zone,rooms,area,price,commute,open,close,len,x,y]=h;
  const leg=i?roads[homes.indexOf(home(plan[i-1][0]))][homes.indexOf(h)]:0;
  drive+=leg;
  const leave=leg?free(end,leg):end, arrive=leave+leg;
  if(auto)book=free(Math.max(arrive,open),len);
  const gap=book-arrive,start=free(Math.max(arrive,book),len),issues=[];
  end=start+len;
  if(gap<0)issues.push((i?'路程冲突 ':'出发前预约 ')+(-gap)+' 分钟');
  if(book<open||end>close)issues.push('超出开放时段');
  if(free(book,len)!==book||start>Math.max(arrive,book))issues.push('家庭会议占用');
  if(end>cal.to)issues.push('超出家庭日历');
  return {id,name,zone,rooms,area,price,commute,open,close,len,x,y,leg,leave,arrive,book,gap,start,end,issues};
 });
 return {rows,end,drive,errors:rows.filter(r=>r.issues.length).length};
}
function best(plan){
 let winner;
 function search(path,left){
  if(left.length)return left.forEach(p=>search([...path,p],left.filter(q=>q!==p)));
  const s=schedule(path,true);
  if(!s.errors&&(!winner||s.drive<winner.drive||s.drive===winner.drive&&s.end<winner.end))winner=s;
 }
 if(plan.length)search([],plan.slice().sort(([a],[b])=>a.localeCompare(b)));
 return winner?.rows.map(r=>[r.id,r.book]);
}
function move(plan,from,to){
 const copy=plan.slice();copy.splice(to,0,...copy.splice(from,1));return copy;
}

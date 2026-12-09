const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const base=new URL(process.argv[2]||"http://localhost:8000/");
async function walk(browser,width){
  const p=await browser.newPage({viewport:{width,height:850}});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const fill=(name,value)=>p.locator('[name="'+name+'"]').fill(value);
  const select=(name,value)=>p.locator('[name="'+name+'"]').selectOption(value);
  const next=()=>p.locator('.outing button[type=submit]').click();
  const at=slug=>p.locator('.outing[data-chapter="'+slug+'"]').waitFor();
  await p.goto(new URL("#outing/log",base).href);
  await at("log");
  assert.equal(await p.locator(".outing-next").count(),0);
  await p.goto(new URL("#outline",base).href);
  await p.locator(".start").click();await at("shore");
  await select("covered","明水中央");await select("untried","近岸浅湾");
  await fill("observation","明水已试，浅湾未搜。");await next();await at("bench");
  for(const [i,v] of ["A","B","C","D"].entries())await select("part"+i,v);
  await fill("motion","收回松线以后才能牵动饵。");await next();await at("rig");
  await select("load","9 g 塞加 3 g 配件");await fill("rigCheck","滑动就重接。");await next();
  assert.equal(await p.locator('[name=load]').evaluate(el=>el.validity.customError),true);
  await p.getByRole("link",{name:"帕洛玛结的限制与资料"}).click();
  await p.locator('.pilot-route [aria-current][href="#academy/knot-palomar"]').waitFor();
  const returnLink=p.getByRole("link",{name:"返回第 3 课",exact:true});
  assert.equal(await returnLink.count(),1);
  await returnLink.click();await at("rig");
  assert.equal(await p.locator("[name=rigCheck]").inputValue(),"滑动就重接。");
  await p.goto(new URL("#academy/knot-palomar",base).href);
  await p.locator('.pilot-route [aria-current][href="#academy/knot-palomar"]').waitFor();
  assert.equal(await returnLink.count(),0);
  await p.goto(new URL("#outing/rig",base).href);await at("rig");
  await select("load","5 g 整塞");await next();await at("cast");
  await select("mode","同伴的课堂记录");
  for(let i=1;i<=3;i++)await select("cast"+i,"左侧");
  await fill("adjust","集中偏左，固定塞重再看释放时机。");await next();await at("sixth");
  assert.match(await p.locator(".outing").innerText(),/明水已试，浅湾未搜/);
  assert.equal(await p.locator(".contact-stage").count(),0);
  await select("route","探近岸浅湾");await fill("predict","同饵同速探浅湾。");await fill("first","竿尖轻点。");await next();
  await p.locator(".contact-stage").first().waitFor();await p.reload();
  assert.equal(await p.locator(".contact-stage").count(),2);
  await fill("result","乙的线持续移动，仍要排除水流。");await next();await at("bank");
  await fill("decision","先看下游。");await fill("reason","落区边界未查清。");await fill("revise","通道不安全就收竿。");await next();await at("log");
  assert.match(await p.locator(".outing").innerText(),/乙的线持续移动/);
  assert.deepEqual(await p.locator(".outing-next a").evaluateAll(links=>links.map(link=>link.hash)),[
    "#academy/field-borrow","#academy/cast-spinning","#academy/water-structure","#academy/field-no-bites"
  ]);
  await p.goto(new URL("#field",base).href);await p.locator('[href="#outing/log"]').click();
  assert.match(await p.locator(".outing").innerText(),/通道不安全就收竿/);
  for(const slug of ["shore","bench","rig","cast","sixth","bank","log"]){
    await p.goto(new URL("#outing/"+slug,base).href);await p.locator(".outing").waitFor();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+slug+" at "+width);
  }
  assert.deepEqual(errors,[]);await p.close();
}
(async()=>{const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});try{
  for(const width of [375,1280])await walk(browser,width);
  console.log("Six chapters, independent decisions, notebook, recovery and layout passed.");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

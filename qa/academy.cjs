// Run with the same Playwright installation and BROWSER_CHANNEL as qa/pilot.cjs.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const base=new URL(process.argv[2] || "http://localhost:8000/");
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL});
 try {
  const page=await browser.newPage({viewport:{width:375,height:812}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("response",r=>{if(r.status()>=400 && new URL(r.url()).origin===base.origin)errors.push(r.url())});
  await page.goto(base.href);
  await page.locator('a[href="#academy"]').first().click();
  const shelf=page.locator(".academy-volume");
  await shelf.first().waitFor();
  assert.equal(await shelf.count(),5);
  const courseLinks=await page.locator('.directory-group a[href^="#academy/"], .directory-group a[href^="#outing/"]').evaluateAll(links=>links.map(link=>link.hash));
  assert.equal(new Set(courseLinks).size,courseLinks.length);
  const expected=await page.evaluate(()=>outingChapters.length+Object.keys(academyBooks).length);
  assert.equal(courseLinks.length,expected);
  assert.match(await page.locator(".academy-title").innerText(),new RegExp("共 "+expected+" 课"));
  const data=await page.evaluate(()=>Object.values(academyBooks).map(({id,volume,steps,sources})=>({
    id,volume,sources:sources.map(source=>source.url),steps:steps.map(step=>({
      labels:step.views.map(view=>view.name),correct:step.answers.filter(answer=>answer.correct).map(answer=>answer.label)
    }))
  })));
  assert.equal(new Set(data.map(lesson=>lesson.volume)).size,15);
  assert.ok(data.length>=12);
  for(const lesson of data){
    assert.ok(lesson.sources.length && lesson.sources.every(url=>url.startsWith("https://")));
    await page.goto(new URL("#academy/"+lesson.id,base).href);
    await page.locator('.pilot-route [aria-current="page"][href="#academy/'+lesson.id+'"]').waitFor();
    for(const [i,step] of lesson.steps.entries()){
      assert.equal(step.correct.length,1);
      const principles=new Set();
      for(const label of step.labels){
        await page.locator(".pilot-views").getByRole("button",{name:label,exact:true}).click();
        await page.locator(".pilot-drawing svg").first().waitFor();
        assert.ok(await page.locator("figcaption").innerText());
        const text=await page.locator(".figure-theory p").innerText();
        assert.ok(text.trim());
        principles.add(text);
      }
      assert.equal(principles.size,step.labels.length);
      const answer=page.locator(".pilot-answers").getByRole("button",{name:step.correct[0],exact:true});
      await answer.click();
      assert.ok(await page.locator(".pilot-feedback").innerText());
      if(i===0){
        await page.reload();await page.locator(".pilot-answers [aria-pressed=true]").waitFor();
        assert.equal(await answer.getAttribute("aria-pressed"),"true");
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.locator(".pilot-turn .forward").click();
    }
  }
  await page.goto(new URL("#academy",base).href);
  await page.getByText("已完成 "+data.length+" 课",{exact:false}).first().waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem("alongwater-pilot-v1")),null);
  assert.deepEqual(errors,[]);
  console.log("Verified "+data.length+" professional lessons across fifteen volumes, visuals, answers, restored progress and the fifteen-volume catalog.");
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

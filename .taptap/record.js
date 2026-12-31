const puppeteer=require('puppeteer-core');
const fs=require('fs');
(async()=>{
  const browser=await puppeteer.launch({
    executablePath:process.env.HOME+'/.cache/puppeteer/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell',
    args:['--no-sandbox','--disable-gpu']});
  const page=await browser.newPage();
  await page.setViewport({width:540,height:960,deviceScaleFactor:1});
  await page.goto('file://'+process.cwd()+'/index.html?demo=1');
  const client=await page.createCDPSession();
  let n=0;
  client.on('Page.screencastFrame',async({data,sessionId})=>{
    fs.writeFileSync(`.taptap/frames/f${String(n++).padStart(4,'0')}.jpg`,Buffer.from(data,'base64'));
    await client.send('Page.screencastFrameAck',{sessionId});
  });
  await client.send('Page.startScreencast',{format:'jpeg',quality:82,maxWidth:540,maxHeight:960,everyNthFrame:2});
  await new Promise(r=>setTimeout(r,21000));
  await client.send('Page.stopScreencast');
  console.log('frames',n);
  await browser.close();
})();

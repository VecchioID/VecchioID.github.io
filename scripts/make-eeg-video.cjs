// Run with Node, playwright (Chromium), CJK fonts and ffmpeg on PATH.
// Optional overrides: CHROME, FFMPEG. This renders illustrations, not a classifier.
const fs = require('node:fs');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require('playwright');
const fps = 24, duration = 64;
const output = 'static/research/eeg-method';

function initialize() {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const g = canvas.getContext('2d', {alpha:false});
  g.scale(1.5,1.5);
  const white='#f2f7ff', dim='#acc1d8', mint='#64f2ce', coral='#ffab79',
        blue='#8cbaff', line='#2b455e', bg='#091729', tau=2*Math.PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const unit=(t,start,len=1)=>ease((t-start)/len);
  function text(x,y,s,size,color=white,bold=false,align='left',mono=false){
    g.font=`${bold?700:400} ${size}px ${mono?'Consolas, monospace':'"Segoe UI", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif'}`;
    g.textAlign=align; g.textBaseline='middle'; g.fillStyle=color; g.fillText(s,x,y);
    const w=g.measureText(s).width, l=x-(align==='center'?w/2:align==='right'?w:0);
    if(l<0||l+w>1280) throw Error(`Text outside frame: ${s}`);
  }
  function stroke(points,c,w=2){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();
  }
  function circle(x,y,r,c,outline=0){
    g.beginPath();g.arc(x,y,r,0,tau);
    if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}
    else {g.fillStyle=c;g.fill()}
  }
  function rect(x,y,w,h,c,r=0){g.fillStyle=c; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill()}
  function glow(x,y,r,c){
    const gradient=g.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,c);gradient.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,gradient);
  }
  function reveal(a,paint){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(0,10*(1-a));paint();g.restore()}
  function pulse(x,y,t,c=mint){
    glow(x,y,35,c+'60'); circle(x,y,6,c);g.save();g.globalAlpha*=1-t%1;
    circle(x,y,8+20*(t%1),c,1.7);g.restore();
  }
  const sample=(x,i)=>.47*Math.sin(x*.153+i*.57)+.27*Math.sin(x*.281+i*.3)+.2*Math.sin(x*.054+i*2)+.16*Math.sin(x*.397+i*4)+.14*Math.sin(.005*x*x+i);
  const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  function waves(x,y,width,rows,gap,t,scroll=0){
    const scan=(t*.27)%1*width;
    for(let i=0;i<rows;i++){
      const trace=series(Math.ceil(width),j=>[x+j,y+i*gap+gap*.37*sample(j+scroll,i)]);
      stroke(trace,i%3===1?blue+'b0':mint+'be',1.65);
      stroke(trace.slice(Math.max(0,Math.floor(scan-50)),Math.ceil(scan+1)),white,2);
    }
    stroke([[x+scan,y-gap*.6],[x+scan,y+gap*(rows-.4)]],mint+'90',1.5);
  }
  function title(s,sub){text(68,135,s,43,white,true);text(69,202,sub,25,dim)}
  function note(s){text(640,610,s,26,white,false,'center')}
  function hero(t){
    glow(940,338,375,'#176b9355');
    const x=941,y=332,r=200;
    for(let j=0;j<16;j++){
      const radius=10+j*11.7;
      stroke(series(241,k=>{
        const a=k/240*tau, d=radius*(1+.064*Math.sin(4*a+t+j*.21)+.055*Math.cos(6*a+j*.1-t));
        return [x+d*Math.cos(a),y+d*Math.sin(a)];
      }),j%3? '#377799':'#4cdabc',1.25);
    }
    circle(x,y,r+11,'#87d1ed',2);
    stroke([[x-24,y-210],[x,y-237],[x+24,y-210]],blue,2);
    for(const s of [-1,1])stroke([[x+s*209,y-30],[x+s*227,y-19],[x+s*224,y+25],[x+s*208,y+36]],blue,2);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(i*i+j*j>6)continue;
      const a=x+i*72,b=y+j*72;
      circle(a,b,10,bg);circle(a,b,7,i===0?coral:white,2);
      if(j===0 && i===Math.floor(t*.9)%3-1)pulse(a,b,t);
    }
    text(68,161,'MOTOR IMAGERY  /  EEG',23,mint,true,'left',true);
    text(64,246,'从脑电识别运动想象',62,white,true);
    text(68,334,'为什么要为每个人单独建一棵树？',32,white);
    text(70,403,'黎曼几何  ×  个体化决策树',27,mint);
    waves(70,486,524,3,33,t,t*26);
    text(941,602,'左手   /   右手   /   脚   /   舌',26,white,false,'center');
  }
  function covariance(t){
    title('把 22 导脑电变成一张矩阵','以 BCI Competition IV 2a 为例，取提示后 0.5 至 2.5 秒的信号，保留 8–30 Hz。');
    text(70,274,'X   /   仅展示其中 6 导',23,mint,true);
    waves(72,323,410,6,37,t);
    text(565,412,'→',56,dim,true,'center');
    // Use the actual displayed synthetic series for a symmetric covariance illustration.
    const samples=series(22,i=>series(410,j=>sample(j,i)));
    const means=samples.map(a=>a.reduce((x,y)=>x+y,0)/410);
    for(let i=0;i<22;i++)for(let j=0;j<22;j++){
      const v=samples[i].reduce((s,x,k)=>s+(x-means[i])*(samples[j][k]-means[j]),0)/409;
      g.save();g.globalAlpha*=unit(t,.35+(i+j)*.06,.65)*clamp(.19+Math.abs(v)*4.7);
      rect(646+j*12.5,278+i*12.5,11,11,v>=0?mint:coral,1);g.restore();
    }
    reveal(unit(t,2),()=>{
      text(970,325,'22 × 22',43,white,true);text(970,384,'空间协方差矩阵',25,mint);
      text(970,455,'P = XXᵀ / (T − 1)',27,white);text(950,506,'X 已中心化，T 为采样点数',21,dim);
    });
    note('每个格子记录两个通道如何一起变化。一次试验对应一张矩阵。');
  }
  function manifold(t){
    title('路线一：哪一类的中心更近？','FGMDRM 先做判别滤波，再比较样本与各类黎曼均值之间的距离。');
    const project=(u,v)=>[442+u*309+v*93,411+v*84+Math.cos(u*3+t*.25)*49-17*v*v];
    for(let j=-10;j<=10;j++){
      stroke(series(101,i=>project(i/50-1,j/10)),'#347689',1.2);
      stroke(series(101,i=>project(j/10,i/50-1)),'#265670',1.2);
    }
    const p=project(-.16,.11);
    [[-.63,-.48,mint,'A'],[.74,.35,coral,'B']].forEach(([u,v,c,name],i)=>{
      const m=project(u,v);
      for(let k=0;k<13;k++)circle(...project(u+.12*Math.cos(2.4*k),v+.22*Math.sin(3.7*k)),3.5,c+'80');
      circle(...m,9,c);text(m[0]-10,m[1]-54,`均值 ${name}`,23,c,true,'center');
      const q=unit(t,.6+i*1.9,2);
      const path=series(90,j=>project(mix(-.16,u,j*q/89),mix(.11,v,j*q/89)));
      stroke(path,c,4);pulse(...path.at(-1),t,c);
    });
    circle(...p,8,white);text(p[0],p[1]+54,'待分类样本',23,white,true,'center');
    text(883,318,'SPD 流形',34,mint,true);text(883,381,'一个点代表一张',26);text(883,420,'对称正定矩阵。',26);
    reveal(unit(t,4),()=>text(883,508,'示例：更靠近 A',28,mint,true));
    note('在这张曲面示意图里，沿曲面比较距离，而不是直接连一条直线。');
  }
  function neighbors(t){
    title('路线二：最近的邻居怎么投票？','将矩阵映射到切空间，用 SJGDA 筛选特征并降维，再用 KNN 分类。');
    for(let i=0;i<26;i++){
      const w=240-6*i, y=265+i*11;
      rect(77,y,w,6,line,3);rect(77,y,w*unit(t,.025*i),6,i<5?mint:blue+'77',3);
    }
    text(398,342,'semi-JMI',29,mint,true);text(398,388,'特征排序',23,dim);
    text(398,460,'GDA',29,blue,true);text(398,506,'非线性降维',23,dim);
    text(610,403,'→',48,dim);
    const x=921,y=399;
    for(let i=0;i<48;i++){
      const a=i*2.4,r=125+60*(Math.sin(i*43)+1)/2;
      circle(x+1.32*r*Math.cos(a),y+.8*r*Math.sin(a),6,Math.cos(a)<0?mint+'ab':coral+'ab');
    }
    const pts=[[-34,-23],[48,9],[-20,61],[53,-49],[-76,18]];
    circle(x,y,5,white);
    circle(x,y,83*unit(t,1.1,2.8),white+'99',1.8);
    pts.forEach(([a,b],i)=>{
      const c=a<0?mint:coral;circle(x+a,y+b,8,c);
      reveal(unit(t,2.2+i*.48,.55),()=>{stroke([[x,y],[x+a,y+b]],c);circle(x+a,y+b,14,c,2)});
    });
    reveal(unit(t,4.9),()=>{text(1140,379,'3',42,mint,true);text(1140,436,'2',42,coral,true)});
    note('示例：看最近的 5 个邻居，3 个属于绿色一类，样本就归入这一类。');
  }
  function ranking(t){
    title('同样四个动作，先判断哪个？','对每位受试者，分别测试每个动作与其余三类的区分效果，再按准确率排序。');
    // Table 1, FGMDRM one-vs-rest, ten-fold cross-validation, percentages.
    const sets=[[84.40,89.26,77.80,88.21],[67.39,75.33,83.44,68.76]];
    sets.forEach((values,i)=>{
      const x=70+i*607, c=i?coral:mint;
      text(x,278,`受试者  A0${i+1}`,26,c,true);
      const sorted=[...values].sort((a,b)=>b-a);
      values.forEach((v,j)=>{
        const rank=sorted.indexOf(v),top=rank===0;
        const phase=unit(t,2.7+i*.48,1.4);
        const y=342+mix(j,rank,phase)*59;
        g.save();g.globalAlpha*=1-Math.sin(phase*Math.PI)**2;
        text(x,y,['左手','右手','脚','舌'][j],24,top?c:white,top);
        rect(x+80,y-8,320,16,line,4);rect(x+80,y-8,320*v*.01*unit(t,.16*j,1.65),16,top?c:'#719abb',4);
        text(x+523,y,v.toFixed(2)+'%',25,top?c:white,top,'right',true);g.restore();
      });
    });
    reveal(unit(t,4.5),()=>note('A01 最容易区分右手，A02 则是脚。两棵树的第一个问题就不同。'));
  }
  function tree(t){
    title('沿着 A01 的决策树走一遍','前两个节点分别询问排名第一、第二的动作。若都未命中，再交给末节点。');
    const gates=['是右手吗？','是舌吗？','四类两两比较'],xs=[218,602,1010];
    xs.forEach((x,i)=>{
      const a=unit(t,i*1.85,.9);
      rect(x-130,295,260,82,line,14);rect(x-128,297,256,78,bg,13);
      text(x,336,gates[i],28,a>.5?mint:dim,true,'center');
      if(i<2){
        stroke([[x,377],[x,468]],line,3);text(x+22,426,'是',21,dim);
        text(x,500,['右手','舌'][i],28,white,true,'center');
        const p=x+130,q=xs[i+1]-130;
        stroke([[p,336],[q,336]],line,3);text((p+q)/2,302,'否',21,dim,false,'center');
        const end=mix(p,q,unit(t,i*1.85+.85,1.1));
        stroke([[p,336],[end,336]],mint,4);if(end<q && end>p)pulse(end,336,t);
      }
    });
    for(let i=0;i<4;i++){
      const x=830+115*i;
      const a=unit(t,4.55+i*.22,.85);
      stroke([[1010,377],[1010,414],[x,414],[x,465]],line,2);
      reveal(a,()=>{stroke([[1010,377],[1010,414],[x,414],[x,465]],coral,2);text(x,501,['左手','右手','脚','舌'][i],27,coral,true,'center')});
    }
    reveal(unit(t,5.15),()=>note('末节点仍可选右手或舌，给前面漏掉的样本一次重新分类的机会。'));
  }
  function result(t){
    title('两条路线的结果有多接近？','BCI Competition IV 2a  ·  9 名受试者  ·  四分类平均 Kappa，已校正随机一致性');
    const x=396,w=684;
    for(let j=0;j<=4;j++){
      const a=x+w*j/4;stroke([[a,268],[a,474]],line,1.4);
      text(a,503,(j/4).toFixed(2),21,dim,false,'center',true);
    }
    [0.589,0.607].forEach((v,i)=>{
      const y=320+104*i,c=i?coral:mint,end=x+w*v*unit(t,i*.5,1.55);
      text(70,y,['SSDT-FGMDRM','SSDT-KNN'][i],31,c,true,'left',true);
      rect(x,y-13,end-x,26,c,6);text(end+20,y,v.toFixed(3),32,c,true,'left',true);
    });
    reveal(unit(t,2.2),()=>text(640,558,'两种方法的差异未达到统计显著性（p = 0.8632）。',25,white,false,'center'));
    text(640,612,'Shan Guan  ·  Kai Zhao  ·  Shuning Yang     /     2019     /     DOI  10.1155/2019/5627156',21,dim,false,'center');
  }
  const scenes=[
    [0,'MOTOR IMAGERY','运动想象脑电分类   /   方法示意',hero],
    [7,'COVARIANCE','波形与矩阵为示意   /   原文公式 2、4.1 节',covariance],
    [16,'FGMDRM','曲面与距离为示意   /   原文 2.1 节',manifold],
    [25,'SJGDA + KNN','邻居分布为示意   /   原文图 5',neighbors],
    [34,'SUBJECT-SPECIFIC RANKING','原文表 1   /   FGMDRM 一对其余，十折交叉验证准确率',ranking],
    [44,'DECISION TREE','原文图 2、表 1   /   分支路径为示意',tree],
    [54,'RESULTS','原文表 6   /   论文报告值，非独立复现实验',result]
  ];
  window.render=(time,poster)=>{
    const n=scenes.findLastIndex(s=>s[0]<=time),[start,label,source,draw]=scenes[n],t=time-start;
    rect(0,0,1280,720,bg);glow(980,330,700,'#18395b80');
    for(let x=16;x<1280;x+=24)for(let y=14;y<720;y+=24)rect(x,y,1.35,1.35,'#88bdff23');
    text(68,52,`0${n+1}  /  07    ${label}`,21,mint,true,'left',true);
    text(1210,52,'GUAN   /   ZHAO   /   YANG     +     2019',19,dim,false,'right',true);
    stroke([[68,87],[1212,87]],line,1.4);
    const fade=n===6?1:unit((scenes[n+1][0]-time),0,.32);
    reveal((n?unit(t,0,.38):1)*fade,()=>draw(t));
    text(68,670,source,19,dim);
    text(1212,670,'RIEMANNIAN EEG',19,dim,true,'right',true);
    rect(0,714,time/64*1280,6,mint);
    return canvas.toDataURL('image/jpeg',poster ? .95 : .92).split(',')[1];
  };
}

async function main(){
  fs.mkdirSync('static/research',{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  try {
    const page=await browser.newPage();
    await page.evaluate(initialize);
    const frame=async(t,poster=false)=>Buffer.from(await page.evaluate(([t,p])=>window.render(t,p),[t,poster]),'base64');
    if(process.argv.includes('--preview')){
      for(const t of [3,12,22,32,41,51,61])fs.writeFileSync(`.tools/frame-${t}.jpg`,await frame(t));
      return;
    }
    fs.writeFileSync(output+'.jpg',await frame(2.8,true));
    const encoder=spawn(process.env.FFMPEG||'ffmpeg',[
      '-v','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-',
      '-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',output+'.mp4'
    ],{stdio:['pipe','inherit','inherit']});
    const finished=once(encoder,'close');
    try {
      for(let i=0;i<fps*duration;i++){
        if(!encoder.stdin.write(await frame(i/fps)))await once(encoder.stdin,'drain');
      }
    } finally {encoder.stdin.end()}
    const [code]=await finished;
    if(code!==0)throw Error(`Encoder failed: ${code}`);
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

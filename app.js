(()=>{
'use strict';

const $=s=>document.querySelector(s);
const STORAGE_KEY='matletica.state.v1';
const TOTAL_QUESTIONS=10;

const PM_MODES={plus:'Somme',minus:'Sottrazioni',mix:'Entrambe'};
const PM_LEVELS=[
  {number:1,description:'Numeri di 1 o 2 cifre',thresholds:[4,8,14],warningWaits:[3,4,2]},
  {number:2,description:'Numeri di 2 o 3 cifre',thresholds:[9,17,27],warningWaits:[7,9,2]},
  {number:3,description:'Numeri relativi',thresholds:[7,13,21],warningWaits:[5,7,2]}
];
const DISCIPLINES={
  polygons:{title:'POLIGONI',icon:'⬡',sub:'Formule e riconoscimento',color:'#287aab',oral:true,levels:[
    {label:'L1 · Nomi dei poligoni',thresholds:[5,9,15],warningWaits:[4,6,2],speedPenalties:[0,1,3]},
    {label:'L2 · Figure e segmenti',thresholds:[7,12,20],warningWaits:[5,8,2],speedPenalties:[0,1,3]},
    {label:'L3 · Figure ruotate',thresholds:[8,14,22],warningWaits:[6,8,2],speedPenalties:[0,1,3]}
  ]},
  factor:{title:'FACTOR',icon:'×ⁿ',sub:'Scomposizione in fattori primi',color:'#9b6732',oral:true,levels:[
    {label:'Da 1 a 100',range:[1,100],thresholds:[9,17,27],warningWaits:[8,10,2],speedPenalties:[0,1,3]}
  ]},
  plusMinus:{title:'PIÙoMENO!',icon:'±',sub:'Addizioni e sottrazioni',color:'#168f80',levels:Object.keys(PM_MODES).flatMap(mode=>PM_LEVELS.map(lv=>({...lv,mode,label:`${PM_MODES[mode]} · L${lv.number}`,recordKey:`${mode}_L${lv.number}`,speedPenalties:[0,1,3]})))},
  sums:{title:'Somme',icon:'+',sub:'Addizioni a mente',color:'#1f9d75',levels:[
    {label:'Livello 1',range:[0,10],thresholds:[2,4,7],warningWaits:[2,3,2],speedPenalties:[0,1,3]},
    {label:'Livello 2',range:[0,50],thresholds:[2,4,7],warningWaits:[2,3,2],speedPenalties:[0,1,3]},
    {label:'Livello 3',range:[11,99],thresholds:[4,6,9],warningWaits:[2,3,2],speedPenalties:[0,1,3]}
  ]},
  tables:{title:'Tabelline',icon:'×',sub:'Prodotti rapidi',color:'#e08124',levels:[
    {label:'Livello 1',a:[2,5],b:[2,9],thresholds:[3,5,8],warningWaits:[2,3,2],speedPenalties:[1,2,3],simple:true},
    {label:'Livello 2',a:[0,10],b:[0,10],thresholds:[2,4,7],warningWaits:[2,3,2],speedPenalties:[0,1,3]}
  ]},
  multiplications:{title:'Moltiplicazioni',icon:'××',sub:'Prodotti più impegnativi',color:'#b86618',levels:[
    {label:'Livello 2',number:2,recordKey:'L2',a:[0,10],b:[10,99],thresholds:[5,9,14],warningWaits:[4,5,2],speedPenalties:[0,1,3]},
    {label:'Livello 3',number:3,recordKey:'L3',a:[11,99],b:[11,99],thresholds:[15,25,35],warningWaits:[10,10,2],speedPenalties:[0,1,3]}
  ]},
  squares:{title:'Quadrati',icon:'x²',sub:'Eleva al quadrato',color:'#7059c7',levels:[
    {label:'Livello 1',range:[0,20],thresholds:[20,25,33],warningWaits:[5,8,2],speedPenalties:[1,2,3]},
    {label:'Livello 2',range:[11,99],thresholds:[20,25,33],warningWaits:[5,8,2],speedPenalties:[1,2,3]}
  ]},
  gcd:{title:'MCD',icon:'M',sub:'Massimo Comune Divisore',color:'#2678c8',levels:[
    {label:'Livello 1',a:[1,10],b:[1,10],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[0,1,3]},
    {label:'Livello 2',a:[2,20],b:[2,25],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[0,1,3]}
  ]},
  lcm:{title:'mcm',icon:'m',sub:'Minimo comune multiplo',color:'#3f67b1',levels:[
    {label:'Livello 1',range:[1,10],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[0,1,3]},
    {label:'Livello 2',range:[1,20],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[0,1,3]}
  ]},
  divisibility:{title:'Divisibilità',icon:'÷',sub:'Criteri di divisibilità',color:'#c77819',levels:[
    {label:'Facile',number:1,digits:[2],fast:5,slow:15,maxDivisors:3},
    {label:'Medio',number:2,digits:[3],fast:8,slow:20,maxDivisors:4},
    {label:'Difficile',number:3,digits:[4,5],fast:12,slow:30,maxDivisors:4}
  ]},
  primeRecognition:{title:'Numeri primi',icon:'P',sub:'Riconosci i numeri primi',color:'#4f77c7',levels:[
    {label:'Facile',number:1,min:2,max:19,count:8,fast:5,slow:15,primePattern:[2,3,4,2,5,3,4,2,3,5]},
    {label:'Medio',number:2,min:2,max:29,count:12,fast:7,slow:20,primePattern:[3,5,4,6,3,7,4,5,6,3]},
    {label:'Difficile',number:3,min:2,max:37,count:16,fast:9,slow:25,primePattern:[4,6,5,8,3,7,5,9,6,4]}
  ]},
  percent:{title:'Percentuali',icon:'%',sub:'Percentuali a mente',color:'#cf4f83',levels:[
    {label:'Livello 1',thresholds:[5,9,14],warningWaits:[4,5,2],speedPenalties:[0,1,3],p:[10,20,25,50,100,0],n:[100,1000,400,10,200,2000,4000]},
    {label:'Livello 2',thresholds:[6,14,20],warningWaits:[8,6,2],speedPenalties:[0,1,3],p:[10,20,25,50,5,30,60],n:[100,1000,400,10,200,2000,4000,150,300,1500,3000,50,500,30,60]},
    {label:'Livello 3',thresholds:[8,18,25],warningWaits:[10,7,2],speedPenalties:[0,1,3],p:[10,20,25,50,5,30,60,15,30,40,75,90,95,2,1],n:[100,1000,400,10,200,2000,4000,150,300,1500,3000,50,500,30,60,90,900,35,80]}
  ]},
  segments:{title:'Segmenti',icon:'↔',sub:'Somma, differenza, prodotto e rapporto',color:'#d5633b',levels:[
    {label:'Somma e differenza · L1',mode:'difference',number:1,range:[1,10],thresholds:[8,10,15],warningWaits:[2,5,2],speedPenalties:[0,1,3]},
    {label:'Somma e differenza · L2',mode:'difference',number:2,range:[1,20],thresholds:[9,12,16],warningWaits:[3,4,2],speedPenalties:[0,1,3]},
    {label:'Somma e prodotto · L1',mode:'product',number:1,recordKey:'product_L1',range:[1,10],thresholds:[8,10,15],warningWaits:[2,5,2],speedPenalties:[0,1,3]},
    {label:'Somma e prodotto · L2',mode:'product',number:2,recordKey:'product_L2',range:[1,20],thresholds:[9,12,16],warningWaits:[3,4,2],speedPenalties:[0,1,3]},
    {label:'Somma e rapporto · L1',mode:'ratio',number:1,recordKey:'ratio_L1',range:[1,10],thresholds:[8,10,15],warningWaits:[2,5,2],speedPenalties:[0,1,3]},
    {label:'Somma e rapporto · L2',mode:'ratio',number:2,recordKey:'ratio_L2',range:[1,20],thresholds:[9,12,16],warningWaits:[3,4,2],speedPenalties:[0,1,3]}
  ]},
  pythagoras:{title:'Pitagora',icon:'△',sub:'Teorema di Pitagora',color:'#178aa6',oral:true,levels:[
    {label:'Livello 1',thresholds:[10,20,25],warningWaits:[10,5,2],speedPenalties:[0,1,3],hidden:'hyp'},
    {label:'Livello 2',thresholds:[10,20,25],warningWaits:[10,5,2],speedPenalties:[0,1,3],hidden:'cat'}
  ]},
  polygonFormulas:{title:'POLIGONI',icon:'▱',sub:'Area e perimetro',color:'#0f8f73',oral:true,levels:[
    {label:'Livello 1',thresholds:[8,18,25],warningWaits:[10,7,2],speedPenalties:[0,1,3],shapes:['triangolo scaleno','triangolo isoscele','triangolo equilatero','triangolo rettangolo','quadrato','deltoide','rombo','parallelogramma','trapezio scaleno','trapezio isoscele','trapezio rettangolo','rettangolo']},
    {label:'Livello 2',thresholds:[8,18,25],warningWaits:[10,7,2],speedPenalties:[0,1,3],shapes:['triangolo scaleno','triangolo isoscele','triangolo equilatero','triangolo rettangolo','quadrato','deltoide','rombo','parallelogramma','trapezio scaleno','trapezio isoscele','trapezio rettangolo','rettangolo','cerchio','esagono','pentagono']}
  ]},
  solidFormulas:{title:'SOLIDI',icon:'⬡',sub:'Formule e riconoscimento',color:'#3476b8',oral:true,levels:[
    {label:'Formule',mode:'formulas',thresholds:[8,18,25],warningWaits:[10,7,2],speedPenalties:[0,1,3],solids:['cubo','piramide','prisma retto','cilindro','cono','parallelepipedo']},
    {label:'Riconoscimento',mode:'recognition',thresholds:[7,12,20],warningWaits:[5,8,2],speedPenalties:[0,1,3]}
  ]},
  fractionSums:{title:'Frazioni · Somma',icon:'½+',sub:'Somma e riduci',color:'#9b4db2',levels:[
    {label:'Livello 1',num:[0,5],den:[1,5],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[1,2,3]},
    {label:'Livello 2',num:[0,9],den:[1,10],thresholds:[12,16,24],warningWaits:[4,8,2],speedPenalties:[1,2,3]}
  ]},
  fractionProducts:{title:'Frazioni · Moltiplica',icon:'½×',sub:'Moltiplica e riduci',color:'#7a53c7',levels:[
    {label:'Livello 1',num:[1,5],den:[1,5],thresholds:[6,12,20],warningWaits:[6,8,2],speedPenalties:[0,1,3]},
    {label:'Livello 2',num:[1,10],den:[1,10],thresholds:[8,12,20],warningWaits:[4,8,2],speedPenalties:[1,2,3]}
  ]}
};

// Le due prove POLIGONI conservano le chiavi originali di record e cronologia.
const HOME_DISCIPLINES=Object.keys(DISCIPLINES).filter(kind=>kind!=='polygonFormulas');

const els={
  homeScreen:$('#homeScreen'),gameScreen:$('#gameScreen'),grid:$('#disciplineGrid'),
  homeBtn:$('#homeBtn'),backBtn:$('#backBtn'),athleteBtn:$('#athleteBtn'),athleteTopName:$('#athleteTopName'),welcomeName:$('#welcomeName'),
  themeBtn:$('#themeBtn'),soundBtn:$('#soundBtn'),fullscreenBtn:$('#fullscreenBtn'),infoBtn:$('#infoBtn'),installBtn:$('#installBtn'),
  gameTitle:$('#gameTitle'),gameLevel:$('#gameLevel'),recordMini:$('#recordMini'),
  hudProgress:$('#hudProgress'),hudCorrect:$('#hudCorrect'),hudWrong:$('#hudWrong'),hudTime:$('#hudTime'),hudSpeed:$('#hudSpeed'),
  hudCorrectLabel:$('#hudCorrectLabel'),hudWrongLabel:$('#hudWrongLabel'),hudSpeedLabel:$('#hudSpeedLabel'),
  sollyGame:$('#sollyGame'),gabbyGame:$('#gabbyGame'),speechBubble:$('#speechBubble'),
  questionHint:$('#questionHint'),questionText:$('#questionText'),visualArea:$('#visualArea'),solutionReveal:$('#solutionReveal'),
  answerForm:$('#answerForm'),answerInput:$('#answerInput'),oralControls:$('#oralControls'),oralAnsweredBtn:$('#oralAnsweredBtn'),teacherGrade:$('#teacherGrade'),teacherWrongBtn:$('#teacherWrongBtn'),teacherCorrectBtn:$('#teacherCorrectBtn'),feedbackLine:$('#feedbackLine'),
  athleteModal:$('#athleteModal'),athleteForm:$('#athleteForm'),athleteInput:$('#athleteInput'),cancelAthleteBtn:$('#cancelAthleteBtn'),
  confirmModal:$('#confirmModal'),confirmText:$('#confirmText'),confirmNo:$('#confirmNo'),confirmYes:$('#confirmYes'),
  resultModal:$('#resultModal'),resultMascot:$('#resultMascot'),resultTitle:$('#resultTitle'),resultScore:$('#resultScore'),resultScoreMax:$('#resultScoreMax'),resultScoreRing:$('#resultScoreRing'),resultTime:$('#resultTime'),resultAvg:$('#resultAvg'),resultSpeed:$('#resultSpeed'),resultRecord:$('#resultRecord'),resultMessage:$('#resultMessage'),resultHomeBtn:$('#resultHomeBtn'),resultRetryBtn:$('#resultRetryBtn'),resultNextBtn:$('#resultNextBtn'),
  resultTimeLabel:$('#resultTimeLabel'),resultAvgLabel:$('#resultAvgLabel'),resultSpeedLabel:$('#resultSpeedLabel'),resultRecordLabel:$('#resultRecordLabel'),
  criteriaModal:$('#criteriaModal'),closeCriteriaBtn:$('#closeCriteriaBtn'),
  primeModal:$('#primeModal'),closePrimeBtn:$('#closePrimeBtn'),
  pmModal:$('#pmModal'),pmForm:$('#pmForm'),pmPreview:$('#pmPreview'),pmRecord:$('#pmRecord'),closePmBtn:$('#closePmBtn'),pmSignBtn:$('#pmSignBtn'),
  segmentModal:$('#segmentModal'),segmentForm:$('#segmentForm'),segmentRecord:$('#segmentRecord'),closeSegmentBtn:$('#closeSegmentBtn'),
  polygonModal:$('#polygonModal'),polygonForm:$('#polygonForm'),polygonFormulaLevels:$('#polygonFormulaLevels'),polygonRecognitionLevels:$('#polygonRecognitionLevels'),polygonRecord:$('#polygonRecord'),closePolygonBtn:$('#closePolygonBtn'),
  solidModal:$('#solidModal'),solidForm:$('#solidForm'),solidRecord:$('#solidRecord'),closeSolidBtn:$('#closeSolidBtn'),
  infoModal:$('#infoModal'),closeInfoBtn:$('#closeInfoBtn'),
  reorderModal:$('#reorderModal'),reorderTitle:$('#reorderTitle'),reorderText:$('#reorderText'),reorderOptions:$('#reorderOptions'),reorderEndBtn:$('#reorderEndBtn'),closeReorderBtn:$('#closeReorderBtn')
};

let appState=loadState();
let game=null;
let installPrompt=null;
let timerRAF=0;
let questionStartRAF1=0;
let questionStartRAF2=0;
let questionStartToken=0;
let warningTimers=[];
let warningRunId=0;
let activeSpeech=null;
let speechResumeAt=0;
let audioCtx=null;
let reorderSourceKind=null;
let longPressTimer=0;
let longPressStart=null;
let suppressLevelClickUntil=0;

function defaultState(){return {theme:'light',sound:true,currentAthlete:'',athletes:{},disciplineOrder:[...HOME_DISCIPLINES]}}
function loadState(){
  try{return {...defaultState(),...JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')}}catch{return defaultState()}
}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(appState))}
function getDisciplineOrder(){
  const valid=HOME_DISCIPLINES,seen=new Set(),saved=Array.isArray(appState.disciplineOrder)?appState.disciplineOrder:[];
  const order=[];
  // Riunisci le vecchie schede nella posizione della prima delle due, senza spostare le altre.
  saved.forEach(oldKind=>{const k=oldKind==='polygonFormulas'?'polygons':oldKind;if(valid.includes(k)&&!seen.has(k)){seen.add(k);order.push(k)}});
  valid.forEach(k=>{if(!seen.has(k)){seen.add(k);order.push(k)}});
  if(JSON.stringify(order)!==JSON.stringify(saved)){appState.disciplineOrder=order;saveState()}
  return order;
}
function normName(s){return s.trim().replace(/\s+/g,' ').toLocaleLowerCase('it')}
function athleteData(){
  const k=normName(appState.currentAthlete||'');
  if(!k) return null;
  if(!appState.athletes[k]) appState.athletes[k]={displayName:appState.currentAthlete,records:{},history:[]};
  return appState.athletes[k];
}
function recKey(kind,level){const lv=DISCIPLINES[kind]?.levels?.[level];return `${kind}_${lv?.recordKey??level}`}
function getRecord(kind,level){return athleteData()?.records?.[recKey(kind,level)]||null}
function fmtTime(sec){if(sec==null||!Number.isFinite(sec))return '—';return `${sec.toFixed(sec<10?1:0)} s`}
function randInt(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function pick(arr){return arr[randInt(0,arr.length-1)]}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
function lcm(a,b){return Math.abs(a*b)/gcd(a,b)}
function reduceFraction(num,den){if(den<0){num=-num;den=-den}if(num===0)return {num:0,den:1};const g=gcd(num,den);return {num:num/g,den:den/g}}
function fractionText(num,den){return den===1?String(num):`${num}/${den}`}
function fractionHtml(num,den){return `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`}
function cleanNumber(n){return Math.abs(n-Math.round(n))<1e-10?String(Math.round(n)):String(Math.round(n*10000)/10000).replace('.',',')}
function perfectSqrtText(n){const r=Math.sqrt(n);return Number.isInteger(r)?String(r):`√${n}`}
const DIVISIBILITY_PRIMES=[2,3,5,7,11,13,17];
function divisibilityFactors(n){return DIVISIBILITY_PRIMES.filter(p=>n%p===0)}
function randomByDigits(digits){
  const d=pick(digits),min=d===1?0:10**(d-1),max=10**d-1;
  return randInt(min,max);
}
function buildDivisibilityNumber(lv,index){
  const easy=[0,1,2,1,3,0,2,1,2,3];
  const rich=[0,1,2,3,1,4,0,2,3,1];
  const pattern=lv.maxDivisors>=4?rich:easy;
  const wanted=Math.min(pattern[index%pattern.length],lv.maxDivisors||3);
  for(let tries=0;tries<1800;tries++){
    const n=randomByDigits(lv.digits),count=divisibilityFactors(n).length;
    if(count===wanted)return n;
  }
  return randomByDigits(lv.digits);
}
function divisibilitySpeedBonus(sec,lv){
  if(sec<=lv.fast)return 30;
  if(sec>=lv.slow)return 0;
  return Math.max(0,Math.min(30,Math.round(30*(lv.slow-sec)/(lv.slow-lv.fast))));
}
function isPrime(n){
  if(n<2)return false;
  for(let d=2;d*d<=n;d++)if(n%d===0)return false;
  return true;
}
function shuffled(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=randInt(0,i);[a[i],a[j]]=[a[j],a[i]]}
  return a;
}

/* POLIGONI! — coordinate geometriche, catalogo di quesiti e disegno SVG. */
function regularVertices(n){
  return Array.from({length:n},(_,i)=>{
    const a=Math.PI/2-Math.PI/n+i*2*Math.PI/n;
    return [100*Math.cos(a),100*Math.sin(a)];
  });
}
const GEO_SHAPES={
  equilatero:{group:'tri',name:'Triangolo equilatero',axis:'Rispetto ai lati',v:[[-90,52],[90,52],[0,52-90*Math.sqrt(3)]]},
  isoscele:{group:'tri',name:'Triangolo isoscele',axis:'Rispetto ai lati',v:[[-75,70],[75,70],[0,-110]]},
  scaleno:{group:'tri',name:'Triangolo scaleno',axis:'Rispetto ai lati',v:[[-105,65],[95,65],[-40,-65]]},
  acutangolo:{group:'tri',name:'Triangolo acutangolo',axis:'Rispetto agli angoli',v:[[-100,60],[100,60],[25,-100]]},
  ottusangolo:{group:'tri',name:'Triangolo ottusangolo',axis:'Rispetto agli angoli',v:[[-100,40],[100,40],[-50,-25]]},
  rettangoloTri:{group:'tri',name:'Triangolo rettangolo',axis:'Rispetto agli angoli',v:[[-100,65],[100,65],[-100,-75]],right:true},
  quadrato:{group:'quad',name:'Quadrato',v:[[-80,80],[80,80],[80,-80],[-80,-80]]},
  rettangolo:{group:'quad',name:'Rettangolo',v:[[-120,65],[120,65],[120,-65],[-120,-65]]},
  parallelogramma:{group:'quad',name:'Parallelogramma',v:[[-120,65],[70,65],[120,-65],[-70,-65]]},
  rombo:{group:'quad',name:'Rombo',v:[[-120,0],[0,75],[120,0],[0,-75]]},
  deltoide:{group:'quad',name:'Deltoide (aquilone)',v:[[0,100],[75,20],[0,-120],[-75,20]]},
  trapezioScaleno:{group:'quad',name:'Trapezio scaleno',v:[[-120,65],[120,65],[60,-65],[-85,-65]]},
  trapezioIsoscele:{group:'quad',name:'Trapezio isoscele',v:[[-120,65],[120,65],[65,-65],[-65,-65]]},
  trapezioRettangolo:{group:'quad',name:'Trapezio rettangolo',v:[[-120,65],[120,65],[55,-65],[-120,-65]]},
  esagono:{group:'reg',name:'Esagono regolare',v:regularVertices(6)},
  ettagono:{group:'reg',name:'Ettagono regolare',v:regularVertices(7)},
  ottagono:{group:'reg',name:'Ottagono regolare',v:regularVertices(8)}
};
function geoMid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
function geoProjection(p,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);
  return [a[0]+t*dx,a[1]+t*dy];
}
function geoHeight(shape,vertex){
  const v=GEO_SHAPES[shape].v,tip=v[vertex],foot=geoProjection(tip,v[0],v[1]);
  return {segment:[tip,foot],rightMark:[foot,v[1],tip]};
}
function geoPart(shape,key,answer,segment,extra={}){
  return {id:shape+':'+key,shape,answer,segment,...extra,part:true};
}
function geoCatalog(){
  const names=Object.entries(GEO_SHAPES).map(([shape,d])=>({id:shape+':name',shape,answer:d.name,axis:d.axis||'',part:false}));
  const parts=[];
  const side=(shape,i,key,answer,extra={})=>{
    const v=GEO_SHAPES[shape].v;parts.push(geoPart(shape,key,answer,[v[i],v[(i+1)%v.length]],extra));
  };
  side('rettangoloTri',0,'catetoBase','Cateto');
  side('rettangoloTri',2,'catetoVerticale','Cateto');
  side('rettangoloTri',1,'ipotenusa','Ipotenusa');
  for(const shape of ['isoscele','scaleno','equilatero']){
    const height=geoHeight(shape,2);
    side(shape,0,'base','Base',{guides:[height.segment],rightMark:height.rightMark});
    parts.push(geoPart(shape,'altezza','Altezza',height.segment,{rightMark:height.rightMark}));
  }
  side('isoscele',1,'obliquo','Lato obliquo');
  side('isoscele',2,'obliquo2','Lato obliquo');
  side('scaleno',1,'obliquo','Lato obliquo');
  for(const shape of ['quadrato','rettangolo','parallelogramma','rombo','deltoide','trapezioScaleno','trapezioIsoscele','trapezioRettangolo']){
    const v=GEO_SHAPES[shape].v;
    side(shape,1,'lato','Lato');
    if(['quadrato','rettangolo','parallelogramma','trapezioScaleno','trapezioIsoscele','trapezioRettangolo'].includes(shape))
      parts.push(geoPart(shape,'diagonale','Diagonale',[v[0],v[2]]));
    if(['parallelogramma','trapezioScaleno','trapezioIsoscele','trapezioRettangolo'].includes(shape)){
      const height=geoHeight(shape,3);
      // Nei trapezi rettangoli scegli il vertice superiore non allineato alla base.
      const alt=shape==='trapezioRettangolo'?geoHeight(shape,2):height;
      parts.push(geoPart(shape,'altezza','Altezza',alt.segment,{rightMark:alt.rightMark}));
    }
    if(['rombo','deltoide'].includes(shape)){
      const d1=[v[0],v[2]],d2=[v[1],v[3]],length=d=>Math.hypot(d[0][0]-d[1][0],d[0][1]-d[1][1]);
      const [major,minor]=length(d1)>length(d2)?[d1,d2]:[d2,d1];
      parts.push(geoPart(shape,'diagMaggiore','Diagonale maggiore',major,{guides:[minor]}));
      parts.push(geoPart(shape,'diagMinore','Diagonale minore',minor,{guides:[major]}));
    }
  }
  for(const shape of ['esagono','ettagono','ottagono']){
    const v=GEO_SHAPES[shape].v,foot=geoMid(v[0],v[1]);
    side(shape,0,'lato','Lato');
    parts.push(geoPart(shape,'apotema','Apotema',[[0,0],foot],{rightMark:[foot,v[1],[0,0]],center:true}));
  }
  return {names,parts};
}
function geoRightMark(o,a,b,r=12){
  const unit=p=>{const d=Math.hypot(p[0]-o[0],p[1]-o[1]);return [(p[0]-o[0])/d,(p[1]-o[1])/d]};
  const u=unit(a),v=unit(b);
  return [[o[0]+r*u[0],o[1]+r*u[1]],[o[0]+r*(u[0]+v[0]),o[1]+r*(u[1]+v[1])],[o[0]+r*v[0],o[1]+r*v[1]]];
}
// Raggruppa automaticamente i lati congruenti dalle coordinate effettive.
// I lati senza un altro lato congruente rimangono senza trattini.
function geoCongruenceGroups(v){
  const groups=[];
  for(let i=0;i<v.length;i++){
    const a=v[i],b=v[(i+1)%v.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    let group=groups.find(g=>Math.abs(g.length-length)<=1e-8*Math.max(1,g.length,length));
    if(!group){group={length,edges:[]};groups.push(group)}
    group.edges.push(i);
  }
  return groups.filter(g=>g.edges.length>1).map(g=>g.edges);
}
function geoCongruenceMarks(v,transform){
  let drawing='';
  // Un trattino per il primo gruppo, due per il secondo, ecc.
  geoCongruenceGroups(v).forEach((edges,groupIndex)=>{
    const count=groupIndex+1;
    for(const i of edges){
      const [ax,ay]=transform(v[i]),[bx,by]=transform(v[(i+1)%v.length]);
      const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
      for(let k=0;k<count;k++){
        const along=(k-(count-1)/2)*8,mx=(ax+bx)/2+along*ux,my=(ay+by)/2+along*uy;
        drawing+='<line class="geo-congruence" x1="'+(mx-9*uy).toFixed(2)+'" y1="'+(my+9*ux).toFixed(2)+'" x2="'+(mx+9*uy).toFixed(2)+'" y2="'+(my-9*ux).toFixed(2)+'"/>';
      }
    }
  });
  return drawing;
}
// Angoli interni dei poligoni convessi, ricavati dalle coordinate reali.
// Tutti gli angoli retti ricevono il quadratino; gli altri angoli
// congruenti ricevono lo stesso numero di archetti.
function geoAngleGroups(v){
  const groups=[];
  for(let i=0;i<v.length;i++){
    const o=v[i],a=v[(i+v.length-1)%v.length],b=v[(i+1)%v.length];
    const ux=a[0]-o[0],uy=a[1]-o[1],vx=b[0]-o[0],vy=b[1]-o[1];
    const cosine=(ux*vx+uy*vy)/(Math.hypot(ux,uy)*Math.hypot(vx,vy));
    const angle=Math.acos(Math.max(-1,Math.min(1,cosine)));
    let group=groups.find(g=>Math.abs(g.angle-angle)<1e-8);
    if(!group){group={angle,vertices:[]};groups.push(group)}
    group.vertices.push(i);
  }
  return groups;
}
function geoAngleMarks(shape,transform){
  const v=shape.v,groups=geoAngleGroups(v);
  const isRight=group=>Math.abs(group.angle-Math.PI/2)<1e-8;
  const congruent=groups.filter(g=>!isRight(g)&&g.vertices.length>1);
  // Nei triangoli da classificare secondo gli angoli, l'angolo maggiore
  // permette di distinguere acutangolo, rettangolo e ottusangolo.
  if(shape.axis==='Rispetto agli angoli'){
    const largest=groups.reduce((a,b)=>a.angle>b.angle?a:b);
    if(!isRight(largest)&&!congruent.includes(largest))congruent.push(largest);
  }
  const screenPoint=p=>p.map(n=>n.toFixed(2)).join(',');
  const around=i=>[transform(v[i]),transform(v[(i+v.length-1)%v.length]),transform(v[(i+1)%v.length])];
  let drawing='';
  for(const g of groups.filter(isRight))for(const i of g.vertices){
    drawing+='<polyline class="geo-angle-right" points="'+geoRightMark(...around(i),14).map(screenPoint).join(' ')+'"/>';
  }
  congruent.forEach((g,groupIndex)=>{
    for(const i of g.vertices){
      const [o,a,b]=around(i);
      const unit=p=>{const dx=p[0]-o[0],dy=p[1]-o[1],d=Math.hypot(dx,dy);return [dx/d,dy/d]};
      const u=unit(a),w=unit(b),sweep=u[0]*w[1]-u[1]*w[0]>0?1:0;
      for(let k=0;k<=groupIndex;k++){
        const r=16+k*6,p=[o[0]+r*u[0],o[1]+r*u[1]],q=[o[0]+r*w[0],o[1]+r*w[1]];
        drawing+='<path class="geo-angle-arc" d="M'+screenPoint(p)+' A'+r+' '+r+' 0 0 '+sweep+' '+screenPoint(q)+'"/>';
      }
    }
  });
  return drawing;
}
function geoSvg(card,angle){
  const shape=GEO_SHAPES[card.shape],v=shape.v;
  const cx=(Math.min(...v.map(p=>p[0]))+Math.max(...v.map(p=>p[0])))/2;
  const cy=(Math.min(...v.map(p=>p[1]))+Math.max(...v.map(p=>p[1])))/2;
  const t=angle*Math.PI/180,co=Math.cos(t),si=Math.sin(t);
  const rotate=p=>[(p[0]-cx)*co-(p[1]-cy)*si,(p[0]-cx)*si+(p[1]-cy)*co];
  const rv=v.map(rotate);
  const minX=Math.min(...rv.map(p=>p[0])),maxX=Math.max(...rv.map(p=>p[0]));
  const minY=Math.min(...rv.map(p=>p[1])),maxY=Math.max(...rv.map(p=>p[1]));
  const scale=Math.min(300/(maxX-minX),196/(maxY-minY));
  const transform=p=>{const [x,y]=rotate(p);return [180+(x-(minX+maxX)/2)*scale,120+(y-(minY+maxY)/2)*scale]};
  const xy=p=>transform(p).map(n=>n.toFixed(2)).join(',');
  const points=ps=>ps.map(xy).join(' ');
  const line=(seg,cls)=>'<polyline class="'+cls+'" points="'+points(seg)+'"/>';
  let drawing='<polygon class="geo-outline" points="'+points(v)+'"/>';
  // Nelle domande sulle parti non aggiungere segni che interferiscano
  // con il segmento arancione o con i suoi punti di costruzione.
  if(!card.part)drawing+=geoCongruenceMarks(v,transform)+geoAngleMarks(shape,transform);
  for(const guide of card.guides||[])drawing+=line(guide,'geo-guide');
  if(card.part&&shape.right)drawing+=line(geoRightMark(v[0],v[1],v[2]),'geo-right');
  if(card.rightMark)drawing+=line(geoRightMark(...card.rightMark),'geo-right');
  if(card.center){const p=transform([0,0]);drawing+='<circle class="geo-center" cx="'+p[0].toFixed(2)+'" cy="'+p[1].toFixed(2)+'" r="3"/>'}
  if(card.segment)drawing+=line(card.segment,'geo-highlight');
  return '<svg class="geo-svg" viewBox="0 0 360 240" role="img" aria-label="Figura geometrica da riconoscere">'+drawing+'</svg>';
}
function geoSample(pool,count,distinctAnswers=false){
  const remaining=shuffled(pool),chosen=[],used=new Set();
  const take=predicate=>{
    const i=remaining.findIndex(c=>predicate(c)&&(!distinctAnswers||!used.has(c.answer)));
    if(i<0)return;
    const c=remaining.splice(i,1)[0];chosen.push(c);used.add(c.answer);
  };
  // Ogni insieme contiene triangoli, quadrilateri e poligoni regolari.
  for(const g of shuffled(['tri','quad','reg']))take(c=>GEO_SHAPES[c.shape].group===g);
  while(chosen.length<count){
    const previous=chosen.length;take(()=>true);
    if(chosen.length===previous)throw Error('Catalogo POLIGONI insufficiente');
  }
  return chosen;
}
function buildGeometryPlan(level){
  const {names,parts}=geoCatalog();
  const cards=level===0?geoSample(names,10):shuffled([...geoSample(names,5),...geoSample(parts,5,true)]);
  return cards.map(card=>{
    const angle=level===2?randInt(15,345):0;
    return {html:'<span class="geo-question-title">Come si chiama?</span>',hint:card.axis||'',speak:'Come si chiama?',oral:true,geometry:true,teacherFormula:true,correctText:card.answer,solution:card.answer,svg:geoSvg(card,angle),card,angle};
  });
}

/* FORMULE · SOLIDI — modelli tridimensionali retti e schede di riconoscimento.
   Assi cartesiani: (x,y) nel piano di base, z perpendicolare alla base.
   Le piramidi hanno il vertice sulla verticale dell'incentro della base. */
const SOLID_BASES={
  square:[[-1,-1],[1,-1],[1,1],[-1,1]],
  rectangle:[[-1.55,-.85],[1.55,-.85],[1.55,.85],[-1.55,.85]],
  triangle:[[-1.35,-1.35/Math.sqrt(3)],[1.35,-1.35/Math.sqrt(3)],[0,2.7/Math.sqrt(3)]],
  rightTriangle:[[-1.25,-.85],[1.25,-.85],[-1.25,1.05]],
  rhombus:[[0,-1.05],[1.6,0],[0,1.05],[-1.6,0]],
  parallelogram:[[-1.95,-.85],[.45,-.85],[1.95,.85],[-.45,.85]],
  trapezoid:[[-1.5,-Math.sqrt(.9)],[1.5,-Math.sqrt(.9)],[.6,Math.sqrt(.9)],[-.6,Math.sqrt(.9)]],
  pentagon:Array.from({length:5},(_,i)=>[1.32*Math.cos(-Math.PI/2+i*2*Math.PI/5),1.32*Math.sin(-Math.PI/2+i*2*Math.PI/5)]),
  hexagon:Array.from({length:6},(_,i)=>[1.35*Math.cos(i*2*Math.PI/6),1.35*Math.sin(i*2*Math.PI/6)])
};
const SOLID_MODELS={
  cube:{name:'Cubo',group:'box',type:'prism',base:'square',h:2},
  box:{name:'Parallelepipedo rettangolo',group:'box',type:'prism',base:'rectangle',h:1.55},
  triangularPrism:{name:'Prisma retto a base triangolare',group:'prism',type:'prism',base:'triangle',h:2.55},
  rightTriangularPrism:{name:'Prisma retto a base triangolare',group:'prism',type:'prism',base:'rightTriangle',h:2.25},
  squarePrism:{name:'Prisma retto a base quadrata',group:'prism',type:'prism',base:'square',h:3.25},
  rhombicPrism:{name:'Prisma retto a base di rombo',group:'prism',type:'prism',base:'rhombus',h:2.4},
  parallelogramPrism:{name:'Prisma retto a base di parallelogramma',group:'prism',type:'prism',base:'parallelogram',h:2.4},
  trapezoidalPrism:{name:'Prisma retto a base di trapezio',group:'prism',type:'prism',base:'trapezoid',h:2.45},
  pentagonalPrism:{name:'Prisma retto a base pentagonale',group:'prism',type:'prism',base:'pentagon',h:2.3},
  hexagonalPrism:{name:'Prisma retto a base esagonale',group:'prism',type:'prism',base:'hexagon',h:2.4},
  squarePyramid:{name:'Piramide retta a base quadrata',group:'pyramid',type:'pyramid',base:'square',h:2.55},
  triangularPyramid:{name:'Piramide retta a base triangolare',group:'pyramid',type:'pyramid',base:'triangle',h:2.45},
  rhombicPyramid:{name:'Piramide retta a base di rombo',group:'pyramid',type:'pyramid',base:'rhombus',h:2.5},
  trapezoidalPyramid:{name:'Piramide retta a base di trapezio',group:'pyramid',type:'pyramid',base:'trapezoid',h:2.5},
  cylinder:{name:'Cilindro (retto)',group:'round',type:'cylinder',r:1.15,h:2.4},
  cone:{name:'Cono (retto)',group:'round',type:'cone',r:1.25,h:2.6},
  tetrahedron:{name:'Tetraedro regolare',group:'platonic',type:'platonic',az:31,el:28},
  octahedron:{name:'Ottaedro regolare',group:'platonic',type:'platonic',az:33,el:26},
  icosahedron:{name:'Icosaedro regolare',group:'platonic',type:'platonic',az:45,el:35},
  dodecahedron:{name:'Dodecaedro regolare',group:'platonic',type:'platonic',az:5,el:31}
};
// Coordinate esatte dei quattro solidi platonici diversi dal cubo.
const PLATONIC_PHI=(1+Math.sqrt(5))/2;
const PLATONIC_SIGNS=[-1,1];
const PLATONIC_VERTICES={
  tetrahedron:[[-1,-1/Math.sqrt(3),0],[1,-1/Math.sqrt(3),0],[0,2/Math.sqrt(3),0],[0,0,2*Math.sqrt(2/3)]],
  octahedron:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
  icosahedron:PLATONIC_SIGNS.flatMap(a=>PLATONIC_SIGNS.flatMap(b=>[[0,a,b*PLATONIC_PHI],[a,b*PLATONIC_PHI,0],[a*PLATONIC_PHI,0,b]])),
  dodecahedron:[
    ...PLATONIC_SIGNS.flatMap(a=>PLATONIC_SIGNS.flatMap(b=>PLATONIC_SIGNS.map(c=>[a,b,c]))),
    ...PLATONIC_SIGNS.flatMap(a=>PLATONIC_SIGNS.flatMap(b=>[[0,a/PLATONIC_PHI,b*PLATONIC_PHI],[a/PLATONIC_PHI,b*PLATONIC_PHI,0],[a*PLATONIC_PHI,0,b/PLATONIC_PHI]]))
  ]
};
const platonicAdd=(a,b)=>a.map((v,i)=>v+b[i]);
const platonicSub=(a,b)=>a.map((v,i)=>v-b[i]);
const platonicMul=(a,k)=>a.map(v=>v*k);
const platonicDot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const platonicCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const platonicUnit=a=>platonicMul(a,1/Math.hypot(...a));
const platonicMean=ps=>platonicMul(ps.reduce(platonicAdd,[0,0,0]),1/ps.length);
// Inviluppo convesso: raggruppa i vertici complanari di ogni faccia,
// senza triangolare i pentagoni del dodecaedro.
function platonicMesh(points){
  const origin=platonicMean(points),vertices=points.map(p=>platonicSub(p,origin)),faces=[],keys=new Set(),eps=1e-8;
  const n=vertices.length;
  for(let i=0;i<n-2;i++)for(let j=i+1;j<n-1;j++)for(let k=j+1;k<n;k++){
    const a=vertices[i],cross=platonicCross(platonicSub(vertices[j],a),platonicSub(vertices[k],a));
    if(Math.hypot(...cross)<eps)continue;
    let normal=platonicUnit(cross);
    const distances=vertices.map(p=>platonicDot(normal,platonicSub(p,a)));
    const lo=Math.min(...distances),hi=Math.max(...distances);
    if(lo < -eps && hi > eps)continue;
    if(hi>eps)normal=platonicMul(normal,-1);
    const ids=distances.flatMap((d,i)=>Math.abs(d)<eps?[i]:[]);
    if(ids.length<3)continue;
    const key=ids.join(':');
    if(keys.has(key))continue;
    keys.add(key);
    const center=platonicMean(ids.map(i=>vertices[i]));
    const u=platonicUnit(platonicSub(vertices[ids[0]],center)),v=platonicCross(normal,u);
    const angle=i=>{const p=platonicSub(vertices[i],center);return Math.atan2(platonicDot(p,v),platonicDot(p,u))};
    ids.sort((i,j)=>angle(i)-angle(j));
    faces.push({ids,normal});
  }
  return {vertices,faces};
}
const PLATONIC_MESHES=Object.fromEntries(Object.entries(PLATONIC_VERTICES).map(([name,vertices])=>[name,platonicMesh(vertices)]));

function solidPlatonicDrawing(card){
  const model=SOLID_MODELS[card.shape],mesh=PLATONIC_MESHES[card.shape],{vertices}=mesh;
  const az=model.az*Math.PI/180,el=model.el*Math.PI/180,ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
  const view=[sa*ce,-ca*ce,se],project=([x,y,z])=>[ca*x+sa*y,se*(sa*x-ca*y)-ce*z];
  const extent=vertices.map(project),xs=extent.map(p=>p[0]),ys=extent.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(300/(maxX-minX),196/(maxY-minY));
  const screen=p=>{const [x,y]=project(p);return [180+(x-(minX+maxX)/2)*scale,120+(y-(minY+maxY)/2)*scale]};
  const xy=p=>screen(p).map(v=>v.toFixed(2)).join(',');
  const pts=ids=>ids.map(i=>xy(vertices[i])).join(' ');
  const poly=(ids,cls)=>'<polygon class="'+cls+'" points="'+pts(ids)+'"/>';
  const line=(ids,cls)=>'<polyline class="'+cls+'" points="'+pts(ids)+'"/>';
  const faces=mesh.faces.map(f=>({...f,facing:platonicDot(f.normal,view)}));
  const visible=faces.filter(f=>f.facing>1e-8).sort((a,b)=>b.facing-a.facing);
  const face=visible[0],edges=new Map();
  let svg='';
  for(const f of visible){
    const shade=f.normal[2]>.45?'solid-face-top':f.facing>.65?'solid-face-front':'solid-face-side';
    svg+=poly(f.ids,'solid-face '+shade);
  }
  for(const f of faces)for(let k=0;k<f.ids.length;k++){
    const a=f.ids[k],b=f.ids[(k+1)%f.ids.length],id=[a,b].sort((a,b)=>a-b).join(':');
    const old=edges.get(id);edges.set(id,{a,b,visible:(old?.visible||false)||f.facing>1e-8});
  }
  for(const e of edges.values())if(!e.visible)svg+=line([e.a,e.b],'solid-hidden');
  for(const e of edges.values())if(e.visible)svg+=line([e.a,e.b],'solid-edge');
  // Il tetraedro regolare si distingue dalla piramide triangolare
  // generica perché tutti e sei gli spigoli sono congruenti.
  if(!card.part&&card.shape==='tetrahedron')for(const e of edges.values()){
    const [ax,ay]=screen(vertices[e.a]),[bx,by]=screen(vertices[e.b]);
    const d=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/d,uy=(by-ay)/d,mx=(ax+bx)/2,my=(ay+by)/2;
    svg+='<line class="solid-base-mark" x1="'+(mx-4*uy).toFixed(2)+'" y1="'+(my+4*ux).toFixed(2)+'" x2="'+(mx+4*uy).toFixed(2)+'" y2="'+(my-4*ux).toFixed(2)+'"/>';
  }
  if(card.key==='face')svg+=poly(face.ids,'solid-accent-face solid-accent-boundary');
  if(card.key==='edge'){
    const length=e=>{const [ax,ay]=screen(vertices[e.a]),[bx,by]=screen(vertices[e.b]);return Math.hypot(bx-ax,by-ay)};
    const edge=[...edges.values()].filter(e=>e.visible).sort((a,b)=>length(b)-length(a))[0];
    svg+=line([edge.a,edge.b],'solid-accent-line');
  }
  if(card.key==='vertex'){
    const i=vertices.reduce((best,p,i)=>platonicDot(p,view)>platonicDot(vertices[best],view)?i:best,0);
    const [x,y]=screen(vertices[i]);
    svg+='<circle class="solid-accent-point" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="6"/>';
  }
  const dense=card.shape==='icosahedron'||card.shape==='dodecahedron';
  return '<svg class="solid-svg'+(dense?' platonic-dense':'')+'" viewBox="0 0 360 240" role="img" aria-label="Solido geometrico da riconoscere">'+svg+'</svg>';
}
const SOLID_PARTS={vertex:'Vertice',edge:'Spigolo',face:'Faccia laterale',base:'Base',height:'Altezza',apothem:'Apotema'};
function solidCatalog(){
  const names=[],parts=[];
  for(const [shape,model] of Object.entries(SOLID_MODELS)){
    names.push({id:shape+':name',shape,answer:model.name,part:false});
    const keys=model.type==='platonic'?['vertex','edge','face']:
      model.type==='prism'?['vertex','edge','face','base','height']:
      model.type==='pyramid'?['vertex','edge','face','base','height','apothem']:
      model.type==='cylinder'?['base','height']:['vertex','base','height','apothem'];
    for(const key of keys)parts.push({id:shape+':'+key,shape,key,answer:model.type==='platonic'&&key==='face'?'Faccia':SOLID_PARTS[key],part:true});
  }
  return {names,parts};
}
// Vista ortogonale della base in vera forma: la prospettiva del solido
// non può alterare gli angoli e il rapporto fra le diagonali di questo riquadro.
function solidBasePlan(baseName){
  const v=SOLID_BASES[baseName],dx=Math.max(...v.map(p=>p[0]))-Math.min(...v.map(p=>p[0])),dy=Math.max(...v.map(p=>p[1]))-Math.min(...v.map(p=>p[1]));
  const scale=Math.min(100/dx,84/dy),cx=290,cy=124;
  const screen=p=>[cx+p[0]*scale,cy+p[1]*scale];
  const xy=p=>p.map(x=>x.toFixed(2)).join(',');
  const ps=v.map(screen),pts=ps.map(xy).join(' ');
  let svg='<g class="solid-base-plan">';
  svg+='<rect class="solid-base-plan-panel" x="231" y="39" width="118" height="162" rx="9"/>';
  svg+='<text class="solid-base-plan-title" x="290" y="55">BASE</text>';
  svg+='<text class="solid-base-plan-label" x="290" y="68">Vista dall’alto</text>';
  svg+='<polygon class="solid-base-plan-outline" points="'+pts+'"/>';
  svg+='<polyline class="solid-base-plan-diagonal" points="'+xy(ps[0])+' '+xy(ps[2])+'"/>';
  svg+='<polyline class="solid-base-plan-diagonal" points="'+xy(ps[1])+' '+xy(ps[3])+'"/>';
  // Tutti e quattro i lati sono congruenti in ambedue le figure.
  for(let i=0;i<ps.length;i++){
    const [ax,ay]=ps[i],[bx,by]=ps[(i+1)%ps.length],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,mx=(ax+bx)/2,my=(ay+by)/2;
    svg+='<line class="solid-base-mark" x1="'+(mx-3.5*uy).toFixed(2)+'" y1="'+(my+3.5*ux).toFixed(2)+'" x2="'+(mx+3.5*uy).toFixed(2)+'" y2="'+(my-3.5*ux).toFixed(2)+'"/>';
  }
  // Il quadratino sul vertice del quadrato evidenzia l'angolo retto,
  // che il rombo non quadrato non possiede.
  if(baseName==='square'){
    svg+='<polyline class="solid-right" points="'+geoRightMark(ps[0],ps[1],ps[3],8).map(xy).join(' ')+'"/>';
  }else{
    // Nel rombo le diagonali si incontrano ad angolo retto.
    svg+='<polyline class="solid-right" points="'+geoRightMark([cx,cy],ps[1],ps[0],7).map(xy).join(' ')+'"/>';
  }
  svg+='<text class="solid-base-plan-relation" x="290" y="188">'+(baseName==='square'?'d₁ = d₂':'D ≠ d')+'</text>';
  return svg+'</g>';
}
function solidDrawing(card){
  const m=SOLID_MODELS[card.shape],key=card.key,h=m.h;
  if(m.type==='platonic')return solidPlatonicDrawing(card);
  const showBasePlan=!card.part&&['square','rhombus'].includes(m.base);
  const azDegrees={rhombus:14,parallelogram:19,trapezoid:6,triangle:44,rightTriangle:20,pentagon:23,hexagon:16}[m.base]||34;
  const az=azDegrees*Math.PI/180,el=(m.base&&m.base!=='square'&&m.base!=='rectangle'?40:34)*Math.PI/180,ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
  const view=[sa*ce,-ca*ce,se];
  const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const mid=(a,b)=>mul(add(a,b),.5),unit=a=>mul(a,1/Math.hypot(...a));
  // Proiezione ortografica: ogni spigolo verticale rimane verticale.
  const project=([x,y,z])=>[ca*x+sa*y,se*(sa*x-ca*y)-ce*z];
  const center=(z=0)=>[0,0,z],at=(p,z)=>[p[0],p[1],z],top=center(h);
  const round=m.type==='cone'||m.type==='cylinder',prism=m.type==='prism';
  const base=round?Array.from({length:96},(_,i)=>[m.r*Math.cos(i*Math.PI/48),m.r*Math.sin(i*Math.PI/48),0]):SOLID_BASES[m.base].map(p=>at(p,0));
  const upper=base.map(p=>at(p,h));
  const extent=[...base,...(prism||m.type==='cylinder'?upper:[top])].map(project);
  const minX=Math.min(...extent.map(p=>p[0])),maxX=Math.max(...extent.map(p=>p[0]));
  const minY=Math.min(...extent.map(p=>p[1])),maxY=Math.max(...extent.map(p=>p[1]));
  const scale=Math.min((showBasePlan?216:300)/(maxX-minX),196/(maxY-minY));
  const screen=p=>{const [x,y]=project(p);return [(showBasePlan?116:180)+(x-(minX+maxX)/2)*scale,120+(y-(minY+maxY)/2)*scale]};
  const xy=p=>screen(p).map(v=>v.toFixed(2)).join(',');
  const pts=ps=>ps.map(xy).join(' ');
  const poly=(ps,cls)=>'<polygon class="'+cls+'" points="'+pts(ps)+'"/>';
  const line=(ps,cls)=>'<polyline class="'+cls+'" points="'+pts(ps)+'"/>';
  const circle=(p,cls,r=5)=>{const [x,y]=screen(p);return '<circle class="'+cls+'" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+r+'"/>'};
  let svg='';
  const markRight=(o,a,b)=>{
    const u=mul(unit(sub(a,o)),.17),v=mul(unit(sub(b,o)),.17);
    return line([add(o,u),add(add(o,u),v),add(o,v)],'solid-right');
  };
  if(!round){
    const n=base.length,vertices=prism?[...base,...upper]:[...base,top],apex=n;
    const faces=[{ids:Array.from({length:n},(_,i)=>n-1-i),base:true}];
    if(prism)faces.push({ids:Array.from({length:n},(_,i)=>n+i),base:true});
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      faces.push({ids:prism?[i,j,j+n,i+n]:[i,j,apex],side:i});
    }
    for(const f of faces){
      f.points=f.ids.map(i=>vertices[i]);
      f.normal=unit(cross(sub(f.points[1],f.points[0]),sub(f.points[2],f.points[0])));
      f.facing=dot(f.normal,view);
    }
    const visible=faces.filter(f=>f.facing>1e-8);
    const sides=visible.filter(f=>!f.base).sort((a,b)=>b.facing-a.facing);
    const face=sides[0],i=face.side,j=(i+1)%n;
    for(const f of visible)svg+=poly(f.points,'solid-face '+(f.base?'solid-face-top':f===face?'solid-face-front':'solid-face-side'));
    // Spigolo comune a due facce: continuo se almeno una faccia è visibile.
    const edges=new Map();
    for(const f of faces)for(let k=0;k<f.ids.length;k++){
      const a=f.ids[k],b=f.ids[(k+1)%f.ids.length],id=[a,b].sort((a,b)=>a-b).join(':');
      const old=edges.get(id);edges.set(id,{a,b,visible:(old?.visible||false)||f.facing>1e-8});
    }
    for(const e of edges.values())if(!e.visible)svg+=line([vertices[e.a],vertices[e.b]],'solid-hidden');
    for(const e of edges.values())if(e.visible)svg+=line([vertices[e.a],vertices[e.b]],'solid-edge');
    if(!card.part){
      // Segni geometrici neutri sulla base: rendono non ambigui lati congruenti e angoli retti
      // senza colorare alcuna parte come oggetto della domanda.
      const ps=prism?upper:base;
      const tick=(a,b,count)=>{
        const [ax,ay]=screen(a),[bx,by]=screen(b),dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
        for(let k=0;k<count;k++){
          const off=(k-(count-1)/2)*5,mx=(ax+bx)/2+off*ux,my=(ay+by)/2+off*uy;
          svg+='<line class="solid-base-mark" x1="'+(mx-4*uy).toFixed(2)+'" y1="'+(my+4*ux).toFixed(2)+'" x2="'+(mx+4*uy).toFixed(2)+'" y2="'+(my-4*ux).toFixed(2)+'"/>';
        }
      };
      if(['square','rhombus','triangle'].includes(m.base))for(let k=0;k<n;k++)tick(ps[k],ps[(k+1)%n],1);
      if(['rectangle','parallelogram'].includes(m.base))for(let k=0;k<n;k++)tick(ps[k],ps[(k+1)%n],k%2+1);
      if(['square','rectangle','rightTriangle'].includes(m.base))svg+=markRight(ps[0],ps[1],ps[n-1]);
      if(showBasePlan){
        svg+=line([ps[0],ps[2]],'solid-base-diagonal')+line([ps[1],ps[3]],'solid-base-diagonal');
      }
    }
    if(key==='base'){
      const ps=prism?upper:base;
      svg+=poly(ps,'solid-accent-face');
      for(let k=0;k<n;k++){
        const a=k+(prism?n:0),b=(k+1)%n+(prism?n:0),e=edges.get([a,b].sort((a,b)=>a-b).join(':'));
        svg+=line([vertices[a],vertices[b]],'solid-accent-outline'+(e.visible?'':' solid-accent-hidden'));
      }
    }
    if(key==='face')svg+=poly(face.points,'solid-accent-face solid-accent-boundary');
    if(key==='vertex')svg+=circle(prism?upper[i]:top,'solid-accent-point',6);
    if(key==='edge')svg+=line(prism?[upper[i],upper[j]]:[base[i],top],'solid-accent-line');
    if(key==='height'){
      const foot=prism?mul(base.reduce(add,[0,0,0]),1/n):center();
      const high=at(foot,h),toward=mid(base[i],base[j]);
      svg+=line([foot,toward],'solid-guide')+markRight(foot,toward,high);
      svg+=line([foot,high],'solid-accent-line solid-interior')+circle(foot,'solid-center',2.5);
    }
    if(key==='apothem'){
      // Piede della perpendicolare dal centro della base al lato della faccia.
      const a=base[i],b=base[j],d=sub(b,a),foot=add(a,mul(d,-dot(a,d)/dot(d,d)));
      svg+=markRight(foot,a,top)+line([foot,top],'solid-accent-line');
    }
  }else{
    // Circonferenza nel sistema orientato verso l'osservatore.
    const rim=(t,z)=>[m.r*(ca*Math.cos(t)+sa*Math.sin(t)),m.r*(sa*Math.cos(t)-ca*Math.sin(t)),z];
    const arc=(from,to,z)=>Array.from({length:65},(_,i)=>rim(from+(to-from)*i/64,z));
    const full=z=>arc(0,2*Math.PI,z);
    if(m.type==='cylinder'){
      const front=arc(0,Math.PI,0),back=arc(Math.PI,2*Math.PI,0);
      svg+=poly([...front,...arc(Math.PI,0,h)],'solid-face solid-face-front');
      svg+=line(back,'solid-hidden')+line(front,'solid-edge');
      svg+=line([rim(0,0),rim(0,h)],'solid-edge')+line([rim(Math.PI,0),rim(Math.PI,h)],'solid-edge');
      svg+=poly(full(h),'solid-face solid-face-top')+line(full(h),'solid-edge');
      if(key==='base')svg+=poly(full(h),'solid-accent-face solid-accent-boundary');
    }else{
      // Generatrici tangenti alla proiezione ellittica della base.
      const tangent=Math.asin(m.r*se/(h*ce)),from=-tangent,to=Math.PI+tangent;
      svg+=poly([top,...arc(from,to,0)],'solid-face solid-face-front');
      svg+=line(arc(to,2*Math.PI+from,0),'solid-hidden')+line(arc(from,to,0),'solid-edge');
      svg+=line([rim(from,0),top,rim(to,0)],'solid-edge');
      if(key==='base'){
        svg+=poly(full(0),'solid-accent-face')+line(arc(from,to,0),'solid-accent-outline')+line(arc(to,2*Math.PI+from,0),'solid-accent-outline solid-accent-hidden');
      }
      if(key==='vertex')svg+=circle(top,'solid-accent-point',6);
      if(key==='apothem'){
        const foot=rim(Math.PI/4,0);
        svg+=line([foot,top],'solid-accent-line');
      }
    }
    if(key==='height'){
      const toward=rim(Math.PI/5,0);
      svg+=line([center(),toward],'solid-guide')+markRight(center(),toward,top);
      svg+=line([center(),top],'solid-accent-line solid-interior')+circle(center(),'solid-center',2.5);
    }
  }
  if(showBasePlan)svg+=solidBasePlan(m.base);
  return '<svg class="solid-svg" viewBox="0 0 360 240" role="img" aria-label="Solido geometrico da riconoscere">'+svg+'</svg>';
}
function buildSolidRecognitionPlan(){
  const {names,parts}=solidCatalog(),picked=[],used=new Set();
  // Cinque nomi, uno per ciascuna famiglia: parallelepipedi, prismi,
  // piramidi, solidi di rotazione e nuovi solidi platonici.
  for(const group of ['box','prism','pyramid','round','platonic']){
    const card=pick(names.filter(c=>SOLID_MODELS[c.shape].group===group));
    picked.push(card);used.add(card.shape);
  }
  // Cinque parti di tipo diverso, su modelli non ancora comparsi. I tipi più
  // vincolati (apotema) vengono assegnati prima; l'ordine finale è casuale.
  const partKeys=shuffled(Object.keys(SOLID_PARTS)).slice(0,5);
  partKeys.sort((a,b)=>parts.filter(c=>c.key===a).length-parts.filter(c=>c.key===b).length);
  for(const key of partKeys){
    const fresh=parts.filter(c=>c.key===key&&!used.has(c.shape));
    if(!fresh.length)throw Error('Catalogo SOLIDI insufficiente');
    const card=pick(fresh);
    picked.push(card);used.add(card.shape);
  }
  return shuffled(picked).map(card=>({
    id:card.id,card,html:'<span class="geo-question-title">Come si chiama?</span>',
    hint:card.part?'Nomina la parte evidenziata in arancione.':SOLID_MODELS[card.shape].group==='platonic'?'Nomina il solido.':'Nomina il solido, specificando la base per prismi e piramidi.',
    speak:'Come si chiama?',oral:true,geometry:true,teacherFormula:true,correctText:card.answer,solution:card.answer,svg:solidDrawing(card)
  }));
}

function primeFactorization(n){
  const factors=[];
  let rest=n;
  for(let p=2;p*p<=rest;p++){
    let exponent=0;
    while(rest%p===0){rest/=p;exponent++}
    if(exponent)factors.push({p,exponent});
  }
  if(rest>1)factors.push({p:rest,exponent:1});
  return factors;
}
function factorQuestion(n){
  const factors=primeFactorization(n),prime=factors.length===1&&factors[0].exponent===1;
  const text=factors.map(({p,exponent})=>String(p)+(exponent>1?'^'+exponent:'')).join(' × ');
  const expression=factors.map(({p,exponent})=>String(p)+(exponent>1?`<sup>${exponent}</sup>`:'')).join(' × ');
  const spoken=factors.map(({p,exponent})=>String(p)+(exponent>1?' elevato alla '+exponent:'')).join(' per ');
  const correctText=n===1?'1 non ha fattori primi.':prime?`${n} è un numero primo.`:`${n} = ${text}`;
  const solutionHtml=n===1?'<span class="factor-equation">1</span><small>Non ha fattori primi.</small>':`<span class="factor-equation">${prime?expression:`${n} = ${expression}`}</span>${prime?'<small>È un numero primo.</small>':''}`;
  const spokenSolution=n===1?'Uno non ha fattori primi.':prime?`${n} è un numero primo.`:`${n} uguale a ${spoken}.`;
  return {html:`<span class="factor-number">${n}</span>`,speak:`Scomponi in fattori primi il numero ${n}`,hint:'Scomponi in fattori primi ad alta voce, poi premi “HO RISPOSTO”',oral:true,factor:true,teacherFormula:true,n,factors,correctText,solution:correctText,solutionHtml,spokenSolution};
}
function buildFactorPlan(lv){
  const pool=Array.from({length:lv.range[1]-lv.range[0]+1},(_,i)=>lv.range[0]+i);
  // 10 numeri distinti, con almeno un primo e diversi composti.
  const primes=shuffled(pool.filter(isPrime)),composites=shuffled(pool.filter(n=>n>1&&!isPrime(n)));
  const includeOne=Math.random()<.2;
  const primeCount=randInt(1,3);
  return shuffled([...primes.slice(0,primeCount),...composites.slice(0,TOTAL_QUESTIONS-primeCount-(includeOne?1:0)),...(includeOne?[1]:[])]).map(factorQuestion);
}
function pmQuestion(lv,op,signs=[1,1],special=''){
  const relative=lv.number===3;
  const natural=()=>lv.number===1?(Math.random()<.5?randInt(1,9):randInt(10,99)):(Math.random()<.5?randInt(10,99):randInt(100,999));
  let a=relative?signs[0]*randInt(1,99):natural(), b=relative?signs[1]*randInt(1,99):natural();
  if(relative&&special==='zero'){if(Math.random()<.5)a=0;else b=0}
  if(relative&&special==='opposites')b=-a;
  if(!relative&&op==='minus'&&a<b)[a,b]=[b,a];
  const format=n=>relative?(n===0?'(0)':n<0?'(−'+Math.abs(n)+')':'(+'+n+')'):String(n);
  const voice=n=>relative?(n===0?'zero':n<0?'negativo '+Math.abs(n):'positivo '+n):String(n);
  const symbol=op==='plus'?'+':'−',answer=op==='plus'?a+b:a-b;
  return {html:`<span class="pm-expression">${format(a)} ${symbol} ${format(b)}</span>`,speak:`${voice(a)}, ${op==='plus'?'più':'meno'}, ${voice(b)}`,answer,correctText:String(answer),hint:relative?'Calcola con i numeri relativi':'Calcola a mente',plusMinus:true,relative,a,b,op};
}
function buildPlusMinusPlan(lv){
  const operations=lv.mode==='mix'?['plus','minus']:[lv.mode],questions=[];
  for(const op of operations){
    const count=TOTAL_QUESTIONS/operations.length;
    if(lv.number!==3){for(let i=0;i<count;i++)questions.push(pmQuestion(lv,op));continue}
    const signs=[[1,1],[1,-1],[-1,1],[-1,-1]];
    const regular=count===10?[...signs,...signs]:signs;
    for(const pair of regular)questions.push(pmQuestion(lv,op,pair));
    if(count===10||op==='minus')questions.push(pmQuestion(lv,op,pick(signs),'zero'));
    if(count===10||op==='plus')questions.push(pmQuestion(lv,op,pick(signs),'opposites'));
  }
  return shuffled(questions);
}
function buildPrimeGrid(lv,index){
  const all=[];for(let n=lv.min;n<=lv.max;n++)all.push(n);
  const primes=all.filter(isPrime),composites=all.filter(n=>!isPrime(n));
  const wanted=Math.min(lv.primePattern[index%lv.primePattern.length],primes.length,lv.count);
  const selected=[...shuffled(primes).slice(0,wanted),...shuffled(composites).slice(0,lv.count-wanted)];
  return shuffled(selected);
}
const POLYGON_FORMULAS={
  'triangolo scaleno':{area:'A = (b × h) / 2',perimetro:'P = a + b + c'},
  'triangolo isoscele':{area:'A = (b × h) / 2',perimetro:'P = b + 2l'},
  'triangolo equilatero':{area:'A = (l² × √3) / 4',perimetro:'P = 3l'},
  'triangolo rettangolo':{area:'A = (c₁ × c₂) / 2',perimetro:'P = c₁ + c₂ + i'},
  'quadrato':{area:'A = l²',perimetro:'P = 4l'},
  'deltoide':{area:'A = (D × d) / 2',perimetro:'P = 2(a + b)'},
  'rombo':{area:'A = (D × d) / 2',perimetro:'P = 4l'},
  'parallelogramma':{area:'A = b × h',perimetro:'P = 2(b + l)'},
  'trapezio scaleno':{area:'A = ((B + b) × h) / 2',perimetro:'P = B + b + l₁ + l₂'},
  'trapezio isoscele':{area:'A = ((B + b) × h) / 2',perimetro:'P = B + b + 2l'},
  'trapezio rettangolo':{area:'A = ((B + b) × h) / 2',perimetro:'P = B + b + h + l'},
  'rettangolo':{area:'A = b × h',perimetro:'P = 2(b + h)'},
  'cerchio':{area:'A = πr²',perimetro:'C = 2πr'},
  'esagono':{area:'A = (P × a) / 2',perimetro:'P = 6l'},
  'pentagono':{area:'A = (P × a) / 2',perimetro:'P = 5l'}
};
const SOLID_FORMULAS={
  'cubo':{'Area laterale':'Aₗ = 4l²','Area totale':'Aₜ = 6l²','Volume':'V = l³'},
  'piramide':{'Area laterale':'Aₗ = (Pᵦ × a) / 2','Area totale':'Aₜ = Aₗ + Aᵦ','Volume':'V = (Aᵦ × h) / 3'},
  'prisma retto':{'Area laterale':'Aₗ = Pᵦ × h','Area totale':'Aₜ = Aₗ + 2Aᵦ','Volume':'V = Aᵦ × h'},
  'cilindro':{'Area laterale':'Aₗ = 2πrh','Area totale':'Aₜ = 2πr(r + h)','Volume':'V = πr²h'},
  'cono':{'Area laterale':'Aₗ = πra','Area totale':'Aₜ = πr(a + r)','Volume':'V = (πr²h) / 3'},
  'parallelepipedo':{'Area laterale':'Aₗ = 2h(a + b)','Area totale':'Aₜ = 2(ab + ah + bh)','Volume':'V = abh'}
};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}

function applyTheme(){
  document.documentElement.dataset.theme=appState.theme;
  els.themeBtn.textContent=appState.theme==='dark'?'☀':'☾';
  document.querySelector('meta[name="theme-color"]').setAttribute('content',appState.theme==='dark'?'#172724':'#129c89');
}
function updateSound(){els.soundBtn.textContent=appState.sound?'🔊':'🔇'}
function renderAthlete(){
  const n=appState.currentAthlete||'Nuovo matleta';
  els.athleteTopName.textContent=n;
  els.welcomeName.textContent=appState.currentAthlete||'—';
}

function renderHome(){
  renderAthlete();
  els.grid.innerHTML='';
  getDisciplineOrder().forEach(kind=>{
    const d=DISCIPLINES[kind];
    const card=document.createElement('article');
    card.className='discipline-card';card.dataset.kind=kind;card.style.setProperty('--card-color',d.color);
    if(kind==='factor'){
      const r=getRecord(kind,0);
      const title=r?`Migliore: ${r.bestScore||0}/10${r.bestTime!=null?' – '+fmtTime(r.bestTime):''}`:'Nessun risultato ancora';
      card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row"><button type="button" class="level-btn factor-open ${r?'has-record':''}" data-kind="factor" data-level="0" title="${title}">1–100 · GIOCA</button></div>`;
      els.grid.appendChild(card);return;
    }
    if(kind==='segments'){
      const hasRecord=d.levels.some((_,i)=>getRecord(kind,i));
      card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row"><button type="button" class="level-btn segment-open ${hasRecord?'has-record':''}" aria-label="Configura Segmenti">SCEGLI LA PROVA</button></div>`;
      els.grid.appendChild(card);return;
    }
    if(kind==='polygons'){
      const hasRecord=['polygonFormulas','polygons'].some(k=>DISCIPLINES[k].levels.some((_,i)=>getRecord(k,i)));
      card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row"><button type="button" class="level-btn polygon-open ${hasRecord?'has-record':''}" aria-label="Configura POLIGONI">SCEGLI LA PROVA</button></div>`;
      els.grid.appendChild(card);return;
    }
    if(kind==='solidFormulas'){
      const hasRecord=d.levels.some((_,i)=>getRecord(kind,i));
      card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row"><button type="button" class="level-btn solid-open ${hasRecord?'has-record':''}" aria-label="Configura SOLIDI">SCEGLI LA PROVA</button></div>`;
      els.grid.appendChild(card);return;
    }
    if(kind==='plusMinus'){
      const hasRecord=d.levels.some((_,i)=>getRecord(kind,i));
      card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row"><button type="button" class="level-btn pm-open ${hasRecord?'has-record':''}" aria-label="Configura PIÙoMENO!">SCEGLI LA PROVA</button></div>`;
      els.grid.appendChild(card);return;
    }
    const levels=d.levels.map((lv,i)=>{
      const r=getRecord(kind,i);
      const pointMode=kind==='divisibility'||kind==='primeRecognition';
      const title=pointMode?(r?.bestPoints!=null?`Record: ${r.bestPoints}/1000${r.bestTime!=null?` – ${fmtTime(r.bestTime)}`:''}`:'Nessun risultato ancora'):(r?`Migliore: ${r.bestScore||0}/10${r.bestTime!=null?` – ${fmtTime(r.bestTime)}`:''}`:'Nessun risultato ancora');
      return `<button class="level-btn ${r?'has-record':''}" data-kind="${kind}" data-level="${i}" title="${title}">L${lv.number??i+1}</button>`
    }).join('');
    const extra=kind==='divisibility'?'<button type="button" class="criteria-btn">CRITERI</button>':kind==='primeRecognition'?'<button type="button" class="prime-list-btn">PRIMI</button>':'';
    card.innerHTML=`<div class="disc-head"><div class="disc-icon">${d.icon}</div><div><div class="disc-title">${d.title}</div><div class="disc-sub">${d.sub}</div></div></div><div class="level-row">${levels}</div>${extra}`;
    els.grid.appendChild(card);
  });
}


function openReorderModal(kind){
  if(!DISCIPLINES[kind])return;
  reorderSourceKind=kind;
  suppressLevelClickUntil=Date.now()+900;
  const d=DISCIPLINES[kind];
  els.reorderTitle.textContent=`Sposta “${d.title}”`;
  els.reorderText.textContent='Scegli davanti a quale sezione inserirla.';
  els.reorderOptions.innerHTML='';
  getDisciplineOrder().filter(k=>k!==kind).forEach(target=>{
    const td=DISCIPLINES[target],btn=document.createElement('button');
    btn.type='button';btn.className='reorder-option';btn.dataset.target=target;
    btn.style.setProperty('--target-color',td.color);
    btn.innerHTML=`<span class="reorder-option-icon">${td.icon}</span><span><small>DAVANTI A</small><strong>${esc(td.title)}</strong></span>`;
    els.reorderOptions.appendChild(btn);
  });
  els.reorderModal.classList.remove('hidden');
  try{navigator.vibrate?.(35)}catch{}
}
function closeReorderModal(){
  els.reorderModal.classList.add('hidden');
  reorderSourceKind=null;
}
function pmSelection(){
  const mode=els.pmForm.querySelector('input[name="pmMode"]:checked').value;
  const number=Number(els.pmForm.querySelector('input[name="pmLevel"]:checked').value);
  return DISCIPLINES.plusMinus.levels.findIndex(lv=>lv.mode===mode&&lv.number===number);
}
function refreshPmSetup(){
  const i=pmSelection(),lv=DISCIPLINES.plusMinus.levels[i];
  const examples={plus:['27 + 8','137 + 85','(−18) + (+7)'],minus:['43 − 17','324 − 76','(−12) − (−19)'],mix:['36 + 9','247 − 89','(+8) − (+23)']};
  els.pmPreview.textContent=examples[lv.mode][lv.number-1];
  const r=getRecord('plusMinus',i);
  els.pmRecord.textContent=r?`Migliore: ${r.bestScore||0}/10 · velocità ${r.bestSpeed||0}/10${r.bestTime!=null?' · '+fmtTime(r.bestTime):''}`:'Nessun record per questa prova';
}
function openPmModal(){refreshPmSetup();els.pmModal.classList.remove('hidden')}
function closePmModal(){els.pmModal.classList.add('hidden')}
function segmentSelection(){
  const mode=els.segmentForm.querySelector('input[name="segmentMode"]:checked').value;
  const number=Number(els.segmentForm.querySelector('input[name="segmentLevel"]:checked').value);
  return DISCIPLINES.segments.levels.findIndex(lv=>lv.mode===mode&&lv.number===number);
}
function refreshSegmentSetup(){
  const r=getRecord('segments',segmentSelection());
  els.segmentRecord.textContent=r?`Migliore: ${r.bestScore||0}/10 · velocità ${r.bestSpeed||0}/10${r.bestTime!=null?' · '+fmtTime(r.bestTime):''}`:'Nessun record per questa prova';
}
function openSegmentModal(){refreshSegmentSetup();els.segmentModal.classList.remove('hidden')}
function closeSegmentModal(){els.segmentModal.classList.add('hidden')}
function polygonSelection(){
  const kind=els.polygonForm.querySelector('input[name="polygonMode"]:checked').value;
  const name=kind==='polygonFormulas'?'polygonFormulaLevel':'polygonRecognitionLevel';
  const level=Number(els.polygonForm.querySelector('input[name="'+name+'"]:checked').value);
  return {kind,level};
}
function refreshPolygonSetup(){
  const {kind,level}=polygonSelection(),formulas=kind==='polygonFormulas';
  els.polygonFormulaLevels.classList.toggle('hidden',!formulas);
  els.polygonFormulaLevels.disabled=!formulas;
  els.polygonRecognitionLevels.classList.toggle('hidden',formulas);
  els.polygonRecognitionLevels.disabled=formulas;
  const r=getRecord(kind,level);
  els.polygonRecord.textContent=r?`Migliore: ${r.bestScore||0}/10 · velocità ${r.bestSpeed||0}/10${r.bestTime!=null?' · '+fmtTime(r.bestTime):''}`:'Nessun record per questa prova';
}
function openPolygonModal(){refreshPolygonSetup();els.polygonModal.classList.remove('hidden')}
function closePolygonModal(){els.polygonModal.classList.add('hidden')}
function solidSelection(){return Number(els.solidForm.querySelector('input[name="solidMode"]:checked').value)}
function refreshSolidSetup(){
  const r=getRecord('solidFormulas',solidSelection());
  els.solidRecord.textContent=r?`Migliore: ${r.bestScore||0}/10 · velocità ${r.bestSpeed||0}/10${r.bestTime!=null?' · '+fmtTime(r.bestTime):''}`:'Nessun record per questa prova';
}
function openSolidModal(){refreshSolidSetup();els.solidModal.classList.remove('hidden')}
function closeSolidModal(){els.solidModal.classList.add('hidden')}
function openCriteriaModal(){els.criteriaModal.classList.remove('hidden')}
function closeCriteriaModal(){els.criteriaModal.classList.add('hidden')}
function openPrimeModal(){els.primeModal.classList.remove('hidden')}
function closePrimeModal(){els.primeModal.classList.add('hidden')}
function moveDisciplineBefore(targetKind=null){
  const source=reorderSourceKind;if(!source)return;
  const order=getDisciplineOrder().filter(k=>k!==source);
  if(targetKind&&order.includes(targetKind))order.splice(order.indexOf(targetKind),0,source);else order.push(source);
  appState.disciplineOrder=order;saveState();closeReorderModal();renderHome();
}
function cancelLongPress(){
  if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
  if(longPressStart?.card)longPressStart.card.classList.remove('long-pressing');
  longPressStart=null;
}
function beginLongPress(e){
  if(e.target.closest('.criteria-btn,.prime-list-btn'))return;
  const card=e.target.closest('.discipline-card');if(!card||e.button>0)return;
  cancelLongPress();
  longPressStart={card,x:e.clientX,y:e.clientY,pointerId:e.pointerId};
  card.classList.add('long-pressing');
  longPressTimer=setTimeout(()=>{
    const kind=card.dataset.kind;cancelLongPress();openReorderModal(kind);
  },600);
}
function trackLongPress(e){
  if(!longPressStart||e.pointerId!==longPressStart.pointerId)return;
  if(Math.hypot(e.clientX-longPressStart.x,e.clientY-longPressStart.y)>12)cancelLongPress();
}

function showScreen(which){
  els.homeScreen.classList.toggle('active',which==='home');
  els.gameScreen.classList.toggle('active',which==='game');
  if(which==='home'){cancelPendingQuestionStart();stopQuestionClock();clearWarnings();renderHome()}
}

function openAthleteModal(canCancel=!!appState.currentAthlete){
  els.athleteInput.value='';
  els.cancelAthleteBtn.classList.toggle('hidden',!canCancel);
  els.athleteModal.classList.remove('hidden');
  setTimeout(()=>els.athleteInput.focus(),80);
}
function closeAthleteModal(){els.athleteModal.classList.add('hidden')}
function setAthlete(name){
  const display=name.trim().replace(/\s+/g,' '); if(!display)return;
  appState.currentAthlete=display;
  const k=normName(display);
  if(!appState.athletes[k])appState.athletes[k]={displayName:display,records:{},history:[]};
  else appState.athletes[k].displayName=display;
  saveState();renderAthlete();renderHome();closeAthleteModal();
  say(`Siamo pronti ${display}?`);
}

function polygonFormulaQuestion(shape,request){
  const solution=POLYGON_FORMULAS[shape][request];
  const label=request==='perimetro'&&shape==='cerchio'?'circonferenza':request;
  return {id:shape+':'+request,shape,request,html:`<span class="oral-formula-question">${label.toUpperCase()}<small>del</small>${esc(shape.toUpperCase())}</span>`,speak:`Formula ${label} del ${shape}`,hint:'Di’ la formula ad alta voce, poi premi “Ho risposto”',oral:true,correctText:solution,solution:`${label.charAt(0).toUpperCase()+label.slice(1)} del ${shape}: ${solution}`,teacherFormula:true};
}
function buildPolygonFormulaPlan(lv){
  const pool=[...new Set(lv.shapes)].flatMap(shape=>['area','perimetro'].map(request=>polygonFormulaQuestion(shape,request)));
  if(pool.length<TOTAL_QUESTIONS)throw Error('Catalogo formule dei poligoni insufficiente');
  return shuffled(pool).slice(0,TOTAL_QUESTIONS);
}
function buildSolidFormulaPlan(lv){
  const pool=lv.solids.flatMap(solid=>['Area laterale','Area totale','Volume'].map(request=>{
    const solution=SOLID_FORMULAS[solid][request];
    const label=request==='Volume'?request:request.replace('Area','Superficie');
    const name=solid==='piramide'?'piramide retta':solid==='parallelepipedo'?'parallelepipedo rettangolo':solid;
    const article=solid==='piramide'?'della':'del';
    return {id:solid+':'+request,html:`<span class="oral-formula-question">${esc(label.toUpperCase())}<small>${article}</small>${esc(name.toUpperCase())}</span>`,
      speak:`Formula ${label.toLowerCase()} ${article} ${name}`,hint:'Di’ la formula ad alta voce, poi premi “Ho risposto”',oral:true,correctText:solution,
      solution:`${label} ${article} ${name}: ${solution}`,teacherFormula:true};
  }));
  return shuffled(pool).slice(0,TOTAL_QUESTIONS);
}
// Le coppie non ordinate determinano univocamente la somma e la
// differenza, il prodotto o il rapporto. Dieci coppie distinte per partita.
function segmentQuestion(a,b,mode){
  const sum=a+b,answer=[a,b].sort((x,y)=>x-y);
  if(mode==='ratio'){
    // Rapporto del minore al maggiore, sempre in forma frazionaria ridotta,
    // compresa la coppia di numeri uguali (1/1).
    const {num,den}=reduceFraction(answer[0],answer[1]);
    return {
      id:mode+':'+answer.join(':'),
      html:`<span class="segment-expression"><span>S = ${sum}</span><span class="segment-ratio">R = ${fractionHtml(num,den)}</span></span>`,
      speak:`La somma vale ${sum}, il rapporto vale ${num} fratto ${den}. Quali sono i due numeri?`,
      answer,correctText:answer.join(' e '),hint:'Scrivi i due valori separati da uno spazio',segments:true
    };
  }
  const product=mode==='product',second=product?a*b:Math.abs(a-b),letter=product?'P':'D';
  return {
    id:mode+':'+answer.join(':'),
    html:`<span class="segment-expression"><span>S = ${sum}</span><span>${letter} = ${second}</span></span>`,
    speak:`La somma vale ${sum}, ${product?'il prodotto':'la differenza'} vale ${second}. ${product?'Quali sono i due numeri?':'Quanto misurano i due segmenti?'}`,
    answer,correctText:answer.join(' e '),hint:'Scrivi i due valori separati da uno spazio',segments:true
  };
}
function buildSegmentPlan(lv){
  const [min,max]=lv.range,pool=[];
  for(let a=min;a<=max;a++)for(let b=a;b<=max;b++)pool.push(segmentQuestion(a,b,lv.mode));
  if(pool.length<TOTAL_QUESTIONS)throw Error('Catalogo Segmenti insufficiente');
  return shuffled(pool).slice(0,TOTAL_QUESTIONS);
}
function buildQuestion(kind,level){
  const lv=DISCIPLINES[kind].levels[level];
  if(kind==='polygons')return game?.geometryQuestions?.[game.index]||buildGeometryPlan(level)[0];
  if(kind==='factor')return game?.factorQuestions?.[game.index]||factorQuestion(randInt(...lv.range));
  if(kind==='plusMinus')return game?.pmQuestions?.[game.index]||buildPlusMinusPlan(lv)[0];
  if(kind==='sums'){
    const a=randInt(...lv.range),b=randInt(...lv.range);return {html:`${a} + ${b}`,speak:`${a} più ${b}`,answer:a+b,correctText:String(a+b),hint:'Calcola a mente'};
  }
  if(kind==='tables'){
    const a=randInt(...lv.a),b=randInt(...lv.b);return {html:`${a} × ${b}`,speak:`${a} per ${b}`,answer:a*b,correctText:String(a*b),hint:lv.simple?'Tabelline semplici':'Tabelline'};
  }
  if(kind==='multiplications'){
    const a=randInt(...lv.a),b=randInt(...lv.b);return {html:`${a} × ${b}`,speak:`${a} per ${b}`,answer:a*b,correctText:String(a*b),hint:'Moltiplica a mente'};
  }
  if(kind==='squares'){
    const a=randInt(...lv.range);return {html:`${a}<sup>2</sup>`,speak:`${a} alla seconda`,answer:a*a,correctText:String(a*a),hint:'Eleva al quadrato'};
  }
  if(kind==='gcd'){
    const a=randInt(...lv.a),b=randInt(...lv.b),ans=gcd(a,b);return {html:`MCD(${a}, ${b})`,speak:`Massimo Comune Divisore tra ${a} e ${b}`,answer:ans,correctText:String(ans),hint:'Calcola il Massimo Comune Divisore'};
  }
  if(kind==='lcm'){
    const a=randInt(...lv.range),b=randInt(...lv.range),ans=lcm(a,b);return {html:`mcm(${a}, ${b})`,speak:`Minimo comune multiplo tra ${a} e ${b}`,answer:ans,correctText:String(ans),hint:'Calcola il minimo comune multiplo'};
  }
  if(kind==='percent'){
    const p=pick(lv.p),n=pick(lv.n),ans=p*n/100;return {html:`${p}% <span class="of-word">di</span> ${n}`,speak:`${p} per cento di ${n}`,answer:ans,correctText:cleanNumber(ans),hint:'Calcola la percentuale'};
  }
  if(kind==='segments')return game?.segmentQuestions?.[game.index]||buildSegmentPlan(lv)[0];
  if(kind==='fractionSums'){
    const n1=randInt(...lv.num),d1=randInt(...lv.den),n2=randInt(...lv.num),d2=randInt(...lv.den);
    const common=lcm(d1,d2),num=n1*(common/d1)+n2*(common/d2),r=reduceFraction(num,common);
    return {html:`<span class="frac-expression">${fractionHtml(n1,d1)}<span class="frac-op">+</span>${fractionHtml(n2,d2)}</span>`,speak:`${n1} fratto ${d1}, più ${n2} fratto ${d2}`,fractionAnswer:r,correctText:fractionText(r.num,r.den),hint:'Somma e scrivi il risultato ridotto ai minimi termini'};
  }
  if(kind==='fractionProducts'){
    const n1=randInt(...lv.num),d1=randInt(...lv.den),n2=randInt(...lv.num),d2=randInt(...lv.den),r=reduceFraction(n1*n2,d1*d2);
    return {html:`<span class="frac-expression">${fractionHtml(n1,d1)}<span class="frac-op">×</span>${fractionHtml(n2,d2)}</span>`,speak:`${n1} fratto ${d1}, per ${n2} fratto ${d2}`,fractionAnswer:r,correctText:fractionText(r.num,r.den),hint:'Moltiplica e scrivi il risultato ridotto ai minimi termini'};
  }
  if(kind==='divisibility'){
    const n=buildDivisibilityNumber(lv,game?.index??0),divisors=divisibilityFactors(n);
    return {html:`<span class="divisibility-number">${n.toLocaleString('it-IT')}</span>`,speak:`Seleziona tutti i divisori di ${n}`,hint:'Seleziona tutti i divisori corretti e poi premi CONFERMA',divisibility:true,number:n,divisors,correctText:divisors.length?divisors.join(', '):'nessuno'};
  }
  if(kind==='primeRecognition'){
    const numbers=buildPrimeGrid(lv,game?.index??0),primes=numbers.filter(isPrime);
    return {html:'<span class="prime-question-title">TOCCA I NUMERI PRIMI</span>',speak:'Seleziona tutti i numeri primi',hint:'Seleziona tutti e soli i numeri primi, poi premi CONFERMA',primeRecognition:true,numbers,primes,correctText:primes.join(', ')};
  }
  if(kind==='polygonFormulas')return game?.polygonFormulaQuestions?.[game.index]||buildPolygonFormulaPlan(lv)[0];
  if(kind==='solidFormulas')return game?.solidQuestions?.[game.index]||(lv.mode==='recognition'?buildSolidRecognitionPlan():buildSolidFormulaPlan(lv))[0];
  if(kind==='pythagoras'){
    if(level===0){
      const c1=randInt(1,10),c2=randInt(1,10),rad=c1*c1+c2*c2;
      return {html:'Quanto vale l’ipotenusa?',speak:`Cateti ${c1} e ${c2}. Quanto vale l'ipotenusa?`,hint:'Rispondi ad alta voce, poi premi “Ho risposto”',oral:true,triangle:{c1,c2,h:'?'},correctText:perfectSqrtText(rad),solution:`i = √(${c1}² + ${c2}²) = ${perfectSqrtText(rad)}`};
    }else{
      let h,c2;do{h=randInt(2,10);c2=randInt(1,9)}while(h<=c2);
      const rad=h*h-c2*c2;
      return {html:'Quanto vale il cateto?',speak:`Ipotenusa ${h} e cateto ${c2}. Quanto vale l'altro cateto?`,hint:'Rispondi ad alta voce, poi premi “Ho risposto”',oral:true,triangle:{c1:'?',c2,h},correctText:perfectSqrtText(rad),solution:`c = √(${h}² − ${c2}²) = ${perfectSqrtText(rad)}`};
    }
  }
  throw new Error('Tipo di prova non riconosciuto');
}

function triangleSvg(t){
  const c1=esc(t.c1),c2=esc(t.c2),h=esc(t.h);
  return `<svg class="pythag-svg" viewBox="0 0 520 270" role="img" aria-label="Triangolo rettangolo">
    <path class="tri" d="M85 220 L85 45 L455 220 Z"/>
    <path class="rightmark" d="M85 190 L115 190 L115 220"/>
    <text x="34" y="138">${c1}</text><text x="258" y="252">${c2}</text><text x="285" y="112" transform="rotate(25 285 112)">${h}</text>
  </svg>`;
}

function startGame(kind,level){
  if(!appState.currentAthlete){openAthleteModal(false);return}
  cancelPendingQuestionStart();stopQuestionClock();clearWarnings();
  const d=DISCIPLINES[kind],lv=d.levels[level];
  game={kind,level,index:0,correct:0,wrong:0,responseTimes:[],speedPenalty:0,question:null,qStart:0,locked:false,oralFrozen:null,currentWarningLevel:-1,questionReady:false,divPoints:0,divFalsePos:0,divMissed:0,selectedDivisors:new Set(),primePoints:0,primeFalsePos:0,primeMissed:0,selectedPrimeNumbers:new Set()};
  if(kind==='segments')game.segmentQuestions=buildSegmentPlan(lv);
  if(kind==='polygonFormulas')game.polygonFormulaQuestions=buildPolygonFormulaPlan(lv);
  if(kind==='polygons')game.geometryQuestions=buildGeometryPlan(level);
  const solidRecognition=kind==='solidFormulas'&&lv.mode==='recognition';
  if(kind==='solidFormulas')game.solidQuestions=solidRecognition?buildSolidRecognitionPlan():buildSolidFormulaPlan(lv);
  els.gameScreen.classList.toggle('geometry-game',kind==='polygons'||solidRecognition);
  els.gameScreen.classList.toggle('solid-geometry-game',solidRecognition);
  if(kind==='factor')game.factorQuestions=buildFactorPlan(lv);
  if(kind==='plusMinus')game.pmQuestions=buildPlusMinusPlan(lv);
  els.gameScreen.classList.toggle('factor-game',kind==='factor');
  els.teacherCorrectBtn.textContent=(kind==='polygons'||solidRecognition)?'✓ GIUSTA':kind==='factor'?'✓ GIUSTO':'✓ CORRETTA';
  els.teacherWrongBtn.textContent=(kind==='polygons'||solidRecognition)?'✕ SBAGLIATA':kind==='factor'?'✕ SBAGLIATO':'✕ ERRATA';
  const relative=kind==='plusMinus'&&lv.number===3;
  els.gameScreen.classList.toggle('pm-game',kind==='plusMinus');
  els.answerForm.classList.toggle('pm-sign-mode',relative);
  els.pmSignBtn.classList.toggle('hidden',!relative);
  els.answerInput.inputMode=kind==='segments'?'text':kind==='plusMinus'?'numeric':'decimal';
  els.gameTitle.textContent=d.title;els.gameLevel.textContent=kind==='polygonFormulas'?`Formule · L${level+1}`:kind==='polygons'?`Riconoscimento · L${level+1}`:lv.label;
  const rec=getRecord(kind,level);
  const pointMode=kind==='divisibility'||kind==='primeRecognition';
  els.recordMini.textContent=pointMode?`Record: ${rec?.bestPoints!=null?rec.bestPoints+'/1000':'—'}`:`Record: ${rec?.bestTime!=null?fmtTime(rec.bestTime):'—'}`;
  els.hudCorrectLabel.textContent=pointMode?'PERFETTE':'CORRETTE';
  els.hudWrongLabel.textContent='ERRORI';
  els.hudSpeedLabel.textContent=pointMode?'PUNTI':'VELOCITÀ';
  showScreen('game');
  resetMascots();
  els.questionHint.textContent='';
  els.questionText.innerHTML='';
  els.visualArea.classList.add('hidden');els.visualArea.innerHTML='';
  els.solutionReveal.classList.add('hidden');els.solutionReveal.textContent='';
  els.answerForm.classList.add('hidden');els.oralControls.classList.add('hidden');
  updateHUD();
  els.hudTime.textContent='0.0 s';
  els.feedbackLine.textContent=`${appState.currentAthlete}, concentrati e… via!`;
  const thisGame=game;
  sayAsync(introFor(kind,level)).then(()=>{
    if(game===thisGame&&els.gameScreen.classList.contains('active'))nextQuestion();
  });
}
function introFor(kind,level){
  const n=appState.currentAthlete;
  const map={sums:'alleniamo le somme',tables:'ripassiamo le tabelline',multiplications:'affrontiamo le moltiplicazioni',squares:'eleviamo al quadrato',gcd:'calcoliamo il Massimo Comune Divisore',lcm:'calcoliamo il minimo comune multiplo',divisibility:'alleniamo i criteri di divisibilità',primeRecognition:'riconosciamo i numeri primi',percent:'alleniamo le percentuali',segments:'affrontiamo i problemi sui segmenti',pythagoras:'alleniamo il Teorema di Pitagora',polygonFormulas:'ripassiamo le formule dei poligoni',solidFormulas:'ripassiamo le formule dei solidi',fractionSums:'sommiamo le frazioni',fractionProducts:'moltiplichiamo le frazioni'};
  const lv=DISCIPLINES[kind].levels[level];
  if(kind==='segments')return `${n}, ${lv.mode==='ratio'?'trova i due numeri interi conoscendo la loro somma e il loro rapporto':lv.mode==='product'?'trova i due numeri interi conoscendo la loro somma e il loro prodotto':'trova le misure dei due segmenti conoscendo somma e differenza'}. Livello ${lv.number}. Iniziamo!`;
  if(kind==='polygons')return `${n}, benvenuto a Poligoni! Livello ${level+1}. ${level===0?'Riconosci il nome della figura.':'Riconosci il nome della figura oppure del segmento evidenziato.'} Rispondi a voce e premi ho risposto. Iniziamo!`;
  if(kind==='solidFormulas')return lv.mode==='recognition'?`${n}, riconosci il solido oppure la parte evidenziata. Rispondi a voce e premi ho risposto. Iniziamo!`:`${n}, ripassiamo le formule delle superfici e dei volumi dei solidi. Iniziamo!`;
  if(kind==='factor')return `${n}, benvenuto a Factor! Scomponi in fattori primi dieci numeri da uno a cento. Quando hai risposto, ferma il cronometro. Iniziamo!`;
  if(kind==='plusMinus')return `${n}, benvenuto a Più o Meno! ${lv.mode==='plus'?'Alleniamo le somme':lv.mode==='minus'?'Alleniamo le sottrazioni':'Alleniamo somme e sottrazioni'}. Livello ${lv.number}${lv.number===3?', numeri relativi':''}. Iniziamo!`;
  return `${n}, ${map[kind]}. Livello ${lv.number??level+1}. Iniziamo!`;
}
function resetMascots(){
  els.sollyGame.src='assets/solly/normal.png';els.gabbyGame.src='assets/gabby/normal.png';
  els.speechBubble.classList.add('hidden');
}
function nextQuestion(){
  if(!game||game.index>=TOTAL_QUESTIONS){finishGame();return}
  cancelPendingQuestionStart();
  game.locked=false;game.oralFrozen=null;game.oralSolutionSpeech=null;game.promptSpeech=null;game.currentWarningLevel=-1;game.questionReady=false;resetMascots();clearWarnings();
  game.question=buildQuestion(game.kind,game.level);
  els.questionHint.textContent=game.question.hint||'';
  els.questionText.innerHTML=game.question.html;
  els.solutionReveal.classList.add('hidden');els.solutionReveal.textContent='';
  if(game.question.divisibility){
    game.selectedDivisors=new Set();
    els.visualArea.innerHTML=`<div class="divisibility-panel"><div class="divisor-help">Seleziona tutti quelli che dividono esattamente il numero</div><div class="divisor-chips">${DIVISIBILITY_PRIMES.map(p=>`<button type="button" class="divisor-chip" data-divisor="${p}" aria-pressed="false">${p}</button>`).join('')}</div><div class="none-hint">Se non ce ne sono, non selezionare nulla.</div><button type="button" class="primary-btn divisibility-confirm">CONFERMA</button></div>`;
    els.visualArea.classList.remove('hidden');
    els.answerForm.classList.add('hidden');els.oralControls.classList.add('hidden');
  }else if(game.question.primeRecognition){
    game.selectedPrimeNumbers=new Set();
    els.visualArea.innerHTML=`<div class="prime-game-panel"><div class="prime-number-grid prime-count-${game.question.numbers.length}">${game.question.numbers.map(n=>`<button type="button" class="prime-number-chip" data-number="${n}" aria-pressed="false">${n}</button>`).join('')}</div><button type="button" class="primary-btn prime-confirm">CONFERMA</button></div>`;
    els.visualArea.classList.remove('hidden');
    els.answerForm.classList.add('hidden');els.oralControls.classList.add('hidden');
  }else if(game.question.oral){
    if(game.question.geometry){els.visualArea.innerHTML=game.question.svg;els.visualArea.classList.remove('hidden')}
    else if(game.question.triangle){els.visualArea.innerHTML=triangleSvg(game.question.triangle);els.visualArea.classList.remove('hidden')}
    else{els.visualArea.classList.add('hidden');els.visualArea.innerHTML=''}
    els.answerForm.classList.add('hidden');els.oralControls.classList.remove('hidden');els.oralAnsweredBtn.classList.remove('hidden');els.teacherGrade.classList.add('hidden');
  }else{
    els.visualArea.classList.add('hidden');els.visualArea.innerHTML='';
    els.answerForm.classList.remove('hidden');els.oralControls.classList.add('hidden');
    els.answerInput.value='';els.answerInput.placeholder=game.question.segments?'es. 4 9':game.question.fractionAnswer?'es. 3/4':'Scrivi la risposta';
    setTimeout(()=>els.answerInput.focus(),50);
  }
  updateHUD();
  els.hudTime.textContent='0.0 s';
  startQuestionAfterRender();
}

function cancelPendingQuestionStart(){
  questionStartToken++;
  if(questionStartRAF1)cancelAnimationFrame(questionStartRAF1);
  if(questionStartRAF2)cancelAnimationFrame(questionStartRAF2);
  questionStartRAF1=0;questionStartRAF2=0;
}
function startQuestionAfterRender(){
  const token=++questionStartToken;
  // Due frame: il primo applica il DOM, il secondo garantisce che la domanda sia già visibile.
  questionStartRAF1=requestAnimationFrame(()=>{
    questionStartRAF1=0;
    questionStartRAF2=requestAnimationFrame(()=>{
      questionStartRAF2=0;
      if(token!==questionStartToken||!game||game.locked||!els.gameScreen.classList.contains('active'))return;
      game.questionReady=true;
      startQuestionClock();
      game.promptSpeech=sayAsync(game.question.speak);
      scheduleWarnings();
    });
  });
}
function startQuestionClock(){
  stopQuestionClock();game.qStart=performance.now();
  const tick=()=>{if(!game||game.locked||!game.questionReady)return;const s=(performance.now()-game.qStart)/1000;els.hudTime.textContent=`${s.toFixed(1)} s`;timerRAF=requestAnimationFrame(tick)};tick();
}
function stopQuestionClock(){if(timerRAF)cancelAnimationFrame(timerRAF);timerRAF=0}
function elapsed(){return game?.oralFrozen??((performance.now()-game.qStart)/1000)}
function clearWarnings(keepSpeech=false){
  warningRunId++;
  warningTimers.forEach(clearTimeout);warningTimers=[];
  if(!keepSpeech)cancelSpeech();
}
function warningDelay(ms,token){
  return new Promise(resolve=>{
    const id=setTimeout(()=>resolve(token===warningRunId),Math.max(0,ms));
    warningTimers.push(id);
  });
}
async function sayWarning(text,token){
  // Gabby non deve interrompere la lettura della domanda.
  await game?.promptSpeech;
  if(token!==warningRunId||!game||game.locked||game.oralFrozen!=null)return false;
  await sayAsync(text);
  return token===warningRunId;
}
async function scheduleWarnings(){
  const token=warningRunId;
  const lv=DISCIPLINES[game.kind].levels[game.level];
  const th=lv.thresholds||[],waits=lv.warningWaits||[0,0,0];
  const messages=['Sbrigati!','Sei proprio una lumaca!','Zzz…'];
  for(let i=0;i<th.length;i++){
    // Scratch confronta un contatore intero con “> soglia”: >3 scatta quando arriva a 4.
    const target=th[i]+1;
    const remaining=Math.max(0,target-elapsed());
    if(!(await warningDelay(remaining*1000,token))||!game||game.locked)return;
    game.currentWarningLevel=i;
    els.speechBubble.textContent=messages[i];els.speechBubble.classList.remove('hidden');
    els.gabbyGame.src=i===0?'assets/gabby/sorpresa.png':i===1?'assets/gabby/arrabbiata.png':'assets/gabby/congelata.png';
    // Nei progetti Scratch i primi due avvisi usano “pronuncia e attendi”; il terzo è il suono ZZZ.
    if(i<2){if(!(await sayWarning(messages[i],token))||!game||game.locked)return}
    else tone('bad');
    if(!(await warningDelay((waits[i]||0)*1000,token))||!game||game.locked)return;
  }
}
function speedPenaltyForWarning(){
  const lv=DISCIPLINES[game.kind].levels[game.level],pen=lv.speedPenalties||[0,1,3];
  const i=game.currentWarningLevel??-1;
  return i<0?0:(pen[i]??0);
}
function speedScore(){return Math.max(0,10-game.speedPenalty)}
function updateHUD(){
  if(!game)return;
  els.hudProgress.textContent=`${Math.min(game.index+1,10)}/10`;els.hudCorrect.textContent=game.correct;els.hudWrong.textContent=game.wrong;
  els.hudSpeed.textContent=game.kind==='divisibility'?`${game.divPoints}/1000`:game.kind==='primeRecognition'?`${game.primePoints}/1000`:`${speedScore()}/10`;
}
function parseAutomaticAnswer(raw,q){
  const s=raw.trim();if(!s)return false;
  if(q.plusMinus){const normalized=s.replace(/−/g,'-');return /^[+-]?\d+$/.test(normalized)&&Number(normalized)===q.answer}
  if(q.segments){
    const m=/^([+-]?\d+)(?:\s+e\s+|\s*[,;]\s*|\s+)([+-]?\d+)$/i.exec(s.replace(/−/g,'-'));
    if(!m)return false;
    const a=[Number(m[1]),Number(m[2])].sort((x,y)=>x-y);
    return a[0]===q.answer[0]&&a[1]===q.answer[1];
  }
  if(q.fractionAnswer){
    const compact=s.replace(/\s+/g,'');
    if(q.fractionAnswer.den===1)return /^[-+]?\d+$/.test(compact)&&Number(compact)===q.fractionAnswer.num;
    const m=compact.match(/^([-+]?\d+)\/([-+]?\d+)$/);if(!m)return false;
    return Number(m[1])===q.fractionAnswer.num&&Number(m[2])===q.fractionAnswer.den;
  }
  const n=Number(s.replace(',','.'));if(!Number.isFinite(n))return false;return Math.abs(n-q.answer)<1e-9;
}
function submitAutomatic(){
  if(!game||game.locked||!game.questionReady||game.question.oral||game.question.divisibility||game.question.primeRecognition)return;
  const raw=els.answerInput.value;if(!raw.trim())return;
  const ok=parseAutomaticAnswer(raw,game.question);gradeCurrent(ok,elapsed());
}
function toggleDivisorButton(btn){
  if(!game||game.locked||!game.questionReady||!game.question?.divisibility)return;
  const p=Number(btn.dataset.divisor);
  if(game.selectedDivisors.has(p)){game.selectedDivisors.delete(p);btn.classList.remove('selected');btn.setAttribute('aria-pressed','false')}
  else{game.selectedDivisors.add(p);btn.classList.add('selected');btn.setAttribute('aria-pressed','true')}
}
function submitDivisibility(){
  if(!game||game.locked||!game.questionReady||!game.question?.divisibility)return;
  const sec=elapsed(),lv=DISCIPLINES.divisibility.levels[game.level],correct=game.question.divisors,selected=[...game.selectedDivisors];
  const falsePos=selected.filter(p=>!correct.includes(p)),missed=correct.filter(p=>!selected.includes(p)),mistakes=falsePos.length+missed.length;
  const accuracy=Math.max(0,70-30*mistakes),bonus=divisibilitySpeedBonus(sec,lv),points=accuracy+bonus;
  game.locked=true;cancelPendingQuestionStart();stopQuestionClock();clearWarnings();game.responseTimes.push(sec);
  game.divPoints+=points;game.divFalsePos+=falsePos.length;game.divMissed+=missed.length;
  if(mistakes===0)game.correct++;else game.wrong+=mistakes;
  els.visualArea.querySelectorAll('.divisor-chip').forEach(btn=>{
    const p=Number(btn.dataset.divisor),was=selected.includes(p),is=correct.includes(p);
    btn.disabled=true;btn.classList.remove('selected');
    if(was&&is)btn.classList.add('correct-selected');
    else if(was&&!is)btn.classList.add('wrong-selected');
    else if(!was&&is)btn.classList.add('missed');
    else btn.classList.add('neutral');
  });
  const confirm=els.visualArea.querySelector('.divisibility-confirm');if(confirm)confirm.disabled=true;
  const right=correct.length?correct.join(', '):'nessuno';
  const details=[];
  if(missed.length)details.push(`dimenticati: ${missed.join(', ')}`);
  if(falsePos.length)details.push(`segnati per errore: ${falsePos.join(', ')}`);
  els.solutionReveal.textContent=`Divisori corretti: ${right}. +${points} punti (precisione ${accuracy} + velocità ${bonus}).`;
  els.solutionReveal.classList.remove('hidden');
  const spoken=mistakes===0?'Perfetto!':correct.length?`Non è corretto. I divisori giusti sono ${correct.join(', ')}.`:'Non è corretto. Nessuno dei numeri proposti è un divisore.';
  if(mistakes===0){els.sollyGame.src='assets/solly/vittoria.png';els.gabbyGame.src='assets/gabby/sorpresa.png';els.feedbackLine.textContent=`Perfetto! +${points} punti`;tone('good')}
  else{els.sollyGame.src='assets/solly/triste.png';els.gabbyGame.src='assets/gabby/triste.png';els.feedbackLine.textContent=`${details.join(' · ')} · +${points} punti`;tone('bad')}
  updateHUD();game.index++;
  advanceAfterFeedback(spoken,mistakes===0?1200:1800);
}

function togglePrimeNumber(btn){
  if(!game||game.locked||!game.questionReady||!game.question?.primeRecognition)return;
  const n=Number(btn.dataset.number);
  if(game.selectedPrimeNumbers.has(n)){game.selectedPrimeNumbers.delete(n);btn.classList.remove('selected');btn.setAttribute('aria-pressed','false')}
  else{game.selectedPrimeNumbers.add(n);btn.classList.add('selected');btn.setAttribute('aria-pressed','true')}
}
function submitPrimeRecognition(){
  if(!game||game.locked||!game.questionReady||!game.question?.primeRecognition)return;
  const sec=elapsed(),lv=DISCIPLINES.primeRecognition.levels[game.level],correct=game.question.primes,selected=[...game.selectedPrimeNumbers];
  const falsePos=selected.filter(n=>!correct.includes(n)),missed=correct.filter(n=>!selected.includes(n)),mistakes=falsePos.length+missed.length;
  const accuracy=Math.max(0,70-30*mistakes),bonus=divisibilitySpeedBonus(sec,lv),points=accuracy+bonus;
  game.locked=true;cancelPendingQuestionStart();stopQuestionClock();clearWarnings();game.responseTimes.push(sec);
  game.primePoints+=points;game.primeFalsePos+=falsePos.length;game.primeMissed+=missed.length;
  if(mistakes===0)game.correct++;else game.wrong+=mistakes;
  els.visualArea.querySelectorAll('.prime-number-chip').forEach(btn=>{
    const n=Number(btn.dataset.number),was=selected.includes(n),prime=correct.includes(n);
    btn.disabled=true;btn.classList.remove('selected');
    if(was&&prime)btn.classList.add('correct-selected');
    else if(was&&!prime)btn.classList.add('wrong-selected');
    else if(!was&&prime)btn.classList.add('missed');
    else btn.classList.add('neutral');
  });
  const confirm=els.visualArea.querySelector('.prime-confirm');if(confirm)confirm.disabled=true;
  const details=[];
  if(missed.length)details.push(`primi dimenticati: ${missed.join(', ')}`);
  if(falsePos.length)details.push(`composti selezionati: ${falsePos.join(', ')}`);
  els.solutionReveal.textContent=`Numeri primi: ${correct.join(', ')}. +${points} punti (precisione ${accuracy} + velocità ${bonus}).`;
  els.solutionReveal.classList.remove('hidden');
  const spoken=mistakes===0?'Perfetto!':`Non è corretto. I numeri primi sono ${correct.join(', ')}.`;
  if(mistakes===0){els.sollyGame.src='assets/solly/vittoria.png';els.gabbyGame.src='assets/gabby/sorpresa.png';els.feedbackLine.textContent=`Perfetto! +${points} punti`;tone('good')}
  else{els.sollyGame.src='assets/solly/triste.png';els.gabbyGame.src='assets/gabby/triste.png';els.feedbackLine.textContent=`${details.join(' · ')} · +${points} punti`;tone('bad')}
  updateHUD();game.index++;
  advanceAfterFeedback(spoken,mistakes===0?1200:1800);
}

function gradeCurrent(ok,sec){
  if(!game||game.locked||!game.questionReady||(game.question.oral&&game.oralFrozen==null))return;game.locked=true;cancelPendingQuestionStart();stopQuestionClock();clearWarnings(!!game.oralSolutionSpeech);
  game.responseTimes.push(sec);game.speedPenalty+=speedPenaltyForWarning();
  let spoken;
  if(ok){
    game.correct++;els.sollyGame.src='assets/solly/vittoria.png';els.gabbyGame.src='assets/gabby/sorpresa.png';els.feedbackLine.textContent='Ottimo!';tone('good');spoken='Ottimo!';
  }else{
    game.wrong++;els.sollyGame.src='assets/solly/triste.png';els.gabbyGame.src='assets/gabby/triste.png';els.feedbackLine.textContent=`Non è corretto. Risposta: ${game.question.correctText}`;tone('bad');
    spoken=game.question.geometry?`Sbagliato. La risposta giusta è: ${game.question.correctText}.`:game.question.factor?`Sbagliato. ${game.question.spokenSolution}`:game.question.teacherFormula?'Non è corretto.':`Sbagliato. La risposta giusta è ${spokenCorrect(game.question.correctText)}`;
  }
  updateHUD();game.index++;
  advanceAfterFeedback(spoken,ok?800:1200);
}
function spokenCorrect(s){return String(s).replace('√','radice quadrata di ').replace('/',' fratto ')}
function oralAnswered(){
  if(!game||game.locked||!game.questionReady||!game.question.oral||game.oralFrozen!=null)return;
  game.oralFrozen=(performance.now()-game.qStart)/1000;stopQuestionClock();clearWarnings();
  els.hudTime.textContent=`${game.oralFrozen.toFixed(1)} s`;
  els.oralAnsweredBtn.classList.add('hidden');els.teacherGrade.classList.remove('hidden');
  if(game.question.factor)els.solutionReveal.innerHTML=game.question.solutionHtml;
  else els.solutionReveal.textContent=`Soluzione: ${game.question.solution}`;
  els.solutionReveal.classList.remove('hidden');
  els.feedbackLine.textContent='L’insegnante valuta la risposta.';
  if(!game.question.teacherFormula)game.oralSolutionSpeech=sayAsync(`La risposta giusta era ${spokenCorrect(game.question.correctText)}`);
}

function configureResultMode(pointsMode){
  els.resultScoreMax.textContent=pointsMode?'/1000':'/10';
  els.resultScoreRing.classList.toggle('points-mode',pointsMode);
  els.resultTimeLabel.textContent='Tempo totale';
  els.resultAvgLabel.textContent=pointsMode?'Media / numero':'Media / risposta';
  els.resultSpeedLabel.textContent=pointsMode?'Errori totali':'Velocità';
  els.resultRecordLabel.textContent='Record personale';
}
function finishDivisibility(){
  cancelPendingQuestionStart();stopQuestionClock();clearWarnings();configureResultMode(true);
  const total=game.responseTimes.reduce((a,b)=>a+b,0),avg=total/(game.responseTimes.length||1),points=game.divPoints,errors=game.divFalsePos+game.divMissed;
  const data=athleteData(),key=recKey(game.kind,game.level);let rec=data.records[key]||{bestPoints:0,bestTime:null};
  let newRecord=false;
  if(points>(rec.bestPoints||0)||(points===(rec.bestPoints||0)&&(rec.bestTime==null||total<rec.bestTime))){
    rec.bestPoints=points;rec.bestTime=total;rec.bestAvg=avg;rec.date=new Date().toISOString();newRecord=true;
  }
  data.records[key]=rec;
  data.history.unshift({kind:game.kind,level:game.level,points,perfect:game.correct,falsePos:game.divFalsePos,missed:game.divMissed,total,at:new Date().toISOString()});data.history=data.history.slice(0,80);saveState();
  const passed=points>=850;
  els.resultScore.textContent=points;els.resultTime.textContent=fmtTime(total);els.resultAvg.textContent=fmtTime(avg);els.resultSpeed.textContent=errors;els.resultRecord.textContent=`${rec.bestPoints||0}/1000`;
  els.resultMascot.src=points>=900?'assets/solly/vittoria.png':points>=700?'assets/solly/sorpreso.png':'assets/solly/triste.png';
  els.resultTitle.textContent=newRecord?'Nuovo record!':passed?'Prova superata!':'Continua ad allenarti!';
  els.resultMessage.textContent=`Risposte perfette: ${game.correct}/10 · divisori dimenticati: ${game.divMissed} · divisori segnati per errore: ${game.divFalsePos}.`;
  if(passed)tone('win');
  const hasNext=game.level<DISCIPLINES[game.kind].levels.length-1;
  els.resultNextBtn.classList.toggle('hidden',!(passed&&hasNext));
  els.resultModal.classList.remove('hidden');renderHome();
}
function finishPrimeRecognition(){
  cancelPendingQuestionStart();stopQuestionClock();clearWarnings();configureResultMode(true);
  els.resultAvgLabel.textContent='Media / griglia';
  const total=game.responseTimes.reduce((a,b)=>a+b,0),avg=total/(game.responseTimes.length||1),points=game.primePoints,errors=game.primeFalsePos+game.primeMissed;
  const data=athleteData(),key=recKey(game.kind,game.level);let rec=data.records[key]||{bestPoints:0,bestTime:null};
  let newRecord=false;
  if(points>(rec.bestPoints||0)||(points===(rec.bestPoints||0)&&(rec.bestTime==null||total<rec.bestTime))){
    rec.bestPoints=points;rec.bestTime=total;rec.bestAvg=avg;rec.date=new Date().toISOString();newRecord=true;
  }
  data.records[key]=rec;
  data.history.unshift({kind:game.kind,level:game.level,points,perfect:game.correct,falsePos:game.primeFalsePos,missed:game.primeMissed,total,at:new Date().toISOString()});data.history=data.history.slice(0,80);saveState();
  const passed=points>=850;
  els.resultScore.textContent=points;els.resultTime.textContent=fmtTime(total);els.resultAvg.textContent=fmtTime(avg);els.resultSpeed.textContent=errors;els.resultRecord.textContent=`${rec.bestPoints||0}/1000`;
  els.resultMascot.src=points>=900?'assets/solly/vittoria.png':points>=700?'assets/solly/sorpreso.png':'assets/solly/triste.png';
  els.resultTitle.textContent=newRecord?'Nuovo record!':passed?'Prova superata!':'Continua ad allenarti!';
  els.resultMessage.textContent=`Griglie perfette: ${game.correct}/10 · numeri primi dimenticati: ${game.primeMissed} · numeri composti selezionati: ${game.primeFalsePos}.`;
  if(passed)tone('win');
  const hasNext=game.level<DISCIPLINES[game.kind].levels.length-1;
  els.resultNextBtn.classList.toggle('hidden',!(passed&&hasNext));
  els.resultModal.classList.remove('hidden');renderHome();
}
function hasNextLevel(){return game.kind==='solidFormulas'?false:game.kind==='segments'?DISCIPLINES.segments.levels[game.level].number<2:game.kind==='plusMinus'?DISCIPLINES.plusMinus.levels[game.level].number<3:game.level<DISCIPLINES[game.kind].levels.length-1}
function finishGame(){
  if(game?.kind==='divisibility'){finishDivisibility();return}
  if(game?.kind==='primeRecognition'){finishPrimeRecognition();return}
  cancelPendingQuestionStart();stopQuestionClock();clearWarnings();configureResultMode(false);
  const total=game.responseTimes.reduce((a,b)=>a+b,0),avg=total/(game.responseTimes.length||1),score=game.correct,speed=speedScore();
  const data=athleteData(),key=recKey(game.kind,game.level);let rec=data.records[key]||{bestScore:0,bestTime:null,bestAvg:null,bestSpeed:0};
  rec.bestScore=Math.max(rec.bestScore||0,score);rec.bestSpeed=Math.max(rec.bestSpeed||0,speed);
  let newRecord=false;
  if(score===10&&(rec.bestTime==null||total<rec.bestTime)){rec.bestTime=total;rec.bestAvg=avg;rec.date=new Date().toISOString();newRecord=true}
  data.records[key]=rec;data.history.unshift({kind:game.kind,level:game.level,score,speed,total,at:new Date().toISOString()});data.history=data.history.slice(0,80);saveState();
  const passed=score===10&&speed===10;
  els.resultScore.textContent=score;els.resultTime.textContent=fmtTime(total);els.resultAvg.textContent=fmtTime(avg);els.resultSpeed.textContent=`${speed}/10`;els.resultRecord.textContent=rec.bestTime!=null?fmtTime(rec.bestTime):'—';
  els.resultMascot.src=score===10?'assets/solly/vittoria.png':score>=7?'assets/solly/sorpreso.png':'assets/solly/triste.png';
  if(passed){els.resultTitle.textContent=newRecord?'Nuovo record!':'Prova superata!';els.resultMessage.textContent=(game.kind==='plusMinus'||game.kind==='factor'||game.kind==='polygons'||game.kind==='polygonFormulas'||game.kind==='solidFormulas'||game.kind==='segments')&&!hasNextLevel()?'10/10 e velocità perfetta: prova completata!':'10/10 e velocità perfetta: puoi passare al livello successivo.';tone('win')}
  else if(score===10){els.resultTitle.textContent='Precisione perfetta!';els.resultMessage.textContent='10/10: adesso prova a essere ancora più veloce.'}
  else{els.resultTitle.textContent='Continua ad allenarti!';els.resultMessage.textContent=`Hai totalizzato ${score}/10. Un’altra prova e si riparte.`}
  const hasNext=hasNextLevel();
  els.resultNextBtn.classList.toggle('hidden',!(passed&&hasNext));
  els.resultModal.classList.remove('hidden');renderHome();
}

function showBubble(msg,ms=1500){els.speechBubble.textContent=msg;els.speechBubble.classList.remove('hidden');setTimeout(()=>els.speechBubble.classList.add('hidden'),ms)}
function waitMs(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function advanceAfterFeedback(spokenText,minVisibleMs=800){
  const thisGame=game;
  const expectedIndex=game?.index;
  const stillCurrent=()=>game===thisGame&&!!game&&game.index===expectedIndex&&game.locked&&els.gameScreen.classList.contains('active');
  // Se una soluzione orale è già in lettura, la valutazione non la interrompe.
  if(thisGame?.oralSolutionSpeech)await thisGame.oralSolutionSpeech;
  if(!stillCurrent())return;
  // La domanda rimane ferma finché la correzione è terminata realmente.
  await Promise.all([sayAsync(spokenText),waitMs(minVisibleMs)]);
  await waitMs(300);
  if(stillCurrent())nextQuestion();
}
// Gli accenti servono solo alla sintesi vocale, senza cambiare le scritte visibili.
function italianSpeechText(text){
  return String(text).replace(/\b(poligoni|equilatero)\b/gi,word=>{
    const fixed=word.toLowerCase()==='poligoni'?'polìgoni':'equilàtero';
    return word===word.toUpperCase()?fixed.toUpperCase():word[0]===word[0].toUpperCase()?fixed[0].toUpperCase()+fixed.slice(1):fixed;
  });
}
// Un'unica voce per domande, soluzioni, valutazioni e richiami.
// Conserva l'utterance fino alla fine; ignoriamo gli eventi delle letture cancellate.
function cancelSpeech(){
  if(!activeSpeech)return;
  const job=activeSpeech;
  job.finish();
  speechResumeAt=performance.now()+180;
  try{window.speechSynthesis.cancel()}catch{}
}
function sayAsync(text){
  const synth=window.speechSynthesis;
  if(!appState.sound||!synth||!text)return Promise.resolve();
  cancelSpeech();
  const phrase=italianSpeechText(text);
  const words=phrase.trim().split(/\s+/).length;
  const readingMs=Math.max(1100,words*400,phrase.length*48);
  // Una fine arrivata senza alcuna lettura può essere un errore del sintetizzatore.
  const earliestEnd=Math.max(300,words*280,phrase.length*35);
  return new Promise(resolve=>{
    let timer=0,attempt=0,utterance=null;
    const job={finish(){
      if(activeSpeech!==job)return;
      activeSpeech=null;clearTimeout(timer);utterance=null;resolve();
    }};
    activeSpeech=job;
    function later(fn,ms){clearTimeout(timer);timer=setTimeout(fn,Math.max(0,ms))}
    function retryOrRead(){
      if(activeSpeech!==job)return;
      utterance=null;
      try{synth.cancel()}catch{}
      speechResumeAt=performance.now()+180;
      // Un annullamento/errore del motore non equivale a una risposta letta.
      if(attempt<2)later(begin,180);
      else later(job.finish,readingMs);
    }
    function begin(){
      if(activeSpeech!==job)return;
      if(!appState.sound){job.finish();return}
      attempt++;
      const began=performance.now();
      let started=false,ended=false,quietSince=null;
      let u;
      try{
        u=new SpeechSynthesisUtterance(phrase);u.lang='it-IT';u.rate=1.03;
        const it=synth.getVoices().find(v=>v.lang?.toLowerCase().startsWith('it'));if(it)u.voice=it;
        utterance=u;
        const valid=()=>activeSpeech===job&&utterance===u;
        u.onstart=()=>{if(valid())started=true};
        u.onend=()=>{
          if(!valid())return;
          if(!started&&performance.now()-began<Math.min(300,earliestEnd)){retryOrRead();return}
          ended=true;
        };
        u.onerror=()=>{if(valid())retryOrRead()};
        synth.speak(u);
        if(!valid())return;
        function check(){
          if(!valid())return;
          const now=performance.now(),spent=now-began;
          const busy=!!(synth.speaking||synth.pending||synth.paused);
          if(busy)quietSince=null;
          else if(quietSince===null)quietSince=now;
          // onend è il segnale principale; attendiamo anche che il motore taccia.
          if(ended&&!busy&&spent>=earliestEnd){job.finish();return}
          // Alcuni motori non inviano onend: non proseguire durante la lettura.
          if(!ended&&!busy&&quietSince!==null&&now-quietSince>=650){
            if(started&&spent>=readingMs){job.finish();return}
            if(!started&&spent>=Math.max(4500,readingMs*2)){retryOrRead();return}
          }
          // Protezione contro un sintetizzatore bloccato indefinitamente.
          if(spent>Math.max(60000,readingMs*8)){retryOrRead();return}
          later(check,100);
        }
        later(check,100);
      }catch{retryOrRead()}
    }
    if(performance.now()<speechResumeAt)later(begin,speechResumeAt-performance.now());
    else begin();
  });
}
function say(text){return sayAsync(text)}
function tone(type){
  if(!appState.sound)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const now=audioCtx.currentTime;
    const notes=type==='good'?[[660,0,.08],[880,.09,.11]]:type==='win'?[[523,0,.11],[659,.12,.11],[784,.24,.18]]:[[190,0,.16],[145,.12,.18]];
    notes.forEach(([f,off,dur])=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type==='bad'?'sawtooth':'sine';o.frequency.value=f;g.gain.setValueAtTime(.001,now+off);g.gain.exponentialRampToValueAtTime(.16,now+off+.015);g.gain.exponentialRampToValueAtTime(.001,now+off+dur);o.connect(g).connect(audioCtx.destination);o.start(now+off);o.stop(now+off+dur+.03)})
  }catch{}
}

function toggleTheme(){appState.theme=appState.theme==='dark'?'light':'dark';saveState();applyTheme()}
function toggleSound(){appState.sound=!appState.sound;saveState();updateSound();if(!appState.sound)cancelSpeech();else tone('good')}
async function toggleFullscreen(){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{}}

els.grid.addEventListener('click',e=>{if(Date.now()<suppressLevelClickUntil)return;const pm=e.target.closest('.pm-open');if(pm){openPmModal();return}if(e.target.closest('.segment-open')){openSegmentModal();return}if(e.target.closest('.polygon-open')){openPolygonModal();return}if(e.target.closest('.solid-open')){openSolidModal();return}const c=e.target.closest('.criteria-btn');if(c){openCriteriaModal();return}const p=e.target.closest('.prime-list-btn');if(p){openPrimeModal();return}const b=e.target.closest('.level-btn');if(b)startGame(b.dataset.kind,Number(b.dataset.level))});
els.grid.addEventListener('pointerdown',beginLongPress);
els.grid.addEventListener('pointermove',trackLongPress);
els.grid.addEventListener('pointerup',cancelLongPress);
els.grid.addEventListener('pointercancel',cancelLongPress);
els.grid.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')cancelLongPress()});
els.grid.addEventListener('contextmenu',e=>{if(e.target.closest('.discipline-card'))e.preventDefault()});
els.reorderOptions.addEventListener('click',e=>{const b=e.target.closest('.reorder-option');if(b)moveDisciplineBefore(b.dataset.target)});
els.reorderEndBtn.addEventListener('click',()=>moveDisciplineBefore(null));
els.closeReorderBtn.addEventListener('click',closeReorderModal);
els.reorderModal.addEventListener('click',e=>{if(e.target===els.reorderModal)closeReorderModal()});
els.answerForm.addEventListener('submit',e=>{e.preventDefault();submitAutomatic()});
els.segmentForm.addEventListener('change',refreshSegmentSetup);
els.segmentForm.addEventListener('submit',e=>{e.preventDefault();const i=segmentSelection();if(i<0)return;closeSegmentModal();startGame('segments',i)});
els.closeSegmentBtn.addEventListener('click',closeSegmentModal);
els.segmentModal.addEventListener('click',e=>{if(e.target===els.segmentModal)closeSegmentModal()});
els.polygonForm.addEventListener('change',refreshPolygonSetup);
els.polygonForm.addEventListener('submit',e=>{e.preventDefault();const {kind,level}=polygonSelection();if(!DISCIPLINES[kind]?.levels[level])return;closePolygonModal();startGame(kind,level)});
els.closePolygonBtn.addEventListener('click',closePolygonModal);
els.polygonModal.addEventListener('click',e=>{if(e.target===els.polygonModal)closePolygonModal()});
els.solidForm.addEventListener('change',refreshSolidSetup);
els.solidForm.addEventListener('submit',e=>{e.preventDefault();const i=solidSelection();closeSolidModal();startGame('solidFormulas',i)});
els.closeSolidBtn.addEventListener('click',closeSolidModal);
els.solidModal.addEventListener('click',e=>{if(e.target===els.solidModal)closeSolidModal()});
els.pmForm.addEventListener('change',refreshPmSetup);
els.pmForm.addEventListener('submit',e=>{e.preventDefault();const i=pmSelection();if(i<0)return;closePmModal();startGame('plusMinus',i)});
els.closePmBtn.addEventListener('click',closePmModal);
els.pmModal.addEventListener('click',e=>{if(e.target===els.pmModal)closePmModal()});
els.pmSignBtn.addEventListener('click',()=>{
  if(game?.kind!=='plusMinus'||!game.question?.relative||game.locked||!game.questionReady)return;
  const v=els.answerInput.value.trim();els.answerInput.value=/^[-−]/.test(v)?v.slice(1):'-'+v.replace(/^\+/,'');els.answerInput.focus();
});
els.visualArea.addEventListener('click',e=>{const chip=e.target.closest('.divisor-chip');if(chip){toggleDivisorButton(chip);return}if(e.target.closest('.divisibility-confirm')){submitDivisibility();return}const prime=e.target.closest('.prime-number-chip');if(prime){togglePrimeNumber(prime);return}if(e.target.closest('.prime-confirm'))submitPrimeRecognition()});
els.oralAnsweredBtn.addEventListener('click',oralAnswered);
els.teacherCorrectBtn.addEventListener('click',()=>gradeCurrent(true,game?.oralFrozen??elapsed()));
els.teacherWrongBtn.addEventListener('click',()=>gradeCurrent(false,game?.oralFrozen??elapsed()));

[els.homeBtn,els.backBtn].forEach(b=>b.addEventListener('click',()=>showScreen('home')));
els.themeBtn.addEventListener('click',toggleTheme);els.soundBtn.addEventListener('click',toggleSound);els.fullscreenBtn.addEventListener('click',toggleFullscreen);
els.infoBtn.addEventListener('click',()=>els.infoModal.classList.remove('hidden'));els.closeInfoBtn.addEventListener('click',()=>els.infoModal.classList.add('hidden'));
els.closeCriteriaBtn.addEventListener('click',closeCriteriaModal);els.criteriaModal.addEventListener('click',e=>{if(e.target===els.criteriaModal)closeCriteriaModal()});
els.closePrimeBtn.addEventListener('click',closePrimeModal);els.primeModal.addEventListener('click',e=>{if(e.target===els.primeModal)closePrimeModal()});
els.infoModal.addEventListener('click',e=>{if(e.target===els.infoModal)els.infoModal.classList.add('hidden')});
els.athleteBtn.addEventListener('click',()=>{
  if(!appState.currentAthlete){openAthleteModal(false);return}
  els.confirmText.textContent=`Vuoi terminare la sessione di ${appState.currentAthlete} e iniziarne una nuova? I record salvati non verranno cancellati.`;els.confirmModal.classList.remove('hidden')
});
els.confirmNo.addEventListener('click',()=>els.confirmModal.classList.add('hidden'));
els.confirmYes.addEventListener('click',()=>{els.confirmModal.classList.add('hidden');showScreen('home');openAthleteModal(true)});
els.athleteForm.addEventListener('submit',e=>{e.preventDefault();setAthlete(els.athleteInput.value)});els.cancelAthleteBtn.addEventListener('click',closeAthleteModal);

els.resultHomeBtn.addEventListener('click',()=>{els.resultModal.classList.add('hidden');showScreen('home')});
els.resultRetryBtn.addEventListener('click',()=>{const {kind,level}=game;els.resultModal.classList.add('hidden');startGame(kind,level)});
els.resultNextBtn.addEventListener('click',()=>{if(!game||!hasNextLevel())return;const {kind,level}=game;els.resultModal.classList.add('hidden');startGame(kind,level+1)});

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;els.installBtn.classList.remove('hidden')});
els.installBtn.addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;els.installBtn.classList.add('hidden')});
window.addEventListener('appinstalled',()=>els.installBtn.classList.add('hidden'));

if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

applyTheme();updateSound();renderAthlete();renderHome();
if(!appState.currentAthlete)setTimeout(()=>openAthleteModal(false),250);

})();

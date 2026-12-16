import {useEffect,useMemo,useState,useRef} from 'react';
import {Calculator,Download,RotateCcw,Info,Gauge,Zap,Settings2,Save,Trash2,FileText,Copy,Edit3,Upload,CheckCircle2,AlertTriangle,ChevronDown,Plus,PackageCheck} from 'lucide-react';
import {calculateDrive,validateInput,MODEL_VERSION,MOTOR_HP} from './calculations/drive';
import {exportPdf,exportCsv,exportProject,exportExcel,resultRows,n,type SavedCalculation} from './export/exportPdf';
import {DEFAULT_INPUT,type ConveyorInput,type Candidate,type DriveResults} from './types';
import automaticMass from './catalog/intraloxMassAuto.json';

// Catálogo de estilos rectos de Intralox. Se registra el estilo como selección
// independiente porque materiales, ancho y accesorios cambian entre variantes.
// El paso es de serie; revisar la ficha vinculada antes de liberar un diseño.
const catalogUrl=(series:number,slug:string)=>`https://www.intralox.com/belt-finder/modular-plastic-belting/series-${series}/${slug}`;
const BELTS=[
 {id:'s100fg',name:'Serie 100 · Flush Grid',pitch:25.4,url:catalogUrl(100,'flush-grid')},
 {id:'s100ft',name:'Serie 100 · Flat Top',pitch:25.4,url:catalogUrl(100,'flat-top')},
 {id:'s100nt',name:'Serie 100 · Nub Top',pitch:25.4,url:catalogUrl(100,'nub-top')},
 {id:'s200fg',name:'Serie 200 · Flush Grid',pitch:50.8,url:catalogUrl(200,'flush-grid')},
 {id:'s200oh',name:'Serie 200 · Open Hinge',pitch:50.8,url:catalogUrl(200,'open-hinge')},
 {id:'s200og',name:'Serie 200 · Open Grid',pitch:50.8,url:catalogUrl(200,'open-grid')},
 {id:'s200ft',name:'Serie 200 · Flat Top',pitch:50.8,url:catalogUrl(200,'flat-top')},
 {id:'s400fg',name:'Serie 400 · Flush Grid',pitch:50.8,url:catalogUrl(400,'flush-grid')},
 {id:'s400ft',name:'Serie 400 · Flat Top',pitch:50.8,url:catalogUrl(400,'flat-top')},
 {id:'s400og',name:'Serie 400 · Open Grid',pitch:50.8,url:catalogUrl(400,'open-grid')},
 {id:'s400ns',name:'Serie 400 · Non Skid',pitch:50.8,url:catalogUrl(400,'non-skid')},
 {id:'s400ball',name:'Serie 400 · Ball Belt',pitch:50.8,url:catalogUrl(400,'ball-belt')},
 {id:'s400rr',name:'Serie 400 · Raised Rib',pitch:50.8,url:catalogUrl(400,'raised-rib')},
 {id:'s400ar0',name:'Serie 400 · Angled Roller 0°',pitch:50.8,url:catalogUrl(400,'0-degree-angled-rollertm')},
 {id:'s400ar30',name:'Serie 400 · Angled Roller 30°',pitch:50.8,url:catalogUrl(400,'30-degree-angled-rollertm')},
 {id:'s400ar90',name:'Serie 400 · Angled Roller 90°',pitch:50.8,url:catalogUrl(400,'0-78-in-diameter-90-degree-angled-rollertm')},
 {id:'s400rt',name:'Serie 400 · Roller Top',pitch:50.8,url:catalogUrl(400,'roller-top')},
 {id:'s400trt',name:'Serie 400 · Transverse Roller Top (TRT)',pitch:50.8,url:catalogUrl(400,'0-85-in-diameter-transverse-roller-toptm-trttm')},
 {id:'s560ft',name:'Serie 560 · Flat Top',pitch:8,url:catalogUrl(560,'flat-top')},
 {id:'s560fg',name:'Serie 560 · Flush Grid',pitch:8,url:catalogUrl(560,'flush-grid')},
 {id:'s560ct',name:'Serie 560 · Cone Top',pitch:8,url:catalogUrl(560,'cone-top')},
 {id:'s570ft',name:'Serie 570 · Flat Top',pitch:8,url:catalogUrl(570,'flat-top')},
 {id:'s850ft',name:'Serie 850 · Flat Top',pitch:50.8,url:catalogUrl(850,'flat-top')},
 {id:'s850sfmft',name:'Serie 850 · SeamFree Minimum Hinge Flat Top',pitch:50.8,url:catalogUrl(850,'seamfreetm-minimum-hinge-flat-top')},
 {id:'s850nt',name:'Serie 850 · Nub Top',pitch:50.8,url:catalogUrl(850,'nub-top')},
 {id:'s850ct',name:'Serie 850 · Cone Top',pitch:50.8,url:catalogUrl(850,'cone-top')},
 {id:'s850sfmct',name:'Serie 850 · SeamFree Minimum Hinge Cone Top',pitch:50.8,url:catalogUrl(850,'seamfreetm-minimum-hinge-cone-toptm')},
 {id:'s888ms',name:'Serie 888 · Medium Slot',pitch:50.5,url:catalogUrl(888,'medium-slot')},
 {id:'s888mssl',name:'Serie 888 · Medium Slot SSL',pitch:50.5,url:catalogUrl(888,'medium-slot-ssl')},
 {id:'s888lssl',name:'Serie 888 · Large Slot SSL',pitch:50.5,url:catalogUrl(888,'large-slot-ssl')},
 {id:'s888rhe',name:'Serie 888 · Round Hole Enhanced',pitch:50.5,url:catalogUrl(888,'round-hole-enhanced')},
 {id:'s800ft',name:'Serie 800 · Flat Top',pitch:50.8,url:catalogUrl(800,'flat-top')},
 {id:'s800tft',name:'Serie 800 · Tough Flat Top',pitch:50.8,url:catalogUrl(800,'tough-flat-top')},
 {id:'s800ohft',name:'Serie 800 · Open Hinge Flat Top',pitch:50.8,url:catalogUrl(800,'open-hinge-flat-top')},
 {id:'s800ohfthde',name:'Serie 800 · Open Hinge Flat Top with Heavy-Duty Edge',pitch:50.8,url:catalogUrl(800,'open-hinge-flat-top-with-heavy-duty-edge')},
 {id:'s800sf-ohft',name:'Serie 800 · SeamFree Open Hinge Flat Top',pitch:50.8,url:catalogUrl(800,'seamfreetm-open-hinge-flat-top')},
 {id:'s800pft',name:'Serie 800 · Perforated Flat Top',pitch:50.8,url:catalogUrl(800,'perforated-flat-top')},
 {id:'s800pft-rh',name:'Serie 800 · Perforated Flat Top, agujero redondo',pitch:50.8,url:catalogUrl(800,'perforated-flat-top-round-hole')},
 {id:'s800fg',name:'Serie 800 · Flush Grid',pitch:50.8,url:catalogUrl(800,'flush-grid')},
 {id:'s800ofg',name:'Serie 800 · Open Flush Grid',pitch:50.8,url:catalogUrl(800,'open-flush-grid')},
 {id:'s800nt',name:'Serie 800 · Nub Top',pitch:50.8,url:catalogUrl(800,'nub-toptm')},
 {id:'s800fgn',name:'Serie 800 · Flush Grid Nub Top',pitch:50.8,url:catalogUrl(800,'flush-grid-nub-top')},
 {id:'s800ohnt',name:'Serie 800 · Open Hinge Nub Top',pitch:50.8,url:catalogUrl(800,'open-hinge-nub-top')},
 {id:'s800sfn',name:'Serie 800 · SeamFree Open Hinge Nub Top',pitch:50.8,url:catalogUrl(800,'seamfreetm-open-hinge-nub-top')},
 {id:'s800mr',name:'Serie 800 · Mini Rib',pitch:50.8,url:catalogUrl(800,'mini-rib')},
 {id:'s800mt',name:'Serie 800 · Mesh Top',pitch:50.8,url:catalogUrl(800,'mesh-toptm')},
 {id:'s800mnt',name:'Serie 800 · Mesh Nub Top',pitch:50.8,url:catalogUrl(800,'mesh-nub-top')},
 {id:'s800ct',name:'Serie 800 · Cone Top',pitch:50.8,url:catalogUrl(800,'cone-top')},
 {id:'s800sfct',name:'Serie 800 · SeamFree Open Hinge Cone Top',pitch:50.8,url:catalogUrl(800,'seamfreetm-open-hinge-cone-top')},
 {id:'s800ohtct',name:'Serie 800 · Open Hinge Cone Top',pitch:50.8,url:catalogUrl(800,'open-hinge-cone-top')},
 {id:'s800rt',name:'Serie 800 · Roller Top',pitch:50.8,url:catalogUrl(800,'roller-top')},
 {id:'s800rr',name:'Serie 800 · Raised Rib',pitch:50.8,url:catalogUrl(800,'raised-rib')},
 {id:'s800rft',name:'Serie 800 · Rounded Friction Top',pitch:50.8,url:catalogUrl(800,'rounded-friction-top')},
 {id:'s900fg',name:'Serie 900 · Flush Grid',pitch:27.2,url:catalogUrl(900,'flush-grid')},
 {id:'s900og',name:'Serie 900 · Open Grid',pitch:27.2,url:catalogUrl(900,'open-grid')},
 {id:'s900ft',name:'Serie 900 · Flat Top',pitch:27.2,url:catalogUrl(900,'flat-top')},
 {id:'s900nt',name:'Serie 900 · Nub Top',pitch:27.2,url:catalogUrl(900,'nub-toptm')},
 {id:'s900mfg',name:'Serie 900 · Mold to Width Flush Grid',pitch:27.2,url:catalogUrl(900,'mold-to-width-flush-grid')},
 {id:'s900rr',name:'Serie 900 · Raised Rib',pitch:27.2,url:catalogUrl(900,'raised-rib')},
 {id:'s900fghde',name:'Serie 900 · Flush Grid with Heavy-Duty Edge',pitch:27.2,url:catalogUrl(900,'flush-grid-with-heavy-duty-edge')},
 {id:'s900ofg',name:'Serie 900 · Open Flush Grid',pitch:27.2,url:catalogUrl(900,'open-flush-grid')},
 {id:'s900oltf',name:'Serie 900 · ONEPIECE Live Transfer Flat Top',pitch:27.2,url:catalogUrl(900,'onepiecetm-live-transfer-flat-top')},
 {id:'s900ltfg',name:'Serie 900 · ONEPIECE Live Transfer Flush Grid',pitch:27.2,url:catalogUrl(900,'onepiecetm-live-transfer-flush-grid')},
 {id:'s900pft',name:'Serie 900 · Mold to Width Perforated Flat Top',pitch:27.2,url:catalogUrl(900,'mold-to-width-perforated-flat-top')},
 {id:'s900mt',name:'Serie 900 · Mesh Top',pitch:27.2,url:catalogUrl(900,'mesh-toptm')},
 {id:'s900fir',name:'Serie 900 · Flush Grid with Insert Rollers',pitch:27.2,url:catalogUrl(900,'flush-grid-with-insert-rollers')},
 {id:'s900diamondft',name:'Serie 900 · Diamond Friction Top',pitch:27.2,url:catalogUrl(900,'diamond-friction-top')},
 {id:'s900squareft',name:'Serie 900 · Square Friction Top',pitch:27.2,url:catalogUrl(900,'square-friction-top')},
 {id:'s900fft',name:'Serie 900 · Flat Friction Top',pitch:27.2,url:catalogUrl(900,'flat-friction-top')},
 {id:'s900mwrr',name:'Serie 900 · Mold to Width Raised Rib',pitch:27.2,url:catalogUrl(900,'mold-to-width-raised-rib')},
 {id:'s900rrhde',name:'Serie 900 · Raised Rib with Heavy-Duty Edge',pitch:27.2,url:catalogUrl(900,'raised-rib-with-heavy-duty-edge')},
 {id:'s900fgrt',name:'Serie 900 · Flush Grid Roller Top',pitch:27.2,url:catalogUrl(900,'flush-grid-roller-top')},
 {id:'s900ct',name:'Serie 900 · Cone Top',pitch:27.2,url:catalogUrl(900,'cone-top')},
 {id:'s1000ft',name:'Serie 1000 · Flat Top',pitch:15.2,url:catalogUrl(1000,'flat-top')},
 {id:'s1000mw',name:'Serie 1000 · Mold to Width Flat Top',pitch:15.2,url:catalogUrl(1000,'mold-to-width-flat-top')},
 {id:'s1000tab',name:'Serie 1000 · Mold to Width Flat Top with Tabs',pitch:15.2,url:catalogUrl(1000,'mold-to-width-flat-top-with-tabs')},
 {id:'s1000ft85',name:'Serie 1000 · Flat Top, 85 mm de ancho moldeado',pitch:15.2,url:catalogUrl(1000,'flat-top-85-mm-wide')},
 {id:'s1000onepiece',name:'Serie 1000 · Flat Top ONEPIECE Live Transfer, 6.3 in',pitch:15.2,url:catalogUrl(1000,'flat-top-onepiecetm-live-transfer-6-3-in')},
 {id:'s1000ir',name:'Serie 1000 · Insert Roller',pitch:15.2,url:catalogUrl(1000,'insert-roller')},
 {id:'s1000mwir',name:'Serie 1000 · Mold to Width Insert Roller',pitch:15.2,url:catalogUrl(1000,'mold-to-width-insert-roller')},
 {id:'s1000hdir',name:'Serie 1000 · High-Density Insert Roller',pitch:15.2,url:catalogUrl(1000,'high-density-insert-roller')},
 {id:'s1000hdir85',name:'Serie 1000 · High-Density Insert Roller, 85 mm',pitch:15.2,url:catalogUrl(1000,'high-density-insert-roller-85-mm')},
 {id:'s1000fft',name:'Serie 1000 · Flat Friction Top',pitch:15.2,url:catalogUrl(1000,'flat-friction-top')},
 {id:'s1000fft85',name:'Serie 1000 · Flat Friction Top, 85 mm',pitch:15.2,url:catalogUrl(1000,'flat-friction-top-85-mm')},
 {id:'s1000mwfft',name:'Serie 1000 · Mold to Width Flat Friction Top',pitch:15.2,url:catalogUrl(1000,'mold-to-width-flat-friction-top')},
 {id:'s1000nsrr',name:'Serie 1000 · Non Skid Raised Rib',pitch:15.2,url:catalogUrl(1000,'non-skid-raised-rib')},
 {id:'s1100fg',name:'Serie 1100 · Flush Grid',pitch:15.2,url:catalogUrl(1100,'flush-grid')},
 {id:'s1100ft',name:'Serie 1100 · Flat Top',pitch:15.2,url:catalogUrl(1100,'flat-top')},
 {id:'s1100pft',name:'Serie 1100 · Perforated Flat Top',pitch:15.2,url:catalogUrl(1100,'perforated-flat-top')},
 {id:'s1100ffg',name:'Serie 1100 · Flush Grid Friction Top',pitch:15.2,url:catalogUrl(1100,'flush-grid-friction-top')},
 {id:'s1100ffgni',name:'Serie 1100 · Flush Grid Friction Top, sin indentación',pitch:15.2,url:catalogUrl(1100,'flush-grid-friction-top-no-indent')},
 {id:'s1100ot',name:'Serie 1100 · ONEPIECE Live Transfer Flush Grid',pitch:15.2,url:catalogUrl(1100,'onepiece-live-transfer-flush-grid')},
 {id:'s1100fgn',name:'Serie 1100 · Flush Grid Nub Top',pitch:15.2,url:catalogUrl(1100,'flush-grid-nub-top')},
 {id:'s1100edt',name:'Serie 1100 · Embedded Diamond Top',pitch:15.2,url:catalogUrl(1100,'embedded-diamond-top')},
 {id:'s1100ct',name:'Serie 1100 · Cone Top',pitch:15.2,url:catalogUrl(1100,'cone-top')},
 {id:'s1100mfg',name:'Serie 1100 · Flush Grid Mold to Width 38/46 mm',pitch:15.2,url:catalogUrl(1100,'flush-grid-mold-to-width-38-mm-and-46-mm-wide')},
 {id:'s1200ft',name:'Serie 1200 · Flat Top',pitch:36.6,url:catalogUrl(1200,'flat-top')},
 {id:'s1200fg',name:'Serie 1200 · Flush Grid',pitch:36.6,url:catalogUrl(1200,'flush-grid')},
 {id:'s1200ns',name:'Serie 1200 · Non Skid',pitch:36.6,url:catalogUrl(1200,'non-skid')},
 {id:'s1200rr',name:'Serie 1200 · Raised Rib',pitch:36.6,url:catalogUrl(1200,'raised-rib')},
 {id:'s1200nsrr',name:'Serie 1200 · Non Skid Raised Rib',pitch:36.6,url:catalogUrl(1200,'non-skid-raised-rib')},
 {id:'s1400fft',name:'Serie 1400 · Flat Friction Top',pitch:25.4,url:catalogUrl(1400,'flat-friction-top')},
 {id:'s1400ns',name:'Serie 1400 · Non Skid',pitch:25.4,url:catalogUrl(1400,'non-skid')},
 {id:'s1400nsrr',name:'Serie 1400 · Non Skid Raised Rib',pitch:25.4,url:catalogUrl(1400,'non-skid-raised-rib')},
 {id:'s1400fg',name:'Serie 1400 · Flush Grid',pitch:25.4,url:catalogUrl(1400,'flush-grid')},
 {id:'s1400ft',name:'Serie 1400 · Flat Top',pitch:25.4,url:catalogUrl(1400,'flat-top')},
 {id:'s1400mft',name:'Serie 1400 · Mold to Width Flat Top',pitch:25.4,url:catalogUrl(1400,'mold-to-width-flat-top')},
 {id:'s1400scedge',name:'Serie 1400 · Flat Top Mold to Width Self-Clearing Edge (152 mm)',pitch:25.4,url:catalogUrl(1400,'6-in-152-mm-flat-top-mold-to-width-self-clearing-edge')},
 {id:'s1400rt',name:'Serie 1400 · Roller Top',pitch:25.4,url:catalogUrl(1400,'roller-top')},
 {id:'s1400oft',name:'Serie 1400 · Oval Friction Top',pitch:25.4,url:catalogUrl(1400,'oval-friction-top')},
 {id:'s1400moft',name:'Serie 1400 · Mold to Width Oval Friction Top',pitch:25.4,url:catalogUrl(1400,'mold-to-width-oval-friction-top')},
 {id:'s1400msft',name:'Serie 1400 · Mold to Width Square Friction Top',pitch:25.4,url:catalogUrl(1400,'mold-to-width-square-friction-top')},
 {id:'s1400eft',name:'Serie 1400 · Flat Top Easy Release PLUS',pitch:25.4,url:catalogUrl(1400,'flat-top-easy-release-plus')},
 {id:'s1400tab',name:'Serie 1400 · Mold to Width Flat Friction Top with Tabs',pitch:25.4,url:catalogUrl(1400,'3-25-in-mold-to-width-flat-friction-top-with-tabs')},
 {id:'s1400onepiece',name:'Serie 1400 · ONEPIECE Live Transfer Flat Top',pitch:25.4,url:catalogUrl(1400,'onepiecetm-live-transfer-flat-top')},
 {id:'s1400fetrace',name:'Serie 1400 · Flat Top Easy Release Traceable Polypropylene',pitch:25.4,url:catalogUrl(1400,'flat-top-easy-release-traceable-polypropylene')},
 {id:'s1400fftmtw',name:'Serie 1400 · Mold to Width Flat Friction Top',pitch:25.4,url:catalogUrl(1400,'mold-to-width-flat-friction-top')},
 {id:'s1500fg',name:'Serie 1500 · Flush Grid',pitch:12.7,url:catalogUrl(1500,'flush-grid')},
 {id:'s1500fge',name:'Serie 1500 · Flush Grid with Contained Edge',pitch:12.7,url:catalogUrl(1500,'flush-grid-with-contained-edge')},
 {id:'s1600ohft',name:'Serie 1600 · Open Hinge Flat Top',pitch:25.4,url:catalogUrl(1600,'open-hinge-flat-top')},
 {id:'s1600ohftedge',name:'Serie 1600 · Open Hinge Flat Top with Heavy-Duty Edge',pitch:25.4,url:catalogUrl(1600,'open-hinge-flat-top-with-heavy-duty-edge')},
 {id:'s1600mwohft',name:'Serie 1600 · Mold to Width Open Hinge Flat Top',pitch:25.4,url:catalogUrl(1600,'mold-to-width-open-hinge-flat-top')},
 {id:'s1600nt',name:'Serie 1600 · Nub Top',pitch:25.4,url:catalogUrl(1600,'nub-toptm')},
 {id:'s1600mr',name:'Serie 1600 · Mini Rib',pitch:25.4,url:catalogUrl(1600,'mini-rib')},
 {id:'s1600mt',name:'Serie 1600 · Mesh Top',pitch:25.4,url:catalogUrl(1600,'mesh-toptm')},
 {id:'s1600mnt',name:'Serie 1600 · Mesh Nub Top',pitch:25.4,url:catalogUrl(1600,'mesh-nub-toptm')},
 {id:'s1600rog',name:'Serie 1600 · Raised Open Grid',pitch:25.4,url:catalogUrl(1600,'raised-open-grid')},
 {id:'s1650ft',name:'Serie 1650 · SeamFree Minimum Hinge Flat Top',pitch:25.4,url:catalogUrl(1650,'seamfreetm-minimum-hinge-flat-top')},
 {id:'s1700fg',name:'Serie 1700 · Flush Grid',pitch:38.1,url:catalogUrl(1700,'flush-grid')},
 {id:'s1700fgnt',name:'Serie 1700 · Flush Grid Nub Top',pitch:38.1,url:catalogUrl(1700,'flush-grid-nub-toptm')},
 {id:'s1700trt',name:'Serie 1700 · Transverse Roller Top (TRT)',pitch:37.5,url:catalogUrl(1700,'transverse-roller-toptm-trttm')},
 {id:'s1750fg',name:'Serie 1750 · Flush Grid',pitch:50.8,url:catalogUrl(1750,'flush-grid')},
 {id:'s1800mt',name:'Serie 1800 · Mesh Top',pitch:63.5,url:catalogUrl(1800,'mesh-toptm')},
 {id:'s1800ft',name:'Serie 1800 · Flat Top',pitch:63.5,url:catalogUrl(1800,'flat-top')},
 {id:'s1800ftedge',name:'Serie 1800 · Flat Top with Heavy-Duty Edge',pitch:63.5,url:catalogUrl(1800,'flat-top-with-heavy-duty-edge')},
 {id:'s1800mrhde',name:'Serie 1800 · Mini Rib with Heavy-Duty Edge',pitch:63.5,url:catalogUrl(1800,'mini-rib-with-heavy-duty-edge')},
 {id:'s1900rr',name:'Serie 1900 · Raised Rib',pitch:52.6,url:catalogUrl(1900,'raised-rib')},
 {id:'s2200rfg',name:'Serie 2200 · Radius Flush Grid (apta también para recorrido recto)',pitch:38.1,url:catalogUrl(2200,'radius-flush-grid')},
 {id:'s2200rft',name:'Serie 2200 · Radius Friction Top (apta también para recorrido recto)',pitch:38.1,url:catalogUrl(2200,'radius-friction-top')},
 {id:'s3000mt',name:'Serie 3000 · Mesh Top',pitch:50.8,url:catalogUrl(3000,'mesh-toptm')},
 {id:'s3000kc',name:'Serie 3000 · Knuckle Chain (versión recta)',pitch:50.8,url:catalogUrl(3000,'knuckle-chain')},
 {id:'s4400trt',name:'Serie 4400 · Transverse Roller Top (TRT)',pitch:50.8,url:catalogUrl(4400,'transverse-roller-toptm-trttm')},
 {id:'s4500fg',name:'Serie 4500 · Flush Grid',pitch:50.8,url:catalogUrl(4500,'flush-grid')},
 {id:'s4500ft',name:'Serie 4500 · Flat Top',pitch:50.8,url:catalogUrl(4500,'flat-top')},
 {id:'s4500ns',name:'Serie 4500 · Non Skid',pitch:50.8,url:catalogUrl(4500,'non-skid')},
 {id:'s4500rr',name:'Serie 4500 · Raised Rib',pitch:50.8,url:catalogUrl(4500,'raised-rib')},
 {id:'s4500nsrr',name:'Serie 4500 · Non Skid Raised Rib',pitch:50.8,url:catalogUrl(4500,'non-skid-raised-rib')},
 {id:'s4500edt',name:'Serie 4500 · Embedded Diamond Top',pitch:50.8,url:catalogUrl(4500,'embedded-diamond-top')},
 {id:'s9000fg',name:'Serie 9000 · Flush Grid',pitch:25.4,url:catalogUrl(9000,'flush-grid')},
 {id:'s10000ft',name:'Serie 10000 · Flat Top',pitch:76.2,url:catalogUrl(10000,'flat-top')},
 {id:'s10000mft',name:'Serie 10000 · Mold to Width Flat Top',pitch:76.2,url:catalogUrl(10000,'mold-to-width-flat-top')},
 {id:'s10000nsp',name:'Serie 10000 · Non Skid Perforated',pitch:76.2,url:catalogUrl(10000,'non-skid-perforated')},
 {id:'s10000nsrr',name:'Serie 10000 · Non Skid Raised Rib',pitch:76.2,url:catalogUrl(10000,'non-skid-raised-rib')}
].sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));
type Mat={name:string;mass:number;widthM?:number};type Gear={teeth:number;pitch:number;outer:number};
// Belt Finder manufacturer data, kg/m² unless widthM is specified.
// Narrow molded-width belts: catalog kg/m divided by fixed physical width.
const MATERIALS:Record<string,Mat[]>={
 s10000ft:[{name:"Acetal",mass:31.05},{name:"Acetal HSEC",mass:31.05}],
 s10000nsp:[{name:"Acetal",mass:31.64},{name:"Acetal HSEC",mass:31.64}],
 s1000fft:[{name:"Acetal — Friction Top gris/negro",mass:8.79},{name:"Acetal — Friction Top blanco/blanco",mass:8.79}],
 s1000ft:[{name:"Acetal",mass:7.57},{name:"Acetal LF2",mass:7.57},{name:"Polipropileno",mass:5.22},{name:"Polietileno",mass:5.42},{name:"Nylon HR",mass:6.43}],
 s1000hdir:[{name:"Acetal con rodillos alta densidad",mass:9.13}],
 s1000ir:[{name:"Acetal con rodillos",mass:8.30}],
 s100fg:[{name:"Polipropileno",mass:2.64},{name:"Polietileno",mass:2.83},{name:"Acetal",mass:3.81},{name:"Acetal HSEC",mass:3.81}],
 s1100ffg:[{name:"Polipropileno — fricción gris/gris",mass:5.76},{name:"Polipropileno — fricción gris/negro",mass:5.76},{name:"Polipropileno — fricción blanco/blanco",mass:5.76},{name:"Polipropileno — fricción azul/azul",mass:5.76}],
 s1100fg:[{name:"Polipropileno",mass:3.95},{name:"Polietileno",mass:4.25},{name:"Acetal",mass:5.80},{name:"Acetal HSEC",mass:5.80},{name:"FR TPES",mass:6.34},{name:"Nylon HHR",mass:5.57},{name:"Nylon HR",mass:5.22},{name:"Polipropileno UV",mass:3.98},{name:"Polipropileno detectable A22",mass:5.08},{name:"UVFR",mass:7.67},{name:"PK",mass:5.08}],
 s1100ft:[{name:"Polipropileno",mass:4.40},{name:"Polietileno",mass:4.69},{name:"Nylon HR",mass:5.61},{name:"Nylon HHR",mass:5.74},{name:"Acetal",mass:6.35},{name:"Acetal detectable rayos X",mass:7.81},{name:"Polipropileno detectable A22",mass:5.32},{name:"PK",mass:5.57}],
 s1100pft:[{name:"Acetal",mass:6.35}],
 s1200fg:[{name:"Compuesto polipropileno",mass:14.01}],
 s1200ft:[{name:"Compuesto polipropileno",mass:15.45},{name:"Compuesto polipropileno EC",mass:15.66}],
 s1400fft:[{name:"Polipropileno — fricción gris/gris",mass:12.79},{name:"Polipropileno — fricción gris/negro",mass:12.79},{name:"Polipropileno — fricción blanco/blanco",mass:12.79},{name:"Polipropileno — fricción negro TPV",mass:12.79},{name:"Polietileno — fricción negro/negro",mass:13.18}],
 s1400fg:[{name:"Polipropileno — varilla polipropileno",mass:7.86},{name:"Polipropileno — varilla nylon",mass:8.10},{name:"Acetal — varilla nylon",mass:12.30}],
 s1400ft:[{name:"Acetal",mass:13.43},{name:"Polipropileno",mass:9.03},{name:"Nylon HHR",mass:11.33},{name:"Acetal HSEC",mass:13.13}],
 s1400oft:[{name:"Polipropileno — fricción gris/negro",mass:11.18}],
 s1400rt:[{name:"Acetal con rodillos",mass:28.47}],
 s1500fg:[{name:"Polipropileno — varilla PP",mass:2.12},{name:"Polipropileno — varilla acetal",mass:2.40},{name:"PK",mass:3.54},{name:"Nylon HR",mass:2.83},{name:"Nylon HHR",mass:2.83},{name:"Acetal",mass:3.56},{name:"Acetal detectable",mass:3.35},{name:"Polipropileno detectable A22",mass:2.78},{name:"Acetal detectable rayos X",mass:3.66},{name:"LMAR",mass:2.83}],
 s1500fge:[{name:"Nylon HR",mass:2.83},{name:"LMAR",mass:2.83}],
 s1600mr:[{name:"Polipropileno",mass:5.54},{name:"Acetal",mass:8.32}],
 s1600mt:[{name:"Acetal",mass:6.84},{name:"Polipropileno",mass:4.59},{name:"LMAR",mass:5.76}],
 s1600nt:[{name:"Polipropileno",mass:5.52},{name:"Polietileno",mass:5.76},{name:"Acetal",mass:8.49},{name:"Acetal detectable rayos X",mass:9.81}],
 s1600ohft:[{name:"Polipropileno",mass:5.13},{name:"Polietileno",mass:5.37},{name:"Acetal",mass:7.71},{name:"Hi-Temp",mass:7.52},{name:"Acetal detectable rayos X",mass:9.35},{name:"PK",mass:6.79}],
 s1700fg:[{name:"Nylon AR",mass:10.78},{name:"Nylon detectable",mass:11.13},{name:"Low Wear Plus",mass:12.50}],
 s1700fgnt:[{name:"Nylon FDA",mass:10.78},{name:"Polipropileno Easy Release Traceable",mass:8.98},{name:"Low Wear Plus",mass:12.60}],
 s1800ft:[{name:"Polipropileno",mass:10.06},{name:"Acetal",mass:16.40},{name:"Acetal detectable rayos X",mass:18.41},{name:"PK",mass:14.74},{name:"PK detectable rayos X",mass:17.19}],
 s1800mt:[{name:"Polipropileno",mass:7.03},{name:"Acetal UV",mass:11.08},{name:"Polietileno",mass:7.32},{name:"Nylon",mass:8.84}],
 s200fg:[{name:"Polipropileno",mass:6.83},{name:"Polietileno",mass:7.03}],
 s200oh:[{name:"Polipropileno",mass:5.08},{name:"Polietileno",mass:5.47}],
 s400fg:[{name:"Polipropileno",mass:8.89},{name:"Polietileno",mass:9.28},{name:"Acetal",mass:13.51}],
 s400ft:[{name:"Polipropileno",mass:8.82},{name:"Polietileno",mass:9.28},{name:"Acetal",mass:13.38}],
 s4500fg:[{name:"Polipropileno — varilla nylon",mass:7.52},{name:"Polipropileno — varilla polipropileno",mass:7.52}],
 s4500ft:[{name:"Acetal",mass:14.96},{name:"Acetal HSEC",mass:15.04},{name:"AC/EC",mass:15.04},{name:"Polipropileno",mass:9.62},{name:"Polipropileno Easy Release Traceable",mass:11.03}],
 s4500ns:[{name:"Acetal",mass:15.09},{name:"Acetal HSEC",mass:15.14},{name:"AC/EC",mass:15.14},{name:"Polipropileno",mass:9.67}],
 s560ft:[{name:"Acetal — varilla acetal",mass:5.27},{name:"Acetal — varilla LMAR",mass:4.44},{name:"LMAR",mass:4.24},{name:"PK — varilla PK",mass:4.14},{name:"PK — varilla acetal",mass:4.29},{name:"Detectable MX",mass:6.05},{name:"FR TPES",mass:5.32}],
 s570ft:[{name:"Acetal",mass:5.96},{name:"Acetal HSEC",mass:6.10}],
 s800fg:[{name:"Polipropileno",mass:7.08},{name:"Polietileno",mass:7.96},{name:"Acetal",mass:10.99},{name:"Polipropileno detectable A22",mass:8.35},{name:"ChemBlox",mass:13.82}],
 s800ft:[{name:"Polipropileno",mass:8.66},{name:"Polietileno",mass:9.13},{name:"Acetal",mass:13.43},{name:"Nylon — varilla polietileno",mass:11.33},{name:"Nylon — varilla nylon",mass:11.43},{name:"Polipropileno detectable A22",mass:10.79}],
 s800mt:[{name:"Polipropileno",mass:7.86}],
 s800nt:[{name:"Polipropileno",mass:9.26},{name:"Polietileno",mass:9.80},{name:"Acetal",mass:14.40},{name:"Nylon",mass:12.26}],
 s800ohft:[{name:"Polipropileno",mass:7.96},{name:"Polietileno",mass:8.30},{name:"Acetal",mass:12.30},{name:"PK",mass:11.03},{name:"Acetal detectable por rayos X",mass:14.94}],
 s888ms:[{name:"Polipropileno Enduralox — varilla inox",mass:11.70}],
 s9000fg:[{name:"PVDF",mass:7.64},{name:"Polipropileno",mass:4.00},{name:"Acetal",mass:5.57}],
 s900fg:[{name:"Polipropileno",mass:3.70},{name:"Polipropileno Enduralox",mass:3.70},{name:"Polietileno",mass:3.96},{name:"Acetal",mass:5.62},{name:"Acetal HSEC",mass:5.62},{name:"Hi-Temp",mass:5.27},{name:"FR TPES",mass:5.81},{name:"Nylon HR",mass:5.40},{name:"Nylon HHR",mass:5.40},{name:"Polipropileno detectable A22",mass:4.35}],
 s900fir:[{name:"Polipropileno",mass:3.71},{name:"Acetal",mass:5.61}],
 s900ft:[{name:"Polipropileno",mass:4.69},{name:"Polietileno",mass:4.95},{name:"Acetal",mass:7.30},{name:"Acetal HSEC",mass:7.30},{name:"Nylon HR",mass:6.80},{name:"Nylon HHR",mass:6.80},{name:"Polipropileno detectable A22",mass:10.79}],
 s900mt:[{name:"Acetal",mass:6.79},{name:"Polipropileno",mass:4.55},{name:"Polietileno",mass:4.84}],
 s900nt:[{name:"Polipropileno",mass:4.78}],
 s900ofg:[{name:"Polipropileno",mass:3.71},{name:"Acetal",mass:5.37},{name:"Nylon HR",mass:4.98},{name:"Nylon HHR",mass:5.08}],
 s900og:[{name:"Polipropileno",mass:3.95},{name:"Polietileno",mass:4.09},{name:"Acetal",mass:6.14}],
 s900rr:[{name:"Polipropileno",mass:5.21},{name:"Polipropileno Enduralox",mass:5.21},{name:"Polietileno",mass:5.57},{name:"Acetal",mass:8.19},{name:"Acetal HSEC",mass:8.19},{name:"Nylon HHR",mass:7.80}],
 s900mfg:[{name:"Polipropileno 83 mm",mass:5.542169,widthM:0.083},{name:"Acetal 83 mm",mass:7.469880,widthM:0.083},{name:"Polipropileno 114 mm",mass:5.087719,widthM:0.114},{name:"Acetal 114 mm",mass:7.017544,widthM:0.114},{name:"Polipropileno 191 mm",mass:4.607330,widthM:0.191},{name:"Acetal 191 mm",mass:6.596859,widthM:0.191},{name:"Acetal 85 mm",mass:6.705882,widthM:0.085}],
 s1000mw:[{name:"Acetal 29 mm",mass:7.586207,widthM:0.029},{name:"Acetal 37 mm",mass:7.567568,widthM:0.037},{name:"Acetal 46 mm",mass:7.608696,widthM:0.046},{name:"Acetal 55 mm",mass:7.636364,widthM:0.055}],
};
const GEARS:Record<string,{url:string;items:Gear[]}>={
 s200fg:{url:'https://www.intralox.com/belt-finder/modular-plastic-belting/series-200/molded-sprockets',items:[{teeth:6,pitch:102,outer:99},{teeth:10,pitch:163,outer:163},{teeth:16,pitch:257,outer:262}]},
 s200oh:{url:'https://www.intralox.com/belt-finder/modular-plastic-belting/series-200/molded-sprockets',items:[{teeth:6,pitch:102,outer:99},{teeth:10,pitch:163,outer:163},{teeth:16,pitch:257,outer:262}]},
 s900fg:{url:'https://www.intralox.com/belt-finder/modular-plastic-belting/series-900/molded-sprocket',items:[{teeth:6,pitch:53,outer:56},{teeth:9,pitch:79,outer:81},{teeth:10,pitch:89,outer:91},{teeth:12,pitch:104,outer:109},{teeth:17,pitch:147,outer:150},{teeth:18,pitch:155,outer:160},{teeth:20,pitch:173,outer:178}]},
 s1000ft:{url:'https://www.intralox.com/belt-finder/modular-plastic-belting/series-1000/molded-sprockets',items:[{teeth:16,pitch:79,outer:81},{teeth:24,pitch:117,outer:121},{teeth:30,pitch:147,outer:150},{teeth:32,pitch:155,outer:164}]}
};
const GEARS_BY_SERIES:Record<number,{url:string;items:Gear[]}>= {
 200:{url:catalogUrl(200,'molded-sprockets'),items:[{teeth:6,pitch:102,outer:99},{teeth:10,pitch:163,outer:163},{teeth:16,pitch:257,outer:262}]},
 400:{url:catalogUrl(400,'molded-acetal-sprocket'),items:[{teeth:6,pitch:102,outer:99},{teeth:10,pitch:163,outer:163},{teeth:16,pitch:257,outer:262}]},
 800:{url:catalogUrl(800,'molded-sprocket'),items:[{teeth:8,pitch:132,outer:127},{teeth:10,pitch:165,outer:157},{teeth:12,pitch:196,outer:191},{teeth:16,pitch:262,outer:257}]},
 900:{url:catalogUrl(900,'molded-sprocket'),items:[{teeth:6,pitch:53,outer:56},{teeth:9,pitch:79,outer:81},{teeth:10,pitch:89,outer:91},{teeth:12,pitch:104,outer:109},{teeth:17,pitch:147,outer:150},{teeth:18,pitch:155,outer:160},{teeth:20,pitch:173,outer:178}]},
 1000:{url:catalogUrl(1000,'molded-sprockets'),items:[{teeth:16,pitch:79,outer:81},{teeth:24,pitch:117,outer:121},{teeth:30,pitch:147,outer:150},{teeth:32,pitch:155,outer:164}]},
 1100:{url:catalogUrl(1100,'ez-tracktm-molded-acetal-sprockets'),items:[{teeth:12,pitch:58,outer:58},{teeth:16,pitch:79,outer:79},{teeth:18,pitch:89,outer:89},{teeth:20,pitch:97,outer:97},{teeth:24,pitch:117,outer:119},{teeth:26,pitch:130,outer:130},{teeth:32,pitch:155,outer:157}]},
 1200:{url:catalogUrl(1200,'split-metal-sprockets'),items:[{teeth:12,pitch:142,outer:137},{teeth:14,pitch:165,outer:161},{teeth:22,pitch:259,outer:255}]},
 1500:{url:catalogUrl(1500,'molded-sprocket'),items:[{teeth:10,pitch:41,outer:46},{teeth:12,pitch:48,outer:53},{teeth:14,pitch:58,outer:61},{teeth:17,pitch:69,outer:73},{teeth:19,pitch:79,outer:82},{teeth:24,pitch:97,outer:101},{teeth:36,pitch:145,outer:150}]},
 1600:{url:catalogUrl(1600,'uhmw-polyethylene-sprockets'),items:[{teeth:16,pitch:135,outer:130}]},
 1700:{url:catalogUrl(1700,'ultra-abrasion-resistant-polyurethane-sprockets'),items:[{teeth:12,pitch:147,outer:149},{teeth:14,pitch:170,outer:173},{teeth:16,pitch:196,outer:197},{teeth:22,pitch:267,outer:269}]},
 2200:{url:catalogUrl(2200,'molded-polypropylene-sprockets'),items:[{teeth:8,pitch:99,outer:102},{teeth:13,pitch:160,outer:163},{teeth:16,pitch:196,outer:198}]},
 2400:{url:catalogUrl(2400,'glass-filled-nylon-sprockets'),items:[{teeth:12,pitch:99,outer:99},{teeth:16,pitch:130,outer:132},{teeth:20,pitch:163,outer:163}]},
 4500:{url:catalogUrl(4500,'enduralox-polypropylene-composite-split-sprockets'),items:[{teeth:10,pitch:165,outer:170},{teeth:12,pitch:198,outer:203},{teeth:16,pitch:262,outer:267}]},
 10000:{url:catalogUrl(10000,'nylon-sprockets'),items:[{teeth:10,pitch:251,outer:246},{teeth:12,pitch:300,outer:297},{teeth:14,pitch:348,outer:345},{teeth:16,pitch:399,outer:396}]}
};
type Field={key:keyof ConveyorInput;label:string;unit:string;step:string;help:string;advanced?:boolean};
const fields:Field[]=[
 {key:'length',label:'Largo entre centros',unit:'m',step:'.01',help:'Distancia entre ejes; no longitud total de banda.'},
 {key:'widthM',label:'Ancho útil de banda',unit:'m',step:'.001',help:'Ancho total de banda que contribuye a la masa.'},
 {key:'productLoadTotalKg',label:'Carga máxima simultánea',unit:'kg',step:'.1',help:'Suma de productos que pueden estar simultáneamente sobre el transportador; no kg/h.'},
 {key:'beltSurfaceMassKgPerM2',label:'Masa superficial de banda',unit:'kg/m²',step:'.01',help:'Dato de ficha técnica de la banda seleccionada; el valor inicial es ilustrativo.'},
 {key:'speedMMin',label:'Velocidad deseada',unit:'m/min',step:'.1',help:'Velocidad media lineal solicitada.'},
 {key:'inclineDeg',label:'Ángulo de inclinación',unit:'°',step:'.1',help:'Positivo = elevación; negativo = descenso. El frenado no se valida automáticamente.'},
 {key:'sprocketTeeth',label:'Dientes del sprocket motriz',unit:'dientes',step:'1',help:'Número real de dientes compatible con la banda, verificar catálogo.'},
 {key:'beltPitchMm',label:'Paso de banda',unit:'mm',step:'.01',help:'Distancia entre articulaciones, según ficha técnica.'},
 {key:'frictionCoefficient',label:'Fricción banda / guía superior',unit:'—',step:'.01',help:'Coeficiente de deslizamiento para material, estado y lubricación reales; sin una ficha el valor es supuesto.'},
 {key:'speedTolerancePercent',label:'Tolerancia de velocidad',unit:'%',step:'.1',help:'Diferencia máxima admisible respecto a la velocidad objetivo.'},
 {key:'serviceFactor',label:'Factor de diseño de carga',unit:'—',step:'.05',help:'Margen adoptado para torque y potencia continuos; no equivale al FS de catálogo.'},
 {key:'motorRpm',label:'RPM nominales del motor (60 Hz)',unit:'rpm',step:'1',help:'RPM de placa del motor a 60 Hz, no velocidad síncrona. El cálculo del variador estima velocidad proporcional entre 40 y 60 Hz; confirmar deslizamiento, par y enfriamiento.'},
 {key:'externalRatio',label:'Relación externa (entrada/salida)',unit:':1',step:'.01',help:'1 = directo. Para cadena, dientes conducidos / dientes motrices.'},
 {key:'reducerEfficiency',label:'Eficiencia motriz del reductor',unit:'0–1',step:'.01',help:'Eficiencia de transmisión en sentido motriz según fabricante.',advanced:true},
 {key:'mechanicalEfficiency',label:'Eficiencia externa',unit:'0–1',step:'.01',help:'Transmisión de salida y pérdidas no incluidas en la fuerza; evitar duplicar resistencias.',advanced:true},
 {key:'returnFriction',label:'Fricción del ramal de retorno',unit:'—',step:'.01',help:'Coeficiente equivalente de retorno sobre las guías. No representa automáticamente rodillos.',advanced:true},
 {key:'beltLengthOverrideM',label:'Longitud real de banda',unit:'m',step:'.001',help:'0 = se estima para dos sprockets iguales y pasos enteros; ingresar longitud real si se conoce.',advanced:true},
 {key:'accumulatedMassKg',label:'Masa de producto acumulada',unit:'kg',step:'.1',help:'Parte de la carga total que desliza sobre la banda; no añadirla de nuevo a la masa móvil.',advanced:true},
 {key:'productFriction',label:'Fricción producto / banda',unit:'—',step:'.01',help:'Solo se aplica a la masa acumulada indicada.',advanced:true},
 {key:'extraResistanceN',label:'Resistencias adicionales',unit:'N',step:'1',help:'Arrastre de accesorios, curva de retorno, raspadores o pérdidas medidas; no duplicar eficiencias.',advanced:true},
 {key:'accelerationTimeS',label:'Tiempo de aceleración',unit:'s',step:'.1',help:'Tiempo de reposo a velocidad de operación bajo aceleración lineal ideal.',advanced:true},
 {key:'rotatingEquivalentMassKg',label:'Masa equivalente giratoria',unit:'kg',step:'.1',help:'Inercias giratorias referidas a la velocidad lineal, J·(ω/v)²; 0 = no incluidas.',advanced:true},
 {key:'startFrictionFactor',label:'Factor de fricción inicial',unit:'—',step:'.05',help:'Multiplica únicamente la fricción de régimen para estimar arranque; confirmar según aplicación.',advanced:true},
 {key:'customRatio',label:'Relación de reductor manual',unit:':1',step:'.01',help:'0 = lista orientativa; valor positivo = analizar esa relación documentada.',advanced:true},
];

type ProjectState={projectName:string;tag:string;source:string;duty:string;x:ConveyorInput;saved:SavedCalculation[]};
const KEY='cdc-project-v2';
const blankInput:ConveyorInput={...DEFAULT_INPUT,length:0,widthM:0,productLoadTotalKg:0,speedMMin:0,beltPitchMm:0,beltSurfaceMassKgPerM2:0,sprocketTeeth:0};
const initial:ProjectState={projectName:'',tag:'',source:'',duty:'',x:blankInput,saved:[]};
const str=(v:unknown)=>typeof v==='string'?v:'';
const sameRatio=(a:number,b:number)=>Math.abs(a-b)<1e-7*Math.max(1,a,b);
function normalizeSaved(raw:any):SavedCalculation{
 if(!raw||typeof raw!=='object'||!raw.input)throw Error('Registro de cálculo inválido.');
 const x={...DEFAULT_INPUT,...raw.input} as ConveyorInput;
 if(validateInput(x).length)throw Error('Datos incompletos.');
 const r=calculateDrive(x);
 const ratio=typeof raw.selectedRatio==='number'?raw.selectedRatio:typeof raw.results?.selected?.ratio==='number'?raw.results.selected.ratio:null;
 const baseline=ratio===null?r.selected:(r.candidates.find(c=>sameRatio(c.ratio,ratio))??r.selected);
 const storedHp=raw.results?.selected?.motorHp;
 const hpMin=baseline?Math.max(baseline.requiredMotorHp,r.designPowerHp??0):0;
 const hp=typeof storedHp==='number'&&MOTOR_HP.includes(storedHp)&&storedHp+1e-8>=hpMin?storedHp:baseline?.motorHp??null;
 const selected=baseline&&hp!==null?(()=>{const torque=baseline.availableOutputTorqueNm===null||baseline.motorHp===null?null:baseline.availableOutputTorqueNm*hp/baseline.motorHp;const required=Math.max(r.designTorqueNm??0,baseline.startTorqueNm);return {...baseline,motorHp:hp,availableOutputTorqueNm:torque,designMarginPercent:torque===null||required<=0?null:100*(torque/required-1)};})():baseline;
 return {id:typeof raw.id==='string'&&raw.id?raw.id:crypto.randomUUID(),tag:str(raw.tag)||'Equipo sin TAG',input:x,results:{...r,selected},selectedRatio:selected?.ratio,
  createdAt:str(raw.createdAt)||new Date().toISOString(),version:MODEL_VERSION,source:str(raw.source),duty:str(raw.duty),commercial:raw.commercial??{source:'',motorKw:null,outputRpm:null,nominalTorqueNm:null,peakTorqueNm:null,manufacturerFactor:null,requiredManufacturerFactor:null,thermalOutputKw:null,radialRequiredN:null,radialAllowedN:null,axialRequiredN:null,axialAllowedN:null},verification:null};
}
function readState():{data:ProjectState;notice:string;blocked:boolean}{
 try {
  const raw=localStorage.getItem(KEY);
  if(raw){const doc=JSON.parse(raw);return {data:{...initial,projectName:str(doc.projectName),saved:Array.isArray(doc.saved)?doc.saved.map(normalizeSaved):[]},notice:'',blocked:false};}
  const old=localStorage.getItem('cdc-calculations-v1');
  if(old){const arr=JSON.parse(old);const saved=Array.isArray(arr)?arr.flatMap((x:any)=>{try{return [normalizeSaved(x)]}catch{return []}}):[];return {data:{...initial,saved},notice:saved.length+' cálculo(s) recuperados de la versión anterior.',blocked:false};}
  return {data:initial,notice:'',blocked:false};
 } catch{return {data:initial,notice:'No se pudo leer el expediente guardado. No se sobrescribirá hasta iniciar un proyecto nuevo o importar un respaldo.',blocked:true};}
}
function Help({text}:{text:string}){const [open,setOpen]=useState(false);return <span className="helpwrap"><button type="button" className="helpbtn" aria-label="Ayuda" aria-expanded={open} onClick={()=>setOpen(!open)}>?</button>{open&&<span className="helpnote" role="note">{text}</span>}</span>}
function readNumber(v:string){return v.trim()===''?0:Number(v);}
function InputField({f,value,onChange,locked=false,optional=false}:{f:Field;value:number;onChange:(x:number)=>void;locked?:boolean;optional?:boolean}){
 return <div className={'field '+(locked?'field-locked':'')}><div className="fieldlabel"><label htmlFor={f.key}>{f.label}</label><Help text={f.help}/></div>
 <div className="control"><input id={f.key} type="number" step={f.step} inputMode="decimal" value={value===0&&!locked?'':Number.isFinite(value)?value:''}
  placeholder={optional?'0 (horizontal)':'Captura un valor'} disabled={locked} onFocus={e=>e.target.select()} onChange={e=>onChange(readNumber(e.target.value))}/><em>{f.unit}</em></div>
 {locked&&<small className="lockednote">Autocompletado del catálogo · protegido</small>}</div>
}
const field=(key:keyof ConveyorInput)=>fields.find(f=>f.key===key)!;
function ResultCard({label,value,unit,note}:{label:string;value:number|null|undefined;unit:string;note?:string}){
 return <article className="metric"><span>{label}</span><b>{n(value)} <small>{unit}</small></b>{note&&<small className="metric-note">{note}</small>}</article>;
}
function CandidateChooser({r,chosen,onRatio,onPower,selectedPower}:{r:DriveResults;chosen:Candidate|null;onRatio:(v:number)=>void;onPower:(v:number)=>void;selectedPower:number|null}){
 // The smallest eligible commercial ratio is the minimum proposed reducer.
 // Higher ratios are allowed only when 60 Hz still reaches the target and
 // the required VFD frequency remains inside the documented 40–60 Hz band.
 const valid=r.candidates.filter(c=>c.eligible&&c.motorHp!==null&&c.vfdFeasible&&c.speedMMin+1e-7>=r.conveyorRpm*r.advanceM);
 const standard=valid.filter(c=>!c.theoretical);
 const selectable=(standard.length?standard:valid).sort((a,b)=>a.ratio-b.ratio);
 const minimumRatio=selectable.length?selectable[0].ratio:null;
 const ratios=selectable.filter(c=>minimumRatio!==null&&c.ratio+1e-7>=minimumRatio);
 const candidate=chosen&&ratios.some(c=>sameRatio(c.ratio,chosen.ratio))?chosen:ratios[0]??null;
 const minPower=candidate?Math.max(candidate.requiredMotorHp,r.designPowerHp??0):null;
 const powers=minPower===null?[]:MOTOR_HP.filter(h=>h+1e-8>=minPower);
 if(r.regime!=='motor')return <p className="muted">Requiere estudio especial del accionamiento. No se sugiere motorreductor sin verificar el régimen.</p>;
 if(!candidate||!powers.length)return <p className="empty-flow">No se encontraron combinaciones suficientes dentro de las relaciones, potencias y velocidades admitidas. No se ofrece una selección que incumpla el cálculo.</p>;
 return <>
 <div className="flow-grid two gear-separate">
  <label className="field"><span>Potencia del motor (HP)</span><select aria-label="Potencia del motor" className="textcontrol" value={selectedPower!==null&&powers.includes(selectedPower)?selectedPower:powers[0]} onChange={e=>onPower(Number(e.target.value))}>{powers.map(h=><option key={h} value={h}>{n(h,2)} HP</option>)}</select><small>Mínimo calculado para esta relación: {n(minPower,3)} HP, incluyendo torque de diseño y arranque.</small></label>
  <label className="field"><span>Relación del reductor</span><select aria-label="Relación del reductor" className="textcontrol" value={candidate.ratio} onChange={e=>onRatio(Number(e.target.value))}>{ratios.map(c=><option key={c.ratio} value={c.ratio}>{n(c.ratio,3)}:1{c.theoretical?' · relación teórica':''}</option>)}</select><small>Relaciones ≥ {n(minimumRatio,3)}:1 que aún permiten la velocidad objetivo sin exceder 60 Hz.</small></label>
 </div>
 <div className="comparison-grid">{ratios.map((c,i)=><button type="button" key={c.ratio} className={'comparison-choice '+(candidate&&sameRatio(candidate.ratio,c.ratio)?'is-selected':'')} onClick={()=>onRatio(c.ratio)}>
 <span className="choice-head"><span>{c.theoretical?'Relación teórica':'Alternativa '+(i+1)}</span><span>{candidate&&sameRatio(candidate.ratio,c.ratio)?'✓ Elegida':'Seleccionar'}</span></span>
 <strong>{n(c.ratio,2)}:1 <small>· mínimo {n(Math.max(c.requiredMotorHp,r.designPowerHp??0),2)} HP</small></strong>
 <span className="choice-data">60 Hz: <b>{n(c.speedMMin,2)} m/min</b> · objetivo: <b>{n(c.hzRequired,1)} Hz</b></span>
 </button>)}</div>
 <p className="muted">La potencia y la relación se eligen por separado y se registran juntas en el reporte. Solo aparecen potencias con capacidad estimada suficiente y relaciones compatibles con el objetivo. No son referencias comerciales confirmadas.</p>
 </>;
}
export default function App(){
 const [boot]=useState(readState);
 const [s,setS]=useState<ProjectState>(boot.data);
 const [notice,setNotice]=useState(boot.notice);
 const [storageBlocked,setStorageBlocked]=useState(boot.blocked);
 const [manufacturer,setManufacturer]=useState('');
 const [series,setSeries]=useState('');
 const [selectionRatio,setSelectionRatio]=useState<number|null>(null);
 const [selectionPower,setSelectionPower]=useState<number|null>(null);
 const [simHz,setSimHz]=useState<number>(60);
 const [editId,setEditId]=useState<string|null>(null);
 const [showErrors,setShowErrors]=useState(false);
 const [status,setStatus]=useState('');
 const fileRef=useRef<HTMLInputElement>(null);
 const patch=(p:Partial<ProjectState>)=>setS(prev=>({...prev,...p}));
 const change=(key:keyof ConveyorInput,value:number)=>setS(prev=>({...prev,x:{...prev.x,[key]:value}}));
 const x=s.x;
 const selectedBelt=BELTS.find(b=>s.source.startsWith('Intralox '+b.name+' —'));
 const materialName=s.source.match(/ · Material: ([^·]+) · Varilla:/)?.[1]?.trim()||'';
 const beltMats=selectedBelt?((automaticMass as Record<string,Mat[]>)[selectedBelt.id]?.length?(automaticMass as Record<string,Mat[]>)[selectedBelt.id]:MATERIALS[selectedBelt.id]||[]):[];
 const material=beltMats.find(m=>m.name===materialName);
 const teethLocked=Number(s.source.match(/ · Sprocket catalogado: (\d+)/)?.[1]||0);
 const selectedSeries=selectedBelt?Number(selectedBelt.id.match(/\d+/)?.[0]):Number(series);
 const gears=selectedBelt?(GEARS[selectedBelt.id]||GEARS_BY_SERIES[selectedSeries]):undefined;
 const availableSeries=[...new Set(BELTS.map(b=>Number(b.id.match(/\d+/)?.[0])))].sort((a,b)=>a-b);
 const isCatalog=manufacturer==='intralox'||!!selectedBelt;
 const errors=useMemo(()=>validateInput(x),[x]);
 const r=useMemo(()=>{if(errors.length)return null;try{return calculateDrive(x)}catch{return null;}},[x,errors]);
 const baseChosen=r?(selectionRatio===null?r.selected:r.candidates.find(c=>sameRatio(c.ratio,selectionRatio))??r.selected):null;
 const hpMin=baseChosen?Math.max(baseChosen.requiredMotorHp,r?.designPowerHp??0):null;
 const hpOptions=hpMin===null?[]:MOTOR_HP.filter(h=>h+1e-8>=hpMin);
 const powerChosen=selectionPower!==null&&hpOptions.includes(selectionPower)?selectionPower:hpOptions[0]??null;
 const chosen=baseChosen&&powerChosen!==null?(()=>{const available=baseChosen.availableOutputTorqueNm===null||baseChosen.motorHp===null?null:baseChosen.availableOutputTorqueNm*powerChosen/baseChosen.motorHp;const requiredTorque=Math.max(r?.designTorqueNm??0,baseChosen.startTorqueNm);return {...baseChosen,motorHp:powerChosen,availableOutputTorqueNm:available,designMarginPercent:available===null||requiredTorque<=0?null:100*(available/requiredTorque-1)};})():null;
 const records=s.saved;
 const allSaved=records.length;
 useEffect(()=>{if(storageBlocked)return;try{localStorage.setItem(KEY,JSON.stringify(s));}catch{setStatus('No se pudo guardar el expediente en este navegador. Exporta un respaldo JSON.');}},[s,storageBlocked]);
 const clearProject=()=>{if(!window.confirm('¿Iniciar un proyecto nuevo? Se borrarán TODOS los datos ingresados y los equipos guardados en este navegador. Exporta tu respaldo antes de continuar. Esta acción no se puede deshacer.'))return;
  localStorage.removeItem(KEY);localStorage.removeItem('cdc-calculations-v1');localStorage.removeItem('cdc-project-v1');localStorage.removeItem('cdc-modular-belt-v1');
  setStorageBlocked(false);setS({...initial,x:{...blankInput},saved:[]});setManufacturer('');setSeries('');setSelectionRatio(null);setSelectionPower(null);setSimHz(60);setEditId(null);setShowErrors(false);setStatus('Proyecto nuevo: entradas vacías y expediente limpio.');setNotice('');};
 const selectBelt=(id:string)=>{const b=BELTS.find(v=>v.id===id);setSelectionRatio(null);setSelectionPower(null);
  setS(prev=>({...prev,source:b?'Intralox '+b.name+' — '+b.url:'',x:{...prev.x,beltPitchMm:b?.pitch||0,beltSurfaceMassKgPerM2:0,sprocketTeeth:0}}));};
 const selectMaterial=(value:string)=>{const m=beltMats.find(v=>v.name===value);
  setS(prev=>({...prev,source:prev.source.replace(/ · Material: [^·]+ · Varilla: [^·]+/,'').replace(/ · Material manual: [^·]+/,'')+(m?' · Material: '+m.name+' · Varilla: configuración documentada':''),x:{...prev.x,beltSurfaceMassKgPerM2:m?.mass??0,...(m?.widthM?{widthM:m.widthM}:{})}}));};
 const selectSprocket=(teeth:number)=>setS(prev=>({...prev,x:{...prev.x,sprocketTeeth:teeth},source:prev.source.replace(/ · Sprocket catalogado: \d+/,'')+(teeth?' · Sprocket catalogado: '+teeth:'')}));
 function save(){
  setShowErrors(true);if(!r||!chosen){setStatus('Completa las entradas y elige una propuesta de motorreductor.');return;}
  const tag=s.tag.trim()||'EQ-'+String(records.length+1).padStart(2,'0');
  if(records.some(v=>v.tag.toLowerCase()===tag.toLowerCase()&&v.id!==editId)){setStatus('Ya existe un equipo con ese TAG. Cambia el identificador o edita el existente.');return;}
  const selectedResults={...r,selected:chosen};
  const item:SavedCalculation={id:editId||crypto.randomUUID(),tag,input:{...x},results:selectedResults,selectedRatio:chosen.ratio,createdAt:new Date().toISOString(),version:MODEL_VERSION,source:s.source,duty:s.duty,
   commercial:{source:'',motorKw:null,outputRpm:null,nominalTorqueNm:null,peakTorqueNm:null,manufacturerFactor:null,requiredManufacturerFactor:null,thermalOutputKw:null,radialRequiredN:null,radialAllowedN:null,axialRequiredN:null,axialAllowedN:null},verification:null};
  setS(prev=>({...prev,tag:'',saved:editId?prev.saved.map(v=>v.id===editId?item:v):[...prev.saved,item]}));setEditId(null);
  setStatus('Equipo '+tag+' guardado con la propuesta '+n(chosen.motorHp)+' HP · '+n(chosen.ratio)+':1.');
 }
 function load(item:SavedCalculation,duplicate=false){
  const belt=BELTS.find(b=>item.source.startsWith('Intralox '+b.name+' —'));
  setManufacturer(belt?'intralox':'manual');setSeries(belt?String(Number(belt.id.match(/\d+/)?.[0])):'');setS(prev=>({...prev,x:{...item.input},source:item.source,duty:item.duty,tag:duplicate?item.tag+'-COPIA':item.tag}));
  setSelectionRatio(item.selectedRatio??item.results.selected?.ratio??null);setSelectionPower(item.results.selected?.motorHp??null);setEditId(duplicate?null:item.id);setShowErrors(false);setStatus(duplicate?'Copia cargada como equipo nuevo.':'Editando '+item.tag+'.');
 }
 function exp(which:'pdf'|'csv'|'xlsx'|'json'){
  try{const p={projectName:s.projectName};if(which==='pdf')exportPdf(p,records);else if(which==='csv')exportCsv(p,records);else if(which==='json')exportProject(p,records);else void exportExcel(p,records).catch(e=>setStatus(String(e)));setStatus('Exportación iniciada. El expediente no se modifica.');}catch(e){setStatus(e instanceof Error?e.message:'No se pudo exportar.');}
 }
 async function importJson(file:File){try{if(file.size>5_000_000)throw Error('El archivo es demasiado grande.');const doc=JSON.parse(await file.text());if(doc.format!=='conveyor-drive-project'||!Array.isArray(doc.items))throw Error('Formato de expediente no válido.');const items=doc.items.map(normalizeSaved);
  if(records.length&&!confirm('Importar reemplazará los equipos guardados. ¿Continuar?'))return;
  setStorageBlocked(false);patch({projectName:str(doc.project?.projectName),saved:items,tag:'',source:'',x:{...blankInput}});setEditId(null);setStatus(items.length+' equipos importados.');}catch(e){setStatus(e instanceof Error?e.message:'No se pudo importar.');}}
 const mainInputs:(keyof ConveyorInput)[]=['length','widthM','productLoadTotalKg','speedMMin','inclineDeg'];
 return <main className="app new-flow"><div className="flow-shell">
 <header className="flow-header"><div className="brand"><span className="brandmark"><Calculator size={21}/></span><div><span className="overline">CÁLCULO Y SELECCIÓN DE ACCIONAMIENTOS</span><h1>Conveyor Drive <small>v{MODEL_VERSION}</small></h1></div></div>
  <button className="danger-outline" onClick={clearProject}><RotateCcw size={16}/> Nuevo proyecto / Restablecer todo</button></header>
 {notice&&<div className="statusbox partial"><Info size={16}/><span>{notice}</span></div>}
 <div className="flow-intro"><div><span className="kicker">TRANSPORTADORES DE BANDA MODULAR</span><h2>Calcula, compara y prepara tu pedimento</h2><p>Selecciona la banda y los datos básicos. El cálculo genera propuestas para que elijas una combinación y la guardes por equipo.</p></div><Gauge size={31}/></div>
 <section className="flow-panel" id="proyecto"><div className="flow-title"><span className="flow-step">01</span><div><h3>Información del proyecto</h3><p>Identifica cada transportador antes de guardarlo en el expediente.</p></div></div>
  <div className="flow-grid two"><label className="field"><span>Nombre del proyecto</span><input className="textcontrol" value={s.projectName} onChange={e=>patch({projectName:e.target.value})} placeholder="Ej. Línea de envasado"/></label>
  <label className="field"><span>ID / TAG del equipo</span><input className="textcontrol" value={s.tag} onChange={e=>patch({tag:e.target.value})} placeholder="Ej. TR-01"/></label></div></section>
 <section className="flow-panel" id="entradas"><div className="flow-title"><span className="flow-step">02</span><div><h3>Banda y datos de entrada</h3><p>Solo lo necesario para calcular motor, reductor y velocidad.</p></div></div>
  <div className="flow-grid three"><label className="field"><span>Fabricante</span><select aria-label="Fabricante" className="textcontrol" value={isCatalog?'intralox':manufacturer} onChange={e=>{setManufacturer(e.target.value);setSeries('');selectBelt('');}}><option value="">Seleccionar fabricante</option><option value="intralox">Intralox</option><option value="manual">Otro fabricante / manual</option></select></label>
  {isCatalog&&<label className="field"><span>Serie</span><select aria-label="Serie" className="textcontrol" value={selectedBelt?String(selectedSeries):series} onChange={e=>{setSeries(e.target.value);selectBelt('');}}><option value="">Seleccionar serie</option>{availableSeries.map(v=><option value={String(v)} key={v}>Serie {v}</option>)}</select></label>}
  {isCatalog&&<label className="field"><span>Modelo / estilo</span><select aria-label="Modelo" className="textcontrol" value={selectedBelt?.id||''} onChange={e=>selectBelt(e.target.value)}><option value="">Seleccionar modelo</option>{BELTS.filter(b=>Number(b.id.match(/\d+/)?.[0])===selectedSeries).map(b=><option key={b.id} value={b.id}>{b.name.split(' · ')[1]||b.name}</option>)}</select></label>}</div>
  {selectedBelt&&<div className="flow-source"><CheckCircle2 size={15}/> Banda {selectedBelt.name}, paso de {n(selectedBelt.pitch,2)} mm <a href={selectedBelt.url} target="_blank" rel="noreferrer">Ver ficha Intralox</a></div>}
  {selectedBelt&&<div className="flow-grid two"><label className="field"><span>Material y configuración de varilla</span><select aria-label="Material" className="textcontrol" value={material?.name||''} onChange={e=>selectMaterial(e.target.value)}><option value="">Seleccionar material / peso manual</option>{beltMats.map((m,i)=><option key={i} value={m.name}>{m.name}{m.widthM?' · '+n(m.widthM*1000,0)+' mm':''}</option>)}</select><small>{material?'Peso documentado '+n(material.mass,3)+' kg/m² · bloqueado':'Si esta variante no tiene masa publicada, captura la que indica su ficha. Nunca se utiliza el peso de otra banda.'}</small></label>
  {gears&&<label className="field"><span>Sprocket motriz</span><select aria-label="Sprocket" className="textcontrol" value={teethLocked||''} onChange={e=>selectSprocket(Number(e.target.value))}><option value="">Seleccionar dientes</option>{gears.items.map(g=><option key={g.teeth} value={g.teeth}>{g.teeth} dientes · Ø primitivo {n(g.pitch,1)} mm</option>)}</select><small>El número de dientes se protege al seleccionarlo. <a href={gears.url} target="_blank" rel="noreferrer">Ficha de sprockets</a></small></label>}</div>}
  <div className="flow-grid three flow-inputs">{mainInputs.map(key=><InputField key={key} f={field(key)} value={x[key]} onChange={v=>change(key,v)} locked={key==='widthM'&&!!material?.widthM} optional={key==='inclineDeg'}/>)}</div>
  {(!selectedBelt||!material||!teethLocked)&&<div className="manual-block"><div className="manual-heading"><Info size={17}/><span>Datos adicionales indispensables para completar el cálculo</span></div>
  <div className="flow-grid three">
   {(!selectedBelt||!material)&&<InputField f={field('beltSurfaceMassKgPerM2')} value={x.beltSurfaceMassKgPerM2} onChange={v=>change('beltSurfaceMassKgPerM2',v)}/>}
   {!selectedBelt&&<InputField f={field('beltPitchMm')} value={x.beltPitchMm} onChange={v=>change('beltPitchMm',v)}/>}
   {(!selectedBelt||!gears||!teethLocked)&&<InputField f={field('sprocketTeeth')} value={x.sprocketTeeth} onChange={v=>change('sprocketTeeth',v)}/>}
  </div>
  {(manufacturer==='manual'||(!material&&selectedBelt))&&<label className="field manual-ref"><span>Material, varilla o referencia de ficha manual</span><input className="textcontrol" placeholder="Ej. PP / varilla PE · referencia" value={s.source.match(/ · Material manual: (.+)$/)?.[1]||''} onChange={e=>patch({source:s.source.replace(/ · Material manual: .+$/,'')+(e.target.value?' · Material manual: '+e.target.value:'')})}/></label>}
  </div>}
  <div className="input-assumptions"><Info size={16}/><span>Supuestos internos de fricción, eficiencia y arranque quedan documentados en el desglose técnico. Velocidad nominal base del motor: {n(x.motorRpm,0)} rpm a 60 Hz.</span></div>
  <div className="flow-actions"><button className="primary" onClick={()=>{setShowErrors(true);setStatus(r?'Resultados recalculados. Selecciona una opción para guardarla.':'Completa los datos indispensables para continuar.');}}><Calculator size={17}/> Calcular y revisar</button></div>
  {showErrors&&errors.length>0&&<div className="form-errors"><b>Faltan datos o hay valores fuera de rango:</b><p>{errors.filter(e=>!/Fricción|Eficiencia|Factor|Longitud real|Tiempo de aceleración/.test(e)).join(' · ')||errors[0]}</p></div>}
 </section>
 <section className="flow-panel" id="resultados"><div className="flow-title"><span className="flow-step">03</span><div><h3>Resultados principales</h3><p>Resumen rápido del dimensionamiento.</p></div></div>
 {r?<><div className="flow-metrics">
  <ResultCard label="Potencia requerida" value={r.motorPowerKw} unit="kW"/>
  <ResultCard label="Torque de diseño" value={r.designTorqueNm} unit="N·m"/>
  <ResultCard label="RPM requeridas a la salida" value={r.requiredGearboxOutputRpm} unit="rpm"/>
  <ResultCard label="Relación teórica" value={r.theoreticalGearRatio} unit=":1"/>
  <ResultCard label="Torque de arranque preliminar" value={r.startTorqueNm} unit="N·m"/>
  <ResultCard label="Velocidad solicitada" value={x.speedMMin} unit="m/min"/></div>
 {r.regime!=='motor'&&<div className="statusbox bad"><AlertTriangle size={18}/> Régimen de frenado o sin demanda motriz: se requiere evaluación adicional.</div>}</>:<p className="empty-flow">Completa los datos para visualizar los resultados sin valores de ejemplo que puedan confundirse con los de tu equipo.</p>}
 </section>
 <section className="flow-panel" id="motorreductor"><div className="flow-title"><span className="flow-step">04</span><div><h3>Propuesta de motorreductor</h3><p>Compara alternativas cercanas y selecciona la que quieres incluir en tu pedimento.</p></div></div>
 {r&&chosen?<><div className="proposed-summary"><div><span>Potencia propuesta</span><strong>{n(chosen.motorHp)} HP</strong></div><div><span>Relación del reductor</span><strong>{n(chosen.ratio)}:1</strong></div><div><span>Salida a 60 Hz</span><strong>{n(chosen.outputRpm,2)} rpm</strong></div><div><span>Torque disponible estimado</span><strong>{n(chosen.availableOutputTorqueNm,2)} N·m</strong></div></div>
 <p className="muted">Elige una relación y potencia orientativas. {chosen.theoretical?'La relación seleccionada es calculada, no un modelo de catálogo.':'El número de parte, la disponibilidad y la capacidad del reductor deben confirmarse con el proveedor.'}</p></>:<p className="empty-flow">La propuesta aparecerá al completar un cálculo válido.</p>}
 {r&&<CandidateChooser r={r} chosen={chosen} selectedPower={powerChosen} onRatio={value=>{setSelectionRatio(value);setSelectionPower(null);}} onPower={setSelectionPower}/>}
 </section>
 <section className="flow-panel" id="variador"><details className="flow-details"><summary><div className="flow-title"><span className="flow-step">05</span><div><h3>Propuesta con variador de frecuencia</h3><p>Velocidad nominal a 60 Hz, frecuencia para el objetivo y simulación.</p></div></div><ChevronDown size={20}/></summary>
 {chosen?<div className="details-body"><div className="flow-metrics">
 <ResultCard label="Velocidad a 60 Hz" value={chosen.speedMMin} unit="m/min"/>
 <ResultCard label="Frecuencia para objetivo" value={chosen.hzRequired} unit="Hz"/>
 <ResultCard label="Objetivo de banda" value={x.speedMMin} unit="m/min"/></div>
 <div className="vfd-playground"><label className="field"><span>Simular frecuencia del variador (Hz)</span><input className="textcontrol" type="number" min="1" max="120" step=".5" value={simHz} onChange={e=>setSimHz(Number(e.target.value))}/></label><div><span>Velocidad estimada de banda</span><strong>{n(chosen.speedMMin*simHz/60,2)} m/min</strong><small>{simHz<40||simHz>60?'Fuera del intervalo de referencia 40–60 Hz. Requiere comprobación específica.':'Estimación proporcional. Confirmar deslizamiento y límites del conjunto.'}</small></div></div>
 </div>:<div className="details-body"><p>Primero calcula y selecciona un motorreductor.</p></div>}
 </details></section>
 <section className="flow-panel" id="tecnico"><details className="flow-details"><summary><div className="flow-title"><span className="flow-step">06</span><div><h3>Desglose técnico y supuestos</h3><p>Fuerzas, geometría, fórmulas y valores internos para revisión de ingeniería.</p></div></div><ChevronDown size={20}/></summary>
 <div className="details-body">{r?<><div className="detail-values">{resultRows({...r,selected:chosen}).map(([label,value,unit])=><div key={label}><span>{label}</span><b>{n(value)} {unit}</b></div>)}</div>
 <p className="muted">Fricción superior μ={n(x.frictionCoefficient)} · retorno μ={n(x.returnFriction)} · eficiencia reductor {n(x.reducerEfficiency*100,0)} % · transmisión {n(x.mechanicalEfficiency*100,0)} % · factor de diseño {n(x.serviceFactor)}. Inercias rotativas no medidas: se asumen cero, por lo que el arranque es preliminar.</p></>:<p>Requiere completar entradas.</p>}</div></details></section>
 <section className="flow-panel" id="expediente"><div className="flow-title"><span className="flow-step">07</span><div><h3>Expediente de equipos</h3><p>Guarda varias unidades, edítalas y genera un reporte con su propuesta elegida.</p></div></div>
 <div className="flow-actions"><button className="primary" disabled={!r||!chosen} onClick={save}><Save size={16}/>{editId?'Actualizar equipo':'Agregar equipo al expediente'}</button>{editId&&<button className="secondaryaction" onClick={()=>{setEditId(null);patch({tag:''});}}>Cancelar edición</button>}</div>
 {!allSaved?<p className="empty-flow">Aún no hay equipos guardados.</p>:<div className="dossier-list">{records.map(item=><article key={item.id} className="dossier-row"><div className="dossier-text"><b>{item.tag}</b><span>{n(item.results.selected?.motorHp)} HP · {n(item.results.selected?.ratio)}:1 · {n(item.input.speedMMin)} m/min</span><small>{item.source.split(' — ')[0]||'Banda manual'} · {new Date(item.createdAt).toLocaleDateString('es-MX')}</small></div>
 <div className="dossier-actions"><button title="Editar equipo" aria-label={'Editar '+item.tag} onClick={()=>load(item)}><Edit3 size={17}/></button><button title="Duplicar equipo" aria-label={'Duplicar '+item.tag} onClick={()=>load(item,true)}><Copy size={17}/></button><button title="Eliminar equipo" aria-label={'Eliminar '+item.tag} onClick={()=>{if(window.confirm('¿Eliminar el equipo '+item.tag+' del expediente?'))patch({saved:records.filter(i=>i.id!==item.id)});}}><Trash2 size={17}/></button></div></article>)}</div>}
 <div className="export-strip"><button disabled={!allSaved} onClick={()=>exp('pdf')}><Download size={16}/> PDF profesional</button><button disabled={!allSaved} onClick={()=>exp('xlsx')}>Excel</button><button disabled={!allSaved} onClick={()=>exp('csv')}>CSV</button><button disabled={!allSaved} onClick={()=>exp('json')}>Respaldo JSON</button><button onClick={()=>fileRef.current?.click()}><Upload size={15}/> Importar respaldo</button><input hidden ref={fileRef} type="file" accept="application/json,.json" onChange={e=>{const file=e.target.files?.[0];if(file)void importJson(file);e.target.value='';}}/></div>
 </section>
 <section className="flow-panel" id="referencias"><div className="flow-title"><span className="flow-step">08</span><div><h3>Información y referencias</h3><p>Fuentes, fórmulas, versión y alcance del cálculo.</p></div></div>
 <p className="muted">Catálogo Intralox conservado. Las fichas de material y sprockets dependen de la configuración; lo no documentado se captura manualmente. La propuesta es un predimensionamiento y no certifica capacidad mecánica, térmica, seguridad, frenado ni compatibilidad del VFD.</p>
 <div className="reference-links"><a href={import.meta.env.BASE_URL+'docs/formulas.md'} target="_blank" rel="noreferrer">Memoria de cálculo</a><a href={import.meta.env.BASE_URL+'docs/references.md'} target="_blank" rel="noreferrer">Bibliografía y datos comerciales</a></div></section>
 {status&&<div className="flow-status" role="status">{status}<button onClick={()=>setStatus('')}>Cerrar</button></div>}
 <footer>CONVEYOR DRIVE · Modelo {MODEL_VERSION} · Los datos del expediente se guardan localmente en este navegador.</footer>
 </div></main>;
}

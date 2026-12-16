import {useEffect,useMemo,useState,useRef} from 'react';
import {Calculator,Download,RotateCcw,Info,Gauge,Zap,Settings2,Save,Trash2,FileText,Copy,Edit3,Upload,CheckCircle2,AlertTriangle} from 'lucide-react';
import {calculateDrive,validateInput,verifyCommercial,MODEL_VERSION} from './calculations/drive';
import {exportPdf,exportCsv,exportProject,exportExcel,resultRows,n,type SavedCalculation} from './export/exportPdf';
import {DEFAULT_INPUT,EMPTY_COMMERCIAL,type ConveyorInput,type CommercialInput,type DriveResults} from './types';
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
const commercialFields:{key:Exclude<keyof CommercialInput,'source'>;label:string;unit:string;help:string}[]=[
 {key:'motorKw',label:'Potencia nominal del motor',unit:'kW',help:'Potencia mecánica nominal al régimen real.'},
 {key:'outputRpm',label:'RPM reales de salida',unit:'rpm',help:'Del catálogo o configuración real con variador.'},
 {key:'nominalTorqueNm',label:'Torque continuo admisible del reductor',unit:'N·m',help:'Capacidad mecánica nominal declarada.'},
 {key:'peakTorqueNm',label:'Torque pico admisible del conjunto',unit:'N·m',help:'Menor capacidad de motor, reductor y transmisión referida a salida para el arranque.'},
 {key:'requiredManufacturerFactor',label:'FS requerido según fabricante',unit:'—',help:'Método del fabricante según horas, arranques y carga.'},
 {key:'manufacturerFactor',label:'FS declarado del equipo',unit:'—',help:'Usar definición compatible con el FS requerido.'},
 {key:'thermalOutputKw',label:'Capacidad térmica a la salida',unit:'kW',help:'Potencia admisible a temperatura, posición y ciclo reales.'},
 {key:'radialRequiredN',label:'Carga radial requerida',unit:'N',help:'Fuerza radial real sobre el eje a su punto de aplicación.'},
 {key:'radialAllowedN',label:'Carga radial admisible',unit:'N',help:'Capacidad del catálogo en la posición de carga.'},
 {key:'axialRequiredN',label:'Carga axial requerida',unit:'N',help:'0 únicamente si se verificó ausencia de carga axial.'},
 {key:'axialAllowedN',label:'Carga axial admisible',unit:'N',help:'Capacidad del catálogo considerando cargas combinadas.'},
];
type State={x:ConveyorInput;projectName:string;tag:string;source:string;duty:string;commercial:CommercialInput;verify:boolean;saved:SavedCalculation[];advanced:boolean};
const EMPTY_BELT_INPUT={...DEFAULT_INPUT,beltSurfaceMassKgPerM2:0,beltPitchMm:0,sprocketTeeth:0};
const initial:State={x:EMPTY_BELT_INPUT,projectName:'',tag:'',source:'',duty:'',commercial:EMPTY_COMMERCIAL,verify:false,saved:[],advanced:false};
const KEY='cdc-project-v2';
const str=(v:unknown)=>typeof v==='string'?v:'';
function normalizeInput(value:unknown):ConveyorInput{
 if(!value||typeof value!=='object')throw new Error('Entradas no válidas.');
 const source=value as Partial<ConveyorInput>,x={...DEFAULT_INPUT};
 for(const k of Object.keys(x) as (keyof ConveyorInput)[])if(k in source){if(typeof source[k]!=='number'||!Number.isFinite(source[k]))throw new Error('Entrada no numérica: '+k);x[k]=source[k]!;}
 if(!('returnFriction' in source))x.returnFriction=x.frictionCoefficient;
 const errors=validateInput(x);if(errors.length)throw new Error(errors.join(' '));return x;
}
function normalizeCommercial(raw:unknown):CommercialInput{
 const c={...EMPTY_COMMERCIAL};if(!raw||typeof raw!=='object')return c;
 const src=raw as Partial<CommercialInput>;c.source=str(src.source);
 for(const {key} of commercialFields){const v=src[key];if(typeof v==='number'&&Number.isFinite(v)&&v>=0)c[key]=v;}
 return c;
}
function normalizeItem(raw:any):SavedCalculation{
 if(!raw||typeof raw!=='object')throw new Error('Cálculo inválido.');
 const input=normalizeInput(raw.input);const results=calculateDrive(input);const commercial=normalizeCommercial(raw.commercial);
 return {id:crypto.randomUUID(),tag:str(raw.tag)||'TAG sin identificar',input,results,createdAt:str(raw.createdAt)||new Date().toISOString(),version:MODEL_VERSION,source:str(raw.source),duty:str(raw.duty),commercial,verification:raw.verification?verifyCommercial(input,results,commercial):null};
}
function readState():{data:State;notice:string;blocked?:boolean}{
 try{const v2=localStorage.getItem(KEY);if(v2){const d=JSON.parse(v2);return {data:{...initial,x:normalizeInput(d.x),projectName:str(d.projectName),tag:str(d.tag),source:str(d.source),duty:str(d.duty),commercial:normalizeCommercial(d.commercial),verify:!!d.verify,advanced:!!d.advanced,saved:Array.isArray(d.saved)?d.saved.map(normalizeItem):[]},notice:''};}
 const old=localStorage.getItem('cdc-calculations-v1'),project=JSON.parse(localStorage.getItem('cdc-project-v1')||'{}'),raw=localStorage.getItem('cdc-modular-belt-v1');
 const saved=old?JSON.parse(old):[];const migrated:SavedCalculation[]=[];let skipped=0;if(Array.isArray(saved))for(const item of saved){try{migrated.push(normalizeItem(item));}catch{skipped++;}}
 let x:ConveyorInput=EMPTY_BELT_INPUT;if(raw)try{x=normalizeInput(JSON.parse(raw));}catch{skipped++;}
 return {data:{...initial,x,projectName:str(project?.projectName),tag:str(project?.calculationTag),saved:migrated},notice:old||raw?'Datos anteriores conservados en el navegador; '+migrated.length+' cálculo(s) migrados y recalculados con v2. '+(skipped?skipped+' registro(s) inválidos no migrados. ':'')+'Revisar los resultados antes de utilizarlos.':''};
 }catch{return {data:initial,blocked:true,notice:'No fue posible recuperar el expediente anterior. No se sobrescribirá el almacenamiento local. Puedes exportar este expediente o importar un respaldo para iniciar uno nuevo.'};}
}
const statusText=(v:string)=>v==='pass'?'CUMPLE · CRITERIO':v==='fail'?'NO CUMPLE':'NO EVALUABLE';
function Help({text}:{text:string}){const [open,setOpen]=useState(false);return <span className="helpwrap"><button type="button" className="helpbtn" aria-label="Ver ayuda" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>?</button>{open&&<span role="note" className="helpnote">{text}</span>}</span>}
function FieldControl({f,value,onChange,disabled=false}:{f:Field;value:number;onChange:(v:number)=>void;disabled?:boolean}){
 return <div className={'field '+(disabled?'field-locked':'')}><div className="fieldlabel"><label htmlFor={f.key}>{f.label}</label><Help text={f.help}/></div><div className="control"><input id={f.key} type="number" step={f.step} value={Number.isFinite(value)?value:''} disabled={disabled} onFocus={e=>e.target.select()} onChange={e=>onChange(e.target.value===''?NaN:e.target.valueAsNumber)}/><em>{f.unit}</em></div>{disabled&&<small className="lockednote">Dato tomado del catálogo seleccionado</small>}</div>
}
function Summary({r,x}:{r:DriveResults;x:ConveyorInput}){
 const selected=r.selected,nearest=r.nearest;
 return <>
 <div className={'statusbox '+(selected?'partial':'bad')}><AlertTriangle size={19}/><div><b>{r.regime==='braking'?'FRENADO / RETENCIÓN POR EVALUAR':r.regime==='neutral'?'SIN RESISTENCIA MOTRIZ':selected?.theoretical?'RELACIÓN TEÓRICA · VALIDAR MODELO COMERCIAL':selected?'PROPUESTA CON VARIADOR · PENDIENTE VALIDACIÓN':'SIN OPCIÓN COMERCIAL EN EL RANGO ANALIZADO'}</b><p>{r.regime==='braking'?'La carga puede impulsar el sistema: se requiere estudiar frenado y retención.':r.regime==='neutral'?'Revisar las resistencias introducidas.':selected?.theoretical?'La lista de relaciones no incluye una opción que entregue la velocidad requerida entre 40 y 60 Hz. Se calculó una relación teórica para buscar una alternativa comercial equivalente.':selected?'La relación propuesta ofrece velocidad suficiente a 60 Hz; un variador permite aproximar la velocidad requerida. La capacidad real debe verificarse.':'No existe una propuesta verificada dentro de las relaciones y potencias estudiadas; ampliar el catálogo comercial.'}</p></div></div>
 <div className="powerbox"><div className="powerlabel"><Zap size={16}/> Potencia motriz estimada a velocidad objetivo</div><div className="powervalue">{n(r.motorPowerKw)} <small>kW</small></div><div className="powerhp">Diseño continuo: {n(r.designPowerHp)} HP · pendiente verificación comercial</div></div>
 <div className="resultgrid">{[['Torque continuo de diseño',r.designTorqueNm,'N·m'],['Torque preliminar de arranque',selected?.startTorqueNm??r.startTorqueNm,'N·m'],['Relación teórica para 60 Hz',r.theoreticalGearRatio,':1'],['RPM de salida requeridas',r.requiredGearboxOutputRpm,'rpm']].map(([label,value,unit])=><article key={String(label)}><span>{label}</span><b>{n(value as number|null)} <small>{unit}</small></b></article>)}</div>
 {selected&&<section className="gearmotor-proposal" aria-label="Motorreductor propuesto">
 <div className="gearmotor-heading"><div><span className="kicker">EQUIPO A BUSCAR EN CATÁLOGO</span><h4>Motorreductor propuesto</h4></div><span className="recommendationtag">{selected.theoretical?'Relación teórica':'Relación orientativa'}</span></div>
 <div className="gearmotor-primary"><div><span>Potencia nominal del motor</span><strong>{n(selected.motorHp)} <small>HP</small></strong><small>{n(selected.motorHp===null?null:selected.motorHp/1.34102209)} kW aproximados</small></div><div><span>Relación de reducción</span><strong>{n(selected.ratio)} <small>:1</small></strong><small>Reductor a seleccionar</small></div></div>
 <div className="gearmotor-specs">
  <div><span>Motor base a 60 Hz</span><b>{n(x.motorRpm)} rpm</b></div>
  <div><span>Salida del reductor a 60 Hz</span><b>{n(selected.outputRpm)} rpm</b></div>
  <div><span>Torque de salida requerido</span><b>{n(Math.max(r.designTorqueNm??0,selected.startTorqueNm))} N·m</b></div>
  <div><span>Torque disponible estimado</span><b>{n(selected.availableOutputTorqueNm)} N·m</b></div>
  <div><span>Frecuencia de operación calculada</span><b>{n(selected.hzRequired)} Hz</b></div>
  <div><span>Velocidad objetivo de banda</span><b>{n(x.speedMMin)} m/min</b></div>
 </div>
 <p className="muted"><b>Propuesta de dimensionamiento, no modelo comercial confirmado.</b> Solicitar un motorreductor de potencia, relación y torque compatibles; después ingresar los datos reales de placa y catálogo en «Verificar motorreductor comercial». {selected.theoretical?'La relación calculada puede no existir como producto estándar.':''}</p>
 </section>}
 <div className="recommendation"><div className="recommendationhead"><h4>Propuesta para variador de frecuencia</h4><span className="recommendationtag">60 Hz nominal · 40 Hz de referencia</span></div>
 {selected?<><div className="recommendationgrid">{[['Motor orientativo',selected.motorHp,'HP'],['Relación'+(selected.theoretical?' (teórica)':''),selected.ratio,':1'],['Velocidad a 60 Hz',selected.speedMMin,'m/min'],['Velocidad a 40 Hz',selected.speedAt40MMin,'m/min'],['Frecuencia para velocidad solicitada',selected.hzRequired,'Hz'],['RPM salida a 60 Hz',selected.outputRpm,'rpm'],['Velocidad solicitada',x.speedMMin,'m/min'],['Torque estimado disponible',selected.availableOutputTorqueNm,'N·m']].map(([label,value,unit])=><article className="recommendationitem" key={String(label)}><div><small>{label}</small><b>{n(value as number|null)} {unit}</b></div></article>)}</div><p className="muted">Estimación cinemática proporcional a la frecuencia, válida como predimensionamiento entre 40 y 60 Hz. Confirmar deslizamiento, par continuo, enfriamiento y límites del motor y del variador. {selected.theoretical?'Esta relación NO es una referencia comercial de catálogo.':''}</p></>:<p className="muted">{nearest?'Relación comercial más cercana analizada: '+n(nearest.ratio)+':1 y '+n(nearest.speedMMin)+' m/min a 60 Hz. Se debe verificar otra configuración.':'No hay una alternativa dimensionada.'}</p>}
 {r.regime==='motor'&&<details className="scope alternatives"><summary>Comparar relaciones y frecuencias</summary><div className="table-scroll"><table><thead><tr><th>Relación</th><th>60 Hz m/min</th><th>40 Hz m/min</th><th>Hz objetivo</th><th>HP</th><th>Resultado</th></tr></thead><tbody>{r.candidates.map(c=><tr key={c.ratio}><td>{n(c.ratio)}</td><td>{n(c.speedMMin)}</td><td>{n(c.speedAt40MMin)}</td><td>{n(c.hzRequired)}</td><td>{n(c.motorHp)}</td><td className={c.eligible?'green':'red'}>{c.theoretical?'Teórica':c.eligible?'Compatible con VFD':'Fuera de rango'}</td></tr>)}</tbody></table></div></details>}
 </div></>;
}
export default function App(){
 const [loaded]=useState(readState);const [s,setS]=useState<State>(loaded.data);const [notice,setNotice]=useState(loaded.notice);const [storageError,setStorageError]=useState('');const [allowStorage,setAllowStorage]=useState(!loaded.blocked);const lastValidInput=useRef(loaded.data.x);const [showDetails,setShowDetails]=useState(false);const [editId,setEditId]=useState<string|null>(null);const [action,setAction]=useState('');const fileRef=useRef<HTMLInputElement>(null);
 const set=(patch:Partial<State>)=>setS(p=>({...p,...patch}));
 const x=s.x;const selectedBelt=BELTS.find(b=>s.source.startsWith('Intralox '+b.name+' —'));
 const fromOfficial=(automaticMass as Record<string,Mat[]>)[selectedBelt?.id||''];
 const selectedMaterials=selectedBelt?(fromOfficial?.length?fromOfficial:MATERIALS[selectedBelt.id]||[]):[];
 const selectedSeries=selectedBelt?Number(selectedBelt.id.match(/\d+/)?.[0]):0;
 const availableGears=selectedBelt?GEARS[selectedBelt.id]||GEARS_BY_SERIES[selectedSeries]:undefined;
 const selectedMaterialName=s.source.match(/ · Material: ([^·]+) · Varilla:/)?.[1]?.trim();
 const selectedMaterial=selectedMaterials.find(m=>m.name===selectedMaterialName);
 const lockedSprocket=Number(s.source.match(/ · Sprocket catalogado: (\d+)/)?.[1]||0);
 const beltManual=!selectedBelt;
 const basicFieldKeys=new Set<keyof ConveyorInput>(['length','widthM','productLoadTotalKg','speedMMin','inclineDeg','motorRpm']);
 const validation=useMemo(()=>{const errors=validateInput(x);if(errors.length)return {errors,r:null};try{return {errors:[],r:calculateDrive(x)};}catch(e){return {errors:[e instanceof Error?e.message:'Cálculo no evaluable'],r:null};}},[x]);const r=validation.r;
 const verification=useMemo(()=>s.verify&&r?verifyCommercial(x,r,s.commercial):null,[s.verify,r,x,s.commercial]);
 useEffect(()=>{if(!allowStorage)return;try{if(!validateInput(s.x).length)lastValidInput.current=s.x;localStorage.setItem(KEY,JSON.stringify({...s,x:lastValidInput.current}));setStorageError('');}catch{setStorageError('No se pudo guardar localmente. Exporta un respaldo JSON antes de cerrar.');}},[s,allowStorage]);
 function save(){if(!r)return;const tag=s.tag.trim()||'TAG-'+String(s.saved.length+1).padStart(2,'0');if(s.saved.some(v=>v.tag.toLowerCase()===tag.toLowerCase()&&v.id!==editId)){setAction('Este TAG ya existe. Usa otro o edita el cálculo guardado.');return;}
 const it:SavedCalculation={id:editId||crypto.randomUUID(),tag,input:{...x},results:r,createdAt:new Date().toISOString(),version:MODEL_VERSION,source:s.source,duty:s.duty,commercial:{...s.commercial},verification};
 setS(p=>({...p,tag:'',saved:editId?p.saved.map(v=>v.id===editId?it:v):[...p.saved,it]}));setEditId(null);setAction('Cálculo guardado: '+tag);}
 function loadItem(it:SavedCalculation,duplicate:boolean){set({x:{...it.input},tag:duplicate?it.tag+'-COPIA':it.tag,source:it.source,duty:it.duty,commercial:{...it.commercial},verify:!!it.verification});setEditId(duplicate?null:it.id);setAction(duplicate?'Duplicado cargado como nuevo cálculo.':'Editando '+it.tag);}
 async function exportAction(kind:'pdf'|'csv'|'json'|'xlsx'){try{const project={projectName:s.projectName};if(kind==='pdf')exportPdf(project,s.saved);else if(kind==='csv')exportCsv(project,s.saved);else if(kind==='xlsx')await exportExcel(project,s.saved);else exportProject(project,s.saved);setAction(kind==='pdf'?'Ventana de impresión abierta. El expediente permanece guardado.':'Exportación preparada; el expediente permanece guardado.');}catch(e){setAction(e instanceof Error?e.message:'Error de exportación');}}
 async function importFile(file:File){try{if(file.size>5_000_000)throw new Error('Archivo demasiado grande.');const v=JSON.parse(await file.text());if(v.format!=='conveyor-drive-project'||!Array.isArray(v.items))throw new Error('Formato de expediente no válido.');const items=v.items.map(normalizeItem);if((s.saved.length||!allowStorage)&&!confirm('¿Reemplazar el expediente actual? Exporta un respaldo antes si lo necesitas.'))return;setAllowStorage(true);set({projectName:str(v.project?.projectName),saved:items,tag:''});setEditId(null);setAction(items.length+' cálculo(s) importados y recalculados con la versión vigente.');}catch(e){setAction(e instanceof Error?e.message:'No se pudo importar.');}}
 const change=(k:keyof ConveyorInput,v:number)=>setS(p=>({...p,x:{...p.x,[k]:v}}));
 return <main className="app">
 <header className="topbar"><div className="brand"><div className="brandmark"><Calculator size={21}/></div><div><span className="overline">INGENIERÍA · BANDA MODULAR</span><h1>Conveyor Drive <small className="muted">v{MODEL_VERSION}</small></h1></div></div><div className="topactions"><button onClick={()=>{if(confirm('¿Restablecer solo los datos del cálculo actual?')){set({x:EMPTY_BELT_INPUT,tag:'',source:'',duty:'',commercial:EMPTY_COMMERCIAL,verify:false});setEditId(null);}}}><RotateCcw size={16}/> Restablecer</button><button className="exportbutton" disabled={!s.saved.length} onClick={()=>exportAction('pdf')}><Download size={16}/> PDF</button></div></header>
 <section className="intro"><div><span className="kicker">PREDIMENSIONAMIENTO DE TRANSPORTADORES</span><h2>Calcula tu motorreductor</h2><p>Indica las medidas, la carga y la velocidad. Elige la banda y el sprocket para cargar automáticamente los datos disponibles.</p></div><div className="introicon"><Gauge size={32}/></div></section>
 {notice&&<div className="statusbox partial"><Info size={18}/><p>{notice} <button className="linkbutton" onClick={()=>setNotice('')}>Cerrar</button></p></div>}{storageError&&<div className="statusbox bad" role="alert">{storageError}</div>}
 <section className="inputcard projectcard"><div className="cardtitle"><div><h3>Información del proyecto</h3><p>El nombre es común para los cálculos guardados.</p></div></div><div className="fieldgrid projectgrid"><label className="field"><span>Proyecto / equipo</span><input className="textcontrol" value={s.projectName} onChange={e=>set({projectName:e.target.value})} placeholder="Ej. Línea de empaque 02"/></label><label className="field"><span>TAG del accionamiento</span><input className="textcontrol" value={s.tag} onChange={e=>set({tag:e.target.value})} placeholder="Ej. CV-01-MTR-01"/></label></div></section>

 <div className="workspace">
 <section className="inputcard"><div className="cardtitle"><div><span className="kicker">ENTRADAS</span><h3>Datos de tu transportador {editId?'· Editando':''}</h3><p>Completa los campos conocidos. Los datos disponibles del catálogo se cargan y protegen automáticamente.</p></div></div>
 <div className="section-heading"><span className="section-number">01</span><div><h4>Selecciona la banda y sus componentes</h4><p>Elige banda, material y sprocket. Los valores cargados del catálogo quedan protegidos.</p></div></div>
 <label className="field calculationname full-field"><span>Modelo de banda</span><select className="textcontrol" value={selectedBelt?.id||'manual'} onChange={e=>{const b=BELTS.find(v=>v.id===e.target.value);if(b)setS(p=>({...p,x:{...p.x,beltPitchMm:b.pitch,beltSurfaceMassKgPerM2:0,sprocketTeeth:0},source:'Intralox '+b.name+' — '+b.url}));else setS(p=>({...p,source:'',x:{...p.x,beltPitchMm:0,beltSurfaceMassKgPerM2:0,sprocketTeeth:0}}));}}>
  <option value="manual">No aparece en el catálogo · ingresar datos manualmente</option>{BELTS.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
 </select><small>{selectedBelt?'Paso '+selectedBelt.pitch+' mm cargado del catálogo.':'En modo manual captura paso, peso por área y dientes del sprocket desde la ficha técnica.'}</small>{selectedBelt&&<a href={selectedBelt.url} target="_blank" rel="noreferrer">Abrir ficha oficial de esta banda</a>}</label>
 {selectedBelt&&<div className="catalog-grid">
  <label className="field"><span>Material de la banda</span><select className="textcontrol" value={selectedMaterialName||''} onChange={e=>{const m=selectedMaterials.find(v=>v.name===e.target.value);setS(p=>({...p,x:{...p.x,beltSurfaceMassKgPerM2:m?.mass||0,...(m?.widthM?{widthM:m.widthM}:{})},source:p.source.replace(/ · Material: [^·]+ · Varilla: [^·]+/,'')+(m?' · Material: '+m.name+' · Varilla: estándar del fabricante':'')}));}}>
   <option value="">Sin ficha de peso para esta combinación · captura manual</option>{selectedMaterials.map(m=><option key={m.name} value={m.name}>{m.name}</option>)}
  </select>{selectedMaterial&&<small className="autofill-note">Peso documentado: {selectedMaterial.mass.toFixed(3)} kg/m² · bloqueado{selectedMaterial.widthM?' · Ancho moldeado '+(selectedMaterial.widthM*1000).toFixed(0)+' mm · bloqueado':''}</small>}{!selectedMaterial&&<small>{selectedMaterials.length?'Elige una configuración verificada o introduce el peso de otra variante desde su ficha.':'Aún no se obtuvo una tabla de peso verificable para esta referencia. Ingresa el material y el peso de su ficha; no se asume el peso de otra banda.'}</small>}</label>
  {availableGears&&<label className="field"><span>Tamaño de sprocket motriz</span><select className="textcontrol" value={lockedSprocket?String(lockedSprocket):''} onChange={e=>{const teeth=Number(e.target.value);setS(p=>({...p,x:{...p.x,sprocketTeeth:teeth},source:p.source.replace(/ · Sprocket catalogado: \d+/,'')+(teeth?' · Sprocket catalogado: '+teeth:'')}));}}>
   <option value="">Selecciona tamaño</option>{availableGears.items.map(g=><option key={g.teeth} value={g.teeth}>{g.teeth} dientes · Ø primitivo {g.pitch} mm</option>)}
  </select><small>{lockedSprocket?'Dientes cargados del catálogo · bloqueados.':'Los dientes determinan la velocidad lineal.'} <a href={availableGears.url} target="_blank" rel="noreferrer">Ver sprockets</a></small></label>}
 </div>}
 <div className="section-heading"><span className="section-number">02</span><div><h4>Datos del transportador</h4><p>Medidas, carga y velocidad que normalmente se conocen en planta.</p></div></div>
 <div className="fieldgrid core-fields">{fields.filter(f=>basicFieldKeys.has(f.key)).map(f=><FieldControl key={f.key} f={f} value={x[f.key]} onChange={v=>change(f.key,v)} disabled={f.key==='widthM'&&!!selectedMaterial?.widthM}/>)}</div>
 {(beltManual||!selectedMaterial||!lockedSprocket)&&<details className="manual-data" open={beltManual||!selectedMaterial||!lockedSprocket}><summary>{beltManual?'Datos de banda y sprocket':'Completar datos sin catálogo'}</summary><p>{beltManual?'La banda no está seleccionada del catálogo; introduce los datos indicados en su ficha.':'Este dato no está disponible para la variante elegida. Los demás valores autocompletados permanecen bloqueados.'}</p><div className="fieldgrid manual-fields">
  {(beltManual||!selectedMaterial)&&<FieldControl f={fields.find(f=>f.key==='beltSurfaceMassKgPerM2')!} value={x.beltSurfaceMassKgPerM2} onChange={v=>change('beltSurfaceMassKgPerM2',v)} disabled={!!selectedMaterial}/>}
  {beltManual&&<FieldControl f={fields.find(f=>f.key==='beltPitchMm')!} value={x.beltPitchMm} onChange={v=>change('beltPitchMm',v)}/>}
  {(beltManual||!availableGears||!lockedSprocket)&&<FieldControl f={fields.find(f=>f.key==='sprocketTeeth')!} value={x.sprocketTeeth} onChange={v=>change('sprocketTeeth',v)} disabled={!!lockedSprocket}/>}
 </div></details>}
 <div className="assumptions-hint"><Info size={17}/><span>El modelo aplica supuestos estándar de fricción, eficiencia y arranque. Consulta el desglose técnico para verlos y revisar si describen tu equipo.</span></div>
 {selectedBelt&&!selectedMaterial&&<label className="field calculationname"><span>Material / varilla de ficha (captura manual)</span><input className="textcontrol" value={s.source.match(/ · Material manual: ([^·]+)/)?.[1]?.trim()||''} onChange={e=>setS(p=>({...p,source:p.source.replace(/ · Material manual: [^·]+/,'')+(e.target.value?' · Material manual: '+e.target.value:'')}))} placeholder="Ej. Polipropileno · varilla de polietileno"/></label>}
 <div className="fieldgrid meta-fields">{!selectedBelt&&<label className="field"><span>Referencia de banda / sprocket</span><input className="textcontrol" value={s.source} onChange={e=>set({source:e.target.value})} placeholder="Fabricante, modelo y ficha técnica"/></label>}<label className="field"><span>Condiciones de operación</span><input className="textcontrol" value={s.duty} onChange={e=>set({duty:e.target.value})} placeholder="Horas al día, arranques frecuentes, ambiente"/></label></div>
 {validation.errors.length>0&&<div className="errorbox" role="alert">{validation.errors.map(e=><p key={e}>{e}</p>)}</div>}
 <div className="actionrow"><button className="savecalc" disabled={!r} onClick={()=>{setShowDetails(true);setAction('Cálculo actualizado. Revisa los criterios en resultados.');}}><CheckCircle2 size={17}/> Calcular y verificar</button><button className="secondaryaction" disabled={!r} onClick={save}><Save size={17}/>{editId?'Actualizar cálculo':'Guardar cálculo'}</button>{editId&&<button className="secondaryaction" onClick={()=>{setEditId(null);set({tag:''});}}>Cancelar edición</button>}</div>
 </section>
 <section className="resultcard"><div className="resulthead"><div><span className="kicker">RESULTADO</span><h3>Selección de motorreductor</h3><p className="muted">Estimación basada en las condiciones ingresadas.</p></div>{r&&<span className="livepill">ACTUALIZADO</span>}</div>{r?<><Summary r={r} x={x}/>{x.inclineDeg<0&&<div className="statusbox partial"><AlertTriangle size={17}/><p>Descenso: verificar frenado, retención y parada incluso si la fuerza neta es positiva.</p></div>}<button className="detailtoggle" onClick={()=>setShowDetails(v=>!v)} aria-expanded={showDetails}><span><Settings2 size={16}/> {showDetails?'Ocultar':'Ver'} desglose técnico y supuestos</span><span>{showDetails?'−':'+'}</span></button>{showDetails&&<><div className="details">{resultRows(r).map(([label,value,unit])=><div key={label}><span>{label}</span><b>{n(value)} {unit}</b></div>)}</div><div className="technical-note"><b>Supuestos internos del modelo</b><p>Fricción superior μ={n(x.frictionCoefficient)} y retorno μ={n(x.returnFriction)}; eficiencia del reductor {n(x.reducerEfficiency*100,0)} %; transmisión externa {n(x.mechanicalEfficiency*100,0)} %; factor de diseño {n(x.serviceFactor)}. El arranque usa {n(x.accelerationTimeS)} s y factor {n(x.startFrictionFactor)}. La masa equivalente giratoria se toma como {n(x.rotatingEquivalentMassKg)} kg porque no se ingresan inercias reales de motor, reductor y rodillos; por ello el torque de arranque es preliminar. Confirma los supuestos y capacidades con las fichas del equipo antes de seleccionar el motor.</p></div></>}</>:<div className="statusbox bad"><AlertTriangle size={18}/><p>Completa los datos obligatorios. No se generan resultados con entradas incompletas.</p></div>}
 <section className="verifycard"><div className="cardtitle"><div><h3>Verificar motorreductor comercial</h3><p>Datos reales de un equipo; no se inventan capacidades.</p></div></div><button className="secondaryaction" aria-pressed={s.verify} onClick={()=>set({verify:!s.verify})}>{s.verify?'Ocultar verificación':'Activar verificación'}</button>
 {s.verify&&<><label className="field calculationname"><span>Fabricante, modelo y fuente</span><input className="textcontrol" value={s.commercial.source} onChange={e=>set({commercial:{...s.commercial,source:e.target.value}})} placeholder="Referencia y revisión del catálogo"/></label><div className="fieldgrid">{commercialFields.map(f=><div className="field" key={f.key}><div className="fieldlabel"><label htmlFor={'c-'+f.key}>{f.label}</label><Help text={f.help}/></div><div className="control"><input id={'c-'+f.key} type="number" min="0" step="any" value={s.commercial[f.key]??''} placeholder="Sin dato" onFocus={e=>e.target.select()} onChange={e=>{const val=e.target.valueAsNumber;set({commercial:{...s.commercial,[f.key]:Number.isFinite(val)&&val>=0?val:null}});}}/><em>{f.unit}</em></div></div>)}</div>
 {r&&s.commercial.outputRpm!==null&&s.commercial.outputRpm>0&&(()=>{
 const rpm60=s.commercial.outputRpm!;
 const speed60=rpm60/x.externalRatio*r.advanceM;
 const hz=60*x.speedMMin/speed60;
 return <div className="recommendation"><div className="recommendationhead"><h4>Comportamiento del motorreductor real</h4></div>
 <div className="recommendationgrid">{[['Velocidad a 60 Hz',speed60,'m/min'],['Velocidad a 40 Hz',speed60*40/60,'m/min'],['Frecuencia para velocidad requerida',hz,'Hz'],['RPM del reductor a frecuencia requerida',rpm60*hz/60,'rpm']].map(([label,value,unit])=><article className="recommendationitem" key={String(label)}><div><small>{label}</small><b>{n(value as number)} {unit}</b></div></article>)}</div>
 <p className="muted">{hz<40||hz>60?'No alcanza la velocidad objetivo en el intervalo 40–60 Hz; se requiere otra relación o verificación de operación fuera de este intervalo.':'Velocidad cinemáticamente alcanzable; verificar torque, motor, variador y capacidad térmica antes de aprobar.'}</p>
 </div>;
})()}
 {verification&&<><div className={'statusbox '+(verification.status==='fail'?'bad':'partial')}><b>{verification.status==='fail'?'NO CUMPLE · CRITERIOS INGRESADOS':'VERIFICACIÓN PARCIAL · CRITERIOS INGRESADOS'}</b></div><div className="checklist">{verification.checks.map(c=><div key={c.label}><div><b>{c.label}</b><small>{c.required!==null||c.available!==null?'Requerido: '+n(c.required)+' '+c.unit+' · Disponible: '+n(c.available)+' '+c.unit:''}</small>{c.note&&<small>{c.note}</small>}</div><span className={'checkbadge '+c.status}>{statusText(c.status)}</span></div>)}</div></>}</>}
 </section></section></div>
 <section className="inputcard savedcard"><div className="cardtitle"><div><h3>Expediente actual <span className="savedcount">{s.saved.length}</span></h3><p>Exportar nunca elimina cálculos; conserva un respaldo JSON.</p></div></div>
 {!s.saved.length?<div className="emptycalc"><FileText size={24}/><span>Aún no hay cálculos guardados.</span></div>:<div className="savedlist">{s.saved.map(it=><article className="saveditem" key={it.id}><div className="savedinfo"><b>{it.tag}</b><span>{it.results.selected?n(it.results.selected.motorHp)+' HP · '+n(it.results.selected.ratio)+':1':'Sin combinación válida'} · Modelo {it.version}</span><small>{new Date(it.createdAt).toLocaleString('es-MX')}</small></div><button className="iconaction" title="Editar" aria-label={'Editar '+it.tag} onClick={()=>loadItem(it,false)}><Edit3 size={16}/></button><button className="iconaction" title="Duplicar" aria-label={'Duplicar '+it.tag} onClick={()=>loadItem(it,true)}><Copy size={16}/></button><button className="removeitem" title="Eliminar" aria-label={'Eliminar '+it.tag} onClick={()=>{if(confirm('¿Eliminar '+it.tag+'?')){set({saved:s.saved.filter(i=>i.id!==it.id)});if(editId===it.id)setEditId(null);}}}><Trash2 size={16}/></button></article>)}</div>}
 <div className="savedfooter wrap"><button className="secondaryaction" disabled={!s.saved.length} onClick={()=>{if(confirm('¿Vaciar el expediente? Esta acción no se puede deshacer.')){set({saved:[]});setEditId(null);}}}>Vaciar</button><button className="secondaryaction" onClick={()=>fileRef.current?.click()}><Upload size={15}/> Importar JSON</button><input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={e=>{const file=e.target.files?.[0];if(file)void importFile(file);e.target.value='';}}/><button className="secondaryaction" disabled={!s.saved.length} onClick={()=>exportAction('json')}>Respaldo JSON</button><button className="secondaryaction" disabled={!s.saved.length} onClick={()=>exportAction('csv')}>CSV</button><button className="secondaryaction" disabled={!s.saved.length} onClick={()=>exportAction('xlsx')}>Excel .xlsx</button><button className="exportbutton" disabled={!s.saved.length} onClick={()=>exportAction('pdf')}><Download size={16}/> PDF</button></div>
 </section><div role="status" className="actionstatus">{action}</div>
 <section className="bottomrow"><div className="tip"><Info size={19}/><div><b>Límites de ingeniería</b><p>Banda modular recta únicamente. No valida curvas, tensión admisible de banda, número de sprockets, ejes, retención, frenado, seguridad, inercias no ingresadas ni capacidad real sin datos de fabricante.</p></div></div><details className="scope"><summary>Fórmulas y referencias</summary><p>Consultar modelo y alcance antes de usar los resultados en producción.</p><a href={import.meta.env.BASE_URL+'docs/formulas.md'} target="_blank" rel="noreferrer">Modelo matemático</a> · <a href={import.meta.env.BASE_URL+'docs/references.md'} target="_blank" rel="noreferrer">Referencias</a></details></section><footer>CONVEYOR DRIVE · Expediente local · Modelo {MODEL_VERSION}</footer>
 </main>;
}

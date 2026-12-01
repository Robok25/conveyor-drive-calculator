export type HyponicCandidate = {
  motorPowerKw: number; motorPowerHp: string; inputRpm: number; outputRpm: number;
  outputTorqueNm: number; serviceFactor: number; agmaClass: 'I'|'II'|'III';
  overhungLoadN: number; frameSize: string; ratio: number; maxHz: number; catalogPage: string;
};

// Transcripción verificada de la tabla trifásica 60 Hz, motor 2 HP / 1.5 kW,
// catálogo Hyponic v13, página impresa 3.21. No representa el catálogo completo.
export const HYPONIC_60HZ_CATALOG: HyponicCandidate[] = [
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:350,outputTorqueNm:34.6,serviceFactor:1.03,agmaClass:'I',overhungLoadN:2060,frameSize:'1420',ratio:5,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:350,outputTorqueNm:34.6,serviceFactor:1.50,agmaClass:'II',overhungLoadN:2940,frameSize:'1520',ratio:5,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:350,outputTorqueNm:34.6,serviceFactor:2.50,agmaClass:'III',overhungLoadN:2940,frameSize:'1521',ratio:5,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:250,outputTorqueNm:48.4,serviceFactor:1.03,agmaClass:'I',overhungLoadN:2300,frameSize:'1420',ratio:7,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:250,outputTorqueNm:48.4,serviceFactor:1.50,agmaClass:'II',overhungLoadN:3330,frameSize:'1520',ratio:7,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:250,outputTorqueNm:48.4,serviceFactor:2.50,agmaClass:'III',overhungLoadN:3330,frameSize:'1521',ratio:7,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:175,outputTorqueNm:69.2,serviceFactor:1.03,agmaClass:'I',overhungLoadN:2600,frameSize:'1420',ratio:10,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:175,outputTorqueNm:69.2,serviceFactor:1.50,agmaClass:'II',overhungLoadN:3730,frameSize:'1520',ratio:10,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:175,outputTorqueNm:69.2,serviceFactor:2.50,agmaClass:'III',overhungLoadN:3730,frameSize:'1521',ratio:10,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:146,outputTorqueNm:83,serviceFactor:1.03,agmaClass:'I',overhungLoadN:2750,frameSize:'1420',ratio:12,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:146,outputTorqueNm:83,serviceFactor:1.50,agmaClass:'II',overhungLoadN:3970,frameSize:'1520',ratio:12,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:146,outputTorqueNm:83,serviceFactor:2.50,agmaClass:'III',overhungLoadN:3970,frameSize:'1521',ratio:12,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:117,outputTorqueNm:104,serviceFactor:1.03,agmaClass:'I',overhungLoadN:2940,frameSize:'1420',ratio:15,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:117,outputTorqueNm:104,serviceFactor:1.50,agmaClass:'II',overhungLoadN:4410,frameSize:'1520',ratio:15,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:117,outputTorqueNm:104,serviceFactor:2.50,agmaClass:'III',overhungLoadN:4410,frameSize:'1521',ratio:15,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:87.5,outputTorqueNm:138,serviceFactor:1.03,agmaClass:'I',overhungLoadN:3330,frameSize:'1420',ratio:20,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:87.5,outputTorqueNm:138,serviceFactor:1.50,agmaClass:'II',overhungLoadN:4810,frameSize:'1520',ratio:20,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:87.5,outputTorqueNm:138,serviceFactor:2.50,agmaClass:'III',overhungLoadN:4810,frameSize:'1521',ratio:20,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:70,outputTorqueNm:173,serviceFactor:1.03,agmaClass:'I',overhungLoadN:3380,frameSize:'1420',ratio:25,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:70,outputTorqueNm:173,serviceFactor:1.50,agmaClass:'II',overhungLoadN:4900,frameSize:'1520',ratio:25,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:70,outputTorqueNm:173,serviceFactor:2.50,agmaClass:'III',overhungLoadN:4900,frameSize:'1521',ratio:25,maxHz:60,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:58.3,outputTorqueNm:208,serviceFactor:1.03,agmaClass:'I',overhungLoadN:3580,frameSize:'1420',ratio:30,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:58.3,outputTorqueNm:208,serviceFactor:1.50,agmaClass:'II',overhungLoadN:5150,frameSize:'1520',ratio:30,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:58.3,outputTorqueNm:208,serviceFactor:2.50,agmaClass:'III',overhungLoadN:5150,frameSize:'1632',ratio:30,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:43.8,outputTorqueNm:277,serviceFactor:1.03,agmaClass:'I',overhungLoadN:5740,frameSize:'1520',ratio:40,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:43.8,outputTorqueNm:277,serviceFactor:1.50,agmaClass:'II',overhungLoadN:5740,frameSize:'1531',ratio:40,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:43.8,outputTorqueNm:277,serviceFactor:2.50,agmaClass:'III',overhungLoadN:8380,frameSize:'1632',ratio:40,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:35,outputTorqueNm:346,serviceFactor:1.03,agmaClass:'I',overhungLoadN:5830,frameSize:'1520',ratio:50,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:35,outputTorqueNm:346,serviceFactor:1.50,agmaClass:'II',overhungLoadN:5830,frameSize:'1531',ratio:50,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:35,outputTorqueNm:346,serviceFactor:2.50,agmaClass:'III',overhungLoadN:8880,frameSize:'1632',ratio:50,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:29.2,outputTorqueNm:415,serviceFactor:1.03,agmaClass:'I',overhungLoadN:6230,frameSize:'1520',ratio:60,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:29.2,outputTorqueNm:415,serviceFactor:1.50,agmaClass:'II',overhungLoadN:6230,frameSize:'1531',ratio:60,maxHz:120,catalogPage:'3.21'},
  {motorPowerKw:1.5,motorPowerHp:'2',inputRpm:1750,outputRpm:21.9,outputTorqueNm:554,serviceFactor:1.03,agmaClass:'I',overhungLoadN:6130,frameSize:'1531',ratio:80,maxHz:120,catalogPage:'3.21'}
];

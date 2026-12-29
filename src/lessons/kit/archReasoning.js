// All construction coordinates are in the face plane, one finished radius per unit.
import { half, spring, radius } from './archBench.js';

export function construction(S) {
  const tunnel=S.practice==='tunnel';
  const x=tunnel?S.practiceSide*.6:(S.arm?.[0]||-half);
  const y=tunnel?-.8:spring;
  return {x,y,scale:tunnel?10/3:radius,tunnel};
}
export function sideValues(S) {
  const tunnel=S.practice==='tunnel';
  return {base:tunnel?'2':'18.5',height:tunnel?'(6 − R)':'(R − 7.23)',radius:'R'};
}
// The three squares are spaced by the ink they really hold, so a wide side never covers its square or the sign.
const ruler=document.createElement('canvas').getContext('2d');
export const equationSize=.123;
export function equationRow(S) {
  const values=sideValues(S);
  ruler.font='italic 600 100px Georgia,"Times New Roman",serif';
  const texts=S.slots.map((key,i)=>(key?values[key]:['a','b','c'][i])+'²');
  const widths=texts.map((t,i)=>Math.max(S.slots[i]?0:.2,ruler.measureText(t).width/100*equationSize));
  const gap=.19;let x=-(widths[0]+widths[1]+widths[2]+2*gap)/2;
  return texts.map((text,i)=>{const at=x+widths[i]/2,sign=x+widths[i]+gap/2;x+=widths[i]+gap;return {text,x:at,sign};});
}
export const equationY=S=>S.practice==='tunnel'?.76:-.29;

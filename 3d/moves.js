// Усі вправи журналу. Ключі збігаються з ключами в program/current.exercises
import {M0,REST_MOVE,FLEX_MOVE} from './m-base.js';
import {M1} from './m-legs.js';
import {M2} from './m-upper.js';
import {M3} from './m-core.js';
export const MOVES=[...M0,...M1,...M2,...M3];
MOVES.filter(m=>m.base).forEach(m=>{const b=MOVES.find(x=>x.id==m.base),p=m.pose;m.build=b.build;m.after=b.after;m.pose=u=>p(u,b)});
export {REST_MOVE,FLEX_MOVE};

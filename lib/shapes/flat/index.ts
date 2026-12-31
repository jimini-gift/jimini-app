import { tulip } from './tulip';
import { butterfly } from './butterfly';
import { boat } from './boat';
import type { Design } from './model';

export const flatDesigns: Record<string,Design> = { tulip, butterfly, boat };
export const flatDesign = (key:string) => Object.hasOwn(flatDesigns,key)?flatDesigns[key]:null;

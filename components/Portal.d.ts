import {ComponentType,ReactNode} from 'react'
import type { HomeBanner } from '../types/homeBanners'
type Course={name:string;slug:string;degree?:string|null;duration?:string|null}
type Props={courses?:Course[];children?:ReactNode;posts?:unknown[];compact?:boolean}
export const Mast:ComponentType<Props>, Base:ComponentType<Props>, Finder:ComponentType<Props>, Journal:ComponentType<Props>
export const Home:ComponentType<Props & { banners?: HomeBanner[] }>
export const Section:ComponentType<{page:string;leader?:unknown;children?:ReactNode}>
export const titles:Record<string,string>

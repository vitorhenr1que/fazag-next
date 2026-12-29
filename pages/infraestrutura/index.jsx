import Head from 'next/head'
import { Section,titles } from '../../components/Portal'

const page='infraestrutura'
export default function Page({leader=null}){return <><Head><title>{titles[page]} | UNIFAZAG</title></Head><Section page={page} leader={leader}/></>}

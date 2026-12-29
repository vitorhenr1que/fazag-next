import Head from 'next/head'
import { Section,titles } from '../../components/Portal'
import { getOrganizationChart } from '../../services/organizationChart'
const page='reitoria'
export default function Page({leader=null}){return <><Head><title>{titles[page]} | UNIFAZAG</title></Head><Section page={page} leader={leader}/></>}
export async function getServerSideProps(){
 try{const {nodes}=await getOrganizationChart()
 const leader=nodes.find(n=>n.type==='LEADERSHIP'&&/reit(o|a)/i.test(n.title))
 return {props:{leader:leader?{title:leader.title,personName:leader.personName||null,description:leader.description||null}:null}}}
 catch{return {props:{leader:null}}}
}
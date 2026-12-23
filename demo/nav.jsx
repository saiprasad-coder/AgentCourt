import React from 'react'
export const usePathname=()=>location.hash.slice(1)||'/dashboard'
export const useParams=()=>({id:usePathname().split('/')[2]})
export const useRouter=()=>({push:path=>location.hash=path,replace:path=>location.hash=path})
export default function Link({href,...props}){return <a {...props} href={'#'+href}/>}

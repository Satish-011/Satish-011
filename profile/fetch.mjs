import fs from 'node:fs/promises'
import {isoDay,validate} from './stats.mjs'
import {pathToFileURL} from 'node:url'

export async function getData(login, end, query) {
  const start=isoDay(end,-364)
  const vars={login,from:start+'T00:00:00Z',to:end+'T23:59:59Z'}
  const {user}=await query(`query($login:String!, $from:DateTime!, $to:DateTime!){
    user(login:$login) {
      followers {totalCount}
      contributionsCollection(from:$from,to:$to) {
        totalCommitContributions totalIssueContributions totalPullRequestContributions
        contributionCalendar { weeks { contributionDays {date contributionCount} } }
      }
    }
  }`,vars)
  const c=user.contributionsCollection
  const days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays)
      .filter(d=>d.date>=start && d.date<=end).sort((a,b)=>a.date.localeCompare(b.date))
  if(days.some((d,i)=>d.date!==isoDay(start,i))) throw Error('Incomplete activity calendar')
  const data={user:login,source:'GitHub GraphQL',start,end,counts:days.map(d=>d.contributionCount),
    commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,
    followers:user.followers.totalCount,stars:0,repos:0,languages:{}}
  const addLanguages=conn=>{
    for(const {size,node} of conn.edges) data.languages[node.name]=(data.languages[node.name]||0)+size
  }
  let after=null
  do {
    const res=await query(`query($login:String!,$after:String){
      user(login:$login) {
        repositories(first:30, after:$after, ownerAffiliations:[OWNER], privacy:PUBLIC, isFork:false, orderBy:{field:NAME,direction:ASC}) {
          pageInfo{hasNextPage endCursor}
          nodes { name stargazerCount languages(first:30){pageInfo{hasNextPage endCursor} edges{size node{name}}} }
        }
      }
    }`,{login,after})
    const conn=res.user.repositories
    for(const repo of conn.nodes) {
      data.repos++; data.stars+=repo.stargazerCount
      let langs=repo.languages
      addLanguages(langs)
      while(langs.pageInfo.hasNextPage) {
        const next=await query(`query($login:String!,$name:String!,$after:String!){
          repository(owner:$login,name:$name){languages(first:50,after:$after){
            pageInfo{hasNextPage endCursor} edges{size node{name}}}}
        }`,{login,name:repo.name,after:langs.pageInfo.endCursor})
        langs=next.repository.languages
        addLanguages(langs)
      }
    }
    after=conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : null
  } while(after)
  return validate(data,login)
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const token=process.env.GITHUB_TOKEN
  if(!token) {
    if(process.env.GITHUB_ACTIONS==='true') throw Error('Missing Actions token')
    console.log('No token supplied. Keeping the saved public snapshot.')
  } else {
    const {username}=JSON.parse(await fs.readFile('profile/config.json','utf8'))
    const end=new Date().toISOString().slice(0,10)
    const data=await getData(username,end,async (query,variables)=>{
      const res=await fetch('https://api.github.com/graphql',{method:'POST',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({query,variables}),signal:AbortSignal.timeout(45000)})
      if(!res.ok) throw Error('GitHub API returned '+res.status)
      const response=await res.json()
      if(response.errors?.length) throw Error(response.errors.map(e=>e.message).join(' / '))
      return response.data
    })
    await fs.mkdir('profile/data',{recursive:true})
    await fs.writeFile('profile/data/next.json',JSON.stringify(data))
    await fs.rename('profile/data/next.json','profile/data/github.json')
    console.log('Fetched public GitHub data through '+end)
  }
}

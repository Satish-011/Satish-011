import test from 'node:test'
import assert from 'node:assert/strict'
import {isoDay,shares,streak,validate} from '../profile/stats.mjs'
import {getData} from '../profile/fetch.mjs'
import fs from 'node:fs'

test('streaks include active days only, retain yesterday until today ends',()=>{
  assert.deepEqual(streak([1,2,1,0,1,0]), {best:3,current:1,total:5,first:0})
  assert.deepEqual(streak([0,0]),{best:0,current:0,total:0,first:-1})
  assert.equal(streak([1,1,0,0]).current,0)
  assert.equal(streak([2,3,4]).current,3)
})
test('rounding and tiny shares fill exactly 100 cells',()=>{
  assert.deepEqual(shares({}),[])
  for(const sample of [{A:42},{A:1,B:1,C:1},{A:1,B:2,C:3,D:4,E:5,F:6},{A:1000,B:1}]){
    const rows=shares(sample)
    assert.ok(rows.length<=5)
    assert.equal(rows.reduce((sum,row)=>sum+row.units,0),100)
  }
})
test('read the bundled snapshot and reject bad data',()=>{
  const d=JSON.parse(fs.readFileSync('profile/snapshot.json','utf8'))
  validate(d,d.user)
  assert.throws(()=>validate({...d,counts:[]},d.user))
  assert.throws(()=>validate({...d,commits:-1},d.user))
})
test('GitHub responses paginate both repositories and languages',async()=>{
  const end='2026-10-31'
  const days=Array.from({length:365},(_,i)=>({date:isoDay(end,i-364),contributionCount:i===3?1:0}))
  const block=(size,more)=>({pageInfo:{hasNextPage:more,endCursor:'next'},edges:[{size,node:{name:'TS'}}]})
  const query=async (q,v)=>{
    if (q.includes('contributionsCollection')) return {user:{followers:{totalCount:2},contributionsCollection:{
      totalCommitContributions:1,totalIssueContributions:0,totalPullRequestContributions:0,
      contributionCalendar:{weeks:[{contributionDays:days}]}}}}
    if(v.name) return {repository:{languages:block(7,false)}}
    return {user:{repositories:{pageInfo:{hasNextPage:!v.after,endCursor:'second'},
      nodes:[{name:'test',stargazerCount:1,languages:block(10,!v.after)}]}}}
  }
  const d=await getData('user',end,query)
  assert.equal(d.repos,2); assert.equal(d.stars,2); assert.equal(d.languages.TS,27)
  assert.equal(d.counts[3],1)
  days[0].date=days[1].date
  await assert.rejects(()=>getData('user',end,query))
})

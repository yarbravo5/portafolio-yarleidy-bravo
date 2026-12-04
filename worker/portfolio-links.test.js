import {test} from 'node:test'
import assert from 'node:assert/strict'
import {portfolioHref,readPortfolioLocation} from '../src/portfolio-links.js'

test('the optional quick view is the only route; obsolete project URLs land in the hallway',()=>{
 const base='https://portfolio.example/?proyecto=gps-control'
 assert.deepEqual(readPortfolioLocation(base),{quick:false})
 const quick=portfolioHref({quick:true},base)
 assert.equal(quick,'https://portfolio.example/?vista=rapida')
 assert.deepEqual(readPortfolioLocation(quick),{quick:true})
 assert.equal(portfolioHref({},quick),'https://portfolio.example/')
})

const assert = require('node:assert/strict')
const {extract} = require('../lib/extract')
const {generate, read} = require('../public/terms')

async function test() {
  const answer = (text, finishReason='STOP') => async () => ({
    candidates:[{finishReason,content:{parts:[{text}]}}]
  })
  for (const uz of [false,true]) {
    const text = generate(uz,true).replace('1500','1820.25')
    const rows = read(text)
    assert.deepEqual(rows[0],[99.5,1820.25,10])
    const good = JSON.stringify(rows)
    assert.deepEqual(await extract(text,answer(good)),rows)
    await assert.rejects(extract(text,answer(good.replace('99.5','99.8'))))
    await assert.rejects(extract(text,answer('bad json')))
    await assert.rejects(extract(text,answer(good,'MAX_TOKENS')))
    await assert.rejects(extract(text,async()=>{throw Error('offline')}))
    let sent = false
    for (const invalid of [text+' extra',text.replace('99.5','101'),text.split('\n')[0]]) {
      await assert.rejects(extract(invalid,()=>{sent=true}),{status:400})
    }
    assert.equal(sent,false)
  }
  console.log('EN + UZ extraction mocks passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})

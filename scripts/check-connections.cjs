// Isolated service checks: no MongoDB connection, SMS or real accounts used.
const fs = require('fs')
const vm = require('vm')
const assert = require('node:assert/strict')
const source = fs.readFileSync('services/proposal-service.js', 'utf8')
  .replace(/^import [^\r\n]*(?:\r?\n|$)/gm, '')
  .replace('export default ProposalService', 'globalThis.Service = ProposalService')
let balance = 3
let proposals = []
let failCreate = false
let active = true
let queue = Promise.resolve()
const User = {
  db: { transaction: callback => {
    const result = queue.then(async () => {
      const snapshot = { balance, proposals: [...proposals] }
      try { return await callback({}) } catch (error) {
        balance = snapshot.balance
        proposals = snapshot.proposals
        throw error
      }
    })
    queue = result.catch(() => {})
    return result
  } },
  findById: id => ({ select: () => ({ lean: async () => id === 'sender' ? { isVerified: true } : { active } }) }),
  findOneAndUpdate: () => ({ select: async () => {
    balance ??= 3
    if (balance <= 0) return null
    return { connectionCredits: --balance }
  } }),
  updateOne: async () => {}
}
const Proposal = {
  exists: ({ sender, reciever }) => ({ session: async () => proposals.some(p => p.sender === sender && p.reciever === reciever) }),
  create: async ([data]) => {
    if (failCreate) throw new Error('Simulated creation failure')
    const proposal = { ...data, _id: 'proposal-' + proposals.length }
    proposals.push(proposal)
    return [{ toObject: () => proposal }]
  }
}
const context = { db: { connect: async () => {} }, User, Proposal, Message: class {}, FREE_CONNECTIONS: 3, proposalStages: ['pending'] }
vm.runInNewContext(source, context)
const service = new context.Service()
service.notify = async () => {}
const send = receiver => service.CreateProposal({ sender: 'sender', reciever: receiver })
;(async () => {
  const results = await Promise.all(['a', 'b', 'c', 'd'].map(send))
  assert.equal(results.filter(item => item._id).length, 3)
  assert.equal(results.filter(item => item.code === 'NO_CONNECTIONS').length, 1)
  assert.equal(balance, 0)
  assert.equal(proposals.length, 3)
  balance = 3; proposals = []
  await send('a')
  assert.ok((await send('a')).error)
  assert.equal(balance, 2, 'Duplicate must not spend a connection')
  balance = 3; proposals = []; failCreate = true
  await assert.rejects(send('a'))
  assert.equal(balance, 3, 'Failed proposal must roll back the debit')
  failCreate = false; balance = undefined
  await send('b')
  assert.equal(balance, 2, 'Legacy account receives one initial allowance')
  active = false
  assert.ok((await send('inactive')).error)
  assert.equal(balance, 2)
  assert.ok((await send('sender')).error)
  assert.equal(balance, 2)
  console.log('Connection service mock checks passed: allowance, exhaustion, duplicates, rollback and invalid recipients.')
})().catch(error => { console.error(error); process.exit(1) })

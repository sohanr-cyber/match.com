import db from '../connection'
import Family from '../model/Family'

class FamilyRepository {
  async CreateFamily (DataToCreate) {
    try {
      const instance = new Family({
        ...DataToCreate
      })
      const instanceResult = await instance.save()
      return instanceResult
    } catch (error) {
      console.log(error)
    }
  }

  async FindFamilyByUserId (userId) {
    try {
      await db.connect()
      const existingFamily = await Family.findOne({ user: userId })
      if (existingFamily) {
        return existingFamily
      } else {
        return {}
      }
    } catch (error) {
      console.log(error)
    }
  }

  async UpdateFamily (Id, DataToUpdate) {
    await db.connect()
    const fields = ['familyDescription', 'father', 'mother', 'brother', 'sister', 'rStatus', 'eStatus', 'agreement', 'more']
    const update = {}
    for (const field of fields) {
      if (Object.prototype.hasOwnProperty.call(DataToUpdate, field)) {
        if (typeof DataToUpdate[field] !== 'string') throw new Error('Invalid family field')
        update[field] = DataToUpdate[field]
      }
    }
    return Family.findOneAndUpdate(
      { user: Id },
      { $set: update },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
  }

  async DeleteFamilyById (id) {
    try {
      await db.connect()
      const deletedFamily = await Family.deleteOne({ _id: id })
      return deletedFamily
    } catch (error) {
      console.log(error)
    }
  }
}

export default FamilyRepository

import { isValidObjectId } from '@/utility/helper'
import db from '../connection'
import User from '../model/User'
import Physical from '../model/Physical'
import Address from '../model/Address'
import Education from '../model/Education'
import ProfilePhotos from '../model/ProfilePhotos'
import AddressRepository from './address-repository'
import EducationRepository from './education-repository'
import ExpectationRepository from './expectation-repository'
import FamilyRepository from './family-repository'
import PersonalRepository from './personal-repository'
import PhysicalRepository from './physical-repository'
import ReligionRepository from './religion-repository'
class UserRepository {
  constructor () {
    this.personal = new PersonalRepository()
    this.family = new FamilyRepository()
    this.address = new AddressRepository()
    this.religion = new ReligionRepository()
    this.physical = new PhysicalRepository()
    this.education = new EducationRepository()
    this.expectation = new ExpectationRepository()
  }
  async CreateUser ({
    phone,
    password,
    name,
    salt,
    gender,
    verificationCode,
    expirationTime,
    profileId
  }) {
    await db.connect()

    try {
      const user = new User({
        phone,
        password,
        salt,
        name,
        gender,
        verificationCode,
        expirationTime,
        lastVerificationSentAt: new Date(),
        profileId
      })

      const userResult = await user.save()

      Promise.all([
        this.family.CreateFamily({ user: userResult._id }),
        this.address.CreateAddress({ user: userResult._id }),
        this.religion.CreateReligion({ user: userResult._id }),
        this.physical.CreatePhysical({ user: userResult._id }),
        this.education.CreateEducation({ user: userResult._id }),
        this.expectation.CreateExpectation({ user: userResult._id }),
        this.personal.CreatePersonal({
          user: userResult._id,
          gender: userResult.gender
        })
      ])

      return userResult
    } catch (error) {
      console.error('Error creating user:', error)
      throw new Error('User creation failed.')
    }
  }

  async FindUser ({ phone }) {
    try {
      await db.connect()
      const existingCustomer = await User.findOne({ phone }).select('+phone')
      return existingCustomer
    } catch (error) {
      console.log(error)
    }
  }

  async FindLegacyUserByEmail (email) {
    await db.connect()
    return User.findOne({
      email,
      $or: [{ phone: { $exists: false } }, { phone: null }, { phone: '' }]
    })
  }

  async generateId () {
    try {
      await db.connect()
      let id
      do {
        id = Math.floor(100000 + Math.random() * 900000)
      } while (await User.findOne({ profileId: id })) // Check if the number is already in use

      // Add the new ID to the existing list
      console.log({ id })
      return id
    } catch (error) {
      console.log(error)
    }
  }

  async FindUserProfileById (userId, update) {
    try {
      await db.connect()

      // Find user by ID or profileId, excluding password and salt fields
      const existingUser = await User.findOne(
        isValidObjectId(userId) ? { _id: userId } : { profileId: userId },
        { password: 0, salt: 0 }
      )

      if (!existingUser) {
        throw new Error('User not found')
      }

      userId = existingUser._id

      let family = {},
        address = {},
        religion = {}
      let physical = {},
        education = {},
        expectation = {}

      switch (update) {
        case 'family':
          family = await this.family.FindFamilyByUserId(userId)
          break
        case 'address':
          address = await this.address.FindAddressByUserId(userId)
          break
        case 'religion':
          religion = await this.religion.FindReligionByUserId(userId)
          break
        case 'physical':
          physical = await this.physical.FindPhysicalByUserId(userId)
          break
        case 'education':
          education = await this.education.FindEducationByUserId(userId)
          break
        case 'expectation':
          expectation = await this.expectation.FindExpectationByUserId(userId)
          break
        default:
          ;[family, address, religion, physical, education, expectation] =
            await Promise.all([
              this.family.FindFamilyByUserId(userId),
              this.address.FindAddressByUserId(userId),
              this.religion.FindReligionByUserId(userId),
              this.physical.FindPhysicalByUserId(userId),
              this.education.FindEducationByUserId(userId),
              this.expectation.FindExpectationByUserId(userId)
            ])
          break
      }

      // Update click count and save the user
      existingUser.click += 1
      await existingUser.save()

      return {
        existingUser,
        family,
        address,
        religion,
        physical,
        education,
        expectation
      }
    } catch (error) {
      console.error('Error fetching user profile:', error)
      throw new Error('Failed to retrieve user profile')
    } finally {
      await db.disconnect()
    }
  }

  async UpdateUser (dataToUpdate) {
    await db.connect()
    const { _id, ...changes } = dataToUpdate
    const sections = [
      [Physical, ['height', 'skinColor']],
      [Address, ['city', 'district', 'upazilla']],
      [Education, ['profession']]
    ]
    return User.db.transaction(async session => {
      const user = await User.findByIdAndUpdate(_id, { $set: changes }, { new: true, session, runValidators: true })
      if (!user) throw new Error('Profile not found')
      for (const [model, fields] of sections) {
        const updates = Object.fromEntries(fields.filter(field => Object.prototype.hasOwnProperty.call(changes, field)).map(field => [field, changes[field]]))
        if (Object.keys(updates).length) {
          await model.findOneAndUpdate({ user: _id }, { $set: updates }, { upsert: true, session, runValidators: true })
        }
      }
      return user
    })
  }

  // request from saverId to savedId
  // saverId(req.user._id) = who have saved this profile Id
  // savedId = what i have saved (profile user goonaa save)
  async UpdateSavedUser (saverId, savedId) {
    try {
      await db.connect()

      // Update the savedUser
      const staredUser = await User.findOne({ _id: savedId })
      if (!staredUser.saverIds?.includes(saverId)) {
        staredUser.saverIds?.push(saverId)
        await staredUser.save()
      } else {
        staredUser.saverIds?.pull(saverId)
        await staredUser.save()
      }

      // Update the requesting user
      const reqUser = await User.findOne({ _id: saverId })
      if (!reqUser.savedIds?.includes(savedId)) {
        reqUser.savedIds?.push(savedId)
        await reqUser.save()
      } else {
        reqUser.savedIds?.pull(savedId)
        await reqUser.save()
      }
      await db.disconnect()

      return {
        reqUser: { saverIds: reqUser.saverIds, savedIds: reqUser.savedIds },
        staredUser: {
          saverIds: staredUser.saverIds,
          savedIds: staredUser.savedIds
        }
      }
    } catch (error) {
      console.error(error)
      // You might want to throw the error or handle it appropriately
      throw error
    }
  }

  // sending - recieving proposal
  async UpdateUserProposal ({ sender, reciever }) {
    try {
      await db.connect()
      const senderUpdated = await User.findOneAndUpdate(
        { _id: sender },
        { $push: { proposalSent: reciever } },
        { new: true }
      )

      const recieverUpdated = await User.findOneAndUpdate(
        { _id: reciever },
        { $push: { proposalRecieved: sender } },
        { new: true }
      )
      await db.disconnect()
      return { senderUpdated, recieverUpdated }
    } catch (error) {
      console.log(error)
    }
  }

  async AcceptUserProposal ({ acceptor, sender }) {
    try {
      await db.connect()
      const updated = await User.findOneAndUpdate(
        { _id: acceptor },
        { $push: { proposalAccepted: sender } },
        { new: true }
      )
      await db.disconnect()
      console.log({ updated })
      return updated
    } catch (error) {
      console.log(error)
    }
  }

  async DeclineUserProposal ({ acceptor, sender }) {
    try {
      await db.connect()
      const updated = await User.findOneAndUpdate(
        { _id: acceptor },
        { $pull: { proposalAccepted: sender } },
        { new: true }
      )
      await db.disconnect()
      console.log({ updated })
      return updated
    } catch (error) {
      console.log(error)
    }
  }

  async WithdrawUserProposal ({ reciever, sender }) {
    try {
      await db.connect()
      const updatedSender = await User.findOneAndUpdate(
        { _id: sender },
        { $pull: { proposalSent: reciever } },
        { new: true }
      )

      const updatedReciever = await User.findOneAndUpdate(
        {
          _id: reciever
        },
        {
          $pull: {
            proposalRecieved: sender
          }
        },
        {
          new: true
        }
      )
      console.log({
        updatedReciever,
        updatedSender
      })
      await db.disconnect()
      return {
        updatedReciever,
        updatedSender
      }
    } catch (error) {
      console.log(error)
    }
  }

  async RetrieveSavedUsers (UserId) {
    try {
      await db.connect()
      const user = await User.findOne({ _id: UserId })
        .select('savedIds')
        .populate({
          path: 'savedIds',
          select: '_id height profession saverIds'
        })

      await db.disconnect()

      return user
    } catch (error) {
      console.log(error)
    }
  }

  async DeleteUserById (id) {
    try {
      await db.connect()
      const deletedUser = await User.deleteOne({ _id: id })
        await ProfilePhotos.deleteOne({ user: id })
      const deletedFamily = await this.family.DeleteFamilyById(id)
      const deletedEducation = await this.education.DeleteEducationById(id)
      const deletedAddress = await this.address.DeleteAddressById(id)
      const deletedReligion = await this.religion.DeleteReligionById(id)
      const deletedPhysical = await this.physical.DeletePhysicalById(id)
      const deletedExpectation = await this.expectation.DeleteExpectationById(
        id
      )

      await db.disconnect()

      return deletedUser
    } catch (error) {
      console.log(error)
    }
  }
}

export default UserRepository

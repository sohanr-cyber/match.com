import { validateEducationEntries, educationSummary } from "@/utility/education";
import db from "../connection";
import Education from "../model/Education";
import User from "../model/User";
import { validateProfessionCategory } from "@/utility/professions";

class EducationRepository {
  async CreateEducation(DataToCreate) {
    try {
      const instance = new Education({
        ...DataToCreate,
      });
      const instanceResult = await instance.save();
      return instanceResult;
    } catch (error) {
      console.log(error);
    }
  }
  async FindEducationByUserId(userId) {
    try {
      await db.connect();
      const existingEducation = await Education.findOne({ user: userId });
      return existingEducation;
    } catch (error) {
      console.log(error);
    }
  }

  async UpdateEducation(Id, DataToUpdate) {
    await db.connect();
    const {
      profession,
      professionCategory,
      user,
      _id,
      __v,
      createdAt,
      updatedAt,
      ...educationFields
    } = DataToUpdate;
    validateProfessionCategory(professionCategory);
    if (educationFields.additionalCareers !== undefined) {
      if (!Array.isArray(educationFields.additionalCareers)) throw new Error('Invalid careers');
      educationFields.additionalCareers = educationFields.additionalCareers.map((career) => {
        validateProfessionCategory(career.professionCategory);
        if (!career.professionCategory || typeof career.professionCategory !== 'string' || (career.profession != null && typeof career.profession !== 'string')) throw new Error('Invalid career');
        return { professionCategory: career.professionCategory, profession: career.profession || '' };
      });
    }
    if (Object.prototype.hasOwnProperty.call(educationFields, "entries")) {
      educationFields.entries = validateEducationEntries(educationFields.entries);
      Object.assign(educationFields, educationSummary(educationFields.entries));
    }
    const occupation = {};
    if (profession !== undefined) occupation.profession = profession;
    if (professionCategory !== undefined)
      occupation.professionCategory = professionCategory;

    for (const field of [
      "education",
      "educationType",
      "institute",
      "session",
      "studyStatus",
    ]) {
      if (Object.prototype.hasOwnProperty.call(educationFields, field))
        occupation[field] = educationFields[field];
    }
    return User.db.transaction(async (session) => {
      if (Object.keys(occupation).length) {
        const result = await User.updateOne(
          { _id: Id },
          { $set: occupation },
          { session, runValidators: true },
        );
        if (!result.matchedCount) throw new Error("Profile not found");
      }
      const education = await Education.findOneAndUpdate(
        { user: Id },
        { $set: educationFields },
        { session, new: true, upsert: true, runValidators: true },
      );
      return { ...education.toObject(), ...occupation };
    });
  }

  async DeleteEducationById(id) {
    try {
      await db.connect();
      const deletedEducation = await Education.deleteOne({ _id: id });
      return deletedEducation;
    } catch (error) {
      console.log(error);
    }
  }
}

export default EducationRepository;

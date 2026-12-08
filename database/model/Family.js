import mongoose from 'mongoose'

const familySchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    familyDescription: { type: String, maxlength: 5000 },
    father: { type: String },
    mother: { type: String },
    brother: { type: String },
    sister: {
      type: String
    },
    rStatus: {
      type: String
    },

    eStatus: {
      type: String
    },
    agreement: { type: String },
    more: { type: String }
  },
  { timestamps: true }
)

if (mongoose.models.Family && !mongoose.models.Family.schema.path('familyDescription')) {
  mongoose.deleteModel('Family')
}
const Family = mongoose.models.Family || mongoose.model('Family', familySchema)
export default Family

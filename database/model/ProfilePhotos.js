import mongoose from 'mongoose'

const photoSchema = new mongoose.Schema({
  data: { type: Buffer },
  publicId: { type: String },
  format: { type: String },
  contentType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
})
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  visibility: { type: String, enum: ['accepted', 'public'], default: 'accepted' },
  photos: { type: [photoSchema], default: [] }
}, { timestamps: true })

if (mongoose.models.ProfilePhotos && !mongoose.models.ProfilePhotos.schema.path('visibility')) mongoose.deleteModel('ProfilePhotos')
export default mongoose.models.ProfilePhotos || mongoose.model('ProfilePhotos', schema)

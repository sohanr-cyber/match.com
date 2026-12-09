import mongoose from 'mongoose'
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  grantedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reference: { type: String, required: true, unique: true },
  quantity: { type: Number, required: true, min: 1, max: 100, validate: Number.isInteger },
  amount: { type: Number, required: true }
}, { timestamps: true })
export default mongoose.models.ConnectionPurchase || mongoose.model('ConnectionPurchase', schema)

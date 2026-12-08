import mongoose from "mongoose";

const qualificationSchema = new mongoose.Schema({
  educationType: { type: String, required: true, maxlength: 80 },
  level: { type: String, required: true, maxlength: 100 },
  studyStatus: { type: String, required: true, enum: ["in_progress", "completed"] },
  subject: { type: String, maxlength: 150 },
  institute: { type: String, maxlength: 150 },
  session: { type: String, maxlength: 20 },
  passingYear: { type: String, match: /^(?:[0-9০-৯]{4})?$/ },
}, { _id: false });

const educationSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    institutes: [
      {
        name: { type: String },
        start: { type: String },
        end: { type: String },
      },
    ],
    entries: { type: [qualificationSchema], default: undefined },
    additionalCareers: { type: [{ professionCategory: { type: String, required: true }, profession: { type: String, maxlength: 150 } }], default: undefined },
    institute: { type: String },
    profession: { type: String },
    educationType: { type: String },
    ssc: { type: String },
    hsc: { type: String },
    hons: { type: String },
    masters: { type: String },
    income: { type: Number },
    education: { type: String },
    current: { type: String },
    session: { type: String },
    subject: { type: String },
    studyStatus: { type: String, enum: ["in_progress", "completed"] },
    skills: { type: String },
    jobAfter: { type: String },
    studyAfter: { type: String },
    more: { type: String },
  },
  { timestamps: true },
);

if (mongoose.models.Education && !mongoose.models.Education.schema.path('additionalCareers')) {
  mongoose.deleteModel('Education');
}

const Education =
  mongoose.models.Education || mongoose.model("Education", educationSchema);
export default Education;

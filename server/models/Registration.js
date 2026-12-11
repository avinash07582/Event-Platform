import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    registrationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ticketCategoryName: {
      type: String,
      default: "",
      trim: true,
    },
    
    answers: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
 
    name: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Supports fast per-event participant lookup and duplicate-email checks
registrationSchema.index({ event: 1, email: 1 });

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;

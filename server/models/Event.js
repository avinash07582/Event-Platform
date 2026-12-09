import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema({
  sectionType: {
    type: String,
    enum: ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"],
  },
  title: {
    type: String,
    trim: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  // Flexible payload per section type (text, timeline items, speaker cards, etc.)
  content: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
});

const formFieldSchema = new mongoose.Schema({
  label: {
    type: String,
    trim: true,
  },
  key: {
    type: String,
    trim: true,
  },
  fieldType: {
    type: String,
    enum: [
      "text",
      "textarea",
      "email",
      "phone",
      "number",
      "dropdown",
      "radio",
      "checkbox",
      "date",
    ],
  },
  required: {
    type: Boolean,
    default: false,
  },
  options: {
    type: [String],
    default: [],
  },
});

const ticketCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
  },
  quantity: {
    type: Number,
    min: 0,
  },
  seatsLeft: {
    type: Number,
    min: 0,
  },
});

const eventSchema = new mongoose.Schema(
  {
    org: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "",
      trim: true,
    },
    date: {
      type: Date,
    },
    startTime: {
      type: String,
      default: "",
    },
    endTime: {
      type: String,
      default: "",
    },
    mode: {
      type: String,
      enum: ["online", "offline"],
      default: "offline",
    },
    venue: {
      type: String,
      default: "",
      trim: true,
    },
    organizerName: {
      type: String,
      default: "",
      trim: true,
    },
    contactEmail: {
      type: String,
      default: "",
      trim: true,
    },
    contactPhone: {
      type: String,
      default: "",
      trim: true,
    },
    banner: {
      type: String,
      default: "",
    },
    logo: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published", "closed", "cancelled"],
      default: "draft",
    },
    registrationStart: {
      type: Date,
    },
    registrationEnd: {
      type: Date,
    },
    maxRegistrations: {
      type: Number,
      default: 100,
      min: 0,
    },
    totalRegistered: {
      type: Number,
      default: 0,
      min: 0,
    },
    primaryColor: {
      type: String,
      default: "#4f46e5",
    },
    fontFamily: {
      type: String,
      default: "Inter",
    },
    heroTitle: {
      type: String,
      default: "",
    },
    heroSubtitle: {
      type: String,
      default: "",
    },
    sections: {
      type: [sectionSchema],
      default: [],
    },
    formFields: {
      type: [formFieldSchema],
      default: [],
    },
    ticketCategories: {
      type: [ticketCategorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;

const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: { type: String, unique: true },
    password: { type: String },
    merchantname: { type: String, default: "customer", unique: true },
    role: { type: String, enum: ["merchant", "user"], default: "user" },
    status: {
      type: String,
      enum: ["Approved", "Wait for Approve"],
      default: "Wait for Approve",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", function () {
  if (this.status === "Approved") {
    this.role = "merchant";
  }
});

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  const status = update.status || update.$set?.status;
  if (status === "Approved") {
    this.set({ role: "merchant" });
  }
});

module.exports = mongoose.model("users", userSchema);

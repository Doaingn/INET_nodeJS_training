const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: { type: String, unique: true },
    password: { type: String },
    merchantname: { type: String, default: null },
    role: { type: String, enum: ["merchant", "user"], default: "user" },
    Approve: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", function () {
  if (this.Approve === true) {
    this.role = "merchant";
  }
});

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  const Approve = update.Approve || update.$set?.Approve;
  if (Approve === true) {
    this.set({ role: "merchant" });
  }
});

module.exports = mongoose.model("users", userSchema);

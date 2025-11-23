import mongoose from "mongoose";

const preparedSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    drink: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drink",
      required: true,
    },
  },
  { timestamps: true }
);

// Para evitar duplicados
preparedSchema.index({ user: 1, drink: 1 }, { unique: true });

export const Prepared = mongoose.model("Prepared", preparedSchema);

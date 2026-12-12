import mongoose, { Schema } from "mongoose"

const subscriptionSchema = new Schema({

    subscriber: { //one who is subscribing
        type: Schema.Types.ObjectId,
        ref: "User"
    },

    channel: { //one to whom subscriber is subscribing
        type: Schema.Types.ObjectId,
        ref: "User"
    }

}, { timestamps: true })
subscriptionSchema.index(
    { subscriber: 1, channel: 1 },
    { unique: true }
);

export const Subscription = mongoose.model("Subscription", subscriptionSchema)
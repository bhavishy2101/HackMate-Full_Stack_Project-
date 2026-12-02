const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema(
  {
    // userOneId is always the person who sent the request
    userOneId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    userTwoId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    status: {
      type:    String,
      enum:    ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// Prevents duplicate connection requests
connectionSchema.index({ userOneId: 1, userTwoId: 1 }, { unique: true });

module.exports = mongoose.model('Connection', connectionSchema);

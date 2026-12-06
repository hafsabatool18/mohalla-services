import mongoose from 'mongoose';
export default mongoose.model('Review', new mongoose.Schema({}, { timestamps: true }));

import mongoose from 'mongoose';
export default mongoose.model('Provider', new mongoose.Schema({}, { timestamps: true }));

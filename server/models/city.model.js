import mongoose from 'mongoose';
export default mongoose.model('City', new mongoose.Schema({}, { timestamps: true }));

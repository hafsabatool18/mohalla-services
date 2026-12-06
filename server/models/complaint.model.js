import mongoose from 'mongoose';
export default mongoose.model('Complaint', new mongoose.Schema({}, { timestamps: true }));

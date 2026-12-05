import mongoose from 'mongoose';
export default mongoose.model('Booking', new mongoose.Schema({}, { timestamps: true }));

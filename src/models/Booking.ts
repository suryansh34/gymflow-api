import mongoose, {Schema, Document } from 'mongoose'

export interface IBooking extends Document{
    member: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    status: 'booked' | 'attended' | 'cancelled' | 'no-show',
    bookedAt:Date;
}

// Schema

const bookingSchema = new Schema<IBooking>({
    member:{
        type:Schema.Types.ObjectId,
        ref:'Member',
        required:true,
    },
    // link to class model
    class:{
        type:Schema.Types.ObjectId,
        ref:'Class',
        required:true,
    },
    status:{
        type:String,
        enum:['booked','attended','cancelled','no-show'],
        default:'booked'
    },

    bookedAt:{
        type:Date,
        default:Date.now
    }
},{timestamps:true});

// This line prevents a member from booking the same class twice!
bookingSchema.index({member:1,class:1},{unique:true});

export default mongoose.model<IBooking>('Booking',bookingSchema);
import mongoose,{Document,Schema} from 'mongoose'

export interface IClass extends Document {
    name: string,
    description: string ,
    trainer: mongoose.Types.ObjectId  // Links to a User (who has role: 'trainer')
    schedule:{
        dayofWeek:Number,
        startTime:string,
        endTme:string,
    };
    capacity:number,  // Max members allowed
    bookedcount:number,  // Current members booked
    requiredPlan: 'basic' | 'premium' | 'vip',
    isActive:true
}
const classSchema = new Schema<IClass>({
    name:{
        type:String,
        required:true,
        trim:true,
    },
    description:{
        type:String,
        trim:true,
    },
    // This class is taught by specific user
    trainer:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    schedule:{
        dayofWeek:{
            type:String,
            required:true,
            min:0,
            max:6
        },
        startTime:{
            type:String,
            required:true,
        },
        endTime:{
            type:String,
            required:true,
        }
    },
        capacity:{
            type:Number,
            required:true,
            min:1
        },
        bookedcount:{
            type:Number,
            default:0
        },
        requiredPlan:{
            type:String,
            enum:['basic','premium','vip'],
            default:'basic'

        },

        isActive:{
            type:Boolean,
            default:true,
        }
    }
,{
    timestamps:true
})

export default mongoose.model<IClass>('Class',classSchema);
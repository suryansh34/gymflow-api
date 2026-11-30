import mongoose,{Schema,Document} from 'mongoose'

export interface IMember extends Document {
    user: mongoose.Types.ObjectId; //Link to userID
    membershipPlan: 'basic' | 'premium' | 'vip',
    startDate:Date,
    endDate:Date,
    status:'active' | 'expired' | 'frozen';
}

// Schema 

const memberSchema = new Schema<IMember>({
    user : {
        type: Schema.Types.ObjectId,
        ref:'User',
        required:true,
        unique:true
    },
    membershipPlan:{
        type:String,
        enum:['basic','premium','vip'],
        required:true
    },
    startDate:{
        type:Date,
        rerquired:true,
    },
    endDate:{
        type:Date,
        rerquired:true,
    },
    status:{
        type: String,
        enum:['active','expired','frozen'],
        default:'active' //don't know why this , whats i am thinking to put this active , but no worry
    }
},
{
    timestamps: true,
    })

export default mongoose.model<IMember>('Member', memberSchema)
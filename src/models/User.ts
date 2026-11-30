import mongoose, {Document,Schema} from 'mongoose';
import bycrypt from 'bcryptjs';

// This defines what a "User" looks like in TypeScript


export interface Iuser extends Document{
    name : string,
    email:string,
    password:string,
    role: 'admin' | 'trainer' | 'member';
    isActive:boolean,    // Defines a function that takes a password (string) and asynchronously returns true or false.
    comparePassword(candidate: string) : Promise<boolean>;   
    
}

// Schema for MongoDB
const userSchema = new Schema<Iuser>({
    name: {
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password: {
        required:true,
        type:String,
        select:false //!hides password by default,
    },
    role:{
        type:String,
        enum:['admin','trainer','member'],
        default:'member'
    },
    isActive :{
        type:Boolean,
        default:true    
    }
},{timestamps:true})

// This hashes the password before saving it to the database
//! pre() -> you can use it to hash a user's password before saving it to MongoDB.
userSchema.pre('save',async function(next){
    if(!this.isModified('password')) return ; // returning this gives error ->  next()
    const salt = await bycrypt.genSalt(10);
    this.password = await bycrypt.hash(this.password,salt);
    // next();
});

// This is a helper method to check if a password is correct

userSchema.methods.comparePassword = async function (candidate:string) : Promise<boolean> {
    return bycrypt.compare(candidate,this.password);
};

export default mongoose.model<Iuser>('User',userSchema)
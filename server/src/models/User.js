import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    college: {
      type: String,
      trim: true,
      maxlength: [120, 'College name cannot exceed 120 characters'],
      default: '',
    },
    degree: {
      type: String,
      trim: true,
      maxlength: [80, 'Degree cannot exceed 80 characters'],
      default: '',
    },
    graduationYear: {
      type: Number,
      min: [2000, 'Invalid graduation year'],
      max: [2035, 'Invalid graduation year'],
      default: null,
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: [80, 'Target role cannot exceed 80 characters'],
      default: 'Software Engineer',
    },
    technicalSkills: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: [350000, 'Profile photo payload exceeds size limit'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    college: this.college,
    degree: this.degree,
    graduationYear: this.graduationYear,
    targetRole: this.targetRole,
    technicalSkills: this.technicalSkills,
    githubUrl: this.githubUrl,
    linkedinUrl: this.linkedinUrl,
    avatarUrl: this.avatarUrl || '',
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;

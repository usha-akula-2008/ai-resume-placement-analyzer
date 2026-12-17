const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
    candidateName: { type: String, default: 'Anonymous Candidate', trim: true },
    targetRole: { type: String, default: 'Software Engineer Intern', trim: true },
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    recommendations: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Analysis', AnalysisSchema);

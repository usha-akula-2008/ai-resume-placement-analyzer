const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Analysis = require('./Analysis');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/resumeAnalyzerDB';

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB (resumeAnalyzerDB)'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err.message));

// Health Check Route
app.get('/', (req, res) => {
    res.json({
        status: "Online",
        service: "AI-Powered Placement & Resume Analyzer API",
        version: "1.1.0"
    });
});

// 1. POST /api/analyze - Score Resume & Save Result to MongoDB
app.post('/api/analyze', async (req, res) => {
    try {
        const { candidateName, targetRole, resumeText, jobDescription } = req.body;

        if (!resumeText || !jobDescription) {
            return res.status(400).json({
                success: false,
                error: "Both resumeText and jobDescription are required."
            });
        }

        const techKeywords = [
            "javascript", "java", "python", "node.js", "express", "react",
            "mongodb", "sql", "sqlite", "html", "css", "git", "rest api",
            "data structures", "algorithms", "machine learning", "aws"
        ];

        const resumeLower = resumeText.toLowerCase();
        const jdLower = jobDescription.toLowerCase();

        const requiredSkills = techKeywords.filter(skill => jdLower.includes(skill));
        const matchedSkills = requiredSkills.filter(skill => resumeLower.includes(skill));
        const missingSkills = requiredSkills.filter(skill => !resumeLower.includes(skill));

        const matchScore = requiredSkills.length > 0
            ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
            : 75;

        const recommendations = missingSkills.length > 0
            ? `Add projects or bullet points demonstrating: ${missingSkills.join(', ')}.`
            : "Strong keyword alignment! Quantify your project impact with metrics.";

        // Save analysis record to MongoDB
        const savedRecord = await Analysis.create({
            candidateName: candidateName || 'Anonymous Candidate',
            targetRole: targetRole || 'Software Engineer Intern',
            atsScore: matchScore,
            matchedSkills,
            missingSkills,
            recommendations
        });

        return res.status(201).json({
            success: true,
            data: savedRecord
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Failed to analyze and save resume record."
        });
    }
});

// 2. GET /api/history - Retrieve Recent Resume Analyses
app.get('/api/history', async (req, res) => {
    try {
        const history = await Analysis.find()
            .sort({ createdAt: -1 })
            .limit(10);

        return res.status(200).json({
            success: true,
            count: history.length,
            data: history
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Failed to fetch analysis history."
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Resume Analyzer API running on http://localhost:${PORT}`);
});

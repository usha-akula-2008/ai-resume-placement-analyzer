const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Route
app.get('/', (req, res) => {
    res.json({
        status: "Online",
        service: "AI-Powered Placement & Resume Analyzer API",
        version: "1.0.0"
    });
});

// Core Endpoint: Analyze Resume vs. Job Description
app.post('/api/analyze', async (req, res) => {
    try {
        const { resumeText, jobDescription } = req.body;

        if (!resumeText || !jobDescription) {
            return res.status(400).json({
                success: false,
                error: "Both resumeText and jobDescription are required."
            });
        }

        // Core Tech Keyword Extraction & ATS Match Scoring Logic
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

        // Calculate ATS Compatibility Score
        const matchScore = requiredSkills.length > 0
            ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
            : 75;

        // Generate Actionable Feedback
        const recommendations = missingSkills.length > 0
            ? `Add projects or bullet points demonstrating: ${missingSkills.join(', ')}.`
            : "Strong keyword alignment! Quantify your project impact with metrics.";

        return res.status(200).json({
            success: true,
            atsScore: matchScore,
            matchedSkills,
            missingSkills,
            recommendations,
            analyzedAt: new Date().toISOString()
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Internal server error during resume analysis."
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Resume Analyzer API running on http://localhost:${PORT}`);
});
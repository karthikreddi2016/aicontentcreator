const OpenAI = require('openai');
const Content = require('../models/Content');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate keywords using OpenAI
exports.generateKeywords = async (req, res) => {
  try {
    const { topic, language = 'en', maxKeywords = 30 } = req.body;

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Topic is required'
      });
    }

    // Call OpenAI API for keyword generation
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an SEO assistant. Return JSON only."
        },
        {
          role: "user",
          content: `Given the seed keyword "${topic}", produce up to ${maxKeywords} related keywords, grouped by intent (commercial, informational, navigational). For each keyword provide estimated search intent label and short intent justification (1 sentence). Return as JSON array.`
        }
      ],
      temperature: 0,
      response_format: { type: "json_object" }
    });

    // Parse the response
    const keywordData = JSON.parse(response.choices[0].message.content);

    // Create a new content entry or update existing one
    const contentEntry = await Content.create({
      topic,
      title: topic,
      keywords: keywordData
    });

    return res.status(200).json({
      success: true,
      data: {
        contentId: contentEntry.id,
        keywords: keywordData
      }
    });

  } catch (error) {
    console.error('Error generating keywords:', error);
    return res.status(500).json({
      success: false,
      message: 'Error generating keywords',
      error: error.message
    });
  }
};
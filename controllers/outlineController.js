const OpenAI = require('openai');
const Content = require('../models/Content');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate content outline using OpenAI
exports.generateOutline = async (req, res) => {
  try {
    const { contentId, titleSeed, keywords, tone, audience, wordTarget = 1000 } = req.body;

    if (!contentId && !titleSeed) {
      return res.status(400).json({
        success: false,
        message: 'Either contentId or titleSeed is required'
      });
    }

    let content;
    let topic = titleSeed;
    let keywordsToUse = keywords || [];

    // If contentId is provided, fetch the content from database
    if (contentId) {
      content = await Content.findByPk(contentId);
      if (!content) {
        return res.status(404).json({
          success: false,
          message: 'Content not found'
        });
      }
      topic = content.topic;
      keywordsToUse = content.keywords || keywords || [];
    }

    // Format keywords for the prompt
    const keywordString = Array.isArray(keywordsToUse) 
      ? keywordsToUse.map(k => typeof k === 'string' ? k : k.keyword || '').join(', ')
      : JSON.stringify(keywordsToUse);

    // Call OpenAI API for outline generation
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a professional content strategist. Return a JSON object: {title, outline:[{heading, subheadings, suggested_word_count, keywords_to_use}]}"
        },
        {
          role: "user",
          content: `Using seed "${topic}" and keywords [${keywordString}], produce a structured outline for a ${tone || 'professional'} blog post of ~${wordTarget} words for ${audience || 'general'} audience. Prioritize user intent and include an H1, H2s, H3s with suggested word counts and recommended keywords for each section.`
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    // Parse the response
    const outlineData = JSON.parse(response.choices[0].message.content);

    // Update or create content entry
    if (content) {
      await content.update({
        outline: outlineData,
        title: outlineData.title || content.title
      });
    } else {
      content = await Content.create({
        topic,
        title: outlineData.title || topic,
        keywords: keywordsToUse,
        outline: outlineData,
        tone,
        wordCount: wordTarget
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        contentId: content.id,
        outline: outlineData
      }
    });

  } catch (error) {
    console.error('Error generating outline:', error);
    return res.status(500).json({
      success: false,
      message: 'Error generating outline',
      error: error.message
    });
  }
};
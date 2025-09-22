const OpenAI = require('openai');
const Content = require('../models/Content');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate content draft using OpenAI
exports.generateDraft = async (req, res) => {
  try {
    const { contentId, outline, voiceProfile, tone, keywords, seoTargets } = req.body;

    if (!contentId && !outline) {
      return res.status(400).json({
        success: false,
        message: 'Either contentId or outline is required'
      });
    }

    let content;
    let outlineToUse = outline;
    let toneToUse = tone;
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
      outlineToUse = content.outline || outline;
      toneToUse = tone || content.tone || 'professional';
      keywordsToUse = keywords || content.keywords || [];
    }

    if (!outlineToUse) {
      return res.status(400).json({
        success: false,
        message: 'Outline is required for draft generation'
      });
    }

    // Format the outline for the prompt
    const outlineString = typeof outlineToUse === 'string' 
      ? outlineToUse 
      : JSON.stringify(outlineToUse);

    // Format keywords for the prompt
    const keywordString = Array.isArray(keywordsToUse) 
      ? keywordsToUse.map(k => typeof k === 'string' ? k : k.keyword || '').join(', ')
      : JSON.stringify(keywordsToUse);

    // Call OpenAI API for draft generation
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a senior copywriter who writes helpful, people-first content. Use the voice: ${voiceProfile || toneToUse || 'professional'}. Return Markdown with headings. Stick to provided outline and incorporate assigned keywords naturally.`
        },
        {
          role: "user",
          content: `Write a complete article based on this outline: ${outlineString}. Use these keywords naturally throughout the text: [${keywordString}]. Keep readability grade ~8. Do not hallucinate product specs or statistics.`
        }
      ],
      temperature: 0.7
    });

    // Get the draft content
    const draftContent = response.choices[0].message.content;

    // Update or create content entry
    if (content) {
      await content.update({
        draft: draftContent
      });
    } else {
      content = await Content.create({
        title: outlineToUse.title || 'Untitled',
        topic: outlineToUse.title || 'Untitled',
        keywords: keywordsToUse,
        outline: outlineToUse,
        draft: draftContent,
        tone: toneToUse
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        contentId: content.id,
        draft: draftContent
      }
    });

  } catch (error) {
    console.error('Error generating draft:', error);
    return res.status(500).json({
      success: false,
      message: 'Error generating draft',
      error: error.message
    });
  }
};
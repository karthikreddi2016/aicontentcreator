const OpenAI = require('openai');
const Content = require('../models/Content');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate SEO metadata using OpenAI
exports.generateSEO = async (req, res) => {
  try {
    const { contentId, draft_markdown } = req.body;

    if (!contentId && !draft_markdown) {
      return res.status(400).json({
        success: false,
        message: 'Either contentId or draft_markdown is required'
      });
    }

    let content;
    let draftToUse = draft_markdown;

    // If contentId is provided, fetch the content from database
    if (contentId) {
      content = await Content.findByPk(contentId);
      if (!content) {
        return res.status(404).json({
          success: false,
          message: 'Content not found'
        });
      }
      draftToUse = draft_markdown || content.draft;
    }

    if (!draftToUse) {
      return res.status(400).json({
        success: false,
        message: 'Draft content is required for SEO generation'
      });
    }

    // Call OpenAI API for SEO metadata generation
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an SEO editor. Output JSON with {meta_title (<=70 chars), meta_description (<=160 chars), tl_dr (<=30 words), suggested_tags:[], suggested_internal_links:[]}"
        },
        {
          role: "user",
          content: `Based on the following draft, create SEO fields and a 1-line SEO slug suggestion. Also compute programmatic checks for keyword density and readability:\n\n${draftToUse.substring(0, 4000)}` // Limit to 4000 chars to avoid token limits
        }
      ],
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    // Parse the response
    const seoData = JSON.parse(response.choices[0].message.content);

    // Update or create content entry
    if (content) {
      await content.update({
        seoMetadata: seoData
      });
    } else {
      content = await Content.create({
        title: 'Untitled',
        topic: 'Untitled',
        draft: draftToUse,
        seoMetadata: seoData
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        contentId: content.id,
        seo: seoData
      }
    });

  } catch (error) {
    console.error('Error generating SEO metadata:', error);
    return res.status(500).json({
      success: false,
      message: 'Error generating SEO metadata',
      error: error.message
    });
  }
};
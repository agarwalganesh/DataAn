const { OpenAI } = require('openai');
const Upload = require('../models/Upload');

/**
 * Aggregates Excel rows for statistical evaluation or prompts.
 */
const aggregateData = (data, xCol, yCol) => {
  const groups = {};

  data.forEach((row) => {
    const xVal = row[xCol] !== null && row[xCol] !== undefined ? String(row[xCol]) : 'Unknown';
    let yVal = parseFloat(row[yCol]);
    if (isNaN(yVal)) {
      yVal = 0;
    }

    if (!groups[xVal]) {
      groups[xVal] = { values: [], count: 0 };
    }
    groups[xVal].values.push(yVal);
    groups[xVal].count += 1;
  });

  const result = Object.keys(groups).map((key) => {
    const vals = groups[key].values;
    const count = groups[key].count;
    // Default to sum aggregation for AI prompting context
    const computedY = vals.reduce((sum, v) => sum + v, 0);

    return { x: key, y: Math.round(computedY * 100) / 100 };
  });

  return result;
};

/**
 * Generates automated statistical markdown report as a fallback.
 */
const generateFallbackInsights = (aggregated, xCol, yCol, fileName) => {
  if (aggregated.length === 0) {
    return '### Data Insights\nNo data available to analyze.';
  }

  const sorted = [...aggregated].sort((a, b) => a.y - b.y);
  const total = aggregated.reduce((sum, item) => sum + item.y, 0);
  const avg = total / aggregated.length;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  let insightMd = `### 📊 Statistical Summary Report (Automatic System)
**File Analyzed:** \`${fileName}\`
**Configuration:** X-Axis: \`${xCol}\` | Y-Axis: \`${yCol}\`

#### Key Metrics:
- **Total Categories/Groups:** ${aggregated.length}
- **Maximum Value:** **${max.y}** (Category: *${max.x}*)
- **Minimum Value:** **${min.y}** (Category: *${min.x}*)
- **Sum Total:** **${Math.round(total * 100) / 100}**
- **Average Value:** **${Math.round(avg * 100) / 100}**

#### Insights & Trends:
1. **Top Performer:** *${max.x}* stands out with the highest value of **${max.y}**, exceeding the average value of the categories by **${Math.round((max.y - avg) * 100) / 100}**.
2. **Lowest Performer:** *${min.x}* records the lowest performance metric of **${min.y}**.
3. **Distribution Overview:** There is a spread of **${Math.round((max.y - min.y) * 100) / 100}** between the maximum and minimum values, indicating ${max.y / (min.y || 1) > 2 ? 'significant variance' : 'moderate uniformity'} across groups.

> *Note: Set up an \`OPENAI_API_KEY\` in the environment settings to generate advanced natural language explanations.*`;

  return insightMd;
};

/**
 * @desc    Generate AI insights from sheet data configuration
 * @route   POST /api/ai/insights
 * @access  Private
 */
const generateInsights = async (req, res) => {
  try {
    const { uploadId, xAxis, yAxis } = req.body;

    if (!uploadId || !xAxis || !yAxis) {
      return res.status(400).json({
        success: false,
        message: 'Please provide uploadId, xAxis, and yAxis',
      });
    }

    const uploadItem = await Upload.findById(uploadId);
    if (!uploadItem) {
      return res.status(404).json({ success: false, message: 'Excel upload file not found' });
    }

    // Aggregate data first
    const aggregated = aggregateData(
      uploadItem.parsedData,
      xAxis,
      yAxis
    );

    // If OpenAI API key is missing, return fallback insights
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.trim() === '') {
      console.log('OpenAI key missing. Delivering automated statistical report.');
      const fallbackReport = generateFallbackInsights(
        aggregated,
        xAxis,
        yAxis,
        uploadItem.fileName
      );
      return res.json({ success: true, insights: fallbackReport, mode: 'deterministic' });
    }

    // Call OpenAI API
    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const prompt = `
        You are an expert data analyst. You are analyzing an Excel spreadsheet titled "${uploadItem.fileName}".
        We have mapped the columns as:
        - X-Axis (Categories): "${xAxis}"
        - Y-Axis (Values): "${yAxis}"

        Below is the aggregated data to analyze:
        ${JSON.stringify(aggregated.slice(0, 55), null, 2)}

        Please write a brief, professional analytics report in Markdown format.
        Structure your report with:
        1. **Executive Summary**: A 2-sentence high-level overview.
        2. **Key Data Highlights**: 3-4 bullet points highlighting anomalies, trends, min/max, and percentages.
        3. **Actionable Recommendations**: 2-3 specific business or operational ideas based on these patterns.
        
        Keep it concise, clear, and professional. Use bold labels for key values.
      `;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful analytics assistant.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 600,
      });

      const aiText = response.choices[0].message.content;
      res.json({ success: true, insights: aiText, mode: 'openai' });
    } catch (openaiErr) {
      console.error('OpenAI Request failed, falling back:', openaiErr);
      const fallbackReport = generateFallbackInsights(
        aggregated,
        xAxis,
        yAxis,
        uploadItem.fileName
      );
      res.json({
        success: true,
        insights: fallbackReport,
        mode: 'deterministic',
        warning: `OpenAI API connection failed: ${openaiErr.message}`
      });
    }
  } catch (error) {
    console.error('AI Insights Handler Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  generateInsights,
};

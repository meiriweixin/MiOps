const AZURE_OPENAI_API_KEY = import.meta.env.VITE_AZURE_OPENAI_API_KEY;
const AZURE_ENDPOINT = import.meta.env.VITE_AZURE_ENDPOINT;
const API_VERSION = "2024-12-01-preview";
const DEPLOYMENT_NAME = import.meta.env.VITE_AZURE_DEPLOYMENT_NAME;

export interface FeatureAnalysisResult {
  featureName: string;
  featureDefinition: string;
  dataType: 'Numerical' | 'Categorical' | 'Date';
  valueIfNull: string;
}

export async function analyzeFeatureFromSQL(sqlQuery: string): Promise<FeatureAnalysisResult[]> {
  const url = `${AZURE_ENDPOINT}/openai/deployments/${DEPLOYMENT_NAME}/chat/completions?api-version=${API_VERSION}`;

  const systemPrompt = `You are an expert data engineer analyzing SQL queries to extract feature metadata.
Given a SQL query, analyze ALL columns being selected and provide metadata for EACH column as a separate feature.

For each column, provide:
1. A concise feature name (snake_case, descriptive, use the column name if appropriate)
2. A clear feature definition explaining what this column represents
3. The data type (must be one of: Numerical, Categorical, or Date)
4. The appropriate default value if null based on the data type:
   - For Categorical/text columns: "NULL" or "Mode"
   - For Numerical columns: "NULL", "NAN", "Mean", or "Median"
   - For Date columns: "NULL" or "Current Date"

IMPORTANT: Return a JSON object with a "features" array containing one object per column.
Each object should have: featureName, featureDefinition, dataType, valueIfNull`;

  const userPrompt = `Analyze this SQL query and extract metadata for ALL columns being selected:\n\n${sqlQuery}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': AZURE_OPENAI_API_KEY,
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Azure OpenAI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const parsed = JSON.parse(content);

    // Validate and return the results
    const features = parsed.features || [];
    
    if (!Array.isArray(features) || features.length === 0) {
      // Fallback: try to extract from single object or create default
      if (parsed.featureName) {
        return [{
          featureName: parsed.featureName,
          featureDefinition: parsed.featureDefinition || 'Feature definition',
          dataType: ['Numerical', 'Categorical', 'Date'].includes(parsed.dataType) ? parsed.dataType : 'Numerical',
          valueIfNull: parsed.valueIfNull || 'NULL'
        }];
      }
      throw new Error('No features returned');
    }

    return features.map((f: any) => ({
      featureName: f.featureName || 'unnamed_feature',
      featureDefinition: f.featureDefinition || 'Feature definition',
      dataType: ['Numerical', 'Categorical', 'Date'].includes(f.dataType) ? f.dataType : 'Categorical',
      valueIfNull: f.valueIfNull || 'NULL'
    }));
  } catch (error) {
    console.error('Error calling Azure OpenAI:', error);
    // Return default feature on error
    return [{
      featureName: 'new_feature',
      featureDefinition: 'Please edit this definition',
      dataType: 'Categorical',
      valueIfNull: 'NULL'
    }];
  }
}

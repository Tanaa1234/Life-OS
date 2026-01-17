// Mood-based recommendations flow implemented.
'use server';

/**
 * @fileOverview Provides mood-based activity recommendations to users.
 *
 * - getMoodBasedRecommendations - A function that retrieves activity suggestions based on mood and activity log.
 * - MoodBasedRecommendationsInput - The input type for the getMoodBasedRecommendations function.
 * - MoodBasedRecommendationsOutput - The return type for the getMoodBasedRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MoodBasedRecommendationsInputSchema = z.object({
  mood: z.string().describe('The current mood of the user (e.g., happy, sad, stressed).'),
  activityLog: z.string().describe('A log of the user\'s recent activities.'),
});
export type MoodBasedRecommendationsInput = z.infer<typeof MoodBasedRecommendationsInputSchema>;

const MoodBasedRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.string().describe('A list of activity recommendations based on the user\'s mood and activity log.')
  ).describe('A list of activity recommendations')
});
export type MoodBasedRecommendationsOutput = z.infer<typeof MoodBasedRecommendationsOutputSchema>;

export async function getMoodBasedRecommendations(input: MoodBasedRecommendationsInput): Promise<MoodBasedRecommendationsOutput> {
  return moodBasedRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'moodBasedRecommendationsPrompt',
  input: {schema: MoodBasedRecommendationsInputSchema},
  output: {schema: MoodBasedRecommendationsOutputSchema},
  prompt: `Based on the user\'s current mood and activity log, suggest activities to improve their well-being and manage stress.

Mood: {{{mood}}}
Activity Log: {{{activityLog}}}

Suggest activities like meditation, exercise, spending time with family, or engaging in hobbies. The suggestions should be tailored to the user\'s mood and activity log. Return a list of string recommendations.

Example:
{
  "recommendations": ["Go for a walk in nature", "Practice deep breathing exercises", "Listen to calming music"]
}
`
});

const moodBasedRecommendationsFlow = ai.defineFlow(
  {
    name: 'moodBasedRecommendationsFlow',
    inputSchema: MoodBasedRecommendationsInputSchema,
    outputSchema: MoodBasedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

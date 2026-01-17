'use server';

/**
 * @fileOverview AI profile creation flow.
 *
 * - createProfile - A function that initiates and manages the profile creation process through conversation.
 * - CreateProfileInput - The input type for the createProfile function.
 * - CreateProfileOutput - The return type for the createProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreateProfileInputSchema = z.object({
  initialMessage: z
    .string()
    .describe('The initial message from the user to start the profile creation process.'),
});
export type CreateProfileInput = z.infer<typeof CreateProfileInputSchema>;

const CreateProfileOutputSchema = z.object({
  dailyLife: z.string().describe("A summary of the user's daily life."),
  work: z.string().describe("A summary of the user's work life."),
  family: z.string().describe("A summary of the user's family life."),
  health: z.string().describe("A summary of the user's health and wellness routines."),
  goals: z.string().describe("A summary of the user's personal and professional goals."),
  summary: z.string().describe('A concise, one-paragraph summary of the entire user profile.'),
});
export type CreateProfileOutput = z.infer<typeof CreateProfileOutputSchema>;

export async function createProfile(input: CreateProfileInput): Promise<CreateProfileOutput> {
  return createProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createProfilePrompt',
  input: {schema: CreateProfileInputSchema},
  output: {schema: CreateProfileOutputSchema},
  prompt: `You are an AI assistant designed to help users create a comprehensive profile of their life from a single message.

  Your goal is to parse the user's message and extract information about their daily life, work, family, health, and goals.
  
  Based on the user's message below, fill in the structured profile fields. Infer where necessary to create a complete profile.
  The structure should be personalized and well defined, prioritizing Hygienene, work and family
  User's Message:
  "{{{initialMessage}}}"
  
  Generate a structured profile with sections for dailyLife, work, family, health, and goals. Finally, create a single paragraph summary of the entire profile.`,
});

const createProfileFlow = ai.defineFlow(
  {
    name: 'createProfileFlow',
    inputSchema: CreateProfileInputSchema,
    outputSchema: CreateProfileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

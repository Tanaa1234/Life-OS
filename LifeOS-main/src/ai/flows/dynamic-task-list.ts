// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a dynamic daily task list based on a user profile.
 *
 * - generateDailyTaskList - A function that generates a daily task list based on the user's profile and preferences.
 * - GenerateDailyTaskListInput - The input type for the generateDailyTaskList function, which is the user profile.
 * - GenerateDailyTaskListOutput - The output type for the generateDailyTaskList function, which is the generated task list.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the user profile
const GenerateDailyTaskListInputSchema = z.object({
  dailyLife: z.string().describe('Description of the user\u2019s daily life.'),
  work: z.string().describe('Description of the user\u2019s work.'),
  family: z.string().describe('Description of the user\u2019s family.'),
  health: z.string().describe('Description of the user\u2019s health.'),
  goals: z.string().describe('Description of the user\u2019s goals.'),
  preferences: z.string().describe('Description of the user\u2019s task list preferences (e.g. number of tasks, task categories).'),
});
export type GenerateDailyTaskListInput = z.infer<typeof GenerateDailyTaskListInputSchema>;

// Define the output schema for the generated task list
const GenerateDailyTaskListOutputSchema = z.object({
  taskList: z.array(z.string()).describe('A list of daily tasks.'),
});
export type GenerateDailyTaskListOutput = z.infer<typeof GenerateDailyTaskListOutputSchema>;

// Exported function to generate the daily task list
export async function generateDailyTaskList(input: GenerateDailyTaskListInput): Promise<GenerateDailyTaskListOutput> {
  return generateDailyTaskListFlow(input);
}

// Define the prompt for generating the task list
const generateDailyTaskListPrompt = ai.definePrompt({
  name: 'generateDailyTaskListPrompt',
  input: {schema: GenerateDailyTaskListInputSchema},
  output: {schema: GenerateDailyTaskListOutputSchema},
  prompt: `Based on the following user profile and preferences, generate a daily task list that incorporates hygiene, exercise, family time, and work. The task list should be tailored to the user's specific circumstances and goals, and the user's specified preferences.\n\nUser Profile:\nDaily Life: {{{dailyLife}}}
Work: {{{work}}}
Family: {{{family}}}
Health: {{{health}}}
Goals: {{{goals}}}
Preferences: {{{preferences}}}
\nTask List:`,
});

// Define the Genkit flow for generating the daily task list
const generateDailyTaskListFlow = ai.defineFlow(
  {
    name: 'generateDailyTaskListFlow',
    inputSchema: GenerateDailyTaskListInputSchema,
    outputSchema: GenerateDailyTaskListOutputSchema,
  },
  async input => {
    const {output} = await generateDailyTaskListPrompt(input);
    return output!;
  }
);

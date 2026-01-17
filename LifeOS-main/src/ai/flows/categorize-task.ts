'use server';

/**
 * @fileOverview A Genkit flow for categorizing a task.
 *
 * - categorizeTask - A function that categorizes a task based on its text.
 * - CategorizeTaskInput - The input type for the categorizeTask function.
 * - CategorizeTaskOutput - The return type for the categorizeTask function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeTaskInputSchema = z.object({
  taskText: z.string().describe('The text of the task to be categorized.'),
});
export type CategorizeTaskInput = z.infer<typeof CategorizeTaskInputSchema>;

const CategorizeTaskOutputSchema = z.object({
  category: z
    .enum(['exercise', 'work', 'family', 'hygiene', 'other'])
    .describe('The category of the task.'),
});
export type CategorizeTaskOutput = z.infer<typeof CategorizeTaskOutputSchema>;

export async function categorizeTask(
  input: CategorizeTaskInput
): Promise<CategorizeTaskOutput> {
  return categorizeTaskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeTaskPrompt',
  input: {schema: CategorizeTaskInputSchema},
  output: {schema: CategorizeTaskOutputSchema},
  prompt: `Categorize the following task into one of the specified categories: 'exercise', 'work', 'family', 'hygiene', 'other'.

Task: "{{{taskText}}}"

Analyze the task description and determine the most appropriate category. For example:
- "Go for a run" should be 'exercise'.
- "Finish the quarterly report" should be 'work'.
- "Call mom" should be 'family'.
- "Take a shower" should be 'hygiene'.
- "Buy groceries" would be 'other'.

Return only the category name.`,
});

const categorizeTaskFlow = ai.defineFlow(
  {
    name: 'categorizeTaskFlow',
    inputSchema: CategorizeTaskInputSchema,
    outputSchema: CategorizeTaskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

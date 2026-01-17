'use server';

/**
 * @fileOverview Defines a Genkit flow for updating a task list based on a user's spoken summary.
 *
 * - updateTasksFromSpeech - A function that processes a spoken summary to identify and mark tasks as complete.
 * - UpdateTasksFromSpeechInput - The input type for the flow.
 * - UpdateTasksFromSpeechOutput - The output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskSchema = z.object({
  id: z.string(),
  text: z.string(),
  completed: z.boolean(),
  category: z.enum(['exercise', 'work', 'family', 'hygiene', 'other']),
});

const UpdateTasksFromSpeechInputSchema = z.object({
  summary: z.string().describe("The user's spoken summary of their day's activities."),
  tasks: z.array(TaskSchema).describe('The current list of tasks for the day.'),
});
export type UpdateTasksFromSpeechInput = z.infer<typeof UpdateTasksFromSpeechInputSchema>;

const UpdateTasksFromSpeechOutputSchema = z.object({
  completedTaskIds: z
    .array(z.string())
    .describe('The IDs of the tasks that have been identified as completed from the summary.'),
});
export type UpdateTasksFromSpeechOutput = z.infer<typeof UpdateTasksFromSpeechOutputSchema>;


export async function updateTasksFromSpeech(input: UpdateTasksFromSpeechInput): Promise<UpdateTasksFromSpeechOutput> {
  return updateTasksFlow(input);
}


const prompt = ai.definePrompt({
  name: 'updateTasksFromSpeechPrompt',
  input: {schema: UpdateTasksFromSpeechInputSchema},
  output: {schema: UpdateTasksFromSpeechOutputSchema},
  prompt: `You are an AI assistant that helps users update their task list based on a verbal summary of their day.
  
Your ONLY job is to identify which tasks from the provided list have been completed based on the user's summary.

Analyze the user's summary and compare it against their current task list.
  
User's Summary: "{{{summary}}}"
  
Current Task List (including their completion status):
{{#each tasks}}
- Task ID: {{this.id}}, Description: "{{this.text}}", Completed: {{this.completed}}
{{/each}}
  
Return a JSON object containing a 'completedTaskIds' array. This array must ONLY contain the IDs of tasks from the list that are described as completed in the summary AND are not already marked as 'completed: true'. Do not invent new tasks. Do not include tasks that are already completed. If no new tasks are completed, return an empty array.`,
});


const updateTasksFlow = ai.defineFlow(
  {
    name: 'updateTasksFlow',
    inputSchema: UpdateTasksFromSpeechInputSchema,
    outputSchema: UpdateTasksFromSpeechOutputSchema,
  },
  async (input) => {
    // Filter out tasks that are already completed before sending to the AI
    const incompleteTasks = input.tasks.filter(task => !task.completed);
    
    if (incompleteTasks.length === 0) {
      return { completedTaskIds: [] };
    }

    const { output } = await prompt({
      summary: input.summary,
      tasks: incompleteTasks,
    });
    
    if (!output) {
      return { completedTaskIds: [] };
    }

    // Safeguard: Ensure the AI only returns valid IDs that exist in the original list.
    const validTaskIds = new Set(input.tasks.map(t => t.id));
    const validatedCompletedIds = output.completedTaskIds.filter(id => validTaskIds.has(id));

    return { completedTaskIds: validatedCompletedIds };
  }
);

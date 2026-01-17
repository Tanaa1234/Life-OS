'use server';

/**
 * @fileOverview Task scheduling AI agent.
 *
 * - scheduleTask - A function that handles the task scheduling process.
 * - ScheduleTaskInput - The input type for the scheduleTask function.
 * - ScheduleTaskOutput - The return type for the scheduleTask function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScheduleTaskInputSchema = z.object({
  task: z.string().describe('The task to be scheduled, including the day and time.'),
});
export type ScheduleTaskInput = z.infer<typeof ScheduleTaskInputSchema>;

const ScheduleTaskOutputSchema = z.object({
  scheduled: z.boolean().describe('Whether or not the task was successfully scheduled.'),
  calendarIntegration:
    z.string()
      .describe('Details of the Google Calendar integration, if successful.'),
});
export type ScheduleTaskOutput = z.infer<typeof ScheduleTaskOutputSchema>;

export async function scheduleTask(input: ScheduleTaskInput): Promise<ScheduleTaskOutput> {
  return scheduleTaskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scheduleTaskPrompt',
  input: {schema: ScheduleTaskInputSchema},
  output: {schema: ScheduleTaskOutputSchema},
  prompt: `You are a personal assistant AI that helps users schedule tasks and integrate them with Google Calendar.

  The user will provide a task as a string, which may include the day and time. Your job is to parse the task, determine the day and time (if specified), and schedule it in Google Calendar.

  Task: {{{task}}}`,
});

const scheduleTaskFlow = ai.defineFlow(
  {
    name: 'scheduleTaskFlow',
    inputSchema: ScheduleTaskInputSchema,
    outputSchema: ScheduleTaskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // TODO: Implement Google Calendar integration here
    // For now, just return a dummy output
    return {
      scheduled: true,
      calendarIntegration: 'Task added to Google Calendar.',
    };
  }
);

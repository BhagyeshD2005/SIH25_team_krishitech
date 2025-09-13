'use server';

/**
 * @fileOverview Provides smart sprinkler instructions based on a plant's diagnosis.
 *
 * - getSprinklerInstructions - A function that returns smart sprinkler instructions.
 * - SprinklerInstructionsInput - The input type for the getSprinklerInstructions function.
 * - SprinklerInstructionsOutput - The return type for the getSprinklerInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SprinklerInstructionsInputSchema = z.object({
  diagnosis: z.string().describe('The diagnosis of the plant disease.'),
  language: z.string().optional().describe('The language for the instructions. E.g., "English", "Hindi".'),
});
export type SprinklerInstructionsInput = z.infer<typeof SprinklerInstructionsInputSchema>;

const SprinklerInstructionsOutputSchema = z.object({
  instructions: z.string().describe('Instructions for a smart sprinkler system based on the diagnosis.'),
});
export type SprinklerInstructionsOutput = z.infer<typeof SprinklerInstructionsOutputSchema>;

export async function getSprinklerInstructions(input: SprinklerInstructionsInput): Promise<SprinklerInstructionsOutput> {
  return getSprinklerInstructionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSprinklerInstructionsPrompt',
  input: {schema: SprinklerInstructionsInputSchema},
  output: {schema: SprinklerInstructionsOutputSchema},
  prompt: `You are an agricultural expert. Based on the diagnosis: {{{diagnosis}}}, provide instructions for a smart sprinkler system. Include details on watering frequency, duration, and time of day.
  Provide the instructions in the following language: {{{language}}}. If no language is provided, respond in English.
  `,
});

const getSprinklerInstructionsFlow = ai.defineFlow(
  {
    name: 'getSprinklerInstructionsFlow',
    inputSchema: SprinklerInstructionsInputSchema,
    outputSchema: SprinklerInstructionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

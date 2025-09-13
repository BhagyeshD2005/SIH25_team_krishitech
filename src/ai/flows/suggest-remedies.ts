'use server';

/**
 * @fileOverview Provides remedy suggestions for diagnosed plant diseases, tailored to the user's locality.
 *
 * - suggestRemedies - A function that suggests remedies for plant diseases.
 * - SuggestRemediesInput - The input type for the suggestRemedies function.
 * - SuggestRemediesOutput - The return type for the suggestRemedies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRemediesInputSchema = z.object({
  diagnosis: z.string().describe('The diagnosis of the plant disease.'),
  locality: z.string().optional().describe('The locality of the farm.'),
  language: z.string().optional().describe('The language for the remedy suggestions. E.g., "English", "Hindi".'),
});
export type SuggestRemediesInput = z.infer<typeof SuggestRemediesInputSchema>;

const SuggestRemediesOutputSchema = z.object({
  remedies: z.string().describe('Suggested remedies for the plant disease.'),
});
export type SuggestRemediesOutput = z.infer<typeof SuggestRemediesOutputSchema>;

export async function suggestRemedies(input: SuggestRemediesInput): Promise<SuggestRemediesOutput> {
  return suggestRemediesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRemediesPrompt',
  input: {schema: SuggestRemediesInputSchema},
  output: {schema: SuggestRemediesOutputSchema},
  prompt: `You are an agricultural expert providing advice to farmers.

  Based on the diagnosis: {{{diagnosis}}},
  suggest specific, practical remedies and treatments for the identified plant disease.
  If the locality is provided: {{{locality}}}, tailor the remedies to be suitable for that locality.
  Provide comprehensive and actionable remedy suggestions in the following language: {{{language}}}. If no language is provided, respond in English.
  `,
});

const suggestRemediesFlow = ai.defineFlow(
  {
    name: 'suggestRemediesFlow',
    inputSchema: SuggestRemediesInputSchema,
    outputSchema: SuggestRemediesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

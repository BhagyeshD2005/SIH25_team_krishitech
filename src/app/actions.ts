'use server';

import { diagnosePlantHealth } from '@/ai/flows/diagnose-plant-health';
import { getSprinklerInstructions, SprinklerInstructionsOutput } from '@/ai/flows/get-sprinkler-instructions';
import { suggestFertilizers, SuggestFertilizersOutput } from '@/ai/flows/suggest-fertilizers';
import { suggestRemedies } from '@/ai/flows/suggest-remedies';
import { z } from 'zod';

const diagnosisSchema = z.object({
  photoDataUri: z.string().startsWith('data:image/', { message: 'Invalid image format.' }),
  language: z.string(),
});

export type DiagnosisResult = {
  diagnosis: string;
  potentialCauses: string;
  remedies: string;
  fertilizers: SuggestFertilizersOutput;
  sprinklerInstructions: SprinklerInstructionsOutput;
};

export type FormState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  data?: DiagnosisResult | null;
};

export async function runDiagnosis(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const photoDataUri = formData.get('photoDataUri') as string;
  const language = formData.get('language') as string;

  const validatedFields = diagnosisSchema.safeParse({ photoDataUri, language });

  if (!validatedFields.success) {
    return {
      status: 'error',
      message: validatedFields.error.issues.map((issue) => issue.message).join(', '),
    };
  }

  try {
    const diagnosisResult = await diagnosePlantHealth({
      photoDataUri: validatedFields.data.photoDataUri,
      language: validatedFields.data.language,
    });
    if (!diagnosisResult?.diagnosis) {
      throw new Error('AI diagnosis failed to return a valid result.');
    }

    const [remedyResult, fertilizerResult, sprinklerResult] = await Promise.all([
      suggestRemedies({
        diagnosis: diagnosisResult.diagnosis,
        language: validatedFields.data.language,
      }),
      suggestFertilizers({
        diagnosis: diagnosisResult.diagnosis,
        language: validatedFields.data.language,
      }),
      getSprinklerInstructions({
        diagnosis: diagnosisResult.diagnosis,
        language: validatedFields.data.language,
      }),
    ]);
    
    if (!remedyResult?.remedies) {
      throw new Error('AI remedy suggestion failed to return a valid result.');
    }
    if (!fertilizerResult) {
      throw new Error('AI fertilizer suggestion failed to return a valid result.');
    }
    if (!sprinklerResult) {
      throw new Error('AI sprinkler instruction failed to return a valid result.');
    }

    return {
      status: 'success',
      message: 'Diagnosis complete.',
      data: {
        diagnosis: diagnosisResult.diagnosis,
        potentialCauses: diagnosisResult.potentialCauses,
        remedies: remedyResult.remedies,
        fertilizers: fertilizerResult,
        sprinklerInstructions: sprinklerResult,
      },
    };
  } catch (error) {
    console.error('Error during AI diagnosis:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      status: 'error',
      message: `An unexpected error occurred: ${errorMessage}`,
    };
  }
}
